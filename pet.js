// The Main Street Whisker & Paw Pet Emporium as data: a timber hall with the departments in rows, a grooming salon and a vet room in
// a wing on its east side, the stockroom behind, and a fenced dog run beside it. Pieces are laid out in runs with the helpers of
// hardware.js; what the shop kits do not have (tanks, cages, cat trees, pens) is built from boxes on a cabinet or a pallet that
// carries the places shoppers stand.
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

// sizes in metres of the models this store uses that the hardware store does not (scripts: .scratch/p6/pet/fixnames.mjs)
/*SZ*/
Object.assign(SZ, {
  Bag_PetFood_01: [0.4, 0.164, 0.6],
  Basket_Hand_Full_01: [0.478, 0.3, 0.23],
  Bowl_01: [0.164, 0.164, 0.07],
  BulkBins_Gravity_10: [1, 0.42, 1.8],
  Chair_Metal_Cafe_01: [0.44, 0.49, 0.88],
  DeliveryBoxes_Dolly_01: [0.9, 0.639, 0.95],
  DiningBench_01: [1.4, 0.38, 0.46],
  DumpBin_Wire_01_Stocked: [0.8, 0.6, 0.96],
  FoodTub_Stack_01: [0.236, 0.24, 0.615],
  GarageCab_Tall_05: [0.5, 0.495, 2],
  GlassCase_Locked_10: [1, 0.456, 1.8],
  Gondola_EndCap_Low_10_Stocked: [1, 0.5, 1.4],
  Gondola_Island_10_Stocked: [1, 1, 1.8],
  Gondola_Island_Low_10_Stocked: [1, 1, 1.4],
  Gondola_Island_Peg_10_Stocked: [1, 1, 1.8],
  KitCab_Base_Door_10: [1, 0.6, 0.88],
  KitTop_10: [1, 0.64, 0.08],
  Menu_Board_Wall_01: [1.52, 0.09, 0.7],
  MirrorCabinet_01: [0.6, 0.15, 0.7],
  NewspaperRack_01: [0.9, 0.365, 1.1],
  PalletJack_01: [0.54, 1.57, 1.2],
  PalletLoad_Cases_01: [1.207, 1.007, 1.5],
  PalletLoad_Water_01: [1.207, 1.007, 1.2],
  Pallet_01: [1.25, 1, 0.122],
  Planter_Tall_01: [0.49, 0.48, 1.138],
  Register_Classic_01: [0.42, 0.487, 0.37],
  RollCage_Loaded_01: [0.915, 0.75, 1.7],
  SM_Bathtub_Alcove_01: [1.52, 0.76, 0.5],
  SM_Crate_Plastic_01: [0.332, 0.33, 0.33],
  SM_Dumpster_01: [1.82, 1.169, 1.613],
  SM_FireExtinguisher_01: [0.156, 0.13, 0.478],
  SM_FloorFan_Drum_01: [0.77, 0.32, 0.83],
  SM_FloorMat_01: [0.9, 0.6, 0.036],
  SM_GarageCab_Base_Door_10: [1, 0.495, 0.88],
  SM_Gondola_Wall_10_Stocked: [1, 0.55, 1.8],
  SM_Gondola_Wall_Peg_10_Stocked: [1, 0.55, 1.8],
  SM_Gondola_Wall_Tall_10_Stocked: [1, 0.55, 2.2],
  SM_Light_Strip_4ft_01: [1.234, 0.126, 0.324],
  SM_PaintBrush_01: [0.24, 0.052, 0.044],
  SM_Sack_Stack_01: [0.58, 0.58, 0.649],
  SM_Shelving_Wire_Loaded_12: [1.22, 0.47, 1.8],
  SM_ToolCart_01: [0.78, 0.5, 0.942],
  SM_Tote_Lidded_01: [0.614, 0.422, 0.352],
  SM_TrashCan_Steel_01: [0.503, 0.476, 0.707],
  SM_Vanity_Sink_01: [0.76, 0.595, 0.901],
  SM_Workbench_Steel_01: [1.51, 0.613, 0.9],
  Scale_Counter_01: [0.35, 0.417, 0.468],
  ShopClock_01: [0.32, 0.066, 0.32],
  ShopStool_Rolling_01: [0.433, 0.431, 0.42],
  SpinnerRack_01_Stocked: [0.5, 0.5, 1.7],
  Table_Cafe_Round_01: [0.8, 0.8, 0.75],
  Table_Promo_Tiered_01_Stocked: [1.2, 0.8, 1.1],
  Towel_Stack_01: [0.408, 0.292, 0.156],
  WasteBin_01: [0.248, 0.325, 0.34],
  Workbench_Wood_01: [1.8, 0.644, 0.9]
});
/*END*/
var AREAS = {};

// The hall is 22 wide and 12 deep. The back band holds the four animal departments side by side with the stock doors between them,
// each with a run along the back wall and two rows of islands in front of it; the front band holds food, toys and beds in two
// rows each. Every run faces the front, so shoppers walk the aisles between the rows
var WALL_W = -10.94;
var WALL_E = 10.94;
var L0 = -10.94;
var L1 = -9.55;
var L2 = -8.1;
var L3 = -6.1;
var L4 = -6.05;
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
// something of another kit stood on a piece of a strip: the same, with the model's own ref
function k(ref, along, out, k, y) {
  return [ref, along || 0, out || 0, k, y];
}
// a piece run: extra entries added to each piece of a strip from where it stands
function deco(list, f) {
  list.forEach(function (u, i) {
    f(u.at, i, u).forEach(function (e) { u.piece.push(e); });
  });
  return list;
}

var CAB = 'SM_GarageCab_Base_Door_10';
var CABH = 0.44;
var WATER = [0x5ab8dc, 0x4cc0b0, 0x6aa8e8, 0x7fd0c8, 0x58a0d0, 0x6cb4c8];
var PLANK = 0x4a3a2c;
var WIRE = 0x9aa2ae;
var STRAW = 0xe3cf8a;
var FISHM = 'pets/animal-fish';

