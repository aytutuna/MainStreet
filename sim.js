// the chain builds keep their own save and cloud slot, so a build from main never meets a v12 save; the first run starts a
// new game with the gems and purchases of mainstreet.v11 and leaves that save as it is. P4.9 goes back to the plain names
var SLOT = 'chain';
var KEY = 'mainstreet.chain';
var FROM_KEY = 'mainstreet.chain.from';
var OLD_KEYS = ['mainstreet.v10', 'mainstreet.v9', 'mainstreet.v8', 'mainstreet.v7', 'mainstreet.v6', 'mainstreet.v5', 'mainstreet.v4', 'mainstreet.v3', 'mainstreet.v2', 'mainstreet.v1', 'mainstreet.won'];
var MAX_AWAY = 8 * 3600;
var START_CASH = 5;
// stars the newest store needs before the next one opens: OPEN_AT for the second store, OPEN_STEP more for each store after
var OPEN_AT = 16;
var OPEN_STEP = 2;
var MAX_STORES = 30;
var X2_COST = 20;
var AWAY_X2 = 5;
// the share of the live rate a store earns while the player is away: nobody is there to spend it as it comes in
var AWAY_SHARE = 0.1;
var X2_SECS = 1800;
var WARP_COST = 150;
var WARP_SECS = 3600;
var DAILY = [
  { cash: 2 }, { gems: 5 }, { x2: 30 }, { cash: 30 }, { gems: 10 }, { cash: 60 }, { gems: 25, x2: 60, cash: 120 }
];

// shoppers a second: on foot (more for a bigger store and the garden), by car for each Parking level, by taxi for
// each Taxi Stand level, and garden visitors who only buy a plant
var WALK0 = 0.1;
var PER_DEPT = 0.006;
var DRAW = 0.0025;
var PER_LOT = 0.035;
var PER_TAXI = 0.02;
var PER_GARDEN = 0.015;
var PER_PATIO = 0.01;
var GARDEN_IN = 0.025;
// seconds at the till for one shopper at Checkouts level 0, each level a little faster; GAP is the walk up to it
var LANE_T = 7;
var SELF_T = 11;
var PLANT_T = 3;
var GAP = { lane: 1, self: 2, garden: 1.5 };
var CAP = 4;
var TRAIN_ITEM = 100;
var PATIENCE = 6;
var SHOP_T = 30;
var PLANT = 0.3;
// goods are counted in shoppers: a box holds what BOX shoppers take from a department, a dolly carries its boxes, and a
// full department holds SHELF loads. A stocker takes SHELVE seconds to put a load out
var SHELF = 6;
var SHELVE = 4;
var BOX = 8;
// each Staff level cuts the stockers' work in its department to this share
var STAFF = 0.7;
// From its second star a department is fuller and puts more in each basket: every star after the first makes its goods leave the shelves STAR_NEED times faster, and the
// till takes a store's shoppers (1 + STAR_TILL times the average stars past the first of its departments) times as long. Without these the
// stockers, trucks and tills of a full store would have four times the work they need, and the last levels of the stockroom, the
// break room and the checkouts would add nothing. A type can set its own with sn and st
var STAR_NEED = 3.7;
var STAR_TILL = 2.55;

// a game day lasts CLOCK real seconds. The store shuts from SHUT[0] to SHUT[1] o'clock, six game hours that are six minutes
// of play, and the clock starts at START_H, so a new game meets its first night after 18 minutes
var CLOCK = 1440;
var SHUT = [0, 6];
var START_H = 6;
var speed = 1;
var shutNow = null;
// server time: the last answer from the time source plus the monotonic time since it, so a changed phone clock moves
// nothing. Until the first answer, and in tests, it is the phone's clock
var synced = null;
var ZONE_HOURS = 20;
var DAILY_GAP = 20 * 3600000;
var clock = function () { return synced ? synced.ms + performance.now() - synced.at : Date.now(); };
var onShopper = null;
var onMission = null;
var onYesterday = null;
var SAVE_V = 12;
var onSaveFail = null;
var onSaved = null;
var saveFailed = false;
// a save from a newer build is left alone
var blocked = false;
var BZ = {};
// where each department and place stands in its type's lists
TYPES.forEach(function (t) {
  t.di = {};
  t.depts.forEach(function (id, i) { t.di[id] = i; });
  t.pd = {};
  t.places.forEach(function (id) { t.pd[id] = 1; });
});
BIZ.forEach(function (b, i) {
  var it = ITEMS[b.id];
  b.i = i;
  b.items = it.it.map(function (e) { return { name: e[0], stat: e[1], at: [] }; });
  for (var k = 0; k < it.of.length; k++) b.items[+it.of.charAt(k)].at.push(k);
  b.first = +it.of.charAt(0);
  b.sn = 0;
  b.items.forEach(function (e) { if (e.stat === 'sell') b.sn += e.at.length; });
  BZ[b.id] = b;
});
PLACES.forEach(function (p) {
  // got: how many of each item the place starts with, like the first lane and the first stocker
  p.items = p.it.map(function (n, j) { return { name: n, at: [], got: p.got ? p.got[j] : 0 }; });
  p.rk = [];
  p.oi = p.of.split('').map(Number);
  for (var k = 0; k < p.of.length; k++) {
    var e = p.items[+p.of.charAt(k)];
    p.rk.push(e.at.length);
    e.at.push(k);
  }
});

// A place keeps its levels and prices in every store type but is worded by the type: pl on a type gives a place's name, the
// department it comes after, and its pieces and items in the type's words. The supercenter's wording is the default, and
// the words of the store on screen are the ones a place holds
var PL0 = {};
PLACES.forEach(function (p) { PL0[p.id] = { name: p.name, after: p.after, next: p.next, it: p.items.map(function (x) { return x.name; }) }; });

function typeTexts() {
  var t = kind();
  PLACES.forEach(function (p) {
    var o = t.pl && t.pl[p.id] || PL0[p.id];
    p.name = o.name;
    p.after = o.after;
    p.next = o.next;
    p.items.forEach(function (x, j) { x.name = o.it[j]; });
  });
}

var S = fresh();

function fresh() {
  var s = { v: SAVE_V, cash: START_CASH, gems: 0, rep: 0, pk: {}, run: 0, all: 0, sg: {}, pend: 0, pr: 0, ps: 0, x2: 0, call: 0, vt: rnd(VIP.first), b: {}, ms: {},
    st: { srv: 0, lost: 0, sr: 0, t: 0 }, goal: [0, 1, 2], gn: 3, gd: {}, day: { n: 0, d: -1, t: 0 }, tz: { o: zone(), at: clock() }, mi: { d: -1, m: [], b: 0 }, rg: { o: {}, days: 0, gifts: 0, combo: 0 }, ac: { o: {}, m: {} },
    ask: 0, clk: START_H * CLOCK / 24, iap: { noads: 0, x2: 0, starter: 0, noadsTx: '', x2Tx: '', noadsUser: '', x2User: '', noadsAt: 0, x2At: 0, wait: {}, tx: [], rf: [], paid: [] }, cl: { base: '', sig: '', bap: 0, old: [], seen: {}, force: 0, fly: null }, er: 0, ads: { d: -1, n: {}, gw: 0, pt: 0, ap: 0, li: 0, sd: 0, on: 0 }, hold: { dev: '', at: 0 }, ot: 0, ru: null, intro: {}, ts: clock() };
  noPlaces(s);
  s.b.produce = atLevel('produce', 1);
  // the stores of the chain. The one on screen is cs[cur] and S.b, S.pl, S.pi and S.ms are its own objects
  s.cs = [{ t: TYPES[0].id, m: TYPES[0].mul, c: TYPES[0].cost, run: 0, sr: 0, b: s.b, pl: s.pl, pi: s.pi, ms: s.ms, tr: {}, sk: -1 }];
  ownStuff(s.cs[0]);
  s.cur = 0;
  return s;
}

function here() {
  return S.cs[S.cur];
}

function nStores() {
  return S.cs.length;
}

// the type of the store on screen
function kind() {
  return TY[here().t];
}

// each store type words the game in its own way: a text with a version for the type (key.diner, key.hw) is read as that
// version in that store, the supercenter's words are the key itself
function tk(key) {
  var v = kind().voc;
  return v && LANG.en[key + '.' + v] !== undefined ? key + '.' + v : key;
}

// whether the store on screen is built with this department
function built(id) {
  return kind().di[id] !== undefined;
}

// what a store keeps for itself: the looks it owns and wears, the achievements it earned
function ownStuff(r) {
  r.lk = { on: 'classic', own: {} };
  r.ac = { o: {}, m: {} };
}

// a store with no places: S.pl is each place's total level, S.pi the level of each of its items
function noPlaces(s) {
  s.pl = {};
  s.pi = {};
  PLACES.forEach(function (p) {
    s.pl[p.id] = 0;
    s.pi[p.id] = atPlace(p.id, 0);
  });
}

// numbers: 1.2K, 3.4M, 5.6B, 7.8T and so on up to Dc, then 1.5e42
var SUFFIX = null;

// dir 1 rounds up and -1 down (progress against a target, money against a price); without it the nearest figure is shown
function short(v, dir) {
  if (!isFinite(v)) return '∞';
  if (!SUFFIX) SUFFIX = tl('num.suffixes').split(',');
  if (dir && v < 1000) {
    v = dir > 0 ? Math.ceil(v - 1e-9) : Math.floor(v + 1e-9);
    if (v < 1000) return fmtn(v + 0);
  } else if (v < 1000) {
    return fmtn(v < 10 && v !== Math.floor(v) ? Math.round(v * 10) / 10 : Math.floor(v));
  }
  var i = Math.floor(Math.log10(v) / 3);
  var x = v / Math.pow(1000, i);
  if (dir) {
    var f = Math.pow(10, 2 - Math.floor(Math.log10(x)));
    x = (dir > 0 ? Math.ceil(x * f - 1e-9) : Math.floor(x * f + 1e-9)) / f;
    if (x >= 1000) {
      x /= 1000;
      i++;
    }
  } else if (x >= 999.5) {
    x /= 1000;
    i++;
  }
  if (i < SUFFIX.length) return fmtn(dir ? x : Number(x.toPrecision(3))) + SUFFIX[i];
  var e = Math.floor(Math.log10(v));
  var m = Number((v / Math.pow(10, e)).toPrecision(2));
  if (m >= 10) {
    m = 1;
    e++;
  }
  return fmtn(m) + 'e' + e;
}

function lv(id) {
  return S.b[id] ? S.b[id].l : 0;
}

function has(id) {
  return lv(id) > 0;
}

// a department can be opened once the one before it in its store's list is open
function avail(id) {
  var t = kind();
  var i = t.di[id];
  return has(id) || i === 0 || (i > 0 && has(t.depts[i - 1]));
}

// a department at level l has the first l upgrades of plan.js in; an item's level is how many of its own are among them
function atLevel(id, l) {
  var it = BZ[id].items.map(function (e) {
    var n = 0;
    e.at.forEach(function (k) { if (k < l) n++; });
    return n;
  });
  return { l: l, it: it };
}

// a place at level l has the first l pieces of its next list in; an item's level is how many of its own are among them
function atPlace(id, l) {
  return PL[id].items.map(function (e) {
    var n = 0;
    e.at.forEach(function (k) { if (k < l) n++; });
    return n;
  });
}

// whether a place has piece k of its next list, which is its item's rank-th piece; -1 is what stands from the start
function placeHas(id, k) {
  var p = PL[id];
  return k < 0 || S.pi[id][+p.of.charAt(k)] > p.rk[k];
}

// the effect table of a place in the store on screen: its type's own, or the one every type shares. The first time a table is
// used it is turned into a list of pieces for each channel, with what each is worth
function fxTab(id) {
  var t = kind().fx;
  var f = t && t[id] || FX[id];
  if (f && !f.sum) {
    f.sum = {};
    f.at.forEach(function (a) { for (var ch in a) f.sum[ch] = (f.sum[ch] || 0) + a[ch]; });
    f.ch = {};
    f.at.forEach(function (a, k) {
      for (var ch in a) {
        if (!a[ch]) continue;
        (f.ch[ch] = f.ch[ch] || []).push([k, f.tot[ch] * a[ch] / f.sum[ch], Math.pow(f.tot[ch], a[ch] / f.sum[ch])]);
      }
    });
  }
  return f;
}

// what the pieces a place has add up to in a channel: the share of the place's total they carry, times it
function fxPart(id, ch, mul) {
  var f = fxTab(id);
  var n = mul ? 1 : 0;
  var list = f && f.ch[ch];
  if (!list) return n;
  var p = PL[id];
  var pi = S.pi[id];
  for (var i = 0; i < list.length; i++) {
    var e = list[i];
    if (pi[p.oi[e[0]]] <= p.rk[e[0]]) continue;
    if (mul) n *= e[2];
    else n += e[1];
  }
  return n;
}

function fxAdd(id, ch) {
  return fxPart(id, ch, false);
}

function fxMul(id, ch) {
  return fxPart(id, ch, true);
}

// what the Head Office adds to income
function headMul() {
  return 1 + fxAdd('head', 'h');
}

// the levels in a department's items of one stat
function statLv(id, stat) {
  var e = S.b[id];
  var n = 0;
  if (e) BZ[id].items.forEach(function (x, j) { if (x.stat === stat) n += e.it[j]; });
  return n;
}

function starsAt(l) {
  var n = 0;
  STAR_AT.forEach(function (a) { if (l >= a) n++; });
  return n;
}

function deptStars(id) {
  return starsAt(lv(id));
}

// the plan.js indexes of the pieces a department has, which are the first it[j] of each item
function pieces(id) {
  var e = S.b[id];
  var out = [];
  if (e) BZ[id].items.forEach(function (x, j) { out = out.concat(x.at.slice(0, e.it[j])); });
  return out;
}

function drawLv() {
  var n = 0;
  BIZ.forEach(function (b) { n += statLv(b.id, 'draw'); });
  return n;
}

function gmul() {
  return here().m * (1 + fxAdd('hall', 's')) * (1 + fxAdd('rest', 's')) * pv('sales') * regMul() * achMul();
}

// the regulars owned, each adding a little to sales and the whole set a little more
function regOwned() {
  var n = 0;
  for (var i = 0; i < REGS.length; i++) if (S.rg.o[REGS[i].id]) n++;
  return n;
}

function regMul() {
  var n = regOwned();
  return 1 + REGC.sales * n + (n === REGS.length ? REGC.set : 0);
}

function bmul() {
  return (S.x2 > 0 ? 2 : 1) * (S.iap.x2 ? 2 : 1) * headMul();
}

function maxAway() {
  return MAX_AWAY + 3600 * (headTop() + pv('away'));
}

// what the break room does to the time a till or a stocker takes
function pace() {
  return fxMul('lounge', 'p') * fxMul('rest', 'p') * pv('pace');
}

// what each sales level adds to a shopper's basket: a full department sells what UPS levels of sales used to, however
// many of its upgrades are sales ones
function perSell(id) {
  return BZ[id].sn ? BZ[id].s * UPS / BZ[id].sn * Math.pow(STAR_MUL, deptStars(id)) * gmul() : 0;
}

function spendAt(id) {
  return perSell(id) * statLv(id, 'sell');
}

// what a shopper pays at the till: something from every open department
function basket() {
  var v = 0;
  BIZ.forEach(function (b) { v += spendAt(b.id); });
  return v;
}

