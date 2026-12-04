// Every store type's plan names a shell with the fields store.js routes people, cars and the camera by, and the pieces
// that stand in it fit: the entrances in the front, a walkway to each, the doors in the back wall, the start view inside the
// camera's bounds.
//   node scripts/check_shell.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
globalThis.tl = k => k;
const { PLAN } = await import('../plan.js');
const LAND = await import('../land.js');
const { DINER } = await import('../diner.js');
const { HARDWARE } = await import('../hardware.js');
const { AUTO } = await import('../auto.js');
const { PET } = await import('../pet.js');
const { NATURE } = await import('../plan.js');
const { TOYS } = await import('../toys.js');
const { SPORTS } = await import('../sports.js');
const { HOLIDAY } = await import('../holiday.js');
const { HOME } = await import('../home.js');
const code = fs.readFileSync(path.join(root, 'store.js'), 'utf8').split(String.fromCharCode(13)).join('');
const kinds = (code.match(/var SHELLS = \{([^}]*)\}/) || [, ''])[1].split(',').map(s => s.split(':')[0].trim()).filter(Boolean);

let failed = false;
let bad = false;
const fail = msg => { console.error('FAIL: ' + msg); failed = true; bad = true; };
const need = {
  number: ['front', 'back', 'edge', 'wing', 'sb', 'lane', 'aisle', 'drive', 'road', 'curb', 'yard', 'stand', 'busX', 'fit', 'turn'],
  array: ['lot', 'lotX', 'walks', 'bounds', 'zoom']
};