// a pile of tanks on shelves over a cabinet: each tier a sheet of water with fish on it and a plant
function tanks(a, n, i) {
  var out = [];
  var w = a.w - 0.04;
  var d = a.d + 0.03;
  for (var t = 0; t < n; t++) {
    var y = CABH + t * 0.24;
    var c = WATER[(i + t) % WATER.length];
    out.push(det(a.x - w / 2, a.x + w / 2, a.z - d / 2, a.z + d / 2, y, y + 0.035, PLANK));
    out.push(det(a.x - w / 2 + 0.02, a.x + w / 2 - 0.02, a.z - d / 2 + 0.03, a.z + d / 2 - 0.02, y + 0.035, y + 0.19, c));
    out.push(det(a.x - w / 2 + 0.02, a.x + w / 2 - 0.02, a.z - d / 2 - 0.0, a.z - d / 2 + 0.03, y + 0.035, y + 0.215, 0x2f3a46));
    out.push(on(FISHM + '*1.5', a.x - w / 6, a.z + 0.02, y + 0.15, 1, 0.4 + t));
    out.push(on(FISHM + '*1.2', a.x + w / 5, a.z - 0.01, y + 0.17, 1, 3 + t));
    out.push(on('nature/plant_bush*0.45', a.x + w / 4, a.z + 0.05, y + 0.12, 1, 1 + i));
  }
  return out;
}
// a wire cage on a cabinet: a tray with straw, corner posts, top rails and the animal
function cage(a, n, ref, w, h) {
  var out = [];
  var cw = (w || a.w) - 0.05;
  var d = a.d + 0.04;
  for (var t = 0; t < n; t++) {
    var y = CABH + t * (h + 0.04);
    out.push(det(a.x - cw / 2, a.x + cw / 2, a.z - d / 2, a.z + d / 2, y, y + 0.04, 0xdfe3ea));
    out.push(det(a.x - cw / 2 + 0.03, a.x + cw / 2 - 0.03, a.z - d / 2 + 0.03, a.z + d / 2 - 0.03, y + 0.04, y + 0.06, STRAW));
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (c) {
      out.push(det(a.x + c[0] * (cw / 2 - 0.015) - 0.012, a.x + c[0] * (cw / 2 - 0.015) + 0.012, a.z + c[1] * (d / 2 - 0.015) - 0.012, a.z + c[1] * (d / 2 - 0.015) + 0.012, y + 0.04, y + h, WIRE));
    });
    out.push(det(a.x - cw / 2, a.x + cw / 2, a.z + d / 2 - 0.03, a.z + d / 2, y + h - 0.02, y + h, WIRE));
    out.push(det(a.x - cw / 2, a.x + cw / 2, a.z - d / 2, a.z - d / 2 + 0.03, y + h - 0.02, y + h, WIRE));
    out.push(on(ref[(t + 1) % ref.length], a.x, a.z, y + 0.06, 1, 0.2 * t));
  }
  return out;
}
// a cat tree: a post with platforms at three heights and a cat on the top one
function tree(a, hgt, c1, c2) {
  var x = a.x;
  var z = a.z;
  return [hi(x - 0.04, x + 0.04, z - 0.04, z + 0.04, 0.06, hgt, c1),
    det(x - 0.26, x + 0.26, z - 0.2, z + 0.2, 0.06, 0.11, c2),
    det(x - 0.2, x + 0.04, z - 0.16, z + 0.16, 0.3, 0.34, c2),
    det(x - 0.04, x + 0.24, z - 0.14, z + 0.14, 0.52, 0.56, c2),
    det(x - 0.17, x + 0.17, z - 0.17, z + 0.17, hgt, hgt + 0.04, c2),
    on('pets/animal-tiger*2.4', x, z, hgt + 0.04, 1, 0.5), on('pets/animal-fox*2', x + 0.14, z, 0.56, 1, 2.2)];
}
// a puppy pen: a ring of fence on straw on a pallet, with a puppy in it
function pen(a, ref) {
  var x = a.x;
  var z = a.z;
  var hx = a.w / 2 - 0.02;
  var hz = a.d / 2 - 0.02;
  return [det(x - hx, x + hx, z - hz, z + hz, 0.12, 0.14, STRAW),
    det(x - hx, x + hx, z - hz - 0.015, z - hz + 0.015, 0.14, 0.3, 0x9a6a3a), det(x - hx, x + hx, z + hz - 0.015, z + hz + 0.015, 0.14, 0.3, 0x9a6a3a),
    det(x - hx - 0.015, x - hx + 0.015, z - hz, z + hz, 0.14, 0.3, 0x9a6a3a), det(x + hx - 0.015, x + hx + 0.015, z - hz, z + hz, 0.14, 0.3, 0x9a6a3a),
    on(ref, x, z, 0.14, 1, 0.6)];
}
// a golden show piece on a low plinth
// bales of hay: three straw boxes, two on the floor and one on top
function hay(name, x, z) {
  return up(nm(name), hi(x - 0.2, x, z - 0.13, z + 0.13, 0, 0.14, 0xd9b95a), hi(x, x + 0.2, z - 0.13, z + 0.13, 0, 0.14, 0xcfae4e), det(x - 0.1, x + 0.1, z - 0.12, z + 0.12, 0.14, 0.28, 0xe0c46a));
}
// a golden bone: a shaft with a knob at each end, on the plinth
function bone(x, z) {
  var c = 0xf2c230;
  return [det(x - 0.17, x + 0.17, z - 0.035, z + 0.035, 0.1, 0.16, c), det(x - 0.22, x - 0.14, z - 0.1, z + 0.0, 0.1, 0.18, c), det(x - 0.22, x - 0.14, z, z + 0.1, 0.1, 0.18, c),
    det(x + 0.14, x + 0.22, z - 0.1, z + 0.0, 0.1, 0.18, c), det(x + 0.14, x + 0.22, z, z + 0.1, 0.1, 0.18, c)];
}
function gold(name, ref, x, z, kk) {
  if (ref === 'bone') return up.apply(null, [nm(name), { sign: 'gold' }, hi(x - 0.25, x + 0.25, z - 0.2, z + 0.2, 0, 0.1, 0xf1e6cf)].concat(bone(x, z)));
  return up(nm(name), { sign: 'gold' }, hi(x - 0.2, x + 0.2, z - 0.2, z + 0.2, 0, 0.1, 0xf1e6cf), { m: ref + '%=gold', x: x, z: z, r: 0, k: kk || 1, y: 0.1, flat: 1 });
}
// what a department ends with besides its rows: the sign, lights, a floor feature and the golden piece; then mats, a stool, a bin and
// a small thing; then the clerk and the second clerk. The rows stop short of the block's east end, where a column of small pieces
// stands (the sign's bags, the golden piece, the cart); the stool and the crate go on the aisle edge at the west end
function tail(r, band, s) {
  var back = band === 'back';
  var xr = r[1] - 0.32;
  var za = back ? -10.7 : -6.25;
  var zg = back ? -9.4 : -5.8;
  var zc = back ? -7.8 : -5.3;
  var zs = back ? -7.0 : -4.15;
  var zl = back ? -8.8 : -4.9;
  var mid = (r[0] + r[1]) / 2;
  return [
    [SIGN, s.a[1] === 'hay' ? hay(s.a[0], xr, za) : put(s.a[0], s.a[1], xr, za, 's', { spots: 0, n: s.a[2] }), lights([[r[0] + 1.3, zl], [r[1] - 1.3, zl]]), gold(s.gold[0], s.gold[1], xr, zg, s.gold[2]),
      floorSet(s.cart[0], [pw('SM_ToolCart_01', xr, zc, 's', { spots: 0 }), on(s.cart[1], xr, zc, 0.4, 1, 0)])],
    back ? [up(nm('Shop mat'), rug(mid - 0.45, mid + 0.45, -7.15, -6.85, 0x4a4f57)), put('Fire extinguisher', EXT, xr - 0.25, -10.88, 's', { spots: 0, y: 0.7 }),
      put('Wall clock', 'ShopClock_01', mid, -10.9, 's', { spots: 0, y: 1.05 }), put(s.fx[0], s.fx[1], xr, -7.3, 's', { spots: 0 })]
      : [up(nm('Shop mat'), rug(mid - 0.45, mid + 0.45, -4.3, -4.0, 0x4a4f57)), put('Rolling stool', 'ShopStool_Rolling_01', r[0] + 0.3, zs, 's', { spots: 0 }),
        put('Steel bin', 'SM_TrashCan_Steel_01', r[0] + 0.8, zs, 's', { spots: 0 }), put(s.fx[0], s.fx[1], r[0] + 1.3, zs, 's', { spots: 0 })],
    [staff(s.clerk, xr, back ? -8.6 : -4.75, 'k'), HELP]
  ];
}
// the same with each piece's own place, for the salon
function tailAt(t) {
  return [
    [SIGN, put(t.a[0], t.a[1], t.a[3], t.a[4], 's', { spots: 0, n: t.a[2] }), lights(t.lights), gold(t.gold[0], t.gold[1], t.gold[2], t.gold[3], t.gold[4]),
      floorSet(t.cart[0], [pw(t.cart[1], t.cart[3], t.cart[4], 's', { spots: 0 }), on(t.cart[2], t.cart[3], t.cart[4], 0.4, 1, 0)])],
    [put('Shop mat', 'SM_FloorMat_01', t.mat[0], t.mat[1], 's', { spots: 0 }), put('Rolling stool', 'ShopStool_Rolling_01', t.stool[0], t.stool[1], 's', { spots: 0 }),
      put('Steel bin', 'SM_TrashCan_Steel_01', t.bin[0], t.bin[1], 's', { spots: 0 }), put(t.fx[0], t.fx[1], t.fx[2], t.fx[3], 's', { spots: 0 })],
    [staff(t.clerk[0], t.clerk[1], t.clerk[2], t.clerk[3] || 's'), HELP]
  ];
}
var EXT = 'SM_FireExtinguisher_01';
var GWT = 'SM_Gondola_Wall_Tall_10_Stocked';
var GW = 'SM_Gondola_Wall_10_Stocked';
var GWP = 'SM_Gondola_Wall_Peg_10_Stocked';
var GI = 'Gondola_Island_10_Stocked';
var GIL = 'Gondola_Island_Low_10_Stocked';
var GIP = 'Gondola_Island_Peg_10_Stocked';
var GEL = 'Gondola_EndCap_Low_10_Stocked';
var SPIN = 'SpinnerRack_01_Stocked';
var PROMO = 'Table_Promo_Tiered_01_Stocked';
var DUMP = 'DumpBin_Wire_01_Stocked';
var BULK = 'BulkBins_Gravity_10';
var PAL = 'Pallet_01';
var BAG = 'Bag_PetFood_01';
var STEEL = 'SM_Workbench_Steel_01';
var WOOD = 'Workbench_Wood_01';

