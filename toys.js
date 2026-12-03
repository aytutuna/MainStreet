// The Main Street Toy Barn as data: a big colour-blocked box with the toy departments in two bands across the hall, the cars, trains and
// marble runs along the back wall, a gift and party wing on the east side with a party room behind it, a stockroom with two docks, and a
// fenced play yard with a ride-on track beside the lot. Pieces are laid out in runs with the helpers of hardware.js; what the shop kits do
// not have (a train table, a marble tower, a dollhouse) is built from boxes and the toy kits' models.
import { PLAN, PW, KIT } from './plan.js';
import { HK, HARDWARE, WING_HW } from './hardware.js';

var up = KIT.up;
var pw = KIT.pw;
var hi = KIT.hi;
var det = KIT.det;
var on = KIT.on;
var lights = KIT.lights;
var pack = KIT.pack;
var cat = KIT.cat;
var SIGN = KIT.SIGN;
var HELP = KIT.HELP;
var upl = function (name, list) { return up.apply(null, [name].concat(list)); };
var rug = KIT.rug;
var room = KIT.room;
var rbox = KIT.rbox;
var SZ = HK.SZ;
var strip = function (f, l, x, list, d) { return HK.strip(f, l, x, list, Object.assign({ gap: 0.04 }, d)); };
var staff = HK.staff;
var put = HK.put;
var floorSet = HK.floorSet;
var compose = HK.compose;
var nm = HK.nm;
var TURN = HK.TURN;

// sizes in metres of the models this store uses that the hardware store does not
/*SZ*/
Object.assign(SZ, {
  Basket_Hand_Full_01: [0.478, 0.3, 0.23],
  BulkBins_Gravity_10: [1, 0.42, 1.8],
  CardboardBale_01: [1.5, 0.768, 1.006],
  CartCorral_Outdoor_30: [3.06, 1.26, 1.11],
  DeliveryBoxes_Dolly_01: [0.9, 0.639, 0.95],
  DiningBench_01: [1.4, 0.38, 0.46],
  DiningChair_Padded_01: [0.45, 0.5, 0.92],
  DiningTable_Rect_01: [1.6, 0.9, 0.752],
  DumpBin_Wire_01_Stocked: [0.8, 0.6, 0.96],
  FoodTub_Stack_01: [0.236, 0.24, 0.615],
  GlassCase_Locked_10: [1, 0.456, 1.8],
  Gondola_Island_10_Stocked: [1, 1, 1.8],
  Gondola_Island_Low_10_Stocked: [1, 1, 1.4],
  Gondola_Island_Peg_10_Stocked: [1, 1, 1.8],
  KitCab_Base_Door_10: [1, 0.6, 0.88],
  KitTop_10: [1, 0.64, 0.08],
  PalletJack_01: [0.54, 1.57, 1.2],
  PalletLoad_Cases_01: [1.207, 1.007, 1.5],
  PalletLoad_Water_01: [1.207, 1.007, 1.2],
  Pallet_01: [1.25, 1, 0.122],
  Planter_Tall_01: [0.49, 0.48, 1.138],
  ProduceBin_Round_01: [0.944, 0.93, 0.8],
  ProduceStand_Tiered_10_Stocked: [1, 0.8, 1.2],
  Register_Classic_01: [0.42, 0.487, 0.37],
  RollCage_Loaded_01: [0.915, 0.75, 1.7],
  SM_Crate_Plastic_01: [0.332, 0.33, 0.33],
  SM_Dumpster_01: [1.82, 1.169, 1.613],
  SM_FireExtinguisher_01: [0.156, 0.13, 0.478],
  SM_FloorMat_01: [0.9, 0.6, 0.036],
  SM_Gondola_Wall_10_Stocked: [1, 0.55, 1.8],
  SM_Gondola_Wall_Peg_10_Stocked: [1, 0.55, 1.8],
  SM_Gondola_Wall_Tall_10_Stocked: [1, 0.55, 2.2],
  SM_Shelving_Wire_Loaded_12: [1.22, 0.47, 1.8],
  SM_ToolCart_01: [0.78, 0.5, 0.942],
  SM_Tote_Lidded_01: [0.614, 0.422, 0.352],
  SM_TrashCan_Steel_01: [0.503, 0.476, 0.707],
  SM_Wheelbarrow_01: [0.69, 1.481, 0.656],
  SM_WorkTable_15: [1.5, 0.75, 0.92],
  ServiceDesk_20: [2, 0.8, 1.359],
  ShopClock_01: [0.32, 0.066, 0.32],
  ShopStool_Rolling_01: [0.433, 0.431, 0.42],
  ShoppingCart_Nested_3_01: [0.59, 1.601, 1],
  SpinnerRack_01_Stocked: [0.5, 0.5, 1.7],
  Table_Cafe_Round_01: [0.8, 0.8, 0.75],
  Table_Promo_Tiered_01: [1.2, 0.8, 0.95],
  Table_Promo_Tiered_01_Stocked: [1.2, 0.8, 1.1],
  WasteBin_01: [0.248, 0.325, 0.34],
  Workbench_Wood_01: [1.8, 0.644, 0.9]
});
/*END*/
var AREAS = {};

// The hall is 24 wide and 14.5 deep. The back band holds the cars, trains and marble runs side by side with the stock doors between them,
// each with a run along the back wall and two rows of islands in front of it; the front band holds plush, bricks, figures and games in two
// back to back runs. The gift and party department is in the wing. Every run faces the front, so shoppers walk the aisles between the rows
var L0 = -13.44;
var L1 = -12.05;
var L2 = -10.6;
var L3 = -6.9;
var L4 = -6.85;
function S(line, from, list, d) {
  return strip('s', line, from, list, d);
}
function N(line, from, list, d) {
  return strip('n', line, from, list, d);
}
function area(r, ups) {
  var cx = (r[0] + r[1]) / 2;
  return { cx: cx, cz: (r[2] + r[3]) / 2, vacant: r, sign: [cx, r[3] - 0.5, 1.9], floor: [], ups: ups };
}
// the goods of a model on a piece: [model, along, out, scale, height]
function g(model, along, out, k, y) {
  return ['pw/' + model, along || 0, out || 0, k, y];
}
// something of another kit stood on a piece of a strip: [ref, along, out, scale, height]
function k(ref, along, out, k, y) {
  return [ref, along || 0, out || 0, k, y];
}
// a cube pet on a piece, as a plush toy
function an(name, kk) {
  return k('pets/animal-' + name + '*' + kk);
}
// a toy box on a piece, tinted: a board game, a puzzle, a building set
function bx(c, kk) {
  return k('furn/cardboardBoxClosed%=' + c + '*' + (kk || 0.5));
}
// a brick on a piece, tinted
function bk(name, c, kk) {
  return k('brick/none-hq-' + name + '%=' + c + '*' + (kk || 1));
}
// a piece run: extra entries added to each piece of a strip from where it stands
function deco(list, f) {
  list.forEach(function (u, i) {
    f(u.at, i, u).forEach(function (e) { u.piece.push(e); });
  });
  return list;
}

var EXT = 'SM_FireExtinguisher_01';
var GWT = 'SM_Gondola_Wall_Tall_10_Stocked';
var GW = 'SM_Gondola_Wall_10_Stocked';
var GWP = 'SM_Gondola_Wall_Peg_10_Stocked';
var GI = 'Gondola_Island_10_Stocked';
var GIL = 'Gondola_Island_Low_10_Stocked';
var GIP = 'Gondola_Island_Peg_10_Stocked';
var SPIN = 'SpinnerRack_01_Stocked';
var PROMO = 'Table_Promo_Tiered_01_Stocked';
var DUMP = 'DumpBin_Wire_01_Stocked';
var BULK = 'BulkBins_Gravity_10';
var PAL = 'Pallet_01';
var GLASS = 'GlassCase_Locked_10';
var PBIN = 'ProduceBin_Round_01';
var TIER = 'ProduceStand_Tiered_10_Stocked';
var WORK = 'SM_WorkTable_15';

