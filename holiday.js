// The Main Street Alpine Lodge as data: a log cabin that sells Christmas, with the decoration departments in two bands across the hall,
// the trees, the ornaments and the sweets along the back wall, lights, candles, gifts and toys in the front band, winter wear in the wing
// on the east side with Santa's corner behind it, a stockroom with a gift wrap counter and two docks, and a snowy porch yard beside the
// lot. Pieces are laid out in runs with the helpers of hardware.js; what the shop kits do not have (a train table, a fireplace, a
// tree pallet) is built from boxes and the holiday kit's models.
import { PLAN, PW, KIT } from './plan.js';
import { HK, HARDWARE } from './hardware.js';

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
  'BakeryCase_SelfServe_10_Stocked': [1,0.6,1.5],
  'BakeryRack_15_Stocked': [1.5,0.6,1.8],
  'Basket_Hand_Full_01': [0.478,0.3,0.23],
  'Basket_Stack_01': [0.56,0.41,0.8],
  'BulkBins_Gravity_10': [1,0.42,1.8],
  'Cake_Box_01': [0.26,0.26,0.17],
  'DeliveryBoxes_Dolly_01': [0.9,0.639,0.95],
  'DiningChair_Padded_01': [0.45,0.5,0.92],
  'DisplayCase_Bakery_10': [1.01,0.761,1.32],
  'DumpBin_Wire_01_Stocked': [0.8,0.6,0.96],
  'GlassCase_Locked_10': [1,0.456,1.8],
  'Gondola_Island_10_Stocked': [1,1,1.8],
  'Gondola_Island_Low_10_Stocked': [1,1,1.4],
  'Gondola_Island_Peg_10_Stocked': [1,1,1.8],
  'KitCab_Base_Door_10': [1,0.6,0.88],
  'KitTop_10': [1,0.64,0.08],
  'ProduceBin_Round_01': [0.944,0.93,0.8],
  'ProduceStand_Tiered_10': [1,0.8,1.2],
  'RollCage_Loaded_01': [0.915,0.75,1.7],
  'SM_Gondola_Wall_10_Stocked': [1,0.55,1.8],
  'SM_Gondola_Wall_Peg_10_Stocked': [1,0.55,1.8],
  'SM_Gondola_Wall_Tall_10_Stocked': [1,0.55,2.2],
  'SM_Sack_Stack_01': [0.58,0.58,0.649],
  'SM_Shelving_Wire_Loaded_12': [1.22,0.47,1.8],
  'SM_ToolCart_01': [0.78,0.5,0.942],
  'SM_WorkTable_15': [1.5,0.75,0.92],
  'ServiceDesk_20': [2,0.8,1.359],
  'SpinnerRack_01_Stocked': [0.5,0.5,1.7],
  'Table_Promo_Tiered_01_Stocked': [1.2,0.8,1.1],
  'VendingMachine_Snack_01': [0.9,0.878,1.83],
  'WasteBin_01': [0.248,0.325,0.34],
  'WireRack_Chips_01_Stocked': [0.6,0.4,1.6]
});
/*END*/
var AREAS = {};

// the long side, in the model's own units, of the models of the kits this store draws, and each kit's scale in the game, so a good can
// be asked for by the length it should have on a shelf
/*KL*/
var KL = {
  'candle/candle': 0.2, 'candle/candle-multiple': 0.267, 'candle/detail-bowl': 0.201, 'candle/detail-chalice': 0.249, 'candle/detail-plate': 0.272,
  'candle/fire-basket': 0.417, 'candle/lantern-candle': 0.388, 'candle/lantern-glass': 0.388, 'food/apple': 0.196, 'food/bag': 0.845, 'food/cake': 0.83,
  'food/cake-birthday': 0.83, 'food/cake-slicer': 0.725, 'food/candy-bar': 0.292, 'food/cherries': 0.171, 'food/chocolate': 0.292, 'food/cookie': 0.22,
  'food/cookie-chocolate': 0.14, 'food/cup-coffee': 0.287, 'food/cup-tea': 0.292, 'food/cupcake': 0.355, 'food/donut': 0.283, 'food/ginger-bread': 0.26,
  'food/ginger-bread-cutter': 0.292, 'food/honey': 0.326, 'food/lollypop': 0.38, 'food/mincemeat-pie': 0.613, 'food/muffin': 0.305, 'food/mug': 0.344,
  'food/pancakes': 0.473, 'food/pie': 0.95, 'food/pudding': 0.289, 'food/rollingPin': 0.814, 'food/sundae': 0.619, 'food/waffle': 0.32, 'food/whisk': 0.724,
  'furn/cardboardBoxClosed': 0.281, 'holiday/candy-cane-green': 0.452, 'holiday/candy-cane-red': 0.452, 'holiday/gingerbread-man': 0.376,
  'holiday/gingerbread-woman': 0.397, 'holiday/hanukkah-dreidel': 0.36, 'holiday/hanukkah-menorah': 0.652, 'holiday/hanukkah-menorah-candles': 0.868,
  'holiday/kwanzaa-kikombe': 0.3, 'holiday/kwanzaa-kinara': 0.85, 'holiday/kwanzaa-kinara-alternative': 0.75, 'holiday/lantern': 1.737, 'holiday/lantern-hanging': 0.667,
  'holiday/lights-colored': 1.01, 'holiday/lights-green': 1.01, 'holiday/lights-red': 1.01, 'holiday/nutcracker': 1.078, 'holiday/present-a-cube': 0.45,
  'holiday/present-a-rectangle': 0.65, 'holiday/present-a-round': 0.549, 'holiday/present-b-cube': 0.45, 'holiday/present-b-rectangle': 0.65,
  'holiday/present-b-round': 0.549, 'holiday/reindeer': 1.122, 'holiday/sled': 1, 'holiday/sled-long': 1, 'holiday/snow-pile': 1.114, 'holiday/snowflake-a': 0.4,
  'holiday/snowflake-b': 0.4, 'holiday/snowflake-c': 0.4, 'holiday/snowman': 1.103, 'holiday/snowman-hat': 1.365, 'holiday/sock-green': 0.623,
  'holiday/sock-green-cane': 0.73, 'holiday/sock-red': 0.623, 'holiday/sock-red-cane': 0.73, 'holiday/train-locomotive': 0.67, 'holiday/train-wagon': 0.715,
  'holiday/train-wagon-logs': 0.691, 'holiday/trainset-rail-detailed-bend': 0.9, 'holiday/trainset-rail-detailed-corner': 0.4,
  'holiday/trainset-rail-detailed-straight': 0.5, 'holiday/tree': 1.92, 'holiday/tree-decorated': 2.29, 'holiday/tree-decorated-snow': 2.29, 'holiday/tree-snow-a': 1.92,
  'holiday/tree-snow-b': 1.97, 'holiday/tree-snow-c': 1.92, 'holiday/wreath': 0.762, 'holiday/wreath-decorated': 0.762, 'nature/tree_pineRoundC': 1.253,
  'nature/tree_small': 1.11, 'pets/animal-bunny': 2.129, 'pets/animal-chick': 1.713, 'pets/animal-deer': 2.112, 'pets/animal-fox': 1.813, 'pets/animal-koala': 1.943,
  'pets/animal-panda': 1.62, 'pets/animal-penguin': 1.713, 'pets/animal-polar': 1.62, 'pw/Basket_Hand_Full_01': 0.478, 'pw/Cake_Box_01': 0.26,
  'toy/vehicle-monster-truck': 0.781, 'toy/vehicle-racer': 0.875, 'toy/vehicle-racer-low': 0.875, 'toy/vehicle-speedster': 0.875, 'toy/vehicle-suv': 0.875,
  'toy/vehicle-truck': 0.863, 'toy/vehicle-vintage-racer': 0.875
};
/*END*/
var KSC = { nature: 1.4, food: 0.5, pets: 0.08, toy: 1.1, furn: 0.9, car: 0.47, pw: PW };
// a ref asked for by its longest side in game units, tinted when a colour is given
function ft(ref, len, tint) {
  var kit = ref.split('/')[0];
  if (!KL[ref]) throw new Error('no size for ' + ref);
  var s = len / ((KSC[kit] || 1) * KL[ref]);
  return ref + (tint ? '%=' + tint : '') + '*' + (+s.toFixed(3));
}