// Fish and aquariums: tanks three high along the back wall, cabinet tanks, then the gondolas of fish gear
var RF = [-10.35, -6.2, -10.94, -7.5];
var W0 = { gap: 0.02 };
var fish0 = deco(S(L0, RF[0] + 0.02, ['Tropical tank wall', 'Marine tank wall', 'Goldfish tank wall', 'Betta cube wall', 'Shrimp and snail tanks', 'Turtle tank', 'Seahorse tank'].map(function (n) { return [n, CAB]; }), W0),
  function (a, i) { return tanks(a, 3, i); });
var fish1 = deco(S(L1, RF[0] + 0.02, ['Big cabinet tank', 'Cichlid tank', 'Reef tank', 'Planted tank', 'Koi tub'].map(function (n) { return [n, CAB, { gap: 0.2 }]; })),
  function (a, i) { return tanks(a, 1, i + 2).concat([det(a.x - 0.22, a.x + 0.22, a.z - 0.1, a.z + 0.12, CABH + 0.19, CABH + 0.23, 0xcfd6de)]); });
var fish2 = S(L2, RF[0] + 0.02, [['Fish food gondola', GIL], ['Filter gondola', GI], ['Gravel and decor gondola', GIL], ['Heater gondola', GIP], ['Net and test kit pegs', GIP],
  ['Water treatment gondola', GI], ['Aquarium plant spinner', SPIN]]);
var ft = tail(RF, 'back', { a: ['Fish bags', 'Bag_PetFood_01', 2], gold: ['Golden fish', FISHM, 5], cart: ['Fish cart', FISHM + '*1.4'], fx: ['Fish tub', 'FoodTub_Stack_01'], clerk: 'Fish clerk' });
AREAS.fish = area(RF, compose([fish0, fish1, fish2, ft[0], ft[1], ft[2]]));

// Small animals and birds: cages two high along the wall, bird stands and cages, and the gondolas of seed, hay and cage gear
var RS = [-4.8, -0.55, -10.94, -7.5];
var ANI = [['pets/animal-bunny*2.6', 'pets/animal-hog*2.6'], ['pets/animal-hog*2.8', 'pets/animal-beaver*2.6'], ['pets/animal-beaver*2.6'], ['pets/animal-chick*2.6', 'pets/animal-hog*2.4'], ['pets/animal-pig*2.2'],
  ['pets/animal-bunny*2.8'], ['pets/animal-beaver*2.4']];
var small0 = deco(S(L0, RS[0] + 0.02, ['Rabbit cages', 'Guinea pig cages', 'Hamster cages', 'Gerbil and mouse cages', 'Ferret cage', 'Chinchilla cage', 'Hedgehog cage'].map(function (n) { return [n, CAB]; }), W0),
  function (a, i) { return cage(a, 2, ANI[i], 0, 0.3); });
var BIRD = ['pets/animal-parrot*3', 'pets/animal-chick*2.8', 'pets/animal-parrot*2.6', 'pets/animal-chick*2.6', 'pets/animal-parrot*2.8'];
var small1 = deco(S(L1, RS[0] + 0.02, ['Parrot stand', 'Cockatiel cage', 'Budgie cage', 'Canary cage', 'Finch aviary'].map(function (n, i) { return [n, i ? CAB : 'Planter_Tall_01', { gap: 0.2 }]; })),
  function (a, i) { return i ? cage(a, 1, [BIRD[i]], 0, 0.42) : [on(BIRD[0], a.x, a.z, 1.138 * PW, 1, 0.3), det(a.x - 0.2, a.x + 0.2, a.z - 0.15, a.z + 0.15, 0, 0.03, 0x7a4f2a)]; });
