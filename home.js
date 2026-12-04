// The Main Street Home Warehouse as data: a flat-pack furniture superstore on one level. Five room sets (living, bedrooms, kitchens and
// dining, home office, kids' rooms) in two bands along a painted one-way path, the market hall of small goods and the self-serve
// warehouse beside them, then the checkouts, a bistro, the restaurant and a kids' play area across the front, the customer loading
// canopy on the east side, and a receiving strip with a delivery yard behind. Room sets and the market hall are laid out in rows with
// the helpers of hardware.js; what the shop kits do not have (a rug path, a play area) is built from boxes and the furniture kit.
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
var SZ = HK.SZ;
var strip = function (f, l, x, list, d) { return HK.strip(f, l, x, list, Object.assign({ gap: 0.04 }, d)); };
var staff = HK.staff;
var put = HK.put;
var floorSet = HK.floorSet;
var compose = HK.compose;
var nm = HK.nm;

// sizes in metres of the models this store uses that the hardware store does not
/*SZ*/
Object.assign(SZ, {
  'Basket_Stack_01': [0.56,0.41,0.8],
  'Blender_01': [0.17,0.199,0.402],
  'Bowl_01': [0.164,0.164,0.07],
  'CardboardBale_01': [1.5,0.768,1.006],
  'DeliveryBoxes_Dolly_01': [0.9,0.639,0.95],
  'DiningChair_Padded_01': [0.45,0.5,0.92],
  'DiningTable_Rect_01': [1.6,0.9,0.752],
  'DumpBin_Wire_01': [0.8,0.6,0.85],
  'FlatCart_15': [1.52,0.78,1],
  'Gondola_Island_10': [1,1,1.8],
  'Gondola_Island_Low_10': [1,1,1.4],
  'Gondola_Island_Peg_10': [1,1,1.8],
  'Gondola_Wall_10': [1,0.55,1.8],
  'Kettle_Electric_01': [0.241,0.18,0.246],
  'Kiosk_Cash_01': [0.6,0.73,1.55],
  'KitCab_Base_Door_10': [1,0.6,0.88],
  'KitTop_10': [1,0.64,0.08],
  'KnifeBlock_01': [0.13,0.226,0.241],
  'MixingBowls_01': [0.31,0.31,0.12],
  'MugTree_01': [0.406,0.406,0.328],
  'PalletRack_Bay_27_Loaded': [2.73,1.03,2.41],
  'Pan_CastIron_01': [0.395,0.278,0.058],
  'Pan_Frying_01': [0.445,0.29,0.058],
  'Plate_Stack_01': [0.268,0.268,0.11],
  'Pot_Sauce_01': [0.366,0.192,0.134],
  'Pot_Stock_01': [0.37,0.276,0.228],
  'ProduceStand_Tiered_10': [1,0.8,1.2],
  'RecycleBin_Dual_01': [0.556,0.375,0.61],
  'RollCage_Loaded_01': [0.915,0.75,1.7],
  'Rug_Runner_01': [2,0.7,0.012],
  'SM_AirFryer_01': [0.27,0.339,0.32],
  'SM_Bar_Section_20': [2,0.7,1.1],
  'SM_BoothTable_12': [1.2,0.7,0.754],
  'SM_Booth_Single_12': [1.2,0.603,1.129],
  'SM_Bowl_Stack_01': [0.164,0.164,0.13],
  'SM_Canister_Set_01': [0.361,0.141,0.254],
  'SM_Colander_01': [0.35,0.258,0.111],
  'SM_ConvexMirror_Wall_01': [0.6,0.363,0.802],
  'SM_CuttingBoard_Plastic_01': [0.36,0.25,0.019],
  'SM_CuttingBoard_Wood_01': [0.4,0.28,0.038],
  'SM_DiningChair_Shell_01': [0.46,0.508,0.925],
  'SM_DiningChair_Wood_01': [0.45,0.5,0.92],
  'SM_DiningTable_Round_01': [1.1,1.1,0.75],
  'SM_DishTowel_01': [0.203,0.3,0.038],
  'SM_DunnageRack_12': [1.2,0.55,0.3],
  'SM_FruitBowl_01': [0.29,0.29,0.092],
  'SM_Glass_Tumbler_01': [0.08,0.08,0.12],
  'SM_Griddle_FlatTop_10': [1,0.753,1.1],
  'SM_Hood_Canopy_10': [1,1.23,0.602],
  'SM_Jar_Glass_01': [0.108,0.108,0.169],
  'SM_Kettle_Stovetop_01': [0.27,0.224,0.213],
  'SM_Light_Pendant_Diner_01': [0.41,0.41,0.8],
  'SM_OilBottles_01': [0.2,0.1,0.222],
  'SM_OvenMitt_01': [0.204,0.3,0.043],
  'SM_PassShelf_HeatLamp_15': [1.5,0.4,0.58],
  'SM_PlaceSetting_01': [0.45,0.32,0.096],
  'SM_PlantPot_Herbs_01': [0.155,0.148,0.21],
  'SM_Plate_01': [0.268,0.268,0.03],
  'SM_PlatformTruck_01': [0.9,0.639,0.95],
  'SM_Range_Com_6Burner_10': [1,0.755,1.2],
  'SM_RollingPin_01': [0.45,0.072,0.072],
  'SM_Sack_Stack_01': [0.58,0.58,0.649],
  'SM_SaladBar_15': [1.52,0.81,1.416],
  'SM_SaltPepper_01': [0.148,0.068,0.198],
  'SM_ServerStation_01': [1,0.59,1.17],
  'SM_Shelving_Wire_Loaded_12': [1.22,0.47,1.8],
  'SM_SlowCooker_01': [0.4,0.262,0.23],
  'SM_SteamTable_15': [1.5,0.76,0.96],
  'SM_TableTent_Candle_01': [0.211,0.094,0.125],
  'SM_Teacup_01': [0.168,0.162,0.067],
  'SM_ToasterOven_01': [0.45,0.338,0.25],
  'SM_ToolCart_01': [0.78,0.5,0.942],
  'SM_Tray_Serving_01': [0.45,0.3,0.046],
  'SM_UtensilCrock_01': [0.178,0.152,0.346],
  'SM_WineGlass_01': [0.088,0.088,0.2],
  'ServiceDesk_20': [2,0.8,1.359],
  'Sideboard_01': [1.5,0.45,0.85],
  'SpinnerRack_01': [0.5,0.5,1.7],
  'StandMixer_01': [0.248,0.371,0.36],
  'Toaster_01': [0.28,0.181,0.193],
  'Towel_Stack_01': [0.408,0.292,0.156],
  'WallClock_Kitchen_01': [0.28,0.052,0.28]
});
/*END*/
// the sizes of the furniture, pet and toy models this store draws, in the model's own units: width, height, depth
/*FS*/
var FS = {
  'furn/bathroomMirror': [0.301,0.435,0.144],
  'furn/bear': [0.39,0.45,0.247],
  'furn/bedBunk': [1.623,0.98,1.892],
  'furn/bedDouble': [1.623,0.505,1.912],
  'furn/bedSingle': [1.623,0.505,1.892],
  'furn/bench': [0.4,0.47,0.2],
  'furn/benchCushion': [0.4,0.46,0.2],
  'furn/benchCushionLow': [0.42,0.2,0.22],
  'furn/bookcaseClosed': [0.4,0.85,0.25],
  'furn/bookcaseClosedDoors': [0.56,0.85,0.27],
  'furn/bookcaseClosedWide': [0.8,0.79,0.25],
  'furn/bookcaseOpen': [0.4,0.88,0.25],
  'furn/bookcaseOpenLow': [0.4,0.4,0.25],
  'furn/books': [0.15,0.104,0.095],
  'furn/cabinetBed': [0.266,0.233,0.217],
  'furn/cabinetBedDrawer': [0.266,0.263,0.381],
  'furn/cabinetBedDrawerTable': [0.266,0.263,0.381],
  'furn/cabinetTelevision': [0.8,0.31,0.25],
  'furn/cabinetTelevisionDoors': [1.16,0.31,0.28],
  'furn/cardboardBoxClosed': [0.212,0.281,0.212],
  'furn/cardboardBoxOpen': [0.372,0.281,0.212],
  'furn/chair': [0.2,0.47,0.2],
  'furn/chairCushion': [0.2,0.46,0.2],
  'furn/chairDesk': [0.479,0.418,0.443],
  'furn/chairModernCushion': [0.2,0.46,0.2],
  'furn/coatRackStanding': [0.273,0.77,0.273],
  'furn/computerKeyboard': [0.282,0.028,0.118],
  'furn/computerScreen': [0.393,0.294,0.104],
  'furn/desk': [0.734,0.384,0.556],
  'furn/deskCorner': [0.974,0.384,1.151],
  'furn/kitchenBar': [0.43,0.42,0.21],
  'furn/kitchenBarEnd': [0.102,0.42,0.21],
  'furn/kitchenBlender': [0.172,0.16,0.132],
  'furn/kitchenCabinet': [0.43,0.45,0.48],
  'furn/kitchenCabinetDrawer': [0.43,0.45,0.48],
  'furn/kitchenCoffeeMachine': [0.274,0.303,0.33],
  'furn/kitchenFridge': [0.43,0.92,0.317],
  'furn/kitchenFridgeLarge': [0.793,1.323,0.386],
  'furn/kitchenMicrowave': [0.29,0.18,0.23],
  'furn/kitchenSink': [0.43,0.49,0.48],
  'furn/kitchenStove': [0.43,0.45,0.48],
  'furn/kitchenStoveElectric': [0.43,0.45,0.45],
  'furn/lampRoundFloor': [0.152,0.86,0.176],
  'furn/lampRoundTable': [0.152,0.314,0.176],
  'furn/lampSquareFloor': [0.12,0.86,0.12],
  'furn/lampSquareTable': [0.12,0.29,0.12],
  'furn/lampWall': [0.391,0.16,0.259],
  'furn/laptop': [0.6,0.368,0.546],
  'furn/loungeChair': [0.49,0.46,0.41],
  'furn/loungeChairRelax': [0.49,0.63,0.675],
  'furn/loungeDesignChair': [0.73,0.4,0.41],
  'furn/loungeDesignSofa': [1.12,0.4,0.41],
  'furn/loungeDesignSofaCorner': [1.35,0.4,1.35],
  'furn/loungeSofa': [0.98,0.46,0.41],
  'furn/loungeSofaCorner': [0.98,0.46,0.98],
  'furn/loungeSofaLong': [0.98,0.46,0.82],
  'furn/pillow': [0.23,0.222,0.088],
  'furn/pillowBlue': [0.23,0.129,0.063],
  'furn/pillowBlueLong': [0.517,0.222,0.088],
  'furn/pillowLong': [0.387,0.222,0.088],
  'furn/plantSmall1': [0.189,0.28,0.189],
  'furn/plantSmall2': [0.189,0.28,0.189],
  'furn/plantSmall3': [0.17,0.29,0.196],
  'furn/pottedPlant': [0.255,0.536,0.291],
  'furn/radio': [0.315,0.228,0.098],
  'furn/rugDoormat': [0.429,0.01,0.237],
  'furn/rugRound': [0.92,0.01,0.92],
  'furn/sideTable': [0.534,0.384,0.22],
  'furn/sideTableDrawers': [0.534,0.384,0.386],
  'furn/speaker': [0.148,0.636,0.148],
  'furn/speakerSmall': [0.148,0.298,0.133],
  'furn/stoolBar': [0.265,0.435,0.23],
  'furn/stoolBarSquare': [0.153,0.405,0.148],
  'furn/tableCloth': [0.841,0.327,0.447],
  'furn/tableCoffee': [0.661,0.23,0.4],
  'furn/tableCoffeeGlass': [0.661,0.23,0.4],
  'furn/tableCoffeeSquare': [0.4,0.23,0.4],
  'furn/tableCross': [2.029,0.827,1.065],
  'furn/tableGlass': [0.841,0.327,0.447],
  'furn/televisionModern': [0.685,0.455,0.128],
  'furn/televisionVintage': [0.41,0.27,0.27],
  'furn/toaster': [0.188,0.13,0.1],
  'furn/trashcan': [0.496,0.906,0.44],
  'pets/animal-bunny': [1.25,2.129,1.33],
  'pets/animal-elephant': [1.878,1.724,1.528],
  'pets/animal-giraffe': [1.556,1.833,1.416],
  'pets/animal-lion': [1.65,1.85,1.421],
  'pets/animal-monkey': [1.982,1.713,1.326],
  'pets/animal-panda': [1.343,1.62,1.44],
  'pets/animal-penguin': [1.25,1.713,1.35],
  'toy/vehicle-racer': [0.525,0.575,0.875],
  'toy/vehicle-suv': [0.525,0.63,0.875],
  'toy/vehicle-truck': [0.525,0.65,0.863]
};
/*END*/
var AREAS = {};