// The hall is 24 wide and 14.5 deep, as the lodge's. The back band holds the trees, the ornaments and the sweets side by side with the
// stock doors between them, each with a run along the back wall and two rows in front of it; the front band holds lights, candles, gifts
// and toys in two back to back runs. The winter wear is in the wing. Every run faces the front, so shoppers walk the aisles between the rows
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
// something of another kit stood on a piece of a strip: [ref, along, out, scale, height]
function k(ref, along, out, kk, y) {
  return [ref, along || 0, out || 0, kk, y];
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
var TIER = 'ProduceStand_Tiered_10';
var WORK = 'SM_WorkTable_15';
var BCASE = 'BakeryCase_SelfServe_10_Stocked';
var BRACK = 'BakeryRack_15_Stocked';
var DCASE = 'DisplayCase_Bakery_10';
var CHIPS = 'WireRack_Chips_01_Stocked';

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
  var mt = s.mat || [mid - 0.45, mid + 0.45, back ? -9.65 : -5.1, back ? -9.35 : -4.8];
  var mat = up(nm('Shop mat'), rug(mt[0], mt[1], mt[2], mt[3], 0x6b2a22), det(mt[0] + 0.05, mt[1] - 0.05, mt[2] + 0.04, mt[3] - 0.04, 0.065, 0.075, 0xf0e6d0), det(mt[0] + 0.12, mt[1] - 0.12, mt[2] + 0.09, mt[3] - 0.09, 0.075, 0.082, 0x2f6a45));
  return [
    [SIGN, put(s.a[0], s.a[1], xr, za, 's', { spots: 0, n: s.a[2] }), lights([[r[0] + 1.3, zl], [r[1] - 1.3, zl]]), gold(s.gold[0], s.gold[1], xr, zg, s.gold[2]),
      floorSet(s.cart[0], [pw(s.cart[1], xr, zc, 's', { spots: 0 }), on(s.cart[2], xr, zc, 0.4, 1, 0)])],
    back ? [mat, put('Fire extinguisher', EXT, xr - 0.25, -13.38, 's', { spots: 0, y: 0.7 }),
      put('Wall clock', 'ShopClock_01', mid, -13.4, 's', { spots: 0, y: 1.05 }), put(s.fx[0], s.fx[1], xr, -9.8, 's', { spots: 0 })]
      : [mat, put('Rolling stool', 'ShopStool_Rolling_01', r[0] + 0.3, zs, 's', { spots: 0 }),
        put('Steel bin', 'SM_TrashCan_Steel_01', r[0] + 0.8, zs, 's', { spots: 0 }), put(s.fx[0], s.fx[1], r[0] + 1.3, zs, 's', { spots: 0 })],
    [staff(s.clerk, xr, back ? -11.1 : -5.55, 'k'), HELP]
  ];
}
// the golden show piece on a low plinth
function gold(name, ref, x, z, kk) {
  var base = hi(x - 0.25, x + 0.25, z - 0.2, z + 0.2, 0, 0.1, 0xf1e6cf);
  return up(nm(name), { sign: 'gold' }, base, { m: ref + '%=gold', x: x, z: z, r: 0, k: kk || 1, y: 0.1, flat: 1 });
}
// the scale a model needs to have a longest side of len game units
function kf(ref, len) {
  return +(len / ((KSC[ref.split('/')[0]] || 1) * KL[ref])).toFixed(3);
}
// a good lying or standing on a piece of a strip, by the length it should have
function g1(ref, len, tint) {
  return k(ft(ref, len, tint));
}
var RED = 'c8372d';
var GRN = '2f8f5a';
var GLD = 'e8a21c';
var BLU = '2f6fd0';
var SNO = 'f2f6fa';
var WOOD = 0xb07a45;
var DARK = 0x6b4a2a;
// a pallet carrying a display of one or two models, at the pallet's top
function pad(ref, len, tint, ax, ay) {
  return k(ft(ref, len, tint), ax || 0, ay || 0, 1, 0.061);
}

// ---- Christmas trees, at the west end of the back band: little trees on the wall, big ones on pallets, then the stands, lights and
// toppers that go with them
var RTR = [-11.6, -4.8, -13.44, -9.3];
var tree0 = S(L0, RTR[0] + 0.02, [['Mini tree wall', GW, { on: [g1('holiday/tree', 0.28), g1('holiday/tree', 0.28, '3f8f4a')] }], ['Snowy tree wall', GW, { on: [g1('holiday/tree-snow-a', 0.3), g1('holiday/tree-snow-b', 0.3)] }],
  ['Decorated tree wall', GW, { on: [g1('holiday/tree-decorated', 0.3), g1('holiday/tree-decorated-snow', 0.3)] }], ['Pine tree wall', GW, { on: [g1('nature/tree_pineRoundC', 0.3), g1('nature/tree_small', 0.28)] }],
  ['Frosted tree wall', GW, { on: [g1('holiday/tree-snow-c', 0.3), g1('holiday/tree-snow-a', 0.3, 'cfe6f5')] }], ['Star topper wall', GWP, { on: [g1('holiday/snowflake-a', 0.2, GLD), g1('holiday/snowflake-b', 0.2, GLD)] }],
  ['Garland wall', GWP, { on: [g1('holiday/lights-green', 0.3), g1('holiday/lights-red', 0.3)] }]]);
var TZ = L1 + 0.5;
var tree1 = [
  upl(nm('Fir tree pallet'), [pw(PAL, RTR[0] + 0.85, TZ, 's', { spots: 0, n: 1 }), on(ft('holiday/tree', 1.0), RTR[0] + 0.85, TZ, 0.061, 1, 0)]),
  upl(nm('Snowy tree pallet'), [pw(PAL, RTR[0] + 1.95, TZ, 's', { spots: 0, n: 1 }), on(ft('holiday/tree-snow-a', 1.05), RTR[0] + 1.95, TZ, 0.061, 1, 0)]),
  upl(nm('Tall tree pallet'), [pw(PAL, RTR[0] + 3.05, TZ, 's', { spots: 0, n: 1 }), on(ft('holiday/tree-snow-b', 1.25), RTR[0] + 3.05, TZ, 0.061, 1, 0)]),
  upl(nm('Lit tree pallet'), [pw(PAL, RTR[0] + 4.15, TZ, 's', { spots: 0, n: 1 }), on(ft('holiday/tree-decorated', 1.1), RTR[0] + 4.15, TZ, 0.061, 1, 0)]),
  upl(nm('Pine bundle pallet'), [pw(PAL, RTR[0] + 5.25, TZ, 's', { spots: 0, n: 1 }), on(ft('nature/tree_pineRoundC', 1.0), RTR[0] + 5.25, TZ, 0.061, 1, 0)])
];
var tree2 = S(L2, RTR[0] + 0.02, [['Tree stand gondola', GIL, { on: [g1('holiday/tree', 0.24, '6b2a22'), g1('holiday/tree', 0.24, '2f6a45')] }], ['Light string gondola', GI, { on: [g1('holiday/lights-colored', 0.28)] }],
  ['Tinsel pegs', GIP, { on: [g1('holiday/lights-red', 0.28)] }], ['Tree skirt bin', DUMP, { on: [k('furn/rugRound*0.2', 0, 0, 1)] }], ['Topper spinner', SPIN, { on: [g1('holiday/snowflake-c', 0.2, GLD)] }],
  ['Hook spinner', SPIN], ['Needle sweep gondola', GIL, { on: [g1('holiday/snow-pile', 0.3)] }]]);
var treet = tail(RTR, 'back', { a: ['Tree crates', 'SM_Crate_Plastic_01', 3], gold: ['Golden tree', 'holiday/tree-decorated', kf('holiday/tree-decorated', 0.7)], cart: ['Tree cart', 'SM_ToolCart_01', ft('holiday/tree', 0.4)], fx: ['Tree netting bin', 'SM_TrashCan_Steel_01'], clerk: 'Tree clerk' });
AREAS.tree = area(RTR, compose([tree0, tree1, tree2, treet[0], treet[1], treet[2]]));

// ---- Ornaments and wreaths, in the middle of the back band: wreaths, snowflakes and stockings on the wall, display trees and figures
// on pallets, then the gondolas of small ornaments in front
var ROR = [-3.0, 3.0, -13.44, -9.3];
var orn0 = S(L0, ROR[0] + 0.02, [['Wreath wall', GWP, { on: [g1('holiday/wreath', 0.3), g1('holiday/wreath-decorated', 0.3)] }], ['Snowflake wall', GWP, { on: [g1('holiday/snowflake-a', 0.24), g1('holiday/snowflake-b', 0.24), g1('holiday/snowflake-c', 0.24)] }],
  ['Bauble wall', GWP, { on: [g1('food/apple', 0.14, RED), g1('food/apple', 0.14, GLD), g1('food/apple', 0.14, BLU)] }], ['Stocking wall', GWP, { on: [g1('holiday/sock-red', 0.28), g1('holiday/sock-green', 0.28)] }],
  ['Candy cane wall', GWP, { on: [g1('holiday/candy-cane-red', 0.26), g1('holiday/candy-cane-green', 0.26)] }], ['Gingerbread wall', GWP, { on: [g1('holiday/gingerbread-man', 0.24), g1('holiday/gingerbread-woman', 0.24)] }],
  ['Cane stocking wall', GWP, { on: [g1('holiday/sock-red-cane', 0.28), g1('holiday/sock-green-cane', 0.28)] }]]);
