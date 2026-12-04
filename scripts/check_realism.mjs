// The shop's day as the sim plays it: trips (a shopper visits 2 to 4 departments, a diner's guest a main, a side and a drink), the
// stockroom and its trucks, the seats of a diner, and what the pieces of a place do. Each is checked against the numbers the model
// gives the HUD.
//   node scripts/check_realism.mjs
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
for (const f of ['i18n.js', 'lang/en.js', 'data.js', 'sim.js']) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
vm.runInContext('clock = function () { return __now(); };', Object.assign(ctx, { __now: () => now }));
const run = code => vm.runInContext(code, ctx);
run('var seed = 7; Math.random = function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }');

let failed = false;
const fail = msg => { console.error('FAIL: ' + msg); failed = true; };
const near = (a, b, tol) => Math.abs(a - b) <= tol * Math.max(Math.abs(a), Math.abs(b), 1e-12);

function build(type, buys) {
  run('reset(); typeTexts()');
  if (type !== 'super') run(`S.cash = 1e30; openStore(TY.${type})`);
  for (let k = 0; k < buys; k++) run('S.cash = 1e30; var __o = best(options()); if (__o) doOption(__o)');
}

function play(secs) {
  for (let t = 0; t < secs; t += 0.5) run('S.clk = CLOCK / 2; hold = false; S.x2 = 0; tick(0.5)');
}

// trips: what a shopper takes in is the whole basket on average, a trip is 2 to 4 departments, and a diner's guest takes one of
// each kind
for (const type of ['super', 'diner', 'hardware', 'auto', 'pet', 'toy', 'sports', 'holiday', 'home']) {
  for (const buys of [40, 120, 230]) {
    build(type, buys);
    const r = JSON.parse(run(`(function () {
      var n = 6000, sum = 0, big = 0, small = 0, bad = 0;
      var groups = kind().trip;
      var open = BIZ.filter(function (b) { return spendAt(b.id) > 0; }).length;
      for (var i = 0; i < n; i++) {
        var t = rollTrip(), v = 0, ids = t.map(function (x) { return x.id; });
        t.forEach(function (x) { v += spendAt(x.id) * x.u; });
        sum += v;
        if (!groups) {
          if (t.length > 4) big++;
          if (t.length < Math.min(2, open)) small++;
        } else groups.forEach(function (g) {
          if (ids.filter(function (id) { return g.of.indexOf(id) >= 0; }).length > 1) bad++;
        });
      }
      return JSON.stringify({ ratio: sum / n / basket(), big: big, small: small, bad: bad });
    })()`));
    if (Math.abs(r.ratio - 1) > 0.01) fail(`${type} after ${buys} buys: the average trip is worth ${r.ratio.toFixed(3)} of the basket`);
    if (r.big || r.small) fail(`${type} after ${buys} buys: ${r.big} trips of more than 4 departments and ${r.small} of fewer than 2`);
    if (r.bad) fail(`${type} after ${buys} buys: ${r.bad} guests took two of a kind`);
  }
}

// a shopper's shelves drain only on its trip: a trip that skips a department leaves its shelf alone
build('super', 120);
run('clearShoppers(); S.cash = 0');
{
  const left = JSON.parse(run(`(function () {
    var c = { trip: [{ id: 'produce', u: 1 }], garden: false };
    var was = {}; BIZ.forEach(function (b) { was[b.id] = fill[b.id]; });
    take(c);
    var out = {};
    BIZ.forEach(function (b) { out[b.id] = was[b.id] - fill[b.id]; });
    return JSON.stringify(out);
  })()`));
  if (!(left.produce > 0) || Object.keys(left).some(k => k !== 'produce' && left[k] !== 0)) fail('a trip to Produce drained other shelves: ' + JSON.stringify(left));
}

