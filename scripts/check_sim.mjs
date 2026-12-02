// Loads the game's data and simulation in a node vm and checks them without a browser.
//   node scripts/check_sim.mjs            plays 20 minutes, saves, loads and compares, loads the v11 sample save
//   node scripts/check_sim.mjs --update   rewrites the sample save and the piece counts below from the current code
// The piece counts are what a saved item level means. When they change, saves from before mean something else, so the
// save version has to go up with a migration; then run with --update.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const fixture = path.join(root, 'scripts', 'fixtures', 'save-v11.json');
const update = process.argv.includes('--update');

const PIECES = {
  version: 'mainstreet.v11',
  count: '[["produce",7,5,7,5,4,2],["bakery",7,8,6,7,2],["dairy",7,8,6,7,2],["meat",8,6,4,4,6,2],["frozen",8,10,3,7,2],["pantry",7,6,5,6,4,2],["snacks",6,7,5,5,5,2],["toys",7,7,8,6,2],["tech",8,2,5,7,6,2],["kitchen",8,7,6,2,5,2],["clothes",6,5,8,3,6,2],["home",7,7,7,7,2],["office",7,7,6,8,2],["pets",6,6,6,5,5,2],["sports",4,6,7,4,7,2],["tools",6,4,6,7,5,2],["auto",5,5,6,4,8,2],["seasonal",8,4,7,3,6,2]]'
};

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

let failed = false;
const fail = msg => { console.error('FAIL: ' + msg); failed = true; };

// a department's pieces, item by item
const counts = JSON.stringify(run('BIZ.map(function (b) { return [b.id].concat(BZ[b.id].items.map(function (e) { return e.at.length; })); })'));
const key = run('KEY');