var OZ = L1 + 0.5;
var orn1 = [
  upl(nm('Display tree'), [pw(PAL, ROR[0] + 0.6, OZ, 's', { spots: 0 }), on(ft('holiday/tree-decorated', 0.95), ROR[0] + 0.6, OZ, 0.061, 1, 0)]),
  upl(nm('Snowman display'), [pw(PAL, ROR[0] + 1.65, OZ, 's', { spots: 0 }), on(ft('holiday/snowman', 0.6), ROR[0] + 1.65, OZ, 0.061, 1, 0)]),
  upl(nm('Wreath table'), [pw(PROMO, ROR[0] + 2.75, OZ, 's', { spots: 0 }), on(ft('holiday/wreath-decorated', 0.4), ROR[0] + 2.6, OZ, 0.55, 1, 0), on(ft('holiday/wreath', 0.4), ROR[0] + 2.95, OZ, 0.55, 1, 0)]),
  upl(nm('Nutcracker display'), [pw(PAL, ROR[0] + 3.8, OZ, 's', { spots: 0 }), on(ft('holiday/nutcracker', 0.6), ROR[0] + 3.6, OZ, 0.061, 1, 0), on(ft('holiday/nutcracker', 0.6, GRN), ROR[0] + 4.0, OZ, 0.061, 1, 0)]),
  upl(nm('Reindeer display'), [pw(PAL, ROR[0] + 4.85, OZ, 's', { spots: 0 }), on(ft('holiday/reindeer', 0.7), ROR[0] + 4.85, OZ, 0.061, 1, 0)])
];
var orn2 = S(L2, ROR[0] + 0.02, [['Ornament gondola', GI, { on: [g1('food/apple', 0.14, RED), g1('food/apple', 0.14, GLD)] }], ['Snowflake gondola', GIL, { on: [g1('holiday/snowflake-b', 0.24)] }],
  ['Stocking pegs', GIP, { on: [g1('holiday/sock-red', 0.26)] }], ['Bauble bin', DUMP, { on: [g1('food/apple', 0.14, BLU), g1('food/apple', 0.14, 'c9d2dc')] }], ['Garland spinner', SPIN, { on: [g1('holiday/lights-green', 0.24)] }],
  ['Cane spinner', SPIN, { on: [g1('holiday/candy-cane-red', 0.22)] }], ['Hook spinner', SPIN]]);
var ornt = tail(ROR, 'back', { a: ['Ornament crates', 'SM_Crate_Plastic_01', 3], gold: ['Golden wreath', 'holiday/wreath-decorated', kf('holiday/wreath-decorated', 0.5)], cart: ['Ornament cart', 'SM_ToolCart_01', ft('holiday/wreath', 0.35)], fx: ['Ornament box bin', 'SM_Crate_Plastic_01'], clerk: 'Ornament clerk' });
AREAS.orn = area(ROR, compose([orn0, orn1, orn2, ornt[0], ornt[1], ornt[2]]));

// ---- Candy and baking, at the east end of the back band: candy canes, cookies and chocolate on the wall, bakery cases with cakes and
// pies, then the bins and spinners of sweets
var RCY = [4.8, 11.6, -13.44, -9.3];
var candy0 = S(L0, RCY[0] + 0.02, [['Cookie wall', GWP, { on: [g1('food/cookie', 0.14), g1('food/cookie-chocolate', 0.14)] }], ['Gingerbread cookie wall', GWP, { on: [g1('food/ginger-bread', 0.18), g1('food/ginger-bread-cutter', 0.16)] }],
  ['Chocolate wall', GWP, { on: [g1('food/chocolate', 0.18), g1('food/candy-bar', 0.18)] }], ['Lollipop wall', GWP, { on: [g1('food/lollypop', 0.2), g1('food/lollypop', 0.2, RED)] }],
  ['Baking tool wall', GWP, { on: [g1('food/whisk', 0.22), g1('food/rollingPin', 0.24), g1('food/cake-slicer', 0.22)] }], ['Cocoa mug wall', GWP, { on: [g1('food/mug', 0.12, RED), g1('food/cup-coffee', 0.12), g1('food/cup-tea', 0.12)] }],
  ['Honey wall', GWP, { on: [g1('food/honey', 0.14), g1('food/honey', 0.14)] }]]);
var CZ = L1 + 0.5;
var candy1 = S(L1, RCY[0] + 0.02, [['Cookie case', BCASE, { free: true, gap: 0.1 }], ['Cake case', DCASE, { gap: 0.1, on: [g1('food/cake', 0.2), g1('food/cake-birthday', 0.2)] }], ['Pie rack', BRACK, { gap: 0.1 }],
  ['Gingerbread table', PROMO, { gap: 0.1, on: [g1('food/ginger-bread', 0.2), g1('holiday/gingerbread-man', 0.24)] }], ['Cupcake stand', TIER, { gap: 0.1, on: [g1('food/cupcake', 0.14), g1('food/muffin', 0.16)] }]]);
var candy2 = S(L2, RCY[0] + 0.02, [['Candy bin', BULK], ['Chocolate gondola', GI, { on: [g1('food/chocolate', 0.18)] }], ['Candy cane bin', DUMP, { on: [g1('holiday/candy-cane-red', 0.26), g1('holiday/candy-cane-green', 0.26)] }],
  ['Cookie gondola', GIL, { on: [g1('food/cookie', 0.14), g1('food/donut', 0.14)] }], ['Muffin spinner', SPIN, { on: [g1('food/muffin', 0.14)] }], ['Lollipop spinner', SPIN, { on: [g1('food/lollypop', 0.2)] }],
  ['Sprinkle spinner', SPIN]]);
var candyt = tail(RCY, 'back', { a: ['Candy crates', 'SM_Crate_Plastic_01', 3], gold: ['Golden gingerbread', 'holiday/gingerbread-man', kf('holiday/gingerbread-man', 0.5)], cart: ['Bakery cart', 'SM_ToolCart_01', ft('food/cake', 0.3)], fx: ['Flour bin', 'SM_TrashCan_Steel_01'], clerk: 'Candy clerk' });
AREAS.candy = area(RCY, compose([candy0, candy1, candy2, candyt[0], candyt[1], candyt[2]]));

// ---- Lights and lanterns, at the west end of the front band: strings of lights and lanterns on the wall, the two festival tables, a
// lamp stand and a fire basket on the floor, then the spinners of bulbs and tea lights
var RLA = [-11.7, -6.5, -7.4, -3.9];
var lamp0 = N(L3, RLA[0] + 0.02, [['Light string wall', GWT, { on: [g1('holiday/lights-colored', 0.3), g1('holiday/lights-colored', 0.3)] }], ['Red light wall', GWT, { on: [g1('holiday/lights-red', 0.3), g1('holiday/lights-red', 0.3)] }],
  ['Green light wall', GWT, { on: [g1('holiday/lights-green', 0.3), g1('holiday/lights-green', 0.3)] }], ['Lantern wall', GWT, { on: [g1('holiday/lantern', 0.24), g1('holiday/lantern', 0.24, RED)] }],
  ['Hanging lantern wall', GWT, { on: [g1('holiday/lantern-hanging', 0.26), g1('holiday/lantern-hanging', 0.26)] }], ['Candle lantern wall', GWT, { on: [g1('candle/lantern-candle', 0.22), g1('candle/lantern-candle', 0.22)] }],
  ['Glass lantern wall', GWT, { on: [g1('candle/lantern-glass', 0.22), g1('candle/lantern-glass', 0.22)] }]]);
var LZ = [-5.75, -5.0];
var lamp1 = S(L4, RLA[0] + 0.02, [['Hanukkah table', PROMO, { on: [g1('holiday/hanukkah-menorah', 0.3), g1('holiday/hanukkah-menorah-candles', 0.3), g1('holiday/hanukkah-dreidel', 0.16)] }],
  ['Kwanzaa table', PROMO, { gap: 0.04, on: [g1('holiday/kwanzaa-kinara', 0.32), g1('holiday/kwanzaa-kinara-alternative', 0.32), g1('holiday/kwanzaa-kikombe', 0.18)] }],
  ['Table lamp stand', PROMO, { gap: 0.04, on: [k('furn/lampRoundTable*0.8'), k('furn/lampSquareTable*0.8')] }], ['Floor lamp stand', PAL, { gap: 0.04, free: true, on: [k('furn/lampRoundFloor*0.8', -0.15, 0, 1, 0.061), k('furn/lampSquareFloor*0.8', 0.15, 0, 1, 0.061)] }],
  ['Fire basket stand', PAL, { gap: 0.04, free: true, on: [k(ft('candle/fire-basket', 0.5), 0, 0, 1, 0.061)] }]]);
var lamp2 = N(L3, RLA[0] + 3.85, [['Tea light spinner', SPIN, { on: [g1('candle/candle', 0.14)] }], ['Light clip spinner', SPIN]]).concat(S(L4, RLA[0] + 3.32, [['Bulb spinner', SPIN], ['Cord spinner', SPIN], ['Timer spinner', SPIN], ['Battery spinner', SPIN], ['Wick spinner', SPIN, { on: [g1('candle/candle', 0.14)] }]], { gap: 0 }));
var lampt = tail(RLA, 'front', { a: ['Lantern crates', 'SM_Crate_Plastic_01', 3], gold: ['Golden lantern', 'holiday/lantern', kf('holiday/lantern', 0.45)], cart: ['Lantern cart', 'SM_ToolCart_01', ft('holiday/lantern', 0.3)], fx: ['Bulb bin', 'SM_TrashCan_Steel_01'], clerk: 'Lights clerk' });
AREAS.lamp = area(RLA, compose([lamp0, lamp1, lamp2, lampt[0], lampt[1], lampt[2]]));