function plant() {
  return basket() * PLANT;
}

function opened() {
  var n = 0;
  BIZ.forEach(function (b) { if (has(b.id)) n++; });
  return n;
}

function dayHour() {
  return S.clk * 24 / CLOCK;
}

// the clock is in the hours the store shuts
function nightHours() {
  var h = dayHour();
  var wraps = SHUT[0] > SHUT[1];
  return wraps ? h >= SHUT[0] || h < SHUT[1] : h >= SHUT[0] && h < SHUT[1];
}

// closed for the night unless the store stays open all night or tonight was opened (S.ot, cleared when the hours end)
function shut() {
  return !pv('night') && !S.ot && nightHours();
}

// keeps tonight's closing off until the morning, for the gems or the ad that paid for it
function openTonight(paid) {
  if (!shut() || (!paid && S.gems < NIGHT.gems)) return false;
  if (!paid) S.gems -= NIGHT.gems;
  S.ot = 1;
  return true;
}

// the share of a day the store is open
function openShare() {
  return pv('night') ? 1 : 1 - ((SHUT[1] - SHUT[0] + 24) % 24) / 24;
}

// the seconds of the s from the clock reading at that the store is open: the closed hours inside the span are taken out,
// whole days by their share and the rest by where the span starts and ends in the day
function openSecs(at, s) {
  if (pv('night') || s <= 0) return s;
  var a = SHUT[0] * CLOCK / 24;
  var b = SHUT[1] * CLOCK / 24;
  var spans = a > b ? [[0, b], [a, CLOCK]] : [[a, b]];
  // closed seconds from the start of the day to x
  function shutTo(x) {
    var d = Math.floor(x / CLOCK);
    var y = x - d * CLOCK;
    var n = d * (CLOCK * (1 - openShare()));
    spans.forEach(function (p) { n += Math.max(0, Math.min(y, p[1]) - p[0]); });
    return n;
  }
  return s - (shutTo(at + s) - shutTo(at));
}

function stamp() {
  return fmtClock(Math.floor(S.clk * 1440 / CLOCK));
}

// the first purchase is what the opening prompt waits for
function started() {
  var n = 0;
  BIZ.forEach(function (b) { n += lv(b.id); });
  PLACES.forEach(function (p) { n += S.pl[p.id]; });
  return n > 1 || nStores() > 1 || S.day.n > 0;
}

function flow() {
  var p = S.pl;
  var m = 1 + fxAdd('serv', 'd') + fxAdd('rest', 'd');
  return { walk: (WALK0 + PER_DEPT * opened() + DRAW * drawLv() + PER_GARDEN * p.garden + PER_PATIO * p.patio) * m, car: PER_LOT * p.lot * m, taxi: PER_TAXI * p.taxi * m, garden: GARDEN_IN * p.garden };
}

function inRate() {
  var f = flow();
  return f.walk + f.car + f.taxi;
}

// how much longer a till takes with the fuller baskets of departments that have stars
function basketT() {
  var s = 0;
  var w = 0;
  BIZ.forEach(function (b) {
    var e = S.b[b.id];
    var v = e ? spendAt(b.id) / Math.pow(STAR_MUL, deptStars(b.id)) : 0;
    if (!v) return;
    w += v;
    s += v * Math.max(0, starsAt(e.l) - 1);
  });
  return 1 + (kind().st || STAR_TILL) * (w ? s / w : 0);
}

// how many times faster a department's goods leave the shelves than those of a department with no star
function needK(id) {
  return Math.pow(kind().sn || STAR_NEED, Math.max(0, deptStars(id) - 1));
}

// seconds to serve one at a till of kind k; i is the till's number in TILLS, and a trained cashier is faster
function svc(k, i) {
  var so = i === undefined ? -1 : staffOf(i);
  var tr = so >= 0 ? Math.pow(TRAIN.cut, staffLv(so) - 1) : 1;
  return (k === 'lane' ? LANE_T * fxMul('hall', 'tl') * tr * basketT() : k === 'self' ? SELF_T * fxMul('hall', 'ts') * tr * basketT() : PLANT_T) * pace();
}

// the number of the till whose staff serve at till i, or -1 when nobody there can be trained: a cashier at a lane, and in the
// diner the server of a pair of stools, who is trained under the first stool of the pair
function staffOf(i) {
  var t = TILLS[i];
  if (!t) return -1;
  if (t.k === 'lane') return i;
  if (t.k !== 'self' || kind().staff !== 'waiter') return -1;
  return i > 0 && TILLS[i - 1].k === 'self' && TILLS[i - 1].lv === t.lv ? i - 1 : i;
}

// a staffed till's cashier is at level 1 until trained, up to TRAIN.max; each store keeps its own
function staffLv(i) {
  var t = here().tr;
  return 1 + Math.min(TRAIN.max - 1, t && t[i] || 0);
}

// what the Checkouts piece that added till i cost to hire; the first cashier counts as the first piece
function hireCost(i) {
  return PL.hall.cost[Math.max(0, TILLS[i].lv - 1)] * (1 - pv('cheap')) * storeCost();
}

// the price of training till i's cashier one level, or 0 when there is none to train or none to pay for
function trainCost(i) {
  var t = TILLS[i];
  var n = staffLv(i);
  if (staffOf(i) !== i || n >= TRAIN.max || !placeHas('hall', t.lv - 1) || !kind().pd.hall) return 0;
  return hireCost(i) * TRAIN.price[n - 1];
}

function buyTrain(i) {
  var c = trainCost(i);
  if (!c || S.cash < c) return null;
  S.cash -= c;
  var r = here();
  if (!r.tr) r.tr = {};
  r.tr[i] = (r.tr[i] || 0) + 1;
  mis('buy', 1);
  return { id: 'hall', item: i, train: true, level: staffLv(i) };
}

// shoppers a second the open tills can take
function capacity() {
  var c = 0;
  TILLS.forEach(function (t, i) { if (placeHas('hall', t.lv - 1)) c += 1 / (svc(t.k, i) + GAP[t.k]); });
  return c;
}

// The share of shoppers who find every line full and walk out, by how loaded the tills are (the shoppers who come against what
// the tills take). Measured with shoppers on screen in every store type, along a buy-best game and in stores with a few
// cashiers (scripts/check_walkouts.mjs): the shoppers do not come at random but in steps, so almost nobody leaves below about
// half load, then it climbs, and past full load the tills take what they can and some of the rest wait out their patience
var WALK = [[0.5, 0], [0.65, 0.015], [0.85, 0.04], [1, 0.09], [1.08, 0.14], [1.36, 0.24], [2.5, 0.55], [6, 0.73], [20, 0.88]];

// the walk-outs of a load r, the shoppers who come against what can take them
function loadLoss(r) {
  if (r <= WALK[0][0]) return 0;
  for (var i = 1; i < WALK.length; i++) {
    if (r <= WALK[i][0]) return WALK[i - 1][1] + (WALK[i][1] - WALK[i - 1][1]) * (r - WALK[i - 1][0]) / (WALK[i][0] - WALK[i - 1][0]);
  }
  return WALK[WALK.length - 1][1];
}

function walkouts() {
  var c = capacity();
  var a = inRate();
  if (a <= 0) return 0;
  if (!(c > 0)) return 1;
  return loadLoss(a / c);
}

// the share of shoppers who leave without buying, because the lines are full or, in a diner, there is no seat
function lostShare() {
  var a = inRate();
  if (a <= 0) return 0;
  var w = walkouts();
  return 1 - (1 - w) * (1 - seatBlock(Math.min(a * (1 - w), capacity())));
}

// A diner's guests sit to eat, so the seats can be the limit as well as the waiters. A waiter's section is SEATS.lane seats at
// the bar or tables and a pair of stools SEATS.self each, a Dining Room booth seats one, a row of its tables and chairs
// SEATS.row and a patio row SEATS.patio. A guest has a seat from the moment they join a line until EAT_T seconds after
// paying; each star of the Dining Room refits it for SEAT_STAR times the seats
var SEATS = { lane: 4, self: 1, booth: 1, row: 4, patio: 8 };
var SEAT_STAR = 1.25;
var EAT_T = 24;
// seats' worth of guests that wait for a seat at the front instead of being turned away at once
var SEAT_WAIT = 0;
// a guest also sits in the line for the guests ahead, which takes about this many times what a till needs
var SEAT_Q = 1.3;
var eating = [];

// the seats of the store on screen, or Infinity for a store where nobody sits
function seats() {
  if (!kind().seated) return Infinity;
  var n = 0;
  TILLS.forEach(function (t) { if (placeHas('hall', t.lv - 1)) n += SEATS[t.k]; });
  var d = S.b.dining;
  if (d) {
    var rows = Math.min(d.it[1], d.it[2], 5);
    n += (d.it[0] * SEATS.booth + rows * SEATS.row + Math.max(0, d.it[2] - 5)) * Math.pow(SEAT_STAR, deptStars('dining'));
  }
  if (S.pi.patio && S.pi.patio[0] > 0) n += S.pi.patio[1] * SEATS.patio;
  return Math.floor(n + 1e-9);
}

// guests with a seat now: in a line or finishing their meal
function seatsUsed() {
  var n = eating.length;
  tills.forEach(function (t) { if (t.k !== 'garden') n += t.q.length; });
  return n;
}

// the share of arrivals who find every seat taken, by the seats the guests ask for against the seats there are: a guest
// keeps a seat for the time a till takes plus EAT_T, and arrivals come in steps as at the tills
function seatBlock(a) {
  var m = seats();
  if (m === Infinity || a <= 0) return 0;
  var c = capacity();
  var open = 0;
  TILLS.forEach(function (t) { if (placeHas('hall', t.lv - 1)) open++; });
  return loadLoss(a * (SEAT_Q * open / c + EAT_T) / (m + SEAT_WAIT));
}

// guests a second the seats can take, when each keeps a seat for the time a till takes plus EAT_T
function seatCap() {
  var m = seats();
  if (m === Infinity) return Infinity;
  var open = 0;
  TILLS.forEach(function (t) { if (placeHas('hall', t.lv - 1)) open++; });
  return m / (SEAT_Q * open / capacity() + EAT_T);
}

// shoppers a second the tills serve: those who come and do not walk out, never more than the tills can take, and in a diner
// those who find a seat
function served() {
  var s = Math.min(inRate() * (1 - walkouts()), capacity());
  return s * (1 - seatBlock(s));
}

function gardenServed() {
  return S.pl.garden ? Math.min(flow().garden, 1 / (svc('garden') + GAP.garden)) : 0;
}

// the stockers, and how many boxes each one's dolly carries
function crewAt() {
  return [1 + S.pi.dock[0], 2 + S.pi.dock[1]];
}

// shoppers one dolly load keeps supplied
function dolly() {
  return BOX * crewAt()[1];
}

function walkT(id) {
  return BZ[id].w * pace();
}

function shelveT() {
  return SHELVE * pace();
}

function trip(id) {
  return 2 * walkT(id) + shelveT();
}

// stocker seconds a second it takes to keep a department full for n shoppers a second
function need(id, n) {
  return spendAt(id) ? n * trip(id) / dolly() * Math.pow(STAFF, statLv(id, 'staff')) * needK(id) : 0;
}

// what a load is worth on the shelves once the department's clerks have put it out
function lift(id) {
  return Math.pow(STAFF, -statLv(id, 'staff'));
}

// shoppers a second the stockers can keep every open department full for
function stockCap() {
  var t = 0;
  var l = 0;
  var d = dolly();
  BIZ.forEach(function (b) {
    if (!spendAt(b.id)) return;
    t += trip(b.id) / d * Math.pow(STAFF, statLv(b.id, 'staff')) * needK(b.id);
    l += needK(b.id) / (d * lift(b.id));
  });
  return Math.min(crewAt()[0] / t, l > 0 ? supplyEff() / l : Infinity);
}

// the departments with goods to sell, best first by what a stocker's second there earns. The stockers serve them in
// that order, so when they cannot carry everything the departments that earn least per stocker second run short
function ranked() {
  var out = BIZ.filter(function (b) { return spendAt(b.id) > 0; });
  var v = {};
  out.forEach(function (b) { v[b.id] = spendAt(b.id) / need(b.id, 1); });
  return out.sort(function (a, b) { return v[b.id] - v[a.id]; });
}

// what the shoppers pay for at the tills a second while the store runs steady. Stockers keep the departments that
// earn most per stocker second full first; past what they can carry the rest are empty part of the time
function sold() {
  var n = served();
  var left = crewAt()[0];
  // loads a second the stockroom can give out, shared the same way: what runs short is what earns least per load
  var loads = supplyEff();
  var d = dolly();
  var v = 0;
  ranked().forEach(function (b) {
    var t = need(b.id, n);
    if (!t) return;
    var ln = n * needK(b.id) / (d * lift(b.id));
    var f = Math.min(1, left / t, loads / ln);
    v += n * spendAt(b.id) * f;
    left = Math.max(0, left - t * f);
    loads = Math.max(0, loads - ln * f);
  });
  return v;
}

// income a second while the store runs steady, before the x2 boost
function baseRate() {
  return sold() + gardenServed() * plant();
}

function rate() {
  return baseRate() * bmul();
}

// what every store of the chain earns a second at its steady rate, before the boosts
function chainBase() {
  var v = 0;
  for (var i = 0; i < S.cs.length; i++) v += atStore(i, baseRate);
  return v;
}

// the best Head Office of the chain, which sets how long the stores keep earning while away
function headTop() {
  var h = 0;
  S.cs.forEach(function (r, i) { h = Math.max(h, atStore(i, function () { return fxAdd('head', 'hr'); })); });
  return h;
}

// what the whole chain earns a second: the store on screen and the others by the model
function chainRate() {
  return rate() + (S.cs.length > 1 ? offBase * (S.x2 > 0 ? 2 : 1) : 0);
}

function storeCost() {
  return here().c;
}

// a piece's price is set by its place in plan.js, so buying one item never moves the price of another
function pieceCost(id, k) {
  if (k < 0) return Infinity;
  var b = BZ[id];
  return b.c0 * Math.pow(b.g, k) * (1 - pv('cheap')) * storeCost();
}

// the cheapest n pieces a department still lacks; an item's pieces are in plan order, so these can all be bought
function cost(id, n) {
  if (n === undefined) n = 1;
  var have = pieces(id);
  var c = 0;
  for (var k = 0; k < UPS && n > 0; k++) {
    if (have.indexOf(k) >= 0) continue;
    c += pieceCost(id, k);
    n--;
  }
  return n > 0 ? Infinity : c;
}

// unlimited money for testing: spending is free, and the real balance waits in FREE so saves never hold the top-up
var FREE = null;
var TOP = 1e60;

function setFree(on) {
  if (on && FREE === null) {
    FREE = S.cash;
    S.cash = TOP;
  } else if (!on && FREE !== null) {
    S.cash = FREE;
    FREE = null;
  }
}

// a balance below the top-up means S was just loaded, sold or reset: that is the real one
function topUp() {
  if (FREE === null) return;
  if (S.cash < TOP / 10) FREE = S.cash;
  S.cash = TOP;
}

// money from the whole chain: the run counts only the share of the store on screen
function earnChain(v) {
  var c = chainRate();
  earn(v, true);
  S.run += c > 0 ? v * rate() / c : v;
}

