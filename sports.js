// The Main Street Trailhead Lodge as data: a log-and-stone outfitter with the outdoor departments in two bands across the hall, fishing,
// camping and paddling along the back wall, a winter shop in the wing on the east side with a rental room behind it, a stockroom with two
// docks, and a tent yard with a paddling pond beside the lot. Pieces are laid out in runs with the helpers of hardware.js; what the shop
// kits do not have (a tent platform, a putting strip, a canoe rack) is built from boxes and the outdoor kits' models.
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
  SM_Cooler_01: [0.62, 0.396, 0.4],
  SM_Crate_Plastic_01: [0.332, 0.33, 0.33],
  SM_Dumpster_01: [1.82, 1.169, 1.613],
  SM_FireExtinguisher_01: [0.156, 0.13, 0.478],
  SM_FloorMat_01: [0.9, 0.6, 0.036],
  SM_Gondola_Wall_10_Stocked: [1, 0.55, 1.8],
  SM_Gondola_Wall_Peg_10_Stocked: [1, 0.55, 1.8],
  SM_Gondola_Wall_Tall_10_Stocked: [1, 0.55, 2.2],
  SM_IceBin_Bar_075: [0.75, 0.61, 0.935],
  SM_PropaneTank_01: [0.316, 0.316, 0.465],
  SM_Shelving_Wire_Loaded_12: [1.22, 0.47, 1.8],
  SM_Tote_Lidded_01: [0.614, 0.422, 0.352],
  SM_ToolCart_01: [0.78, 0.5, 0.942],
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

// the long side, in the model's own units, of the models of the outdoor kits this store draws, and each kit's scale in the game, so a
// good can be asked for by the length it should have on a shelf
var KL = {
  'nature/tent_smallOpen': 0.666, 'nature/tent_smallClosed': 0.636, 'nature/tent_detailedOpen': 0.875, 'nature/tent_detailedClosed': 0.875, 'nature/canoe': 1.15, 'nature/canoe_paddle': 0.59,
  'nature/campfire_logs': 0.292, 'nature/campfire_stones': 0.541, 'nature/log': 0.71, 'nature/log_large': 1, 'nature/log_stack': 0.71, 'nature/log_stackLarge': 0.71, 'nature/stump_round': 0.371,
  'nature/stump_old': 0.371, 'nature/rock_largeA': 1.015, 'nature/rock_largeC': 1.064, 'nature/rock_smallA': 0.361, 'nature/rock_tallA': 0.983, 'nature/stone_largeA': 1.015, 'nature/stone_smallA': 0.361,
  'nature/sign': 0.3, 'nature/path_wood': 1, 'nature/path_woodEnd': 0.615, 'nature/bridge_woodNarrow': 1.04,
  'surv/tent': 0.561, 'surv/tent-canvas': 0.561, 'surv/tent-canvas-half': 0.561, 'surv/campfire-pit': 0.278, 'surv/campfire-stand': 0.41, 'surv/campfire-fishing-stand': 0.395, 'surv/fish': 0.205,
  'surv/fish-large': 0.307, 'surv/signpost': 0.214, 'surv/signpost-single': 0.209, 'surv/chest': 0.391, 'surv/resource-wood': 0.205, 'surv/tree-log': 1, 'surv/bedroll': 0.608, 'surv/bedroll-packed': 0.26,
  'surv/bottle-large': 0.144, 'surv/bottle': 0.154, 'surv/barrel': 0.344, 'surv/barrel-open': 0.344, 'surv/bucket': 0.192, 'surv/tool-pickaxe': 0.24, 'surv/tool-axe': 0.256, 'surv/tool-shovel': 0.29,
  'golf/ball-blue': 0.07, 'golf/ball-green': 0.07, 'golf/ball-red': 0.07, 'golf/club-red': 1.05, 'golf/club-blue': 1.05, 'golf/club-green': 1.05, 'golf/flag-red': 1.025, 'golf/flag-blue': 1.025,
  'golf/flag-green': 1.025, 'golf/flag-large-red': 1.025, 'golf/hole-round': 1, 'golf/straight': 1, 'golf/windmill': 1.204, 'golf/castle': 1, 'golf/bump': 1, 'golf/ramp': 1, 'golf/hill-round': 1,
  'skate/half-pipe-low': 1, 'skate/obstacle-box-grind': 1, 'skate/obstacle-box': 1, 'skate/rail-low': 1, 'skate/ramp': 1, 'skate/steps': 1, 'skate/scooter': 0.688, 'skate/skateboard': 0.69,
  'skate/plank': 1, 'skate/pallet': 0.5,
  'water/boat-row-small': 2.749, 'water/boat-row-large': 2.852, 'water/boat-fishing-small': 3.87, 'water/buoy': 1.844, 'water/buoy-flag': 2.718,
  'holiday/sled': 1, 'holiday/snowman': 1.103, 'holiday/lantern': 1.737, 'holiday/sock-red': 0.623, 'holiday/sock-green': 0.623, 'holiday/reindeer': 1, 'holiday/nutcracker': 1,
  'pets/animal-fish': 1.776, 'food/pan': 0.762, 'food/pot': 0.822, 'food/frying-pan': 1.022, 'food/mug': 0.344, 'food/pot-stew': 0.822, 'food/plate': 0.892, 'food/cutting-board': 0.82,
  'car/wheel-default': 0.6, 'tool/bolt-l': 1
};
var KSC = { nature: 1.4, golf: 0.45, food: 0.5, pets: 0.08, tool: 0.03, car: 0.47 };
// a ref asked for by its longest side in game units, tinted when a colour is given
var AUTO = { 'nature/log': '9a6a3c', 'nature/log_large': '9a6a3c', 'nature/log_stack': '9a6a3c', 'nature/log_stackLarge': '9a6a3c', 'nature/stump_round': '8a5a2e', 'nature/stump_old': '8a5a2e',
  'nature/rock_largeA': '8f8f88', 'nature/rock_largeC': '8f8f88', 'nature/rock_smallA': '8f8f88', 'nature/rock_tallA': '8f8f88', 'nature/stone_largeA': '8f8f88', 'nature/stone_smallA': '8f8f88',
  'nature/bridge_woodNarrow': '9a6a3c', 'nature/path_wood': '9a6a3c', 'nature/sign': '9a6a3c', 'nature/campfire_logs': '6e4a28', 'nature/campfire_stones': '8f8f88' };
function ft(ref, len, tint) {
  var kit = ref.split('/')[0];
  tint = tint || AUTO[ref];
  if (!KL[ref]) throw new Error('no size for ' + ref);
  var s = len / ((KSC[kit] || 1) * KL[ref]);
  return ref + (tint ? '%=' + tint : '') + '*' + (+s.toFixed(3));
}

// The hall is 24 wide and 14.5 deep, as the toy barn's. The back band holds fishing, camping and paddling side by side with the stock
// doors between them, each with a run along the back wall and two rows in front of it; the front band holds golf, trail, camp kitchen and
// skate in two back to back runs. The winter shop is in the wing. Every run faces the front, so shoppers walk the aisles between the rows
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
// a piece run: extra entries added to each piece of a strip from where it stands
function deco(list, f) {
  list.forEach(function (u, i) {
    f(u.at, i, u).forEach(function (e) { u.piece.push(e); });
  });
  return list;
}
// a piece from a model and its goods: a wall or a gondola of a run
function run(line, from, list, d, front) {
  return (front ? N : S)(line, from, list, d);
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
var GR = 'SM_GardenTools_Rack_01';
var BB = 'SM_Workbench_Backboard_01';
var ICE = 'SM_IceBin_Bar_075';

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
  return [
    [SIGN, put(s.a[0], s.a[1], xr, za, 's', { spots: 0, n: s.a[2] }), lights([[r[0] + 1.3, zl], [r[1] - 1.3, zl]]), gold(s.gold[0], s.gold[1], xr, zg, s.gold[2]),
      floorSet(s.cart[0], [pw(s.cart[1], xr, zc, 's', { spots: 0 }), on(s.cart[2], xr, zc, 0.4, 1, 0)])],
    back ? [up(nm('Shop mat'), rug(mt[0], mt[1], mt[2], mt[3], 0x5b3b22), det(mt[0] + 0.05, mt[1] - 0.05, mt[2] + 0.04, mt[3] - 0.04, 0.065, 0.075, 0xc9a06a), det(mt[0] + 0.12, mt[1] - 0.12, mt[2] + 0.09, mt[3] - 0.09, 0.075, 0.082, 0x7a5230)), put('Fire extinguisher', EXT, xr - 0.25, -13.38, 's', { spots: 0, y: 0.7 }),
      put('Wall clock', 'ShopClock_01', mid, -13.4, 's', { spots: 0, y: 1.05 }), put(s.fx[0], s.fx[1], xr, -9.8, 's', { spots: 0 })]
      : [up(nm('Shop mat'), rug(mt[0], mt[1], mt[2], mt[3], 0x5b3b22), det(mt[0] + 0.05, mt[1] - 0.05, mt[2] + 0.04, mt[3] - 0.04, 0.065, 0.075, 0xc9a06a), det(mt[0] + 0.12, mt[1] - 0.12, mt[2] + 0.09, mt[3] - 0.09, 0.075, 0.082, 0x7a5230)), put('Rolling stool', 'ShopStool_Rolling_01', r[0] + 0.3, zs, 's', { spots: 0 }),
        put('Steel bin', 'SM_TrashCan_Steel_01', r[0] + 0.8, zs, 's', { spots: 0 }), put(s.fx[0], s.fx[1], r[0] + 1.3, zs, 's', { spots: 0 })],
    [staff(s.clerk, xr, back ? -11.1 : -5.55, 'k'), HELP]
  ];
}
// the golden show piece on a low plinth
function gold(name, ref, x, z, kk) {
  var base = hi(x - 0.25, x + 0.25, z - 0.2, z + 0.2, 0, 0.1, 0xf1e6cf);
  return up(nm(name), { sign: 'gold' }, base, { m: ref + '%=gold', x: x, z: z, r: 0, k: kk || 1, y: 0.1, flat: 1 });
}