// each kit's scale in the game; a model is asked for by its width or its longest side in game units
var KSC = { furn: 0.9, pets: 0.08, toy: 1.1, nature: 1.4, food: 0.5, car: 0.47, pw: PW };
function dim(ref) {
  var base = ref.replace(/[%*@~].*$/, '');
  if (base.indexOf('pw/') === 0) return SZ[base.slice(3)];
  var f = FS[base];
  return f && [f[0], f[2], f[1]];
}
function kscale(ref, len, side) {
  var d = dim(ref);
  if (!d) throw new Error('no size for ' + ref);
  var long = side === 'w' ? d[0] : Math.max(d[0], d[1], d[2]);
  return +(len / ((KSC[ref.split('/')[0]] || 1) * long)).toFixed(3);
}
// a ref asked for by its longest side in game units, tinted when a colour is given
function ft(ref, len, tint) {
  return ref + (tint ? '%=' + tint : '') + '*' + kscale(ref, len, 'l');
}
// a ref asked for by its width
function fw(ref, w, tint) {
  return ref + (tint ? '%=' + tint : '') + '*' + kscale(ref, w, 'w');
}
// the depth a model of the given width has
function fd(ref, w) {
  var d = dim(ref);
  return w * d[1] / d[0];
}
// something of another kit stood on a piece of a strip: [ref, along, out, scale, height]
function k(ref, along, out, kk, y) {
  return [ref, along || 0, out || 0, kk, y];
}
function g1(ref, len, tint) {
  return k(ft(ref, len, tint));
}

var EXT = 'SM_FireExtinguisher_01';
// the fixtures are the bare ones: the stocked models carry tins and fruit, which a furniture store does not sell
var GWT = 'Gondola_Wall_10';
var GW = 'Gondola_Wall_10';
var GWP = 'Gondola_Wall_10';
var GI = 'Gondola_Island_10';
var GIL = 'Gondola_Island_Low_10';
var GIP = 'Gondola_Island_Peg_10';
var SPIN = 'SpinnerRack_01';
var PROMO = 'Table_Promo_Tiered_01';
var DUMP = 'DumpBin_Wire_01';
var PAL = 'Pallet_01';
var TIER = 'ProduceStand_Tiered_10';
var RED = 'c8372d';
var GRN = '2f8f5a';
var GLD = 'e8a21c';
var BLU = '5b8fd9';
var CREAM = 0xf2e8d5;
var GREEN = 0x2f6a45;
var PATH = 0xc4553a;

// ---- the footprint. The hall is 38 wide and 22 deep on one level. Along the front, west to east: the kids' play area, the lobby
// with the entrance, the checkouts on both sides of the way in, the restaurant and the collection desk with the east door. Above
// the front strip the painted path runs through the aisles: the first aisle across the hall at z -6.6, up the west side, along
// the back, and down the east side. Between the aisles the back band holds the bedrooms, the kids' rooms, the home office and the
// market hall; the middle band the living rooms, the kitchens and dining, and the self-serve warehouse
var HW = -19;
var HE = 19;
var BK = -21;
var SBK = -27.5;
var AE = 12;
var FRONT_Z = 1.0;
var DOORS = [-7.5, 7.5];
var DOCKS = [-7.5, 0, 7.5];
var RM = {
  bed: [-17.7, -10.7, -19.8, -14.0], nurs: [-10.7, -4.1, -19.8, -14.0], desk: [-4.1, 2.3, -19.8, -14.0],
  mtex: [2.3, 9.9, -19.8, -14.0], mware: [9.9, 17.6, -19.8, -14.0],
  sofa: [-17.7, -9.0, -12.8, -7.4], dine: [-9.0, 0.9, -12.8, -7.4], wh: [3.2, 17.6, -12.8, -7.4]
};

function area(r, ups) {
  var cx = (r[0] + r[1]) / 2;
  return { cx: cx, cz: (r[2] + r[3]) / 2, vacant: r, sign: [cx, r[3] - 0.5, 1.9], floor: [], ups: ups };
}

// a piece made of furniture models: [ref, width, along, out, height, tint, turn] each, placed round the piece's middle and turned
// with it; what stands on something else is flat, so it takes no floor of its own
var PSC = 1.2;
function pc(name, x, z, rot, parts) {
  var c = Math.cos(rot);
  var s = Math.sin(rot);
  return up.apply(null, [nm(name)].concat(parts.map(function (p) {
    var dx = (p[2] || 0) * PSC;
    var dz = (p[3] || 0) * PSC;
    var e = { m: fw(p[0], p[1] * PSC, p[5]), x: x + dx * c + dz * s, z: z - dx * s + dz * c, r: rot + (p[6] || 0), k: 1, y: (p[4] || 0) * PSC };
    if (p[4] > 0) e.flat = 1;
    return e;
  })));
}
// the golden show piece on a low plinth
function gold(name, ref, x, z, w) {
  var base = hi(x - 0.25, x + 0.25, z - 0.2, z + 0.2, 0, 0.1, 0xf1e6cf);
  var kk = ref.indexOf('pw/') === 0 ? w : kscale(ref, w, 'w');
  return up(nm(name), { sign: 'gold' }, base, { m: ref + '%=gold', x: x, z: z, r: 0, k: kk, y: 0.1, flat: 1 });
}

// what a department ends with besides its rows: the sign, crates, lights, a golden piece and a cart; then a rug, a stool, a bin and a
// plant or small thing; then the clerk and the second clerk. They stand in a column at the east end of the room, the stool and the
// bin on the open edge
function tail(r, s) {
  var xr = r[1] - 0.32;
  var z0 = r[2];
  var d = r[3] - r[2];
  var mid = r[0] + (r[1] - r[0] - 1.2) / 2;
  var mt = [mid - 0.55, mid + 0.55, z0 + d * 0.6 - 0.15, z0 + d * 0.6 + 0.15];
  var mat = up(nm(s.mat[0]), rug(mt[0], mt[1], mt[2], mt[3], s.mat[1]), det(mt[0] + 0.05, mt[1] - 0.05, mt[2] + 0.04, mt[3] - 0.04, 0.065, 0.075, 0xf0e6d0));
  var cartGood = s.cart[2];
  return [
    [SIGN, put(s.a[0], 'SM_Crate_Plastic_01', xr, z0 + 0.35, 's', { spots: 0, n: 3 }), lights([[r[0] + 1.3, z0 + 1.9], [r[1] - 1.9, z0 + 1.9]]), gold(s.gold[0], s.gold[1], xr, z0 + 1.45, s.gold[2]),
      floorSet(s.cart[0], [pw('SM_ToolCart_01', xr, z0 + 2.5, 's', { spots: 0 }), on(ft(cartGood, 0.3), xr, z0 + 2.5, 0.4, 1, 0)])],
    [mat, put(s.stool || 'Rolling stool', 'ShopStool_Rolling_01', r[0] + 0.3, r[3] - 0.35, 's', { spots: 0 }),
      put(s.bin[0], s.bin[1], r[0] + 0.8, r[3] - 0.35, 's', { spots: 0 }), s.fx(xr, z0 + 3.5)],
    [staff(s.clerk, xr, z0 + 4.45, 'k'), HELP]
  ];
}

// ---- the room sets: three rows across the room, the cabinets and shelves along the back wall, the large pieces in the middle
// (beds, sofas, tables) and the small ones along the open side, with the east end kept for the tail. A piece is a name and its models
var RUGS = [0xd8c8b4, 0xc8d6c6, 0xccd2e4, 0xe4cec8, 0xd4cbe2];
function showroom(r, spec) {
  var w = r[1] - r[0];
  var d = r[3] - r[2];
  var x0 = r[0] + 0.3;
  var x1 = r[1] - 1.55;
  var zs = [r[2] + 0.45, r[2] + d * 0.42, r[2] + d * 0.78];
  var rows = ['A', 'B', 'C'].map(function (key, ri) {
    var list = spec[key];
    var step = (x1 - x0) / list.length;
    return list.map(function (e, i) {
      var x = x0 + step * (i + 0.5);
      var u = pc(e[0], x, zs[ri], e[2] === undefined ? (ri === 1 ? spec.turn || 0 : 0) : e[2], e[1]);
      // a rug under each large piece
      if (ri === 2) u.piece.unshift(rug(x - step / 2 + 0.06, x + step / 2 - 0.06, zs[2] - 0.5, zs[2] + 0.5, RUGS[(i + 2) % RUGS.length]), det(x - step / 2 + 0.14, x + step / 2 - 0.14, zs[2] - 0.42, zs[2] + 0.42, 0.065, 0.07, 0xf6eee2));
      if (ri === 1) u.piece.unshift(rug(x - step / 2 + 0.04, x + step / 2 - 0.04, zs[1] - 0.85, zs[1] + 0.85, RUGS[i % RUGS.length]), det(x - step / 2 + 0.14, x + step / 2 - 0.14, zs[1] - 0.75, zs[1] + 0.75, 0.065, 0.07, 0xf4ebdc));
      return u;
    });
  });
  return compose([rows[0], rows[1], rows[2], spec.tail[0], spec.tail[1], spec.tail[2]]);
}