// the stockroom: full to start, a truck before the store opens and when it runs low, and bare shelves when nothing comes
for (const type of ['super', 'diner', 'hardware', 'auto', 'pet', 'toy', 'sports', 'holiday', 'home']) {
  build(type, 100);
  run('clearShoppers()');
  const cap = run('roomCap()');
  if (run('stockLoads') !== cap) fail(`${type}: the stockroom did not start full (${run('stockLoads')} of ${cap})`);
  run('stockLoads = roomCap() * 0.5; truck = null; S.clk = CLOCK * 4.4 / 24');
  run('tick(1)');
  if (run('truck') !== null) fail(`${type}: a truck came before the morning hour`);
  run('S.clk = CLOCK * 4.49 / 24; tick(10)');
  if (!run('truck')) fail(`${type}: no truck came with the morning`);
  for (let t = 0; t < 400 && run('truck'); t++) run('tick(1)');
  if (run('truck') || run('stockLoads') < cap * 0.98) fail(`${type}: the morning truck left the stockroom at ${run('stockLoads')} of ${cap}`);
  // running low calls a truck
  run('S.clk = CLOCK / 2; stockLoads = roomCap() * 0.2; truck = null; tick(1)');
  if (!run('truck')) fail(`${type}: no truck was called when the stockroom ran low`);
  // with the road closed and the room empty the shelves run down, and shoppers with nothing on their trip leave
  run('STOCK.eta = 1e9; S.cash = 0; clearShoppers(); stockLoads = 0; truck = { eta: 1e9, left: 1 }');
  play(1200);
  const lowest = run('Math.min.apply(null, BIZ.filter(function (b) { return spendAt(b.id) > 0; }).map(function (b) { return fill[b.id]; }))');
  const gone = run('S.st.lost');
  if (!(lowest < 0.2) || gone === 0) fail(`${type}: with nothing coming the shelves stayed full (lowest ${lowest}, ${gone} lost)`);
  run('STOCK.eta = 60');
}

// a store opened from a save made before the stockroom had a level starts full, and one with a level keeps it
{
  build('diner', 60);
  run('save()');
  const key = run('KEY');
  const j = JSON.parse(store[key]);
  for (const r of j.cs) delete r.sk;
  store[key] = JSON.stringify(j);
  run('stockLoads = 0; load()');
  if (!near(run('stockLoads'), run('roomCap()'), 1e-9)) fail('a save with no stockroom level did not start with a full stockroom: ' + run('stockLoads'));
  run('stockLoads = 5; save()');
  run('stockLoads = 0; load()');
  if (!near(run('stockLoads'), 5, 1e-6)) fail('the stockroom level was not kept: ' + run('stockLoads'));
}

// seats: nobody sits without one, and the Dining Room's seats are what a diner has beside the bar
{
  build('diner', 120);
  run('fillStore()');
  const full = run('seats()');
  if (!(full > 30)) fail('a diner with everything built has only ' + full + ' seats');
  run('clearShoppers()');
  let worst = 0;
  for (let t = 0; t < 600; t += 0.5) {
    run('S.clk = CLOCK / 2; hold = false; S.x2 = 0; tick(0.5)');
    worst = Math.max(worst, run('seatsUsed() - seats()'));
  }
  if (worst > 0) fail('the diner had ' + worst + ' guests more than seats');
  run('delete S.b.dining; S.pi.patio = [0, 0, 0]; S.pl.patio = 0');
  const bar = run('seats()');
  if (!(bar < full)) fail(`taking out the Dining Room and the patio kept the seats (${bar} of ${full})`);
  run('S.b.dining = atLevel("dining", 30)');
  const want = Math.floor((7 + 5 * 4 + 2) * Math.pow(run('SEAT_STAR'), 3) + bar);
  if (run('seats()') !== want) fail(`the Dining Room at level 30 has ${run('seats()')} seats beside the bar, not ${want}`);
  // a Dining Room item sells nothing: it only adds seats
  if (run('spendAt("dining")') !== 0) fail('the Dining Room still adds to what a guest spends');
}