// what a department ends with besides its rows: the sign, lights, a floor feature and the golden piece; then mats, a stool, a bin and
// a small thing; then the clerk and the second clerk. The rows stop short of the block's east end, where a column of small pieces
// stands (the sign's boxes, the golden piece, the cart); the stool and the bin go on the aisle edge at the west end
function tail(r, band, s) {
  var back = band === 'back';
  var xr = r[1] - 0.32;
  var za = back ? -13.2 : -7.05;
  var zg = back ? -11.9 : -6.6;
  var zc = back ? -10.3 : -6.1;
  var zs = back ? -9.5 : -4.2;
  var zl = back ? -11.3 : -5.7;
  var mid = (r[0] + r[1]) / 2;
  return [
    [SIGN, put(s.a[0], s.a[1], xr, za, 's', { spots: 0, n: s.a[2] }), lights([[r[0] + 1.3, zl], [r[1] - 1.3, zl]]), gold(s.gold[0], s.gold[1], xr, zg, s.gold[2]),
      floorSet(s.cart[0], [pw('SM_ToolCart_01', xr, zc, 's', { spots: 0 }), on(s.cart[1], xr, zc, 0.4, 1, 0)])],
    back ? [up(nm('Shop mat'), rug(mid - 0.45, mid + 0.45, -9.65, -9.35, 0x4a4f57)), put('Fire extinguisher', EXT, xr - 0.25, -13.38, 's', { spots: 0, y: 0.7 }),
      put('Wall clock', 'ShopClock_01', mid, -13.4, 's', { spots: 0, y: 1.05 }), put(s.fx[0], s.fx[1], xr, -9.8, 's', { spots: 0 })]
      : [up(nm('Shop mat'), rug(mid - 0.45, mid + 0.45, -5.1, -4.8, 0x4a4f57)), put('Rolling stool', 'ShopStool_Rolling_01', r[0] + 0.3, zs, 's', { spots: 0 }),
        put('Steel bin', 'SM_TrashCan_Steel_01', r[0] + 0.8, zs, 's', { spots: 0 }), put(s.fx[0], s.fx[1], r[0] + 1.3, zs, 's', { spots: 0 })],
    [staff(s.clerk, xr, back ? -11.1 : -5.55, 'k'), HELP]
  ];
}
// the golden show piece on a low plinth: a model, or a stack of bricks
function gold(name, ref, x, z, kk) {
  var base = hi(x - 0.25, x + 0.25, z - 0.2, z + 0.2, 0, 0.1, 0xf1e6cf);
  if (ref === 'brick') {
    var c = 0xf2c230;
    return up(nm(name), { sign: 'gold' }, base, det(x - 0.16, x + 0.16, z - 0.08, z + 0.08, 0.1, 0.19, c), det(x - 0.16, x + 0.0, z - 0.08, z + 0.08, 0.19, 0.28, c),
      det(x - 0.1, x + 0.1, z - 0.06, z + 0.06, 0.28, 0.35, c));
  }
  return up(nm(name), { sign: 'gold' }, base, { m: ref + '%=gold', x: x, z: z, r: 0, k: kk || 1, y: 0.1, flat: 1 });
}

var TC = ['e63946', 'f4a261', '2a9d8f', '457b9d', '8338ec', 'ffbe0b', '06d6a0', 'ff6b9d'];
function tc(i) {
  return TC[i % TC.length];
}
// toy boxes on the pieces of a run, tinted by their place in it
function boxes(n, kk) {
  return function (i) {
    var out = [];
    for (var j = 0; j < n; j++) out.push(bx(tc(i + j * 3), kk));
    return out;
  };
}

// ---- Plush and soft toys: the cube pets on tall walls, tables and bins at the front of the hall
var RPL = [-11.7, -6.5, -7.4, -3.9];
var PA = [['giraffe', 'cow'], ['elephant', 'koala'], ['lion', 'tiger'], ['panda', 'bunny'], ['monkey', 'fox'], ['penguin', 'polar'], ['bunny', 'cat']];
var plush0 = N(L3, RPL[0] + 0.02, ['Giraffe plush wall', 'Elephant plush wall', 'Lion plush wall', 'Panda plush wall', 'Monkey plush wall', 'Penguin plush wall', 'Bunny plush wall']
  .map(function (n, i) { return [n, GWT, { on: [an(PA[i][0], 2.3), an(PA[i][1], 2.1)] }]; }));
var plush1 = S(L4, RPL[0] + 0.02, [['Plush dump bin', DUMP, { on: [an('dog', 1.6), an('pig', 1.6)] }], ['Teddy table', PROMO, { gap: 0.1, on: [an('koala', 1.5), an('bunny', 1.5)] }],
  ['Jumbo plush pallet', PAL, { gap: 0.1, free: true, on: [k('pets/animal-elephant*4', 0, 0, 1, 0.061)] }], ['Plush peg island', GIP, { gap: 0.1, on: [an('chick', 1.8)] }],
  ['Round plush bin', PBIN, { gap: 0.1, on: [an('hog', 1.6), an('cat', 1.6)] }]]);
var plush2 = N(L3, RPL[0] + 3.85, ['Pillow pal spinner', 'Plush keyring spinner'].map(function (n, i) { return [n, SPIN, { on: [an(['bee', 'chick'][i], 1.4)] }]; }))
  .concat(S(L4, RPL[0] + 3.1, ['Plush puppet spinner', 'Blanket spinner', 'Plush clip spinner', 'Plush backpack spinner', 'Sleep mask spinner'].map(function (n, i) { return [n, SPIN, { on: [an(['fox', 'deer', 'crab', 'beaver', 'caterpillar'][i], 1.4)] }]; })));
var plt = tail(RPL, 'front', { a: ['Prize boxes', 'SM_Tote_Lidded_01', 2], gold: ['Golden giraffe', 'pets/animal-giraffe', 3], cart: ['Plush cart', 'pets/animal-bunny*1.8'], fx: ['Plush bin', PBIN], clerk: 'Plush clerk' });
AREAS.plush = area(RPL, compose([plush0, plush1, plush2, plt[0], plt[1], plt[2]]));

// ---- Building bricks: tall walls of boxed sets with a build on top, the build table, bulk bins and the spinners of small parts
var RBR = [-5.6, -0.4, -7.4, -3.9];
var BR = ['brick-2x4', 'brick-2x2', 'brick-1x4', 'brick-slope-2x2', 'brick-2x6', 'brick-1x2', 'brick-slope-3x2'];
var bricks0 = N(L3, RBR[0] + 0.02, ['Space brick wall', 'City brick wall', 'Castle brick wall', 'Racing brick wall', 'Dino brick wall', 'Pirate brick wall', 'Brick baseplate wall']
  .map(function (n, i) { return [n, GWP, { on: [bk(BR[i], tc(i), 0.9), bk(BR[(i + 3) % 7], tc(i + 4), 0.9)] }]; }));
var bricks1 = S(L4, RBR[0] + 0.02, [['Brick build table', PROMO, { on: [bk('brick-2x4', 'e63946', 0.8), bk('brick-2x2', 'ffbe0b', 0.8), bk('brick-2x2', '457b9d', 0.8)] }],
  ['Bulk brick bins', BULK, { gap: 0.05 }], ['Brick tower pallet', PAL, { gap: 0.1, free: true, on: [bk('brick-2x6', '2a9d8f', 1.1), bk('brick-2x4', 'f4a261', 1.1)].map(function (e, i) { e[3] = 1; e[4] = 0.061 + i * 0.1; return e; }) }],
  ['Brick plate rack', GIP, { gap: 0.1, on: [bk('plate-4x4', '06d6a0', 0.9)] }], ['Brick tub stand', DUMP, { gap: 0.1, on: [bk('brick-1x8', 'ff6b9d', 0.7)] }]]);
var bricks2 = N(L3, RBR[0] + 3.85, ['Minifigure spinner', 'Brick light spinner'].map(function (n, i) { return [n, SPIN, { on: [bk('brick-1x1', tc(i + 2), 1.2)] }]; }))
  .concat(S(L4, RBR[0] + 3.1, ['Brick tool spinner', 'Sticker spinner', 'Brick keyring spinner', 'Brick magnet spinner', 'Window and door spinner'].map(function (n, i) { return [n, SPIN, { on: [bk('brick-1x2', tc(i + 5), 1.2)] }]; })));
var brt = tail(RBR, 'front', { a: ['Brick crates', 'SM_Crate_Plastic_01', 3], gold: ['Golden brick', 'brick'], cart: ['Brick cart', 'brick/none-hq-brick-2x4%=e63946*1.4'], fx: ['Brick tub', 'FoodTub_Stack_01'], clerk: 'Brick clerk' });
AREAS.bricks = area(RBR, compose([bricks0, bricks1, bricks2, brt[0], brt[1], brt[2]]));

// ---- Figures and dolls: walls of action figures and dolls, a dollhouse, a collector's case and the spinners of clothes and cards
var RFI = [0.4, 5.6, -7.4, -3.9];
var DOLL = ['chars/character-male-a', 'chars/character-female-b', 'chars/character-male-c', 'chars/character-female-d', 'chars/character-male-e', 'chars/character-female-f', 'chars/character-male-b'];
function doll(i, kk) {
  return k(DOLL[i % 7] + '*' + (kk || 0.45));
}
function dollhouse(a) {
  var x = a.x;
  var z = a.z;
  return [hi(x - 0.22, x + 0.22, z - 0.16, z + 0.16, 0.061, 0.34, 0xf2d7c9), det(x - 0.25, x + 0.25, z - 0.19, z + 0.19, 0.34, 0.38, 0xc0392b), det(x - 0.15, x + 0.15, z - 0.12, z + 0.12, 0.38, 0.44, 0xa83228),
    det(x - 0.17, x - 0.07, z + 0.16, z + 0.17, 0.2, 0.3, 0x8ecae6), det(x + 0.07, x + 0.17, z + 0.16, z + 0.17, 0.2, 0.3, 0x8ecae6), det(x - 0.04, x + 0.04, z + 0.16, z + 0.17, 0.061, 0.22, 0x7a4f2a)];
}
var fig0 = N(L3, RFI[0] + 0.02, ['Hero figure wall', 'Robot figure wall', 'Dinosaur figure wall', 'Fashion doll wall', 'Baby doll wall', 'Princess doll wall', 'Monster figure wall']
  .map(function (n, i) { return [n, GWP, { on: [doll(i), doll(i + 3)] }]; }));