// off: what a store off screen earned, which is not this store's run
function earn(v, off) {
  if (FREE !== null) FREE += v;
  S.cash += v;
  if (!off) S.run += v;
  S.all += v;
}

// the next piece of an item, or -1 when it has all of them. An unopened department can only buy its first piece
function nextPiece(id, j) {
  var e = S.b[id];
  var x = BZ[id].items[j];
  if (!e) return j === BZ[id].first ? 0 : -1;
  return e.it[j] < x.at.length ? x.at[e.it[j]] : -1;
}

// one more level of item j, which adds that item's next piece. Returns what changed: the piece, an unlock, a star
// earned and its gems
function buy(id, j) {
  if (!avail(id) || nextPiece(id, j) < 0) return null;
  var c = pieceCost(id, nextPiece(id, j));
  if (c > S.cash) return null;
  S.cash -= c;
  var b = S.b[id] || (S.b[id] = atLevel(id, 0));
  var was = b.l;
  var piece = nextPiece(id, j);
  b.it[j]++;
  b.l++;
  mis('buy', 1);
  var res = { id: id, item: j, piece: piece, from: was, to: b.l, unlock: was === 0, star: 0, gems: 0 };
  STAR_AT.forEach(function (a, i) {
    if (was >= a || b.l < a) return;
    res.star = i + 1;
    if ((S.ms[id] || 0) > i) return;
    S.ms[id] = i + 1;
    var g = starGems(here().t, id, i);
    S.gems += g;
    res.gems += g;
  });
  if (res.unlock) mis('open', 1, id);
  if (res.star) mis('star', 1, id);
  return res;
}

// the price of item j's next piece, or without j of the cheapest piece left; 0 when there is none to buy
function placeCost(id, j) {
  var p = PL[id];
  if (!has(p.after) || !kind().pd[id]) return 0;
  var k = -1;
  if (j !== undefined) k = placePiece(id, j);
  else p.items.forEach(function (x, i) {
    var q = placePiece(id, i);
    if (q >= 0 && (k < 0 || q < k)) k = q;
  });
  return k >= 0 ? p.cost[k] * (1 - pv('cheap')) * storeCost() : 0;
}

// the piece of a place's next list that item j adds next, or -1 when it has them all
function placePiece(id, j) {
  var e = PL[id].items[j];
  var n = S.pi[id][j];
  return n < e.at.length ? e.at[n] : -1;
}

function buyPlace(id, j) {
  var piece = placePiece(id, j);
  var c = placeCost(id, j);
  if (piece < 0 || !c || S.cash < c) return null;
  S.cash -= c;
  S.pi[id][j]++;
  S.pl[id]++;
  mis('buy', 1);
  return { id: id, item: j, piece: piece, place: true };
}

// Shoppers come in on foot, by car or by taxi, fill a basket and pay at a till, and the money comes in then. A till
// serves whoever is at its front; a lane holds CAP, a self checkout one. When every line is full a shopper waits a
// little at the front, then puts the basket back and leaves. The view walks each shopper it has a figure for: it
// sets v, calls atFront when they reach the checkouts and sets here once they stand at their till. Shoppers and
// stockers are not saved; a loaded store starts with full shelves and fills with shoppers in a few seconds
var shoppers = [];
var tills = [];
var due = {};
var sid = 0;
var lostT = 0;
// what the player can tap: a gift that shows up for a few seconds now and then, and a rush that doubles the arrivals for
// a while. The ui sets hold while a card, sheet or box is open: they still turn up then, but what is on screen
// does not run down until it closes
var hold = false;
var gift = null;
var giftT = 0;
var rush = null;
var rushT = 0;
// the rush's extra arrivals still owed, and how many of them the view has a figure for
var xdue = { walk: 0, car: 0, taxi: 0 };
var extraRoom = 1e9;
// seconds left of the calm after a rush, when full lines and empty shelves are not blamed on the store
var calmT = 0;
// what the till pays a second, averaged over the last half minute outside a rush
var inc = 0;
var incRate = 0;
var onPerk = null;
// how full each department's shelves are, 0 to 1, and the stockers: the department each is taking a load to and
// how far into the trip it is (the view walks them by that)
var fill = {};
var crew = [];
var outT = 0;
// what the stores that are not on screen earn a second together, worked out again every OFF_EVERY seconds of play
var OFF_EVERY = 1;
var offAt = 0;
var offBase = 0;
var offSrv = 0;
var offEach = [];
var offFrac = 0;
// what the stores off screen have added to S.all and S.st.srv, for the sweep that measures the one on screen
var offEarned = 0;
var offServedN = 0;

// The stockroom. Goods come in on trucks and leave on the stockers' dollies: each trip takes one load out of the stockroom
// and puts it on a department's shelves. A truck comes before the store opens, with what the stockroom lacks, and again when
// it runs below the line; it takes eta seconds to arrive and then unloads at the dock's speed. More stockers unload faster,
// bigger dollies mean bigger trucks and every third level of the place is another dock door. Supply is meant to be well ahead of
// the shoppers, so it is a soft limit: with the stockroom empty the stockers have nothing to carry and the shelves run down
var STOCK = { cap: 24, per: 3, call: 0.4, eta: 60, unload: 2, truck: 14, boxes: 0.5, hands: 0.1, hour: 4.5 };
var stockLoads = 0;
var truck = null;
var onTruck = null;

function doors() {
  return 1 + Math.floor(S.pl.dock / 3);
}

// loads the stockroom holds
function roomCap() {
  return STOCK.cap + STOCK.per * S.pl.dock + fxAdd('rest', 'k');
}

// loads a truck brings
function truckSize() {
  return Math.round(STOCK.truck * (1 + STOCK.boxes * S.pi.dock[1]));
}

// loads a second the dock takes off a truck
function unloadRate() {
  return doors() * (1 + STOCK.hands * S.pi.dock[0]) / STOCK.unload;
}

// loads a second the trucks can bring when each is called as soon as the one before is gone
function supply() {
  var q = truckSize();
  return q / (STOCK.eta + q / unloadRate());
}

// loads a second the stockroom can give out over a day: what the trucks bring, and what it holds at opening spread over the open hours
function supplyEff() {
  return supply() + roomCap() / (CLOCK * openShare());
}

// loads a second the stockers take out for n shoppers a second
function loadsNeed(n) {
  var v = 0;
  BIZ.forEach(function (b) { if (spendAt(b.id) > 0) v += n * needK(b.id) / (dolly() * lift(b.id)); });
  return v;
}

// the stockroom of the store on screen starts as its save left it, or full
function stockInit() {
  var k = here().sk;
  var cap = roomCap();
  stockLoads = k >= 0 ? Math.min(cap, k) : cap;
  here().sk = -1;
  truck = null;
}

// what a stockroom holds after T open seconds with use loads a second going out, from s0 loads. Trucks come when it falls
// below the call line, so past the line it holds near the line when they keep up and runs down when they do not
function stockDrain(s0, T, use) {
  var cap = roomCap();
  var line = STOCK.call * cap;
  var t1 = s0 > line && use > 0 ? Math.min(T, (s0 - line) / use) : 0;
  var v = s0 - use * t1;
  T -= t1;
  if (T > 0) {
    var net = use - supply();
    v = net <= 0 ? Math.max(v, Math.min(cap, line)) : Math.max(0, v - net * T);
  }
  return Math.max(0, Math.min(cap, v));
}

// the stockrooms of the stores that are not on screen over t seconds of play: the morning truck fills each, then the
// shoppers they serve empty it
var offStockT = 0;
var offStockMorn = false;
function offStock() {
  var t = offStockT;
  var morn = offStockMorn;
  offStockT = 0;
  offStockMorn = false;
  if (t <= 0) return;
  var closed = shut();
  S.cs.forEach(function (r, i) {
    if (i === S.cur) return;
    atStore(i, function () {
      var cap = roomCap();
      var v = r.sk >= 0 ? Math.min(cap, r.sk) : cap;
      if (morn) v = cap;
      r.sk = closed ? Math.min(cap, v + supply() * t) : stockDrain(v, t, loadsNeed(served() + gardenServed()));
    });
  });
}

function clearShoppers() {
  clearFloor();
  perkOff();
}

// what a run of play leaves behind outside the floor: the perks, the income average and the off-screen stores' running totals
function clearRun() {
  perkOff();
  offAt = 0;
  offBase = offSrv = offFrac = offEarned = 0;
  offEach = [];
  offServedN = 0;
  outT = 0;
  hold = false;
  tripN = 0;
  eating = [];
  rgNext = {};
}

// the shoppers, tills, crew and shelves of the store on screen
function clearFloor() {
  offAt = 0;
  shoppers = [];
  tills = TILLS.map(function (t, i) { return { i: i, k: t.k, lv: t.lv, q: [], t: 0 }; });
  tills.push({ i: TILLS.length, k: 'garden', lv: 0, q: [], t: 0 });
  due = { walk: 0.8, car: 0.4, taxi: 0, garden: 0.5 };
  lostT = 0;
  BIZ.forEach(function (b) { fill[b.id] = 1; });
  crew = [];
  eating = [];
  outT = 0;
  stockInit();
}
clearShoppers();

function tillOpen(t) {
  return t.k === 'garden' ? S.pl.garden > 0 : placeHas('hall', t.lv - 1);
}

function come(by) {
  var c = { id: ++sid, by: by, garden: by === 'garden', t: by === 'garden' ? SHOP_T / 2 : SHOP_T, age: 0, v: false, here: false, front: false, wait: 0,
    at: null, done: false, reg: null, tipped: false, trip: by === 'garden' ? null : rollTrip() };
  // now and then the shopper is one of the regulars
  if (by !== 'garden' && speed === 1) {
    if (S.vt <= 0 && !vipIn()) {
      c.reg = 'vip';
      S.vt = rnd(VIP.gap);
    } else if (Math.random() < REGC.odds) c.reg = pickReg();
  }
  shoppers.push(c);
  if (onShopper) onShopper('in', c);
}

function vipIn() {
  for (var i = 0; i < shoppers.length; i++) if (shoppers[i].reg === 'vip') return true;
  return false;
}

// the shortest line with room, or a free self checkout when the lines have people in them
function join(c) {
  var lane = null;
  var free = [];
  tills.forEach(function (t) {
    if (!tillOpen(t) || (t.k === 'garden') !== c.garden) return;
    if (t.k === 'self') {
      if (!t.q.length) free.push(t);
    } else if (t.q.length < (t.k === 'garden' ? 2 : CAP) && (!lane || t.q.length < lane.q.length)) lane = t;
  });
  var t = lane;
  if (free.length && (!lane || lane.q.length > 0 || Math.random() < 0.35)) t = free[Math.floor(Math.random() * free.length)];
  if (!t) return false;
  // a diner with every seat taken has nowhere to sit
  if (!c.garden && kind().seated && seatsUsed() >= seats()) return false;
  if (!c.garden && c.bk === undefined) {
    c.bk = take(c);
    // every shelf on the trip was bare: nothing to pay for, and the shopper leaves
    if (!(c.bk > 0) && c.trip.length) {
      c.empty = true;
      lose(c);
      return true;
    }
  }
  t.q.push(c);
  c.at = t;
  c.here = false;
  if (onShopper) onShopper('till', c);
  return true;
}

function atFront(c) {
  if (c.front || c.done) return;
  c.front = true;
  c.wait = PATIENCE;
  join(c);
}

function gone(c) {
  c.done = true;
  c.at = null;
  var i = shoppers.indexOf(c);
  if (i >= 0) shoppers.splice(i, 1);
}

// A shopper does not walk every department. A trip is 2 to 4 of the store's departments with goods to sell (a diner's guest
// orders a main, a side and a drink, and now and then something to go), picked by how many draw levels a department has.
// Each department on the trip sells 1 / its chance of being on a trip, so the average basket is the whole basket of
// basket() however the trips fall. The trips follow low discrepancy sequences, not dice, so a short stretch of shoppers
// visits each department about as often as the chances say and the money earned stays close to the model's
var TRIP_K = [3, 2, 4, 3, 2, 4, 3, 3, 3, 3];
var TRIP_DRAW = 0.15;
var TRIP_PHI = [0.6180339887498949, 0.4142135623730951, 0.7320508075688772, 0.2360679774997897];
var tripN = 0;

function sortKey(id) {
  var h = 7;
  for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 9973;
  return h;
}

// the chance each of weights ws has of being among k picked without replacement, in proportion to its weight and never
// above 1 (one that would be above it is always picked and the rest share what is left)
function tripShare(ws, k) {
  var pi = ws.map(function () { return 0; });
  var free = ws.map(function (w, i) { return i; });
  var left = Math.min(k, ws.length);
  while (free.length && left > 0) {
    var tot = 0;
    free.forEach(function (i) { tot += ws[i]; });
    var over = free.filter(function (i) { return left * ws[i] / tot >= 1; });
    if (!over.length) {
      free.forEach(function (i) { pi[i] = left * ws[i] / tot; });
      break;
    }
    over.forEach(function (i) { pi[i] = 1; left--; });
    free = free.filter(function (i) { return over.indexOf(i) < 0; });
  }
  return pi;
}

// the members of ids a trip of size k visits, by systematic sampling from the point u; each comes with the chance of it
function tripPicks(ids, k, u, scale) {
  var ws = ids.map(function (id) { return 1 + TRIP_DRAW * statLv(id, 'draw'); });
  var pi = tripShare(ws, k);
  var out = [];
  var c = 0;
  ids.forEach(function (id, i) {
    var a = c;
    c += pi[i];
    // a point u + j falls in (a, c] for the j that has one; pi is never above 1
    if (pi[i] > 0 && Math.floor(c - u + 1e-12) > Math.floor(a - u + 1e-12) || pi[i] >= 1) out.push({ id: id, u: 1 / (pi[i] * scale) });
  });
  return out;
}

// the trip of the next shopper: [{ id, u }], u the units of that department's goods the shopper takes and pays for
function rollTrip() {
  var n = ++tripN;
  var t = kind();
  var open = BIZ.filter(function (b) { return spendAt(b.id) > 0; }).map(function (b) { return b.id; });
  var point = function (g) { return (n * TRIP_PHI[g % TRIP_PHI.length] + g * 0.37) % 1; };
  if (!t.trip) {
    var ids = open.sort(function (a, b) { return sortKey(a) - sortKey(b); });
    return tripPicks(ids, TRIP_K[n % TRIP_K.length], point(0), 1);
  }
  var out = [];
  t.trip.forEach(function (g, gi) {
    var ids = g.of.filter(function (id) { return open.indexOf(id) >= 0; });
    if (!ids.length) return;
    // a group that only some of the guests use is visited when the second sequence comes under its share
    if (g.p < 1 && (n * TRIP_PHI[3] + gi * 0.21) % 1 >= g.p) return;
    out = out.concat(tripPicks(ids, 1, point(gi + 1), g.p));
  });
  return out;
}

// what a shopper has in the basket by the time it goes to a till: the goods of the departments on its trip that are still
// on the shelves
function take(c) {
  var v = 0;
  var full = SHELF * dolly();
  (c.trip || []).forEach(function (x) {
    var id = x.id;
    var sp = spendAt(id);
    if (!sp) return;
    if (fill[id] > 0) {
      var got = Math.min(x.u, fill[id] * full);
      v += sp * got;
      fill[id] = Math.max(0, fill[id] - got / full);
    } else if (!rush && calmT <= 0) outT = 20;
  });
  return v;
}