// ---- the market hall: gondolas, tables and bins in three rows from the back, with the small goods that suit them
function market(r, spec) {
  var f = r[0] + 0.1;
  return compose([strip('s', r[2] + 0.04, f, spec.A), strip('s', r[2] + 1.45, f, spec.B), strip('s', r[2] + 2.9, f, spec.C), spec.tail[0], spec.tail[1], spec.tail[2]]);
}

// ---- living rooms, with the small-space studio set
var RS = RM.sofa;
var sofaT = tail(RS, { a: ['Cushion crates'], gold: ['Golden sofa', 'furn/loungeSofa', 0.5], cart: ['Sofa cart', null, 'furn/pillowBlueLong'], mat: ['Living rug', 0xc9d8e6], bin: ['Throw bin', 'SM_TrashCan_Steel_01'],
  fx: function (x, z) { return pc('Living plant', x, z, 0, [['furn/pottedPlant', 0.22]]); }, clerk: 'Living clerk' });
AREAS.sofa = area(RS, showroom(RS, {
  A: [['TV cabinet', [['furn/cabinetTelevision', 0.6], ['furn/televisionModern', 0.45, 0, 0, 0.14]]], ['Closed TV cabinet', [['furn/cabinetTelevisionDoors', 0.6], ['furn/televisionVintage', 0.3, 0, 0, 0.14]]],
    ['Wide bookcase', [['furn/bookcaseClosedWide', 0.7]]], ['Open bookcase', [['furn/bookcaseOpen', 0.45]]], ['Speaker pair', [['furn/speaker', 0.13, -0.18], ['furn/speaker', 0.13, 0.18]]],
    ['Coat rack', [['furn/coatRackStanding', 0.25]]], ['Floor lamps', [['furn/lampRoundFloor', 0.14, -0.2], ['furn/lampSquareFloor', 0.1, 0.2]]]],
  B: [['Corner sofa', [['furn/loungeSofaCorner', 0.9]]], ['Sofa', [['furn/loungeSofa', 0.9, 0, 0, 0, null], ['furn/pillow', 0.2, -0.25, 0.05, 0.2]]], ['Long sofa', [['furn/loungeSofaLong', 0.9]]],
    ['Designer sofa', [['furn/loungeDesignSofa', 1.0]]], ['Designer corner sofa', [['furn/loungeDesignSofaCorner', 1.1]]]],
  turn: Math.PI,
  C: [['Coffee table', [['furn/tableCoffee', 0.55]]], ['Glass coffee table', [['furn/tableCoffeeGlass', 0.55]]], ['Square coffee table', [['furn/tableCoffeeSquare', 0.35]]],
    ['Armchair', [['furn/loungeChair', 0.4]], Math.PI], ['Relax chair', [['furn/loungeChairRelax', 0.4]], Math.PI], ['Design chair', [['furn/loungeDesignChair', 0.6]], Math.PI],
    ['Studio set', [['furn/loungeDesignSofa', 0.6, 0, -0.05, 0, 'e0b04a'], ['furn/tableCoffeeSquare', 0.25, 0, 0.45], ['furn/lampSquareFloor', 0.08, 0.36, -0.1]]]],
  tail: sofaT
}));

// ---- bedrooms: wardrobes and shelves on the wall, five beds, nightstands and benches along the open side
var RB = RM.bed;
var bedT = tail(RB, { a: ['Pillow crates'], gold: ['Golden bed', 'furn/bedSingle', 0.6], cart: ['Linen cart', null, 'furn/pillowBlueLong'], mat: ['Bedroom rug', 0xe6d0c0], bin: ['Laundry basket', 'SM_LaundryBasket_01'],
  fx: function (x, z) { return pc('Bedside plant', x, z, 0, [['furn/pottedPlant', 0.22]]); }, clerk: 'Bedroom clerk' });
AREAS.bed = area(RB, showroom(RB, {
  A: [['Wardrobe', [['furn/bookcaseClosedDoors', 0.5]]], ['Wide wardrobe', [['furn/bookcaseClosedWide', 0.7]]], ['Oak bookcase', [['furn/bookcaseClosed', 0.45, 0, 0, 0, 'c9a27a']]], ['Open shelf', [['furn/bookcaseOpen', 0.45]]],
    ['Low shelf and radio', [['furn/bookcaseOpenLow', 0.5], ['furn/radio', 0.2, 0, 0, 0.5]]], ['Wall mirror', [['furn/bathroomMirror', 0.3, 0, 0.1, 0.7]]], ['Coat stand', [['furn/coatRackStanding', 0.25]]]],
  B: [['Single bed', [['furn/bedSingle', 0.8], ['furn/pillow', 0.22, -0.2, -0.55, 0.2], ['furn/pillowBlue', 0.22, 0.2, -0.55, 0.2]]], ['Double bed', [['furn/bedDouble', 0.85], ['furn/pillowLong', 0.45, 0, -0.55, 0.2]]],
    ['Bunk bed', [['furn/bedBunk', 0.8]]], ['Blue single bed', [['furn/bedSingle', 0.8, 0, 0, 0, BLU], ['furn/pillowBlue', 0.22, 0, -0.55, 0.2]]], ['Guest bed', [['furn/bedDouble', 0.85, 0, 0, 0, 'c98a5a']]]],
  C: [['Nightstand', [['furn/cabinetBed', 0.3], ['furn/lampRoundTable', 0.12, 0, 0, 0.26]]], ['Drawer nightstand', [['furn/cabinetBedDrawer', 0.3], ['furn/lampSquareTable', 0.1, 0, 0, 0.3]]],
    ['Table nightstand', [['furn/cabinetBedDrawerTable', 0.3]]], ['Side table', [['furn/sideTable', 0.45]]], ['Drawer side table', [['furn/sideTableDrawers', 0.45]]],
    ['Cushion bench', [['furn/benchCushion', 0.45]]], ['Low bench', [['furn/benchCushionLow', 0.45]]]],
  tail: bedT
}));

// ---- kids' rooms: toy shelves with plush animals, bunk and single beds, play tables, plush animals and toy cars on the floor
var RN = RM.nurs;
var nursT = tail(RN, { a: ['Toy crates'], gold: ['Golden bear', 'furn/bear', 0.3], cart: ['Toy cart', null, 'furn/bear'], mat: ['Play rug', 0xf0c8a0], bin: ['Toy bin', 'SM_TrashCan_Steel_01'],
  fx: function (x, z) { return pc('Play box', x, z, 0, [['furn/cardboardBoxOpen', 0.3]]); }, clerk: 'Kids clerk' });
AREAS.nurs = area(RN, showroom(RN, {
  A: [['Toy shelf', [['furn/bookcaseOpenLow', 0.5], ['furn/bear', 0.18, 0, 0, 0.5]]], ['Book shelf', [['furn/bookcaseOpen', 0.45], ['furn/books', 0.1, 0, 0, 0.62]]], ['Toy cabinet', [['furn/cabinetBedDrawer', 0.4]]],
    ['Bunny shelf', [['furn/bookcaseOpenLow', 0.5], ['pets/animal-bunny', 0.17, 0, 0, 0.5]]], ['Panda shelf', [['furn/bookcaseOpenLow', 0.5], ['pets/animal-panda', 0.17, 0, 0, 0.5]]],
    ['Lion shelf', [['furn/bookcaseOpenLow', 0.5], ['pets/animal-lion', 0.17, 0, 0, 0.5]]], ['Monkey shelf', [['furn/bookcaseOpenLow', 0.5], ['pets/animal-monkey', 0.17, 0, 0, 0.5]]]],
  B: [['Bunk bed', [['furn/bedBunk', 0.75]]], ['Pink kids bed', [['furn/bedSingle', 0.7, 0, 0, 0, 'f2a0c0'], ['furn/pillow', 0.2, 0, -0.5, 0.2]]], ['Blue kids bed', [['furn/bedSingle', 0.7, 0, 0, 0, BLU]]],
    ['Green kids bed', [['furn/bedSingle', 0.7, 0, 0, 0, '6fc08a']]], ['Red bunk bed', [['furn/bedBunk', 0.75, 0, 0, 0, 'd9482e']]]],
  C: [['Play table', [['furn/tableCoffee', 0.5], ['furn/chair', 0.14, -0.2, 0.3], ['furn/chair', 0.14, 0.2, 0.3]]], ['Elephant plush', [['pets/animal-elephant', 0.25]]], ['Giraffe plush', [['pets/animal-giraffe', 0.25]]],
    ['Penguin plush', [['pets/animal-penguin', 0.22]]], ['Toy racer', [['toy/vehicle-racer', 0.3]], 0.6], ['Toy truck', [['toy/vehicle-truck', 0.3]], -0.5], ['Toy SUV', [['toy/vehicle-suv', 0.3]], 0.3]],
  tail: nursT
}));

// ---- home office: shelving on the wall, five desks with their chairs, chairs and stands along the open side
var RO = RM.desk;
var deskT = tail(RO, { a: ['Office crates'], gold: ['Golden chair', 'furn/chairDesk', 0.35], cart: ['Supply cart', null, 'furn/books'], mat: ['Office rug', 0xc8d4c8], bin: ['Paper bin', 'SM_TrashCan_Steel_01'],
  fx: function (x, z) { return pc('Desk plant', x, z, 0, [['furn/pottedPlant', 0.22]]); }, clerk: 'Office clerk' });