// ---- Candles and cards: candles and holders on the wall, tables of candles and a fire basket, then the spinners of cards
var RCA = [-5.6, -0.4, -7.4, -3.9];
var cand0 = N(L3, RCA[0] + 0.02, [['Pillar candle wall', GWT, { on: [g1('candle/candle', 0.16), g1('candle/candle', 0.16, RED)] }], ['Candle bundle wall', GWT, { on: [g1('candle/candle-multiple', 0.18), g1('candle/candle-multiple', 0.18, GRN)] }],
  ['Taper wall', GWT, { on: [g1('candle/candle', 0.2, 'f6efe0'), g1('candle/candle', 0.2, GLD)] }], ['Bowl candle wall', GWT, { on: [g1('candle/detail-bowl', 0.2), g1('candle/detail-bowl', 0.2, RED)] }],
  ['Chalice wall', GWT, { on: [g1('candle/detail-chalice', 0.2), g1('candle/detail-chalice', 0.2, GLD)] }], ['Plate candle wall', GWT, { on: [g1('candle/detail-plate', 0.2), g1('candle/detail-plate', 0.2, GRN)] }],
  ['Advent wall', GWT, { on: [g1('candle/candle-multiple', 0.18, 'c9a0e0'), g1('candle/candle', 0.16, 'c9a0e0')] }]]);
var cand1 = S(L4, RCA[0] + 0.02, [['Candle table', PROMO, { on: [g1('candle/candle-multiple', 0.2), g1('candle/candle', 0.16, RED)] }], ['Scented candle table', PROMO, { gap: 0.04, on: [g1('candle/candle', 0.18, 'f0c8a0'), g1('candle/candle', 0.18, 'cfe6d0')] }],
  ['Lantern candle pallet', PAL, { gap: 0.04, free: true, on: [k(ft('candle/lantern-candle', 0.45), -0.2, 0, 1, 0.061), k(ft('candle/lantern-glass', 0.45), 0.2, 0, 1, 0.061)] }],
  ['Fire basket', PAL, { gap: 0.04, free: true, on: [k(ft('candle/fire-basket', 0.5), 0, 0, 1, 0.061)] }], ['Card display', GLASS, { gap: 0.04, on: [k('furn/books*0.4')] }]]);
var cand2 = N(L3, RCA[0] + 3.85, [['Christmas card spinner', SPIN], ['Holiday card spinner', SPIN]]).concat(S(L4, RCA[0] + 3.32, [['Gift tag spinner', SPIN], ['Sticker spinner', SPIN], ['Stamp spinner', SPIN], ['Calendar spinner', SPIN], ['Thank you card spinner', SPIN]], { gap: 0 }));
var candt = tail(RCA, 'front', { a: ['Candle crates', 'SM_Crate_Plastic_01', 3], gold: ['Golden candle', 'candle/candle-multiple', kf('candle/candle-multiple', 0.4)], cart: ['Candle cart', 'SM_ToolCart_01', ft('candle/candle', 0.3)], fx: ['Card bin', 'SM_TrashCan_Steel_01'], clerk: 'Candle clerk', mat: [-1.8, -0.9, -5.1, -4.8] });
AREAS.candle = area(RCA, compose([cand0, cand1, cand2, candt[0], candt[1], candt[2]]));

// ---- Gifts and wrap: presents, boxes and bags on the wall, pallets of presents and a wrapping station, then the spinners of ribbon
var RGI = [0.4, 5.6, -7.4, -3.9];
var gift0 = N(L3, RGI[0] + 0.02, [['Present wall', GWT, { on: [g1('holiday/present-a-cube', 0.22), g1('holiday/present-b-cube', 0.22)] }], ['Round present wall', GWT, { on: [g1('holiday/present-a-round', 0.22), g1('holiday/present-b-round', 0.22)] }],
  ['Long present wall', GWT, { on: [g1('holiday/present-a-rectangle', 0.26), g1('holiday/present-b-rectangle', 0.26)] }], ['Gift bag wall', GWT, { on: [g1('food/bag', 0.2, RED), g1('food/bag', 0.2, GRN)] }],
  ['Gift box wall', GWT, { on: [k(ft('furn/cardboardBoxClosed', 0.2, RED)), k(ft('furn/cardboardBoxClosed', 0.2, GRN))] }], ['Basket wall', GWT, { on: [g1('pw/Basket_Hand_Full_01', 0.24), g1('pw/Basket_Hand_Full_01', 0.24)] }],
  ['Cake box wall', GWT, { on: [g1('pw/Cake_Box_01', 0.2), g1('pw/Cake_Box_01', 0.2)] }]]);
var gift1 = S(L4, RGI[0] + 0.02, [['Present pallet', PAL, { free: true, on: [k(ft('holiday/present-a-cube', 0.4), -0.2, 0, 1, 0.061), k(ft('holiday/present-b-round', 0.4), 0.2, 0, 1, 0.061)] }],
  ['Gift basket table', PROMO, { gap: 0.04, on: [g1('pw/Basket_Hand_Full_01', 0.28), g1('food/chocolate', 0.16)] }], ['Wrapping station', PROMO, { gap: 0.04, on: [k(ft('furn/cardboardBoxClosed', 0.22, RED)), g1('holiday/present-a-rectangle', 0.24)] }],
  ['Ribbon table', PROMO, { gap: 0.04, on: [g1('holiday/present-b-rectangle', 0.24), g1('holiday/present-a-round', 0.22)] }], ['Present pile pallet', PAL, { gap: 0.04, free: true, on: [k(ft('holiday/present-b-cube', 0.4), -0.15, 0, 1, 0.061), k(ft('holiday/present-a-rectangle', 0.4), 0.15, 0, 1, 0.061)] }]]);
var gift2 = N(L3, RGI[0] + 3.85, [['Bow spinner', SPIN], ['Ribbon spinner', SPIN]]).concat(S(L4, RGI[0] + 3.35, [['Tissue spinner', SPIN], ['Gift card spinner', SPIN], ['Tape spinner', SPIN], ['Wrap tag spinner', SPIN], ['Gift bag spinner', SPIN, { on: [g1('food/bag', 0.2, RED)] }]], { gap: 0 }));
var giftt = tail(RGI, 'front', { a: ['Gift crates', 'SM_Crate_Plastic_01', 3], gold: ['Golden present', 'holiday/present-a-cube', kf('holiday/present-a-cube', 0.4)], cart: ['Gift cart', 'SM_ToolCart_01', ft('holiday/present-a-cube', 0.3)], fx: ['Wrap bin', 'SM_TrashCan_Steel_01'], clerk: 'Gift clerk', mat: [0.6, 1.5, -5.1, -4.8] });
AREAS.gift = area(RGI, compose([gift0, gift1, gift2, giftt[0], giftt[1], giftt[2]]));

// ---- Toys and trains, at the east end of the front band: soft animals, cars and nutcrackers on the wall, a train table, a locomotive
// stand and toy tracks on the floor, then the spinners of small toys
var RTO = [6.5, 11.7, -7.4, -3.9];
var toy0 = N(L3, RTO[0] + 0.02, [['Panda wall', GWT, { on: [g1('pets/animal-panda', 0.2), g1('pets/animal-koala', 0.2)] }], ['Bunny wall', GWT, { on: [g1('pets/animal-bunny', 0.2), g1('pets/animal-chick', 0.2)] }],
  ['Polar bear wall', GWT, { on: [g1('pets/animal-polar', 0.2), g1('pets/animal-penguin', 0.2)] }], ['Fox wall', GWT, { on: [g1('pets/animal-fox', 0.2), g1('pets/animal-deer', 0.2)] }],
  ['Toy car wall', GWT, { on: [g1('toy/vehicle-racer', 0.22), g1('toy/vehicle-truck', 0.22)] }], ['Toy truck wall', GWT, { on: [g1('toy/vehicle-monster-truck', 0.22), g1('toy/vehicle-suv', 0.22)] }],
  ['Nutcracker wall', GWT, { on: [g1('holiday/nutcracker', 0.28), g1('holiday/nutcracker', 0.28, GRN)] }]]);
var TZ2 = -5.55;
var toy1 = [
  upl(nm('Train table'), [hi(RTO[0] + 0.15, RTO[0] + 2.35, -5.95, -5.15, 0, 0.36, 0x7a5230), det(RTO[0] + 0.2, RTO[0] + 2.3, -5.9, -5.2, 0.36, 0.38, 0x2f6a45),
    on(ft('holiday/trainset-rail-detailed-straight', 0.42), RTO[0] + 0.7, -5.4, 0.38, 1, 0), on(ft('holiday/trainset-rail-detailed-straight', 0.42), RTO[0] + 1.15, -5.4, 0.38, 1, 0),
    on(ft('holiday/trainset-rail-detailed-straight', 0.42), RTO[0] + 1.6, -5.4, 0.38, 1, 0)]),
  upl(nm('Steam engine stand'), [on(ft('holiday/train-locomotive', 0.55), RTO[0] + 0.7, -5.4, 0.4, 1, 0)]),
  upl(nm('Freight car stand'), [on(ft('holiday/train-wagon', 0.45), RTO[0] + 1.2, -5.4, 0.4, 1, 0), on(ft('holiday/train-wagon-logs', 0.42), RTO[0] + 1.62, -5.4, 0.4, 1, 0)]),
  upl(nm('Rail loop'), [on(ft('holiday/trainset-rail-detailed-corner', 0.42), RTO[0] + 2.0, -5.4, 0.38, 1, Math.PI), on(ft('holiday/trainset-rail-detailed-bend', 0.42), RTO[0] + 0.3, -5.4, 0.38, 1, 0)]),
  upl(nm('Toy sleigh stand'), [pw(PAL, RTO[0] + 3.15, -5.45, 's', { spots: 0, n: 1 }), on(ft('holiday/sled-long', 0.7, RED), RTO[0] + 3.15, -5.45, 0.061, 1, Math.PI / 2), on(ft('holiday/present-a-cube', 0.2), RTO[0] + 3.15, -5.45, 0.2, 1, 0)])
];
var toy2 = N(L3, RTO[0] + 3.85, [['Toy car spinner', SPIN, { on: [g1('toy/vehicle-racer-low', 0.16)] }], ['Puzzle spinner', SPIN]]).concat(S(L4, RTO[0] + 3.1, [['Yo-yo spinner', SPIN], ['Marble spinner', SPIN], ['Ball spinner', SPIN], ['Wind-up spinner', SPIN], ['Toy battery spinner', SPIN]]));
var toyt = tail(RTO, 'front', { a: ['Toy crates', 'SM_Crate_Plastic_01', 3], gold: ['Golden locomotive', 'holiday/train-locomotive', kf('holiday/train-locomotive', 0.5)], cart: ['Toy cart', 'SM_ToolCart_01', ft('holiday/present-b-round', 0.3)], fx: ['Toy bin', 'SM_TrashCan_Steel_01'], clerk: 'Toy clerk',
  mat: [RTO[0] + 3.4, RTO[0] + 4.4, -4.95, -4.6] });