var fig1 = deco(S(L4, RFI[0] + 0.02, [['Dollhouse', PAL, { free: true }], ['Collector case', GLASS, { gap: 0.05, on: [doll(2, 0.35), doll(4, 0.35)] }], ['Action figure pallet', PAL, { gap: 0.05, free: true, on: [doll(1, 0.5), doll(5, 0.5)] }],
  ['Doll accessory pegs', GIP, { gap: 0.05, on: [doll(3, 0.4)] }], ['Figure play table', PROMO, { gap: 0.05, on: [doll(0, 0.4), doll(6, 0.4)] }]]),
function (a, i) { return i === 0 ? dollhouse(a) : []; });
var fig2 = N(L3, RFI[0] + 3.85, ['Doll clothes spinner', 'Figure accessory spinner'].map(function (n, i) { return [n, SPIN, { on: [doll(i + 1, 0.3)] }]; }))
  .concat(S(L4, RFI[0] + 3.1, ['Trading card spinner', 'Doll shoe spinner', 'Hair bow spinner', 'Cape and mask spinner', 'Sticker book spinner'].map(function (n, i) { return [n, SPIN, { on: [doll(i + 2, 0.3)] }]; })));
var fit = tail(RFI, 'front', { a: ['Doll boxes', 'SM_Tote_Lidded_01', 2], gold: ['Golden doll', 'chars/character-female-c', 0.9], cart: ['Doll cart', 'chars/character-male-b*0.5'], fx: ['Doll basket', 'Basket_Hand_Full_01'], clerk: 'Doll clerk' });
AREAS.figures = area(RFI, compose([fig0, fig1, fig2, fit[0], fit[1], fit[2]]));

// ---- Games and prizes: walls of board games and puzzles, the arcade row, and the spinners of cards, dice and balls
var RGA = [6.5, 11.7, -7.4, -3.9];
var games0 = N(L3, RGA[0] + 0.02, ['Board game wall', 'Card game wall', 'Family game wall', 'Puzzle wall', 'Jigsaw wall', 'Brain teaser wall', 'Dice game wall']
  .map(function (n, i) { return [n, GWT, { on: [bx(tc(i), 0.55), bx(tc(i + 3), 0.55)] }]; }));
var ARC = [['Pinball machine', 'arcade/pinball', 0.5], ['Arcade cabinet', 'arcade/arcade-machine', 0.4], ['Basketball arcade game', 'arcade/basketball-game', 0.65], ['Ticket machine', 'arcade/ticket-machine', 0.4], ['Claw machine', 'arcade/claw-machine', 0.65]];
var gx = RGA[0] + 0.05;
var games1 = ARC.map(function (a) {
  var x = gx + a[2] / 2;
  gx += a[2] + 0.05;
  return up(nm(a[0]), [a[1], x, L4 + 0.3, 's', null, null, 1, null]);
});
var games2 = N(L3, RGA[0] + 3.85, ['Prize ticket spinner', 'Dice spinner'].map(function (n, i) { return [n, SPIN, { on: [bx(tc(i + 2), 0.3)] }]; }))
  .concat(S(L4, RGA[0] + 3.1, ['Playing card spinner', 'Puzzle cube spinner', 'Game token spinner', 'Yo-yo spinner', 'Bouncy ball spinner'].map(function (n, i) { return [n, SPIN, { on: [bx(tc(i + 5), 0.3)] }]; })));
var gat = tail(RGA, 'front', { a: ['Prize crates', 'SM_Crate_Plastic_01', 3], gold: ['Golden arcade cabinet', 'arcade/arcade-machine', 1.2], cart: ['Prize cart', 'arcade/prizes*0.5'], fx: ['Prize basket', 'Basket_Hand_Full_01'], clerk: 'Prize clerk' });
AREAS.games = area(RGA, compose([games0, games1, games2, gat[0], gat[1], gat[2]]));

// ---- Toy cars and racers: walls of cars and trucks, the test track table, the ramps and garages, then the gondolas of sets
var RCA = [-11.6, -4.8, -13.44, -9.3];
var CV = ['vehicle-suv', 'vehicle-racer', 'vehicle-truck', 'vehicle-speedster', 'vehicle-monster-truck', 'vehicle-vintage-racer', 'vehicle-drag-racer', 'vehicle-racer-low'];
function car(i, kk) {
  return k('toy/' + CV[i % CV.length] + '*' + (kk || 0.45));
}
var cars0 = S(L0, RCA[0] + 0.02, ['Die-cast car wall', 'Racer car wall', 'Monster truck wall', 'Truck wall', 'Vintage racer wall', 'Drag racer wall', 'Remote control car wall']
  .map(function (n, i) { return [n, GWP, { n: i % 2 ? 1 : 2, gap: 0.02, on: [car(i, 0.5), car(i + 3, 0.5)] }]; }));
// the test track: a table with three lanes and a gate at the start, the cars on their marks
function testTrack(a) {
  var x = a.x;
  var z = a.z;
  var out = [hi(x - a.w / 2, x + a.w / 2, z - a.d / 2, z + a.d / 2, 0.3, 0.36, 0x5b6a8a)];
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (c) { out.push(hi(x + c[0] * (a.w / 2 - 0.06) - 0.03, x + c[0] * (a.w / 2 - 0.06) + 0.03, z + c[1] * (a.d / 2 - 0.06) - 0.03, z + c[1] * (a.d / 2 - 0.06) + 0.03, 0, 0.3, 0x3a3f4d)); });
  for (var l = 0; l < 3; l++) {
    var lz = z - a.d / 3 + l * a.d / 3;
    out.push(det(x - a.w / 2 + 0.05, x + a.w / 2 - 0.05, lz - 0.09, lz + 0.09, 0.36, 0.375, 0xdcdfe6));
    out.push(det(x - a.w / 2 + 0.05, x - a.w / 2 + 0.1, lz - 0.1, lz + 0.1, 0.375, 0.39, 0xf2c230));
  }
  return out;
}
var cars1 = deco(S(L1, RCA[0] + 0.02, [['Test track table', 'Workbench_Wood_01', { n: 2, free: true }], ['Race car pallet', PAL, { gap: 0.15, n: 2, free: true, on: [car(6, 0.55), car(7, 0.55)].map(function (e) { e[4] = 0.061; return e; }) }],
  ['Toy garage case', GLASS, { gap: 0.15, on: [car(0, 0.4), car(2, 0.4)] }], ['Car ramp stand', TIER, { gap: 0.15, on: [car(1, 0.4)] }], ['Truck display', PROMO, { gap: 0.15, on: [car(4, 0.45), car(3, 0.45)] }]]),
function (a, i) { return i === 0 ? testTrack(a) : []; });
cars1[0].mv = 'test';
var cars2 = S(L2, RCA[0] + 0.02, [['Toy car gondola', GIL, { on: [car(0, 0.4)] }], ['Carry case gondola', GI], ['Track piece gondola', GIL, { on: [car(5, 0.4)] }], ['Remote control gondola', GI],
  ['Racing set pegs', GIP], ['Garage playset gondola', GI], ['Car spinner', SPIN, { on: [car(3, 0.3)] }]]);
var cat_ = tail(RCA, 'back', { a: ['Car boxes', 'SM_Tote_Lidded_01', 2], gold: ['Golden racer', 'toy/vehicle-racer', 1.2], cart: ['Car cart', 'toy/vehicle-suv*0.5'], fx: ['Car bin', 'SM_Crate_Plastic_01'], clerk: 'Car clerk' });
AREAS.cars = area(RCA, compose([cars0, cars1, cars2, cat_[0], cat_[1], cat_[2]]));

// ---- Model trains: walls of train sets, the running train table, then the gondolas of track, engines and scenery. The table is built a
// piece at a time: the felt and the oval of track, the engine, the carriages, the station and the trees
var RTR = [-3.0, 3.0, -13.44, -9.3];
var TT = { x: 0, z: L1 + 0.62, w: 3.8, d: 1.1, y: 0.4 };
var trains0 = S(L0, RTR[0] + 0.02, ['Starter train set wall', 'Steam train wall', 'Freight train wall', 'Express train wall', 'Wooden train wall', 'Tram set wall', 'Rail accessory wall']
  .map(function (n, i) { return [n, GWP, { n: i % 3 ? 1 : 2, gap: 0.02, on: [k(['train/train-locomotive-a', 'train/train-diesel-a', 'train/train-carriage-box', 'train/train-electric-bullet-a', 'holiday/train-locomotive', 'train/train-tram-classic', 'train/train-carriage-tank'][i] + '*' + (i === 4 ? 0.7 : 0.17))] }]; }));