var small2 = S(L2, RS[0] + 0.02, [['Hay and bedding gondola', GI], ['Small pet food gondola', GIL], ['Bird seed gondola', GI], ['Cage accessories pegs', GIP], ['Chew toy spinner', SPIN], ['Water bottle pegs', GIP], ['Treat gondola', GIL]]);
var st = tail(RS, 'back', { a: ['Hay bales', 'hay', 1], gold: ['Golden bunny', 'pets/animal-bunny', 4], cart: ['Hay cart', 'pets/animal-chick*2'], fx: ['Seed tub', 'FoodTub_Stack_01'], clerk: 'Small pet clerk' });
AREAS.small = area(RS, compose([small0, small1, small2, st[0], st[1], st[2]]));

// Cats: condos along the wall, trees and scratching posts, then cat food, litter and toys
var RC = [0.55, 4.8, -10.94, -7.5];
var CATS = ['pets/animal-tiger*2.6', 'pets/animal-fox*2.6', 'pets/animal-tiger*2.4'];
var cats0 = deco(S(L0, RC[0] + 0.02, ['Kitten condo', 'Tabby condo', 'Siamese condo', 'Ginger condo', 'Calico condo', 'Black cat condo', 'Senior cat condo'].map(function (n) { return [n, CAB]; }), W0),
  function (a, i) { return cage(a, 2, [CATS[i % 3], CATS[(i + 1) % 3]], 0, 0.3); });
var cats1 = deco(S(L1, RC[0] + 0.02, ['Tall cat tree', 'Scratching post', 'Cat tower', 'Corner cat tree', 'Cat hammock tree'].map(function (n) { return [n, PAL, { gap: 0.1 }]; })),
  function (a, i) { return tree(a, 0.7 + (i % 3) * 0.12, [0xc4a47a, 0xb4946a][i % 2], [0x8aa0b4, 0xc4977e, 0x9aa88a][i % 3]); });
var cats2 = S(L2, RC[0] + 0.02, [['Cat food gondola', GI], ['Litter bag gondola', GIL], ['Litter box row', GIL], ['Cat toy spinner', SPIN], ['Catnip pegs', GIP], ['Collar pegs', GIP], ['Cat treat gondola', GI]]);
var ct = tail(RC, 'back', { a: ['Litter bags', 'Bag_PetFood_01', 2], gold: ['Golden cat', 'pets/animal-cat', 4], cart: ['Cat cart', 'pets/animal-cat*1.6'], fx: ['Cat basket', 'Basket_Hand_Full_01'], clerk: 'Cat clerk' });
AREAS.cats = area(RC, compose([cats0, cats1, cats2, ct[0], ct[1], ct[2]]));

// Dogs and puppies: kennels along the wall, pens, crates and kennels, and the gondolas of leashes, collars and chews
var RD = [6.2, 10.9, -10.94, -7.5];
var DOGS = ['pets/animal-dog*2.8', 'pets/animal-fox*2.6', 'pets/animal-panda*2.4', 'pets/animal-koala*2.6', 'pets/animal-dog*2.6', 'pets/animal-fox*2.8', 'pets/animal-dog*2.4'];
var dogs0 = deco(S(L0, RD[0] + 0.02, ['Puppy kennel one', 'Puppy kennel two', 'Puppy kennel three', 'Puppy kennel four', 'Puppy kennel five', 'Puppy kennel six', 'Puppy kennel seven'].map(function (n) { return [n, CAB]; }), W0),
  function (a, i) { return cage(a, 2, [DOGS[i], DOGS[(i + 3) % 7]], 0, 0.32); });
var dogs1 = deco(S(L1, RD[0] + 0.02, [['Puppy pen one', PAL, { gap: 0.05 }], ['Puppy pen two', PAL, { gap: 0.05 }], ['Puppy pen three', PAL, { gap: 0.05 }]]), function (a, i) { return pen(a, DOGS[i + 4]); })
  .concat(S(L1, RD[0] + 2.2, [['Wire dog crate', 'RollCage_Loaded_01', { gap: 0.05 }], ['Plastic kennel', 'SM_Tote_Lidded_01', { n: 2, gap: 0.15 }]]));
var dogs2 = S(L2, RD[0] + 0.02, [['Leash pegs', GIP], ['Collar pegs', GIP], ['Dog food gondola', GI], ['Chew bone gondola', GIL], ['Treat bins', BULK], ['Harness spinner', SPIN], ['Dog coat rack', GWP]]);
var dt = tail(RD, 'back', { a: ['Dog food bags', 'Bag_PetFood_01', 2], gold: ['Golden dog', 'pets/animal-dog', 4], cart: ['Dog cart', 'pets/animal-dog*1.6'], fx: ['Dog bowl', 'Bowl_01'], clerk: 'Dog clerk' });
AREAS.dogs = area(RD, compose([dogs0, dogs1, dogs2, dt[0], dt[1], dt[2]]));

// Pet food: tall gondolas across the middle, bulk bins and pallets of bags in front of them, the food displays at the east end
var RP = [-10.4, -4.5, -6.6, -4.0];
function bags(list) {
  return list.map(function (p) { return g(BAG, p[0], p[1], 1.15, 0.061); });
}
var PALB = { free: true, on: bags([[-0.17, -0.1], [0.17, -0.1], [-0.17, 0.1], [0.17, 0.1], [0, 0]]) };
var food0 = N(L3, RP[0] + 0.02, ['Dog food wall', 'Puppy food wall', 'Cat food wall', 'Kitten food wall', 'Senior food wall', 'Grain free wall', 'Wet food wall'].map(function (n) { return [n, GWT]; }));
var food1 = S(L4, RP[0] + 0.02, [['Bulk kibble bins', BULK, { n: 2 }], ['Bulk treat bins', BULK, { n: 2, gap: 0.1 }], ['Dog food pallet', PAL, Object.assign({ gap: 0.1 }, PALB)],
  ['Cat food pallet', PAL, Object.assign({ gap: 0.05 }, PALB)], ['Seed and litter pallet', PAL, Object.assign({ gap: 0.05 }, PALB)]]);
var food2 = N(L3, RP[0] + 3.84, [['Canned food spinner', SPIN], ['Raw and frozen spinner', SPIN], ['Supplement spinner', SPIN], ['Dental chew spinner', SPIN]])
  .concat(S(L4, RP[0] + 4.3, [['Bowl spinner', SPIN], ['Feeder spinner', SPIN], ['Food scoop spinner', SPIN]]));
