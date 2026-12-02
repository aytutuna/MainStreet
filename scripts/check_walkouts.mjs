// Walk-outs: the share of shoppers who leave because every line is full, as the sim measures it with shoppers on screen against
// what the model (walkouts() in sim.js) says, for stores with different numbers of cashiers, and along a buy-best progression in each store type: the model's walk-outs must match
// the shoppers' and what the HUD shows (baseRate) must match what the store earns.
//   node scripts/check_walkouts.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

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
run('var seed = 7; Math.random = function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }');


let failed = false;
const rows = [];
const SECS = 600;
const TOL = +(process.env.WO_TOL || 8);
const RATIO = [+(process.env.WO_LO || 0.9), +(process.env.WO_HI || 1.1)];

// plays the store on screen for SECS seconds with the clock held at noon and gives the walk-outs and what it earned
function live() {
  run('S.cash = 0; clearShoppers(); S.x2 = 0');
  const m = run('[inRate(), capacity(), served(), baseRate() * bmul(), walkouts(), S.pl.hall]');
  run('S.st.lost = 0; S.st.srv = 0; offServedN = 0; var __c0 = S.cash');
  for (let t = 0; t < SECS; t += 0.5) run('S.clk = CLOCK / 2; hold = false; S.x2 = 0; tick(0.5)');
  const cash = run('S.cash - __c0');
  const srv = run('S.st.srv - offServedN');
  const lost = run('S.st.lost');
  return { in: m[0], cap: m[1], served: m[2], rate: m[3], model: m[4], hall: m[5], lost: lost / Math.max(1, lost + srv), ratio: cash / SECS / Math.max(1e-9, m[3]) };
}

function row(name, r) {
  if (r.served > r.cap * 1.0001) { console.error('FAIL: ' + name + ': served ' + r.served + ' is more than the capacity ' + r.cap); failed = true; }
  if (Math.abs(100 * r.model - 100 * r.lost) > TOL) { console.error('FAIL: ' + name + ': model walk-outs ' + (100 * r.model).toFixed(1) + '% against ' + (100 * r.lost).toFixed(1) + '% of the shoppers'); failed = true; }
  if (r.ratio < RATIO[0] || r.ratio > RATIO[1]) { console.error('FAIL: ' + name + ': the store earned ' + r.ratio.toFixed(2) + ' times what the HUD shows'); failed = true; }
  rows.push([name, 'hall ' + r.hall, 'load ' + (r.in / r.cap).toFixed(2), 'model ' + (100 * r.model).toFixed(1) + '%', 'shoppers ' + (100 * r.lost).toFixed(1) + '%', 'earned/shown ' + r.ratio.toFixed(2)]);
}

// a store with the first levels of the Checkouts and everything else full
for (const lvl of [0, 1, 2, 4, 6]) {
  run('reset()');
  run('fillStore()');
  run(`S.pl.hall = ${lvl}; S.pi.hall = atPlace('hall', ${lvl});`);
  row('full, hall ' + lvl, live());
}

// each store type after n purchases of the game's own best pick
for (const type of ['super', 'diner', 'hardware']) {
  for (const n of [10, 25, 50, 80, 120, 170, 230]) {
    run('reset()');
    if (type !== 'super') run(`S.cash = 1e30; openStore(TY.${type})`);
    for (let k = 0; k < n; k++) run('S.cash = 1e30; var __o = best(options()); if (__o) doOption(__o)');
    run('S.clk = CLOCK / 2');
    row(type + ' after ' + n + ' buys', live());
  }
}
rows.forEach(r => console.log(r.join('  ')));
if (failed) process.exit(1);
console.log('walkouts ok');