// the colours of tents, boats and gear
var TC = ['d9482e', 'e8a21c', '2f8f5a', '2f6fd0', '8a4fbf', 'f06a3a', '1f9fa8', 'c8372d'];
function tc(i) {
  return TC[i % TC.length];
}
// a solid timber box and a flat one
var WOOD = 0xb07a45;
var DARK = 0x6b4a2a;
// the scale a model needs to have a longest side of len game units
function kf(ref, len) {
  return +(len / ((KSC[ref.split('/')[0]] || 1) * KL[ref])).toFixed(3);
}
// a good lying or standing on a piece of a strip, by the length it should have
function g1(ref, len, tint) {
  return k(ft(ref, len, tint));
}

// ---- Camping, in the middle of the back band: sleeping bags, lanterns, hatchets and the other small things on the back wall, a tent
// platform in the middle with a tent added at a time, then the gondolas of bedrolls, lanterns and camp stoves in front of it
var RCM = [-3.0, 3.0, -13.44, -9.3];
var camp0 = S(L0, RCM[0] + 0.02, [['Sleeping bag wall', GWP, { on: [g1('surv/bedroll-packed', 0.18), g1('surv/bedroll-packed', 0.18, 'd9482e')] }],
  ['Lantern wall', GWP, { on: [g1('holiday/lantern', 0.22), g1('holiday/lantern', 0.22)] }], ['Hatchet wall', GWP, { on: [g1('surv/tool-axe', 0.2), g1('surv/tool-axe', 0.2)] }],
  ['Camp shovel wall', GWP, { on: [g1('surv/tool-shovel', 0.26), g1('surv/tool-shovel', 0.26)] }], ['Water bottle wall', GWP, { on: [g1('surv/bottle-large', 0.14), g1('surv/bottle-large', 0.14, '2f6fd0')] }],
  ['Camp bucket wall', GWP, { on: [g1('surv/bucket', 0.17), g1('surv/bucket', 0.17)] }], ['Trail marker wall', GWP, { on: [g1('nature/sign', 0.2), g1('surv/signpost-single', 0.22)] }]]);
var TP = { x0: -2.3, x1: 2.3, z0: -11.98, z1: -10.88, y: 0.14 };
function tent(ref, x, len, rot, tint) {
  return on(ft(ref, len, tint), x, (TP.z0 + TP.z1) / 2, TP.y, 1, rot || 0);
}
var camp1 = [
  upl(nm('Tent platform'), [hi(TP.x0, TP.x1, TP.z0, TP.z1, 0, TP.y, WOOD)].concat([[TP.x0 + 0.1, TP.z0 + 0.1], [TP.x1 - 0.1, TP.z0 + 0.1], [TP.x0 + 0.1, TP.z1 - 0.1], [TP.x1 - 0.1, TP.z1 - 0.1]]
    .map(function (c) { return det(c[0] - 0.04, c[0] + 0.04, c[1] - 0.04, c[1] + 0.04, TP.y, TP.y + 0.05, DARK); }), [det(TP.x0 + 0.1, TP.x1 - 0.1, TP.z1 - 0.03, TP.z1 + 0.01, 0.02, TP.y - 0.02, 0x8a5a2e)])),
  upl(nm('Green cabin tent'), [tent('nature/tent_detailedClosed', -1.45, 0.9, 0, '2f8f5a')]),
  upl(nm('Red family tent'), [tent('nature/tent_detailedOpen', -0.4, 0.9, 0, 'd9482e')]),
  upl(nm('Yellow dome tent'), [tent('nature/tent_smallOpen', 0.6, 0.78, 0, 'e8a21c')]),
  upl(nm('Blue pup tent'), [tent('nature/tent_smallClosed', 1.55, 0.74, 0, '2f6fd0')])
];
var camp2 = S(L2, RCM[0] + 0.02, [['Bedroll gondola', GIL, { on: [g1('surv/bedroll-packed', 0.2), g1('surv/bedroll-packed', 0.2, '2f6fd0')] }], ['Lantern gondola', GI, { on: [g1('holiday/lantern', 0.24)] }],
  ['Campfire kit pegs', GIP, { on: [g1('surv/campfire-pit', 0.2)] }], ['Firewood gondola', GIL, { on: [g1('surv/resource-wood', 0.2), g1('surv/resource-wood', 0.2)] }],
  ['Camp chair gondola', GI, { on: [['pw/SM_FoldingChair_01', 0, 0, 1.2]] }], ['Camp stove spinner', SPIN, { on: [g1('surv/campfire-stand', 0.2)] }], ['Sleeping pad spinner', SPIN, { on: [g1('surv/bedroll', 0.2)] }]]);
var campt = tail(RCM, 'back', { a: ['Camp crates', 'SM_Crate_Plastic_01', 3], gold: ['Golden tent', 'surv/tent-canvas', kf('surv/tent-canvas', 0.5)], cart: ['Camp cart', 'SM_ToolCart_01', ft('surv/bedroll-packed', 0.3)], fx: ['Camp supply bin', 'SM_Crate_Plastic_01'], clerk: 'Camping clerk' });
AREAS.camp = area(RCM, compose([camp0, camp1, camp2, campt[0], campt[1], campt[2]]));

// ---- Fishing, at the west end of the back band: fish and buoys on the wall, boats on pallets, a catch table and a bait barrel, then
// the gondolas of tackle in front
var RFS = [-11.6, -4.8, -13.44, -9.3];
var fish0 = S(L0, RFS[0] + 0.02, [['Trout wall', GWP, { on: [g1('surv/fish', 0.2), g1('surv/fish', 0.2, '8fb3d9')] }], ['Big catch wall', GWP, { on: [g1('surv/fish-large', 0.24), g1('surv/fish-large', 0.24, 'e8a21c')] }],
  ['Perch wall', GWP, { on: [g1('pets/animal-fish', 0.22), g1('pets/animal-fish', 0.22)] }], ['Buoy wall', GWP, { on: [g1('water/buoy', 0.22), g1('water/buoy', 0.22)] }],
  ['Flag buoy wall', GWP, { on: [g1('water/buoy-flag', 0.26), g1('water/buoy-flag', 0.26)] }], ['Bait bucket wall', GWP, { on: [g1('surv/bucket', 0.17), g1('surv/bucket', 0.17, '2f6fd0')] }],
  ['Tackle chest wall', GWP, { on: [g1('surv/chest', 0.2), g1('surv/chest', 0.2, '2f8f5a')] }]]);
var fish1 = S(L1, RFS[0] + 0.02, [['Rowboat display', PAL, { free: true, n: 2, on: [k(ft('water/boat-row-small', 1.0, 'c8372d'), 0, 0, 1, 0.061)] }],
  ['Fishing boat display', PAL, { gap: 0.1, free: true, n: 2, on: [k(ft('water/boat-fishing-small', 1.0), 0, 0, 1, 0.061)] }],
  ['Bait barrel table', PROMO, { gap: 0.1, on: [g1('surv/barrel-open', 0.22), g1('surv/bucket', 0.17)] }], ['Catch of the day table', PROMO, { gap: 0.1, on: [g1('surv/fish-large', 0.24), g1('surv/fish', 0.2), g1('surv/fish', 0.2, 'e8a21c')] }],
  ['Fish stand', PAL, { gap: 0.1, free: true, on: [k(ft('surv/campfire-fishing-stand', 0.5), -0.13, 0, 1, 0.061), k(ft('surv/fish-large', 0.3, 'e8a21c'), 0.15, 0.08, 1, 0.061), k(ft('surv/fish', 0.22), 0.15, -0.12, 1, 0.061)] }]]);