function track(out, x0, x1, z0, z1, y) {
  // two rails and sleepers round a rounded loop with straight sides
  var r = (z1 - z0) / 2;
  var cx = (x0 + x1) / 2;
  var cz = (z0 + z1) / 2;
  out.push(det(x0 + r, x1 - r, z0 - 0.02, z0 + 0.02, y, y + 0.02, 0xb9bec9), det(x0 + r, x1 - r, z1 - 0.02, z1 + 0.02, y, y + 0.02, 0xb9bec9));
  for (var sx = x0 + r; sx < x1 - r; sx += 0.1) out.push(det(sx - 0.015, sx + 0.015, z0 - 0.045, z0 + 0.045, y - 0.005, y + 0.01, 0x6b4a2a), det(sx - 0.015, sx + 0.015, z1 - 0.045, z1 + 0.045, y - 0.005, y + 0.01, 0x6b4a2a));
  [[x0 + r, cz, -1], [x1 - r, cz, 1]].forEach(function (c) {
    for (var a = -90; a <= 90; a += 20) {
      var rad = a * Math.PI / 180;
      var px = c[0] + c[2] * Math.cos(rad) * r;
      var pz = c[1] + Math.sin(rad) * r;
      out.push(det(px - 0.025, px + 0.025, pz - 0.025, pz + 0.025, y, y + 0.02, 0xb9bec9));
    }
  });
  return out;
}
// names a piece for the code that moves things on it (the train, the racers), whatever its pieces are drawn as
function mark(u, what) {
  u.mv = what;
  return u;
}
var trains1 = [
  upl(nm('Train table with track'), [hi(TT.x - TT.w / 2, TT.x + TT.w / 2, TT.z - TT.d / 2, TT.z + TT.d / 2, TT.y - 0.06, TT.y, 0x3f8f4a)].concat(
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(function (c) { return hi(TT.x + c[0] * (TT.w / 2 - 0.08) - 0.04, TT.x + c[0] * (TT.w / 2 - 0.08) + 0.04, TT.z + c[1] * (TT.d / 2 - 0.08) - 0.04, TT.z + c[1] * (TT.d / 2 - 0.08) + 0.04, 0, TT.y - 0.06, 0x6b4a2a); }),
    track([], TT.x - TT.w / 2 + 0.15, TT.x + TT.w / 2 - 0.15, TT.z - 0.38, TT.z + 0.38, TT.y))),
  mark(up(nm('Steam engine'), det(TT.x - 1.0, TT.x - 0.82, TT.z - 0.12, TT.z + 0.06, TT.y, TT.y + 0.07, 0x2a2a30), det(TT.x - 0.97, TT.x - 0.85, TT.z - 0.09, TT.z + 0.03, TT.y + 0.07, TT.y + 0.1, 0x2a2a30)), 'engine'),
  mark(up(nm('Freight cars'), det(TT.x - 0.6, TT.x - 0.3, TT.z - 0.1, TT.z + 0.04, TT.y, TT.y + 0.06, 0xb0703c), det(TT.x - 0.28, TT.x - 0.1, TT.z - 0.1, TT.z + 0.04, TT.y, TT.y + 0.06, 0x3a7a9a)), 'freight'),
  up(nm('Station and tunnel'), hi(TT.x + 0.5, TT.x + 1.0, TT.z - 0.12, TT.z + 0.08, TT.y, TT.y + 0.16, 0xe8dcc8), det(TT.x + 0.46, TT.x + 1.04, TT.z - 0.14, TT.z + 0.1, TT.y + 0.16, TT.y + 0.2, 0xc0392b),
    hi(TT.x - 1.0, TT.x - 0.6, TT.z + 0.17, TT.z + 0.22, TT.y, TT.y + 0.4, 0x8a8f99), hi(TT.x - 1.0, TT.x - 0.6, TT.z + 0.54, TT.z + 0.59, TT.y, TT.y + 0.4, 0x8a8f99), hi(TT.x - 1.0, TT.x - 0.6, TT.z + 0.17, TT.z + 0.59, TT.y + 0.4, TT.y + 0.47, 0x6f747d)),
  up(nm('Trees and hills'), on('nature/tree_small*0.3', TT.x + 0.12, TT.z - 0.02, TT.y, 1, 0), on('nature/tree_small*0.26', TT.x + 0.32, TT.z + 0.05, TT.y, 1, 1), on('nature/tree_small*0.28', TT.x + 1.15, TT.z - 0.03, TT.y, 1, 2))
];
var trains2 = S(L2, RTR[0] + 0.02, [['Train set gondola', GI], ['Track pack gondola', GIL], ['Locomotive gondola', GI, { on: [k('train/train-diesel-a*0.15')] }], ['Rail accessory pegs', GIP], ['Model scenery gondola', GIL],
  ['Wooden train spinner', SPIN, { on: [k('holiday/train-locomotive*0.5')] }], ['Train whistle spinner', SPIN]]);
var trt = tail(RTR, 'back', { a: ['Train boxes', 'SM_Tote_Lidded_01', 2], gold: ['Golden locomotive', 'train/train-locomotive-a', 0.3], cart: ['Train cart', 'train/train-carriage-box*0.2'], fx: ['Rail crate', 'SM_Crate_Plastic_01'], clerk: 'Train clerk' });
AREAS.trains = area(RTR, compose([trains0, trains1, trains2, trt[0], trt[1], trt[2]]));

// ---- Marble runs: walls of kits, the tower that grows a level at a time, a race table and a spiral, then the gondolas of runs
var RMA = [4.8, 11.6, -13.44, -9.3];
var MV = ['marble/straight', 'marble/bend', 'marble/curve', 'marble/funnel', 'marble/slant-a', 'marble/split', 'marble/tunnel'];
function mb(i, kk, c) {
  return k(MV[i % MV.length] + '%=' + (c || tc(i)) + '*' + (kk || 0.3));
}
var marble0 = S(L0, RMA[0] + 0.02, ['Marble run kit wall', 'Mega marble wall', 'Glow marble wall', 'Race marble wall', 'Spiral run wall', 'Funnel run wall', 'Marble add-on wall']
  .map(function (n, i) { return [n, GWP, { n: i % 2 ? 1 : 2, gap: 0.02, on: [mb(i, 0.28), mb(i + 3, 0.28)] }]; }));
// the tower: a stack of supports with a tile at every level, each piece adding levels
var MT = { x: 6.9, z: L1 + 0.5 };
function level(i) {
  var y = 0.1 + i * 0.15;
  var out = [on('marble/support-single-middle*0.3', MT.x, MT.z, y - 0.15, 1, 0), on(MV[i % 2 ? 4 : 0] + '%=' + tc(i + 1) + '*0.3', MT.x + (i % 2 ? 0.1 : -0.1), MT.z, y, 1, i % 2 ? 0 : Math.PI)];
  return out;
}
var marble1 = [
  upl(nm('Marble tower base'), [pw('Pallet_01', MT.x, MT.z, 's', { spots: 1 }), on('marble/support-single-bottom*0.3', MT.x, MT.z, 0.061, 1, 0), on('marble/end-hole-square%=e63946*0.3', MT.x, MT.z, 0.2, 1, 0)].concat(level(1))),
  upl(nm('Tower middle'), level(2).concat(level(3), level(4))),
  upl(nm('Tower top'), level(5).concat(level(6), [on('marble/support-single-top*0.3', MT.x, MT.z, 1.06, 1, 0), on('marble/funnel%=ffbe0b*0.3', MT.x, MT.z, 1.24, 1, 0), on('marble/marble-high*0.3', MT.x, MT.z, 1.4, 1, 0)])),
  upl(nm('Marble race table'), [pw('Workbench_Wood_01', 9.6, L1 + 0.4, 's', { spots: 1 }), on('marble/straight%=2a9d8f*0.35', 9.35, L1 + 0.4, 0.45, 1, 0), on('marble/curve%=457b9d*0.3', 9.9, L1 + 0.4, 0.45, 1, 0),
    on('marble/slant-a%=ffbe0b*0.3', 10.3, L1 + 0.4, 0.45, 1, 0), on('marble/marble-low*0.3', 9.3, L1 + 0.4, 0.62, 1, 0)]),
  upl(nm('Giant spiral run'), [pw('Pallet_01', 5.6, L1 + 0.45, 's', { spots: 1 }), on('marble/helix-left%=8338ec*0.18', 5.6, L1 + 0.45, 0.061, 1, 0), on('marble/marble-high*0.3', 5.6, L1 + 0.45, 0.6, 1, 0)])
];
var marble2 = S(L2, RMA[0] + 0.02, [['Marble bag gondola', GI], ['Run piece gondola', GIL, { on: [mb(2, 0.28)] }], ['Spiral set pegs', GIP], ['Marble race gondola', GI], ['Funnel set gondola', GIL, { on: [mb(3, 0.28)] }],
  ['Marble spinner', SPIN, { on: [k('marble/marble-high*0.4')] }], ['Track spinner', SPIN]]);
var mat_ = tail(RMA, 'back', { a: ['Marble boxes', 'SM_Tote_Lidded_01', 2], gold: ['Golden marble', 'marble/marble-high', 1.6], cart: ['Marble cart', 'marble/marble-high*0.8'], fx: ['Marble tub', 'FoodTub_Stack_01'], clerk: 'Marble clerk' });
AREAS.marble = area(RMA, compose([marble0, marble1, marble2, mat_[0], mat_[1], mat_[2]]));

