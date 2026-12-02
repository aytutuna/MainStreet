// Walk-outs: the share of shoppers who leave because every line is full, as the sim measures it with shoppers on screen against
// what the model (walkouts() in sim.js) says, for stores with different numbers of cashiers.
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
// a store with the first n levels of the Checkouts and everything else full: the model and the shoppers must agree on roughly how many walk out
for (const lvl of [0, 1, 2, 4, 6]) {
  run('reset()');
  run('fillStore()');
  run(`S.pl.hall = ${lvl}; S.pi.hall = atPlace('hall', ${lvl}); S.cash = 0; clearShoppers();`);
  run('S.clk = CLOCK / 2');
  const model = run('walkouts()');
  const r = run('inRate() / capacity()');
  run('S.st.lost = 0; S.st.srv = 0;');
  // the clock must not close the store: keep it at noon
  for (let t = 0; t < 1500; t += 0.5) { run('S.clk = CLOCK / 2; hold = false; tick(0.5)'); }
  const lost = run('S.st.lost');
  const srv = run('S.st.srv');
  if (Math.abs(100 * model - 100 * lost / Math.max(1, lost + srv)) > 8) { console.error('FAIL: at hall level ' + lvl + ' the model walk-outs differ from the shoppers'); failed = true; }
  rows.push([lvl, r.toFixed(2), (100 * model).toFixed(1), (100 * lost / Math.max(1, lost + srv)).toFixed(1)]);
}
console.log('hall level, load, model %, measured %');
rows.forEach(r => console.log(r.join('  ')));

if (failed) process.exit(1);
console.log('walkouts ok');