AREAS.xtoy = area(RTO, compose([toy0, toy1, toy2, toyt[0], toyt[1], toyt[2]]));

// ---- Winter wear and sledding, in the wing on the east side: sleds, socks and snowmen along the east wall, a sled stand and a snow pile
// in the middle, the racks of coats, hats and gloves along the wall to Santa's corner
var RWI = [12.4, 18.0, -6.0, 0.6];
var WGX = 18.34;
var wear0 = strip('k', WGX - 0.06, -5.7, [['Sled wall', GWP, { on: [g1('holiday/sled', 0.4), g1('holiday/sled', 0.4, BLU)] }], ['Red sock wall', GWP, { on: [g1('holiday/sock-red', 0.26), g1('holiday/sock-red', 0.26)] }],
  ['Green sock wall', GWP, { on: [g1('holiday/sock-green', 0.26), g1('holiday/sock-green', 0.26)] }], ['Snowman wall', GWP, { on: [g1('holiday/snowman', 0.3), g1('holiday/snowman-hat', 0.3)] }],
  ['Long sled wall', GWP, { on: [g1('holiday/sled-long', 0.46), g1('holiday/sled-long', 0.46, BLU)] }], ['Winter lantern wall', GWP, { on: [g1('holiday/lantern', 0.24, GLD), g1('holiday/lantern', 0.24)] }],
  ['Snow pile wall', GWP, { on: [g1('holiday/snow-pile', 0.3), g1('holiday/snow-pile', 0.3)] }]], { gap: 0.04 });
var wear1 = S(-2.4, 12.9, [['Sled stand', PROMO, { on: [g1('holiday/sled', 0.4), g1('holiday/sled', 0.4, RED)] }], ['Snowman pallet', PAL, { gap: 0.1, free: true, on: [k(ft('holiday/snowman', 0.55), 0, 0, 1, 0.061)] }],
  ['Sock table', PROMO, { gap: 0.1, on: [g1('holiday/sock-red', 0.26), g1('holiday/sock-green', 0.26)] }], ['Sled pallet', PAL, { gap: 0.1, free: true, on: [k(ft('holiday/sled', 0.6, BLU), -0.2, 0, 1, 0.061), k(ft('holiday/sled', 0.6, GLD), 0.2, 0, 1, 0.061)] }],
  ['Hat spinner', SPIN, { gap: 0.1 }]]);
var wear2 = S(-5.95, 13.45, [['Glove wall', GW], ['Scarf wall', GWT], ['Goggle wall', GWP], ['Thermal wall', GWP], ['Boot wall', GW], ['Hand warmer wall', GWP], ['Snow sock wall', GW]]);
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
var weart = tailAt({ a: ['Winter crates', 'SM_Tote_Lidded_01', 2, 17.2, -5.1], lights: [[13.9, -1.1], [16.2, -4.1]], gold: ['Golden sled', 'holiday/sled', 16.6, -0.3, kf('holiday/sled', 0.6)],
  cart: ['Winter cart', 'SM_ToolCart_01', ft('holiday/sled', 0.4), 13.0, 0.1], mat: [16.0, -1.0], stool: [17.0, -1.3], bin: [13.0, -4.9], fx: ['Mitten basket', 'Basket_Hand_Full_01', 13.1, -5.5], clerk: ['Winter clerk', 15.2, -3.4, 'n'] });
AREAS.xwear = area(RWI, compose([wear0, wear1, wear2, weart[0], weart[1], weart[2]]));

// The Santa corner behind the winter wear and the gift wrap counter at the east end of the stockroom are places built a piece at a time
var DOORS = [-3.9, 3.9];
var DOCKS = [-8, 8];
var FRONT_Z = 1.0;
var DECOR = { front: [], stock: [], out: [], side: [], wing: [] };
// the customer restrooms: a block outside the west wall near the front, its door in the wall at z -4.8
var WC = KIT.wc(-12.2, -1, -6.5, -3.1, -4.8);
function flatp(us) {
  return cat.apply(null, us.map(function (u) { return u.piece; }));
}
var PZ = -13.0;
var CH = ['DiningChair_Padded_01'];
var SANTA_X = 15.2;
var WING = {
  rest: {
    rect: [12.4, 18.0, PZ, -6.6],
    visit: [],
    ups: [
      pack(nm('A throne chair and a red rug'), rug(13.4, 17.0, -10.9, -8.5, 0xc8372d), det(13.5, 16.9, -10.8, -8.6, 0.065, 0.075, 0xf0e6d0), { m: 'furn/loungeChair%=c8372d*1', x: SANTA_X, z: -9.9, r: Math.PI, k: 1.5, y: 0.075, flat: 1 }),
      pack(nm('A decorated tree'), on(ft('holiday/tree-decorated', 1.7), 17.0, -12.0, 0, 1, 0), on(ft('holiday/present-a-cube', 0.28), 16.5, -11.5, 0, 1, 0.3)),
      pack(nm('A stone fireplace'), hi(12.8, 14.5, PZ + 0.05, PZ + 0.6, 0, 1.0, 0x8f8a80), hi(13.0, 14.3, PZ + 0.1, PZ + 0.55, 0.25, 0.7, 0x2a2420), on(ft('candle/fire-basket', 0.5), 13.65, PZ + 0.45, 0.02, 1, 0),
        hi(12.7, 14.6, PZ + 0.02, PZ + 0.65, 1.0, 1.12, 0x6b4a2a)),
      pack(nm('A backdrop and string lights'), KIT.bd('board.h_santa', 16.2, PZ + 0.04, 2.5, 0.7, 1.15, 0), lights([[14.0, -11.6], [16.4, -11.6]])),
      pack(nm('A helper elf'), { staff: [SANTA_X + 1.1, -8.7, 'n'] }),
      pack(nm('A pile of presents'), on(ft('holiday/present-a-cube', 0.4), 13.3, -7.4, 0, 1, 0.4), on(ft('holiday/present-b-round', 0.4), 13.8, -7.3, 0, 1, 0), on(ft('holiday/present-a-rectangle', 0.45), 13.6, -7.8, 0, 1, 1.2),
        on(ft('holiday/present-b-rectangle', 0.4), 14.3, -7.5, 0, 1, 0.2)),
      pack(nm('A sleigh'), on(ft('holiday/sled-long', 1.5, RED), 17.1, -8.1, 0, 1, Math.PI / 2), on(ft('holiday/present-a-round', 0.3), 17.1, -8.1, 0.18, 1, 0)),
      pack(nm('A reindeer and a snow pile'), on(ft('holiday/reindeer', 0.9), 17.2, -10.0, 0, 1, Math.PI), on(ft('holiday/snow-pile', 0.7), 17.0, -9.3, 0, 1, 0))
    ]
  },
  lounge: {
    rect: [12.2, 18.2, -19.6, -13.7],
    visit: [],
    ups: [
      pack(nm('A wrap counter'), pw(WORK, 15.2, -18.4, 's', { spots: 0 }), on(ft('holiday/present-a-rectangle', 0.3), 15.0, -18.4, 0.46, 1, 0.2)),
      pack(nm('Rolls of wrapping paper'), hi(12.5, 13.1, -17.9, -17.5, 0, 0.9, 0x8f6a45), hi(12.55, 12.75, -17.85, -17.55, 0.9, 1.2, 0xc8372d), hi(12.78, 12.98, -17.85, -17.55, 0.9, 1.2, 0x2f8f5a), hi(12.85, 13.05, -17.85, -17.55, 0.62, 0.9, 0xe8a21c)),
      pack(nm('A ribbon wall'), pw(GWP, 18.0, -16.6, 'k', { spots: 0 }), pw(GWP, 18.0, -17.7, 'k', { spots: 0 })),
      pack(nm('A second wrap counter'), pw(WORK, 15.2, -15.4, 'n', { spots: 0 }), on(ft('holiday/present-b-cube', 0.3), 15.5, -15.4, 0.46, 1, 0)),
      pack(nm('A box shelf'), pw('SM_Shelving_Wire_Loaded_12', 17.6, -19.2, 's', { spots: 0 }), pw('SM_Shelving_Wire_Loaded_12', 16.9, -19.2, 's', { spots: 0 })),
      pack(nm('A gift wrapper'), { staff: [15.2, -17.5, 'n'] }),
      pack(nm('A bow bin'), pw(PBIN, 13.0, -16.0, 's', { spots: 0 }), on(ft('holiday/present-b-round', 0.2, RED), 13.0, -16.0, 0.5, 1, 0)),
      pack(nm('A tape and tag rack'), pw(SPIN, 13.6, -14.5, 's', { spots: 0 }), pw(SPIN, 14.2, -14.5, 's', { spots: 0 })),
      pack(nm('A second gift wrapper'), { staff: [15.2, -16.2, 's'] }),
      pack(nm('A wrap stool and a mat'), put('Rolling stool', 'ShopStool_Rolling_01', 16.3, -17.0, 's', { spots: 0 }).piece[0], rug(14.2, 16.2, -16.9, -16.3, 0xc9a06a))
    ]
  }
};