var fish2 = S(L2, RFS[0] + 0.02, [['Tackle gondola', GI], ['Lure gondola', GIL, { on: [g1('surv/fish', 0.2), g1('surv/fish', 0.2, 'e8a21c')] }], ['Reel pegs', GIP], ['Hook pegs', GIP],
  ['Bait gondola', GIL, { on: [g1('surv/bucket', 0.17)] }], ['Fishing line spinner', SPIN], ['Fly spinner', SPIN, { on: [g1('surv/fish', 0.2, '8fb3d9')] }]]);
var fisht = tail(RFS, 'back', { a: ['Tackle totes', 'SM_Tote_Lidded_01', 2], gold: ['Golden trout', 'surv/fish-large', kf('surv/fish-large', 0.4)], cart: ['Bait cart', 'SM_ToolCart_01', ft('surv/bucket', 0.2)], fx: ['Bait bucket', 'SM_Bucket_01'], clerk: 'Fishing clerk' });
AREAS.angler = area(RFS, compose([fish0, fish1, fish2, fisht[0], fisht[1], fisht[2]]));

// ---- Paddle, at the east end of the back band: paddles, buoys and dry barrels on the wall, canoes and boats on timber racks, then the
// gondolas of paddles and dry bags
var RPD = [4.8, 11.6, -13.44, -9.3];
var pad0 = S(L0, RPD[0] + 0.02, [['Paddle wall', GWP, { on: [g1('nature/canoe_paddle', 0.3), g1('nature/canoe_paddle', 0.3, 'd9482e')] }], ['Dry barrel wall', GWP, { on: [g1('surv/barrel', 0.2), g1('surv/barrel', 0.2, '2f6fd0')] }],
  ['Dock buoy wall', GWP, { on: [g1('water/buoy', 0.22, 'e8a21c'), g1('water/buoy', 0.22)] }], ['Marker flag wall', GWP, { on: [g1('water/buoy-flag', 0.26), g1('water/buoy-flag', 0.26)] }],
  ['Bailer wall', GWP, { on: [g1('surv/bucket', 0.17, 'e8a21c'), g1('surv/bucket', 0.17)] }], ['Dock sign wall', GWP, { on: [g1('nature/sign', 0.2), g1('nature/sign', 0.2)] }],
  ['Oar wall', GWP, { on: [g1('nature/canoe_paddle', 0.34, '8a5a2e'), g1('nature/canoe_paddle', 0.34, '8a5a2e')] }]]);
// a rack of two timber cradles with a boat laid in them, along x
function rack(x, len, ref, tint, y) {
  var z = L1 + 0.5;
  var h = 0.22;
  return [hi(x - len * 0.32, x - len * 0.32 + 0.08, z - 0.2, z + 0.2, 0, h, DARK), hi(x + len * 0.32 - 0.08, x + len * 0.32, z - 0.2, z + 0.2, 0, h, DARK),
    det(x - len * 0.32, x + len * 0.32, z - 0.24, z - 0.2, 0.08, h - 0.04, WOOD), det(x - len * 0.32, x + len * 0.32, z + 0.2, z + 0.24, 0.08, h - 0.04, WOOD),
    on(ft(ref, len, tint), x, z, y === undefined ? h : y, 1, Math.PI / 2)];
}
var PX = RPD[0] + 0.6;
var pad1 = [['Red canoe rack', 'nature/canoe', 'd9482e', 1.2], ['Green canoe rack', 'nature/canoe', '2f8f5a', 1.2], ['Blue canoe rack', 'nature/canoe', '2f6fd0', 1.2], ['Yellow canoe rack', 'nature/canoe', 'e8a21c', 1.2],
  ['Rowboat rack', 'water/boat-row-small', 'c8372d', 1.15]].map(function (r, i) { return upl(nm(r[0]), rack(PX + i * 1.22, r[3], r[1], r[2])); });
var pad2 = S(L2, RPD[0] + 0.02, [['Paddle gondola', GIL, { on: [g1('nature/canoe_paddle', 0.3, 'd9482e')] }], ['Dry bag gondola', GI], ['Paddle gear pegs', GIP], ['Buoy gondola', GIL, { on: [g1('water/buoy', 0.22)] }],
  ['Rope pegs', GIP], ['Barrel gondola', GIL, { on: [g1('surv/barrel-open', 0.22)] }], ['Paddle spinner', SPIN, { on: [g1('nature/canoe_paddle', 0.3)] }]]);
var padt = tail(RPD, 'back', { a: ['Paddle crates', 'SM_Crate_Plastic_01', 3], gold: ['Golden canoe', 'nature/canoe', kf('nature/canoe', 0.6)], cart: ['Paddle cart', 'SM_ToolCart_01', ft('nature/canoe_paddle', 0.35)], fx: ['Paddle bucket', 'SM_Bucket_01'], clerk: 'Paddle clerk' });
AREAS.paddle = area(RPD, compose([pad0, pad1, pad2, padt[0], padt[1], padt[2]]));

// ---- Golf, at the west end of the front band: clubs, balls and flags on the wall, a putting green with a hole and a flag, then
// the practice hole obstacles of a short course
var RGO = [-11.7, -6.5, -7.4, -3.9];
var golf0 = N(L3, RGO[0] + 0.02, [['Driver wall', GWT, { on: [k('golf/club-red*1.2'), k('golf/club-red*1.2')] }], ['Iron wall', GWT, { on: [k('golf/club-blue*1.2'), k('golf/club-blue*1.2')] }],
  ['Wedge wall', GWT, { on: [k('golf/club-green*1.2'), k('golf/club-green*1.2')] }], ['Putter wall', GWT, { on: [k('golf/club-blue*1'), k('golf/club-red*1')] }],
  ['Golf ball wall', GWT, { on: [g1('golf/ball-blue', 0.1), g1('golf/ball-red', 0.1), g1('golf/ball-green', 0.1)] }], ['Flag wall', GWT, { on: [k('golf/flag-red*1.2'), k('golf/flag-blue*1.2')] }],
  ['Practice ball wall', GWT, { on: [g1('golf/ball-green', 0.1), g1('golf/ball-red', 0.1)] }]]);
var GZ = [-5.75, -5.0];
var golf1 = [
  upl(nm('Putting green'), [det(RGO[0] + 0.25, RGO[0] + 4.2, GZ[0], GZ[1], 0.03, 0.06, 0x4fae45), det(RGO[0] + 0.25, RGO[0] + 4.2, GZ[1] - 0.04, GZ[1], 0.03, 0.08, 0xe8e0c8),
    det(RGO[0] + 0.25, RGO[0] + 4.2, GZ[0], GZ[0] + 0.04, 0.03, 0.08, 0xe8e0c8)]),
  upl(nm('Practice hole'), [on('golf/hole-round*' + kf('golf/hole-round', 0.34), RGO[0] + 1.0, (GZ[0] + GZ[1]) / 2, 0.06, 1, 0), on('golf/flag-red*0.9', RGO[0] + 1.0, (GZ[0] + GZ[1]) / 2, 0.06, 1, 0)]),
  upl(nm('Windmill hole'), [on('golf/windmill*' + kf('golf/windmill', 0.62), RGO[0] + 2.0, (GZ[0] + GZ[1]) / 2, 0.06, 1, 0)]),
  upl(nm('Castle hole'), [on('golf/castle*' + kf('golf/castle', 0.55), RGO[0] + 3.0, (GZ[0] + GZ[1]) / 2, 0.06, 1, 0)]),
  upl(nm('Putting hill'), [on('golf/hill-round*' + kf('golf/hill-round', 0.55), RGO[0] + 3.85, (GZ[0] + GZ[1]) / 2, 0.06, 1, 0), on('golf/ball-red*2', RGO[0] + 3.85, (GZ[0] + GZ[1]) / 2, 0.2, 1, 0)])
];
var golf2 = N(L3, RGO[0] + 3.85, [['Club grip spinner', SPIN, { on: [k('golf/club-red*0.7')] }], ['Golf glove spinner', SPIN]])
  .concat(S(L4, RGO[0] + 3.1, [['Golf tee spinner', SPIN, { on: [g1('golf/ball-red', 0.1)] }], ['Ball marker spinner', SPIN], ['Scorecard spinner', SPIN], ['Golf towel spinner', SPIN], ['Sleeve of balls spinner', SPIN, { on: [g1('golf/ball-blue', 0.1)] }]]));
var golft = tail(RGO, 'front', { a: ['Golf crates', 'SM_Crate_Plastic_01', 3], gold: ['Golden club', 'golf/club-red', 1.8], cart: ['Golf cart', 'SM_ToolCart_01', 'golf/club-blue*0.8'], fx: ['Golf bag bin', 'SM_TrashCan_Steel_01'], clerk: 'Golf clerk',
  mat: [RGO[0] + 4.3, RGO[0] + 5.0, -5.5, -4.9] });
AREAS.golf = area(RGO, compose([golf0, golf1, golf2, golft[0], golft[1], golft[2]]));