var pft = tail(RP, 'front', { a: ['Food bags', 'Bag_PetFood_01', 2], gold: ['Golden bowl', 'pw/Bowl_01', 5], cart: ['Food cart', 'pw/Bag_PetFood_01'], fx: ['Food scale', 'Scale_Counter_01'], clerk: 'Food clerk' });
AREAS.petfood = area(RP, compose([food0, food1, food2, pft[0], pft[1], pft[2]]));

// Toys and treats: pegboard walls of toys, treat bins and cases, the tables of plush and the bins of balls
var RT = [-3.3, 3.3, -6.6, -4.0];
var PLUSH = ['pets/animal-dog*1.6', 'pets/animal-cat*1.6', 'pets/animal-panda*1.4', 'pets/animal-bunny*1.5', 'pets/animal-fox*1.5'];
var toys0 = N(L3, RT[0] + 0.02, ['Rope toy wall', 'Squeaky toy wall', 'Ball wall', 'Chew toy wall', 'Catnip toy wall', 'Feather wand wall', 'Puzzle toy wall'].map(function (n) { return [n, GWP]; }));
var toys1 = S(L4, RT[0] + 0.02, [['Treat bulk bins', BULK, { n: 2 }], ['Biscuit case', 'GlassCase_Locked_10', { gap: 0.1 }], ['Jerky bins', BULK, { n: 2, gap: 0.1 }], ['Treat jars table', PROMO, { gap: 0.1 }], ['Training treat pegs', SPIN, { gap: 0.1 }]]);
var toys2 = deco(N(L3, RT[0] + 3.9, [['Plush toy table', PROMO], ['Tennis ball bin', DUMP], ['Ball bin two', DUMP], ['Toy spinner', SPIN], ['Rope spinner', SPIN]])
  .concat(S(L4, RT[0] + 4.5, [['Dental treat pegs', GIP], ['Training treat spinner', SPIN]])), function (a, i) { return i < 1 ? [on(PLUSH[i], a.x, a.z, 0.62, 1, 0.3)] : []; });
var tyt = tail(RT, 'front', { a: ['Treat tubs', 'FoodTub_Stack_01', 2], gold: ['Golden bone', 'bone', 1], cart: ['Toy cart', 'pets/animal-dog*1.2'], fx: ['Toy basket', 'Basket_Hand_Full_01'], clerk: 'Toy clerk' });
AREAS.ptoys = area(RT, compose([toys0, toys1, toys2, tyt[0], tyt[1], tyt[2]]));

// Beds and furniture: pallets with beds and cushions, pet sofas and chairs, and the cushion pegs
var RB = [4.5, 10.9, -6.6, -4.0];
var beds0 = N(L3, RB[0] + 0.02, ['Plush bed pallet', 'Orthopedic bed pallet', 'Round bed pallet', 'Donut bed pallet', 'Cave bed pallet', 'Heated bed pallet', 'Cooling mat pallet'].map(function (n, i) {
  return [n, PAL, { gap: 0.02, free: true, on: [k(i % 2 ? 'furn/rugRound*0.5' : 'furn/bedDouble*0.4', 0, 0, 1, 0.061), k('furn/pillow*1.1', 0.12, 0.1, 1, 0.12), k(['pets/animal-dog*1.4', 'pets/animal-cat*1.4', 'pets/animal-bunny*1.3'][i % 3], 0, 0, 1, 0.16)] }];
}));
var beds1 = S(L4, RB[0] + 0.02, [['Pet sofa', PAL, { free: true, on: [k('furn/loungeSofa*0.45', 0, 0, 1, 0.061), k('pets/animal-cat*1.4', 0, 0, 1, 0.2)] }], ['Pet armchair', PAL, { gap: 0.1, free: true, on: [k('furn/loungeChair*0.5', 0, 0, 1, 0.061), k('pets/animal-dog*1.2', 0, 0, 1, 0.2)] }],
  ['Pet bench', PAL, { gap: 0.1, free: true, on: [k('furn/bench*0.45', 0, 0, 1, 0.061)] }], ['Pet coffee table', PAL, { gap: 0.1, free: true, on: [k('furn/tableCoffee*0.5', 0, 0, 1, 0.061)] }], ['Pet bookcase', PAL, { gap: 0.1, free: true, on: [k('furn/bookcaseOpenLow*0.5', 0, 0, 1, 0.061)] }]]);
var beds2 = N(L3, RB[0] + 4.7, [['Cushion spinner', SPIN], ['Blanket spinner', SPIN], ['Pillow spinner', SPIN]])
  .concat(S(L4, RB[0] + 3.8, [['Hammock pegs', GIP], ['Rug spinner', SPIN], ['Mat spinner', SPIN], ['Bandana spinner', SPIN]]));
var bdt = tail(RB, 'front', { a: ['Pillows', 'Basket_Hand_Full_01', 2], gold: ['Golden cushion', 'furn/pillow', 2.4], cart: ['Bed cart', 'furn/pillow*1.4'], fx: ['Blanket basket', 'Basket_Hand_Full_01'], clerk: 'Bed clerk' });
AREAS.beds = area(RB, compose([beds0, beds1, beds2, bdt[0], bdt[1], bdt[2]]));

// Grooming: the salon in the wing, glass fronted on the lot: tubs and dryers along the east wall, tables in the middle and the
// goods along the wall to the vet's room
var RG = [11.4, 17.7, -5.8, 0.7];
var groom0 = deco(strip('k', 17.94, -5.3, [['Grooming tub one', 'SM_Bathtub_Alcove_01'], ['Dryer one', 'SM_FloorFan_Drum_01'], ['Grooming tub two', 'SM_Bathtub_Alcove_01'], ['Dryer two', 'SM_FloorFan_Drum_01'],
  ['Grooming tub three', 'SM_Bathtub_Alcove_01'], ['Dryer three', 'SM_FloorFan_Drum_01'], ['Dryer four', 'SM_FloorFan_Drum_01']], { gap: 0.03 }),
function (a, i) { return i % 2 === 0 && i < 6 ? [on(['pets/animal-dog*1.5', 'pets/animal-fox*1.4', 'pets/animal-dog*1.3'][i / 2], a.x - 0.02, a.z, 0.26, 1, -Math.PI / 2)] : []; });
var groom1 = deco(S(-2.4, 11.9, ['Grooming table one', 'Grooming table two', 'Grooming table three', 'Grooming table four', 'Grooming table five'].map(function (n) { return [n, STEEL, { gap: 0.08 }]; })),
  function (a, i) { return [on(['pets/animal-cat*1.4', 'pets/animal-dog*1.5', 'pets/animal-dog*1.3', 'pets/animal-cat*1.3', 'pets/animal-fox*1.4'][i], a.x, a.z, a.h + 0.01, 1, 0.3)]; });