// ---- Party and gifts, in the wing on the east side: presents and candy along the east wall, the gift wrap counter and cake table in
// the middle, party goods along the wall to the party room
var RPA = [12.4, 18.0, -6.0, 0.6];
var WGX = 18.34;
var PRES = ['present-a-cube', 'present-a-rectangle', 'present-a-round', 'present-b-cube', 'present-b-round'];
function pres(i, kk) {
  return k('holiday/' + PRES[i % 5] + '%=' + tc(i) + '*' + (kk || 0.45));
}
var party0 = strip('k', WGX - 0.06, -5.7, [['Present wall', GWP, { on: [pres(0), pres(1)] }], ['Gift bag wall', GWP, { on: [pres(2), pres(3)] }], ['Lantern wall', GWP, { on: [k('holiday/lantern*0.9'), k('holiday/lantern*0.9')] }],
  ['Candy cane wall', GWP, { on: [k('holiday/candy-cane-red*0.9'), k('holiday/candy-cane-green*0.9')] }], ['Lollipop wall', GWP, { on: [k('food/lollypop*1.6'), k('food/lollypop*1.6')] }],
  ['Cupcake wall', GWP, { on: [k('food/cake*1.0'), k('food/cake*1.0')] }], ['Party candy wall', GWP, { on: [k('food/candy-bar-wrapper*1.4'), k('food/candy-bar-wrapper*1.4')] }]], { gap: 0.04 });
var party1 = S(-2.4, 12.9, [['Gift wrap counter', 'ServiceDesk_20', { on: [pres(1, 0.4), pres(4, 0.4)] }], ['Gift bag stand', SPIN, { gap: 0.1 }], ['Cake and cupcake table', PROMO, { gap: 0.1, on: [k('food/cake-birthday*1.0'), k('food/cake*0.9')] }],
  ['Present pallet', PAL, { gap: 0.1, free: true, on: [pres(0, 0.5), pres(3, 0.5)].map(function (e, i) { e[1] = i ? 0.15 : -0.12; e[4] = 0.061; return e; }) }], ['Card rack', SPIN, { gap: 0.1 }]]);
var party2 = S(-5.95, 13.45, [['Party plate wall', GW], ['Streamer wall', GWT], ['Candle wall', GWP], ['Party hat wall', GWP], ['Party favor wall', GW], ['Balloon weight wall', GWP], ['Napkin wall', GW]]);
// the pieces that end a department in the wing, each with its own place
function tailAt(t) {
  return [
    [SIGN, put(t.a[0], t.a[1], t.a[3], t.a[4], 's', { spots: 0, n: t.a[2] }), lights(t.lights), gold(t.gold[0], t.gold[1], t.gold[2], t.gold[3], t.gold[4]),
      floorSet(t.cart[0], [pw(t.cart[1], t.cart[3], t.cart[4], 's', { spots: 0 }), on(t.cart[2], t.cart[3], t.cart[4], 0.4, 1, 0)])],
    [put('Shop mat', 'SM_FloorMat_01', t.mat[0], t.mat[1], 's', { spots: 0 }), put('Rolling stool', 'ShopStool_Rolling_01', t.stool[0], t.stool[1], 's', { spots: 0 }),
      put('Steel bin', 'SM_TrashCan_Steel_01', t.bin[0], t.bin[1], 's', { spots: 0 }), put(t.fx[0], t.fx[1], t.fx[2], t.fx[3], 's', { spots: 0 })],
    [staff(t.clerk[0], t.clerk[1], t.clerk[2], t.clerk[3] || 's'), HELP]
  ];
}
var pat = tailAt({ a: ['Gift boxes', 'SM_Tote_Lidded_01', 2, 17.2, -5.1], lights: [[13.9, -1.1], [16.2, -4.1]], gold: ['Golden cake', 'food/cake-birthday', 16.6, -0.3, 0.8],
  cart: ['Gift cart', 'SM_ToolCart_01', 'holiday/present-a-cube*0.45', 13.0, 0.1], mat: [16.0, -1.0], stool: [17.0, -1.3], bin: [13.0, -4.9], fx: ['Gift basket', 'Basket_Hand_Full_01', 13.1, -5.5], clerk: ['Gift clerk', 15.2, -3.4, 'n'] });
AREAS.party = area(RPA, compose([party0, party1, party2, pat[0], pat[1], pat[2]]));

// The party room behind the gift department and the break room at the east end of the stockroom are places built a piece at a time
var seen = [];
function shift(e, dx, dz) {
  if (Array.isArray(e)) {
    if (typeof e[0] !== 'string') e.forEach(function (q) { shift(q, dx, dz); });
    return;
  }
  if (!e || typeof e !== 'object' || seen.indexOf(e) >= 0) return;
  seen.push(e);
  if (typeof e.x === 'number') e.x += dx;
  if (typeof e.z === 'number') e.z += dz;
  if (e.box) e.box = [e.box[0] + dx, e.box[1] + dx, e.box[2] + dz, e.box[3] + dz, e.box[4], e.box[5]];
  ['patch', 'poly'].forEach(function (q) { if (e[q]) e[q] = e[q].map(function (p) { return [p[0] + dx, p[1] + dz]; }); });
  if (e.staff) e.staff = [e.staff[0] + dx, e.staff[1] + dz].concat(e.staff.slice(2));
  if (e.lights) e.lights = e.lights.map(function (q) { return [q[0] + dx, q[1] + dz]; });
  if (e.rect) e.rect = [e.rect[0] + dx, e.rect[1] + dx, e.rect[2] + dz, e.rect[3] + dz];
  if (e.piece) e.piece.forEach(function (q) { shift(q, dx, dz); });
  if (e.ups) e.ups.forEach(function (q) { shift(q, dx, dz); });
}
var PZ = -13.0;
var CH = ['DiningChair_Padded_01'];
var WING = {
  rest: {
    rect: [12.4, 18.0, PZ, -6.6],
    visit: [],
    ups: [
      pack(nm('A long party table'), pw('DiningTable_Rect_01', 15.2, -10.0, 's', { spots: 0, n: 2 }), pw(CH[0], 14.7, -10.36, 's', { spots: 0 }), pw(CH[0], 15.7, -10.36, 's', { spots: 0 }), pw(CH[0], 14.7, -9.64, 'n', { spots: 0 }),
        pw(CH[0], 15.7, -9.64, 'n', { spots: 0 }), pw(CH[0], 14.2, -10.0, 'b', { spots: 0 }), pw(CH[0], 16.2, -10.0, 'k', { spots: 0 })),
      pack(nm('A birthday cake'), on('food/cake-birthday*1.2', 15.2, -10.0, 0.4, 1, 0), on('food/muffin*1.4', 14.5, -10.0, 0.4, 1, 0), on('food/muffin*1.4', 15.9, -10.0, 0.4, 1, 0)),
      pack(nm('A gift table'), pw('Table_Cafe_Round_01', 17.0, -12.2, 's', { spots: 0 }), on('holiday/present-a-cube%=e63946*0.45', 16.85, -12.2, 0.38, 1, 0), on('holiday/present-b-round%=457b9d*0.45', 17.15, -12.2, 0.38, 1, 0)),
      pack(nm('A banner and lights'), KIT.bd('board.t_party', 15.2, -13.2, 2.2, 0.6, 1.0, 0), lights([[14.0, -10.0], [16.4, -10.0]])),
      pack(nm('A party host'), { staff: [15.2, -8.5, 'n'] }),
      pack(nm('A candy stand'), pw('Table_Promo_Tiered_01', 13.2, -12.3, 's', { spots: 0 }), on('food/lollypop*2', 13.0, -12.3, 0.45, 1, 0), on('holiday/candy-cane-red*1.2', 13.4, -12.3, 0.45, 1, 0)),
      pack(nm('A play mat'), rug(12.9, 14.7, -8.2, -6.9, 0xff8fb1), on('furn/cardboardBoxClosed%=2a9d8f*0.5', 13.4, -7.5, 0, 1, 0), on('pets/animal-elephant*2.4', 14.1, -7.5, 0, 1, 0.5)),
      pack(nm('A cubby shelf'), pw('SM_Shelving_Wire_Loaded_12', 17.6, -8.7, 'k', { spots: 0 }), pw('Planter_Tall_01', 12.8, -12.7, 's', { spots: 0 }), pw('Planter_Tall_01', 17.5, -7.0, 's', { spots: 0 }))
    ]
  },
  lounge: KIT.copy(WING_HW.lounge)
};
shift(WING.lounge, 29.8, 11.8);
// the two locker banks stood across the doorway in the wall; they go either side of it
WING.lounge.ups[0].piece.forEach(function (e, i) { if (e.pw) e.z = [-14.6, -15.5][i]; });