// ---- Hiking and trail, next to golf: signposts, pickaxes and bottles on the wall, boulders, logs and a footbridge on the floor,
// then the spinners of small trail things
var RTL = [-5.6, -0.4, -7.4, -3.9];
var trail0 = N(L3, RTL[0] + 0.02, [['Trail sign wall', GWT, { on: [k('surv/signpost*0.9'), k('surv/signpost-single*0.9')] }], ['Pickaxe wall', GWT, { on: [g1('surv/tool-pickaxe', 0.22), g1('surv/tool-pickaxe', 0.22)] }],
  ['Trail bottle wall', GWT, { on: [g1('surv/bottle-large', 0.14, 'd9482e'), g1('surv/bottle-large', 0.14, '2f8f5a')] }], ['Trail bedroll wall', GWT, { on: [g1('surv/bedroll', 0.3), g1('surv/bedroll', 0.3, '2f6fd0')] }],
  ['Walking stick wall', GWT, { on: [g1('surv/resource-wood', 0.2), g1('surv/resource-wood', 0.2)] }], ['Trail lantern wall', GWT, { on: [g1('holiday/lantern', 0.24, 'e8a21c')] }],
  ['Trail map board wall', GWT, { on: [g1('nature/sign', 0.2), g1('nature/sign', 0.2)] }]]);
var trail1 = S(L4, RTL[0] + 0.02, [['Boulder display', PAL, { free: true, on: [k(ft('nature/rock_largeC', 0.75), 0, 0, 1, 0.061)] }], ['Log bench', PAL, { gap: 0.03, free: true, on: [k(ft('nature/log_large', 0.58), 0, 0, 1, 0.061)] }],
  ['Stump seats', PAL, { gap: 0.03, free: true, on: [k(ft('nature/stump_round', 0.34), -0.25, 0, 1, 0.061), k(ft('nature/stump_old', 0.34), 0.25, 0, 1, 0.061)] }],
  ['Footbridge', PAL, { gap: 0.03, free: true, on: [k(ft('nature/bridge_woodNarrow', 0.58), 0, 0, 1, 0.061)] }], ['Trail cairn', PAL, { gap: 0.03, free: true, on: [k(ft('nature/stone_smallA', 0.4), -0.1, 0, 1, 0.061), k(ft('nature/stone_smallA', 0.3), 0.1, 0, 1, 0.19)] }]]);
var trail2 = N(L3, RTL[0] + 3.85, [['Whistle spinner', SPIN], ['Compass spinner', SPIN]]).concat(S(L4, RTL[0] + 3.32, [['Trail snack spinner', SPIN], ['Bug spray spinner', SPIN], ['Trail sock spinner', SPIN, { on: [g1('holiday/sock-green', 0.2)] }], ['Rain poncho spinner', SPIN], ['Trail rope spinner', SPIN]], { gap: 0 }));
var trailt = tail(RTL, 'front', { a: ['Trail crates', 'SM_Crate_Plastic_01', 3], gold: ['Golden boulder', 'nature/rock_largeC', kf('nature/rock_largeC', 0.5)], cart: ['Trail cart', 'SM_ToolCart_01', ft('nature/log', 0.35)], fx: ['Trail bin', 'SM_TrashCan_Steel_01'], clerk: 'Trail clerk', mat: [-1.8, -0.9, -5.1, -4.8] });
AREAS.trail = area(RTL, compose([trail0, trail1, trail2, trailt[0], trailt[1], trailt[2]]));

// ---- Camp kitchen and coolers: pans, pots and mugs on the wall, coolers, an ice bin, a camp stove table and propane tanks
var RCK = [0.4, 5.6, -7.4, -3.9];
var cook0 = N(L3, RCK[0] + 0.02, [['Pan wall', GWT, { on: [g1('food/pan', 0.22), g1('food/pan', 0.22)] }], ['Frying pan wall', GWT, { on: [g1('food/frying-pan', 0.24), g1('food/frying-pan', 0.24)] }],
  ['Pot wall', GWT, { on: [g1('food/pot', 0.2), g1('food/pot', 0.2)] }], ['Stew pot wall', GWT, { on: [g1('food/pot-stew', 0.22), g1('food/pot-stew', 0.22)] }], ['Mug wall', GWT, { on: [g1('food/mug', 0.12), g1('food/mug', 0.12), g1('food/mug', 0.12)] }],
  ['Plate wall', GWT, { on: [g1('food/plate', 0.2), g1('food/plate', 0.2)] }], ['Cutting board wall', GWT, { on: [g1('food/cutting-board', 0.22), g1('food/cutting-board', 0.22)] }]]);
var cook1 = S(L4, RCK[0] + 0.02, [['Cooler row', 'SM_Cooler_01', { n: 3 }], ['Cooler pallet', PAL, { gap: 0.03, free: true, on: [['pw/SM_Cooler_01', -0.15, -0.12, 1, 0.061], ['pw/SM_Cooler_01', 0.15, -0.12, 1, 0.061], ['pw/SM_Cooler_01', 0, 0.14, 1, 0.061]] }],
  ['Ice bin', 'SM_IceBin_Bar_075', { gap: 0.03 }], ['Camp stove table', WORK, { gap: 0.03, on: [g1('surv/campfire-stand', 0.3), g1('food/pot', 0.2)] }], ['Propane tanks', 'SM_PropaneTank_01', { gap: 0.03, n: 3 }]]);
var cook2 = N(L3, RCK[0] + 3.85, [['Mug spinner', SPIN, { on: [g1('food/mug', 0.14)] }], ['Spice spinner', SPIN]]).concat(S(L4, RCK[0] + 3.32, [['Fire starter spinner', SPIN], ['Camp utensil spinner', SPIN], ['Water filter spinner', SPIN], ['Drink mix spinner', SPIN], ['Camp plate spinner', SPIN, { on: [g1('food/plate', 0.2)] }]], { gap: 0 }));
var cookt = tail(RCK, 'front', { a: ['Cooler crates', 'SM_Crate_Plastic_01', 3], gold: ['Golden cooler', 'pw/SM_Cooler_01', 1], cart: ['Cooler cart', 'SM_ToolCart_01', ft('food/pot', 0.3)], fx: ['Ice bucket', 'SM_Bucket_01'], clerk: 'Camp kitchen clerk', mat: [0.6, 1.5, -5.1, -4.8] });
AREAS.cooler = area(RCK, compose([cook0, cook1, cook2, cookt[0], cookt[1], cookt[2]]));

// ---- Skate, at the east end of the front band: boards, scooters and wheels on the wall, a low half pipe, a grind box, a rail, steps
// and a kicker
var RSK = [6.5, 11.7, -7.4, -3.9];
var skate0 = N(L3, RSK[0] + 0.02, [['Skateboard wall', GWT, { on: [g1('skate/skateboard', 0.3), g1('skate/skateboard', 0.3, 'd9482e')] }], ['Longboard wall', GWT, { on: [g1('skate/skateboard', 0.4, '2f6fd0'), g1('skate/skateboard', 0.4, 'e8a21c')] }],
  ['Scooter wall', GWT, { on: [g1('skate/scooter', 0.3), g1('skate/scooter', 0.3, 'd9482e')] }], ['Plank deck wall', GWT, { on: [g1('skate/plank', 0.3), g1('skate/plank', 0.3, '8a5a2e')] }],
  ['Wheel wall', GWT, { on: [g1('car/wheel-default', 0.14), g1('car/wheel-default', 0.14)] }], ['Pallet deck wall', GWT, { on: [g1('skate/pallet', 0.2), g1('skate/pallet', 0.2)] }],
  ['Bolt wall', GWT, { on: [g1('tool/bolt-l', 0.12)] }]]);
var SKZ = -5.7;
var skate1 = [
  upl(nm('Half pipe'), [on('skate/half-pipe-low*' + kf('skate/half-pipe-low', 1.15), RSK[0] + 0.7, SKZ, 0, 1, Math.PI)]),
  upl(nm('Grind box'), [on('skate/obstacle-box-grind*' + kf('skate/obstacle-box-grind', 0.8), RSK[0] + 1.9, SKZ, 0, 1, Math.PI / 2)]),
  upl(nm('Grind rail'), [on('skate/rail-low*' + kf('skate/rail-low', 0.9), RSK[0] + 2.7, SKZ, 0, 1, Math.PI / 2)]),
  upl(nm('Skate steps'), [on('skate/steps*' + kf('skate/steps', 0.6), RSK[0] + 3.5, SKZ, 0, 1, Math.PI)]),
  upl(nm('Kicker ramp'), [on('skate/ramp*' + kf('skate/ramp', 0.6), RSK[0] + 4.3, SKZ, 0, 1, Math.PI)])
];
var skate2 = N(L3, RSK[0] + 3.85, [['Grip tape spinner', SPIN], ['Bearing spinner', SPIN]]).concat(S(L4, RSK[0] + 3.1, [['Sticker spinner', SPIN], ['Skate tool spinner', SPIN, { on: [g1('tool/bolt-l', 0.12)] }], ['Wax spinner', SPIN], ['Wrist guard spinner', SPIN], ['Skate lace spinner', SPIN]]));
var skatet = tail(RSK, 'front', { a: ['Skate crates', 'SM_Crate_Plastic_01', 3], gold: ['Golden skateboard', 'skate/skateboard', kf('skate/skateboard', 0.5)], cart: ['Skate cart', 'SM_ToolCart_01', ft('skate/skateboard', 0.4)], fx: ['Skate bin', 'SM_TrashCan_Steel_01'], clerk: 'Skate clerk',
  mat: [RSK[0] + 1.2, RSK[0] + 2.4, -4.95, -4.55] });