function pay(c, t) {
  var v = (c.garden ? plant() : c.bk) * bmul();
  earn(v);
  if (rush) rush.got += v;
  else inc += v;
  S.st.srv++;
  S.st.sr++;
  if (!c.garden && kind().seated) eating.push(EAT_T);
  mis('serve', 1);
  mis('earn', v);
  gone(c);
  if (onShopper) onShopper('paid', c, v, t);
}

function lose(c) {
  // a rush's walk-outs are a passing spike: no warning, and they do not count
  if (!rush && calmT <= 0) {
    S.st.lost++;
    if (c.empty) outT = 20;
    else lostT = 20;
  }
  c.lost = true;
  gone(c);
  if (onShopper) onShopper('lost', c);
}

function serve(t, dt) {
  while (t.q.length) {
    var c = t.q[0];
    // a shopper in a drive-through car is served on the sim's clock, whatever the traffic does
    if (c.v && !c.here && speed === 1 && !c.timed) return;
    var need = svc(t.k, t.i) + (c.v && !c.timed ? 0 : GAP[t.k]) - t.t;
    if (dt < need) {
      t.t += dt;
      return;
    }
    dt -= need;
    t.t = 0;
    t.q.shift();
    pay(c, t);
  }
}

function linesFull() {
  return lostT > 0;
}

function shelvesOut() {
  return outT > 0;
}

// the department that earns most per stocker second with room for one more load besides the ones on their way
function pickDept(r) {
  for (var i = 0; i < r.length; i++) {
    var id = r[i].id;
    var on = 0;
    crew.forEach(function (w) { if (w.id === id) on++; });
    if (fill[id] + (on + 1) * lift(id) / needK(id) / SHELF <= 1) return id;
  }
  return null;
}

// a stocker's trip: out to the department, the load onto its shelves a little at a time, and back to the stock door.
// A long step at a test speed runs on into the next trip
function stockStep(dt) {
  outT -= dt;
  var n = crewAt()[0];
  while (crew.length < n) crew.push({ id: null, t: 0, out: 0, T: 0 });
  crew.length = n;
  var r = ranked();
  crew.forEach(function (w) {
    var left = dt;
    while (left > 0) {
      if (!w.id) {
        var pick = pickDept(r);
        // with the stockroom empty there is nothing to carry until a truck unloads
        if (!pick || stockLoads < 1) return;
        stockLoads--;
        w.id = pick;
        w.t = 0;
        w.out = walkT(w.id);
        w.T = trip(w.id);
      }
      var a = Math.max(w.t, w.out);
      var d = Math.min(left, w.T - w.t);
      w.t += d;
      left -= d;
      var b = Math.min(w.t, w.out + shelveT());
      if (b > a) fill[w.id] = Math.min(1, fill[w.id] + (b - a) / shelveT() / SHELF * lift(w.id) / needK(w.id));
      if (w.t >= w.T) w.id = null;
    }
  });
}

// the trucks: one before the store opens, one when the stockroom runs below the line, and the unloading of the one that is here
function deliverStep(dt, crossed) {
  var cap = roomCap();
  if (stockLoads > cap) stockLoads = cap;
  if (crossed && stockLoads < cap) truck = { eta: truck ? Math.min(truck.eta, STOCK.eta / 2) : STOCK.eta / 2, left: Math.max(truck ? truck.left : 0, cap - stockLoads) };
  else if (!truck && stockLoads < STOCK.call * cap) truck = { eta: STOCK.eta, left: Math.min(truckSize(), cap - stockLoads) };
  if (!truck) return;
  var d = dt;
  if (truck.eta > 0) {
    if (truck.eta > dt) {
      truck.eta -= dt;
      return;
    }
    d = dt - truck.eta;
    truck.eta = 0;
    if (onTruck) onTruck(doors());
  }
  var got = Math.min(truck.left, unloadRate() * d);
  stockLoads = Math.min(cap, stockLoads + got);
  truck.left -= got;
  if (truck.left < 1e-6) truck = null;
}

// runs f with store i of the chain as the one on screen, then puts the real one back. S.run and S.st.sr are put back too,
// so f must not add to them
function atStore(i, f) {
  var cur = S.cur;
  var b = S.b;
  var pl = S.pl;
  var pi = S.pi;
  var ms = S.ms;
  var run = S.run;
  var sr = S.st.sr;
  var r = S.cs[i];
  S.cur = i;
  S.b = r.b;
  S.pl = r.pl;
  S.pi = r.pi;
  S.ms = r.ms;
  // what a store earned and served is its own; the one on screen keeps its numbers in S
  if (i !== cur) {
    S.run = r.run;
    S.st.sr = r.sr;
  }
  try {
    return f();
  } finally {
    S.cur = cur;
    S.b = b;
    S.pl = pl;
    S.pi = pi;
    S.ms = ms;
    S.run = run;
    S.st.sr = sr;
  }
}

// what store i earns a second at its steady rate, before the x2 boost
function storeRate(i) {
  return atStore(i, function () { return baseRate() * (S.iap.x2 ? 2 : 1) * headMul(); });
}

// the same for every store but the one on screen
function offRate() {
  var v = 0;
  for (var i = 0; i < S.cs.length; i++) if (i !== S.cur) v += storeRate(i);
  return v;
}

// the shoppers the other stores serve a second
function offServed() {
  var v = 0;
  for (var i = 0; i < S.cs.length; i++) if (i !== S.cur) v += atStore(i, function () { return served() + gardenServed(); });
  return v;
}

function offRefresh() {
  offAt = OFF_EVERY;
  offBase = offRate();
  offSrv = offServed();
  offEach = S.cs.map(function (r, i) { return i === S.cur ? 0 : storeRate(i); });
}

function tick(dt) {
  dt *= speed;
  // the clock waits for the first purchase, so the opening never meets a closing
  var clk0 = S.clk;
  if (started()) S.clk = (S.clk + dt) % CLOCK;
  var morn = STOCK.hour * CLOCK / 24;
  var crossed = started() && (clk0 < morn ? S.clk >= morn || S.clk < clk0 : S.clk >= morn && S.clk < clk0);
  if (S.ot && !nightHours()) S.ot = 0;
  var off = shut();
  var boosted = S.x2 > 0;
  if (S.x2 > 0 && !off) S.x2 = Math.max(0, S.x2 - dt);
  if (S.cs.length > 1) {
    // kept up while shut too, so what is sized from the chain's rate is never from before a purchase or a copy
    offStockT += dt;
    if (crossed) offStockMorn = true;
    if ((offAt -= dt) <= 0) {
      offStock();
      offRefresh();
    }
  }
  if (S.cs.length > 1 && !off) {
    var gain = offBase * dt * (boosted ? 2 : 1);
    earn(gain, true);
    offEarned += gain;
    S.cs.forEach(function (r, i) { if (i !== S.cur) r.run += (offEach[i] || 0) * dt * (boosted ? 2 : 1); });
    // the shoppers they serve count in the total, not in this store's
    offFrac += offSrv * dt;
    var whole = Math.floor(offFrac);
    offFrac -= whole;
    S.st.srv += whole;
    offServedN += whole;
  }
  if (S.call > 0) S.call = Math.max(0, S.call - dt);
  lostT -= dt;
  calmT -= dt;
  if (shutNow !== null && off !== shutNow) {
    // a rush has nobody to bring in once the doors shut
    if (off && rush) rush.left = 0;
    if (onPerk) onPerk(off ? 'close' : 'open');
  }
  shutNow = off;
  // the steady rate a rush is measured against is the last one from while open
  if (!rush && !off) incRate += (inc / dt - incRate) * Math.min(1, dt / 30);
  if (!rush) inc = 0;
  var f = flow();
  for (var k in due) {
    if (off) {
      due[k] = Math.min(due[k], 0.99);
      continue;
    }
    due[k] += f[k] * dt;
    while (due[k] >= 1) {
      due[k]--;
      come(k);
    }
    // a rush's extra shoppers only come in while the view has figures to spare; the rest never arrive, so none is lost
    if (rush && !hold && k !== 'garden') {
      xdue[k] += f[k] * dt * ((rush.kind === 'sale' ? RUSH.sale : RUSH.mul) - 1);
      while (xdue[k] >= 1) {
        xdue[k]--;
        if (extraRoom > 0) {
          extraRoom--;
          come(k);
        }
      }
    }
  }
  for (var i = shoppers.length - 1; i >= 0; i--) {
    var c = shoppers[i];
    // a VIP's visit does not run down behind an open card
    if (hold && c.reg === 'vip') continue;
    c.age += dt;
    // a figure stuck somewhere lets go, and its shopper carries on unseen
    if (c.v && c.age > 240) {
      c.v = false;
      c.here = true;
    }
    if (c.at) continue;
    if (c.front) {
      if (join(c)) continue;
      c.wait -= dt;
      if (c.wait <= 0) lose(c);
    } else if (!c.v || speed !== 1 || c.timed) {
      c.t -= dt;
      if (c.t <= 0) atFront(c);
    }
  }
  tills.forEach(function (t) { serve(t, dt); });
  for (var e = eating.length - 1; e >= 0; e--) if ((eating[e] -= dt) <= 0) eating.splice(e, 1);
  deliverStep(dt, crossed);
  stockStep(dt);
  perkStep(dt);
}

function rushSecs() {
  return RUSH.secs + pv('rush');
}

function rnd(r) {
  return r[0] + Math.random() * (r[1] - r[0]);
}

function perkOff() {
  var was = gift || rush;
  gift = null;
  rush = null;
  xdue.walk = xdue.car = xdue.taxi = 0;
  calmT = 0;
  inc = incRate = 0;
  giftT = rnd(GIFT.gap);
  rushT = rnd(RUSH.gap);
  if (was && onPerk) onPerk('off');
}

function perkStep(dt) {
  if (started() && S.vt > 0) S.vt = Math.max(0, S.vt - dt);
  if (gift) {
    if (!hold) gift.left -= dt;
    if (gift.left <= 0) {
      gift = null;
      giftT = rnd(GIFT.gap);
      if (onPerk) onPerk('giftgone');
    }
  } else if (started() && (giftT -= dt) <= 0) {
    gift = { kind: ['cart', 'wallet', 'vip'][Math.floor(Math.random() * 3)], left: rnd(GIFT.life), jack: Math.random() < GIFT.jack };
    if (onPerk) onPerk('gift', gift);
  }
  if (rush) {
    if (!hold) rush.left -= dt;
    rush.base = (rush.base || 0) + incRate * dt;
    if (rush.left <= 0) {
      var r = rush;
      rush = null;
      rushT = rnd(RUSH.gap);
      calmT = 8;
      // what the rush added to the steady income
      r.extra = Math.max(0, r.got - (r.base || 0));
      if (onPerk) onPerk('rushend', r);
    }
  } else if (started() && !shut() && (rushT -= dt) <= 0) startRush();
}

function startRush() {
  rush = { kind: Math.random() < 0.5 ? 'bus' : 'sale', left: rushSecs(), got: 0 };
  rush.len = rush.left;
  if (onPerk) onPerk('rush', rush);
}

// the manager's button: a free rush once the cooldown is over, or any time for the gems or the ad that paid for it
function callRush(paid) {
  if (rush || shut() || (S.call > 0 && !paid)) return false;
  S.call = CALL.cool;
  startRush();
  return true;
}

function callRushGems() {
  if (rush || shut() || S.gems < CALL.gems) return false;
  S.gems -= CALL.gems;
  return callRush(true);
}

// the player taps the gift: what it pays, or null when it has gone
function takeGift() {
  if (!gift) return null;
  var r = { kind: gift.kind, cash: 0, gems: 0, x2: 0, jack: gift.jack };
  var p = Math.random();
  if (gift.jack) {
    if (p < GIFT.jmix) {
      r.x2 = GIFT.jx2;
      S.x2 += r.x2;
    } else {
      r.cash = Math.max(1, chainRate() * rnd(GIFT.jcash));
      earnChain(r.cash);
    }
  } else if (p < GIFT.x2) {
    r.x2 = GIFT.x2Secs;
    S.x2 += r.x2;
  } else if (p < GIFT.x2 + GIFT.gems) {
    r.gems = Math.round(rnd(GIFT.gemN));
    S.gems += r.gems;
  } else {
    r.cash = Math.max(1, chainRate() * rnd(GIFT.cash));
    earnChain(r.cash);
  }
  gift = null;
  giftT = rnd(GIFT.gap);
  S.rg.gifts++;
  mis('gift', 1);
  return r;
}

// a tap on till i during a rush gives the shopper being served a head start, a little longer for the nth tap of a combo
function rushTap(i, n) {
  var t = tills[i];
  if (!rush || !t || !t.q.length || (t.q[0].v && !t.q[0].here && !t.q[0].timed)) return false;
  var was = t.t;
  t.t = Math.min(t.t + RUSH.tap * (1 + RUSH.combo * Math.min(n - 1, RUSH.top)), svc(t.k, t.i) + (t.q[0].v && !t.q[0].timed ? 0 : GAP[t.k]) - 0.05);
  if (t.t > was) mis('rush', 1);
  S.rg.combo = Math.max(S.rg.combo, n);
  return true;
}

// what each regular's feat has counted so far; the regular is owned for good once it reaches REGS' n
var REGV = {
  mabel: function () { return rating(); },
  gus: function () { return S.st.srv; },
  ollie: function () { return S.rg.gifts; },
  priya: function () { return S.rg.combo; },
  hana: function () { return S.all; },
  theo: function () { return has('tech') ? 1 : 0; },
  walt: function () { return S.rg.days; },
  rosa: function () { return nStores(); },
  nina: function () {
    var n = 0;
    for (var k in S.pk) n += S.pk[k];
    return n;
  },
  ivy: function () { return S.pl.garden > 0 ? 1 : 0; },
  bruno: function () {
    var n = 0;
    BIZ.forEach(function (b) { n = Math.max(n, deptStars(b.id)); });
    return n;
  },
  felix: function () { return rating(); }
};

// the regulars whose feats got done since the last look, now owned
function feats() {
  var got = [];
  REGS.forEach(function (r) {
    if (S.rg.o[r.id] || REGV[r.id]() < r.n) return;
    S.rg.o[r.id] = 1;
    got.push(r);
  });
  return got;
}

// what f counts over every store of the chain
function chainSum(f) {
  var v = 0;
  for (var i = 0; i < S.cs.length; i++) v += atStore(i, f);
  return v;
}

// what each achievement counts; the best so far is kept. The ones in ACH_HERE are counted and earned by each store for
// itself; the rest are the player's, counted over the whole chain and earned once
var ACHM = { dep: 18, rate: 54, star: 3 };
var ACH_HERE = { srv: 1, all: 1, star: 1 };
var ACHV = {
  srv: function () { return S.st.sr; },
  all: function () { return S.run; },
  store: function () { return nStores(); },
  dep: function () { return chainSum(opened); },
  rate: function () { return chainSum(rating); },
  star: function () { return REGV.bruno(); },
  reg: regOwned,
  rush: function () { return S.rg.combo; },
  gift: function () { return S.rg.gifts; },
  day: function () { return S.rg.days; },
  pk: REGV.nina,
  pkmax: function () { return PERKS.filter(function (p) { return S.pk[p.id] >= p.cost.length; }).length; }
};