AREAS.desk = area(RO, showroom(RO, {
  A: [['Office shelf', [['furn/bookcaseOpen', 0.4]]], ['Office bookcase', [['furn/bookcaseClosed', 0.4]]], ['Wide bookcase', [['furn/bookcaseClosedWide', 0.6]]], ['Low bookcase', [['furn/bookcaseOpenLow', 0.45], ['furn/books', 0.12, 0, 0, 0.5]]],
    ['Drawer cabinet', [['furn/cabinetBedDrawer', 0.4]]], ['Wall clock', [['pw/WallClock_Kitchen_01', 0.35, 0, 0.1, 0.85]]], ['Speaker stands', [['furn/speaker', 0.13, -0.15], ['furn/speaker', 0.13, 0.15]]]],
  B: [['Desk set', [['furn/desk', 0.7], ['furn/computerScreen', 0.28, 0, -0.05, 0.28], ['furn/computerKeyboard', 0.2, 0, 0.1, 0.28], ['furn/chairDesk', 0.28, 0, 0.5, 0, null, Math.PI]]],
    ['Corner desk set', [['furn/deskCorner', 0.75], ['furn/laptop', 0.22, 0, 0, 0.3], ['furn/chairDesk', 0.28, 0.1, 0.62, 0, null, Math.PI]]],
    ['Oak desk set', [['furn/desk', 0.7, 0, 0, 0, 'c9a27a'], ['furn/computerScreen', 0.28, 0, -0.05, 0.28], ['furn/chairDesk', 0.28, 0, 0.5, 0, BLU, Math.PI]]],
    ['Service desk', [['pw/ServiceDesk_20', 0.7]]], ['Reading corner', [['furn/loungeChair', 0.4], ['furn/tableCoffeeSquare', 0.25, 0.45, 0.1], ['furn/lampSquareFloor', 0.08, -0.35, -0.1]]]],
  C: [['Desk chair', [['furn/chairDesk', 0.3]]], ['Blue desk chair', [['furn/chairDesk', 0.3, 0, 0, 0, BLU]]], ['Rolling stool', [['pw/ShopStool_Rolling_01', 0.3]]], ['Lamp table', [['furn/sideTable', 0.4], ['furn/lampSquareTable', 0.1, 0, 0, 0.35]]],
    ['Plant stand', [['furn/sideTableDrawers', 0.4], ['furn/plantSmall2', 0.13, 0, 0, 0.35]]], ['Trash can', [['furn/trashcan', 0.22]]], ['Box files', [['furn/cardboardBoxOpen', 0.3], ['furn/books', 0.1, 0, 0, 0.27]]]],
  tail: deskT
}));

// ---- kitchens and dining: the kitchen run along the wall, five dining sets, the bar, island and sideboards in front
var RD = RM.dine;
var dineT = tail(RD, { a: ['Kitchen crates'], gold: ['Golden fridge', 'furn/kitchenFridge', 0.45], cart: ['Kitchen cart', null, 'furn/kitchenBlender'], mat: ['Kitchen rug', 0xe0d4b8], bin: ['Recycle bin', 'RecycleBin_Dual_01'],
  fx: function (x, z) { return pc('Herb pots', x, z, 0, [['pw/SM_PlantPot_Herbs_01', 0.3]]); }, clerk: 'Kitchen clerk' });
AREAS.dine = area(RD, showroom(RD, {
  A: [['Fridge', [['furn/kitchenFridge', 0.5]]], ['Large fridge', [['furn/kitchenFridgeLarge', 0.6]]], ['Cabinet run', [['furn/kitchenCabinet', 0.5], ['furn/kitchenMicrowave', 0.3, 0, 0, 0.44]]],
    ['Sink unit', [['furn/kitchenSink', 0.5]]], ['Cooker', [['furn/kitchenStove', 0.5], ['furn/kitchenCoffeeMachine', 0.14, 0, 0, 0.46]]], ['Electric cooker', [['furn/kitchenStoveElectric', 0.5]]],
    ['Drawer unit', [['furn/kitchenCabinetDrawer', 0.5], ['furn/toaster', 0.2, 0, 0, 0.44]]]],
  B: [['Wood dining set', [['pw/DiningTable_Rect_01', 0.9], ['pw/SM_DiningChair_Wood_01', 0.28, -0.25, 0.4], ['pw/SM_DiningChair_Wood_01', 0.28, 0.25, 0.4], ['pw/SM_DiningChair_Wood_01', 0.28, -0.25, -0.4, 0, null, Math.PI], ['pw/SM_DiningChair_Wood_01', 0.28, 0.25, -0.4, 0, null, Math.PI]]],
    ['Round dining set', [['pw/SM_DiningTable_Round_01', 0.75], ['pw/SM_DiningChair_Shell_01', 0.28, -0.52, 0.42], ['pw/SM_DiningChair_Shell_01', 0.28, 0.52, 0.42], ['pw/SM_DiningChair_Shell_01', 0.28, 0, -0.68, 0, null, Math.PI]]],
    ['Glass dining set', [['furn/tableGlass', 0.9], ['furn/chair', 0.15, -0.25, 0.35], ['furn/chair', 0.15, 0.25, 0.35], ['furn/chair', 0.15, -0.25, -0.35, 0, null, Math.PI], ['furn/chair', 0.15, 0.25, -0.35, 0, null, Math.PI]]],
    ['Cloth dining set', [['furn/tableCloth', 0.9], ['furn/chairCushion', 0.15, -0.25, 0.35], ['furn/chairCushion', 0.15, 0.25, 0.35], ['furn/chairCushion', 0.15, -0.25, -0.35, 0, null, Math.PI], ['furn/chairCushion', 0.15, 0.25, -0.35, 0, null, Math.PI]]],
    ['Cross dining set', [['furn/tableCross', 0.9], ['furn/chairModernCushion', 0.15, -0.25, 0.35], ['furn/chairModernCushion', 0.15, 0.25, 0.35], ['furn/chairModernCushion', 0.15, 0, -0.35, 0, null, Math.PI]]]],
  C: [['Kitchen bar', [['furn/kitchenBar', 0.6], ['furn/kitchenBarEnd', 0.14, 0.37]]], ['Bar stools', [['furn/stoolBar', 0.2, -0.3], ['furn/stoolBar', 0.2], ['furn/stoolBarSquare', 0.14, 0.3]]],
    ['Sideboard', [['pw/Sideboard_01', 0.8]]], ['Kitchen island', [['pw/SM_KitIsland_01', 0.85]]], ['Dining bench', [['pw/DiningBench_01', 0.7]]],
    ['Pendant lights', [['pw/SM_PendantLight_Trio_01', 0.7, 0, 0, 0.75]]], ['Coffee corner', [['furn/kitchenCabinet', 0.45], ['furn/kitchenCoffeeMachine', 0.14, 0, 0, 0.42]]]],
  tail: dineT
}));

// ---- market hall, textiles and lighting: cushions, lamps, mirrors and rugs on the walls and tables, plants and books in the bins
var RT = RM.mtex;
var mtexT = tail(RT, { a: ['Cushion boxes'], gold: ['Golden lamp', 'furn/lampRoundFloor', 0.2], cart: ['Textile cart', null, 'furn/pillow'], mat: ['Market rug', 0xd6c8e0], bin: ['Throw bin', 'SM_TrashCan_Steel_01'],
  fx: function (x, z) { return put('Spare cushion bin', 'SM_Crate_Plastic_01', x, z, 's', { spots: 0, n: 2 }); }, clerk: 'Textile clerk', stool: 'Rolling stool' });
AREAS.mtex = area(RT, market(RT, {
  A: [['Pillow wall', GWP, { n: 2, on: [g1('furn/pillow', 0.22), g1('furn/pillowBlue', 0.22), g1('furn/pillow', 0.22, GRN)] }], ['Long pillow wall', GWP, { on: [g1('furn/pillowLong', 0.3), g1('furn/pillowBlueLong', 0.3)] }],
    ['Table lamp wall', GWT, { n: 2, on: [g1('furn/lampRoundTable', 0.24), g1('furn/lampSquareTable', 0.24), g1('furn/lampRoundTable', 0.24, GLD)] }], ['Wall lamp wall', GWP, { on: [g1('furn/lampWall', 0.18), g1('furn/lampWall', 0.18, RED)] }],
    ['Mirror wall', GWT, { on: [g1('pw/SM_ConvexMirror_Wall_01', 0.3), g1('furn/bathroomMirror', 0.24)] }], ['Clock wall', GW, { n: 2, on: [g1('pw/WallClock_Kitchen_01', 0.26), g1('pw/WallClock_Kitchen_01', 0.26, RED)] }],
    ['Towel wall', GWP, { on: [g1('pw/SM_DishTowel_01', 0.22), g1('pw/SM_DishTowel_01', 0.22, BLU)] }]],
  B: [['Runner table', PROMO, { n: 2, on: [g1('pw/Rug_Runner_01', 0.5)] }], ['Doormat stand', PAL, { free: true, n: 2, on: [k(ft('furn/rugDoormat', 0.4), 0, 0, 1, 0.061)] }], ['Round rug pallet', PAL, { free: true, n: 2, on: [k(ft('furn/rugRound', 0.5), 0, 0, 1, 0.061)] }],
    ['Pendant rack', GIP, { n: 2, on: [g1('pw/SM_PendantLight_01', 0.25), g1('pw/SM_Light_Pendant_Diner_01', 0.25)] }], ['Floor lamp stand', PAL, { free: true, n: 2, on: [k(ft('furn/lampRoundFloor', 0.5), -0.15, 0, 1, 0.061), k(ft('furn/lampSquareFloor', 0.5), 0.15, 0, 1, 0.061)] }]],
  C: [['Plant gondola', GI, { n: 2, on: [g1('furn/plantSmall1', 0.14), g1('furn/plantSmall2', 0.14), g1('furn/plantSmall3', 0.14)] }], ['Plant stand', TIER, { n: 2, on: [g1('furn/pottedPlant', 0.3)] }], ['Planter bin', DUMP, { n: 2, on: [g1('pw/Planter_Tall_01', 0.3)] }],
    ['Book table', PROMO, { on: [g1('furn/books', 0.14), g1('furn/books', 0.14, RED)] }], ['Teddy bin', DUMP, { n: 2, on: [g1('furn/bear', 0.2)] }], ['Radio gondola', GIL, { n: 2, on: [g1('furn/radio', 0.2), g1('furn/speakerSmall', 0.2)] }],
    ['Basket bin', DUMP, { on: [g1('furn/trashcan', 0.24)] }]],
  tail: mtexT
}));

// ---- market hall, kitchenware and plants: pans, pots, crockery and small appliances
var RK = RM.mware;
var mwareT = tail(RK, { a: ['Kitchenware crates'], gold: ['Golden pan', 'pw/Pan_CastIron_01', 1.2], cart: ['Kitchenware cart', null, 'pw/SM_Bowl_Stack_01'], mat: ['Kitchen mat', 0xd8c8a8], bin: ['Pot bin', 'SM_TrashCan_Steel_01'],
  fx: function (x, z) { return put('Herb planter', 'SM_PlantPot_Herbs_01', x, z, 's', { spots: 0 }); }, clerk: 'Kitchenware clerk', stool: 'Rolling stool' });