var wingGoods = cat(flatp(N(0.55, 14.2, [['Shop mat', GWT, { s: 0, on: [g1('holiday/sled', 0.4), g1('holiday/sled', 0.4, BLU)] }], ['Shop mat', GI, { s: 0 }], ['Shop mat', SPIN, { s: 0 }], ['Shop mat', SPIN, { s: 0 }], ['Shop mat', GIP, { s: 0 }],
  ['Shop mat', GWT, { s: 0, on: [g1('holiday/snowman', 0.3), g1('holiday/snowman-hat', 0.3)] }]], { gap: 0.06, s: 0 })),
  [{ m: 'shop/clothing-rack@7,1>14,2;13,2>8,1;3,1>2,3', x: 13.6, z: -0.9, r: Math.PI, k: 1.1 }, { m: 'shop/clothing-rack@7,1>3,1;13,2>2,2;3,1>4,1', x: 14.4, z: -0.9, r: Math.PI, k: 1.1 }, { m: 'shop/clothing-rack@7,1>10,1;13,2>12,1;3,1>6,1', x: 15.2, z: -0.9, r: Math.PI, k: 1.1 },
    pw('ProduceBin_Round_01', 17.3, -3.2, 's', { spots: 0 }), pw('ProduceBin_Round_01', 17.3, -4.0, 's', { spots: 0 }), on(ft('holiday/sled', 0.5, RED), 17.3, -3.2, 0.45, 1, 0.4), on(ft('holiday/sled', 0.5, BLU), 17.3, -4.0, 0.45, 1, -0.4),
    pw('Gondola_Island_Low_10_Stocked', 15.9, -3.3, 's', { spots: 0 }), pw('Gondola_Island_Low_10_Stocked', 16.5, -3.3, 's', { spots: 0 }),
    rug(13.2, 15.6, -1.4, -0.5, 0xc8e0f0)]);
DECOR.wing = cat(wingGoods, WC.decor, [
  room(12.4, 18.0, -6.3, 0.7, 'cabin'), room(12.4, 18.0, PZ, -6.5, 'cabin'), room(12.2, 18.2, -19.6, -13.7, 'cream'),
  // the wall between the winter wear and Santa's corner, low so the camera sees in, open at a doorway
  KIT.low(13.2, 18.0, -6.45, -6.25)
], [
  // what stands in Santa's corner and at the wrap counter from the first day: a shelf of supplies, crates, plants, a bench
  pw('SM_Shelving_Wire_Loaded_12', 14.4, -12.75, 's', { spots: 0 }), pw('SM_Crate_Plastic_01', 17.5, -10.8, 's', { spots: 0, n: 2 }), pw('WasteBin_01', 12.8, -9.2, 's', { spots: 0 }),
  pw('Planter_Tall_01', 17.5, -12.7, 's', { spots: 0 }), pw('SM_Crate_Plastic_01', 12.7, -18.9, 's', { spots: 0, n: 3 }), rug(14.0, 16.6, -18.4, -17.0, 0x3b6a45),
  pw('DiningBench_01', 14.4, -7.2, 's', { spots: 0 }), pw('Planter_Tall_01', 12.9, -12.2, 's', { spots: 0 }), on(ft('holiday/snow-pile', 0.5), 17.6, -8.0, 0, 1, 0.5),
  pw('Planter_Tall_01', 17.5, -14.3, 's', { spots: 0 })
]);

// what each Checkouts level adds besides tills, as in plan.js: baskets and a pull sled by the door, candy cane bins, racks, a bench
var FRONT = [
  [2, 'pw/Basket_Stack_01', -9.6, FRONT_Z - 0.55, 0], [2, 'pw/Basket_Stack_01', -8.9, FRONT_Z - 0.55, 0], [2, ft('holiday/sled-long', 0.7, RED), -8.0, FRONT_Z - 0.55, Math.PI / 2],
  [4, 'pw/ProduceBin_Round_01', 4.6, FRONT_Z - 0.55, Math.PI], [4, 'pw/ProduceBin_Round_01', 5.4, FRONT_Z - 0.55, Math.PI], [4, 'pw/ProduceBin_Round_01', -4.8, FRONT_Z - 0.55, Math.PI],
  [8, 'pw/SpinnerRack_01_Stocked', 9.0, FRONT_Z - 0.5, Math.PI], [8, 'pw/SpinnerRack_01_Stocked', 9.4, FRONT_Z - 0.5, Math.PI], [8, 'pw/SpinnerRack_01_Stocked', 9.8, FRONT_Z - 0.5, Math.PI],
  [8, 'pw/SpinnerRack_01_Stocked', 10.2, FRONT_Z - 0.5, Math.PI], [10, 'pw/DiningBench_01', -6.9, FRONT_Z - 0.55, Math.PI], [7, 'pw/ServiceDesk_20', 7.8, FRONT_Z - 0.55, Math.PI], [8, 'pw/VendingMachine_Drink_01', 11.0, FRONT_Z - 0.5, Math.PI]
];
// the level 4 bins hold candy canes, drawn with them
[4.6, 5.4, -4.8].forEach(function (cx, i) { FRONT.push([4, ft('holiday/candy-cane-' + (i % 2 ? 'green' : 'red'), 0.4), cx, FRONT_Z - 0.55, 0.4, 0.36]); });
// the centre aisle: three rows of feature tables and dump bins along the front of the hall, kept clear of the checkout bank
var frontRuns = [];
var FR = [PROMO, DUMP, GI, GIP, PROMO, GIL, DUMP, GIP, GI];
var FRG = [[g1('holiday/present-a-cube', 0.22), g1('holiday/present-b-round', 0.22)], [g1('holiday/candy-cane-red', 0.26), g1('holiday/candy-cane-green', 0.26)], [g1('holiday/snowman', 0.26)], [], [g1('holiday/nutcracker', 0.26), g1('holiday/reindeer', 0.26)],
  [], [g1('holiday/sock-red', 0.26), g1('holiday/sock-green', 0.26)], [], [g1('holiday/wreath', 0.3)]];
[[-3.25, 's', 6, -9.4], [-1.5, 'n', 2, -9.4], [-1.45, 's', 2, -9.4], [-3.25, 's', 4, 7.2]].forEach(function (r) {
  var list = FR.map(function (m, i) { return ['Shop mat', m, { on: m === PROMO || m === DUMP ? FRG[i] : [] }]; });
  (r[1] === 'n' ? N : S)(r[0], r[3], list.slice(0, r[2]), { gap: 0.02, s: 0 }).forEach(function (u) { frontRuns = frontRuns.concat(u.piece); });
});
// a freestanding island under the candle and gift departments: a run facing the department's own shelves, a run facing the tills,
// and a rug under the two. They stay clear of the aisles at the doors and of the lane along z -3.8
function isl(x0, w, nrow, srow, rugc) {
  var out = [];
  [[N, -5.0, nrow], [S, -4.95, srow]].forEach(function (r) {
    r[0](r[1], x0, r[2].map(function (q) { return ['Shop mat', q[0], Object.assign({ s: 0 }, q[1])]; }), { gap: 0.06, s: 0 }).forEach(function (u) { out = out.concat(u.piece); });
  });
  out.push(rug(x0 - 0.25, x0 + w + 0.25, -5.75, -4.35, rugc));
  return out;
}
var islands = cat(
  isl(-5.1, 2.9, [[TIER, { on: [g1('candle/candle-multiple', 0.18)] }], [GWP, { on: [g1('candle/lantern-candle', 0.22)] }], [GWP, { on: [g1('candle/candle', 0.16)] }], [DUMP, { on: [g1('candle/candle', 0.16, RED)] }], [TIER, { on: [g1('candle/detail-bowl', 0.2)] }]],
    [[GIL, { on: [g1('candle/candle', 0.16, GRN)] }], [PAL, { free: true, on: [k(ft('candle/fire-basket', 0.45), 0, 0, 1, 0.061)] }], [GI, {}], [GIP, {}]], 0xead3c0),
  isl(2.5, 2.9, [[TIER, { on: [g1('holiday/present-a-cube', 0.2)] }], [GWP, { on: [g1('food/bag', 0.2, RED)] }], [GWP, { on: [g1('holiday/present-b-round', 0.2)] }], [DUMP, { on: [g1('holiday/present-a-rectangle', 0.22)] }], [TIER, { on: [g1('holiday/present-b-cube', 0.2)] }]],
    [[GIL, { on: [g1('holiday/present-a-round', 0.2), g1('holiday/present-b-rectangle', 0.2)] }], [GI, { on: [g1('pw/Basket_Hand_Full_01', 0.24)] }], [GLASS, { on: [g1('food/chocolate', 0.18)] }], [GIP, {}]], 0xcfe0c4));