// where the store on screen keeps what it earned of kind k: its own record, or the chain's
function achBook(k) {
  return k in ACH_HERE ? here().ac : S.ac;
}

function achDone(a) {
  return !!achBook(a.k).o[a.id];
}

function achVal(a) {
  var v = ACHV[a.k]();
  return a.k in ACHM ? Math.max(achBook(a.k).m[a.k] || 0, v) : v;
}

// sales the gold achievements of this store and of the chain add, never more than ACH_CAP
function achMul() {
  var v = 0;
  ACHS.forEach(function (a) { if (achDone(a)) v += ACH_TIER[a.t].sales || 0; });
  return 1 + Math.min(ACH_CAP, v);
}

// the achievements of one kind of record reached since the last check, now earned and paid; here picks the store's own
function achieveKinds(here, got) {
  for (var k in ACHM) if ((k in ACH_HERE) === here) achBook(k).m[k] = Math.min(ACHM[k], achVal({ k: k }));
  ACHS.forEach(function (a) {
    if ((a.k in ACH_HERE) !== here || achDone(a) || achVal(a) < a.n) return;
    achBook(a.k).o[a.id] = 1;
    S.gems += ACH_TIER[a.t].gems;
    got.push(a);
  });
}

// every store earns its own, off screen ones too, and the chain its own
function achieve() {
  var got = [];
  for (var i = 0; i < nStores(); i++) atStore(i, function () { achieveKinds(true, got); });
  achieveKinds(false, got);
  return got;
}

// a store's looks are its own: one is open to it once the chain has reached the store number or the store has the
// achievement, and costs its gems again in the next store
function lookState(id) {
  var l = LK[id];
  var lk = here().lk;
  if (lk.on === id) return 'on';
  if (lk.own[id]) return 'use';
  if (l.store ? nStores() < l.store : l.ach && !achDone(ACH[l.ach])) return 'lock';
  return l.gems ? 'buy' : 'use';
}

function setLook(id) {
  var st = lookState(id);
  if (st === 'buy') {
    if (S.gems < LK[id].gems) return false;
    S.gems -= LK[id].gems;
    here().lk.own[id] = 1;
  } else if (st !== 'use') return false;
  here().lk.on = id;
  return true;
}

var rgNext = {};

// a regular who is not on a cooldown, or null; one that is picked stays away for the cooldown
function pickReg() {
  var now = clock();
  var free = REGS.filter(function (r) { return S.rg.o[r.id] && (rgNext[r.id] || 0) <= now; });
  if (!free.length) return null;
  var r = free[Math.floor(Math.random() * free.length)];
  rgNext[r.id] = now + REGC.cool * 1000;
  return r.id;
}

// the player taps a regular among the shoppers: a tip worth a few seconds of income, once a visit
function tipReg(c) {
  if (!c.reg || c.tipped) return 0;
  c.tipped = true;
  var vip = c.reg === 'vip';
  var v = Math.max(1, chainRate() * rnd(vip ? VIP.tip : REGC.tip));
  earnChain(v);
  c.gems = 0;
  if (vip && Math.random() < VIP.gems) {
    c.gems = Math.round(rnd(VIP.gemN));
    S.gems += c.gems;
  }
  return v;
}

// time away: the store runs at its steady rate; the pay is held until claimAway
function away(sec) {
  var s = Math.max(0, Math.min(sec, maxAway()));
  // the night closing is not played out: the away rate takes the seconds the store is open, and the x2 boost only runs
  // down while the store is open, as it does when played. The clock holds before the first purchase
  // tonight's closing, if it was paid off, is open: the seconds up to the morning are given back to what openSecs took out
  var morn = S.ot && !pv('night') && nightHours() ? (SHUT[1] * CLOCK / 24 - S.clk + CLOCK) % CLOCK : 0;
  var open = started() ? openSecs(S.clk, s) + Math.min(s, morn) : shut() ? 0 : s;
  var xs = Math.min(open, S.x2);
  var gain = 0;
  var n = 0;
  var here = 0;
  var gainHere = 0;
  var cur = S.cur;
  S.cs.forEach(function (r, i) {
    atStore(i, function () {
      var g = baseRate() * (open + xs) * (S.iap.x2 ? 2 : 1) * headMul() * AWAY_SHARE;
      var k = Math.ceil((served() + gardenServed()) * open * AWAY_SHARE - 1e-9);
      gain += g;
      n += k;
      if (i === cur) {
        here = k;
        gainHere = g;
      }
      // a night in the time away has the morning truck; the open hours empty the stockroom by what is served
      var cap = roomCap();
      var v = i === cur ? stockLoads : r.sk >= 0 ? Math.min(cap, r.sk) : cap;
      if (s - open > 1) v = cap;
      v = stockDrain(v, open, loadsNeed((served() + gardenServed()) * AWAY_SHARE));
      if (i === cur) stockLoads = v;
      else r.sk = v;
    });
  });
  if (started()) S.clk = (S.clk + sec) % CLOCK;
  truck = null;
  if (sec >= morn) S.ot = 0;
  shutNow = shut();
  S.x2 -= xs;
  S.call = Math.max(0, S.call - s);
  perkOff();
  S.pend += gain;
  S.pr += gainHere;
  S.ps += s;
  S.st.srv += n;
  S.st.sr += here;
  return { secs: s, real: sec, gain: gain, n: n };
}

// what to tell the player while the app is closed: when the store fills up and when the daily reward is there to take.
// Nothing before the first purchase, when the store has not started and the daily reward is still locked. The times are
// worked out on server time and handed over as the phone's clock, which is what the system schedules by
function reminders() {
  var now = clock();
  var out = [];
  if (!started()) return out;
  var phone = Date.now() - now;
  out.push({ id: 'full', at: now + maxAway() * 1000 + phone, body: tl('notify.full') });
  var o = (S.tz ? S.tz.o : new Date(now).getTimezoneOffset()) * 60000;
  var ten = function (n) { return n * 86400000 + o + 10 * 3600000; };
  var today = dayNum(now);
  var at = daily().can ? ten(today) : Math.max(ten(today + 1), S.day.t + DAILY_GAP);
  // a reward already waiting is mentioned at the next 10:00, not at once
  if (at <= now) at = ten(today + 1);
  out.push({ id: 'daily', at: at + phone, body: tl('notify.daily') });
  return out;
}

// AWAY_X2 gems for each hour away, counted from the time away so boosts and x2 do not change the price
function awayCost() {
  return Math.max(AWAY_X2, Math.ceil(S.ps / 3600 - 1e-9) * AWAY_X2);
}

// free: the doubling was paid for by an ad
function claimAway(dbl, free) {
  if (!(S.pend > 0)) return 0;
  var c = awayCost();
  if (dbl && !free && S.gems < c) return 0;
  var v = S.pend;
  if (dbl) {
    if (!free) S.gems -= c;
    v *= 2;
  }
  var share = S.pend > 0 ? Math.min(1, S.pr / S.pend) : 1;
  S.pend = 0;
  S.pr = 0;
  S.ps = 0;
  earn(v, true);
  S.run += v * share;
  return v;
}

// the day's rewarded ads and warps bought with gems, counted per kind
function adUsed() {
  var d = dayNum(clock());
  // like the daily reward, a clock set back does not give the day's ads again
  if (d > S.ads.d) {
    S.ads.d = d;
    S.ads.n = {};
    S.ads.gw = 0;
  }
  return S.ads.n;
}

function adLeft(k) {
  return AD_CAP[k] - (adUsed()[k] || 0);
}

function warpsLeft() {
  adUsed();
  return WARP_GEMS - S.ads.gw;
}

// every way to spend money, with what it adds per second and the time it takes to wait for it and then pay for itself
function options() {
  var out = [];
  var r0 = baseRate();
  var r = Math.max(r0 * bmul(), 1e-9);
  function add(o) {
    o.wait = Math.max(0, o.cost - S.cash) / r;
    o.T = o.wait + o.cost / Math.max(o.gain, 1e-12);
    out.push(o);
  }
  BIZ.forEach(function (z) {
    var id = z.id;
    if (!avail(id)) return;
    z.items.forEach(function (x, j) {
      var k = nextPiece(id, j);
      if (k >= 0) add({ k: 'lv', id: id, item: j, cost: pieceCost(id, k), gain: levelGain(id, j, r0) });
    });
  });
  PLACES.forEach(function (p) {
    p.items.forEach(function (x, j) {
      var c = placeCost(p.id, j);
      if (c) add({ k: 'place', id: p.id, item: j, cost: c, gain: placeGain(p.id, j, r0) });
    });
  });
  // training a cashier: item numbers from TRAIN_ITEM up, so no card row takes it for one of the place's items
  TILLS.forEach(function (t, i) {
    var c = trainCost(i);
    if (c) add({ k: 'train', id: 'hall', item: TRAIN_ITEM + i, slot: i, cost: c, gain: trainGain(i, r0) });
  });
  return out;
}

// what one more level of an item adds to income a second: makes the change, measures the rate and takes it back
function trial(f, r0) {
  if (r0 === undefined) r0 = baseRate();
  var was = r0 * bmul();
  f(1);
  var now = baseRate() * bmul();
  f(-1);
  return now - was;
}

function levelGain(id, j, r0) {
  return trial(function (d) {
    var b = S.b[id] || (S.b[id] = atLevel(id, 0));
    b.it[j] += d;
    b.l += d;
    if (!b.l) delete S.b[id];
  }, r0);
}

function trainGain(i, r0) {
  return trial(function (d) {
    var r = here();
    if (!r.tr) r.tr = {};
    r.tr[i] = (r.tr[i] || 0) + d;
    if (!r.tr[i]) delete r.tr[i];
  }, r0);
}

function placeGain(id, j, r0) {
  return trial(function (d) {
    S.pi[id][j] += d;
    S.pl[id] += d;
  }, r0);
}

function best(opts) {
  var b = null;
  (opts || options()).forEach(function (o) {
    if (!b || o.T < b.T) b = o;
  });
  return b;
}

function doOption(o) {
  return o.k === 'lv' ? buy(o.id, o.item) : o.k === 'train' ? buyTrain(o.slot) : buyPlace(o.id, o.item);
}

function buyBest() {
  var o = best();
  return o && o.cost <= S.cash ? doOption(o) : null;
}

// goals, in the order they appear; the first three are shown and each finished one is replaced by the next
function gl(t, gems, n, f, x2) {
  return { t: t, g: gems, n: n, f: f, x2: x2 || 0 };
}
// to is the department or place a goal is about, and j the item of a place
function goTo(g, id, j) {
  g.to = id;
  g.j = j;
  return g;
}
// the store a goal about a department or place reads: the first of the chain whose type has it, so the numbers are the same
// whichever store is on screen
function homeIndex(id) {
  for (var i = 0; i < S.cs.length; i++) {
    var t = TY[S.cs[i].t];
    if (t.di[id] !== undefined || t.pd[id]) return i;
  }
  return S.cur;
}
function gLv(id, n, gems, x2) {
  return goTo(gl(n === 1 ? tl('goal.open', { dept: BZ[id].name }) : tl('goal.dept_level', { dept: BZ[id].name, n: n }), gems, n, function () { var e = S.cs[homeIndex(id)].b[id]; return e ? e.l : 0; }, x2), id);
}
function gEarn(n, gems, x2) {
  return gl(tl('goal.earn', { amount: short(n, 1) }), gems, n, function () { return S.all; }, x2);
}
function gServe(n, gems, x2) {
  var g = gl(tl('goal.serve', { n: n }), gems, n, function () { return S.st.srv; }, x2);
  g.tf = function () { return tl(tk('goal.serve'), { n: n }); };
  return g;
}
function gPl(id, n, t, gems) {
  return goTo(gl(t, gems, n, function () { return S.cs[homeIndex(id)].pl[id] || 0; }), id);
}
// a goal on one item of a place, since the place's level also counts its other items
function gIt(id, j, n, t, gems) {
  return goTo(gl(t, gems, n, function () { return S.cs[homeIndex(id)].pi[id][j] || 0; }), id, j);
}
var GOALS = [
  gServe(10, 3), gLv('produce', 10, 3), gLv('bakery', 1, 4), gIt('hall', 0, 1, tl('goal.lane', { n: 2 }), 5), gIt('dock', 0, 1, tl('goal.stocker'), 4),
  gPl('lot', 1, tl('goal.parking'), 4),
  gServe(100, 3), gLv('bakery', 10, 4), gEarn(1000, 3), gLv('dairy', 1, 5), gLv('produce', 20, 5, 15), gLv('meat', 1, 6),
  gEarn(1e5, 5), gLv('bakery', 20, 6), gServe(500, 5), gLv('frozen', 1, 8), gLv('dairy', 20, 8, 30), gPl('taxi', 1, tl('goal.taxi'), 8),
  gIt('hall', 1, 1, tl('goal.self'), 10), gPl('dock', 3, tl('goal.stockroom_level', { n: 3 }), 10), gEarn(1e7, 8), gLv('pantry', 1, 10), gLv('produce', 30, 12), gLv('snacks', 1, 10),
  gPl('lot', 3, tl('goal.parking_level', { n: 3 }), 10), gLv('toys', 1, 12), gServe(2000, 10), gEarn(1e9, 10, 30), gLv('tech', 1, 15),
  gIt('hall', 0, 2, tl('goal.lane', { n: 3 }), 15), gLv('kitchen', 1, 20), gEarn(1e11, 15), gLv('kitchen', 20, 15, 30), gLv('toys', 25, 15),
  goTo(gl(tl('goal.move'), 30, 1, function () { return nStores() - 1; }), 'sell'), gServe(10000, 20), gEarn(1e13, 20, 60), gLv('clothes', 1, 25),
  gPl('garden', 1, tl('goal.garden'), 25), gLv('home', 1, 30), gLv('office', 1, 30), gPl('hall', 10, tl('goal.checkouts_level', { n: 10 }), 30),
  gPl('dock', 10, tl('goal.stockroom_level', { n: 10 }), 30),
  gLv('pets', 1, 35), gEarn(1e15, 25), gLv('sports', 1, 35), gServe(50000, 30), gLv('tools', 1, 40), gLv('auto', 1, 40),
  goTo(gl(tl('goal.store', { n: 3 }), 40, 2, function () { return nStores() - 1; }), 'sell'), gLv('seasonal', 1, 50), gEarn(1e21, 30)
];

function goals() {
  return S.goal.map(function (i) {
    var g = GOALS[i];
    var v = Math.min(g.n, g.f());
    // a goal that was done stays done
    if (v >= g.n) S.gd[i] = 1;
    // a goal about a department or place that this store type lacks belongs to the store that has it
    var far = !!g.to && g.to !== 'sell' && homeIndex(g.to) !== S.cur;
    return { i: i, t: g.tf ? g.tf() : g.t, n: g.n, v: v, done: v >= g.n || !!S.gd[i], gems: g.g, x2: g.x2, to: g.to, j: g.j, far: far, store: far ? S.cs[homeIndex(g.to)].t : '' };
  });
}

// whether some store type builds the department a goal is about. The goals nothing can finish are passed over for good: a
// later build with more types has to give them back when it migrates the list (P4.2)
function reach(g) {
  return !g.to || !BZ[g.to] || TYPES.some(function (t) { return t.di[g.to] !== undefined; });
}