AREAS.mware = area(RK, market(RK, {
  A: [['Pan wall', GWP, { n: 2, on: [g1('pw/Pan_CastIron_01', 0.28), g1('pw/Pan_Frying_01', 0.28)] }], ['Pot wall', GWP, { on: [g1('pw/Pot_Sauce_01', 0.24), g1('pw/Pot_Stock_01', 0.26)] }],
    ['Kettle wall', GWT, { n: 2, on: [g1('pw/Kettle_Electric_01', 0.26), g1('pw/SM_Kettle_Stovetop_01', 0.26)] }], ['Knife block wall', GWP, { on: [g1('pw/KnifeBlock_01', 0.24), g1('pw/SM_UtensilCrock_01', 0.22)] }],
    ['Cutting board wall', GWT, { on: [g1('pw/SM_CuttingBoard_Wood_01', 0.3), g1('pw/SM_CuttingBoard_Plastic_01', 0.3)] }], ['Mug tree wall', GWP, { n: 2, on: [g1('pw/MugTree_01', 0.26), g1('pw/MugTree_01', 0.26, RED)] }],
    ['Plate wall', GW, { on: [g1('pw/Plate_Stack_01', 0.22), g1('pw/SM_Plate_01', 0.22)] }]],
  B: [['Dish table', PROMO, { n: 2, on: [g1('pw/Plate_Stack_01', 0.3), g1('pw/SM_Bowl_Stack_01', 0.3)] }], ['Glassware table', PROMO, { n: 2, on: [g1('pw/SM_WineGlass_01', 0.22), g1('pw/SM_Glass_Tumbler_01', 0.2)] }],
    ['Cookware table', PROMO, { n: 2, on: [g1('pw/Pan_Frying_01', 0.3), g1('pw/Pot_Stock_01', 0.28)] }], ['Table setting table', PROMO, { n: 2, on: [g1('pw/SM_PlaceSetting_01', 0.3), g1('pw/SM_Teacup_01', 0.18)] }],
    ['Tray table', PROMO, { n: 2, on: [g1('pw/SM_Tray_Serving_01', 0.34), g1('pw/SM_FruitBowl_01', 0.24)] }]],
  C: [['Toaster gondola', GI, { n: 2, on: [g1('pw/Toaster_01', 0.22), g1('pw/SM_ToasterOven_01', 0.26)] }], ['Mixer gondola', GI, { n: 2, on: [g1('pw/Blender_01', 0.24), g1('pw/StandMixer_01', 0.28)] }],
    ['Cooker gondola', GIL, { n: 2, on: [g1('pw/SM_AirFryer_01', 0.26), g1('pw/SM_SlowCooker_01', 0.26)] }], ['Jar bin', DUMP, { n: 2, on: [g1('pw/SM_Jar_Glass_01', 0.22), g1('pw/SM_Canister_Set_01', 0.26)] }],
    ['Bowl bin', DUMP, { n: 2, on: [g1('pw/Bowl_01', 0.2), g1('pw/MixingBowls_01', 0.26), g1('pw/SM_Colander_01', 0.24)] }], ['Baking spinner', SPIN, { n: 2, on: [g1('pw/SM_RollingPin_01', 0.3), g1('pw/SM_OvenMitt_01', 0.2)] }],
    ['Oil and spice gondola', GIL, { n: 2, on: [g1('pw/SM_OilBottles_01', 0.22), g1('pw/SM_SaltPepper_01', 0.14)] }]],
  tail: mwareT
}));

// the room sets' helpers start on the open front edge, clear of the large pieces and their rugs,
// and off centre so they miss the planters at the room fronts
[['sofa', RS], ['bed', RB], ['nurs', RN], ['desk', RO], ['dine', RD]].forEach(function (e) {
  AREAS[e[0]].hx = (e[1][0] + e[1][1]) / 2 + 0.8;
  AREAS[e[0]].hz = e[1][3] - 0.3;
});

// ---- self-serve warehouse: three double columns of pallet racking running north and south, numbered aisles between them, and the
// trolleys and pallets of what customers load for themselves
var RW = RM.wh;
var RACK = 'PalletRack_Bay_27_Loaded';
var whRacks = [];
[['k', 6.4, 'Aisle 1'], ['b', 6.4, 'Aisle 2'], ['k', 10.4, 'Aisle 3'], ['b', 10.4, 'Aisle 4'], ['k', 14.4, 'Aisle 5'], ['b', 14.4, 'Aisle 6']].forEach(function (c) {
  whRacks = whRacks.concat(strip(c[0], c[1], RW[2] + 0.1, [1, 2, 3].map(function (n) { return [c[2] + ' rack ' + n, RACK, { gap: 0 }]; }), { gap: 0 }));
});
var whT = tail(RW, { a: ['Warehouse crates'], gold: ['Golden pallet', 'pw/PalletLoad_Cases_01', 1], cart: ['Flat cart', null, 'furn/cardboardBoxClosed'], mat: ['Warehouse mat', 0xc4c0b8], bin: ['Wrap bin', 'SM_TrashCan_Steel_01'],
  fx: function (x, z) { return put('Pallet jack', 'PalletJack_01', x, z, 's', { spots: 0 }); }, clerk: 'Warehouse clerk' });
AREAS.wh = area(RW, compose([whRacks.slice(0, 6).concat([put('End dunnage rack', 'SM_DunnageRack_12', 6.4, RW[3] - 0.5, 'n', { spots: 0 })]), whRacks.slice(6, 11), whRacks.slice(11, 18), whT[0], whT[1], whT[2]]));

// ---- low walls round the room sets (0.55), dividers between the zones (1.1), and what the departments have from the first day: a rug
// and a plant or two, so no room is bare floor before it is stocked
function wall(x0, x1, z0, z1, h) {
  return [hi(x0, x1, z0, z1, 0, h - 0.05, CREAM), det(x0 - 0.01, x1 + 0.01, z0 - 0.01, z1 + 0.01, h - 0.05, h, GREEN)];
}
// a row of bins across the front of the market hall rooms, with gaps to walk through
function bargain(r, list) {
  return flatp(strip('s', r[2] + 4.3, r[0] + 0.4, list.map(function (q) { return ['Bargain bin', q[0], Object.assign({ s: 0, gap: 0.45 }, q[1])]; }), { gap: 0 }));
}
var BARGAIN = cat(
  bargain(RM.mtex, [[DUMP, { on: [g1('furn/pillow', 0.2), g1('furn/pillowBlue', 0.2)] }], [DUMP, { on: [g1('pw/Towel_Stack_01', 0.24)] }], [DUMP, { on: [g1('furn/plantSmall1', 0.14), g1('furn/plantSmall2', 0.14)] }],
    [DUMP, { on: [g1('pw/SM_Tote_Lidded_01', 0.24)] }], [DUMP, { on: [g1('furn/books', 0.14), g1('furn/books', 0.14, RED)] }], [DUMP, { on: [g1('furn/bear', 0.2)] }]]),
  bargain(RM.mware, [[DUMP, { on: [g1('pw/SM_DishTowel_01', 0.22), g1('pw/SM_OvenMitt_01', 0.2)] }], [DUMP, { on: [g1('pw/SM_Teacup_01', 0.18), g1('pw/Bowl_01', 0.18)] }], [DUMP, { on: [g1('pw/SM_Bowl_Stack_01', 0.2), g1('pw/SM_Colander_01', 0.24)] }],
    [DUMP, { on: [g1('pw/SM_Jar_Glass_01', 0.2), g1('pw/SM_Canister_Set_01', 0.24)] }], [DUMP, { on: [g1('pw/SM_CuttingBoard_Wood_01', 0.28)] }], [DUMP, { on: [g1('pw/SM_RollingPin_01', 0.28)] }]]));
// a feature set facing the way in: a sofa, a table, a lamp and a plant on a rug
var FEATURE = flatp([pc('Feature set', -3.0, -5.65, Math.PI, [['furn/loungeSofa', 0.9, 0, 0, 0, null], ['furn/tableCoffee', 0.45, 0, -0.62], ['furn/lampRoundFloor', 0.12, 0.8, 0], ['furn/pottedPlant', 0.2, -0.85, 0.05]])]
  .concat([{ piece: [rug(-4.1, -1.9, -6.2, -4.75, 0xd8c8b4), det(-4.0, -2.0, -6.1, -4.85, 0.065, 0.07, 0xf4ebdc)] }]));
// bins along the north face of the restaurant's back wall
var NORTHBINS = flatp(strip('n', -5.9, 8.0, [[DUMP, { on: [g1('furn/pillow', 0.2), g1('furn/pillowBlue', 0.2)] }], [DUMP, { on: [g1('pw/Towel_Stack_01', 0.24)] }], [DUMP, { on: [g1('pw/SM_Tote_Lidded_01', 0.24)] }],
  [DUMP, { on: [g1('furn/plantSmall1', 0.14), g1('furn/plantSmall3', 0.14)] }], [DUMP, { on: [g1('pw/SM_LaundryBasket_01', 0.26)] }], [DUMP, { on: [g1('furn/books', 0.14), g1('furn/books', 0.14, RED)] }],
  [DUMP, { on: [g1('pw/Bowl_01', 0.2), g1('pw/MixingBowls_01', 0.26)] }], [DUMP, { on: [g1('furn/bear', 0.2)] }]].map(function (q) { return ['Seasonal bin', q[0], Object.assign({ s: 0, gap: 0.55 }, q[1])]; }), { gap: 0 }));
// two more columns of racking between the aisles, loaded from the first day
var WHCOL = [];
[['k', 8.4], ['b', 8.4], ['k', 12.4], ['b', 12.4]].forEach(function (c) {
  WHCOL = WHCOL.concat(flatp(strip(c[0], c[1], RM.wh[2] + 0.1, [1, 2, 3].map(function (n) { return ['Racking', RACK, { s: 0, gap: 0 }]; }), { gap: 0 })));
});
var WALLS = cat(
  // the back wall of the back band's rooms and the market hall, and the west and east ends of the band
  wall(-17.7, 17.6, -19.9, -19.8, 0.55),
  [-17.7, -10.7, -4.1, 9.9, 17.6].map(function (x) { return wall(x - 0.05, x + 0.05, -19.8, -15.6, 0.55); }),
  // the divider between the showroom and the market hall, and the one between the kitchens and the warehouse
  wall(2.25, 2.35, -19.8, -14.0, 1.1), wall(0.85, 0.95, -12.8, -7.4, 1.1),
  // the middle band's rooms: the back wall along the second aisle and the ends
  wall(-17.7, 0.9, -12.85, -12.75, 0.55), [-17.7, -9.0].map(function (x) { return wall(x - 0.05, x + 0.05, -12.8, -9.6, 0.55); }));
