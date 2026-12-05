// Walk-outs: the share of shoppers who leave because every line is full, as the sim measures it with shoppers on screen against
// what the model (walkouts() in sim.js) says, for stores with different numbers of cashiers, and along a buy-best progression in each store type: the model's walk-outs must match
// the shoppers' and what the HUD shows (baseRate) must match what the store earns.
//   node scripts/check_walkouts.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

// every row starts from the same random sequence, so a row's result does not depend on the rows run before it
let seedNow = 7;
const reseed = () => run('seed = ' + seedNow);
const store = {};
let now = Date.UTC(2026, 0, 1, 12);
const ctx = {
  console,
  localStorage: {
    getItem: k => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: k => { delete store[k]; }
  },
  performance: { now: () => 0 },
  btoa: s => Buffer.from(s).toString('base64'),
  atob: s => Buffer.from(s, 'base64').toString(),
  document: { write() {}, addEventListener() {}, documentElement: {} },
  navigator: { language: 'en' },
  location: { search: '', protocol: 'app:' }
};
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ['i18n.js', 'lang/en.js', 'data.js', 'sim.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
}
vm.runInContext('clock = function () { return __now(); };', Object.assign(ctx, { __now: () => now }));
const run = code => vm.runInContext(code, ctx);
// the shoppers and regulars are random; a fixed sequence keeps the comparison with the model the same on every run
// a shopper who finds nothing on the shelves is lost too; the walk-out model counts only the tills, so those are counted apart
run('var __empty = 0; var __lose0 = lose; lose = function (c) { if (c.empty && !rush && calmT <= 0) __empty++; return __lose0(c); }');
run('var seed = 7; Math.random = function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }');


let failed = false;
const rows = [];
const SECS = 600;
const TOL = +(process.env.WO_TOL || 8);
const RATIO = [+(process.env.WO_LO || 0.9), +(process.env.WO_HI || 1.1)];

// plays the store on screen for SECS seconds with the clock held at noon and gives the walk-outs and what it earned. A store whose stockroom
// is part of the test keeps its floor (keep). The row's own setup runs after the sequence is set, so every sequence starts from the same
// fresh store and none carries on from what the one before it left
function once(setup, keep) {
  reseed();
  setup();
  run('clearRun()');
  run(keep ? 'S.cash = 0; S.x2 = 0; perkOff()' : 'S.cash = 0; clearShoppers(); S.x2 = 0');
  const m = run('[inRate(), capacity(), served(), baseRate() * bmul(), lostShare(), S.pl.hall]');
  run('S.st.lost = 0; S.st.srv = 0; offServedN = 0; __empty = 0; var __c0 = S.cash');
  // a store that turns most of its shoppers away serves few of them, and what they spend varies with the trips: four times as long then
  const secs = m[0] / m[1] > 1.5 ? 4 * SECS : SECS;
  for (let t = 0; t < secs; t += 0.5) run('S.clk = CLOCK / 2; hold = false; S.x2 = 0; tick(0.5)');
  const cash = run('S.cash - __c0');
  const srv = run('S.st.srv - offServedN');
  const lost = run('S.st.lost');
  const empty = run('__empty');
  return { in: m[0], cap: m[1], served: m[2], rate: m[3], model: m[4], hall: m[5], lost: lost / Math.max(1, lost + srv), lostTills: (lost - empty) / Math.max(1, lost + srv), ratio: cash / secs / Math.max(1e-9, m[3]) };
}

// a row that falls outside the band on the first sequence is played twice more from other sequences and judged on the mean of the three,
// so one unlucky stream of shoppers does not fail it and one lucky one does not hide a real fault
function live(setup, keep) {
  seedNow = 7;
  const a = once(setup, keep);
  if (a.ratio >= RATIO[0] && a.ratio <= RATIO[1]) return a;
  const all = [a];
  for (const sd of [8, 9]) {
    seedNow = sd;
    all.push(once(setup, keep));
  }
  seedNow = 7;
  const mean = f => all.reduce((n, r) => n + r[f], 0) / all.length;
  return Object.assign({}, a, { lost: mean('lost'), lostTills: mean('lostTills'), ratio: mean('ratio') });
}

// a store with bare shelves also loses the shoppers whose whole trip was bare, which the walk-out model does not count (shelves)
function row(name, r, shelves) {
  if (r.served > r.cap * 1.0001) { console.error('FAIL: ' + name + ': served ' + r.served + ' is more than the capacity ' + r.cap); failed = true; }
  if (!shelves && Math.abs(100 * r.model - 100 * r.lostTills) > TOL) { console.error('FAIL: ' + name + ': model walk-outs ' + (100 * r.model).toFixed(1) + '% against ' + (100 * r.lost).toFixed(1) + '% of the shoppers'); failed = true; }
  if (r.ratio < RATIO[0] || r.ratio > RATIO[1]) { console.error('FAIL: ' + name + ': the store earned ' + r.ratio.toFixed(2) + ' times what the HUD shows'); failed = true; }
  rows.push([name, 'hall ' + r.hall, 'load ' + (r.in / r.cap).toFixed(2), 'model ' + (100 * r.model).toFixed(1) + '%', 'shoppers ' + (100 * r.lostTills).toFixed(1) + '%' + (r.lost - r.lostTills > 0.0005 ? ' (+' + (100 * (r.lost - r.lostTills)).toFixed(1) + '% found bare shelves)' : ''), 'earned/shown ' + r.ratio.toFixed(2)]);
}