var DOORS = [-3.9, 3.9];
var DOCKS = [-8, 8];
var FRONT_Z = 1.0;
var DECOR = { front: [], stock: [], out: [], side: [], wing: [] };
// the customer restrooms: a block outside the west wall near the front, its door in the wall at z -4.8
var WC = KIT.wc(-12.2, -1, -6.5, -3.1, -4.8);
var wingGoods = cat(flatp(N(0.55, 14.2, [['Shop mat', GWT, { s: 0, on: [pres(0, 0.45), pres(2, 0.45)] }], ['Shop mat', GI, { s: 0 }], ['Shop mat', SPIN, { s: 0 }], ['Shop mat', SPIN, { s: 0 }], ['Shop mat', GIP, { s: 0 }], ['Shop mat', GWT, { s: 0, on: [pres(3, 0.45), pres(4, 0.45)] }]], { gap: 0.06, s: 0 })),
  [{ m: 'shop/clothing-rack', x: 13.6, z: -0.9, r: Math.PI, k: 1.1 }, { m: 'shop/clothing-rack', x: 14.4, z: -0.9, r: Math.PI, k: 1.1 }, { m: 'shop/clothing-rack', x: 15.2, z: -0.9, r: Math.PI, k: 1.1 },
    pw('ProduceBin_Round_01', 17.3, -3.2, 's', { spots: 0 }), pw('ProduceBin_Round_01', 17.3, -4.0, 's', { spots: 0 }), on('holiday/present-a-round%=e63946*0.5', 17.3, -3.2, 0.45, 1, 0), on('holiday/present-b-round%=2f6fd0*0.5', 17.3, -4.0, 0.45, 1, 0),
    pw('Gondola_Island_Low_10_Stocked', 15.9, -3.3, 's', { spots: 0 }), pw('Gondola_Island_Low_10_Stocked', 16.5, -3.3, 's', { spots: 0 }),
    rug(13.2, 15.6, -1.4, -0.5, 0xd8b4f0)]);
DECOR.wing = cat(wingGoods, WC.decor, [
  room(12.4, 18.0, -6.3, 0.7, 'toycheck'), room(12.4, 18.0, PZ, -6.5, 'toycheck'), room(12.2, 18.2, -19.6, -13.7, 'cream'),
  // the wall between the gift department and the party room, low so the camera sees in, open at a doorway
  KIT.low(13.2, 18.0, -6.45, -6.25)
], [
  // what stands in the party room and the break room from the first day: a shelf of supplies, crates of party goods, plants, a second table
  pw('SM_Shelving_Wire_Loaded_12', 14.4, -12.75, 's', { spots: 0 }), pw('SM_Crate_Plastic_01', 17.5, -10.8, 's', { spots: 0, n: 2 }), pw('WasteBin_01', 12.8, -9.2, 's', { spots: 0 }),
  rug(14.2, 16.4, -11.6, -11.0, 0xf2c230), pw('Planter_Tall_01', 17.5, -12.7, 's', { spots: 0 }), pw('SM_Crate_Plastic_01', 12.7, -18.9, 's', { spots: 0, n: 3 }), rug(14.0, 16.6, -18.4, -17.0, 0x3b6fa8),
  pw('Table_Cafe_Round_01', 15.8, -7.6, 's', { spots: 0 }), pw('Chair_Metal_Cafe_01', 15.3, -7.6, 'b', { spots: 0 }), pw('Chair_Metal_Cafe_01', 16.3, -7.6, 'k', { spots: 0 }),
  pw('ProduceBin_Round_01', 12.9, -10.9, 's', { spots: 0 }), pw('ProduceBin_Round_01', 12.9, -11.7, 's', { spots: 0 }), on('pets/animal-giraffe*2.6', 12.9, -10.9, 0.45, 1, 0.6), on('pets/animal-panda*2.4', 12.9, -11.7, 0.45, 1, 2.2),
  pw('Gondola_Island_Low_10_Stocked', 14.0, -11.6, 's', { spots: 0 }), pw('Gondola_Island_Low_10_Stocked', 14.6, -11.6, 's', { spots: 0 }), rug(13.4, 17.0, -9.0, -8.6, 0xe84a8a)
]);

// what each Checkouts level adds besides tills, as in plan.js: wagons and prize bins by the door, candy racks, a bench
var FRONT = [
  [2, 'pw/SM_Wheelbarrow_01*0.8', -9.6, FRONT_Z - 0.55, 0], [2, 'pw/SM_Wheelbarrow_01*0.8', -8.8, FRONT_Z - 0.55, 0], [2, 'pw/ShoppingCart_Nested_3_01*1.2', -7.9, FRONT_Z - 0.55, Math.PI / 2],
  [4, 'pw/DumpBin_Wire_01_Stocked', 4.6, FRONT_Z - 0.55, Math.PI], [4, 'pw/DumpBin_Wire_01_Stocked', 5.4, FRONT_Z - 0.55, Math.PI], [4, 'pw/ProduceBin_Round_01', -4.8, FRONT_Z - 0.55, Math.PI],
  [8, 'pw/SpinnerRack_01_Stocked', 9.0, FRONT_Z - 0.5, Math.PI], [8, 'pw/SpinnerRack_01_Stocked', 9.4, FRONT_Z - 0.5, Math.PI], [8, 'pw/SpinnerRack_01_Stocked', 9.8, FRONT_Z - 0.5, Math.PI],
  [8, 'pw/SpinnerRack_01_Stocked', 10.2, FRONT_Z - 0.5, Math.PI], [10, 'pw/DiningBench_01', -6.9, FRONT_Z - 0.55, Math.PI], [10, 'toy/vehicle-racer*0.9', 6.8, FRONT_Z - 0.55, 0], [7, 'pw/ServiceDesk_20', 7.8, FRONT_Z - 0.55, Math.PI], [8, 'shop/gacha-machine', 11.0, FRONT_Z - 0.5, Math.PI]
];
// the centre aisle: four rows of feature tables and dump bins along the front of the hall, kept clear of the checkout bank
var frontRuns = [];
var FR = [PROMO, DUMP, GI, GIP, PROMO, GIL, DUMP, GIP, GI];
[[-3.3, 'n', 6], [-3.25, 's', 6], [-1.5, 'n', 2], [-1.45, 's', 2]].forEach(function (r) {
  var list = FR.map(function (m, i) { return ['Shop mat', m, { on: m === PROMO || m === DUMP ? [an(['bear', 'cat', 'dog', 'koala'][i % 4].replace('bear', 'panda'), 1.5), an('bunny', 1.4)] : [] }]; });
  (r[1] === 'n' ? N : S)(r[0], -9.4, list.slice(0, r[2]), { gap: 0.02, s: 0 }).forEach(function (u) { frontRuns = frontRuns.concat(u.piece); });
});
// a freestanding island under each department of the front band: a run facing the department's own shelves, a run facing the tills, and a
// rug under the two. They stay clear of the aisles at the doors and of the lane along z -3.8
function isl(x0, w, nrow, srow, rugc) {
  var out = [];
  [[N, -5.0, nrow], [S, -4.95, srow]].forEach(function (r) {
    r[0](r[1], x0, r[2].map(function (q) { return ['Shop mat', q[0], Object.assign({ s: 0 }, q[1])]; }), { gap: 0.06, s: 0 }).forEach(function (u) { out = out.concat(u.piece); });
  });
  out.push(rug(x0 - 0.25, x0 + w + 0.25, -5.75, -4.35, rugc));
  return out;
}
var PYR = [['pets/animal-koala*2.4', -0.16, -0.1, 1, 0.061], ['pets/animal-bunny*2.4', 0.16, -0.1, 1, 0.061], ['pets/animal-panda*2.4', 0, 0.12, 1, 0.061], ['pets/animal-cat*2.2', -0.08, 0, 1, 0.3], ['pets/animal-pig*2.2', 0.09, 0, 1, 0.3],
  ['pets/animal-giraffe*2.4', 0, 0, 1, 0.5]];
var TOWER = [['brick/none-hq-brick-2x4%=e63946*1.5', 0, 0, 1, 0.061], ['brick/none-hq-brick-2x4%=ffbe0b*1.5', 0, 0, 1, 0.23], ['brick/none-hq-brick-2x2%=2f6fd0*1.5', 0, 0, 1, 0.39], ['brick/none-hq-brick-2x2%=3fa34d*1.5', 0, 0, 1, 0.55],
  ['brick/none-hq-brick-slope-2x2%=e63946*1.5', 0, 0, 1, 0.71]];
function dl(i, kk) {
  return [DOLL[i % 7] + '*' + (kk || 0.45), 0, 0, 1];
}
var islands = cat(
  isl(-9.9, 3.5, [[DUMP, { on: [an('dog', 1.6), an('pig', 1.6)] }], [PROMO, { on: [an('koala', 1.5), an('bunny', 1.5)] }], [PBIN, { on: [an('hog', 1.6), an('cat', 1.6)] }], [GIP, { on: [an('chick', 1.8)] }], [DUMP, { on: [an('panda', 1.6)] }], [PROMO, { on: [an('fox', 1.5), an('deer', 1.5)] }]],
    [[GI, {}], [GIL, { on: [an('lion', 2), an('tiger', 2)] }], [PAL, { free: true, on: PYR }], [GIP, { on: [an('penguin', 1.8)] }], [GIL, { on: [an('polar', 2)] }]], 0xf4b6c8),
  isl(-5.1, 2.9, [[PROMO, { on: [bk('brick-2x4', 'e63946', 0.8), bk('brick-2x2', 'ffbe0b', 0.8), bk('brick-2x2', '457b9d', 0.8)] }], [GWP, { on: [bk('brick-2x6', '2a9d8f', 0.9)] }], [GWP, { on: [bk('brick-1x4', 'ff6b9d', 0.9)] }], [DUMP, { on: [bk('brick-1x8', 'f4a261', 0.7)] }], [GIP, {}]],
    [[GIL, { on: [bk('brick-2x4', '8338ec', 0.8)] }], [PAL, { free: true, on: TOWER }], [GI, {}], [GIP, {}]], 0xf6d98a),
  isl(2.5, 2.9, [[GI, { on: [dl(0), dl(1)] }], [GIP, { on: [dl(2)] }], [GLASS, { on: [dl(3, 0.35), dl(4, 0.35)] }], [GI, { on: [dl(5)] }], [GIP, { on: [dl(6)] }]],
    [[GIL, { on: [dl(1), dl(3)] }], [GI, {}], [GLASS, { on: [dl(2, 0.35)] }], [GIP, { on: [dl(5)] }]], 0xb6d8f4),
  isl(6.8, 3.4, [[GWT, { on: [bx(tc(0), 0.55), bx(tc(2), 0.55)] }], [GWT, { on: [bx(tc(3), 0.55), bx(tc(5), 0.55)] }], [GWT, { on: [bx(tc(1), 0.55)] }], [PROMO, { on: [bx(tc(4), 0.5), bx(tc(6), 0.5)] }], [PROMO, { on: [bx(tc(7), 0.5)] }]],
    [[PROMO, { on: [bx(tc(2), 0.5), bx(tc(0), 0.5)] }], [GI, { on: [bx(tc(6), 0.5)] }], [GIP, {}], [DUMP, { on: [bx(tc(3), 0.4)] }], [GIL, {}]], 0xbfe3b4));