var FILL = cat(
  [room(-17.4, -11.0, -19.5, -14.3, 0xe8dcc8), room(-10.4, -4.4, -19.5, -14.3, 0xe8dcc8), room(-3.8, 2.0, -19.5, -14.3, 0xe8dcc8), room(-17.4, -9.3, -12.5, -7.7, 0xe8dcc8), room(-8.7, 0.6, -12.5, -7.7, 0xe8dcc8)],
  [pw('Planter_Tall_01', -14.3, -14.3, 's', { spots: 0 }), pw('Planter_Tall_01', -1.4, -14.3, 's', { spots: 0 }), pw('Planter_Tall_01', -13.4, -7.65, 's', { spots: 0 }), pw('Planter_Tall_01', -4.4, -7.65, 's', { spots: 0 })]);

// ---- the painted path: a terracotta band with arrows on the single floor finish, up the west side, along the back and down the east
// side, and a dashed shortcut along the second aisle and down the passage between the kitchens and the warehouse
var PW_W = 0.18;
function band(x0, z0, x1, z1) {
  return det(Math.min(x0, x1) - PW_W, Math.max(x0, x1) + PW_W, Math.min(z0, z1) - PW_W, Math.max(z0, z1) + PW_W, 0.03, 0.045, PATH);
}
function arrow(x, z, dx, dz) {
  var p = [[x + dx * 0.45, z + dz * 0.45], [x - dx * 0.2 + dz * 0.4, z - dz * 0.2 + dx * 0.4], [x - dx * 0.2 - dz * 0.4, z - dz * 0.2 - dx * 0.4]];
  return { patch: p, finish: 0xf4e6cf };
}
var PATHS = cat(
  [band(-3.0, -6.6, -18.35, -6.6), band(-18.35, -6.6, -18.35, -14.0), band(-18.35, -14.0, 18.3, -14.0), band(18.3, -14.0, 18.3, -6.8)],
  // arrows every few units along the way
  [-6, -10, -14].map(function (x) { return arrow(x, -6.6, -1, 0); }),
  [-9, -12].map(function (z) { return arrow(-18.35, z, 0, -1); }),
  [-12, -6, 0, 6, 12].map(function (x) { return arrow(x, -14.0, 1, 0); }),
  [-12, -9].map(function (z) { return arrow(18.3, z, 0, 1); }),
  // the marked shortcut: dashes along the second aisle and down the passage to the first
  [-16, -12, -8, -4, 0].map(function (x) { return det(x - 0.6, x + 0.6, -13.55, -13.25, 0.03, 0.045, PATH); }),
  [-12, -10, -8].map(function (z) { return det(1.9, 2.2, z - 0.5, z + 0.5, 0.03, 0.045, PATH); }));

// ---- the front strip: the kids' play area (fenced, a gate on the lobby side), carts and baskets in the lobby, the collection desk and
// the east door; and the checkout bank's floor
var PX0 = -19;
var PX1 = -12.6;
var PZ0 = -5.6;
var PLAY = cat(
  [room(PX0 + 0.1, PX1 - 0.1, PZ0 + 0.1, 0.9, 0x9fd0e8)],
  [hi(PX0 + 0.1, PX1, PZ0, PZ0 + 0.1, 0, 0.35, 0xf0c040), hi(PX1 - 0.1, PX1, PZ0, -2.6, 0, 0.35, 0xf0c040), hi(PX1 - 0.1, PX1, -0.9, 0.9, 0, 0.35, 0xf0c040), hi(PX0 + 0.1, PX0 + 0.2, PZ0, 0.9, 0, 0.35, 0xf0c040)],
  // the ball pit: a rim and a bed of coloured balls
  [hi(-18.7, -16.5, -5.1, -3.3, 0, 0.3, 0x4a90d9), det(-18.6, -16.6, -5.0, -3.4, 0.3, 0.34, 0xe84a3a), det(-18.2, -17.4, -4.7, -4.0, 0.34, 0.38, 0xf0c040), det(-17.2, -16.7, -4.6, -3.7, 0.34, 0.38, 0x3aa86a)],
  // a slide: a platform with steps and a sloping run
  [hi(-15.4, -14.6, -5.3, -4.5, 0, 0.5, 0xe8553a), hi(-15.4, -14.6, -4.5, -3.5, 0, 0.3, 0xf08a3a), hi(-15.4, -14.6, -3.5, -2.6, 0, 0.12, 0xf0c040)],
  // soft blocks, a tunnel of two arches, and plush animals
  [hi(-18.6, -17.9, -2.2, -1.5, 0, 0.3, 0x6fc08a), hi(-17.6, -16.9, -2.0, -1.3, 0, 0.3, 0x5b8fd9), hi(-18.4, -17.7, -1.3, -0.6, 0, 0.3, 0xf2a0c0),
    hi(-16.4, -14.4, -1.8, -1.6, 0, 0.5, 0xf08a3a), hi(-16.4, -14.4, -0.8, -0.6, 0, 0.5, 0xf08a3a), hi(-16.4, -14.4, -1.8, -0.6, 0.5, 0.58, 0xf08a3a),
    on(ft('pets/animal-bunny', 0.22), -18.4, 0.3, 0, 1, 0.5), on(ft('pets/animal-panda', 0.22), -17.6, 0.3, 0, 1, -0.4), on(ft('pets/animal-elephant', 0.25), -16.6, 0.3, 0, 1, 0.3)],
  // the supervisor's desk at the gate
  [pw('SM_ServerStation_01', -13.1, -2.0, 'k', { spots: 0 })]);
var COLLECT = [
  // the collection desk by the east door: a counter and shelves of boxed goods behind it
  pw('ServiceDesk_20', 17.3, -1.6, 'k', { spots: 0 }), pw('SM_Shelving_Wire_Loaded_12', 18.55, -3.6, 'k', { spots: 0 }), pw('SM_Shelving_Wire_Loaded_12', 18.55, -2.9, 'k', { spots: 0 }),
  pw('SM_Shelving_Wire_Loaded_12', 18.55, -0.4, 'k', { spots: 0 }), pw('SM_Shelving_Wire_Loaded_12', 18.55, 0.3, 'k', { spots: 0 }),
  pw('PalletJack_01', 17.4, -4.4, 's', { spots: 0 }), pw('SM_HandTruck_01', 17.9, -4.9, 'k', { spots: 0 })
];
var LOBBY = [
  pw('ShoppingCart_Nested_3_01', -5.9, 0.5, 'n', { spots: 0 }), pw('ShoppingCart_Nested_3_01', -6.5, 0.5, 'n', { spots: 0 }), pw('ShoppingCart_Nested_3_01', -7.1, 0.5, 'n', { spots: 0 }),
  pw('Planter_Tall_01', -0.3, FRONT_Z - 0.45, 's', { spots: 0 }), pw('Planter_Tall_01', -5.7, -4.75, 's', { spots: 0 }), pw('Planter_Tall_01', -1.9, -4.75, 's', { spots: 0 })
];

var DECOR = { front: [], stock: [], out: [], side: [], wing: [] };
function flatp(us) {
  return cat.apply(null, us.map(function (u) { return u.piece; }));
}
// the customer restrooms: a block outside the east wall at the back, its door in the wall at z -17.9
var WC = KIT.wc(19.0, 1, -19.6, -16.2, -17.9);
// what stands in the warehouse from the first day: carts, roll cages and loaded pallets in the south strip and at the aisle ends
var WHFILL = [
  pw('FlatCart_15', 5.0, -8.0, 's', { spots: 0 }), pw('RollCage_Loaded_01', 5.75, -8.0, 's', { spots: 0 }), pw('Pallet_01', 8.0, -8.0, 's', { spots: 0 }), pw('PalletLoad_Cases_01', 8.0, -8.0, 's', { spots: 0 }),
  pw('SM_PlatformTruck_01', 9.4, -8.0, 's', { spots: 0 }), pw('Pallet_01', 12.0, -8.0, 's', { spots: 0 }), pw('PalletLoad_Cases_01', 12.0, -8.0, 's', { spots: 0 }), pw('SM_HandTruck_01', 13.2, -8.0, 's', { spots: 0 }),
  pw('FlatCart_15', 15.6, -8.0, 's', { spots: 0 }), pw('RollCage_Loaded_01', 16.6, -8.0, 's', { spots: 0 }),
  pw('ShoppingCart_Nested_3_01', 4.2, -11.0, 'b', { spots: 0 })
];
// the lobby's feature tables and bins: a short run each side of the way in, behind the cross aisle
function lobbyRun(from, list) {
  return flatp(strip('s', -5.5, from, list.map(function (q) { return ['Shop mat', q[0], Object.assign({ s: 0 }, q[1])]; }), { gap: 0.1 }));
}
// impulse bins in a second row nearer the cross aisle, with gaps to walk through
function impulse(from, list) {
  return flatp(strip('s', -4.95, from, list.map(function (q) { return ['Impulse bin', q[0], Object.assign({ s: 0, gap: 0.5 }, q[1])]; }), { gap: 0 }));
}
var LOBBYRUNS = cat(
  lobbyRun(-11.6, [[PROMO, { on: [g1('furn/pillow', 0.22), g1('furn/pillowBlue', 0.22)] }], [DUMP, { on: [g1('furn/plantSmall1', 0.14), g1('furn/plantSmall2', 0.14)] }], [GIL, { on: [g1('furn/lampRoundTable', 0.24), g1('furn/lampSquareTable', 0.24)] }],
    [PROMO, { on: [g1('pw/Towel_Stack_01', 0.26)] }], [DUMP, { on: [g1('furn/bear', 0.2)] }], [GIL, { on: [g1('pw/SM_Tote_Lidded_01', 0.26)] }], [PROMO, { on: [g1('furn/books', 0.14), g1('furn/books', 0.14, RED)] }],
    [DUMP, { on: [g1('pw/SM_LaundryBasket_01', 0.26)] }], [GIL, { on: [g1('pw/SM_Jar_Glass_01', 0.2), g1('furn/radio', 0.2)] }], [PROMO, { on: [g1('pw/SM_DishTowel_01', 0.22)] }]]),
  lobbyRun(-0.4, [[PROMO, { on: [g1('pw/SM_Teacup_01', 0.18), g1('pw/Plate_Stack_01', 0.24)] }], [DUMP, { on: [g1('pw/Bowl_01', 0.2), g1('pw/MixingBowls_01', 0.26)] }], [GIL, { on: [g1('pw/Kettle_Electric_01', 0.24), g1('pw/Toaster_01', 0.2)] }],
    [PROMO, { on: [g1('furn/books', 0.14)] }], [DUMP, { on: [g1('pw/SM_Jar_Glass_01', 0.2), g1('pw/SM_Canister_Set_01', 0.26)] }], [GIL, { on: [g1('pw/Pan_Frying_01', 0.26), g1('pw/Pot_Sauce_01', 0.24)] }],
    [PROMO, { on: [g1('furn/pillowLong', 0.3)] }], [DUMP, { on: [g1('furn/plantSmall3', 0.14), g1('furn/plantSmall1', 0.14)] }], [GIL, { on: [g1('pw/SM_WineGlass_01', 0.2), g1('pw/SM_Glass_Tumbler_01', 0.18)] }], [PROMO, { on: [g1('pw/SM_Tray_Serving_01', 0.3)] }]]),
  impulse(-0.4, [[DUMP, { on: [g1('furn/pillow', 0.2), g1('furn/pillowBlue', 0.2)] }], [DUMP, { on: [g1('pw/SM_Teacup_01', 0.18), g1('pw/SM_DishTowel_01', 0.22)] }], [DUMP, { on: [g1('furn/plantSmall2', 0.14), g1('furn/plantSmall3', 0.14)] }],
    [DUMP, { on: [g1('pw/SM_Tote_Lidded_01', 0.24)] }], [DUMP, { on: [g1('furn/bear', 0.2)] }], [DUMP, { on: [g1('pw/Towel_Stack_01', 0.24)] }]]),
  impulse(-11.6, [[DUMP, { on: [g1('furn/books', 0.14), g1('furn/books', 0.14, BLU)] }], [DUMP, { on: [g1('pw/SM_Jar_Glass_01', 0.2), g1('pw/SM_TableTent_Candle_01', 0.2)] }]]),
  // a returns and pickup desk with boxed goods beside it
  [pw('ServiceDesk_20', -9.0, -4.72, 's', { spots: 0 }), pw('Basket_Stack_01', -7.9, -4.7, 's', { spots: 0 }), pw('DeliveryBoxes_Dolly_01', -7.1, -4.7, 's', { spots: 0 })]);