AREAS.skate = area(RSK, compose([skate0, skate1, skate2, skatet[0], skatet[1], skatet[2]]));

// ---- Winter sports, in the wing on the east side: sleds, socks and snowmen along the east wall, a sled stand and a snow pile in the
// middle, the gondolas of cold weather gear along the wall to the rental room
var RWI = [12.4, 18.0, -6.0, 0.6];
var WGX = 18.34;
var win0 = strip('k', WGX - 0.06, -5.7, [['Sled wall', GWP, { on: [g1('holiday/sled', 0.4), g1('holiday/sled', 0.4, '2f6fd0')] }], ['Red sock wall', GWP, { on: [g1('holiday/sock-red', 0.26), g1('holiday/sock-red', 0.26)] }],
  ['Green sock wall', GWP, { on: [g1('holiday/sock-green', 0.26), g1('holiday/sock-green', 0.26)] }], ['Snowman wall', GWP, { on: [g1('holiday/snowman', 0.3), g1('holiday/snowman', 0.3)] }],
  ['Snow shovel wall', GWP, { on: [g1('surv/tool-shovel', 0.26, '2f6fd0'), g1('surv/tool-shovel', 0.26, 'd9482e')] }], ['Winter lantern wall', GWP, { on: [g1('holiday/lantern', 0.24, 'e8a21c'), g1('holiday/lantern', 0.24)] }],
  ['Thermos wall', GWP, { on: [g1('surv/bottle-large', 0.14, 'cfe6f5'), g1('surv/bottle-large', 0.14, 'd9482e')] }]], { gap: 0.04 });
var win1 = S(-2.4, 12.9, [['Sled stand', PROMO, { on: [g1('holiday/sled', 0.4), g1('holiday/sled', 0.4, 'd9482e')] }], ['Snowman pallet', PAL, { gap: 0.1, free: true, on: [k(ft('holiday/snowman', 0.55), 0, 0, 1, 0.061)] }],
  ['Sock table', PROMO, { gap: 0.1, on: [g1('holiday/sock-red', 0.26), g1('holiday/sock-green', 0.26)] }], ['Sled pallet', PAL, { gap: 0.1, free: true, on: [k(ft('holiday/sled', 0.6, '2f6fd0'), -0.2, 0, 1, 0.061), k(ft('holiday/sled', 0.6, 'e8a21c'), 0.2, 0, 1, 0.061)] }],
  ['Hat spinner', SPIN, { gap: 0.1 }]]);
var win2 = S(-5.95, 13.45, [['Glove wall', GW], ['Scarf wall', GWT], ['Goggle wall', GWP], ['Thermal wall', GWP], ['Boot wall', GW], ['Hand warmer wall', GWP], ['Snow sock wall', GW]]);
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
var wint = tailAt({ a: ['Winter crates', 'SM_Tote_Lidded_01', 2, 17.2, -5.1], lights: [[13.9, -1.1], [16.2, -4.1]], gold: ['Golden sled', 'holiday/sled', 16.6, -0.3, kf('holiday/sled', 0.6)],
  cart: ['Winter cart', 'SM_ToolCart_01', ft('holiday/sled', 0.4), 13.0, 0.1], mat: [16.0, -1.0], stool: [17.0, -1.3], bin: [13.0, -4.9], fx: ['Mitten basket', 'Basket_Hand_Full_01', 13.1, -5.5], clerk: ['Winter clerk', 15.2, -3.4, 'n'] });
AREAS.winter = area(RWI, compose([win0, win1, win2, wint[0], wint[1], wint[2]]));

// The rental room behind the winter shop and the break room at the east end of the stockroom are places built a piece at a time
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
      pack(nm('A rental counter'), pw('ServiceDesk_20', 15.2, -12.2, 's', { spots: 0 }), pw('Register_Classic_01', 15.2, -12.2, 's', { spots: 0, y: 0.68 })),
      pack(nm('A rack of rental paddles'), pw('SM_DunnageRack_12', 13.3, -9.9, 's', { spots: 0 }), on(ft('nature/canoe_paddle', 0.5, 'd9482e'), 13.1, -9.9, 0.15, 1, 0.3), on(ft('nature/canoe_paddle', 0.5, '2f6fd0'), 13.3, -9.9, 0.15, 1, 0),
        on(ft('nature/canoe_paddle', 0.5, 'e8a21c'), 13.5, -9.9, 0.15, 1, -0.3)),
      pack(nm('A fitting bench'), pw('DiningBench_01', 15.0, -8.0, 's', { spots: 0, n: 2 }), pw('SM_MirrorCabinet_01', 18.15, -8.0, 'k', { spots: 0, y: 0.5 })),
      pack(nm('A rental board and lights'), KIT.bd('board.s_rental', 15.2, -13.2, 2.2, 0.6, 1.0, 0), lights([[14.0, -10.0], [16.4, -10.0]])),
      pack(nm('A rental clerk'), { staff: [15.2, -12.8, 's'] }),
      pack(nm('Boot shelves'), pw('SM_Shelving_Wire_Loaded_12', 17.6, -8.9, 'k', { spots: 0 }), pw('SM_Shelving_Wire_Loaded_12', 17.6, -10.2, 'k', { spots: 0 })),
      pack(nm('A kids tent corner'), rug(12.9, 14.7, -8.3, -6.9, 0x9fd18f), on(ft('nature/tent_smallOpen', 0.7, 'e8a21c'), 13.6, -7.6, 0.06, 1, 0.3), on(ft('surv/bedroll-packed', 0.3, '2f6fd0'), 14.3, -7.4, 0.06, 1, 0.2)),
      pack(nm('A cubby shelf'), pw('SM_Shelving_Wire_Loaded_12', 17.6, -12.0, 'k', { spots: 0 }), pw('Planter_Tall_01', 12.8, -12.7, 's', { spots: 0 }), pw('Planter_Tall_01', 17.5, -7.0, 's', { spots: 0 }))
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
function flatp(us) {
  return cat.apply(null, us.map(function (u) { return u.piece; }));
}
var wingGoods = cat(flatp(N(0.55, 14.2, [['Shop mat', GWT, { s: 0, on: [g1('holiday/sled', 0.4), g1('holiday/sled', 0.4, '2f6fd0')] }], ['Shop mat', GI, { s: 0 }], ['Shop mat', SPIN, { s: 0 }], ['Shop mat', SPIN, { s: 0 }], ['Shop mat', GIP, { s: 0 }],
  ['Shop mat', GWT, { s: 0, on: [g1('holiday/snowman', 0.3), g1('holiday/snowman', 0.3)] }]], { gap: 0.06, s: 0 })),
  [{ m: 'shop/clothing-rack@7,1>14,2;13,2>8,1;3,1>2,3', x: 13.6, z: -0.9, r: Math.PI, k: 1.1 }, { m: 'shop/clothing-rack@7,1>3,1;13,2>2,2;3,1>4,1', x: 14.4, z: -0.9, r: Math.PI, k: 1.1 }, { m: 'shop/clothing-rack@7,1>10,1;13,2>12,1;3,1>6,1', x: 15.2, z: -0.9, r: Math.PI, k: 1.1 },
    pw('ProduceBin_Round_01', 17.3, -3.2, 's', { spots: 0 }), pw('ProduceBin_Round_01', 17.3, -4.0, 's', { spots: 0 }), on(ft('holiday/sled', 0.5, 'd9482e'), 17.3, -3.2, 0.45, 1, 0.4), on(ft('holiday/sled', 0.5, '2f6fd0'), 17.3, -4.0, 0.45, 1, -0.4),
    pw('Gondola_Island_Low_10_Stocked', 15.9, -3.3, 's', { spots: 0 }), pw('Gondola_Island_Low_10_Stocked', 16.5, -3.3, 's', { spots: 0 }),
    rug(13.2, 15.6, -1.4, -0.5, 0xc8e0f0)]);