function flatp(us) {
  return cat.apply(null, us.map(function (u) { return u.piece; }));
}
var westIsland = cat(flatp(N(-2.6, -11.4, [['Shop mat', DUMP, { s: 0, on: [an('lion', 1.6), an('bunny', 1.6)] }], ['Shop mat', PROMO, { s: 0, on: [an('koala', 1.5), an('panda', 1.5)] }], ['Shop mat', PBIN, { s: 0, on: [an('pig', 1.6), an('fox', 1.6)] }]], { gap: 0.06, s: 0 })),
  flatp(S(-2.55, -11.4, [['Shop mat', GIL, { s: 0, on: [an('tiger', 2)] }], ['Shop mat', PAL, { s: 0, free: true, on: PYR }], ['Shop mat', GIP, { s: 0, on: [an('chick', 1.8)] }]], { gap: 0.06, s: 0 })), [rug(-11.65, -9.45, -3.5, -1.85, 0xf4b6c8)]);
var eastIsland = cat(flatp(N(-1.5, 8.5, [['Shop mat', PROMO, { s: 0, on: [an('elephant', 1.4), an('bunny', 1.4)] }], ['Shop mat', GI, { s: 0 }], ['Shop mat', DUMP, { s: 0, on: [bx(tc(1), 0.4), bx(tc(4), 0.4)] }], ['Shop mat', GIP, { s: 0 }], ['Shop mat', GIL, { s: 0 }]], { gap: 0.06, s: 0 })),
  flatp(S(-1.45, 8.5, [['Shop mat', GIL, { s: 0, on: [car(0, 0.45), car(1, 0.45)] }], ['Shop mat', PROMO, { s: 0, on: [bx(tc(5), 0.45)] }], ['Shop mat', GI, { s: 0 }], ['Shop mat', DUMP, { s: 0, on: [an('monkey', 1.5)] }], ['Shop mat', GIP, { s: 0 }]], { gap: 0.06, s: 0 })), [rug(8.25, 11.3, -2.4, -0.7, 0xbfe3b4)]);
DECOR.front = cat(frontRuns, islands, westIsland, eastIsland, [
  pw('Planter_Tall_01', -2.9, FRONT_Z - 0.45, 's', { spots: 0 }), pw('Planter_Tall_01', 2.9, FRONT_Z - 0.45, 's', { spots: 0 }),
  { m: 'furn/bench', x: -5.6, z: FRONT_Z - 0.5, r: Math.PI, k: 1.5 }, { m: 'furn/bench', x: 5.8, z: FRONT_Z - 0.5, r: Math.PI, k: 1.5 },
  // play mats in front of each department of the front band, claw machines and prize bins in the east corner, a stroller bay in the west
  { m: 'arcade/claw-machine', x: 9.2, z: -3.2, r: Math.PI / 2, k: 1 }, { m: 'arcade/claw-machine', x: 10.2, z: -3.2, r: Math.PI / 2, k: 1 }, { m: 'arcade/prizes', x: 11.2, z: -3.3, r: Math.PI / 2, k: 1 },
  pw('VendingMachine_Snack_01', 11.5, 0.1, 'k', { spots: 0 }),
  pw('ShoppingCart_Nested_3_01', -11.2, -1.4, 'b', { spots: 0 }), pw('ShoppingCart_Nested_3_01', -11.2, -0.8, 'b', { spots: 0 })
]);
// the stockroom: a back row and a middle row of racking with the docks and the stock doors left clear, pallets of cartons, a pallet jack
var stockGoods = [];
var STOCK = ['cases', 'water', 'cases', 'crates', 'cases', 'crates', 'water'];
for (var gz = 0; gz < 2; gz++) {
  for (var gx2 = 0; gx2 < 11; gx2++) {
    var sx = -9.4 + gx2 * 1.8;
    var sz = gz ? -15.7 : -18.1;
    if (DOCKS.some(function (d) { return Math.abs(sx - d) < 3.0; })) continue;
    if (DOORS.some(function (d) { return Math.abs(sx - d) < 1.3; }) && gz) continue;
    var kind = STOCK[(gx2 + gz * 3) % STOCK.length];
    stockGoods.push(pw('Pallet_01', sx, sz, 's', { spots: 0 }));
    if (kind === 'cases') stockGoods.push(pw('PalletLoad_Cases_01', sx, sz, 's', { spots: 0 }));
    else if (kind === 'water') stockGoods.push(pw('PalletLoad_Water_01', sx, sz, 's', { spots: 0 }));
    else stockGoods.push(pw('SM_Crate_Plastic_01', sx, sz, 's', { spots: 0, n: 3 }));
  }
}
var wallRacks = [];
for (var rz = -19.5; rz < -14.0; rz += 0.64) {
  wallRacks.push(pw('SM_Shelving_Wire_Loaded_12', -11.55, rz, 'b', { spots: 0 }));
  if (Math.abs(rz + 18.3) > 1.1) wallRacks.push(pw('SM_Shelving_Wire_Loaded_12', 11.55, rz, 'k', { spots: 0 }));
}
for (var rx = -6.3; rx < 6.4; rx += 0.64) {
  wallRacks.push(pw('SM_Shelving_Wire_Loaded_12', rx, -20.2, 's', { spots: 0 }), pw('SM_Shelving_Wire_Loaded_12', rx, -19.65, 'n', { spots: 0 }));
}
for (var wz = -19.5; wz < -14.0; wz += 0.64) {
  wallRacks.push(pw('SM_Shelving_Wire_Loaded_12', -10.95, wz, 'k', { spots: 0 }));
  if (Math.abs(wz + 18.3) > 1.1) wallRacks.push(pw('SM_Shelving_Wire_Loaded_12', 10.95, wz, 'b', { spots: 0 }));
}
DECOR.stock = cat(wallRacks, stockGoods, [
  pw('RollCage_Loaded_01', -9.6, -14.9, 's', { spots: 0 }), pw('PalletJack_01', 10.6, -14.9, 's', { spots: 0 }), pw('DeliveryBoxes_Dolly_01', -5.2, -14.9, 's', { spots: 0 }),
  pw('SM_Shelving_Wire_Loaded_12', -11.0, -19.8, 'b', { spots: 0 }), pw('SM_Shelving_Wire_Loaded_12', 11.0, -19.8, 'k', { spots: 0 })
]);
// outside: coin rides and benches by the doors, planters on the apron, the back court's bins, bales and pallets
var apron = [];
[-12.1, 13.2].forEach(function (px) {
  apron.push({ m: 'toy/vehicle-racer', x: px, z: 2.1, r: Math.PI, k: 0.9 });
});
DECOR.out = cat(apron, [
  { m: 'furn/bench', x: -4.4, z: 1.75, r: Math.PI, k: 1.5 }, { m: 'furn/bench', x: 4.4, z: 1.75, r: Math.PI, k: 1.5 },
  pw('Planter_Tall_01', -3.2, 2.5, 's', { spots: 0 }), pw('Planter_Tall_01', 3.2, 2.5, 's', { spots: 0 }), pw('Planter_Tall_01', -11.4, 2.3, 's', { spots: 0 }), pw('Planter_Tall_01', 11.4, 2.3, 's', { spots: 0 }),
  pw('Planter_Tall_01', -3.4, -21.0, 's', { spots: 0 }), pw('Planter_Tall_01', 3.4, -21.0, 's', { spots: 0 }),
  pw('SM_Dumpster_01', 11.9, -30.1, 'b', { spots: 0 }), pw('SM_Dumpster_01', 13.2, -30.1, 'b', { spots: 0 }),
  pw('CardboardBale_01', 17.2, -30.3, 's', { spots: 0 }), pw('CardboardBale_01', 18.3, -30.3, 's', { spots: 0 }),
  pw('Pallet_01', 17.0, -29.2, 's', { spots: 0 }), pw('PalletLoad_Cases_01', 17.0, -29.2, 's', { spots: 0 }), pw('Pallet_01', 18.6, -29.2, 's', { spots: 0 }), pw('PalletLoad_Water_01', 18.6, -29.2, 's', { spots: 0 }),
  pw('SM_Crate_Plastic_01', -13.2, -25.4, 's', { spots: 0, n: 3 }), pw('SM_Crate_Plastic_01', -12.3, -25.4, 's', { spots: 0, n: 3 })
]);