// what each department has from the first day besides its upgrades, so no department is mostly bare floor: fixtures that suit it, in runs
// that keep the aisles and stay out of the till lane along z -3.8 (nothing in z -4.3 to -3.3)
function fx(face, line, from, list, d) {
  return flatp((face === 'n' ? N : S)(line, from, list.map(function (q) { return ['Shop mat', q[0], Object.assign({ s: 0 }, q[1])]; }), Object.assign({ gap: 0.05, s: 0 }, d)));
}
var fills = cat(
  // trees: a second row of tree racks and stands behind the pallets, lights and stands up front
  fx('n', -12.05, -8.75, [[GW, { on: [g1('holiday/tree-snow-c', 0.3)] }], [GW, { on: [g1('holiday/tree', 0.3)] }], [GW, { on: [g1('holiday/tree-decorated', 0.3)] }], [GWP, {}], [GW, { on: [g1('holiday/tree-snow-a', 0.3)] }]]),
  fx('s', -9.55, RTR[0] + 0.1, [[PROMO, { on: [g1('holiday/lights-colored', 0.3), g1('holiday/lights-green', 0.3)] }], [TIER, { on: [g1('holiday/snow-pile', 0.3)] }], [PBIN, { on: [g1('holiday/tree-snow-b', 0.4)] }], [GIL, { on: [g1('holiday/snowflake-a', 0.22, GLD)] }], [DUMP, { on: [g1('holiday/lights-red', 0.3)] }]]),
  // ornaments: stands of baubles and boxes in front of the wreath wall
  fx('s', -9.55, ROR[0] + 0.1, [[TIER, { on: [g1('food/apple', 0.14, RED), g1('food/apple', 0.14, GLD)] }], [PROMO, { on: [g1('holiday/wreath', 0.3), g1('holiday/snowflake-b', 0.24)] }], [GIL, { on: [g1('holiday/sock-red', 0.26)] }], [DUMP, { on: [g1('holiday/gingerbread-man', 0.22)] }], [GIP, {}]]),
  // candy and baking: bins and a cake stand in front of the cases
  fx('s', -9.55, RCY[0] + 0.1, [[BULK, {}], [TIER, { on: [g1('food/cupcake', 0.14), g1('food/muffin', 0.16)] }], [GIL, { on: [g1('food/cookie', 0.14)] }], [DUMP, { on: [g1('food/lollypop', 0.2)] }], [PROMO, { on: [g1('food/cake', 0.2), g1('food/pie', 0.2)] }], [CHIPS, {}]]),
  fx('n', -12.05, RCY[0] + 0.1, [[GWP, { on: [g1('food/mincemeat-pie', 0.18)] }], [GWP, { on: [g1('food/waffle', 0.18)] }], [GWP, { on: [g1('food/pancakes', 0.18)] }], [GWP, { on: [g1('food/pudding', 0.16)] }], [GWP, { on: [g1('food/sundae', 0.16)] }], [GWP, { on: [g1('food/cherries', 0.14)] }]]),
  // lights: lamp stands and cord reels between the wall and the festival tables
  fx('s', -4.85, RLA[0] + 1.8, [[GIL, { on: [g1('holiday/lantern-hanging', 0.24)] }], [GI, { on: [g1('candle/lantern-glass', 0.22)] }], [PROMO, { on: [k('furn/lampRoundTable*0.7'), k('furn/lampSquareTable*0.7')] }], [DUMP, { on: [g1('holiday/lights-colored', 0.28)] }]]),
  // toys: soft animals in front of the wall and a train set up front
  fx('s', -4.85, RTO[0] + 0.5, [[GI, { on: [g1('pets/animal-panda', 0.22)] }], [GIP, {}], [PROMO, { on: [g1('toy/vehicle-vintage-racer', 0.2), g1('toy/vehicle-speedster', 0.2)] }], [DUMP, { on: [g1('pets/animal-bunny', 0.2), g1('pets/animal-polar', 0.2)] }], [TIER, { on: [g1('pets/animal-penguin', 0.2)] }]]),
  // a floor rug in each department's colour under its fixtures
  [[-11.4, -5.0, -12.9, -9.5, 0xd9c4a0], [-2.9, 2.9, -12.9, -9.5, 0xd8b0a8], [5.0, 11.4, -12.9, -9.5, 0xe9d4b0], [-11.4, -6.7, -6.4, -4.45, 0xe8d8b0], [6.6, 11.4, -6.4, -4.45, 0xb8d4c0]]
    .map(function (r) { return det(r[0], r[1], r[2], r[3], 0.03, 0.045, r[4]); })
);
var westIsland = cat(flatp(N(-2.6, -11.4, [['Shop mat', DUMP, { s: 0, on: [g1('holiday/lights-colored', 0.28)] }], ['Shop mat', PROMO, { s: 0, on: [g1('holiday/lantern', 0.24), g1('candle/candle', 0.16)] }], ['Shop mat', PBIN, { s: 0, on: [g1('holiday/snowflake-c', 0.24)] }]], { gap: 0.06, s: 0 })),
  flatp(S(-2.55, -11.4, [['Shop mat', GIL, { s: 0 }], ['Shop mat', PAL, { s: 0, free: true, on: [k(ft('holiday/tree-snow-a', 0.7), 0, 0, 1, 0.061)] }], ['Shop mat', GIP, { s: 0 }]], { gap: 0.06, s: 0 })), [rug(-11.65, -9.45, -3.5, -1.85, 0xd8c8a8)]);
var eastIsland = cat(flatp(N(-1.5, 8.5, [['Shop mat', PROMO, { s: 0, on: [g1('toy/vehicle-racer', 0.2), g1('holiday/nutcracker', 0.26)] }], ['Shop mat', GI, { s: 0 }], ['Shop mat', DUMP, { s: 0, on: [g1('pets/animal-fox', 0.2)] }], ['Shop mat', GIP, { s: 0 }], ['Shop mat', GIL, { s: 0 }]], { gap: 0.06, s: 0 })),
  flatp(S(-1.45, 8.5, [['Shop mat', GIL, { s: 0, on: [g1('holiday/sled', 0.34)] }], ['Shop mat', PROMO, { s: 0, on: [g1('holiday/snowman', 0.26)] }], ['Shop mat', GI, { s: 0 }], ['Shop mat', DUMP, { s: 0, on: [g1('holiday/sock-green', 0.26)] }], ['Shop mat', GIP, { s: 0 }]], { gap: 0.06, s: 0 })), [rug(8.25, 11.3, -2.4, -1.4, 0xd8c8a8)]);