DECOR.wing = cat(wingGoods, WC.decor, [
  room(12.4, 18.0, -6.3, 0.7, 'lodge'), room(12.4, 18.0, PZ, -6.5, 'lodge'), room(12.2, 18.2, -19.6, -13.7, 'cream'),
  // the wall between the winter shop and the rental room, low so the camera sees in, open at a doorway
  KIT.low(13.2, 18.0, -6.45, -6.25)
], [
  // what stands in the rental room and the break room from the first day: a shelf of supplies, crates, plants, a second table
  pw('SM_Shelving_Wire_Loaded_12', 14.4, -12.75, 's', { spots: 0 }), pw('SM_Crate_Plastic_01', 17.5, -10.8, 's', { spots: 0, n: 2 }), pw('WasteBin_01', 12.8, -9.2, 's', { spots: 0 }),
  rug(14.2, 16.4, -11.6, -11.0, 0xc9a06a), pw('Planter_Tall_01', 17.5, -12.7, 's', { spots: 0 }), pw('SM_Crate_Plastic_01', 12.7, -18.9, 's', { spots: 0, n: 3 }), rug(14.0, 16.6, -18.4, -17.0, 0x3b6fa8),
  pw('Table_Cafe_Round_01', 15.8, -7.6, 's', { spots: 0 }), pw('Chair_Metal_Cafe_01', 15.3, -7.6, 'b', { spots: 0 }), pw('Chair_Metal_Cafe_01', 16.3, -7.6, 'k', { spots: 0 }),
  pw('ProduceBin_Round_01', 12.9, -10.9, 's', { spots: 0 }), pw('ProduceBin_Round_01', 12.9, -11.7, 's', { spots: 0 }), on(ft('holiday/sled', 0.5, 'e8a21c'), 12.9, -10.9, 0.45, 1, 0.6), on(ft('nature/canoe_paddle', 0.5, '2f8f5a'), 12.9, -11.7, 0.45, 1, 2.2),
  pw('Gondola_Island_Low_10_Stocked', 14.0, -11.6, 's', { spots: 0 }), pw('Gondola_Island_Low_10_Stocked', 14.6, -11.6, 's', { spots: 0 }), rug(13.4, 17.0, -9.0, -8.6, 0xd8b078)
]);

// what each Checkouts level adds besides tills, as in plan.js: wheelbarrows and carts by the door, firewood bins, racks, a bench
var FRONT = [
  [2, 'pw/SM_Wheelbarrow_01*0.8', -9.6, FRONT_Z - 0.55, 0], [2, 'pw/SM_Wheelbarrow_01*0.8', -8.8, FRONT_Z - 0.55, 0], [2, 'pw/ShoppingCart_Nested_3_01*1.2', -7.9, FRONT_Z - 0.55, Math.PI / 2],
  [4, 'pw/ProduceBin_Round_01', 4.6, FRONT_Z - 0.55, Math.PI], [4, 'pw/ProduceBin_Round_01', 5.4, FRONT_Z - 0.55, Math.PI], [4, 'pw/ProduceBin_Round_01', -4.8, FRONT_Z - 0.55, Math.PI],
  [8, 'pw/SpinnerRack_01_Stocked', 9.0, FRONT_Z - 0.5, Math.PI], [8, 'pw/SpinnerRack_01_Stocked', 9.4, FRONT_Z - 0.5, Math.PI], [8, 'pw/SpinnerRack_01_Stocked', 9.8, FRONT_Z - 0.5, Math.PI],
  [8, 'pw/SpinnerRack_01_Stocked', 10.2, FRONT_Z - 0.5, Math.PI], [10, 'pw/DiningBench_01', -6.9, FRONT_Z - 0.55, Math.PI], [7, 'pw/ServiceDesk_20', 7.8, FRONT_Z - 0.55, Math.PI], [8, 'pw/VendingMachine_Drink_01', 11.0, FRONT_Z - 0.5, Math.PI]
];
// the level 4 bins hold firewood, drawn with them
FRONT.push([4, 'nature/log_stack*0.55', 4.6, FRONT_Z - 0.55, 0, 0.36], [4, 'nature/log_stack*0.55', 5.4, FRONT_Z - 0.55, 0, 0.36], [4, 'nature/log_stack*0.55', -4.8, FRONT_Z - 0.55, 0, 0.36]);
// the centre aisle: four rows of feature tables and dump bins along the front of the hall, kept clear of the checkout bank
var frontRuns = [];
var FR = [PROMO, DUMP, GI, GIP, PROMO, GIL, DUMP, GIP, GI];
var FRG = [[g1('surv/bedroll-packed', 0.2, 'd9482e'), g1('surv/bottle-large', 0.14)], [g1('surv/fish', 0.2), g1('surv/bucket', 0.17)], [g1('food/mug', 0.12)], [], [g1('holiday/lantern', 0.24), g1('surv/campfire-pit', 0.2)],
  [], [g1('nature/log_stack', 0.3), g1('nature/log', 0.3)], [], [g1('nature/tent_smallClosed', 0.5, 'd9482e')]];
[[-3.25, 's', 6, -9.4], [-1.5, 'n', 2, -9.4], [-1.45, 's', 2, -9.4], [-3.25, 's', 4, 7.2]].forEach(function (r) {
  var list = FR.map(function (m, i) { return ['Shop mat', m, { on: m === PROMO || m === DUMP ? FRG[i] : [] }]; });
  (r[1] === 'n' ? N : S)(r[0], r[3], list.slice(0, r[2]), { gap: 0.02, s: 0 }).forEach(function (u) { frontRuns = frontRuns.concat(u.piece); });
});
// a freestanding island under the trail and the camp kitchen departments: a run facing the department's own shelves, a run facing the
// tills, and a rug under the two. They stay clear of the aisles at the doors and of the lane along z -3.8
function isl(x0, w, nrow, srow, rugc) {
  var out = [];
  [[N, -5.0, nrow], [S, -4.95, srow]].forEach(function (r) {
    r[0](r[1], x0, r[2].map(function (q) { return ['Shop mat', q[0], Object.assign({ s: 0 }, q[1])]; }), { gap: 0.06, s: 0 }).forEach(function (u) { out = out.concat(u.piece); });
  });
  out.push(rug(x0 - 0.25, x0 + w + 0.25, -5.75, -4.35, rugc));
  return out;
}
var LOGS = [k(ft('nature/log_stack', 0.3), 0, 0, 1, 0.061), k(ft('nature/log_stackLarge', 0.3), 0, 0, 1, 0.061)];
var islands = cat(
  isl(-5.1, 2.9, [[TIER, { on: [bx(tc(0), 0.4)] }], [BB, { on: [g1('surv/bedroll-packed', 0.25), g1('surv/bedroll-packed', 0.25, '2f6fd0')] }], [GWP, { on: [g1('surv/signpost', 0.22)] }], [DUMP, { on: [g1('surv/resource-wood', 0.2)] }], [TIER, { on: [bx(tc(4), 0.4)] }]],
    [[GIL, { on: [g1('surv/bottle-large', 0.14, 'd9482e')] }], [PAL, { free: true, on: LOGS }], [GI, {}], [GIP, {}]], 0xe3c795),
  isl(2.5, 2.9, [[WORK, { on: [k('furn/kitchenStove*0.7'), k('furn/kitchenStove*0.7')] }], [GLASS, { on: [g1('food/plate', 0.2)] }], [WORK, { on: [g1('food/pot', 0.2), g1('food/pan', 0.22)] }], [GIP, { on: [g1('food/mug', 0.12)] }]],
    [[GIL, { on: [g1('food/mug', 0.12), g1('food/mug', 0.12)] }], [GI, { on: [['pw/SM_Cooler_01', 0, 0, 1.2], ['pw/SM_Cooler_01', 0, 0, 1.2]] }], [GLASS, { on: [g1('food/cutting-board', 0.22)] }], [GIP, {}]], 0xbfd9c4));