// the next goal to show in o, passing over the ones nothing can finish, or -1
function nextGoal(o) {
  while (o.gn < GOALS.length && !reach(GOALS[o.gn])) o.gn++;
  return o.gn < GOALS.length ? o.gn++ : -1;
}

function claimGoal(i) {
  var at = S.goal.indexOf(i);
  if (at < 0) return null;
  var g = goals()[at];
  if (!g.done) return null;
  S.gems += g.gems;
  S.x2 += g.x2 * 60;
  delete S.gd[i];
  var n = nextGoal(S);
  if (n >= 0) S.goal[at] = n;
  else S.goal.splice(at, 1);
  return g;
}

function finishGoals() {
  S.goal.forEach(function (i) { S.gd[i] = 1; });
}

// the department stars in the store on screen, which is what opening the next store is gated on
function rating() {
  var n = 0;
  BIZ.forEach(function (b) { n += deptStars(b.id); });
  return n;
}

function gate() {
  return Math.min(STAR_AT.length * kind().depts.length, OPEN_AT + OPEN_STEP * (nStores() - 1));
}

// the next store opens on the progress of the newest one, whichever store is on screen
function newest(f) {
  return atStore(nStores() - 1, f);
}

function canMove() {
  return nStores() < MAX_STORES && moreTypes() && newest(function () { return rating() >= gate(); });
}

// reputation a move pays: a point for each star and each open department, and one for each digit earned in the store
function repGain() {
  return newest(function () { return rating() + opened() + Math.floor(Math.log10(S.run + 1)); });
}

// what a perk is worth at the level bought
function pv(id) {
  return PK[id].val[S.pk[id] || 0];
}

// reputation the next level of a perk takes, 0 at the top
function perkCost(id) {
  return PK[id].cost[S.pk[id] || 0] || 0;
}

function buyPerk(id) {
  var c = perkCost(id);
  if (!c || c > S.rep) return false;
  S.rep -= c;
  S.pk[id] = (S.pk[id] || 0) + 1;
  return true;
}

// the departments a store of type t starts with
function startBiz(t) {
  var v = pv('open');
  var b = {};
  b[t.depts[0]] = atLevel(t.depts[0], v[0]);
  if (v[1]) b[t.depts[1]] = atLevel(t.depts[1], v[1]);
  return b;
}

// whether the chain has a store type it has not used yet. Until the sample's types are decided the chain ends at the last one,
// since a copy of it at the same prices would open in minutes
function moreTypes() {
  return nStores() < TYPES.filter(function (t) { return !t.test; }).length;
}

// the type the next store of the chain is
function nextType() {
  var real = TYPES.filter(function (t) { return !t.test; });
  return real[Math.min(nStores(), real.length - 1)];
}

// the store on screen becomes store i of the chain; the others go on earning by the model
function view(i) {
  var r = S.cs[i];
  here().run = S.run;
  here().sr = S.st.sr;
  here().sk = Math.round(stockLoads * 100) / 100;
  S.run = r.run;
  S.st.sr = r.sr;
  S.cur = i;
  S.b = r.b;
  S.pl = r.pl;
  S.pi = r.pi;
  S.ms = r.ms;
  typeTexts();
  // the floor starts over for the new store; a rush, a gift and the VIP timer go on
  clearFloor();
  // the new store's steady income is what a rush that goes on is measured against
  inc = 0;
  incRate = rate();
  offRefresh();
  repick();
}

// the gems for star i (0 is the first) of a department in a store type: paid the first time that star is ever earned in
// that type and department, whatever store of the chain earns it
function starGems(type, id, i) {
  var k = type + '.' + id;
  if ((S.sg[k] || 0) > i) return 0;
  S.sg[k] = i + 1;
  return STAR_GEMS[i];
}

// the ads, with their consent and tracking prompts, start with the first star ever earned; a game that already had them
// running keeps them
function adsOpen() {
  if (S.ads.on) return true;
  for (var k in S.sg) if (S.sg[k] > 0) return true;
  return false;
}

// a new store of the chain, shown at once. It shares the wallet; the old store keeps what it has built
function openStore(t) {
  if (nStores() >= MAX_STORES) return false;
  var r = { t: t.id, m: t.mul, c: t.cost, run: 0, sr: 0, b: startBiz(t), ms: {}, pl: {}, pi: {}, tr: {}, sk: -1 };
  noPlaces(r);
  ownStuff(r);
  // stars the start already has pay their gems, as if earned
  for (var id in r.b) {
    for (var i = 0; i < starsAt(r.b[id].l); i++) {
      r.ms[id] = i + 1;
      S.gems += starGems(t.id, id, i);
    }
  }
  S.cs.push(r);
  view(nStores() - 1);
  return true;
}

// what the New store sheet calls until the chain screen replaces it
function move() {
  if (!canMove()) return false;
  claimAway();
  S.rep += repGain();
  S.cash += pv('cash');
  return openStore(nextType());
}

function zone() {
  return new Date(clock()).getTimezoneOffset();
}

// days are counted in the time zone saved at first launch. A new zone is taken on at most once in ZONE_HOURS, so
// flipping the phone's zone back and forth does not make a second day
function dayNum(ms) {
  var o = S.tz ? S.tz.o : new Date(ms).getTimezoneOffset();
  return Math.floor((ms - o * 60000) / 86400000);
}

function zoneCheck() {
  var o = zone();
  if (o !== S.tz.o && clock() - S.tz.at >= ZONE_HOURS * 3600000) S.tz = { o: o, at: clock() };
}

// the streak goes on when the last claim was yesterday, and starts again after a missed day. A clock set back keeps
// the streak and claims nothing until its day comes round
function daily() {
  var today = dayNum(clock());
  var d = S.day;
  var can = d.d < today && clock() - d.t >= DAILY_GAP;
  return { can: can, idx: d.d >= today - 1 || dayNum(d.t + DAILY_GAP) >= today - 1 ? d.n % 7 : 0, gap: d.d < today && !can };
}

function dailyReward(i) {
  var d = DAILY[i];
  return { gems: d.gems || 0, x2: d.x2 || 0, cash: d.cash ? Math.max(25, chainBase() * d.cash * 60) : 0 };
}

function claimDaily() {
  var info = daily();
  if (!info.can) return null;
  var r = dailyReward(info.idx);
  S.gems += r.gems;
  S.x2 += r.x2 * 60;
  if (r.cash) earnChain(r.cash);
  S.day = { n: info.idx + 1, d: dayNum(clock()), t: clock() };
  S.rg.days++;
  r.idx = info.idx;
  return r;
}

// three missions a day, picked the first time the day needs them. Targets are ten minutes of the base income, about 8 minutes of play with the extras, and
// traffic of that moment, so they stay in reach as the store grows
var MISS_BONUS = { gems: 5, x2: 20 };
var MISS_KINDS = ['serve', 'earn', 'gift', 'rush', 'buy', 'open', 'star'];

// two significant digits
function nice(v) {
  var p = Math.pow(10, Math.max(0, Math.floor(Math.log10(v)) - 1));
  return Math.round(v / p) * p;
}

// upgrades still to buy in the departments and places that can be bought from now
function upsLeft() {
  var n = 0;
  BIZ.forEach(function (z) {
    if (!avail(z.id)) return;
    z.items.forEach(function (x, j) { n += x.at.length - (S.b[z.id] ? S.b[z.id].it[j] : 0); });
  });
  PLACES.forEach(function (p) {
    if (has(p.after)) p.items.forEach(function (x, j) { n += x.at.length - S.pi[p.id][j]; });
  });
  return n;
}

function missionPool() {
  var pool = [
    { k: 'serve', n: Math.max(10, nice((served() + gardenServed()) * 600)) },
    { k: 'earn', n: Math.max(20, nice(baseRate() * headMul() * 600)) },
    { k: 'gift', n: 4 }, { k: 'rush', n: 12 }
  ];
  if (upsLeft() >= 6) pool.push({ k: 'buy', n: 6 });
  // a department to open or a star to earn only when about 15 minutes of income pays for it
  var room = rate() * 900;
  var next = BIZ.filter(function (b) { return !has(b.id) && avail(b.id) && cost(b.id, 1) <= room; })[0];
  if (next) pool.push({ k: 'open', n: 1, id: next.id });
  var star = null;
  BIZ.forEach(function (b) {
    var st = deptStars(b.id);
    if (!has(b.id) || st >= STAR_AT.length) return;
    var c = cost(b.id, STAR_AT[st] - lv(b.id));
    if (c <= room && (!star || c < star.c)) star = { id: b.id, c: c };
  });
  if (star) pool.push({ k: 'star', n: 1, id: star.id });
  var open = BIZ.filter(function (b) { return has(b.id); }).length;
  pool.forEach(function (m) {
    m.p = 0;
    m.g = 3 + Math.floor(open / 3) + pv('gems');
    m.c = 0;
  });
  return pool;
}

function pickMissions() {
  var pool = missionPool();
  var out = [];
  while (out.length < 3) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  return out;
}

// after a move the targets of what is not done yet are picked again for the new store
function repick() {
  var cur = missions();
  var pool = missionPool();
  cur.forEach(function (m, i) {
    if (m.p >= m.n) return;
    var free = pool.filter(function (x) { return !cur.some(function (y) { return y.k === x.k; }); });
    if (free.length) cur[i] = free[Math.floor(Math.random() * free.length)];
  });
}

// a day's unclaimed rewards are paid when the next day's missions are picked
function missions() {
  var d = dayNum(clock());
  if (S.mi.d < d) {
    var g = 0;
    var x = 0;
    S.mi.m.forEach(function (m) {
      if (m.p >= m.n && !m.c) {
        m.c = 1;
        g += m.g;
      }
    });
    if (S.mi.m.length && !S.mi.b && S.mi.m.every(function (m) { return m.c; })) {
      g += MISS_BONUS.gems;
      x = MISS_BONUS.x2 * 60;
    }
    S.gems += g;
    S.x2 += x;
    S.mi = { d: d, m: [], b: 0 };
    S.mi.m = pickMissions();
    if (g && onYesterday) onYesterday(g, x);
  }
  return S.mi.m;
}

function missionText(m) {
  switch (m.k) {
    case 'serve': return tl(tk('goal.serve'), { n: m.n });
    case 'earn': return tl('mission.earn', { amount: short(m.n, 1) });
    case 'gift': return tl('mission.gift', { n: m.n });
    case 'rush': return tl(tk('mission.rush'), { n: m.n });
    case 'buy': return tl('mission.buy', { n: m.n });
    case 'open': return tl('goal.open', { dept: BZ[m.id].name });
  }
  return tl('mission.star', { dept: BZ[m.id].name });
}

function mis(k, n, id) {
  missions().forEach(function (m) {
    if (m.k !== k || m.p >= m.n || (m.id && m.id !== id)) return;
    m.p = Math.min(m.n, m.p + n);
    if (m.p >= m.n && onMission) onMission(m);
  });
}

function claimMission(i) {
  var m = missions()[i];
  if (!m || m.p < m.n || m.c) return null;
  m.c = 1;
  S.gems += m.g;
  return m;
}

function bonusReady() {
  return !S.mi.b && missions().every(function (m) { return m.c; });
}

function claimBonus() {
  if (!bonusReady()) return null;
  S.mi.b = 1;
  S.gems += MISS_BONUS.gems;
  S.x2 += MISS_BONUS.x2 * 60;
  return MISS_BONUS;
}

// something waits to be claimed
function missionDue() {
  return bonusReady() || missions().some(function (m) { return m.p >= m.n && !m.c; });
}

function buyX2() {
  if (S.gems < X2_COST) return false;
  S.gems -= X2_COST;
  S.x2 += X2_SECS;
  return true;
}

function warp() {
  if (S.gems < WARP_COST || warpsLeft() <= 0) return 0;
  S.gems -= WARP_COST;
  S.ads.gw++;
  var v = chainRate() * WARP_SECS;
  earnChain(v);
  return v;
}

// the cash a rewarded ad pays
function adCash() {
  var v = chainRate() * AD_CASH_SECS;
  earnChain(v);
  return v;
}

function save() {
  if (blocked) return;
  S.ts = Math.max(clock(), S.er);
  try {
    localStorage.setItem(KEY, saved());
    if (onSaved) onSaved();
  } catch (e) {
    if (!saveFailed && onSaveFail) {
      onSaveFail();
      saveFailed = true;
    }
  }
}

// the text of a save that is about to be replaced by a new game
function keep(raw) {
  try {
    localStorage.setItem(KEY + '.bak', raw);
  } catch (e) {}
}

// a save of this version with no stores in it is read as a new game
function noStores(j) {
  return j.v === SAVE_V && !(Array.isArray(j.cs) && j.cs.length);
}

function waits(w) {
  var r = {};
  if (w && typeof w === 'object') for (var k in w) if (typeof w[k] === 'number' && w[k] > 0) r[k] = w[k];
  return r;
}

function num(v, d) {
  return isFinite(v) && v >= 0 ? +v : d;
}

// one store's places, departments and stars as a save holds them, in src; t is its type
function readStore(src, t) {
  var r = { t: t.id, m: t.mul, c: t.cost, run: Math.max(0, num(src.run, 0)), sr: Math.max(0, num(src.sr, 0)), b: {}, ms: {}, pl: {}, pi: {}, tr: {}, sk: -1 };
  noPlaces(r);
  ownStuff(r);
  var pl = src.pl && typeof src.pl === 'object' ? src.pl : {};
  PLACES.forEach(function (p) {
    var l = Math.min(p.cost.length, Math.floor(num(pl[p.id], 0)));
    var it = atPlace(p.id, l);
    var at = src.pi && src.pi[p.id];
    if (Array.isArray(at) && at.length === p.items.length) {
      var had = at.reduce(function (a, c) { return a + Math.floor(num(c, 0)); }, 0);
      it = p.items.map(function (x, j) { return Math.min(x.at.length, Math.floor(num(at[j], 0))); });
      l = it.reduce(function (a, c) { return a + c; }, 0);
      // an item with fewer pieces than it had keeps the pieces in total, spread as a new level would
      if (had > l) {
        l = Math.min(p.cost.length, had);
        it = atPlace(p.id, l);
      }
    }
    r.pl[p.id] = l;
    r.pi[p.id] = it;
  });
  BIZ.forEach(function (z) {
    var e = src.b && src.b[z.id];
    if (!e || !(e.l >= 1) || t.di[z.id] === undefined) return;
    var l = Math.min(UPS, Math.floor(e.l));
    var b = atLevel(z.id, l);
    if (Array.isArray(e.it) && e.it.length === z.items.length) {
      var it = z.items.map(function (x, j) { return Math.min(x.at.length, Math.floor(num(e.it[j], 0))); });
      var sum = it.reduce(function (a, c) { return a + c; }, 0);
      var all = e.it.reduce(function (a, c) { return a + Math.floor(num(c, 0)); }, 0);
      // an item with fewer pieces than it had keeps the pieces in total, spread as a new level would
      if (all > sum) b = atLevel(z.id, Math.min(UPS, all));
      else if (sum >= 1) b = { l: sum, it: it };
    }
    r.b[z.id] = b;
    r.ms[z.id] = src.ms && typeof src.ms === 'object' && z.id in src.ms ? Math.min(STAR_AT.length, Math.floor(num(src.ms[z.id], 0))) : starsAt(b.l);
  });
  return r;
}