var groom2 = S(-5.8, 13.25, [['Shampoo wall', GWT], ['Conditioner wall', GW], ['Brush and comb wall', GWP], ['Clipper wall', GWP], ['Towel and dryer wall', GW], ['Bandana and bow pegs', GWP], ['Flea and tick pegs', GW]]);
var grt = tailAt({ a: ['Salon towels', 'Towel_Stack_01', 2, 16.8, -4.6], lights: [[13.4, -1.0], [16.0, -4.0]], gold: ['Golden brush', 'pw/SM_PaintBrush_01', 16.9, 0.1, 4],
  cart: ['Salon cart', 'SM_ToolCart_01', 'pets/animal-cat*1.2', 12.2, 0.0], mat: [14.3, 0.45], stool: [16.3, -1.2], bin: [11.9, -4.2], fx: ['Hamper', 'Basket_Hand_Full_01', 17.4, -5.4], clerk: ['Groomer', 15.0, -3.4, 'n'] });
AREAS.groom = area(RG, compose([groom0, groom1, groom2, grt[0], grt[1], grt[2]]));

// The vet's room behind the salon and the break room at the east end of the stockroom are places built a piece at a time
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
var VZ = -10.6;
var WING = {
  rest: {
    rect: [11.4, 17.7, VZ, -6.4],
    visit: [],
    ups: [
      pack(nm('An exam table'), pw(STEEL, 14.4, -8.6, 's', { spots: 0, on: [['pets/animal-dog*1.5', 0, 0, 0, 0.45, 1]] })),
      pack(nm('A scale and a sink'), pw('Scale_Counter_01', 16.9, -7.0, 's', { spots: 0 }), pw('SM_Vanity_Sink_01', 12.4, -10.25, 's', { spots: 0 }), KIT.wp('MirrorCabinet_01', 12.4, -10.55, 's', 0.45)),
      pack(nm('Medicine cabinets'), pw('GarageCab_Tall_05', 13.6, -10.3, 's', { spots: 0, n: 2 }), pw('GarageCab_Tall_05', 16.3, -10.3, 's', { spots: 0, n: 2 })),
      pack(nm('A wall chart and a lamp'), KIT.wp('Menu_Board_Wall_01', 17.0, -10.5, 's', 0.5), KIT.wp('SM_Light_Strip_4ft_01', 14.4, -8.6, 's', 1.0)),
      pack(nm('A vet in a white coat'), { staff: [15.4, -8.6, 'b'] }),
      pack(nm('A microscope and trolley'), pw('SM_ToolCart_01', 13.2, -8.1, 's', { spots: 0, on: [['furn/laptop', 0, 0, 0, 0.47, 0.7]] })),
      pack(nm('A bench and magazine rack'), pw('DiningBench_01', 14.8, -6.8, 'n', { spots: 0 }), pw('NewspaperRack_01', 17.3, -6.9, 'n', { spots: 0 })),
      pack(nm('Plants and a rug'), pw('Planter_Tall_01', 11.8, -7.0, 's', { spots: 0 }), pw('Planter_Tall_01', 17.4, -10.2, 's', { spots: 0 }), rug(13.2, 15.6, -7.6, -6.7, 0x1ea896))
    ]
  },
  lounge: KIT.copy(WING_HW.lounge)
};
shift(WING.lounge, 29.6, 14.1);
// the two locker banks stood across the doorway in the wall; they go either side of it
WING.lounge.ups[0].piece.forEach(function (e, i) { if (e.pw) e.z = [-11.6, -14.2][i]; });

var DOORS = [-5.5, 5.5];
var DOCKS = [0];
var FRONT_Z = 1.0;
var DECOR = { front: [], stock: [], out: [], side: [], wing: [] };
// the customer restrooms: a block outside the west wall near the front, its door in the wall at z -3.8
var WC = KIT.wc(-11.2, -1, -5.5, -2.1, -3.8);
DECOR.wing = cat(WC.decor, [
  room(11.4, 17.7, -6.4, 0.7, 'checker'), room(11.4, 17.7, VZ, -6.4, 'cream'), room(11.6, 17.8, -17.3, -11.1, 'cream'),
  // the wall between the salon and the vet, low so the camera sees in, open at a doorway
  KIT.low(13.1, 17.7, -6.1, -5.9)
], [
  // what stands in the vet's room and the break room from the first day: shelves of supplies, crates, a second exam bench with a patient,
  // plants and rugs
  pw('SM_Shelving_Wire_Loaded_12', 15.0, -10.45, 's', { spots: 0 }), pw('SM_Shelving_Wire_Loaded_12', 17.2, -9.3, 'k', { spots: 0 }),
  pw('SM_Crate_Plastic_01', 17.2, -7.9, 's', { spots: 0, n: 2 }), pw('WasteBin_01', 12.0, -7.8, 's', { spots: 0 }),
  pw(STEEL, 12.7, -8.6, 's', { spots: 0, on: [['pets/animal-tiger*1.4', 0, 0, 0, 0.45, 1]] }), rug(15.8, 17.4, -8.6, -7.6, 0xc9a77a),
  pw('Planter_Tall_01', 17.5, -11.6, 's', { spots: 0 }), pw('SM_Crate_Plastic_01', 12.6, -11.6, 's', { spots: 0, n: 3 }), rug(14.0, 16.6, -14.4, -13.0, 0x8f3b3b)
]);