// the restaurant's back wall behind the kitchen line, which the hood and the menu board hang on, and a low rail along its west edge
// facing the checkouts, open at the cross aisle where guests walk in
var RESTWALL = cat(
  wall(7.4, 15.4, -5.76, -5.6, 2.0),
  wall(7.3, 7.42, -5.6, -4.5, 0.55), wall(7.3, 7.42, -3.2, 0.7, 0.55), wall(15.38, 15.5, -5.6, 0.7, 0.55),
  [pw('Planter_Tall_01', 7.1, -4.7, 's', { spots: 0 }), pw('Planter_Tall_01', 7.1, -3.0, 's', { spots: 0 })]);
DECOR.front = cat(WALLS, FILL, PATHS, PLAY, COLLECT, LOBBY, WHFILL, LOBBYRUNS, RESTWALL, BARGAIN, WHCOL, NORTHBINS, FEATURE,
  [{ staff: [-12.3, -1.1, 's'] }]);

// ---- the restaurant, along the front east of the checkouts: the kitchen line on the back wall, a servery, booths on the glass and
// four-tops, built a piece at a time. Its rect is inside the hall; shoppers do not visit it, families come for it
var RR = [7.4, 15.4, -5.6, 0.7];
var REST = {
  rect: RR,
  visit: [],
  ups: [
    pack(nm('A kitchen line'), pw('SM_Range_Com_6Burner_10', 9.0, -5.15, 's', { spots: 0 }), pw('SM_Hood_Canopy_10', 9.0, -5.3, 's', { spots: 0, y: 0.95 }), pw('SM_Griddle_FlatTop_10', 10.0, -5.15, 's', { spots: 0 }), { staff: [10.6, -5.1, 's'] }),
    pack(nm('A servery counter'), pw('SM_SteamTable_15', 11.7, -4.9, 's', { spots: 0 }), pw('SM_PassShelf_HeatLamp_15', 11.7, -5.3, 's', { spots: 0, y: 1.0 })),
    pack(nm('Four-tops by the aisle'), pw('DiningTable_Rect_01', 9.2, -2.4, 's', { spots: 0 }), pw('DiningChair_Padded_01', 8.8, -2.0, 's', { spots: 0 }), pw('DiningChair_Padded_01', 9.6, -2.0, 's', { spots: 0 }),
      pw('DiningChair_Padded_01', 8.8, -2.8, 'n', { spots: 0 }), pw('DiningChair_Padded_01', 9.6, -2.8, 'n', { spots: 0 })),
    pack(nm('Booths along the glass'), pw('SM_Booth_Single_12', 8.9, 0.1, 'n', { spots: 0 }), pw('SM_BoothTable_12', 8.9, -0.55, 's', { spots: 0 }), pw('SM_Booth_Single_12', 10.3, 0.1, 'n', { spots: 0 }), pw('SM_BoothTable_12', 10.3, -0.55, 's', { spots: 0 })),
    pack(nm('A coffee and drinks station'), pw('CoffeeStation_15', 13.4, -5.1, 's', { spots: 0 })),
    pack(nm('More four-tops'), pw('DiningTable_Rect_01', 12.3, -2.4, 's', { spots: 0 }), pw('DiningChair_Padded_01', 11.9, -2.0, 's', { spots: 0 }), pw('DiningChair_Padded_01', 12.7, -2.0, 's', { spots: 0 }),
      pw('DiningChair_Padded_01', 11.9, -2.8, 'n', { spots: 0 }), pw('DiningChair_Padded_01', 12.7, -2.8, 'n', { spots: 0 })),
    pack(nm('A salad bar'), pw('SM_SaladBar_15', 14.7, -3.6, 'k', { spots: 0 })),
    pack(nm('Menu boards and lights'), pw('Menu_Board_Wall_01', 10.6, -5.58, 's', { spots: 0, y: 1.25 }), pw('SM_PendantLight_Trio_01', 12.3, -2.4, 's', { spots: 0, y: 1.1 }), pw('SM_PendantLight_Trio_01', 9.2, -2.4, 's', { spots: 0, y: 1.1 }))
  ]
};
// ---- the staff break room is the one of stores 5 to 8, at the west end of the receiving strip: its door is in the wall toward the
// stockroom, so nothing of it opens onto the sales floor
var LOUNGE = KIT.copy(WING_HW.lounge);
var SEEN = [];
function tf(e, mx, dx, dz) {
  if (Array.isArray(e)) {
    e.forEach(function (q) { if (q && typeof q === 'object') tf(q, mx, dx, dz); });
    return e;
  }
  if (!e || typeof e !== 'object' || SEEN.indexOf(e) >= 0) return e;
  SEEN.push(e);
  var fx = function (x) { return mx ? -x + dx : x + dx; };
  var fr = function (r) { return mx ? [-r[1] + dx, -r[0] + dx, r[2] + dz, r[3] + dz] : [r[0] + dx, r[1] + dx, r[2] + dz, r[3] + dz]; };
  if (typeof e.x === 'number') e.x = fx(e.x);
  if (typeof e.z === 'number') e.z += dz;
  if (mx && typeof e.r === 'number') e.r = -e.r;
  if (mx && e.pw && e.pw.on) e.pw.on = e.pw.on.map(function (g) { return [g[0], -g[1], g[2], -(g[3] || 0), g[4], g[5]]; });
  if (e.box) e.box = mx ? [-e.box[1] + dx, -e.box[0] + dx, e.box[2] + dz, e.box[3] + dz, e.box[4], e.box[5]] : [e.box[0] + dx, e.box[1] + dx, e.box[2] + dz, e.box[3] + dz, e.box[4], e.box[5]];
  ['patch', 'poly'].forEach(function (q) { if (e[q]) e[q] = e[q].map(function (p) { return [fx(p[0]), p[1] + dz]; }); });
  if (e.staff) e.staff = [fx(e.staff[0]), e.staff[1] + dz].concat(e.staff.slice(2));
  if (e.lights) e.lights = e.lights.map(function (q) { return [fx(q[0]), q[1] + dz]; });
  if (e.rect) e.rect = fr(e.rect);
  if (e.piece) tf(e.piece, mx, dx, dz);
  if (e.ups) tf(e.ups, mx, dx, dz);
  return e;
}
// the hardware store's copy is already at the west end of its receiving strip, 6.2 by 6; it moves 0.8 west and 4.1 south
tf(LOUNGE, false, -0.8, 4.1);
var WING = { rest: REST, lounge: LOUNGE };
var breakFloor = [room(-18.6, -12.4, -27.2, -21.2, 'cream')];
DECOR.wing = cat(WC.decor, breakFloor);

// what each Checkouts level adds besides tills: baskets and flat carts at the door, planters and a trolley bay, a bistro and snack
// counter by the exit, snack racks and a drink machine, a bench
var FZ = FRONT_Z - 0.55;
var FRONT = [
  [2, 'pw/Basket_Stack_01', -7.4, FZ, 0], [2, 'pw/Basket_Stack_01', -8.1, FZ, 0], [2, 'pw/FlatCart_15', -9.4, FZ - 0.1, Math.PI / 2],
  [4, 'pw/Planter_Tall_01', 5.6, FZ, 0], [4, 'pw/Planter_Tall_01', 6.3, FZ, 0], [4, 'pw/ShoppingCart_Nested_3_01', 4.4, FZ, 0],
  [7, 'pw/SM_Bar_Section_20', 5.6, FZ - 0.35, Math.PI], [7, 'pw/SM_BarStool_Swivel_01', 5.1, FZ - 1.0, 0], [7, 'pw/SM_BarStool_Swivel_01', 5.7, FZ - 1.0, 0], [7, 'pw/SM_BarStool_Swivel_01', 6.3, FZ - 1.0, 0],
  [8, 'pw/SpinnerRack_01', 6.9, -1.0, Math.PI], [8, 'pw/SpinnerRack_01', 6.9, -1.6, Math.PI], [8, 'pw/VendingMachine_Drink_01', 6.9, -2.4, Math.PI],
  [10, 'pw/DiningBench_01', -10.4, FZ, Math.PI]
];