// what each department has from the first day besides its upgrades, so no department is mostly bare floor: fixtures that suit it, in runs
// that keep the aisles and stay out of the till lane along z -3.8 (nothing in z -4.3 to -3.3)
function fx(face, line, from, list, d) {
  return flatp((face === 'n' ? N : S)(line, from, list.map(function (q) { return ['Shop mat', q[0], Object.assign({ s: 0 }, q[1])]; }), Object.assign({ gap: 0.05, s: 0 }, d)));
}
function boxes2(n, c0, kk) {
  var out = [];
  for (var i = 0; i < n; i++) out.push(bx(tc(c0 + i), kk));
  return out;
}
// a shoe box, tinted, standing on a piece: boots on the stepped shelf
function bx(c, kk) {
  return k('furn/cardboardBoxClosed%=' + c + '*' + (kk || 0.5));
}
var ROD = [g1('surv/resource-wood', 0.5, '8a5a2e'), g1('surv/resource-wood', 0.5, 'c8372d')];
var fills = cat(
  // fishing: rod racks and tackle walls back to back with the boats' row, nets and bait up front
  fx('n', -12.05, RFS[0] + 0.1, [[GR, { on: ROD }], [GR, { on: ROD }], [GR, { on: ROD }], [BB, { on: [g1('surv/fish', 0.2), g1('water/buoy', 0.2)] }], [GIP, { on: [g1('surv/fish', 0.2, 'e8a21c')] }], [GR, { on: ROD }], [GR, { on: ROD }], [BB, { on: [g1('water/buoy-flag', 0.24), g1('surv/bucket', 0.17)] }]]),
  fx('s', -9.55, RFS[0] + 0.1, [[PROMO, { on: [g1('surv/fish-large', 0.24), g1('surv/fish', 0.2)] }], [TIER, { on: boxes2(1, 1, 0.4) }], [PBIN, { on: [g1('surv/bucket', 0.17), g1('surv/bucket', 0.17, '2f6fd0')] }], [GIL, { on: [g1('water/buoy', 0.22, 'e8a21c')] }], [DUMP, { on: [g1('water/buoy', 0.22, 'd9482e')] }], [ICE, {}]]),
  // camping: a table with folding chairs, lanterns on a stepped stand, stoves and firewood across the front of the tent platform
  fx('s', -9.55, RCM[0] + 0.1, [[TIER, { on: [g1('holiday/lantern', 0.24)] }], [PROMO, { on: [g1('surv/bedroll-packed', 0.2, 'd9482e'), g1('surv/bedroll-packed', 0.2, '2f6fd0')] }], [GIL, { on: [g1('surv/campfire-stand', 0.2)] }], [DUMP, { on: [g1('nature/log_stack', 0.3), g1('surv/resource-wood', 0.2)] }], [GIP, { on: [g1('surv/campfire-pit', 0.2)] }]]),
  // paddle: paddle racks and dry-bag walls behind the canoe racks, barrels, buoys and a cooler up front
  fx('n', -12.05, RPD[0] + 0.1, [[GR, { on: [g1('nature/canoe_paddle', 0.4, 'd9482e')] }], [GR, { on: [g1('nature/canoe_paddle', 0.4, '2f6fd0')] }], [GR, { on: [g1('nature/canoe_paddle', 0.4, 'e8a21c')] }], [BB, { on: [g1('water/buoy', 0.2), g1('water/buoy-flag', 0.24)] }], [GR, { on: [g1('nature/canoe_paddle', 0.4, '2f8f5a')] }], [GR, { on: [g1('nature/canoe_paddle', 0.4, 'd9482e')] }], [BB, { on: [g1('surv/barrel', 0.2)] }]]),
  fx('s', -9.55, RPD[0] + 0.1, [[PBIN, { on: [g1('surv/barrel-open', 0.22)] }], [PROMO, { on: boxes2(3, 2, 0.35) }], [GIL, { on: [g1('nature/canoe_paddle', 0.3)] }], [DUMP, { on: [g1('water/buoy', 0.22)] }], [TIER, { on: boxes2(1, 5, 0.4) }], [ICE, {}]]),
  // golf: club stands and ball bins between the wall and the green, bag racks in front of it
  fx('s', L4, RGO[0] + 0.1, [[GIP, { on: [k('golf/club-red*0.7')] }], [GIP, { on: [k('golf/club-blue*0.7')] }], [GIP, { on: [k('golf/club-green*0.7')] }], [DUMP, { on: [g1('golf/ball-blue', 0.1), g1('golf/ball-red', 0.1)] }]]),
  fx('s', -4.85, RGO[0] + 1.8, [[GR, { on: [k('golf/club-red*0.7')] }], [GR, { on: [k('golf/club-blue*0.7')] }], [GR, { on: [k('golf/club-green*0.7')] }], [GR, { on: [k('golf/club-red*0.7')] }], [PROMO, { on: [g1('golf/ball-green', 0.1), g1('golf/ball-red', 0.1)] }], [DUMP, { on: [g1('golf/ball-blue', 0.1)] }]]),
  // a floor rug in each department's colour under its fixtures
  [[-11.4, -5.0, -12.9, -9.5, 0xbfd9ea], [-2.9, 2.9, -12.9, -9.5, 0xd2e3b8], [5.0, 11.4, -12.9, -9.5, 0xc4d3f0], [-11.4, -6.7, -6.4, -4.45, 0xd2e8c6], [6.6, 11.4, -6.4, -4.45, 0xedc9bf]]
    .map(function (r) { return det(r[0], r[1], r[2], r[3], 0.03, 0.045, r[4]); }),
  // skate: board walls and wheel bins, a helmet stand and scooters in front of the park
  fx('s', L4, RSK[0] + 0.1, [[BB, { on: [g1('skate/skateboard', 0.3), g1('skate/skateboard', 0.3, 'd9482e')] }], [BB, { on: [g1('skate/skateboard', 0.3, '2f6fd0'), g1('skate/skateboard', 0.3, 'e8a21c')] }], [GIP, { on: [g1('car/wheel-default', 0.14)] }], [DUMP, { on: [g1('car/wheel-default', 0.14), g1('car/wheel-default', 0.14)] }]]),
  fx('s', -4.85, RSK[0] + 0.5, [[GI, { on: [g1('skate/skateboard', 0.3)] }], [GIP, {}], [PROMO, { on: [g1('skate/scooter', 0.3), g1('skate/scooter', 0.3, '2f6fd0')] }], [DUMP, { on: [g1('skate/plank', 0.3)] }], [TIER, { on: boxes2(1, 3, 0.4) }]])
);
var westIsland = cat(flatp(N(-2.6, -11.4, [['Shop mat', DUMP, { s: 0, on: [g1('surv/fish', 0.2), g1('surv/bucket', 0.17)] }], ['Shop mat', PROMO, { s: 0, on: [g1('golf/ball-red', 0.1), g1('golf/ball-blue', 0.1)] }], ['Shop mat', PBIN, { s: 0, on: [g1('golf/ball-green', 0.1)] }]], { gap: 0.06, s: 0 })),
  flatp(S(-2.55, -11.4, [['Shop mat', GIL, { s: 0 }], ['Shop mat', PAL, { s: 0, free: true, on: LOGS }], ['Shop mat', GIP, { s: 0, on: [k('golf/club-red*0.9')] }]], { gap: 0.06, s: 0 })), [rug(-11.65, -9.45, -3.5, -1.85, 0xbfd9c4)]);
var eastIsland = cat(flatp(N(-1.5, 8.5, [['Shop mat', PROMO, { s: 0, on: [g1('skate/skateboard', 0.3), g1('skate/skateboard', 0.3, 'd9482e')] }], ['Shop mat', GI, { s: 0 }], ['Shop mat', DUMP, { s: 0, on: [g1('skate/plank', 0.3)] }], ['Shop mat', GIP, { s: 0 }], ['Shop mat', GIL, { s: 0 }]], { gap: 0.06, s: 0 })),
  flatp(S(-1.45, 8.5, [['Shop mat', GIL, { s: 0, on: [g1('skate/scooter', 0.3)] }], ['Shop mat', PROMO, { s: 0, on: [g1('surv/bedroll-packed', 0.2)] }], ['Shop mat', GI, { s: 0 }], ['Shop mat', DUMP, { s: 0, on: [g1('surv/bottle-large', 0.14)] }], ['Shop mat', GIP, { s: 0 }]], { gap: 0.06, s: 0 })), [rug(8.25, 11.3, -2.4, -1.4, 0xd8c8a8)]);