// what each Checkouts level adds besides tills, as in plan.js: racks and carriers by the door, jars and recycling, a bench
var FRONT = [
  [2, 'pw/SpinnerRack_01_Stocked', -8.6, FRONT_Z - 0.55, 0], [2, 'pw/SpinnerRack_01_Stocked', -7.9, FRONT_Z - 0.55, 0], [2, 'pw/SpinnerRack_01_Stocked', -7.2, FRONT_Z - 0.55, 0],
  [4, 'pw/SM_Tote_Lidded_01', 4.6, FRONT_Z - 0.55, Math.PI], [4, 'pw/SM_Tote_Lidded_01', 5.2, FRONT_Z - 0.55, Math.PI], [4, 'pw/SM_Tote_Lidded_01', -4.6, FRONT_Z - 0.55, Math.PI],
  [8, 'pw/KitCab_Base_Door_10', 9.0, FRONT_Z - 0.5, Math.PI], [8, 'pw/FoodTub_Stack_01', 8.83, FRONT_Z - 0.5, Math.PI, 0.44], [8, 'pw/FoodTub_Stack_01', 9.0, FRONT_Z - 0.5, Math.PI, 0.44],
  [8, 'pw/FoodTub_Stack_01', 9.17, FRONT_Z - 0.5, Math.PI, 0.44], [8, 'pw/SM_Tote_Lidded_01', 10.2, FRONT_Z - 0.5, Math.PI, 0],
  [10, 'pw/DiningBench_01', -6.7, FRONT_Z - 0.55, Math.PI], [10, 'pw/Planter_Tall_01', 6.6, FRONT_Z - 0.55, 0], [10, 'pw/Bowl_01', -2.8, FRONT_Z - 0.4, 0]
];
var frontRuns = [];
[[-3.3, 'n', 6], [-3.25, 's', 6], [-1.5, 'n', 2], [-1.45, 's', 2]].forEach(function (r) {
  var list = [GI, GIL, GI, GIP, GI, GIL, GI, GIP, GI].map(function (m) { return ['Shop mat', m]; });
  (r[1] === 'n' ? N : S)(r[0], -8.9, list.slice(0, r[2]), { gap: 0.02, s: 0 }).forEach(function (u) { frontRuns = frontRuns.concat(u.piece); });
});
DECOR.front = cat(frontRuns, [
  pw('Planter_Tall_01', -2.9, FRONT_Z - 0.45, 's', { spots: 0 }), pw('Planter_Tall_01', 2.9, FRONT_Z - 0.45, 's', { spots: 0 }),
  { m: 'furn/bench', x: -5.6, z: FRONT_Z - 0.5, r: Math.PI, k: 1.5 }, { m: 'furn/bench', x: 5.8, z: FRONT_Z - 0.5, r: Math.PI, k: 1.5 }
]);
// the stockroom: a back row and a middle row of racking with the docks and the stock doors left clear, pallets of bags, a pallet jack
var stockGoods = [];
var STOCK = ['food', 'litter', 'hay', 'cases', 'bedding', 'food', 'crates', 'water'];
for (var gz = 0; gz < 2; gz++) {
  for (var gx = 0; gx < 11; gx++) {
    var sx = -9.4 + gx * 1.8;
    var sz = gz ? -13.2 : -15.6;
    if (Math.abs(sx) < 3.4) continue;
    if (DOORS.some(function (d) { return Math.abs(sx - d) < 1.3; }) && gz) continue;
    var kind = STOCK[(gx + gz * 3) % STOCK.length];
    stockGoods.push(pw('Pallet_01', sx, sz, 's', { spots: 0 }));
    if (kind === 'food') stockGoods.push(pw('Bag_PetFood_01', sx - 0.2, sz - 0.1, 's', { spots: 0, n: 2 }), pw('Bag_PetFood_01', sx - 0.2, sz + 0.1, 's', { spots: 0, n: 2, y: 0.3 }));
    else if (kind === 'litter') stockGoods.push(pw('PalletLoad_Cases_01', sx, sz, 's', { spots: 0 }));
    else if (kind === 'hay') stockGoods.push(pw('SM_Sack_Stack_01', sx, sz, 's', { spots: 0 }));
    else if (kind === 'cases') stockGoods.push(pw('PalletLoad_Water_01', sx, sz, 's', { spots: 0 }));
    else if (kind === 'bedding') stockGoods.push(pw('SM_Sack_Stack_01', sx - 0.2, sz, 's', { spots: 0 }), pw('Bag_PetFood_01', sx + 0.25, sz, 's', { spots: 0, n: 1 }));
    else stockGoods.push(pw('SM_Crate_Plastic_01', sx, sz, 's', { spots: 0, n: 3 }));
  }
}
DECOR.stock = cat(stockGoods, [
  pw('RollCage_Loaded_01', -8.6, -12.4, 's', { spots: 0 }), pw('PalletJack_01', 8.6, -12.4, 's', { spots: 0 }), pw('DeliveryBoxes_Dolly_01', -7.2, -12.4, 's', { spots: 0 }),
  pw('SM_Shelving_Wire_Loaded_12', -10.2, -16.9, 'b', { spots: 0 }), pw('SM_Shelving_Wire_Loaded_12', 7.0, -16.9, 's', { spots: 0 }), pw('SM_Shelving_Wire_Loaded_12', 9.0, -16.9, 's', { spots: 0 })
]);
// outside: the patio between the front and the lot with benches, tables, planters and a water bowl for the dogs
var patio = [];
[-7.2, 7.2].forEach(function (px) {
  patio.push(pw('Table_Cafe_Round_01', px, 2.0, 's', { spots: 0 }), pw('Chair_Metal_Cafe_01', px - 0.5, 2.0, 'b', { spots: 0 }), pw('Chair_Metal_Cafe_01', px + 0.5, 2.0, 'k', { spots: 0 }));
});
DECOR.out = cat(patio, [
  { m: 'furn/bench', x: -4.2, z: 1.75, r: Math.PI, k: 1.5 }, { m: 'furn/bench', x: 4.2, z: 1.75, r: Math.PI, k: 1.5 },
  pw('Planter_Tall_01', -3.3, 2.5, 's', { spots: 0 }), pw('Planter_Tall_01', 3.3, 2.5, 's', { spots: 0 }), pw('Planter_Tall_01', -10.4, 2.3, 's', { spots: 0 }), pw('Planter_Tall_01', 10.4, 2.3, 's', { spots: 0 }),
  pw('Bowl_01', -2.2, 2.7, 's', { spots: 0 }), pw('Bowl_01', 2.2, 2.7, 's', { spots: 0 }),
  pw('SM_Dumpster_01', 13.2, -19.4, 'b', { spots: 0 }), pw('SM_Dumpster_01', 15.6, -19.4, 'b', { spots: 0 }),
  pw('Pallet_01', -2.6, -19.3, 's', { spots: 0 }), pw('Bag_PetFood_01', -2.75, -19.3, 's', { spots: 0, n: 2 }), pw('Pallet_01', 2.6, -19.3, 's', { spots: 0 }), pw('PalletLoad_Cases_01', 2.6, -19.3, 's', { spots: 0 }),
  { m: 'car/tractor-shovel', x: -2.9, z: -22.0, r: 0.4, k: 1 }, pw('RollCage_Loaded_01', -3.4, -22.7, 's', { spots: 0 }), pw('DeliveryBoxes_Dolly_01', -1.6, -22.8, 's', { spots: 0 })
]);

function cards() {
  var out = { lot: [-8, 15, 3.2, 9.2], dock: [-5, 5, -17.4, -12], hall: [-8, 6, -3.8, 0.4], garden: [-23.2, -17, -6, 0.8], rest: [11.8, 17.4, -10.4, -6.6], lounge: [12.4, 17.4, -16.6, -11.4] };
  [['fish', RF], ['small', RS], ['cats', RC], ['dogs', RD]].forEach(function (d) {
    var r = d[1];
    out[d[0]] = [r[0] + 0.4, r[1] - 0.2, r[2] + 0.2, -7.0];
  });
  [['petfood', RP], ['ptoys', RT], ['beds', RB]].forEach(function (d) {
    var r = d[1];
    out[d[0]] = [r[0] + 0.2, r[1], -6.7, r[3]];
  });
  out.groom = [11.6, 17.7, -5.9, 0.4];
  return out;
}