// the achievements of src that are the store's own (here) or the chain's, into the record dst
function readAch(dst, src, here) {
  if (!src || typeof src !== 'object') return;
  ACHS.forEach(function (a) { if ((a.k in ACH_HERE) === here && src.o && src.o[a.id]) dst.o[a.id] = 1; });
  for (var m in ACHM) if ((m in ACH_HERE) === here) dst.m[m] = Math.min(ACHM[m], Math.floor(num(src.m && src.m[m], 0)));
}

// copies what it knows by id; anything unknown is dropped and anything missing starts over
function validate(o) {
  if (!o || typeof o !== 'object' || typeof o.v !== 'number' || o.v < 7 || o.v > SAVE_V || !o.b || typeof o.b !== 'object') return null;
  if (!isFinite(o.cash) || !isFinite(o.ts)) return null;
  var s = fresh();
  s.cash = num(o.cash, 0);
  s.gems = Math.floor(num(o.gems, 0));
  s.rep = Math.floor(num(o.rep, 0));
  PERKS.forEach(function (p) {
    if (o.pk && o.pk[p.id] > 0) s.pk[p.id] = Math.min(p.cost.length, Math.floor(num(o.pk[p.id], 0)));
  });
  s.run = num(o.run, 0);
  s.all = Math.max(s.run, num(o.all, 0));
  s.pend = num(o.pend, 0);
  // the share of it the store on screen made; a save from before the chain had one store
  s.pr = o.pr === undefined ? s.pend : Math.min(s.pend, num(o.pr, 0));
  s.ps = num(o.ps, 0);
  s.x2 = num(o.x2, 0);
  s.call = Math.min(CALL.cool, num(o.call, 0));
  s.vt = Math.min(VIP.gap[1], num(o.vt, s.vt));
  s.ask = o.ask ? 1 : 0;
  s.ot = o.ot ? 1 : 0;
  s.intro = {};
  if (o.intro && typeof o.intro === 'object') for (var ik in o.intro) if (/^\w+$/.test(ik) && o.intro[ik]) s.intro[ik] = 1;
  var ru = o.ru;
  s.ru = ru && typeof ru === 'object' && ru.left > 0 && ru.len > 0 ? { kind: ru.kind === 'bus' ? 'bus' : 'sale', left: num(ru.left, 0), len: num(ru.len, 0), got: num(ru.got, 0), base: num(ru.base, 0), ir: num(ru.ir, 0) } : null;
  s.clk = num(o.clk, s.clk) % CLOCK;
  var ip = o.iap || {};
  s.iap = { noads: ip.noads ? 1 : 0, x2: ip.x2 ? 1 : 0, starter: ip.starter === 2 ? 2 : ip.starter ? 1 : 0, offered: ip.offered ? 1 : 0,
    noadsTx: typeof ip.noadsTx === 'string' ? ip.noadsTx : '', x2Tx: typeof ip.x2Tx === 'string' ? ip.x2Tx : '', noadsUser: typeof ip.noadsUser === 'string' ? ip.noadsUser : '', x2User: typeof ip.x2User === 'string' ? ip.x2User : '', noadsAt: num(ip.noadsAt, 0), x2At: num(ip.x2At, 0),
    wait: waits(ip.wait),
    tx: (Array.isArray(ip.tx) ? ip.tx : []).filter(function (t) { return typeof t === 'string'; }).slice(-100),
    rf: (Array.isArray(ip.rf) ? ip.rf : []).filter(function (t) { return typeof t === 'string'; }).slice(-20),
    paid: (Array.isArray(ip.paid) ? ip.paid : []).filter(function (e) { return e && typeof e.tx === 'string'; }).map(function (e) {
      return { tx: e.tx, id: typeof e.id === 'string' ? e.id : '', at: num(e.at, 0), gems: Math.floor(num(e.gems, 0)), x2: num(e.x2, 0), rep: Math.floor(num(e.rep, 0)), deal: num(e.deal, 0), ask: num(e.ask, 0) };
    }).slice(-100),
    deal: ip.deal && typeof ip.deal.id === 'string' && num(ip.deal.bonus, 0) > 0 ? { id: ip.deal.id, bonus: Math.floor(num(ip.deal.bonus, 0)), until: num(ip.deal.until, 0), at: num(ip.deal.at, 0) } : null,
    held: ip.held && typeof ip.held.id === 'string' && num(ip.held.bonus, 0) > 0 ? { id: ip.held.id, bonus: Math.floor(num(ip.held.bonus, 0)), until: num(ip.held.until, 0), at: num(ip.held.at, 0) } : null };
  var cl = o.cl || {};
  var fl = cl.fly;
  s.cl = { base: typeof cl.base === 'string' ? cl.base : '', sig: typeof cl.sig === 'string' ? cl.sig : '',
    bap: num(cl.bap, 0), force: cl.force ? 1 : 0, old: (Array.isArray(cl.old) ? cl.old : []).filter(function (t) { return typeof t === 'string'; }).slice(-8),
    seen: seenMap(cl.seen),
    fly: fl && typeof fl.stamp === 'string' && typeof fl.sig === 'string' ? { stamp: fl.stamp, sig: fl.sig, ap: num(fl.ap, 0), force: fl.force ? 1 : 0 } : null };
  s.er = num(o.er, 0);
  var hd = o.hold || {};
  s.hold = { dev: typeof hd.dev === 'string' ? hd.dev : '', at: num(hd.at, 0) };
  var ad = o.ads && typeof o.ads === 'object' ? o.ads : {};
  s.ads = { d: Math.floor(num(ad.d, -1)), n: {}, gw: Math.min(WARP_GEMS, Math.max(0, Math.floor(num(ad.gw, 0)))), pt: num(ad.pt, 0), ap: num(ad.ap, 0), li: num(ad.li, 0), sd: num(ad.sd, 0), on: 'on' in ad ? (ad.on ? 1 : 0) : (num(ad.pt, 0) >= AD_START ? 1 : 0) };
  for (var k in AD_CAP) s.ads.n[k] = Math.min(AD_CAP[k], Math.floor(num(ad.n && ad.n[k], 0)));
  // a game from before the chain, or a save with no stores, starts again; what was paid for stays. It follows any copy of
  // a game with progress, so it keeps nothing of the old game's sync state
  if (o.v < SAVE_V || !Array.isArray(o.cs) || !o.cs.length) {
    var f = fresh();
    f.gems = s.gems;
    f.iap = s.iap;
    f.cl = s.cl;
    f.cl.fly = null;
    f.cl.base = '';
    f.cl.bap = 0;
    f.er = s.er;
    f.hold = s.hold;
    f.ads = s.ads;
    f.ads.pt = f.ads.on = f.ads.ap = 0;
    f.cl.sig = cloudSig(f);
    return f;
  }
  var list = o.cs.slice(0, MAX_STORES);
  var cur = Math.min(list.length - 1, Math.floor(num(o.cur, 0)));
  s.cs = list.map(function (e, i) {
    var t = e && typeof e.t === 'string' && TY.hasOwnProperty(e.t) ? TY[e.t] : TYPES[0];
    var r = readStore(i === cur ? o : e || {}, t);
    // the type's own factors, so a change to them reaches saves of stores that are already open
    r.m = t.mul;
    r.c = t.cost;
    r.c0 = num(e && e.c, t.cost);
    // loads in the stockroom when it was saved; a save from before it was kept starts with a full one
    r.sk = e && num(e.sk, -1) >= 0 ? +e.sk : -1;
    // trained cashiers, by the number of their till in TILLS; a save from before training has none
    var tr = e && e.tr;
    if (tr && typeof tr === 'object') TILLS.forEach(function (x, ti) { if (tr[ti] > 0) r.tr[ti] = Math.min(TRAIN.max - 1, Math.floor(num(tr[ti], 0))); });
    return r;
  });
  // the stars earned for good: what a save holds, and the stars every store has now, which were paid when they were earned
  if (o.sg && typeof o.sg === 'object') {
    for (var sk in o.sg) {
      var sn = Math.min(STAR_AT.length, Math.floor(num(o.sg[sk], 0)));
      if (/^\w+\.\w+$/.test(sk) && sn > 0) s.sg[sk] = sn;
    }
  }
  s.cs.forEach(function (r) {
    for (var id in r.b) {
      var sk = r.t + '.' + id;
      s.sg[sk] = Math.max(s.sg[sk] || 0, r.ms[id] || 0, starsAt(r.b[id].l));
    }
  });
  s.cur = cur;
  s.b = s.cs[cur].b;
  s.pl = s.cs[cur].pl;
  s.pi = s.cs[cur].pi;
  s.ms = s.cs[cur].ms;
  s.ts = o.ts;
  if (o.st) {
    s.st.srv = Math.floor(num(o.st.srv, 0));
    s.st.lost = Math.floor(num(o.st.lost, 0));
    s.st.sr = Math.min(s.st.srv, Math.floor(num(o.st.sr, 0)));
    s.st.t = num(o.st.t, 0);
  }
  // a save from before each store kept its own run had one run, the newest store's
  if (!list.some(function (e) { return e && ('run' in e || 'sr' in e); }) && cur !== s.cs.length - 1) {
    var lastR = s.cs[s.cs.length - 1];
    lastR.run = s.run;
    lastR.sr = s.st.sr;
    s.run = 0;
    s.st.sr = 0;
  }
  var gn = Math.min(GOALS.length, Math.floor(num(o.gn, 3)));
  // a goal for a department no store builds that was done but not claimed is paid now, since it can not be claimed later
  if (Array.isArray(o.goal)) {
    o.goal.forEach(function (i) {
      var g = GOALS[i];
      if (!g || reach(g)) return;
      var e = o.b[g.to];
      if ((o.gd && o.gd[i]) || (e && e.l >= g.n)) {
        s.gems += g.g;
        s.x2 += g.x2 * 60;
      }
    });
  }
  var seen = {};
  s.goal = (Array.isArray(o.goal) ? o.goal : []).filter(function (i) {
    var ok = i >= 0 && i < gn && !seen[i] && reach(GOALS[i]);
    seen[i] = 1;
    return ok;
  }).slice(0, 3);
  s.gn = gn;
  while (s.goal.length < 3) {
    var gi = nextGoal(s);
    if (gi < 0) break;
    s.goal.push(gi);
  }
  if (o.gd) for (var k in o.gd) if (s.goal.indexOf(+k) >= 0) s.gd[k] = 1;
  if (o.day && isFinite(o.day.n) && isFinite(o.day.d)) s.day = { n: Math.floor(o.day.n), d: Math.floor(o.day.d), t: num(o.day.t, 0) };
  if (o.tz && isFinite(o.tz.o) && isFinite(o.tz.at)) s.tz = { o: Math.floor(o.tz.o), at: o.tz.at };
  // a save from before the regulars starts the daily count from the streak it has
  s.rg.days = s.day.n;
  if (o.rg && typeof o.rg === 'object') {
    REGS.forEach(function (r) { if (o.rg.o && o.rg.o[r.id]) s.rg.o[r.id] = 1; });
    s.rg.days = Math.floor(num(o.rg.days, 0));
    s.rg.gifts = Math.floor(num(o.rg.gifts, 0));
    s.rg.combo = Math.floor(num(o.rg.combo, 0));
  }
  // looks and achievements are each store's own. A chain save from before that has the chain's: every store gets the
  // looks that were bought, store one the achievements that were earned in a store
  var split = list.some(function (e) { return e && e.lk; });
  s.cs.forEach(function (r, i) {
    var lk = split ? list[i] && list[i].lk : o.lk;
    if (lk && typeof lk === 'object') {
      LOOKS.forEach(function (l) { if (lk.own && lk.own[l.id]) r.lk.own[l.id] = 1; });
      if (typeof lk.on === 'string' && LK.hasOwnProperty(lk.on)) r.lk.on = lk.on;
    }
    readAch(r.ac, split ? list[i] && list[i].ac : i === 0 && o.ac, true);
  });
  readAch(s.ac, o.ac, false);
  var mi = o.mi;
  if (mi && isFinite(mi.d) && Array.isArray(mi.m) && mi.m.length === 3) {
    var ms = mi.m.map(function (m) {
      var n = num(m && m.n, 0);
      if (!m || MISS_KINDS.indexOf(m.k) < 0 || !(n > 0)) return null;
      var r = { k: m.k, n: n, p: Math.min(n, num(m.p, 0)), g: Math.floor(num(m.g, 3)), c: m.c ? 1 : 0 };
      if (m.k === 'open' || m.k === 'star') {
        if (!BZ.hasOwnProperty(m.id)) return null;
        r.id = m.id;
      }
      return r;
    });
    if (ms.indexOf(null) < 0) s.mi = { d: Math.floor(mi.d), m: ms, b: mi.b ? 1 : 0 };
  }
  // a chain save from before each store kept its own looks and achievements was signed another way: over the game as it
  // was in memory, with the chain's looks and achievements
  // a store signed with the price it was opened at is not edited because its type's price has changed since
  var saved = Object.assign({}, s, { cs: s.cs.map(function (r) { return Object.assign({}, r, { c: r.c0 }); }) });
  var asSaved = cloudSig(saved);
  s.cs.forEach(function (r) { delete r.c0; });
  if (s.cl.sig && asSaved === s.cl.sig) s.cl.sig = cloudSig(s);
  if (s.cl.fly && asSaved === s.cl.fly.sig) s.cl.fly.sig = cloudSig(s);
  if (!split) {
    var was = cloudSigBefore(Object.assign({}, saved, { lk: o.lk, ac: o.ac }));
    if (s.cl.sig && was === s.cl.sig) s.cl.sig = cloudSig(s);
    if (s.cl.fly && was === s.cl.fly.sig) s.cl.fly.sig = cloudSig(s);
  }
  return s;
}

// the mall's shops are gone with the store rebuild, but its stores, gems, boosts and daily streak carry over
function carry(o) {
  if (!o || typeof o !== 'object') return;
  S = fresh();
  S.gems = Math.floor(num(o.gems, 0));
  S.x2 = num(o.x2, 0);
  if (o.day && isFinite(o.day.n) && isFinite(o.day.d)) S.day = { n: Math.floor(o.day.n), d: Math.floor(o.day.d), t: 0 };
  save();
}

// a rush that was running when the game was saved goes on from what it had left, measured against the steady rate
function resumeRush(sec) {
  var r = S.ru;
  S.ru = null;
  if (!r || r.left - sec <= 0 || shut()) return;
  rush = { kind: r.kind, left: r.left - sec, len: r.len, got: r.got, base: r.base };
  incRate = r.ir > 0 ? r.ir : rate();
}