DECOR.front = cat(frontRuns, islands, westIsland, eastIsland, fills, [
  pw('Planter_Tall_01', -2.9, FRONT_Z - 0.45, 's', { spots: 0 }), pw('Planter_Tall_01', 2.9, FRONT_Z - 0.45, 's', { spots: 0 }),
  on(ft('holiday/tree-decorated', 1.3), -2.9, FRONT_Z - 0.45, 0.5, 1, 0), on(ft('holiday/tree-decorated', 1.3), 2.9, FRONT_Z - 0.45, 0.5, 1, 0),
  { m: 'furn/bench', x: -5.6, z: FRONT_Z - 0.5, r: Math.PI, k: 1.5 }, { m: 'furn/bench', x: 5.8, z: FRONT_Z - 0.5, r: Math.PI, k: 1.5 },
  // window scenes behind the glass, in the gaps between the pieces of the front: a snowman, a sled with a present, a tree, a reindeer and a nutcracker
  on(ft('holiday/snowman', 0.7), -10.75, FRONT_Z - 0.35, 0, 1, 0.3), on(ft('holiday/sled', 0.6, RED), -5.9, FRONT_Z - 0.35, 0, 1, 0.1), on(ft('holiday/present-a-cube', 0.2), -5.9, FRONT_Z - 0.35, 0.12, 1, 0.1),
  on(ft('holiday/tree-decorated', 0.8), -3.8, FRONT_Z - 0.35, 0, 1, 0.5), on(ft('holiday/reindeer', 0.7), 3.7, FRONT_Z - 0.35, 0, 1, -0.4), on(ft('holiday/nutcracker', 0.7), 6.5, FRONT_Z - 0.35, 0, 1, 0.2),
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
// outside: lit trees, planters and benches on the porch, the yard's dumpsters, crates and pallets
DECOR.out = cat([
  { m: 'furn/bench', x: -4.4, z: 1.75, r: Math.PI, k: 1.5 }, { m: 'furn/bench', x: 4.4, z: 1.75, r: Math.PI, k: 1.5 },
  pw('Planter_Tall_01', -3.2, 2.5, 's', { spots: 0 }), pw('Planter_Tall_01', 3.2, 2.5, 's', { spots: 0 }), pw('Planter_Tall_01', -11.4, 2.3, 's', { spots: 0 }), pw('Planter_Tall_01', 11.4, 2.3, 's', { spots: 0 }),
  on(ft('holiday/tree-decorated', 2.3), -3.2, 2.5, 0.48, 1, 0.4), on(ft('holiday/tree-decorated', 2.3), 3.2, 2.5, 0.48, 1, 2.4),
  on(ft('holiday/wreath-decorated', 0.9), -11.4, 2.3, 0.5, 1, 0), on(ft('holiday/wreath-decorated', 0.9), 11.4, 2.3, 0.5, 1, 0),
  pw('Planter_Tall_01', -3.4, -21.0, 's', { spots: 0 }), pw('Planter_Tall_01', 3.4, -21.0, 's', { spots: 0 }),
  pw('SM_Dumpster_01', 11.9, -30.1, 'b', { spots: 0 }), pw('SM_Dumpster_01', 13.2, -30.1, 'b', { spots: 0 }),
  pw('Pallet_01', 17.0, -29.2, 's', { spots: 0 }), pw('PalletLoad_Cases_01', 17.0, -29.2, 's', { spots: 0 }), pw('Pallet_01', 18.6, -29.2, 's', { spots: 0 }), pw('PalletLoad_Water_01', 18.6, -29.2, 's', { spots: 0 }),
  pw('SM_Crate_Plastic_01', -13.2, -25.4, 's', { spots: 0, n: 3 }), pw('SM_Crate_Plastic_01', -12.3, -25.4, 's', { spots: 0, n: 3 })
]);

function cards() {
  var out = { lot: [-10, 20, 3.2, 9.4], dock: [-12, 12, -20.4, -15], hall: [-9, 8, -4.2, 0.4], garden: [19.4, 29.6, -9.2, 0.8], rest: [12.6, 17.8, -12.8, -7.0], lounge: [12.4, 17.6, -19.4, -14.2] };
  [['tree', RTR], ['orn', ROR], ['candy', RCY]].forEach(function (d) {
    var r = d[1];
    out[d[0]] = [r[0] + 0.3, r[1] - 0.2, r[2] + 0.2, -9.6];
  });
  [['lamp', RLA], ['candle', RCA], ['gift', RGI], ['xtoy', RTO]].forEach(function (d) {
    var r = d[1];
    out[d[0]] = [r[0] + 0.2, r[1], -7.5, r[3]];
  });
  out.xwear = [12.6, 18.0, -6.0, 0.4];
  return out;
}

var SHELL_CABIN = {
  kind: 'cabin',
  front: FRONT_Z, back: -13.5, edge: 12, wing: 18.4, sb: -20.5, lane: -17.0,
  nav: {
    grid: [-17.5, -21.5, 156, 92],
    // the hall's walls, the wing's east wall, Santa's corner's back wall, the wall between the winter wear and Santa's corner (open
    // at a doorway), and the doors in the hall's west wall (the restrooms) and east wall (the winter wear)
    walls: [[-12.6, -11.4, -13.5, 1.5], [11.4, 12.6, -13.5, 1.5], [17.8, 19.0, -13.9, 1.5], [12.6, 17.8, -13.9, -13.3], [13.2, 17.8, -6.55, -6.15], [11.9, 12.1, -20.5, -19.0], [11.9, 12.1, -17.6, -13.5]],
    back: [-12.4, 12.4, 99], front: [-12.4, 19.0, 19.0],
    gaps: [[-12.8, -11.2, -5.6, -4.0], [11.2, 12.8, -4.7, -3.1]]
  },
  lot: [3, 9.6], lotX: [-12, 29.4], walks: [0], aisle: 4.95, drive: 29.8, exit: -12.6, road: 30.6, curb: 10.2, yard: -25.0,
  stand: 0, busX: 6.5,
  spots: { lot: [0, 6.4], taxi: [0, 10], dock: [0, -21.4] },
  tags: { hall: [0, 1.3, -1.5], lot: [-4, 0.8, 6.4], taxi: [0, 1.2, 10.2], dock: [0, 1.0, -19.8] },
  garden: { rect: [19.6, 29.4, -9.4, 1.0], gate: 24.5, till: [20.6, 1.55], lane: 25.8, desk: 'pw/Table_Cafe_Round_01',
    // where a visitor stops: at the bench, by the lit tree, at the snowman, by the reindeer
    stops: [[21.0, -2.4, Math.PI], [22.8, -3.0, Math.PI], [27.2, -2.8, Math.PI], [24.6, -3.2, Math.PI]] },
  wingDoor: { out: [11.9, -3.9], in: [12.8, -3.9], bar: false, wc: WC.door },
  bounds: [-30, 30, -34, 14], zoom: [8, 150], fit: 44, turn: Math.PI / 4,
  light: { target: [0, -7], at: [-19, 23, 9], box: [-40, 40, 34, -34] },
  pylon: [-7.2, 9.8],
  site: [[-44, 40, -38, 9.4]],
  nature: {
    zones: [
      { r: [-31, -22, -26, 9.4], tr: ['pine'], t: 12, b: 10, g: 10, f: 8, k: 1.2 },
      { r: [-22, -13.8, -27, -2], tr: ['pine'], t: 10, b: 10, g: 8, f: 4, k: 1.2 },
      { r: [-26, -12.4, 3.4, 9.4], tr: ['pine'], t: 4, b: 10, g: 10, f: 12, k: 0 },
      { r: [19.8, 31, -28, -11.4], tr: ['pine'], t: 10, b: 10, g: 10, f: 8, k: 1.2 },
      { r: [-31, 31, -40, -28], tr: ['pine'], t: 20, b: 8, g: 0, f: 0, k: 0 }
    ],
    clear: [[-14, 30.6, 3, 10.6], [-17.5, -12.4, -8.2, -2], [-14.6, 20.8, -32.2, -20.6], [28.4, 32, -26.6, 10.6], [20, 31.8, -27.6, -22.2]]
  },
  decor: { out: DECOR.out, stock: DECOR.stock }
};

export var HOLIDAY = Object.assign({}, HARDWARE, {
  type: 'holiday',
  shell: SHELL_CABIN,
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
  order: ['orn', 'lamp', 'candle', 'candy', 'tree', 'gift', 'xtoy', 'xwear'],
  wing: WING,
  wc: WC,
  decor: DECOR,
  front: FRONT,
  // the hardware store's own fields are not the lodge's
  yard: undefined,
  svc: undefined,
  run: undefined,
  porch: true,
  floor: [
    { r: [-12, 12, -13.5, 1], finish: 'cabin' },
    { r: [-12, 18.4, -20.5, -13.5], finish: 0xb7b1a4 }
  ],
  tint: { wall: 0xd9b88a },
  entrances: [{ x: 0, w: 4, name: 'sign.h_lodge', basket: [-1.15, 0.3], greeter: [-1.75, 0.25, Math.PI / 2] }],
  laneM: [['pw/KitCab_Base_Door_10', -0.15, -0.85, -Math.PI / 2], ['pw/KitCab_Base_Door_10', -0.15, -0.35, -Math.PI / 2], ['pw/KitCab_Base_Door_10', -0.15, 0.15, -Math.PI / 2],
    ['pw/KitTop_10', -0.15, -0.85, -Math.PI / 2, 0.44], ['pw/KitTop_10', -0.15, -0.35, -Math.PI / 2, 0.44], ['pw/KitTop_10', -0.15, 0.15, -Math.PI / 2, 0.44], ['pw/Register_Classic_01', -0.15, 0.2, -Math.PI / 2, 0.48]],
  wingBoard: 'board.h_winter',
  bankFloor: 0xc9a66a,
  carry: { bag: ['pw/SM_Tote_Lidded_01*0.9', 0.03], basket: ['pw/Basket_Hand_Full_01*1.2', 0.07], plant: ['holiday/present-a-cube*0.6', 0] },
  models: ['pw/KitCab_Base_Door_10', 'pw/KitTop_10', 'pw/Register_Classic_01', 'pw/Basket_Hand_Full_01', 'pw/SM_Tote_Lidded_01', 'pw/Planter_Tall_01',
    'car/sedan', 'car/suv', 'car/van', 'car/delivery', 'roads/construction-cone', 'furn/pottedPlant', 'pw/Table_Cafe_Round_01', 'pw/DiningBench_01', 'pw/CartCorral_Outdoor_30*1.5',
    'pw/ShoppingCart_Nested_3_01*1.5', 'furn/bench', 'nature/flower_redA', 'nature/flower_yellowA', 'nature/flower_purpleA', 'pw/SM_Sack_Stack_01', 'holiday/present-a-cube*0.6',
    // the porch yard and the court behind the stockroom
    'holiday/snow-pile*0.8', 'holiday/snow-pile*1.2', 'holiday/bench*1.0', 'holiday/snowman*1.3', 'holiday/snowman*1.8', 'holiday/snowman-hat*1.3', 'holiday/reindeer*1.5', 'holiday/sled*1.2', 'holiday/sled-long*1.6', 'holiday/lantern-hanging*1.4', 'holiday/tree-decorated*2.0', 'holiday/present-a-cube*1.4', 'holiday/present-b-round*1.4', 'holiday/tree*1.4', 'holiday/tree-snow-a*1.4', 'holiday/tree-snow-b*1.4', 'holiday/tree-snow-c*1.4', 'holiday/tree-snow-a*1.0', 'holiday/tree-snow-b*1.0', 'holiday/tree-snow-c*1.0', 'roads/light-square', 'car/truck-flat']
});
export { AREAS };