for (const [name, plan] of [['super', PLAN], ['diner', DINER], ['hardware', HARDWARE], ['auto', AUTO], ['pet', PET], ['toy', TOYS], ['sports', SPORTS], ['holiday', HOLIDAY], ['home', HOME]]) {
  const sh = plan.shell;
  bad = false;
  if (!sh) { fail(name + ': no shell'); continue; }
  if (!kinds.includes(sh.kind)) fail(name + ': no builder for kind ' + sh.kind);
  need.number.forEach(k => { if (typeof sh[k] !== 'number') fail(name + ': shell.' + k + ' is not a number'); });
  need.array.forEach(k => { if (!Array.isArray(sh[k])) fail(name + ': shell.' + k + ' is not a list'); });
  ['light', 'nav', 'garden', 'nature', 'decor', 'spots', 'tags'].forEach(k => { if (!sh[k] || typeof sh[k] !== 'object') fail(name + ': shell.' + k + ' is missing'); });
  if (bad) continue;
  if (plan !== PLAN) {
    if (sh === PLAN.shell) fail(name + ': shares the supercenter shell object instead of a copy');
    for (const k of Object.keys(sh)) if (sh[k] && typeof sh[k] === 'object' && sh[k] === PLAN.shell[k]) fail(name + ': shell.' + k + ' shares an object with the supercenter shell');
  }
  if (typeof plan.bank.span !== 'number' || !(plan.bank.span > 0)) fail(name + ': bank.span is missing');
  if (!sh.wingDoor || !sh.wingDoor.out || !sh.wingDoor.in) fail(name + ': shell.wingDoor needs out and in');
  if (!sh.tags.hall) fail(name + ': no tag anchor for the hall');
  // the customer restrooms' doorway, inside and out, must not be covered by anything standing in front of the hall
  if (plan.wc) {
    [plan.wc.door.out, plan.wc.door.in].forEach(pt => {
      (plan.decor.front || []).concat((plan.front || []).map(f => ({ x: f[2], z: f[3] }))).forEach(e => {
        if (typeof e.x === 'number' && typeof e.z === 'number' && !e.flat && Math.abs(e.x - pt[0]) < 0.8 && Math.abs(e.z - pt[1]) < 0.5) fail(name + ': a front piece at ' + e.x.toFixed(2) + ', ' + e.z.toFixed(2) + ' covers the restroom door point ' + pt.map(v => v.toFixed(2)).join(', '));
      });
    });
  }
  // the checkout bank, built from the east end west, skipping the way in: every lane with its counter and queue, every kiosk and the
  // attendant stay inside the hall and clear of what stands in front of the bank
  if (!plan.bar) {
    const tw = plan.tillW || { lane: 1.9, self: 1.3 };
    const kinds = ['lane', 'lane', 'self', 'self', 'lane', 'self', 'self', 'self', 'self'];
    const gap = plan.bank.gap;
    let cx = plan.bank.x + kinds.reduce((w, k) => w + tw[k], 0) + (gap ? gap[1] - gap[0] : 0);
    let lo = plan.bank.x - 0.45;
    let hi = -1e9;
    const kiosks = [];
    kinds.forEach(k => {
      cx -= tw[k];
      if (gap && cx < gap[1] && cx + tw[k] > gap[0]) cx = gap[0] - tw[k];
      if (k === 'self') kiosks.push(cx + 0.35 + 0.55);
      lo = Math.min(lo, k === 'lane' ? cx + 0.95 - 1.05 : cx + 0.15);
      hi = Math.max(hi, k === 'lane' ? cx + 0.95 + 0.6 : cx + 0.9);
    });
    const hw = plan.west === undefined ? -sh.edge : plan.west;
    if (lo < hw - 0.1 || hi > sh.edge - 0.3) fail(name + ': the checkout bank reaches x ' + lo.toFixed(2) + ' to ' + hi.toFixed(2) + ', outside the hall ' + hw + ' to ' + sh.edge);
    // the attendant (bank.x - 0.25, a little behind the bank) and the podium he stands at must not stand where a kiosk's customer does
    const att = plan.bank.x - 0.25;
    kiosks.forEach(kx => { if (Math.abs(kx - att) < 0.6) fail(name + ': the attendant at x ' + att.toFixed(2) + ' stands where the customer of the kiosk at x ' + kx.toFixed(2) + ' does'); });
    (plan.decor.front || []).forEach(e => {
      if (typeof e.x !== 'number' || typeof e.z !== 'number' || e.flat) return;
      if (e.z > plan.bank.z - 1.7 && e.z < plan.bank.z + 1.0 && e.x > lo - 0.3 && e.x < hi + 0.3 && !(gap && e.x > gap[0] && e.x < gap[1])) fail(name + ': a front piece at ' + e.x.toFixed(2) + ', ' + e.z.toFixed(2) + ' stands in the checkout bank');
    });
  }
  // routing takes the nearest entrance and the walkway of the same index, so they have to be in the same order
  plan.entrances.forEach((en, i) => {
    const w = sh.walks[i];
    const near = plan.entrances.reduce((a, e, j) => (Math.abs(e.x - w) < Math.abs(plan.entrances[a].x - w) ? j : a), 0);
    if (near !== i) fail(name + ': walkway ' + i + ' at ' + w + ' is nearer entrance ' + near);
  });
  if (sh.walks.length !== plan.entrances.length) fail(name + ': ' + plan.entrances.length + ' entrances but ' + sh.walks.length + ' walkways');
  plan.entrances.forEach(en => { if (Math.abs(en.x) + en.w / 2 > sh.edge) fail(name + ': entrance at ' + en.x + ' is outside the front'); });
  plan.doors.forEach(d => { if (Math.abs(d) > sh.edge) fail(name + ': stock door at ' + d + ' is outside the back wall'); });
  plan.docks.forEach(d => { if (Math.abs(d) > sh.edge) fail(name + ': dock at ' + d + ' is outside the north wall'); });
  if (!(sh.sb < sh.back && sh.back < sh.front && sh.front < sh.lot[0] && sh.lot[0] < sh.lot[1])) fail(name + ': front, back, stockroom and lot are out of order');
  if (!(sh.edge < sh.wing)) fail(name + ': the wing wall is inside the building');
  if (sh.lane > sh.back || sh.lane < sh.sb) fail(name + ': the stockers\' lane is not in the stockroom');
  if (plan.idle.length < 1 || plan.idle.some(q => q[1] > sh.back || q[1] < sh.sb)) fail(name + ': a stocker waits outside the stockroom');
  const [x0, x1, z0, z1] = sh.bounds;
  if (plan.home.x < x0 || plan.home.x > x1 || plan.home.z < z0 || plan.home.z > z1) fail(name + ': the start view is outside the camera bounds');
  if (sh.zoom[0] >= sh.zoom[1]) fail(name + ': zoom range is empty');
  const west = plan.west === undefined ? -sh.edge : plan.west;
  const [gx, gz, nx, nz] = sh.nav.grid;
  if (gx > west || gz > sh.back || gx + nx * 0.25 < sh.wing || gz + nz * 0.25 < sh.front) fail(name + ': the walking grid does not cover the sales floor');
  ['lot', 'taxi', 'dock'].forEach(id => { if (!sh.spots[id] || !sh.tags[id]) fail(name + ': no spot or tag for ' + id); });
  if (!sh.nature.zones.length) fail(name + ': no scenery zones');
  const flat = LAND.FLAT[0];
  const inside = r => r[0] >= flat[0] && r[1] <= flat[1] && r[2] >= flat[2] && r[3] <= flat[3];
  sh.nature.zones.forEach(z => { if (!inside(z.r)) fail(name + ': scenery zone ' + z.r + ' is outside the flat ground'); });
  if (west < flat[0] || sh.wing > flat[1] || sh.sb < flat[2] || sh.lot[1] > flat[3]) fail(name + ': the building and lot do not fit inside the flat ground');
  if (!Array.isArray(sh.decor.out) || !Array.isArray(sh.decor.stock)) fail(name + ': shell.decor needs out and stock');
}