// the receiving strip: back and side racking with the dock doors and stock doors left clear, pallets, roll cages and a hand truck
var stockGoods = [];
var STOCK = ['cases', 'crates', 'cases', 'crates', 'cases', 'crates', 'cases'];
for (var gz = 0; gz < 2; gz++) {
  for (var gx2 = 0; gx2 < 9; gx2++) {
    var sx = -10.4 + gx2 * 2.6;
    var sz = gz ? -23.5 : -25.6;
    if (DOCKS.some(function (d) { return Math.abs(sx - d) < 1.8; })) continue;
    if (DOORS.some(function (d) { return Math.abs(sx - d) < 1.4; }) && gz) continue;
    var load = STOCK[(gx2 + gz * 3) % STOCK.length];
    stockGoods.push(pw('Pallet_01', sx, sz, 's', { spots: 0 }));
    if (load === 'cases') stockGoods.push(pw('PalletLoad_Cases_01', sx, sz, 's', { spots: 0 }));
    else stockGoods.push(pw('SM_Crate_Plastic_01', sx, sz, 's', { spots: 0, n: 3 }));
  }
}
var wallRacks = [];
for (var rz = -27.0; rz < -21.6; rz += 0.64) {
  if (Math.abs(rz - (-24.2)) < 0.8) continue;
  wallRacks.push(pw('SM_Shelving_Wire_Loaded_12', -AE + 0.55, rz, 'b', { spots: 0 }), pw('SM_Shelving_Wire_Loaded_12', AE - 0.55, rz, 'k', { spots: 0 }));
}
DECOR.stock = cat(wallRacks, stockGoods, [
  pw('RollCage_Loaded_01', -3.8, -22.1, 's', { spots: 0 }), pw('PalletJack_01', 3.9, -22.1, 's', { spots: 0 }), pw('DeliveryBoxes_Dolly_01', -1.8, -22.1, 's', { spots: 0 }), pw('SM_HandTruck_01', 1.9, -22.1, 's', { spots: 0 })
]);
// outside: the forecourt's planters and benches, the delivery yard's dumpsters, baler and pallets
DECOR.out = cat([
  { m: 'furn/bench', x: -8.4, z: 1.75, r: Math.PI, k: 1.5 }, { m: 'furn/bench', x: 2.4, z: 1.75, r: Math.PI, k: 1.5 },
  pw('Planter_Tall_01', -5.4, 2.5, 's', { spots: 0 }), pw('Planter_Tall_01', -0.6, 2.5, 's', { spots: 0 }), pw('Planter_Tall_01', -17.0, 2.3, 's', { spots: 0 }), pw('Planter_Tall_01', 14.0, 2.3, 's', { spots: 0 }),
  pw('SM_Dumpster_01', 11.4, -36.2, 'b', { spots: 0 }), pw('SM_Dumpster_01', 12.8, -36.2, 'b', { spots: 0 }), pw('CardboardBale_01', 18.4, -36.4, 's', { spots: 0 }), pw('CardboardBale_01', 18.4, -35.2, 's', { spots: 0 }),
  pw('Pallet_01', 14.0, -29.2, 's', { spots: 0 }), pw('PalletLoad_Cases_01', 14.0, -29.2, 's', { spots: 0 }), pw('Pallet_01', 15.6, -29.2, 's', { spots: 0 }), pw('PalletLoad_Cases_01', 15.6, -29.2, 's', { spots: 0 }),
  pw('SM_Crate_Plastic_01', -12.6, -31.0, 's', { spots: 0, n: 3 }), pw('SM_Crate_Plastic_01', -11.7, -31.0, 's', { spots: 0, n: 3 })
]);

function cards() {
  var out = { lot: [-24, 24, 3.2, 9.4], dock: [-10, 10, -31.5, -21.8], hall: [-12, 8.6, -4.2, 0.8], garden: [19.6, 29.6, -9.2, 0.8], rest: [7.2, 15.8, -5.8, 0.9], lounge: [-18.8, -12.2, -27.4, -21.0] };
  Object.keys(RM).forEach(function (id) {
    var v = RM[id];
    out[id] = [v[0] + 0.1, v[1] - 0.1, v[2], v[3] + 0.1];
  });
  return out;
}

var SHELL_HOME = {
  kind: 'homebox',
  front: FRONT_Z, back: BK, edge: HE, wing: HE + 0.1, sb: SBK, lane: -24.2,
  // the receiving strip's half width, and the break room block behind the west end of the hall
  annex: AE, breakRoom: [-18.8, -12.2, -27.4, -21.0],
  nav: {
    grid: [-20, -33, 160, 140],
    // the hall's west and east walls, the receiving strip's side walls, the break room's walls; gaps for the east door of the collection
    // desk and the restrooms' door
    walls: [[-19.6, -18.4, BK - 0.4, 1.5], [18.4, 19.6, BK - 0.4, 1.5], [AE - 0.6, AE + 0.6, SBK, BK], [-AE - 0.6, -AE + 0.6, SBK, BK], [-19.3, -11.9, SBK - 0.3, SBK + 0.3],
      // the restaurant's back wall, and its west rail with the way in at the cross aisle
      [7.3, 15.5, -5.95, -5.45], [7.2, 7.5, -5.6, -4.5], [7.2, 7.5, -3.2, 0.7], [15.3, 15.6, -5.6, 0.7]],
    back: [-19.6, 19.0, 99], front: [-19.6, 19.0, 19.0],
    gaps: [[18.3, 19.7, -3.4, -1.6], [18.3, 19.7, -18.7, -17.1]]
  },
  lot: [3, 9.6], lotX: [-29.4, 29.4], walks: [-3], aisle: 4.95, drive: 29.8, exit: -30.0, road: 30.6, curb: 10.2, yard: SBK - 4.5,
  stand: 0, busX: 6.5,
  spots: { lot: [0, 6.4], taxi: [0, 10], dock: [0, SBK - 0.9] },
  tags: { hall: [-3, 1.3, -1.5], lot: [-4, 0.8, 6.4], taxi: [0, 1.2, 10.2], dock: [0, 1.0, SBK + 0.7] },
  // customer loading on the east side: the canopy with three numbered bays, the collection desk's door in the east wall, where a
  // visitor stops: at each bay
  garden: { cash: -0.75, rect: [19.6, 29.6, -9.0, 1.0], gate: 24.6, till: [20.8, 1.55], lane: 26.0, desk: 'pw/Kiosk_Cash_01',
    stops: [[21.8, -3.2, Math.PI], [24.6, -3.2, Math.PI], [27.4, -3.2, Math.PI]] },
  wingDoor: { out: [17.7, -17.9], in: [19.6, -17.9], bar: false, wc: WC.door },
  bounds: [-36, 36, -46, 14], zoom: [8, 150], fit: 52, turn: Math.PI / 4,
  light: { target: [0, -10], at: [-19, 23, 9], box: [-52, 52, 36, -50] },
  pylon: [-9.8, 9.8],
  site: [[-48, 44, -44, 9.4]],
  nature: {
    zones: [{ r: [-31, 31, -43, -38], tr: ['pine', 'oak'], t: 20, b: 8, g: 0, f: 0, k: 0 }, { r: [-31, -22, -36, -10], tr: ['pine', 'oak'], t: 6, b: 6, g: 4, f: 2, k: 1.2 }],
    clear: []
  },
  decor: { out: DECOR.out, stock: DECOR.stock }
};

export var HOME = Object.assign({}, HARDWARE, {
  type: 'home',
  shell: SHELL_HOME,
  home: { x: 0, z: -10, w: 60 },
  hall: [HW, HE, BK, 1], stock: [-AE, AE, SBK, BK], doors: DOORS, docks: DOCKS,
  idle: [-8, -6, -4, -2, 2, 4, 6, 8].map(function (x) { return [x, -23.2]; }),
  // the checkout bank runs along the front on both sides of the way in at x -3
  bank: { x: -10.6, z: -1.0, cross: -3.8, exit: -0.2, span: 10.6, hi: 4.8, gap: [-5, -1] },
  desk: { x: -11.7, z: 0.1, n: 1 },
  tillW: { lane: 1.6, self: 1.1 },
  cardPad: 0.5,
  areas: AREAS,
  cards: cards(),
  order: ['sofa', 'bed', 'dine', 'desk', 'nurs', 'mtex', 'mware', 'wh'],
  wing: WING,
  wc: WC,
  decor: DECOR,
  front: FRONT,
  yard: undefined,
  svc: undefined,
  run: undefined,
  loading: true,
  floor: [
    { r: [HW, HE, BK, 1], finish: 'cream' },
    { r: [-AE, AE, SBK, BK], finish: 0xb7b1a4 }
  ],
  tint: { wall: 0xe8e0cc },
  entrances: [{ x: -3, w: 4, name: 'sign.w_home', basket: [-4.15, 0.3], greeter: [-4.75, 0.25, Math.PI / 2] }],
  laneM: [['pw/KitCab_Base_Door_10', -0.15, -0.85, -Math.PI / 2], ['pw/KitCab_Base_Door_10', -0.15, -0.35, -Math.PI / 2], ['pw/KitCab_Base_Door_10', -0.15, 0.15, -Math.PI / 2],
    ['pw/KitTop_10', -0.15, -0.85, -Math.PI / 2, 0.44], ['pw/KitTop_10', -0.15, -0.35, -Math.PI / 2, 0.44], ['pw/KitTop_10', -0.15, 0.15, -Math.PI / 2, 0.44], ['pw/Register_Classic_01', -0.15, 0.2, -Math.PI / 2, 0.48]],
  wingBoard: 'board.restrooms',
  bankFloor: 0xd8c8a8,
  carry: { bag: ['pw/SM_Tote_Lidded_01*0.9', 0.03], basket: ['furn/cardboardBoxOpen*1.2', 0.05], plant: ['furn/cardboardBoxClosed*1.2', 0] },
  models: ['pw/KitCab_Base_Door_10', 'pw/KitTop_10', 'pw/Register_Classic_01', 'pw/SM_Tote_Lidded_01', 'pw/Planter_Tall_01', 'pw/Kiosk_Cash_01',
    'car/sedan', 'car/suv', 'car/van', 'car/delivery', 'roads/construction-cone', 'furn/pottedPlant', 'pw/CartCorral_Outdoor_30*1.5', 'pw/ShoppingCart_Nested_3_01*1.5', 'furn/bench',
    'pw/SM_Sack_Stack_01', 'furn/cardboardBoxClosed*1.2', 'roads/light-square', 'car/truck-flat', 'furn/cardboardBoxOpen*1.2', 'flora/sn-stylised-tree-8*0.25']
});
export { AREAS };