// the pieces of a place: every one does something, and a whole place does what the places did before
{
  const tot = { hall: { s: 1, tl: 0.349, ts: 0.484 }, serv: { d: 0.36 }, rest: { s: 0.24 }, lounge: { p: 0.665 }, head: { h: 0.2, hr: 10 } };
  for (const type of ['super', 'diner', 'hardware', 'auto', 'pet', 'toy', 'sports', 'holiday', 'home']) {
    build(type, 1);
    run('fillStore()');
    for (const id of run('kind().places')) {
      if (!run(`fxTab('${id}')`)) continue;
      const pieces = JSON.parse(run(`JSON.stringify(PL['${id}'].next.map(function (n, k) { return fxTab('${id}').at[k] || null; }))`));
      pieces.forEach((a, k) => { if (!a || !Object.keys(a).length) fail(`${type}: piece ${k} of ${id} does nothing`); });
      const want = JSON.parse(run(`JSON.stringify(fxTab('${id}').tot)`));
      for (const ch of Object.keys(want)) {
        const got = ch === 'tl' || ch === 'ts' || ch === 'p' ? run(`fxMul('${id}', '${ch}')`) : run(`fxAdd('${id}', '${ch}')`);
        if (!near(got, want[ch], 1e-9)) fail(`${type}: the whole ${id} gives ${got} in ${ch}, not ${want[ch]}`);
      }
      if (type === 'super' && tot[id]) for (const ch of Object.keys(tot[id])) if (!near(want[ch], tot[id][ch], 0.01)) fail(`${id} ${ch} total moved to ${want[ch]} from ${tot[id][ch]}`);
    }
  }
  // the diner's walk-in cooler holds stock and hardware's pro services bring contractors; neither raises spend
  build('diner', 1);
  run('fillStore()');
  if (run('fxAdd("rest", "s")') !== 0 || !(run('fxAdd("rest", "k")') > 0)) fail('diner: the walk-in cooler raises spend or holds no stock');
  build('hardware', 1);
  run('fillStore()');
  if (run('fxAdd("rest", "s")') !== 0 || !(run('fxAdd("rest", "d")') > 0)) fail('hardware: pro services raise spend or bring no shoppers');
  build('auto', 1);
  run('fillStore()');
  if (run('fxAdd("rest", "s")') !== 0 || !(run('fxAdd("rest", "d")') > 0)) fail('auto: the waiting room raises spend or brings no fleet customers');
  build('pet', 1);
  run('fillStore()');
  if (run('fxAdd("rest", "s")') !== 0 || !(run('fxAdd("rest", "d")') > 0)) fail('pet: the vet room raises spend or brings no owners with pets');
  build('toy', 1);
  run('fillStore()');
  if (run('fxAdd("rest", "s")') !== 0 || !(run('fxAdd("rest", "d")') > 0)) fail('toy: the party room raises spend or brings no birthday groups');
  build('sports', 1);
  run('fillStore()');
  if (run('fxAdd("rest", "s")') !== 0 || !(run('fxAdd("rest", "d")') > 0)) fail('sports: the rental room raises spend or brings no trip groups');
}

// the stockroom of a store that is left is kept, runs down while it is off screen and in time away, and is refilled by the
// morning truck, not given back full on return
{
  build('super', 60);
  run('S.cash = 1e30; openStore(TY.diner); for (var k = 0; k < 60; k++) { var o = best(options()); if (o) doOption(o); }');
  run('view(0)');
  run('stockLoads = 3; view(1)');
  const kept = run('S.cs[0].sk');
  if (Math.abs(kept - 3) > 1e-6) fail(`leaving a store keeps ${kept} loads, not 3`);
  run('S.clk = CLOCK / 2; hold = false; tick(0.5)');
  run('view(0)');
  const back = run('stockLoads');
  if (back > 3.5 || back < 0) fail(`a store left with 3 loads is back with ${back}`);
  run('view(1); stockLoads = roomCap(); view(0)');
  run('S.cs[0].sk = roomCap(); stockLoads = 0; view(1)');
  run('S.clk = CLOCK / 2; away(7200)');
  const off = run('S.cs[0].sk');
  if (!(off >= 0 && off < run('roomCap()'))) fail(`two hours away leave the off screen stockroom at ${off}, not a model value below full`);
  // a morning crossing on screen refills the store that is off screen
  run('S.cs[0].sk = 1; S.clk = STOCK.hour * CLOCK / 24 - 0.2; tick(0.5); tick(1.5)');
  if (!(run('S.cs[0].sk') > 20)) fail('the morning truck did not fill the stockroom of the store off screen');
}

if (failed) process.exit(1);
console.log('realism ok');