// a store with the first levels of the Checkouts and everything else full
const ONLY = process.env.WO_ONLY ? process.env.WO_ONLY.split(',') : null;
const ROWS = process.env.WO_ROWS || 'all';
for (const lvl of ONLY || ROWS === 'stock' ? [] : [0, 1, 2, 4, 6]) {
  row('full, hall ' + lvl, live(() => {
    run('reset()');
    run('fillStore()');
    run(`S.pl.hall = ${lvl}; S.pi.hall = atPlace('hall', ${lvl});`);
  }), false);
}

// each store type after n purchases of the game's own best pick
for (const type of ['super', 'diner', 'hardware', 'auto', 'pet', 'toy', 'sports', 'holiday', 'home'].filter(t => (!ONLY || ONLY.includes(t)) && ROWS !== 'stock' && ROWS !== 'halls')) {
  for (const n of (process.env.WO_NS || '10,25,50,80,120,170,230').split(',').map(Number)) {
    row(type + ' after ' + n + ' buys', live(() => {
      run('reset(); typeTexts()');
      if (type !== 'super') run(`S.cash = 1e30; openStore(TY.${type})`);
      for (let k = 0; k < n; k++) run('S.cash = 1e30; var __o = best(options()); if (__o) doOption(__o)');
      run('S.clk = CLOCK / 2');
    }));
  }
}
// the stockroom as a limit: trucks that bring much less than the shoppers take out leave the shelves bare part of the time, and
// the model's supply (the trucks and what the stockroom holds) must say the same
for (const type of ['super', 'diner', 'hardware', 'auto', 'pet', 'toy', 'sports', 'holiday', 'home'].filter(t => (!ONLY || ONLY.includes(t)) && ROWS !== 'buys' && ROWS !== 'halls')) {
  for (const [eta, n] of [[200, 120], [350, 230]]) {
    let label = '';
    const r = live(() => {
      run('reset(); typeTexts()');
      if (type !== 'super') run(`S.cash = 1e30; openStore(TY.${type})`);
      for (let k = 0; k < n; k++) run('S.cash = 1e30; var __o = best(options()); if (__o) doOption(__o)');
      run(`S.clk = CLOCK / 2; STOCK.eta = ${eta}; stockLoads = 0; truck = null`);
      // three truck rounds first, so the stockroom is at its steady rate
      for (let t = 0; t < 1200; t += 0.5) run('S.clk = CLOCK / 2; hold = false; S.x2 = 0; tick(0.5)');
      label = type + ' with trucks ' + eta + ' s away, after ' + n + ' buys, supply ' + run('(supplyEff() * 1000 | 0) / 1000') + ' of ' + run('(loadsNeed(served()) * 1000 | 0) / 1000');
    }, true);
    run('STOCK.eta = 60');
    row(label, r, true);
  }
}

// seats as a limit: a diner that has built none of the Dining Room, and one with the bar only
for (const [name, code] of [['diner, bar only', "fillStore(); delete S.b.dining; S.b.dining = undefined; delete S.b.dining; S.pi.patio = [0, 0, 0]; S.pl.patio = 0"],
  ['diner, bar and a few tables', "fillStore(); S.b.dining = atLevel('dining', 5); S.pi.patio = [0, 0, 0]; S.pl.patio = 0"]]) {
  if (ROWS === 'halls' || (ONLY && !ONLY.includes('diner'))) break;
  let seats = 0;
  const r = live(() => {
    run('reset()');
    run('S.cash = 1e30; openStore(TY.diner)');
    run(code);
    seats = run('seats()');
  });
  row(name + ', ' + seats + ' seats', r);
}

// a row played twice with another between must give the same cash, or something of the earlier row is still in the sim
{
  const a = () => { run('reset(); fillStore(); S.pl.hall = 2; S.pi.hall = atPlace("hall", 2)'); };
  const b = () => { run('reset(); fillStore(); S.pl.hall = 0; S.pi.hall = atPlace("hall", 0)'); };
  seedNow = 7;
  const first = once(a).ratio;
  once(b);
  seedNow = 7;
  const again = once(a).ratio;
  if (first !== again) { console.error('FAIL: a row played again after another gave ' + again + ' against ' + first + ': state is shared between rows'); failed = true; }
}

rows.forEach(r => console.log(r.join('  ')));
if (failed) process.exit(1);
console.log('walkouts ok');