var SHELL_PET = {
  kind: 'petcottage',
  front: FRONT_Z, back: -11, edge: 11, wing: 18, sb: -17.5, lane: -11.6,
  nav: {
    grid: [-16.5, -11.4, 140, 52],
    // the hall's walls, the wing's east and back walls, the wall between the salon and the vet (open at a doorway), and the doors in the hall's
    // west wall (the restrooms) and east wall (the salon)
    walls: [[-11.6, -10.4, -11.5, 1.5], [10.4, 11.6, -11.5, 1.5], [17.4, 18.6, -11.5, 1.5], [11.6, 17.4, -11.3, -10.7], [13.1, 17.4, -6.15, -5.85]],
    back: [-11.4, 11.4, 99], front: [-11.4, 18.4, 18.4],
    gaps: [[-11.8, -10.2, -4.6, -3.0], [10.2, 11.8, -4.7, -3.1]]
  },
  lot: [3, 9.4], lotX: [-8.8, 16.0], walks: [0], aisle: 6.2, drive: 17.6, exit: -10.2, road: 21.2, curb: 10.2, yard: -21.8,
  stand: 0, busX: 6.5,
  spots: { lot: [0, 6.2], taxi: [0, 10], dock: [0, -19.8] },
  tags: { hall: [0, 1.3, -1.5], lot: [-4, 0.8, 6.2], taxi: [0, 1.2, 10.2], dock: [0, 1.0, -18.6] },
  garden: { rect: [-23.6, -16.6, -6.5, 1.0], gate: -20.1, till: [-18.65, 1.55], lane: -13.4, desk: 'pw/Table_Cafe_Round_01' },
  wingDoor: { out: [9.9, -3.9], in: [11.8, -3.9], bar: false, wc: WC.door },
  bounds: [-30, 26, -28, 14], zoom: [8, 150], fit: 40, turn: Math.PI / 4,
  light: { target: [-3, -6], at: [-19, 23, 9], box: [-40, 36, 34, -34] },
  pylon: [-6.2, 9.8],
  site: [[-44, 36, -38, 9.4]],
  nature: {
    zones: [
      { r: [-31, -27.5, -26, 9.4], tr: ['oak', 'col', 'lol'], t: 5, b: 16, g: 10, f: 8, k: 1.2 },
      { r: [-27.5, -13.5, -27, -10.6], tr: ['oak', 'pine'], t: 8, b: 14, g: 8, f: 4, k: 1.2 },
      { r: [-27.5, -14.5, 3.4, 9.4], tr: ['col'], t: 2, b: 14, g: 10, f: 12, k: 0 },
      { r: [-14.2, -11.6, 3.4, 9.4], tr: [], t: 0, b: 6, g: 8, f: 10, k: 0 },
      { r: [23.5, 31, -28, 9.4], tr: ['oak', 'col'], t: 5, b: 14, g: 10, f: 8, k: 1.2 },
      { r: [18.7, 20.0, -17, 9.4], tr: [], t: 0, b: 10, g: 10, f: 14, k: 0 },
      { r: [-31, 31, -40, -28], tr: ['pine', 'oak'], t: 14, b: 8, g: 0, f: 0, k: 0 }
    ],
    clear: [[-13.4, 19.0, 3, 10.6], [-27, -16.0, -10.6, 3.4], [-15.8, -10.8, -5.8, -1.8], [-14, 23, -26.5, -17.6], [19.8, 22.8, -26, 10.6], [-14.5, -12.3, 3, 10.6]]
  },
  decor: { out: DECOR.out, stock: DECOR.stock }
};

export var PET = Object.assign({}, HARDWARE, {
  type: 'pet',
  shell: SHELL_PET,
  home: { x: -2, z: -5, w: 44 },
  hall: [-11, 11, -11, 1], stock: [-11, 18, -17.5, -11], doors: DOORS, docks: DOCKS,
  idle: [-9, -7.5, -3.4, -1.8, 1.8, 3.4, 7.5, 9].map(function (x) { return [x, -12.0]; }),
  // the checkout bank runs along the front, with the entrance's way kept clear
  bank: { x: -6.395, z: -1.0, cross: -3.8, exit: -0.2, span: 10.4, gap: [-2, 2] },
  desk: { x: -9.8, z: 0.0, n: 1 },
  tillW: { lane: 1.6, self: 1.1 },
  // a card frames its zone with little to spare
  cardPad: 0.5,
  areas: AREAS,
  cards: cards(),
  order: ['petfood', 'ptoys', 'fish', 'small', 'cats', 'dogs', 'beds', 'groom'],
  wing: WING,
  wc: WC,
  decor: DECOR,
  front: FRONT,
  // the hardware store's own fields are not the pet store's
  yard: undefined,
  svc: undefined,
  run: true,
  floor: [
    { r: [-11, 11, -11, 1], finish: 'planks' },
    { r: [-11, 18, -17.5, -11], finish: 0xb7b1a4 }
  ],
  tint: { wall: 0xf0e2c8 },
  entrances: [{ x: 0, w: 4, name: 'sign.p_pet', basket: [-1.15, 0.3], greeter: [-1.75, 0.25, Math.PI / 2] }],
  laneM: [['pw/KitCab_Base_Door_10', -0.15, -0.85, -Math.PI / 2], ['pw/KitCab_Base_Door_10', -0.15, -0.35, -Math.PI / 2], ['pw/KitCab_Base_Door_10', -0.15, 0.15, -Math.PI / 2],
    ['pw/KitTop_10', -0.15, -0.85, -Math.PI / 2, 0.44], ['pw/KitTop_10', -0.15, -0.35, -Math.PI / 2, 0.44], ['pw/KitTop_10', -0.15, 0.15, -Math.PI / 2, 0.44], ['pw/Register_Classic_01', -0.15, 0.2, -Math.PI / 2, 0.48]],
  wingBoard: 'board.p_staff',
  bankFloor: 0xc9a77a,
  carry: { bag: ['pw/Bag_PetFood_01*0.9', 0.03], basket: ['pw/Basket_Hand_Full_01*1.2', 0.07], plant: ['pets/animal-dog*4', 0] },
  models: ['pw/Bowl_01*3', 'pets/animal-dog*4.4', 'pets/animal-dog*4', 'pets/animal-fox*4', 'pw/KitCab_Base_Door_10', 'pw/KitTop_10', 'pw/Register_Classic_01', 'pw/Basket_Hand_Full_01', 'pw/Bag_PetFood_01', 'pw/Planter_Tall_01', 'pw/Bowl_01',
    'car/sedan', 'car/suv', 'car/van', 'car/delivery', 'roads/construction-cone', 'flora/sn-stylised-tree-8*0.42', 'furn/pottedPlant', 'pets/animal-dog*2.2', 'pets/animal-cat*2.2',
    'pw/Table_Cafe_Round_01', 'pw/Chair_Metal_Cafe_01', 'pw/DiningBench_01', 'forest/fence']
});
export { AREAS };