function cards() {
  var out = { lot: [-10, 20, 3.2, 9.4], dock: [-12, 12, -20.4, -15], hall: [-9, 8, -4.2, 0.4], garden: [19.4, 29.6, -9.2, 0.8], rest: [12.6, 17.8, -12.8, -7.0], lounge: [12.4, 17.6, -19.4, -14.2] };
  [['cars', RCA], ['trains', RTR], ['marble', RMA]].forEach(function (d) {
    var r = d[1];
    out[d[0]] = [r[0] + 0.3, r[1] - 0.2, r[2] + 0.2, -9.6];
  });
  [['plush', RPL], ['bricks', RBR], ['figures', RFI], ['games', RGA]].forEach(function (d) {
    var r = d[1];
    out[d[0]] = [r[0] + 0.2, r[1], -7.5, r[3]];
  });
  out.party = [12.6, 18.0, -6.0, 0.4];
  return out;
}

var SHELL_TOY = {
  kind: 'toybarn',
  front: FRONT_Z, back: -13.5, edge: 12, wing: 18.4, sb: -20.5, lane: -17.0,
  nav: {
    grid: [-17.5, -21.5, 156, 92],
    // the hall's walls, the wing's east wall, the party room's back wall, the wall between the gift department and the party room (open
    // at a doorway), and the doors in the hall's west wall (the restrooms) and east wall (the gift department)
    walls: [[-12.6, -11.4, -13.5, 1.5], [11.4, 12.6, -13.5, 1.5], [17.8, 19.0, -13.9, 1.5], [12.6, 17.8, -13.9, -13.3], [13.2, 17.8, -6.55, -6.15], [11.9, 12.1, -20.5, -19.0], [11.9, 12.1, -17.6, -13.5]],
    back: [-12.4, 12.4, 99], front: [-12.4, 19.0, 19.0],
    gaps: [[-12.8, -11.2, -5.6, -4.0], [11.2, 12.8, -4.7, -3.1]]
  },
  lot: [3, 9.6], lotX: [-12, 29.4], walks: [0], aisle: 4.95, drive: 29.8, exit: -12.6, road: 30.6, curb: 10.2, yard: -25.0,
  stand: 0, busX: 6.5,
  spots: { lot: [0, 6.4], taxi: [0, 10], dock: [0, -21.4] },
  tags: { hall: [0, 1.3, -1.5], lot: [-4, 0.8, 6.4], taxi: [0, 1.2, 10.2], dock: [0, 1.0, -19.8] },
  garden: { rect: [19.6, 29.4, -9.4, 1.0], gate: 24.5, till: [20.6, 1.55], lane: 25.8, desk: 'pw/Table_Cafe_Round_01' },
  wingDoor: { out: [11.9, -3.9], in: [12.8, -3.9], bar: false, wc: WC.door },
  bounds: [-30, 30, -34, 14], zoom: [8, 150], fit: 44, turn: Math.PI / 4,
  light: { target: [0, -7], at: [-19, 23, 9], box: [-40, 40, 34, -34] },
  pylon: [-7.2, 9.8],
  site: [[-44, 40, -38, 9.4]],
  nature: {
    zones: [
      { r: [-31, -22, -26, 9.4], tr: ['oak', 'col', 'lol'], t: 5, b: 16, g: 10, f: 8, k: 1.2 },
      { r: [-22, -13.8, -27, -2], tr: ['oak', 'pine'], t: 8, b: 14, g: 8, f: 4, k: 1.2 },
      { r: [-26, -12.4, 3.4, 9.4], tr: ['col'], t: 2, b: 14, g: 10, f: 12, k: 0 },
      { r: [19.8, 31, -28, -11.4], tr: ['oak', 'col'], t: 5, b: 14, g: 10, f: 8, k: 1.2 },
      { r: [-31, 31, -40, -28], tr: ['pine', 'oak'], t: 14, b: 8, g: 0, f: 0, k: 0 }
    ],
    clear: [[-14, 30.6, 3, 10.6], [-17.5, -12.4, -8.2, -2], [-14.6, 19.8, -31.6, -20.6], [28.4, 32, -26.6, 10.6], [20, 31.8, -26.6, -23.4]]
  },
  decor: { out: DECOR.out, stock: DECOR.stock }
};

export var TOYS = Object.assign({}, HARDWARE, {
  type: 'toy',
  shell: SHELL_TOY,
  home: { x: 2, z: -5, w: 50 },
  hall: [-12, 12, -13.5, 1], stock: [-12, 18.4, -20.5, -13.5], doors: DOORS, docks: DOCKS,
  idle: [-10.2, -8.6, -5.4, -2.4, 2.4, 5.4, 8.6, 10.2].map(function (x) { return [x, -14.4]; }),
  // the checkout bank runs along the front, with the entrance's way kept clear
  bank: { x: -7.6, z: -1.0, cross: -3.8, exit: -0.2, span: 11.2, gap: [-2, 2] },
  desk: { x: -11.0, z: 0.0, n: 1 },
  tillW: { lane: 1.6, self: 1.1 },
  // a card frames its zone with little to spare
  cardPad: 0.5,
  areas: AREAS,
  cards: cards(),
  order: ['plush', 'bricks', 'figures', 'games', 'cars', 'trains', 'marble', 'party'],
  wing: WING,
  wc: WC,
  decor: DECOR,
  front: FRONT,
  // the hardware store's own fields are not the toy barn's
  yard: undefined,
  svc: undefined,
  run: undefined,
  play: true,
  floor: [
    { r: [-12, 12, -13.5, 1], finish: 'toycheck' },
    { r: [-12, 18.4, -20.5, -13.5], finish: 0xb7b1a4 }
  ],
  tint: { wall: 0xf0e2c8 },
  entrances: [{ x: 0, w: 4, name: 'sign.t_toy', basket: [-1.15, 0.3], greeter: [-1.75, 0.25, Math.PI / 2] }],
  laneM: [['pw/KitCab_Base_Door_10', -0.15, -0.85, -Math.PI / 2], ['pw/KitCab_Base_Door_10', -0.15, -0.35, -Math.PI / 2], ['pw/KitCab_Base_Door_10', -0.15, 0.15, -Math.PI / 2],
    ['pw/KitTop_10', -0.15, -0.85, -Math.PI / 2, 0.44], ['pw/KitTop_10', -0.15, -0.35, -Math.PI / 2, 0.44], ['pw/KitTop_10', -0.15, 0.15, -Math.PI / 2, 0.44], ['pw/Register_Classic_01', -0.15, 0.2, -Math.PI / 2, 0.48]],
  wingBoard: 'board.t_gift',
  bankFloor: 0xd9a0b8,
  carry: { bag: ['pw/SM_Tote_Lidded_01*0.9', 0.03], basket: ['pw/Basket_Hand_Full_01*1.2', 0.07], plant: ['pets/animal-giraffe*3', 0] },
  models: ['pw/KitCab_Base_Door_10', 'pw/KitTop_10', 'pw/Register_Classic_01', 'pw/Basket_Hand_Full_01', 'pw/SM_Tote_Lidded_01', 'pw/Planter_Tall_01',
    'car/sedan', 'car/suv', 'car/van', 'car/delivery', 'roads/construction-cone', 'flora/sn-stylised-tree-8*0.42', 'furn/pottedPlant', 'pets/animal-giraffe*3',
    'pw/Table_Cafe_Round_01', 'pw/DiningBench_01', 'pw/CartCorral_Outdoor_30*1.5', 'forest/fence',
    'pw/ShoppingCart_Nested_3_01*1.5', 'flora/sn-stylised-tree-8*0.25', 'furn/bench', 'toy/item-cone', 'nature/flower_redA', 'nature/flower_yellowA', 'nature/flower_purpleA',
    'pets/animal-giraffe*8', 'pets/animal-elephant*8', 'pets/animal-panda*8', 'pets/animal-lion*8', 'pw/SM_Sack_Stack_01',
    'brick/none-hq-brick-2x4%=d93a30*3', 'brick/none-hq-brick-2x4%=f2c230*3', 'brick/none-hq-brick-2x4%=2f6fd0*3', 'brick/none-hq-brick-2x2%=3fa34d*3',
    'brick/none-hq-brick-2x2%=f2c230*3', 'brick/none-hq-brick-slope-2x2%=d93a30*3',
    'toy/vehicle-racer*0.65', 'toy/vehicle-suv*0.65', 'toy/vehicle-speedster*0.65', 'toy/vehicle-truck*0.65', 'toy/vehicle-racer*0.25', 'toy/vehicle-speedster*0.25',
    'train/train-locomotive-a*0.17', 'train/train-carriage-box*0.17', 'train/train-carriage-tank*0.17', 'toy/vehicle-racer']
});
export { AREAS };