// returns the away summary when the save is old enough, else null
// the store from before shoppers paid at the tills keeps its departments and places
function load() {
  var back = null;
  try {
    var raw = localStorage.getItem(KEY);
    var v11 = raw || localStorage.getItem(FROM_KEY) ? null : localStorage.getItem('mainstreet.v11');
    var old = raw ? null : v11 || localStorage.getItem('mainstreet.v10') || localStorage.getItem('mainstreet.v9') || localStorage.getItem('mainstreet.v8') || localStorage.getItem('mainstreet.v7');
    var mall = raw || old ? null : localStorage.getItem('mainstreet.v6');
    OLD_KEYS.forEach(function (k) { localStorage.removeItem(k); });
    if (v11) localStorage.setItem(FROM_KEY, '1');
    if (mall) carry(JSON.parse(mall));
    raw = raw || old || localStorage.getItem(KEY);
    var j = null;
    try {
      j = raw ? JSON.parse(raw) : null;
    } catch (e) {}
    if (j && j.v > SAVE_V) blocked = true;
    var o = null;
    try {
      o = j ? validate(j) : null;
    } catch (e) {}
    if (raw && (!o || (j && noStores(j))) && !blocked) keep(raw);
    // a new game is made now, so its start comes from the server time
    if (!o && !mall) S = fresh();
    if (o) {
      S = o;
      stockInit();
      offRefresh();
      var edited = cloudSig(o) !== o.cl.sig;
      var sec = (clock() - o.ts) / 1000;
      if (sec > 60) back = away(sec);
      else resumeRush(sec);
      // what the away pay unlocks is not a change of the player's
      if (!edited) S.cl.sig = cloudSig(S);
      if (old) save();
    }
  } catch (e) {}
  return back;
}

function hasSave() {
  try {
    var keys = [KEY].concat(OLD_KEYS.slice(0, 5));
    if (!localStorage.getItem(FROM_KEY)) keys.push('mainstreet.v11');
    return keys.some(function (k) { return localStorage.getItem(k) !== null; });
  } catch (e) {
    return false;
  }
}

// the save another device kept, as the first save of this one: it agrees with the cloud copy it came from. A newer one than
// this build reads is stored as it is, so load() blocks on it and nothing overwrites it
function cloudSeed(raw, stamp) {
  try {
    var j = JSON.parse(raw);
    if (!j || typeof j.v !== 'number') return false;
    if (j.v > SAVE_V) {
      localStorage.setItem(KEY, raw);
      return true;
    }
    var o = validate(j);
    if (!o) return false;
    o.cl = { base: stamp || '', sig: cloudSig(o), bap: o.ads.ap, force: 0, old: [], seen: {}, fly: null };
    localStorage.setItem(KEY, JSON.stringify(o));
    return true;
  } catch (e) {
    return false;
  }
}

// the last stamp judged from each other device, a few devices at most
function seenMap(m) {
  var out = {};
  if (m && typeof m === 'object') Object.keys(m).slice(-8).forEach(function (k) { if (typeof m[k] === 'string') out[k] = m[k]; });
  return out;
}

// refunds of both copies are listed in whichever one is kept
function joinTx(a, b) {
  var seen = {};
  return a.concat(b).filter(function (t) { return seen[t] ? false : (seen[t] = 1); }).slice(-100);
}

// play seconds (time on screen with a touch in the last minute) within which two games count as played equally
var CLOUD_TIE = 45;

// the away summary of the last copy taken, and whether one was taken since the app went to the background
var cloudAway = null;
var cloudTook = false;

// what counts as a change of the player's: income that only piles up cash is none
function cloudSig(o) {
  var rg = o.rg && [o.rg.o, o.rg.days, o.rg.gifts, o.rg.combo];
  var mi = o.mi && [o.mi.b, o.mi.m.map(function (m) { return m.c; })];
  // the trained cashiers count only once there are any, so a game with none is signed as it was before
  return JSON.stringify([o.gems, o.rep, o.cur, o.cs && o.cs.map(function (r) { var a = [r.t, r.m, r.c, r.b, r.pl, r.pi, r.ms, r.lk, r.ac]; if (r.tr && Object.keys(r.tr).length) a.push(r.tr); return a; }), o.goal, o.gn, o.gd, o.ac, o.pk, o.iap, o.ads && o.ads.n, rg, mi, o.day && o.day.n]);
}

function cloudSigBefore(o) {
  var rg = o.rg && [o.rg.o, o.rg.days, o.rg.gifts, o.rg.combo];
  var mi = o.mi && [o.mi.b, o.mi.m.map(function (m) { return m.c; })];
  // those saves had no patio, which validate has since filled in as 0
  var noPatio = function (p) {
    if (!p || !('patio' in p) || [].concat(p.patio).some(Boolean)) return p;
    var q = Object.assign({}, p);
    delete q.patio;
    return q;
  };
  return JSON.stringify([o.gems, o.rep, o.cur, o.cs && o.cs.map(function (r) { return [r.t, r.m, r.c, r.b, noPatio(r.pl), noPatio(r.pi), r.ms]; }), o.goal, o.gn, o.gd, o.lk, o.ac, o.pk, o.iap, o.ads && o.ads.n, rg, mi, o.day && o.day.n]);
}

// a deal that is still open and that the other side's ledger does not show as used up (by that very tap, not by another
// device's purchase of the same pack), the one set on this device first
function openDeal(list, paid) {
  for (var i = 0; i < list.length; i++) {
    var d = list[i];
    if (d && d.until > clock() && !(d.at && paid.some(function (e) { return e.deal === d.at; }))) return d;
  }
  return null;
}

// a refund is "transaction user time". It takes a flag away only when it names the transaction and user the flag holds and is
// later than the grant, so a purchase restored after its refund was seen stays, and a restore under another user is no refund
function refunded(i, f, rf) {
  var key = i[f + 'Tx'] + ' ' + i[f + 'User'] + ' ';
  var at = i[f + 'At'] || 0;
  return rf.some(function (e) { return e.indexOf(key) === 0 && (+e.slice(key.length) || 0) > at; });
}

// two copies of one game meet and k is the one kept; mine says which of the two is this device's. What l bought and k never
// credited is paid to k once, by transaction id; a refund listed by either takes the purchase away; what only grows never
// goes back. A deal or a wait that l still has but k's ledger shows as used is not brought back
function meet(k, l, lMine) {
  var ki = k.iap;
  var li = l.iap;
  var rf = joinTx(ki.rf, li.rf);
  var had = ki.paid.slice();
  var added = [];
  // known by id in either list; a ledger that is full has forgotten what it dropped, so an entry older than all it holds was
  // credited long ago (the list is not in time order: meeting a copy appends its older entries at the end)
  var known = {};
  ki.tx.concat(ki.paid.map(function (e) { return e.tx; })).forEach(function (t) { known[t] = 1; });
  var full = ki.paid.length >= 100 ? Math.min.apply(null, ki.paid.map(function (e) { return e.at; })) : 0;
  li.paid.forEach(function (e) {
    if (known[e.tx]) {
      // the bonus of a deal can go out after the purchase it was paid for
      var mine = ki.paid.filter(function (x) { return x.tx === e.tx; })[0];
      if (mine && e.deal && !mine.deal && e.gems > mine.gems) {
        k.gems += e.gems - mine.gems;
        mine.gems = e.gems;
        mine.deal = e.deal;
        added.push(mine);
      }
      return;
    }
    if (e.at < full) return;
    known[e.tx] = 1;
    added.push(e);
    k.gems += e.gems;
    k.x2 += e.x2;
    k.rep += e.rep;
    ki.tx.push(e.tx);
    ki.paid.push(e);
  });
  ki.tx = ki.tx.slice(-100);
  ki.paid = ki.paid.slice(-100);
  ki.rf = rf;
  // a purchase l's ledger brings in settles the wait k still holds for it
  for (var kw in ki.wait) {
    if (added.some(function (e) { return e.id === kw && e.ask === ki.wait[kw]; })) delete ki.wait[kw];
  }
  ['noads', 'x2'].forEach(function (f) {
    if (ki[f] && refunded(ki, f, rf)) {
      ki[f] = 0;
      ki[f + 'Tx'] = ki[f + 'User'] = '';
      ki[f + 'At'] = 0;
    }
    // the later grant wins, so a restore under another user reaches the copy that holds the purchase
    if (li[f] && !refunded(li, f, rf) && (!ki[f] || (li[f + 'At'] || 0) > (ki[f + 'At'] || 0))) {
      ki[f] = 1;
      ki[f + 'Tx'] = li[f + 'Tx'];
      ki[f + 'User'] = li[f + 'User'];
      ki[f + 'At'] = li[f + 'At'];
    }
  });
  ki.starter = Math.max(ki.starter, li.starter);
  ki.offered = ki.offered || li.offered;
  // what k holds is its own to judge; only l's entries can be old news
  var kd = openDeal([ki.deal], added);
  var ld = openDeal([li.deal], had);
  ki.deal = lMine ? ld || kd : kd || ld;
  var kh = openDeal([ki.held], added);
  var lh = openDeal([li.held], had);
  ki.held = lMine ? lh || kh : kh || lh;
  for (var w in li.wait) {
    var gone = had.some(function (e) { return e.id === w && e.ask === li.wait[w]; });
    if (!gone && li.wait[w] > clock()) ki.wait[w] = Math.max(ki.wait[w] || 0, li.wait[w]);
  }
  var a = l.ads;
  var c = k.ads;
  if (c.d === a.d) {
    for (var n in c.n) c.n[n] = Math.max(c.n[n], a.n[n] || 0);
    c.gw = Math.max(c.gw, a.gw || 0);
  } else if (a.d > c.d) {
    c.d = a.d;
    c.n = a.n;
    c.gw = a.gw || 0;
  }
  // what l played before the erase that made k is not k's: it brings no ad start and no play time
  if (l.er >= k.er) {
    c.pt = Math.max(c.pt, a.pt);
    c.on = c.on || a.on;
    c.ap = Math.max(c.ap, a.ap);
  }
  k.er = Math.max(k.er, l.er);
  // a started starter window is not restarted
  c.sd = c.sd && a.sd ? Math.min(c.sd, a.sd) : c.sd || a.sd;
}

// a copy that cannot replace this game still holds purchases made on another device: they are paid here, once, and the game
// goes out with them. The erase time stays as it is
function payOnly(o) {
  var er = S.er;
  // the copy's play is not this game's, so it stays out of the next comparison
  var ap = S.ads.ap;
  meet(S, o, false);
  S.er = er;
  S.ads.ap = ap;
  return false;
}

// the game now agrees with the cloud copy under stamp, whose signature and play time are given; the base it leaves is
// remembered, so a read that was slow and comes late is known to be old news
function agree(stamp, sig, ap) {
  var c = S.cl;
  if (c.base && c.base !== stamp) c.old = c.old.concat([c.base]).slice(-8);
  c.base = stamp;
  c.sig = sig;
  c.bap = ap;
  c.force = 0;
}

// the save of another device (written under stamp) meets this game. Each side keeps the stamp of the cloud copy it last
// agreed with, the signature of the game and its play time then. A game that has not changed since takes a copy that can have
// grown from that base (a copy with less play than the base cannot have, a cloud that took a write on an old base is such
// a one); otherwise both sides changed and the one with more play since then is kept, the other's purchases paid to it.
// True when the copy replaced this game. current is true for the copy a refused put brings, which is what the cloud holds now
function takeCloud(raw, stamp, current) {
  var o = null;
  try {
    var j = JSON.parse(raw);
    // a copy from a newer build is left in the cloud; this build stops writing so it cannot be overwritten
    if (j && j.v > SAVE_V) {
      blocked = true;
      return false;
    }
    o = validate(j);
  } catch (e) {}
  if (!o) return false;
  // an older game is not played on: only what it was paid for comes in, once
  if (j.v < SAVE_V || noStores(j)) return payOnly(o);
  stamp = stamp || '';
  var c = S.cl;
  // written before this game was erased, or by a claim from before it: it cannot bring the erased game back
  if (o.ts < S.er || (o.hold.at < S.er && o.er < S.er)) return payOnly(o);
  // nothing new: the copy this game agrees with, or one it has agreed with before and moved on from
  if (stamp && (stamp === c.base || (!current && c.old.indexOf(stamp) >= 0))) return false;
  // the copy is this device's own last put, which landed without its answer reaching the game
  if (stamp && c.fly && stamp === c.fly.stamp) {
    agree(stamp, c.fly.sig, c.fly.ap);
    c.fly = null;
    return false;
  }
  // an erase that has not reached the cloud yet is the player's last word: nothing replaces it, and its forced put follows
  if (c.force) return payOnly(o);
  var theirs = cloudSig(o);
  var their = o.ads.ap;
  // a game erased on the other device is the player's last word there, whatever was played here
  var erasedThere = o.er > S.er;
  var follows = cloudSig(S) === c.sig && (their >= c.bap || erasedThere);
  if (!follows && !erasedThere) {
    var mine = S.ads.ap - c.bap;
    var other = their - c.bap;
    // two devices open at once each get the other's copy after a put and have played about as long; a gap that small is
    // latency, not play, so the device that stays is the one with the larger id on both of them, and nobody flips back
    var gap = mine - other;
    var mid = stamp.split(':')[0];
    var me = typeof devId === 'function' ? devId() : '';
    var tie = Math.abs(gap) <= CLOUD_TIE && mid && me && mid !== me ? me > mid : S.ts >= o.ts;
    if (Math.abs(gap) > CLOUD_TIE ? gap > 0 : tie) {
      meet(S, o, false);
      agree(stamp, theirs, their);
      return false;
    }
  }
  meet(o, S, true);
  var joined = cloudSig(o);
  o.cl = { base: stamp, sig: theirs, bap: their, force: 0, old: c.base && c.base !== stamp ? c.old.concat([c.base]).slice(-8) : c.old, seen: c.seen, fly: null };
  S = o;
  clearShoppers();
  offRefresh();
  // the copy was saved when the other device last ran: the time since is time away
  var sec = (clock() - o.ts) / 1000;
  cloudAway = sec > 60 ? away(sec) : null;
  if (joined === theirs) S.cl.sig = cloudSig(S);
  cloudTook = true;
  try {
    localStorage.setItem(KEY, saved());
  } catch (e) {}
  return true;
}

function saved() {
  var c = S.cash;
  if (FREE !== null) S.cash = FREE;
  // the store on screen is saved at the top, like the single store of the saves before the chain
  var cs = S.cs.map(function (r, i) { return i === S.cur ? { t: r.t, m: r.m, c: r.c, lk: r.lk, ac: r.ac, tr: r.tr, sk: Math.round(stockLoads * 100) / 100 } : r; });
  var ru = rush ? { kind: rush.kind, left: rush.left, len: rush.len, got: rush.got, base: rush.base || 0, ir: incRate } : null;
  var out = JSON.stringify(Object.assign({}, S, { cs: cs, ru: ru }));
  S.cash = c;
  return out;
}

function reset() {
  var iap = S.iap;
  var ads = S.ads;
  var cl = S.cl;
  S = fresh();
  S.iap = iap;
  S.ads = ads;
  S.ads.on = S.ads.pt = 0;
  // stamps from before the erase stay known, so a late read of the erased game's copy is not taken back
  S.cl.old = cl.old.concat(cl.base ? [cl.base] : []).slice(-8);
  S.cl.seen = cl.seen;
  S.er = S.ts = Math.round(clock());
  S.cl.force = 1;
  clearShoppers();
  offRefresh();
  try {
    localStorage.removeItem(KEY);
    localStorage.setItem(FROM_KEY, '1');
  } catch (e) {}
}

function testIncome(hours) {
  earnChain(chainRate() * 3600 * hours);
}

// every department and place of the store on screen at its last level
function fillStore() {
  BIZ.forEach(function (z) { if (built(z.id)) S.b[z.id] = atLevel(z.id, ITEMS[z.id].of.length); });
  PLACES.forEach(function (p) {
    if (!kind().pd[p.id]) return;
    S.pi[p.id] = atPlace(p.id, p.of.length);
    S.pl[p.id] = p.of.length;
  });
}