const sample = path.join(root, 'scripts', 'fixtures');
if (update) {
  now = Date.UTC(2026, 0, 1, 12);
  run('reset()');
  for (let i = 0; i < 20 * 60 * 30; i++) {
    run('tick(1 / 30)');
    now += 1000 / 30;
    if (i % 30 === 0) run('buyBest()');
  }
  run('save()');
  fs.mkdirSync(sample, { recursive: true });
  fs.writeFileSync(fixture, store[key] + '\n');
  let me = fs.readFileSync(fileURLToPath(import.meta.url), 'utf8');
  me = me.replace(/(version: ')[^']*(',\n  count: ').*(')/, `$1${key}$2${counts.replace(/\$/g, '$$$$')}$3`);
  fs.writeFileSync(fileURLToPath(import.meta.url), me);
  console.log('updated');
  process.exit(0);
}

if (key === PIECES.version && counts !== PIECES.count) {
  fail('the pieces in ITEMS changed but the save version is still ' + key + '; add a migration and a new version, then run with --update');
}

run('reset()');
const start = run('S.cash');
for (let i = 0; i < 20 * 60 * 30; i++) {
  run('tick(1 / 30)');
  now += 1000 / 30;
  if (i % 30 === 0) run('buyBest()');
}
const earned = run('S.all');
if (!(earned > start)) fail('20 minutes of play earned nothing');
if (!(run('Object.keys(S.b).length') >= 2)) fail('buyBest bought nothing past the first department');

run('save()');
const first = store[key];
if (!first) fail('save() wrote nothing');
run('S = fresh()');
run('load()');
const second = run('saved()');
if (JSON.parse(second).cash !== JSON.parse(first).cash) fail('cash changed across a save and load');
// loading fills in what an older save lacks, so the first load may add keys; after that a round trip changes nothing
run('save()');
run('S = fresh()');
run('load()');
if (run('saved()') !== second) fail('the save differs after a second save and load');

delete store[key];
store[key] = fs.readFileSync(fixture, 'utf8').trim();
const sampleSave = JSON.parse(store[key]);
run('S = fresh()');
run('load()');
const got = JSON.parse(run('saved()'));
// a game from before the chain starts again with its gems; the rest of what it was is not carried over
if (got.v !== run('SAVE_V') || got.gems !== sampleSave.gems || got.cash !== run('START_CASH')) fail('the v11 sample save did not become a new game with its gems');
if (Object.keys(got.b).join() !== 'produce' || got.cs.length !== 1 || got.rep !== 0) fail('the v11 sample save kept store progress');

// a save that cannot be read is kept as a backup before the new game replaces it; a newer one is left alone
const good = first;
for (const [name, text] of [['truncated', good.slice(0, good.length >> 1)], ['cash abc', JSON.stringify({ ...JSON.parse(good), cash: 'abc' })]]) {
  delete store[key + '.bak'];
  store[key] = text;
  run('S = fresh()');
  run('load()');
  run('save()');
  if (store[key + '.bak'] !== text) fail('the ' + name + ' save was not kept as a backup');
  if (!JSON.parse(store[key]).b) fail('no new game after the ' + name + ' save');
}
delete store[key + '.bak'];
delete store[key];
run('S = fresh()');
run('load()');
if (key + '.bak' in store) fail('an empty store made a backup');
const newer = JSON.stringify({ ...JSON.parse(good), v: 13 });
store[key] = newer;
run('S = fresh()');
run('load()');
run('save()');
if (store[key] !== newer || run('blocked') !== true) fail('a v13 save was not left alone');
run('blocked = false');

// an item that lost pieces keeps the pieces in total
{
  const o = JSON.parse(good);
  const id = Object.keys(o.b)[0];
  const n = run('BZ.' + id + '.items.length');
  o.b[id] = { l: 50, it: Array.from({ length: n }, () => 99) };
  store[key] = JSON.stringify(o);
  run('S = fresh()');
  run('load()');
  const got2 = run('S.b.' + id + '.l');
  if (got2 !== run('UPS')) fail('an over-full department kept ' + got2 + ' pieces, not ' + run('UPS'));
}

// a write that fails is reported once
{
  let calls = 0;
  const set = ctx.localStorage.setItem;
  ctx.localStorage.setItem = () => { throw new Error('full'); };
  ctx.hit = () => { calls++; };
  run('onSaveFail = hit');
  run('save()');
  run('save()');
  ctx.localStorage.setItem = set;
  if (calls !== 1) fail('a failed write was reported ' + calls + ' times');
}

// the time zone is held for 20 hours after it was taken, so flipping it does not give a second day
run('reset()');
const zone0 = run('S.tz.o');
const day0 = run('dayNum(clock())');
run('Date.prototype.getTimezoneOffset = function () { return -840; }');
run('zoneCheck()');
run('Date.prototype.getTimezoneOffset = function () { return 600; }');
run('zoneCheck()');
if (run('S.tz.o') !== zone0 || run('dayNum(clock())') !== day0) fail('a zone flip within 20 hours moved the day');
now += 21 * 3600000;
run('zoneCheck()');
if (run('S.tz.o') !== 600) fail('a changed zone was not taken on after 20 hours');

// a daily reward needs 20 hours since the last one, whatever the day number says
run('S.day = { n: 0, d: -1, t: 0 }');
if (!run('claimDaily()')) fail('the first daily reward was refused');
run('S.day.d -= 1');
if (run('daily().can')) fail('a second daily reward came within 20 hours');
now += 21 * 3600000;
if (!run('daily().can')) fail('the daily reward did not come back after 20 hours');

// a claim late one evening and a visit the next morning keeps the streak a day later
run('S.day = { n: 3, d: dayNum(clock()) - 1, t: clock() - 9 * 3600000 }');
if (run('daily().can') || !run('daily().gap')) fail('the gap was not reported as the reason');
now += 24 * 3600000;
if (!run('daily().can') || run('daily().idx') !== 3) fail('a claim 33 hours ago lost the streak');
now += 48 * 3600000;
if (run('daily().idx') !== 0) fail('a claim 105 hours ago kept the streak');

// doubling the away pay costs 5 gems an hour away, whatever x2 or a boost is running
for (const [x2, boost] of [[0, 0], [1, 0], [0, 7200], [1, 7200]]) {
  for (const [hours, gems] of [[1, 5], [8, 40], [20, 40]]) {
    run('reset()');
    run('S.iap.x2 = ' + x2 + '; S.x2 = ' + boost);
    run('away(' + hours * 3600 + ')');
    if (run('awayCost()') !== gems) fail(hours + ' h away cost ' + run('awayCost()') + ' gems (x2 ' + x2 + ', boost ' + boost + '), not ' + gems);
  }
}

// a VIP that is due but held back keeps its zero through a save and load
run('reset()');
run('fillStore()');
run('S.vt = 0.4; perkStep(1, true)');
run('save()');
run('S = fresh()');
run('load()');
if (run('S.vt') !== 0) fail('a due VIP timer came back as ' + run('S.vt'));

// a save kept by another device becomes the first save of a new install, and the saved game stays under the 1 MB the cloud allows
{
  const other = JSON.parse(good);
  other.ts = run('clock()') + 5000;
  const raw = JSON.stringify(other);
  delete store[key];
  if (run('hasSave()')) fail('an empty store has a save');
  if (!run('cloudSeed(' + JSON.stringify(raw) + ', "s1")') || !run('hasSave()')) fail('the cloud save was not stored as the first save');
  if (run('cloudSeed("{")') || run('cloudSeed(' + JSON.stringify(JSON.stringify({ v: 'x' })) + ')')) fail('a broken cloud save was stored');
  run('S = fresh()');
  run('load()');
  if (run('S.cl.base') !== 's1' || run('cloudSig(S)') !== run('S.cl.sig')) fail('the first save does not agree with the copy it came from');
  if (run('takeCloud(' + JSON.stringify(JSON.stringify({ ...other, v: 13 })) + ', "s2")')) fail('a cloud save from a newer build was read');
  if (run('blocked') !== true) fail('a cloud save from a newer build did not stop this build from saving');
  run('blocked = false');
  run('S.ads.pt = 700');
  run('save()');
  if (store[key].length > 1000000) fail('the save is ' + store[key].length + ' bytes, over the 1 MB the cloud allows');
}



// shortened figures keep their direction: progress goes down, targets and prices go up
for (const [v, dir, want] of [[11.65, 1, '12'], [11.4, -1, '11'], [1236, -1, '1.23K'], [1240, 1, '1.24K'], [1236, 1, '1.24K'], [999.2, 1, '1K'], [999999.5, 1, '1M'], [999999.5, -1, '999K'], [0, 1, '0'], [0, -1, '0'], [1e6, 1, '1M'], [1e6, -1, '1M']]) {
  const got3 = run('short(' + v + ', ' + dir + ')');
  if (got3 !== want) fail('short(' + v + ', ' + dir + ') gave ' + got3 + ', not ' + want);
}

// the ads, their consent and the side buttons start with the first star, not with minutes of play; a game that had them keeps them
{
  const loadAds = pt => {
    run('S = fresh()');
    run('S.ads.pt = ' + pt);
    const raw = JSON.parse(run('saved()'));
    // a save from before the field existed
    if (pt >= 180 && pt < 1000) delete raw.ads.on;
    store[key] = JSON.stringify(raw);
    run('S = fresh()');
    run('load()');
    return run('adsOpen()');
  };
  run('S = fresh()');
  run('S.ads.pt = 9999');
  if (run('adsOpen()')) fail('ads started on play time alone');
  if (loadAds(100)) fail('a game with 100 seconds of play and no star had its ads started');
  if (!loadAds(200)) fail('a game that had played past the old start lost its ads');
  // this build's own save keeps its answer: 200 seconds and no star stay closed through any number of loads
  if (loadAds(1000)) fail('a save of this build with 1000 seconds and no star opened its ads on load');
  {
    run('S = fresh()');
    run('S.ads.pt = 200');
    store[key] = run('saved()');
    run('S = fresh()');
    run('load()');
    store[key] = run('saved()');
    run('S = fresh()');
    run('load()');
    if (run('adsOpen()')) fail('a save of this build with no star opened its ads on a second load');
    const copy = JSON.stringify(JSON.parse(run('saved()')));
    run('S = fresh()');
    run('S.ads.pt = 200');
    run('meet(S, validate(' + copy + '), false)');
    if (run('S.ads.on')) fail('a copy of this build with no star opened the ads of another');
  }
  run('S = fresh()');
  run('starGems("super", "produce", 0)');
  if (!run('adsOpen()')) fail('the first star did not start the ads');
}

// a game from before the chain starts again and keeps its gems and purchases; a chain game is left as it is
{
  const paid = (tx, gems) => ({ tx, id: 'gems1', at: 7, gems, x2: 0, rep: 0, deal: 0, ask: 0 });
  const old = JSON.parse(fs.readFileSync(fixture, 'utf8').trim());
  old.gems = 500;
  old.iap = { ...old.iap, noads: 1, noadsTx: 'T1', noadsUser: 'U1', noadsAt: 5, tx: ['A'], rf: ['R'], paid: [paid('A', 80)] };
  old.hold = { dev: 'd1', at: 99 };
  store[key] = JSON.stringify(old);
  run('S = fresh()');
  run('load()');
  const n = JSON.parse(run('saved()'));
  if (n.gems !== 500 || n.iap.noads !== 1 || n.iap.noadsTx !== 'T1' || n.iap.tx.join() !== 'A' || n.iap.rf.join() !== 'R' || n.iap.paid.length !== 1 || n.hold.dev !== 'd1') {
    fail('a game from before the chain lost its gems or purchases');
  }
  if (n.cash !== run('START_CASH') || Object.keys(n.b).join() !== 'produce' || n.cs.length !== 1 || n.rep !== 0 || n.goal.join() !== '0,1,2') fail('a game from before the chain kept its progress');

  // a game made in a chain build is not reset
  const mine = JSON.parse(first);
  store[key] = first;
  run('S = fresh()');
  run('load()');
  const again = JSON.parse(run('saved()'));
  if (again.cash < mine.cash || Object.keys(again.b).join() !== Object.keys(mine.b).join() || again.cs.length !== mine.cs.length) fail('a chain game was reset on load');

  // an older copy that arrives later pays what the game has not paid, once, and does not replace the game
  run('S = fresh()');
  run('S.iap.paid = [' + JSON.stringify(paid('A', 80)) + ']; S.iap.tx = ["A"]; S.gems = 100');
  const cash = run('S.cash');
  const copy = JSON.stringify({ ...old, gems: 9999, iap: { ...old.iap, tx: ['A', 'B'], paid: [paid('A', 80), paid('B', 500)] } });
  if (run('takeCloud(' + JSON.stringify(copy) + ', "s8")')) fail('an older copy replaced a game');
  if (run('S.gems') !== 600 || run('S.cash') !== cash) fail('an older copy paid ' + (run('S.gems') - 100) + ' gems, not the one pack it brought');
  run('takeCloud(' + JSON.stringify(copy) + ', "s9")');
  if (run('S.gems') !== 600) fail('an older copy paid a purchase twice');
}

// saves the chain build wrote before looks and achievements moved into each store, made by that build's own saved(): one,
// two and three stores, each with and without a put in flight. They were signed another way and are not edits
{
  const old = JSON.parse(fs.readFileSync(path.join(sample, 'save-chain-before-looks.json'), 'utf8'));
  for (const name in old) {
    const o = old[name];
    now = o.ts;
    store[key] = JSON.stringify(o);
    run('S = fresh()');
    run('load()');
    const sig = run('cloudSig(S)');
    if (sig !== run('S.cl.sig')) fail('an unchanged save from before the move of looks read as edited (' + name + ')');
    if (o.cl.fly && sig !== run('S.cl.fly.sig')) fail('the put in flight of a save from before the move of looks was not re-signed (' + name + ')');
    o.gems += 1;
    store[key] = JSON.stringify(o);
    run('S = fresh()');
    run('load()');
    if (run('cloudSig(S)') === run('S.cl.sig')) fail('an edited save from before the move read as unchanged (' + name + ')');
  }
}

// a game made new from a save before the chain follows a chain game that has progress, whatever it played before
{
  const old = JSON.parse(fs.readFileSync(fixture, 'utf8').trim());
  old.ads = { ...old.ads, ap: 5000 };
  old.cl = { base: 'x:1', sig: 'y', bap: 4000, old: ['o1'], seen: { q: 1 }, force: 0, fly: null };
  store[key] = JSON.stringify(old);
  run('S = fresh()');
  run('load()');
  if (run('S.ads.ap') || run('S.cl.bap') || run('S.cl.base') || run('S.cl.old.join()') !== 'o1') fail('a converted game kept the sync state of the old one');
  run('S.ts = 1');
  const other = run('(function () { var keep = S; S = fresh(); openStore(TY.diner); S.ads.ap = 30; S.ts = 5; var r = saved(); S = keep; return r; })()');
  if (!run('takeCloud(' + JSON.stringify(other) + ', "z:2")') || run('S.cs.length') !== 2) fail('a converted game kept itself against a chain game with progress');
}

// a chain save with no stores keeps gems and purchases
{
  const o = JSON.parse(first);
  o.gems = 321;
  o.iap = { ...o.iap, noads: 1, noadsTx: 'T9' };
  o.cs = [];
  store[key] = JSON.stringify(o);
  run('S = fresh()');
  run('load()');
  if (run('S.gems') !== 321 || run('S.iap.noadsTx') !== 'T9' || run('S.cs.length') !== 1) fail('a save with no stores lost its gems or purchases');
  delete o.cs;
  store[key] = JSON.stringify(o);
  run('S = fresh()');
  run('load()');
  if (run('S.gems') !== 321) fail('a save with no store list lost its gems');
}

// erasing closes the ads until the new game's first star and keeps the daily caps
{
  run('S = fresh()');
  run('S.ads.on = 1; S.ads.pt = 500; S.ads.n.gems = 2');
  run('reset()');
  if (run('S.ads.on') || run('S.ads.pt') || run('adsOpen()')) fail('an erase left the ads open');
  if (run('S.ads.n.gems') !== 2) fail('an erase cleared the daily ad caps');
  run('starGems("super", "produce", 0)');
  if (!run('adsOpen()')) fail('the ads did not open at the first star after an erase');
}

// looks and achievements belong to each store; the ones about the whole chain are earned once
{
  const two = () => {
    run('reset()');
    run('openStore(TY.diner)');
    run('S.gems = 1000');
  };
  two();
  run("setLook('fresh')");
  run('view(0)');
  if (run("here().lk.on") !== 'classic' || run("lookState('fresh')") !== 'use') fail('a look put on in one store changed another');
  run("S.ac.o.dep2 = 1");
  if (run("lookState('neon')") !== 'buy') fail('a look that needs a chain achievement stayed shut');
  run("setLook('neon')");
  if (run('S.gems') !== 880 || run("lookState('neon')") !== 'on') fail('a look was not bought');
  run('view(1)');
  if (run("lookState('neon')") !== 'buy' || run("here().lk.on") !== 'fresh') fail('a look bought in one store was owned by another');
  run("here().ac.o.all2 = 0");
  if (run("lookState('gold')") !== 'lock') fail('a look that needs a store achievement opened without it');

  // a store earns its own, off screen too, and is paid for each
  two();
  run('S.cs[0].run = 2e7');
  run('S.gems = 0');
  const got = run('achieve().map(function (a) { return a.id; })');
  // opening the second store earned st1 as well
  if (got.join() !== 'all1,st1' || run('S.gems') !== 10) fail('the store off screen earned ' + got.join() + ' for ' + run('S.gems') + ' gems');
  if (run('achDone(ACH.all1)') || run('atStore(0, function () { return achDone(ACH.all1); })') !== true) fail('an achievement went to the wrong store');
  run('S.run = 2e7');
  run('S.gems = 0');
  if (run('achieve().map(function (a) { return a.id; })').join() !== 'all1' || run('S.gems') !== 5) fail('the second store did not earn its own copy');
  if (run('achieve().length')) fail('a store earned an achievement twice');
  // the chain's own are earned once
  run('S.rg.gifts = 30');
  run('S.gems = 0');
  if (run('achieve().map(function (a) { return a.id; })').join() !== 'gift1' || run('S.gems') !== 5) fail('a chain achievement did not pay once');
  run('view(0)');
  if (!run('achDone(ACH.gift1)') || run('achieve().length')) fail('a chain achievement was not the whole chain\'s');
  // the sales of the gold ones count in the store that earned them
  run('S.cs[0].ac.o.srv3 = 1');
  if (run('achMul()') <= 1 || run('atStore(1, achMul)') !== 1) fail('the sales of a gold achievement did not stay with its store');

  // both go through a save
  run('S.gems = 500; S.ac.o.dep2 = 1');
  run('view(0)');
  run("setLook('neon')");
  run('view(1)');
  run("setLook('fresh')");
  store[key] = run('saved()');
  run('S = fresh()');
  run('load()');
  if (!run('achDone(ACH.gift1)') || !run('S.cs[0].ac.o.all1') || !run('S.cs[1].ac.o.all1') || run('S.cs[1].lk.on') !== 'fresh' || !run('S.cs[0].lk.own.neon') || run('S.cs[1].lk.own.neon')) fail('the looks and achievements of the stores did not come back');
  if (run('cloudSig(S)') === run('(function () { var c = JSON.parse(saved()); c.cs[1].lk.on = "classic"; return cloudSig(c); })()')) fail('a look in use is not part of what a copy differs by');

  // a chain save from before: the looks bought go to every store, the achievements of a store to store one
  const o = JSON.parse(run('saved()'));
  for (const e of o.cs) { delete e.lk; delete e.ac; }
  o.lk = { on: 'rustic', own: { seaside: 1 }, top: 3 };
  o.ac = { o: { all1: 1, srv1: 1, gift1: 1 }, m: { dep: 5, star: 2 } };
  store[key] = JSON.stringify(o);
  run('S = fresh()');
  run('load()');
  const lk = [0, 1].map(i => run('S.cs[' + i + '].lk.on + "," + !!S.cs[' + i + '].lk.own.seaside')).join(' ');
  if (lk !== 'rustic,true rustic,true') fail('the looks of an older chain save were ' + lk);
  const ac = [0, 1].map(i => run('Object.keys(S.cs[' + i + '].ac.o).join()') + '/' + run('S.cs[' + i + '].ac.m.star || 0')).join(' ');
  if (ac !== 'srv1,all1/2 /0' || Object.keys(run('S.ac.o')).join() !== 'gift1' || run('S.ac.m.dep') !== 5) fail('the achievements of an older chain save were ' + ac);
}

// a v12 save with a missing or empty store list is read as a new game, and the damaged text is kept first
{
  const o = JSON.parse(first);
  o.gems = 77;
  for (const bad of [[], undefined]) {
    delete store[key + '.bak'];
    if (bad) o.cs = bad; else delete o.cs;
    const text = JSON.stringify(o);
    store[key] = text;
    run('S = fresh()');
    run('load()');
    if (store[key + '.bak'] !== text) fail('a save with no stores was read as a new game without a backup');
  }
  run('S = fresh()');
  const before = run('S.gems');
  delete store[key + '.bak'];
  const kept = run('takeCloud(' + JSON.stringify(JSON.stringify({ ...o, cs: [], gems: 5000 })) + ', "n:1")');
  if (kept || run('S.gems') !== before) fail('a copy with no stores replaced the game or paid its gems');
}

// a save whose ad record is a number or a string is read as having none
{
  const o = JSON.parse(first);
  o.gems = 77;
  for (const v of [5, 'x', true]) {
    o.ads = v;
    store[key] = JSON.stringify(o);
    run('S = fresh()');
    run('load()');
    if (run('S.gems') !== 77 || run('S.ads.on') !== 0) fail('a save with ads ' + JSON.stringify(v) + ' did not load');
  }
}

// the ad start and the play time of a game from before an erase do not come back into the erased one
{
  const grand = () => {
    run('S = fresh()');
    run('S.ads.on = 1; S.ads.pt = 400; S.ads.ap = 900; S.cl.force = 0');
    return JSON.parse(run('saved()'));
  };
  // a pre-erase copy meets the erased game as purchases only
  const old = grand();
  run('S = fresh()');
  run('S.cl.force = 0');
  now += 5000;
  run('reset()');
  const er = run('S.er');
  old.ts = er - 1000;
  old.hold.at = er - 1000;
  run('takeCloud(' + JSON.stringify(JSON.stringify(old)) + ', "p:1")');
  if (run('S.ads.on') || run('S.ads.pt') || run('adsOpen()')) fail('a copy from before an erase brought its ads back');
  // device A had the ads open; B erased; A takes B's erased game
  const a = grand();
  run('S = fresh()');
  run('S.cl.force = 0');
  const erased = JSON.stringify(JSON.parse(run('(function () { var k = S; S.er = 0; S = fresh(); S.cl.force = 0; S.er = ' + (now + 9000) + '; S.ts = ' + (now + 9000) + '; var r = saved(); S = k; return r; })()')));
  run('S = fresh()');
  run('S.ads.on = 1; S.ads.pt = 400; S.ads.ap = 900; S.cl.force = 0; S.cl.base = "x:0"; S.cl.sig = cloudSig(S)');
  now += 20000;
  if (!run('takeCloud(' + JSON.stringify(erased) + ', "b:9")')) fail('an erased game was not taken');
  if (run('S.ads.on') || run('S.ads.pt') || run('adsOpen()')) fail('the erased game took the ad start of the one it replaced');
}

if (failed) process.exit(1);
console.log('sim ok: earned ' + Math.round(earned) + ', ' + Object.keys(sampleSave.b).length + ' departments in the sample');