// store.js names models while it builds a type; one that is in no list the type loads draws nothing. For each type, the code its shell
// runs (the shell builder, the areas, front, wing and its yard, and every function those call) may name only models in the type's own
// lists and the ones every type loads. A ref has to be written whole, so a name joined onto a prefix is caught as the prefix
{
  const heads = [...code.matchAll(/^function (\w+)\(/gm)];
  const body = Object.create(null);
  heads.forEach(m => {
    const end = code.indexOf('\n}\n', m.index);
    body[m[1]] = code.slice(m.index, end < 0 ? code.length : end);
  });
  const calls = name => [...body[name].matchAll(/\b(\w+)\(/g)].map(m => m[1]).filter(n => body[n] && n !== name);
  const reach = (roots, skip) => {
    const done = new Set();
    const todo = [...roots];
    while (todo.length) { const n = todo.pop(); if (done.has(n) || !body[n] || skip.includes(n)) continue; done.add(n); calls(n).forEach(c => todo.push(c)); }
    return done;
  };
  const shellFn = kind => (code.match(/var SHELLS = \{([^}]*)\}/)[1].split(',').map(p => p.split(':').map(x => x.trim())).find(p => p[0] === kind) || [])[1];
  const yardFn = plan => (plan.loading ? 'buildLoadingYard' : plan.porch ? 'buildPorchYard' : plan.camp ? 'buildCampYard' : plan.play ? 'buildPlayYard' : plan.run ? 'buildDogRun' : plan.patio ? 'buildPatio' : plan.svc ? 'buildService' : plan.yard ? 'buildNursery' : plan.drive ? 'buildDrive' : 'buildGarden');
  const groups = fs.readdirSync(path.join(root, 'assets', 'models')).filter(d => fs.statSync(path.join(root, 'assets', 'models', d)).isDirectory());
  const re = new RegExp('[\'"]((?:' + groups.join('|') + ')/[A-Za-z0-9_\\-]+(?:[*%@~][^\'"]*)?)[\'"]', 'g');
  const shared = new Set();
  const walkInto = (set, v) => {
    if (typeof v === 'string') { if (v.indexOf('/') > 0) set.add(v.replace(/^\w+:/, '')); } else if (Array.isArray(v)) v.forEach(x => walkInto(set, x)); else if (v && typeof v === 'object') Object.keys(v).forEach(k => walkInto(set, v[k]));
  };
  // the models every type loads: scenery, cars, the list in store.js and what a swap stands in for
  [NATURE, LAND.REFS, (code.match(/var CARS = \[([^\]]*)\]/) || [, ''])[1].match(/[a-z]+\/[a-z-]+/g) || []].forEach(v => walkInto(shared, v));
  walkInto(shared, [...code.slice(code.indexOf('var SWAP = '), code.indexOf('var SWAP = ') + 600).matchAll(/'([a-z]+\/[^']+)'/g)].map(m => m[1]));
  walkInto(shared, (code.slice(code.indexOf("walk(['food/plate-rectangle"), code.indexOf('// a swapped model is never drawn')).match(/'[a-z]+\/[^']+'/g) || []).map(r => r.slice(1, -1)));
  for (const [name, plan] of [['super', PLAN], ['diner', DINER], ['hardware', HARDWARE], ['auto', AUTO], ['pet', PET], ['toy', TOYS], ['sports', SPORTS], ['holiday', HOLIDAY], ['home', HOME]]) {
    const own = new Set(shared);
    [plan.shell.decor, plan.areas, plan.front, plan.decor, plan.wing, plan.models, plan.carry].forEach(v => walkInto(own, v));
    // the building code picks one yard and draws a bar only for a bar plan
    const skip = ['buildLoadingYard', 'buildPorchYard', 'buildCampYard', 'buildPlayYard', 'buildDogRun', 'buildPatio', 'buildService', 'buildNursery', 'buildDrive', 'buildGarden', 'buildType'].filter(f => f !== yardFn(plan)).concat(plan.bar ? [] : ['buildBar']);
    const fns = reach([shellFn(plan.shell.kind), 'buildAreas', 'buildFront', 'buildWing', 'openCard', 'doorSign', 'decor', yardFn(plan)], skip);
    const bad = new Set();
    for (const f of fns) for (const m of body[f].matchAll(re)) if (!own.has(m[1]) && body[f].slice(m.index - 4, m.index) !== '=== ') bad.add(m[1]);
    if (bad.size) fail(name + ': store.js draws models its plan does not load: ' + [...bad].join(' '));
  }
}
if (failed) process.exit(1);
console.log('shells ok: super, diner, hardware, auto, pet, toy, sports, holiday, home');