DECOR.front = cat(frontRuns, islands, westIsland, eastIsland, fills, [
  pw('Planter_Tall_01', -2.9, FRONT_Z - 0.45, 's', { spots: 0 }), pw('Planter_Tall_01', 2.9, FRONT_Z - 0.45, 's', { spots: 0 }),
  { m: 'furn/bench', x: -5.6, z: FRONT_Z - 0.5, r: Math.PI, k: 1.5 }, { m: 'furn/bench', x: 5.8, z: FRONT_Z - 0.5, r: Math.PI, k: 1.5 },
  // a log stack and a canoe standing on its rack in the east corner, a stroller bay in the west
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
// outside: planters and benches on the porch, the woodyard's bins and bales
DECOR.out = cat([
  { m: 'furn/bench', x: -4.4, z: 1.75, r: Math.PI, k: 1.5 }, { m: 'furn/bench', x: 4.4, z: 1.75, r: Math.PI, k: 1.5 },
  pw('Planter_Tall_01', -3.2, 2.5, 's', { spots: 0 }), pw('Planter_Tall_01', 3.2, 2.5, 's', { spots: 0 }), pw('Planter_Tall_01', -11.4, 2.3, 's', { spots: 0 }), pw('Planter_Tall_01', 11.4, 2.3, 's', { spots: 0 }),
  pw('Planter_Tall_01', -3.4, -21.0, 's', { spots: 0 }), pw('Planter_Tall_01', 3.4, -21.0, 's', { spots: 0 }),
  pw('SM_Dumpster_01', 11.9, -30.1, 'b', { spots: 0 }), pw('SM_Dumpster_01', 13.2, -30.1, 'b', { spots: 0 }),
  pw('Pallet_01', 17.0, -29.2, 's', { spots: 0 }), pw('PalletLoad_Cases_01', 17.0, -29.2, 's', { spots: 0 }), pw('Pallet_01', 18.6, -29.2, 's', { spots: 0 }), pw('PalletLoad_Water_01', 18.6, -29.2, 's', { spots: 0 }),
  pw('SM_Crate_Plastic_01', -13.2, -25.4, 's', { spots: 0, n: 3 }), pw('SM_Crate_Plastic_01', -12.3, -25.4, 's', { spots: 0, n: 3 })
]);

function cards() {
  var out = { lot: [-10, 20, 3.2, 9.4], dock: [-12, 12, -20.4, -15], hall: [-9, 8, -4.2, 0.4], garden: [19.4, 29.6, -9.2, 0.8], rest: [12.6, 17.8, -12.8, -7.0], lounge: [12.4, 17.6, -19.4, -14.2] };
  [['angler', RFS], ['camp', RCM], ['paddle', RPD]].forEach(function (d) {
    var r = d[1];
    out[d[0]] = [r[0] + 0.3, r[1] - 0.2, r[2] + 0.2, -9.6];
  });
  [['golf', RGO], ['trail', RTL], ['cooler', RCK], ['skate', RSK]].forEach(function (d) {
    var r = d[1];
    out[d[0]] = [r[0] + 0.2, r[1], -7.5, r[3]];
  });
  out.winter = [12.6, 18.0, -6.0, 0.4];
  return out;
}

var SHELL_SPORTS = {
  kind: 'lodge',
  front: FRONT_Z, back: -13.5, edge: 12, wing: 18.4, sb: -20.5, lane: -17.0,
  nav: {
    grid: [-17.5, -21.5, 156, 92],
    // the hall's walls, the wing's east wall, the rental room's back wall, the wall between the winter shop and the rental room (open
    // at a doorway), and the doors in the hall's west wall (the restrooms) and east wall (the winter shop)
    walls: [[-12.6, -11.4, -13.5, 1.5], [11.4, 12.6, -13.5, 1.5], [17.8, 19.0, -13.9, 1.5], [12.6, 17.8, -13.9, -13.3], [13.2, 17.8, -6.55, -6.15], [11.9, 12.1, -20.5, -19.0], [11.9, 12.1, -17.6, -13.5]],
    back: [-12.4, 12.4, 99], front: [-12.4, 19.0, 19.0],
    gaps: [[-12.8, -11.2, -5.6, -4.0], [11.2, 12.8, -4.7, -3.1]]
  },
  lot: [3, 9.6], lotX: [-12, 29.4], walks: [0], aisle: 4.95, drive: 29.8, exit: -12.6, road: 30.6, curb: 10.2, yard: -25.0,
  stand: 0, busX: 6.5,
  spots: { lot: [0, 6.4], taxi: [0, 10], dock: [0, -21.4] },
  tags: { hall: [0, 1.3, -1.5], lot: [-4, 0.8, 6.4], taxi: [0, 1.2, 10.2], dock: [0, 1.0, -19.8] },
  garden: { rect: [19.6, 29.4, -9.4, 1.0], gate: 24.5, till: [20.6, 1.55], lane: 25.8, desk: 'pw/Table_Cafe_Round_01',
    // where a visitor stops: at the red tent, by the first campfire, at the pond's south edge, by the second fire
    stops: [[20.9, -2.5, Math.PI], [22.4, -3.0, Math.PI], [27.2, -2.9, Math.PI], [24.6, -3.2, Math.PI]] },
  wingDoor: { out: [11.9, -3.9], in: [12.8, -3.9], bar: false, wc: WC.door },
  bounds: [-30, 30, -34, 14], zoom: [8, 150], fit: 44, turn: Math.PI / 4,
  light: { target: [0, -7], at: [-19, 23, 9], box: [-40, 40, 34, -34] },
  pylon: [-7.2, 9.8],
  site: [[-44, 40, -38, 9.4]],
  nature: {
    zones: [
      { r: [-31, -22, -26, 9.4], tr: ['pine', 'oak', 'col'], t: 12, b: 10, g: 10, f: 8, k: 1.2 },
      { r: [-22, -13.8, -27, -2], tr: ['pine', 'oak'], t: 10, b: 10, g: 8, f: 4, k: 1.2 },
      { r: [-26, -12.4, 3.4, 9.4], tr: ['pine'], t: 4, b: 10, g: 10, f: 12, k: 0 },
      { r: [19.8, 31, -28, -11.4], tr: ['pine', 'oak'], t: 10, b: 10, g: 10, f: 8, k: 1.2 },
      { r: [-31, 31, -40, -28], tr: ['pine', 'oak'], t: 20, b: 8, g: 0, f: 0, k: 0 }
    ],
    clear: [[-14, 30.6, 3, 10.6], [-17.5, -12.4, -8.2, -2], [-14.6, 20.8, -32.2, -20.6], [28.4, 32, -26.6, 10.6], [20, 31.8, -27.6, -22.2]]
  },
  decor: { out: DECOR.out, stock: DECOR.stock }
};

export var SPORTS = Object.assign({}, HARDWARE, {
  type: 'sports',
  shell: SHELL_SPORTS,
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
  order: ['camp', 'angler', 'golf', 'skate', 'trail', 'paddle', 'cooler', 'winter'],
  wing: WING,
  wc: WC,
  decor: DECOR,
  front: FRONT,
  // the hardware store's own fields are not the lodge's
  yard: undefined,
  svc: undefined,
  run: undefined,
  play: true,
  camp: true,
  floor: [
    { r: [-12, 12, -13.5, 1], finish: 'lodge' },
    { r: [-12, 18.4, -20.5, -13.5], finish: 0xb7b1a4 }
  ],
  tint: { wall: 0xd9b88a },
  entrances: [{ x: 0, w: 4, name: 'sign.s_lodge', basket: [-1.15, 0.3], greeter: [-1.75, 0.25, Math.PI / 2] }],
  laneM: [['pw/KitCab_Base_Door_10', -0.15, -0.85, -Math.PI / 2], ['pw/KitCab_Base_Door_10', -0.15, -0.35, -Math.PI / 2], ['pw/KitCab_Base_Door_10', -0.15, 0.15, -Math.PI / 2],
    ['pw/KitTop_10', -0.15, -0.85, -Math.PI / 2, 0.44], ['pw/KitTop_10', -0.15, -0.35, -Math.PI / 2, 0.44], ['pw/KitTop_10', -0.15, 0.15, -Math.PI / 2, 0.44], ['pw/Register_Classic_01', -0.15, 0.2, -Math.PI / 2, 0.48]],
  wingBoard: 'board.s_winter',
  bankFloor: 0xc9a66a,
  carry: { bag: ['pw/SM_Tote_Lidded_01*0.9', 0.03], basket: ['pw/Basket_Hand_Full_01*1.2', 0.07], plant: ['surv/bedroll-packed*2', 0] },
  models: ['pw/KitCab_Base_Door_10', 'pw/KitTop_10', 'pw/Register_Classic_01', 'pw/Basket_Hand_Full_01', 'pw/SM_Tote_Lidded_01', 'pw/Planter_Tall_01',
    'car/sedan', 'car/suv', 'car/van', 'car/delivery', 'roads/construction-cone', 'furn/pottedPlant', 'pw/Table_Cafe_Round_01', 'pw/DiningBench_01', 'pw/CartCorral_Outdoor_30*1.5',
    'pw/ShoppingCart_Nested_3_01*1.5', 'furn/bench', 'nature/flower_redA', 'nature/flower_yellowA', 'nature/flower_purpleA', 'pw/SM_Sack_Stack_01', 'surv/bedroll-packed*2',
    // the tent yard, the pond and the woodyard
    'nature/stump_round%=8a5a2e', 'nature/stump_old%=8a5a2e', 'nature/tent_detailedOpen%=2f8f5a*1', 'nature/tent_smallOpen%=e8a21c*1', 'nature/tent_detailedClosed%=d9482e*1', 'nature/tent_smallClosed%=2f6fd0*1', 'nature/tent_detailedClosed%=e8a21c*1', 'nature/tent_smallOpen%=d9482e*1',
    'surv/campfire-pit*1.5', 'nature/log%=9a6a3c*0.6', 'nature/canoe%=2f6fd0*1.1', 'nature/canoe%=d9482e*1.1', 'water/boat-row-small%=c8372d*0.4', 'water/boat-fishing-small*0.28',
    'nature/lily_large*1.1', 'nature/lily_small*1.1', 'nature/tree_pineRoundC*0.8', 'nature/log_stackLarge%=9a6a3c*1.1', 'nature/log_stack%=9a6a3c*1.1', 'nature/log_stack%=9a6a3c*0.9', 'car/truck-flat']
});
export { AREAS };
