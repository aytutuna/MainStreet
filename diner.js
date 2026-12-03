// The Main Street Diner and Pizzeria as data, in the style of plan.js: it keeps the building, its doors and its checkout
// bank and gives the inside its own areas, front, wing rooms and decor. Pieces are laid out in runs: a strip is pieces
// side by side along a wall or an island, each placed by the size of its model, so a piece is a name and a model.
import { PLAN, PW, KIT } from './plan.js';

var up = KIT.up;
var pw = KIT.pw;
var rbox = KIT.rbox;
var lights = KIT.lights;
var pack = KIT.pack;
var cat = KIT.cat;
var HELP = KIT.HELP;
// one floor for the whole hall, kitchens included: the soft red and cream diner check
var HALL = 'dinerrc';
// the show pieces are tinted gold
var GOLD = '%=gold';

// the size in metres, width, depth and height, of every model used here, as the model files have them
var SZ = {
  Baguette_Basket_01: [0.416, 0.308, 0.539],
  BakeryCase_SelfServe_10: [1, 0.6, 1.5],
  BakeryRack_15: [1.5, 0.6, 1.8],
  Bowl_01: [0.164, 0.164, 0.07],
  Bread_Round_01: [0.2, 0.2, 0.115],
  Cake_Box_01: [0.26, 0.26, 0.17],
  DeliveryBoxes_Dolly_01: [0.9, 0.639, 0.95],
  DisplayCase_Bakery_10: [1.01, 0.761, 1.32],
  Donut_Tray_01: [0.4, 0.3, 0.072],
  MugTree_01: [0.406, 0.406, 0.328],
  Oven_Convection_10: [1, 0.757, 1.45],
  SM_BackBar_Cooler_15: [1.5, 0.7, 0.9],
  SM_BagInBox_Rack_01: [0.902, 0.48, 1.5],
  SM_BarStool_Diner_01: [0.372, 0.372, 0.75],
  SM_Bar_Corner_01: [0.7, 0.7, 1.1],
  SM_Bar_Section_10: [1, 0.7, 1.1],
  SM_Bar_Section_20: [2, 0.7, 1.1],
  SM_Booth_Single_12: [1.2, 0.603, 1.129],
  SM_BreadCrate_Stack_01: [0.71, 0.556, 0.6],
  SM_Charbroiler_075: [0.75, 0.753, 1.1],
  SM_ChefBase_Drawers_15: [1.5, 0.827, 0.6],
  SM_DishMachine_Door_01: [0.702, 0.783, 1.901],
  SM_DishTable_Clean_15: [1.5, 0.761, 1.161],
  SM_DishTable_Soiled_15: [1.5, 0.761, 1.161],
  SM_DisplayCase_Deli_15: [1.54, 0.93, 1.265],
  SM_DunnageRack_12: [1.2, 0.55, 0.3],
  SM_FryDump_Station_05: [0.52, 0.758, 1.45],
  SM_Fryer_Double_10: [1.02, 0.755, 1.15],
  SM_Fryer_Single_05: [0.51, 0.755, 1.15],
  SM_Griddle_FlatTop_10: [1, 0.753, 1.1],
  SM_IceBin_Bar_075: [0.75, 0.61, 0.935],
  SM_IceBucket_01: [0.33, 0.262, 0.36],
  SM_IceMachine_Bin_01: [0.76, 0.914, 1.8],
  SM_IngredientBin_01: [0.4, 0.72, 0.719],
  SM_Keg_Half_01: [0.431, 0.431, 0.602],
  SM_Kegerator_01: [0.61, 0.762, 1.39],
  SM_Mixer_Floor_01: [0.618, 0.747, 1.35],
  SM_Oven_Combi_075: [0.78, 0.747, 1.8],
  SM_Oven_Convection_Double_10: [1, 0.757, 1.85],
  SM_Oven_PizzaDeck_15: [1.5, 0.894, 1.552],
  SM_PlatformTruck_01: [0.9, 0.639, 0.95],
  SM_PrepTable_Pizza_20: [2, 0.877, 1.11],
  SM_PrepTable_Sandwich_15: [1.5, 0.827, 1.11],
  SM_Range_Com_4Burner_Griddle_10: [1, 0.755, 1.2],
  SM_Range_Com_6Burner_10: [1, 0.755, 1.2],
  SM_ReachIn_1Door_075: [0.75, 0.86, 2],
  SM_ReachIn_2Door_15: [1.5, 0.852, 2],
  SM_ReachIn_Glass_075: [0.75, 0.852, 2],
  SM_ReachIn_Open_075: [0.917, 1.411, 2],
  SM_Sack_Stack_01: [0.58, 0.58, 0.649],
  SM_SaladBar_15: [1.52, 0.81, 1.416],
  SM_ServerStation_01: [1, 0.59, 1.17],
  SM_SheetPanRack_01: [0.575, 0.732, 1.76],
  SM_Shelving_Wire_Chrome_12: [1.22, 0.47, 1.8],
  SM_Shelving_Wire_Loaded_12: [1.22, 0.47, 1.8],
  SM_Sink_3Comp_Drainboards_25: [2.51, 0.761, 1.161],
  SM_Skillet_Tilting_10: [1.01, 0.758, 1.214],
  SM_SteamTable_15: [1.5, 0.76, 0.96],
  SM_StockPotRange_05: [0.51, 0.655, 0.56],
  SM_Undercounter_Fridge_10: [1.008, 0.827, 0.92],
  SM_WorkTable_10: [1, 0.75, 0.92],
  SM_WorkTable_15: [1.5, 0.75, 0.92],
  SM_WorkTable_20: [2, 0.75, 0.92],
  SM_WorkTable_Backsplash_15: [1.5, 0.75, 1.04],
  SM_WorkTable_Drawers_15: [1.5, 0.75, 0.92],
  Tub_IceCream_01: [0.118, 0.118, 0.12]
};

// a piece's name is a text of its own: piece.dn_ and the words
function nm(en) {
  return tl('piece.dn_' + en.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''));
}

var FACE = { s: [0, 1], n: [0, -1], b: [1, 0], k: [-1, 0] };
var TURN = { s: 0, b: Math.PI / 2, n: Math.PI, k: -Math.PI / 2 };

// A run of pieces facing `face`, from `from` along the wall: their backs on `line` (their middles with d.mid). A piece
// is [name, model, options]: s the places to look at it (1 at its front, 0 none; the run's own default is d.s, else 1),
// on goods standing on it [model, along, out, scale], top models standing on it [model], plus models with it [model,
// distance from its middle toward its front, places to look at it], gap before it, n copies side by side
function strip(face, line, from, list, d) {
  d = d || {};
  var f = FACE[face];
  var vert = f[0] !== 0;
  var at = from;
  var spread = 0;
  if (d.span) {
    var tot = list.reduce(function (a, e) { return a + SZ[e[1].replace(/%.*/, '')][0] * PW * ((e[2] || {}).n || 1); }, 0);
    at = d.span[0];
    spread = Math.max(0, (d.span[1] - d.span[0] - tot) / Math.max(1, list.length - 1));
  }
  return list.map(function (e, i) {
    var o = e[2] || {};
    var s = SZ[e[1].replace(/%.*/, '')];
    if (!s) throw new Error('no size for ' + e[1]);
    var w = s[0] * PW * (o.n || 1);
    var dp = s[1] * PW;
    at += (o.gap || 0) + (d.span && i ? spread : 0);
    var mid = at + w / 2;
    at += w;
    var back = d.mid ? 0 : dp / 2;
    var x = vert ? line + f[0] * back : mid;
    var z = vert ? mid : line + f[1] * back;
    var po = { spots: o.s !== undefined ? o.s : d.s !== undefined ? d.s : 1 };
    if (o.n) po.n = o.n;
    if (o.y) po.y = o.y;
    if (o.on) po.on = o.on.map(function (g) { return [g[0], g[1], g[2], 0, g[4] || s[2] * PW, g[3] || 1]; });
    var u = up(nm(e[0]), pw(e[1], x, z, face, po));
    (o.top || []).forEach(function (t) {
      u.piece.push({ m: 'pw/' + t[0], x: x, z: z, r: TURN[face], k: t[1] || 1, y: s[2] * PW, flat: 1 });
    });
    (o.plus || []).forEach(function (p) {
      u.piece.push(pw(p[0], vert ? x + f[0] * p[1] : x, vert ? z : z + f[1] * p[1], face, { spots: p[2] === undefined ? 1 : p[2] }));
    });
    u.at = { x: x, z: z, face: face, h: s[2] * PW };
    return u;
  });
}

// something standing on a piece of a strip, `along` the run and `out` toward the front of the piece: a piece of its own
function rawTop(base, ref, along, out, k, y) {
  var a = base.at;
  var f = FACE[a.face];
  var x = f[0] ? a.x + f[0] * out : a.x + along;
  var z = f[0] ? a.z + along : a.z + f[1] * out;
  return { m: ref, x: x, z: z, r: TURN[a.face], k: k || 1, y: y === undefined ? a.h : y, flat: 1 };
}
function topOf(base, name, ref, along, out, k, y) {
  return up(nm(name), rawTop(base, ref, along, out, k, y));
}

// the six items of a department in the order its upgrades come: a group is the pieces of one item, in the order they
// are bought, and OF says which item each upgrade belongs to
var OF = '020030120532110221132023544443';
function compose(groups) {
  var at = [0, 0, 0, 0, 0, 0];
  return OF.split('').map(function (c, i) {
    var g = groups[+c];
    var u = g[at[+c]++];
    if (!u) throw new Error('item ' + c + ' has too few pieces at upgrade ' + i);
    return u;
  });
}

function staff(name, x, z, face) {
  return up(nm(name), { staff: [x, z, face] });
}
// a model that takes no room of its own and may hang in the air: a hood, a lamp
function hang(ref, x, z, r, y, k) {
  return { m: ref.indexOf('/') > 0 ? ref : 'pw/' + ref, x: x, z: z, r: r || 0, k: k || 1, y: y, flat: 1 };
}
// a run of n exhaust hoods along the back wall from x0, 1.2 m of canopy each at the same size in every kitchen; they cover
// the cooking line only, so the wall fixtures beside it stay in view
function hoods(name, x0, n, link) {
  var list = [nm(name)];
  for (var i = 0; i < n; i++) list.push(hang('SM_Hood_Canopy_20', x0 + (i + 0.5) * 1.2, BACK + 0.15, 0, 1.0, 1.19));
  return up.apply(null, list.concat(link || []));
}
// the same canopy as a plain steel box across the stretch of wall between two hood runs, so the line is one hood from the
// grill to the fryers; the clock and boards of those kitchens hang on its front
function canopy(x0, x1) {
  var m = (x0 + x1) / 2;
  return [{ box: [x0, x1, BACK + 0.15, HOODF, 1.0, 1.35], c: 0xb4b7ba, flat: 1 },
    { box: [m - 0.15, m + 0.15, BACK + 0.3, BACK + 0.6, 1.35, 1.37], c: 0x2a2c30, flat: 1 }];
}
function onHood(name, ref, x, y) {
  return put(name, ref, x, HOODF + 0.03, 's', { spots: 0, y: y });
}
// something hung on the back wall just above the equipment standing against it; the wall is 0.95 high
function wall(name, ref, x, y) {
  return put(name, ref, x, BACK + 0.04, 's', { spots: 0, y: y });
}
// the show piece of a department stands in its island row, where shoppers can see it: it comes out of the row's list
function golden(list, i) {
  var g = list.splice(i, 1)[0];
  g.piece.unshift({ sign: 'gold' });
  return g;
}
function floor(x0, x1, z0, z1, finish) {
  return { poly: rbox(x0, x1, z0, z1, 0.5), finish: finish };
}
// a piece of one model standing at a place
function put(name, ref, x, z, face, o) {
  return up(nm(name), pw(ref, x, z, face, o));
}

var AREAS = {};

// The sales floor is 20 x 9.5 behind the front wall at z -0.5. The four kitchens stand side by side along the back wall in
// a band 2.8 deep, each a back line under its hood, a cook's aisle and an island facing the floor; the coffee and salad bay
// fills the west end. The checkout bank is a row of stools and registers at z -4.2, the dining room runs along the front
// sill in front of it with its booths against the glass, and the takeout corner stands at the pass window in the east

// where the kitchens start and end, the back line against the wall, the island row, the cook's aisle and the floor edge
var KX = [-6.2, -2.1, 2.0, 6.15, 9.85];
var BACK = -9.85;
var HOODF = BACK + 0.88;
var ISL = -8.2;
var AIS = -9.0;
var BOT = -7.1;

// Grill: a line of ranges along the back wall under its hood, a pass table in front of it, steam and prep at its east end
var gx = KX[0];
var gl0 = strip('s', BACK, 0, [
  ['Charbroiler', 'SM_Charbroiler_075', { s: 0 }],
  ['Flat top griddle', 'SM_Griddle_FlatTop_10', { s: 0 }],
  ['Six burner range', 'SM_Range_Com_6Burner_10', { s: 0 }],
  ['Four burner range', 'SM_Range_Com_4Burner_Griddle_10', { s: 0 }],
  ['Stock pot range', 'SM_StockPotRange_05', { s: 0 }],
  ['Tilting skillet', 'SM_Skillet_Tilting_10', { s: 0 }]
], { span: [gx + 0.05, -3.5] });
gl0.splice(5, 0, hoods('Exhaust hood', gx + 0.05, 3, canopy(gx + 3.65, KX[1] + 0.05)));
var gl1 = strip('s', ISL, 0, [
  ['Pass table', 'SM_WorkTable_15%=4a4f58', { top: [['SM_PassShelf_HeatLamp_15']] }],
  ['Burger plates', 'SM_WorkTable_10%=4a4f58', { on: [['pw/SM_Plate_Burger_01', -0.11, 0], ['pw/SM_Plate_Burger_01', 0.11, 0]] }],
  ['Golden grill', 'SM_WorkTable_10%=4a4f58', { on: [['pw/SM_Plate_Burger_01' + GOLD, 0, 0, 2]] }],
  ['Steak plates', 'SM_WorkTable_10%=4a4f58', { on: [['pw/SM_Plate_Steak_01', -0.11, 0], ['pw/SM_Cloche_01', 0.12, 0]] }],
  ['Order rail', 'SM_WorkTable_10%=4a4f58', { on: [['pw/OrderPrinter_01', 0, 0]] }],
  ['Cutting boards', 'SM_WorkTable_10%=4a4f58', { on: [['pw/SM_CuttingBoard_Com_01', -0.12, 0], ['pw/SM_KnifeSet_Com_01', 0.17, 0.02]] }]
], { mid: true, span: [gx + 0.25, KX[1] - 0.6] });
var gGold = golden(gl1, 2);
var gl2 = strip('k', KX[1] - 0.15, BACK + 0.1, [
  ['Steam table', 'SM_SteamTable_15', { s: 0 }],
  ['Bun oven', 'Oven_Convection_10', { s: 0 }],
  ['Drawer table', 'SM_WorkTable_Drawers_15', { s: 0 }],
  ['Under counter fridge', 'SM_Undercounter_Fridge_10', { s: 0 }]
]);
gl2.push(topOf(gl2[2], 'Burger buns', 'food/bread', -0.2, 0, 1.4), topOf(gl2[2], 'Baguettes', 'food/loaf-baguette', 0.2, 0, 1.4), topOf(gl2[0], 'Plated steak', 'pw/SM_Plate_Steak_01', 0, 0));
// the first piece bought is the pass table, which has a front a shopper can stand at
var t0 = gl0[0];
gl0[0] = gl1[0];
gl1[0] = t0;
AREAS.grill = {
  cx: (KX[0] + KX[1]) / 2, cz: -8.4, vacant: [KX[0], KX[1], BACK, BOT], sign: [(KX[0] + KX[1]) / 2, BOT - 0.05, 1.9],
  floor: [floor(KX[0], KX[1], BACK, BOT, HALL)],
  ups: compose([
    gl0,
    gl1,
    gl2,
    [put('Grill mat', 'SM_Mat_AntiFatigue_01', gx + 0.55, AIS, 's', { spots: 0 }), put('Trash can', 'SM_TrashCan_Steel_01', gx + 3.4, BOT - 0.2, 's', { spots: 0 }), lights([[gx + 0.5, AIS], [gx + 2.1, AIS]]),
      put('Kitchen mats', 'SM_Mat_AntiFatigue_01', gx + 1.6, AIS, 's', { spots: 0 }), gGold],
    [onHood('Wall clock', 'WallClock_Kitchen_01', -2.43, 1.03), onHood('First aid box', 'FirstAid_Box_Wall_01', -2.2, 1.03),
      up(nm('Wall menu board'), hang('Menu_Board_Wall_01', -3.1, HOODF + 0.045, 0, 1.08, 0.55)),
      put('Anti-fatigue mats', 'SM_Mat_AntiFatigue_01', gx + 3.0, AIS, 's', { spots: 0 })],
    [staff('Grill cook', gx + 2.65, AIS, 'n'), HELP]
  ])
};

// Pizza ovens: deck ovens under a hood along the back wall, a prep island in front, dough stores behind the island
var px = KX[1];
var pz0 = strip('s', BACK, 0, [
  ['Pizza deck oven', 'SM_Oven_PizzaDeck_15', { s: 0 }],
  ['Second deck oven', 'SM_Oven_PizzaDeck_15', { s: 0 }],
  ['Dough mixer', 'SM_Mixer_Floor_01', { s: 0 }],
  ['Sheet pan rack', 'SM_SheetPanRack_01', { s: 0 }],
  ['Flour sacks', 'SM_Sack_Stack_01', { s: 0 }],
  ['Dough bench', 'SM_WorkTable_Backsplash_15', { s: 0, on: [['pw/SM_CuttingBoard_Com_01', 0, 0]] }]
], { span: [px + 0.05, 1.09] });
pz0.splice(5, 0, hoods('Oven hood', px + 0.05, 2, canopy(px + 2.45, KX[2] + 0.14)));
var pz1 = strip('s', ISL, 0, [
  ['Pizza prep table', 'SM_PrepTable_Pizza_20%=b5472e', { on: [['pw/SM_Pizza_Whole_01', -0.25, 0], ['pw/SM_Pizza_Whole_01', 0.25, 0]] }],
  ['Peel and pizzas', 'SM_WorkTable_10%=b5472e', { on: [['pw/SM_Pizza_Peel_01', -0.1, 0, 0.5], ['pw/SM_Pizza_Whole_01', 0.1, 0]] }],
  ['Golden pizza', 'SM_WorkTable_10%=b5472e', { on: [['pw/SM_Pizza_Whole_01' + GOLD, 0, 0, 1.6]] }],
  ['Toppings table', 'SM_PrepTable_Sandwich_15%=b5472e', { on: [['pw/SM_FoodTub_Square_01', -0.25, 0], ['pw/SM_FoodTub_Square_01', 0, 0], ['pw/SM_FoodTub_Square_01', 0.25, 0]] }],
  ['Boxed pizzas', 'SM_WorkTable_10%=b5472e', { on: [['pw/SM_Pizza_Box_Stack_01', -0.1, 0], ['pw/SM_Pizza_Box_Stack_01', 0.1, 0]] }],
  ['Cutting table', 'SM_WorkTable_10%=b5472e', { on: [['pw/SM_CuttingBoard_Com_01', 0, 0]] }]
], { mid: true, span: [px + 0.05, KX[2] - 0.3] });
var pGold = golden(pz1, 2);
var pz2 = strip('n', ISL - 0.25, px + 0.1, [
  ['Dough cooler', 'SM_ReachIn_1Door_075', { s: 0 }],
  ['Cheese bin', 'SM_IngredientBin_01', { s: 0 }],
  ['Sauce bin', 'SM_IngredientBin_01', { s: 0 }],
  ['Can shelving', 'SM_Shelving_Wire_Loaded_12', { s: 0 }]
]);
pz2.push(topOf(pz2[1], 'Tomato cans', 'pw/SM_Can_No10_01', 0, 0, 1, 0.36), topOf(pz2[2], 'Flour bags', 'pw/Bag_Flour_01', 0, 0, 1, 0.36), topOf(pz2[2], 'Olive oil', 'pw/OilBottle_01', 0.06, 0, 1, 0.36));
var t1 = pz0[0];
pz0[0] = pz1[0];
pz1[0] = t1;
AREAS.pizza = {
  cx: (KX[1] + KX[2]) / 2, cz: -8.4, vacant: [KX[1], KX[2], BACK, BOT], sign: [(KX[1] + KX[2]) / 2, BOT - 0.05, 1.9],
  floor: [floor(KX[1], KX[2], BACK, BOT, HALL)],
  ups: compose([
    pz0,
    pz1,
    pz2,
    [put('Anti-fatigue mats', 'SM_Mat_AntiFatigue_01', px + 0.5, AIS, 's', { spots: 0 }), put('Sack stack', 'SM_Sack_Stack_01', px + 0.9, BOT - 0.2, 's', { spots: 0 }), lights([[px + 1.9, AIS], [px + 2.7, AIS]]),
      up(nm('Oven lights'), hang('SM_Light_Heat_Bulb_Cord_01', px + 0.7, AIS - 0.2, 0, 1.2), hang('SM_Light_Heat_Bulb_Cord_01', px + 1.7, AIS - 0.2, 0, 1.2)), pGold],
    [onHood('Wall clock', 'WallClock_Kitchen_01', 1.08, 1.03), onHood('Time clock', 'TimeClock_Wall_01', 0.78, 1.0), up(nm('Wall menu board'), hang('Menu_Board_Wall_01', 1.58, HOODF + 0.045, 0, 1.08, 0.55)),
      put('Kitchen mats', 'SM_Mat_AntiFatigue_01', px + 2.5, AIS, 's', { spots: 0 })],
    [staff('Pizza maker', px + 2.0, AIS, 'n'), HELP]
  ])
};

// Fry station: fryers and ovens under a hood along the back wall, a pan island in front, a hot line at the east end
var fx = KX[2];
var fr0 = strip('s', BACK, fx + 0.14, [
  ['Single fryer', 'SM_Fryer_Single_05', { s: 0 }],
  ['Double fryer', 'SM_Fryer_Double_10', { s: 0 }],
  ['Fry dump station', 'SM_FryDump_Station_05', { s: 0 }],
  ['Convection oven', 'Oven_Convection_10', { s: 0 }],
  ['Double oven', 'SM_Oven_Convection_Double_10', { s: 0 }],
  ['Combi oven', 'SM_Oven_Combi_075', { s: 0 }]
]);
fr0.splice(5, 0, hoods('Fry hood', fx + 0.14, 2));
var fr1 = strip('s', ISL, 0, [
  ['Pan table', 'SM_WorkTable_15%=d9a22b', { on: [['pw/SM_HotelPan_Full_01', -0.2, 0], ['pw/SM_HotelPan_Full_01', 0.2, 0]] }],
  ['Sauce pots', 'SM_WorkTable_15%=d9a22b', { on: [['pw/SM_SaucePot_Com_01', -0.15, 0], ['pw/SM_StockPot_Large_01', 0.15, 0]] }],
  ['Chip rack', 'SM_SheetPanRack_01'],
  ['Golden fryer', 'SM_Fryer_Double_10' + GOLD],
  ['Dredge table', 'SM_WorkTable_10%=d9a22b', { on: [['pw/SM_Shakers_Dredge_01', -0.12, 0], ['pw/SM_HotelPan_Perforated_01', 0.12, 0]] }],
  ['Wok station', 'SM_WorkTable_10%=d9a22b', { on: [['pw/SM_Wok_01', 0, 0]] }]
], { mid: true, span: [fx + 0.4, KX[3] - 0.3] });
var fGold = golden(fr1, 3);
var fr2 = strip('s', BACK, fx + 2.64, [
  ['Chef base', 'SM_ChefBase_Drawers_15', { s: 0 }],
  ['Back table', 'SM_WorkTable_Backsplash_15', { s: 0 }]
]);
fr2.push(topOf(fr2[0], 'Panini press', 'pw/SM_PaniniPress_01', -0.26, 0), topOf(fr2[1], 'Microwave', 'pw/SM_Microwave_Com_01', -0.2, 0, 1, 0.52), topOf(fr2[0], 'Toaster', 'pw/SM_Toaster_Conveyor_01', 0.26, 0),
  topOf(fr2[1], 'Rice cooker', 'pw/SM_RiceCooker_Com_01', 0.2, 0, 1, 0.52), topOf(fr2[0], 'Soup kettle', 'pw/SM_SoupKettle_01', 0, 0));
var t2 = fr0[0];
fr0[0] = fr1[0];
fr1[0] = t2;
AREAS.fry = {
  cx: (KX[2] + KX[3]) / 2, cz: -8.4, vacant: [KX[2], KX[3], BACK, BOT], sign: [(KX[2] + KX[3]) / 2, BOT - 0.05, 1.9],
  floor: [floor(KX[2], KX[3], BACK, BOT, HALL)],
  ups: compose([
    fr0,
    fr1,
    fr2,
    [put('Kitchen mats', 'SM_Mat_AntiFatigue_01', fx + 0.5, AIS, 's', { spots: 0 }), put('Step trash can', 'TrashCan_StepOn_01', fx + 3.3, BOT - 0.2, 's', { spots: 0 }), lights([[fx + 1.0, AIS], [fx + 2.6, AIS]]),
      up(nm('Heat lamps'), hang('SM_Light_Heat_Bulb_Cord_01', fx + 1.5, AIS - 0.2, 0, 1.2), hang('SM_Light_Heat_Bulb_Cord_01', fx + 2.1, AIS - 0.2, 0, 1.2)), fGold],
    [wall('Wall clock', 'WallClock_Kitchen_01', 5.57, 0.72), wall('First aid box', 'FirstAid_Box_Wall_01', 5.96, 0.76), wall('Wall menu board', 'Menu_Board_Wall_01', 4.95, 0.52),
      put('Fry mat', 'SM_Mat_AntiFatigue_01', fx + 2.4, AIS, 's', { spots: 0 })],
    [staff('Fry cook', fx + 3.1, AIS, 'n'), HELP]
  ])
};

// Soda fountain: syrups and taps along the back wall, a counter with stools in front of it
var sx = KX[3];
var so0 = strip('s', BACK, 0, [
  ['Syrup rack', 'SM_BagInBox_Rack_01', { s: 0 }],
  ['Ice machine', 'SM_IceMachine_Bin_01', { s: 0 }],
  ['Back bar cooler', 'SM_BackBar_Cooler_15', { s: 0 }],
  ['Root beer tap', 'SM_Kegerator_01', { s: 0 }],
  ['Root beer keg', 'SM_Keg_Half_01', { s: 0 }],
  ['Under bar fridge', 'SM_Undercounter_Fridge_10', { s: 0 }]
], { span: [sx + 0.15, 9.35] });
so0.splice(5, 0, up(nm('Back bar shelves'), hang('SM_BackBar_Shelves_20', 7.685, BACK + 0.1, 0, 0.45, 0.75)));
var so1 = strip('s', ISL, 0, [
  ['Soda fountain', 'SM_Bar_Section_10', { top: [['SM_SodaFountain_01']] }],
  ['Fountain counter', 'SM_Bar_Section_20'],
  ['Golden shake', 'SM_Bar_Section_10', { on: [['pw/SM_SodaFountain_01' + GOLD, 0, 0, 1]] }],
  ['Root beer taps', 'SM_Bar_Section_10', { top: [['SM_DraftTower_3Tap_01']] }],
  ['Ice bin', 'SM_IceBin_Bar_075'],
  ['Napkin counter', 'SM_Bar_Corner_01', { top: [['SM_NapkinDispenser_01']] }]
], { mid: true, span: [sx + 0.25, 9.65] });
var sGold = golden(so1, 2);
// the soda jerk's floor gear stands along the front of the counter: bins, kegs and a cooler, no seats
var so2 = strip('s', -7.35, sx + 0.2, [
  ['Toppings bin', 'SM_IngredientBin_01', { s: 0, gap: 0.18, on: [['pw/Tub_IceCream_01', 0, 0]] }],
  ['Syrup keg', 'SM_Keg_Half_01', { s: 0, gap: 0.18 }],
  ['Cone bin', 'SM_IngredientBin_01', { s: 0, gap: 0.18, on: [['food/ice-cream-cup', 0, 0, 1.2]] }],
  ['Draft cooler', 'SM_Kegerator_01', { s: 0, gap: 0.18 }],
  ['Malt bin', 'SM_IngredientBin_01', { s: 0, gap: 0.18, on: [['pw/Bowl_01', 0, 0]] }],
  ['Seltzer keg', 'SM_Keg_Half_01', { s: 0, gap: 0.18 }],
  ['Ice bucket', 'SM_IceBucket_01', { s: 0, gap: 0.18 }]
], { mid: true });
// the first piece bought is the fountain counter, which has a front a shopper can stand at
var t4 = so0[0];
so0[0] = so1[0];
so1[0] = t4;
AREAS.soda = {
  cx: (KX[3] + KX[4]) / 2, cz: -8.4, vacant: [KX[3], KX[4], BACK, BOT], sign: [(KX[3] + KX[4]) / 2, BOT - 0.05, 1.9],
  floor: [floor(KX[3], KX[4], BACK, BOT, HALL)],
  ups: compose([
    so0,
    so1,
    so2,
    [put('Kitchen mats', 'SM_Mat_AntiFatigue_01', sx + 2.4, AIS, 's', { spots: 0 }), put('Mop bucket', 'MopBucket_01', sx + 3.4, BOT - 0.2, 's', { spots: 0 }), lights([[sx + 0.6, AIS], [sx + 2.3, AIS]]),
      up(nm('Neon lamps'), hang('SM_Light_Pendant_Diner_01', sx + 0.9, ISL, 0, 1.2), hang('SM_Light_Pendant_Diner_01', sx + 2.3, ISL, 0, 1.2)), sGold],
    [topOf(so1[1], 'Pint glasses', 'pw/SM_BeerGlass_Pint_01', -0.3, 0, 1.4), topOf(so1[1], 'Shaker set', 'pw/SM_Shaker_Set_01', 0.3, 0), topOf(so1[3], 'Pitcher', 'pw/SM_Pitcher_Beer_01', 0, 0),
      topOf(so1[1], 'Ice bucket', 'pw/SM_IceBucket_01', 0, 0)],
    [staff('Soda jerk', sx + 1.4, AIS, 's'), HELP]
  ])
};

// Salad and sandwich counter, the back half of the west bay: the salad bar and prep tables along the back wall, coolers and
// a second salad bar in front of them, the storage coolers behind the island
var sd0 = strip('s', BACK, 0, [
  ['Salad bar', 'SM_SaladBar_15', { s: 1 }],
  ['Sandwich prep table', 'SM_PrepTable_Sandwich_15'],
  ['Chef base', 'SM_ChefBase_Drawers_15'],
  ['Prep drawers', 'SM_WorkTable_Drawers_15']
], { s: 0, span: [-9.35, KX[0] - 0.05] });
var sdi = strip('s', ISL, 0, [
  ['Glass door cooler', 'SM_ReachIn_Glass_075'],
  ['Second salad bar', 'SM_SaladBar_15'],
  ['Open air cooler', 'SM_ReachIn_Open_075'],
  ['Golden salad', 'SM_WorkTable_10', { on: [['pw/SM_Plate_Salad_01' + GOLD, 0, 0, 2]] }]
], { mid: true, span: [-9.35, KX[0] - 0.4] });
var sGold2 = golden(sdi, 3);
var sda = strip('n', ISL - 0.4, -9.75, [
  ['Door cooler', 'SM_ReachIn_1Door_075'],
  ['Two door cooler', 'SM_ReachIn_2Door_15'],
  ['Under counter cooler', 'SM_Undercounter_Fridge_10'],
  ['Wire shelving', 'SM_Shelving_Wire_Chrome_12'],
  ['Back table', 'SM_WorkTable_Backsplash_15']
], { s: 0 });
sd0 = sd0.concat([sda[3], sdi[1], sda[4]]);
var sd1 = [sdi[0], sda[0], sda[1], sdi[2], sda[2]];
// the first piece bought is the glass door cooler, which has a front a shopper can stand at
var t5 = sd0[0];
sd0[0] = sd1[0];
sd1[0] = t5;
var sd2 = [topOf(sd0[1], 'Lettuce tray', 'pw/ProduceTray_Lettuce_01', -0.22, 0, 1, 0.55), topOf(sd0[1], 'Tomato tray', 'pw/ProduceTray_Tomatoes_01', 0.3, 0, 1, 0.55),
  topOf(sd0[2], 'Carrot tray', 'pw/ProduceTray_Carrots_01', -0.25, 0), topOf(sd0[2], 'Onion tray', 'pw/ProduceTray_Onions_01', 0, 0), topOf(sd0[2], 'Pepper tray', 'pw/ProduceTray_Peppers_01', 0.25, 0),
  topOf(sd0[3], 'Pasta bowls', 'pw/SM_Bowl_Pasta_01', -0.15, 0), topOf(sd0[3], 'Salad plates', 'pw/SM_Plate_Salad_01', 0.15, 0)];
AREAS.salad = {
  cx: -8.2, cz: -8.4, vacant: [-9.85, KX[0], BACK, BOT], sign: [-8.2, BOT - 0.05, 1.9],
  floor: [floor(-9.85, KX[0], BACK, BOT, HALL)],
  ups: compose([
    sd0,
    sd1,
    sd2,
    [put('Anti-fatigue mats', 'SM_Mat_AntiFatigue_01', -9.1, -9.25, 's', { spots: 0 }), put('Cafe planter', 'Planter_Tall_01', -6.75, BOT - 0.2, 's', { spots: 0 }), lights([[-9.0, -8.6], [-7.6, -8.6]]),
      put('Entrance mat', 'SM_Mat_Entrance_01', -8.0, -9.2, 's', { spots: 0 }), sGold2],
    [wall('Wall clock', 'WallClock_Kitchen_01', -8.15, 0.58), wall('Time clock', 'TimeClock_Wall_01', -9.0, 0.74), wall('Wall menu board', 'Menu_Board_Wall_01', -7.0, 0.56),
      put('Kitchen mats', 'SM_Mat_AntiFatigue_01', -7.2, -9.25, 's', { spots: 0 })],
    [staff('Salad maker', -7.6, -9.25, 'n'), HELP]
  ])
};

// Coffee and pastry bar, the front half of the west bay: the coffee counter with the barista behind it, pastry cases down
// the west wall, cafe tables beside them
var cf0 = strip('s', -6.25, -9.8, [
  ['Coffee grinder', 'SM_Bar_Section_10', { top: [['SM_Coffee_Grinder_01']] }],
  ['Espresso bar', 'SM_Bar_Section_20', { s: 1, top: [['SM_Espresso_Machine_01']] }],
  ['Airpot brewer', 'SM_Bar_Section_10', { top: [['SM_Coffee_Brewer_Airpot_01']] }],
  ['Tea urn', 'SM_Bar_Section_10', { top: [['SM_HotWater_Tea_Urn_01']] }],
  ['Cash counter', 'SM_Bar_Section_10', { top: [['SM_POS_Terminal_01']] }]
], { mid: true });
// the espresso bar is bought first and stands clear of the pastry cases
cf0.unshift(cf0.splice(1, 1)[0]);
cf0.splice(5, 0, up(nm('Coffee station'), pw('CoffeeStation_15', -9.3, -6.7, 's', { spots: 0 })));
cf0.push(put('Counter end', 'SM_Bar_End_01', -6.78, -6.25, 'b', { spots: 0 }));
var cf1 = strip('b', -9.85, -5.9, [
  ['Bakery case', 'DisplayCase_Bakery_10', { s: 1 }],
  ['Deli case', 'SM_DisplayCase_Deli_15'],
  ['Self serve case', 'BakeryCase_SelfServe_10'],
  ['Bread rack', 'BakeryRack_15'],
  ['Bread crates', 'SM_BreadCrate_Stack_01', { s: 0 }]
]);
// the pocket by the pastry cases holds baking tables for people to look at and buy from, no seats: the dining room is shared
function bake(name, x, z, a, b) {
  return up(nm(name), pw('SM_WorkTable_10', x, z, 's', { spots: 1 }), { m: a[0], x: x + a[1], z: z, r: 0, k: a[2] || 1, y: 0.46, flat: 1 }, { m: b[0], x: x + b[1], z: z, r: 0, k: b[2] || 1, y: 0.46, flat: 1 });
}
var cf2 = [bake('Donut table', -8.55, -4.9, ['pw/Donut_Tray_01', -0.1], ['pw/Cake_Box_01', 0.14]),
  bake('Bread table', -7.7, -4.9, ['pw/Baguette_Basket_01', -0.12], ['pw/Bread_Round_01', 0.12]),
  bake('Cake table', -8.55, -3.8, ['pw/Cake_Box_01', -0.12], ['food/cake-birthday', 0.1, 1.2]),
  bake('Muffin table', -7.7, -3.8, ['pw/MugTree_01', -0.12], ['food/muffin', 0.1, 1.4])];
// cups, condiments and napkins stand on the pastry cases, within reach of the counter
cf2.push(up(nm('Cup stacks'), rawTop(cf1[1], 'pw/SM_Cup_Paper_Stack_01', -0.2, 0, 1), rawTop(cf1[1], 'pw/SM_Cup_Paper_Stack_01', 0.2, 0, 1)),
  up(nm('Condiment caddies'), rawTop(cf1[2], 'pw/SM_CondimentCaddy_01', 0.12, 0, 1), rawTop(cf1[4], 'pw/SM_CondimentCaddy_01', 0, 0, 1)),
  up(nm('Napkin dispensers'), rawTop(cf1[0], 'pw/SM_NapkinDispenser_01', 0, 0, 1), rawTop(cf1[2], 'pw/SM_NapkinDispenser_01', -0.12, 0, 1)));
AREAS.coffee = {
  cx: -8.2, cz: -5.0, vacant: [-9.85, KX[0], BOT, -3.0], sign: [-8.2, -3.1, 1.9],
  floor: [floor(-9.85, KX[0], BOT, -3.0, HALL)],
  ups: compose([
    cf0,
    cf1,
    cf2,
    [put('Cafe planter', 'Planter_Tall_01', -9.2, -3.3, 's', { spots: 0 }), put('Coffee planter', 'Planter_Tall_01', -7.75, -3.15, 's', { spots: 0 }), lights([[-8.9, -5.5], [-7.4, -5.5]]),
      up(nm('Pendant lamps'), hang('SM_Light_Pendant_Diner_01', -8.55, -4.35, 0, 1.2), hang('SM_Light_Pendant_Diner_01', -7.7, -4.35, 0, 1.2), hang('SM_Light_Pendant_Diner_01', -9.0, -6.7, 0, 1.2)),
      up(nm('Golden cake'), { sign: 'gold' }, pw('SM_WorkTable_10', -7.0, -3.4, 's', { spots: 0 }), hang('food/cake-birthday' + GOLD, -7.0, -3.4, 0, 0.375, 1.4))],
    [put('Door planter', 'Planter_Tall_01', -6.45, -5.3, 's', { spots: 0 }), topOf(cf0[0], 'Paper cups', 'pw/SM_Cup_Paper_Stack_01', 0.3, 0.05), put('Door mat', 'SM_Mat_Entrance_01', -8.3, -6.72, 's', { spots: 0 }),
      put('Bar planter', 'Planter_Tall_01', -6.9, -4.6, 's', { spots: 0 })],
    [staff('Barista', -8.0, -6.72, 's'), HELP]
  ])
};

// Dining room, the west half of the front: booths against the glass with their tables, a row of tables and chairs behind them,
// the host stand by the lobby
var booth = function (n) {
  return [n, 'SM_Booth_Single_12', { s: 0, plus: [['SM_BoothTable_12', 0.325, 1]] }];
};
// four booths along the window in the west and two in the east, the lobby between them kept clear, and the corner booth
var dn0 = strip('n', -0.75, -8.2, ['First booth', 'Second booth', 'Third booth', 'Fourth booth'].map(booth)).concat(strip('n', -0.75, 2.6, ['Fifth booth'].map(booth)));
var corner = up(nm('Corner booth'), pw('SM_Booth_Corner_01', -8.9, -1.1, 'b', { spots: 0 }), pw('SM_BoothTable_12', -8.4, -1.1, 'b', { spots: 0 }));
dn0.push(corner);
dn0.push(strip('n', -0.75, 3.2, ['Sixth booth'].map(booth))[0]);
// where a customer sits: the booth's own bench, with the way in from the aisle in front of it
dn0.forEach(function (u) {
  var x = u.at ? u.at.x : -8.9;
  var z = u.at ? u.at.z : -1.1;
  u.seats = [{ x: x, z: z, face: u.at ? Math.PI : Math.PI / 2, appr: [x, -1.8], plate: u.at ? [x, z - 0.325] : [-8.4, -1.1] }];
});
// a row of tables along z -2.5, two to an upgrade from the west, and their chairs: the one dining room of the whole diner,
// whichever station a shopper ate from
var TZ = -2.4;
var TX = [-6.9, -6.0, -5.1, -4.2, -3.3, 2.7, 3.6, 4.5, 5.4, 6.3];
function tx2(i) {
  return TX[i];
}
function seat(name, i, ref) {
  return up(nm(name), pw(ref, tx2(2 * i), TZ, 's', { spots: 0 }), pw(ref, tx2(2 * i + 1), TZ, 's', { spots: 0 }));
}
function chairs(name, i, ref) {
  return up(nm(name), pw(ref, tx2(2 * i), TZ - 0.38, 's', { spots: 0 }), pw(ref, tx2(2 * i), TZ + 0.38, 'n', { spots: 0 }), pw(ref, tx2(2 * i + 1), TZ - 0.38, 's', { spots: 0 }), pw(ref, tx2(2 * i + 1), TZ + 0.38, 'n', { spots: 0 }));
}
var dn1 = [seat('Four top tables', 0, 'Table_Four_01'), seat('Second four tops', 1, 'Table_Four_01'), seat('Square tables', 2, 'SM_Table_Cafe_Square_01'),
  seat('High top tables', 3, 'SM_Table_HighTop_01'), seat('Round tables', 4, 'Table_Cafe_Round_01')];
// the chairs of a row are seats once the tables are in: a chair north of its table faces south and the other way round
var dn2 = [chairs('Chairs at row one', 0, 'SM_Chair_Diner_01'), chairs('Chairs at row two', 1, 'SM_Chair_Diner_01'), chairs('Chairs at row three', 2, 'SM_Chair_Bentwood_01'),
  chairs('Chairs at row four', 3, 'SM_BarStool_Wood_High_01'), chairs('Chairs at row five', 4, 'SM_Chair_Diner_01'),
  put('High chair', 'HighChair_Wood_01', -4.15, -1.0, 'n', { spots: 0 }), put('Second high chair', 'HighChair_Wood_01', -3.85, -1.0, 'n', { spots: 0 })];
dn2.slice(0, 5).forEach(function (u, i) {
  u.seats = [];
  [2 * i, 2 * i + 1].forEach(function (j) {
    var x = tx2(j);
    u.seats.push({ x: x, z: TZ - 0.38, face: 0, appr: [x, TZ - 1.0], plate: [x, TZ], table: dn1[i] }, { x: x, z: TZ + 0.38, face: Math.PI, appr: [x, TZ + 0.95], plate: [x, TZ], table: dn1[i] });
  });
});
AREAS.dining = {
  cx: -6.0, cz: -1.9, vacant: [-9.85, -2.35, -3.0, -0.5], more: [[2.2, 6.6, -3.0, -1.9]], sign: [-6.0, -0.75, 1.9],
  floor: [floor(-9.85, -2.35, -3.0, -0.5, HALL), floor(2.2, 6.6, -3.0, -1.9, HALL)],
  ups: compose([
    dn0,
    dn1,
    dn2,
    [put('Booth planter', 'Planter_Tall_01', -9.55, -1.65, 's', { spots: 0 }), put('Lobby planter', 'Planter_Tall_01', -3.4, -0.7, 's', { spots: 0 }), lights([[-7.5, -1.8], [-4.5, -1.8]]),
      up(nm('Diner pendants'), hang('SM_Light_Pendant_Diner_01', -6.45, TZ, 0, 1.2), hang('SM_Light_Pendant_Diner_01', -4.65, TZ, 0, 1.2), hang('SM_Light_Pendant_Diner_01', 3.15, TZ, 0, 1.2),
        hang('SM_Light_Pendant_Diner_01', 4.95, TZ, 0, 1.2)),
      up(nm('Laid table'), { sign: 'gold' }, pw('SM_Table_Set_Four_01' + GOLD, -3.0, -1.1, 's', { spots: 0 }))],
    [put('Host stand', 'HostStand_01', -2.5, -0.95, 's', { spots: 0 }), put('Rope stanchions', 'SM_Stanchion_Rope_01', -3.0, -1.58, 's', { spots: 0 }),
      put('Entrance planter', 'Planter_Tall_01', -3.85, -0.62, 's', { spots: 0 }), put('Dining planter', 'Planter_Tall_01', -4.5, -0.62, 's', { spots: 0 })],
    [staff('Server', -5.0, -1.8, 's'), HELP]
  ])
};

// Takeout window: counters along the east wall with the pass window, an order counter in front of them and the bags and boxes
var tk0 = strip('k', 9.85, -4.5, [
  ['Takeout counter', 'SM_Bar_Section_20'],
  ['Counter corner', 'SM_Bar_Corner_01'],
  ['Second counter', 'SM_Bar_Section_10'],
  ['Pickup station', 'SM_ServerStation_01'],
  ['Napkin counter', 'SM_Bar_Section_10']
], { s: 0 });
// a heat lamp shelf on the first counter, and the end panel turned across the last one
var tk0w = up(nm('Heat lamp pass'), hang('SM_PassShelf_HeatLamp_15', tk0[0].at.x, tk0[0].at.z, -Math.PI / 2, tk0[0].at.h + 0.2));
var tk0e = put('Counter end', 'SM_Bar_End_01', 9.68, -1.62, 's', { spots: 0 });
var tk1 = [topOf(tk0[0], 'Takeout bags', 'pw/SM_TakeoutBag_01', -0.25, 0, 1), topOf(tk0[2], 'Takeout boxes', 'pw/SM_TakeoutBoxes_01', 0, 0), topOf(tk0[0], 'Pizza boxes', 'pw/SM_Pizza_Box_Stack_01', 0.25, 0),
  topOf(tk0[4], 'Paper cups', 'pw/SM_Cup_Paper_Stack_01', 0, 0), topOf(tk0[0], 'Call bell', 'pw/CallBell_01', 0, 0.05, 1.5)];
var tk2a = strip('s', -4.45, 6.75, [
  ['Ticket table', 'SM_WorkTable_15', { on: [['pw/OrderPrinter_01', -0.3, 0], ['pw/CallBell_01', 0.3, 0]] }],
  ['Register stand', 'SM_ServerStation_01', { on: [['pw/SM_POS_Terminal_01', 0, 0]] }],
  ['Bag table', 'SM_WorkTable_10', { on: [['pw/SM_TakeoutBag_01', -0.1, 0], ['pw/SM_TakeoutBag_01', 0.1, 0]] }],
  ['Box table', 'SM_WorkTable_10', { on: [['pw/SM_TakeoutBoxes_01', 0, 0]] }]
]);
var tk2b = strip('s', -2.6, 6.75, [
  ['Delivery dolly', 'DeliveryBoxes_Dolly_01', { s: 0 }],
  ['Platform truck', 'SM_PlatformTruck_01', { s: 0 }],
  ['Prep table', 'SM_WorkTable_15']
], { mid: true });
var tk2 = tk2a.concat(tk2b);
var tkg0 = tk0.slice(0, 5).concat([tk0w], [tk0e]);
var t3 = tkg0[0];
tkg0[0] = tk2[0];
tk2[0] = t3;
AREAS.takeout = {
  cx: 8.2, cz: -2.8, vacant: [KX[3] + 0.55, KX[4], -4.9, -0.5], sign: [8.2, -0.75, 1.9],
  floor: [floor(KX[3] + 0.55, KX[4], -4.9, -0.5, HALL)],
  ups: compose([
    tkg0,
    tk1,
    tk2,
    [put('Rope stanchions', 'SM_Stanchion_Rope_01', 8.7, -1.6, 's', { spots: 0 }), put('Takeout planter', 'Planter_Tall_01', 7.75, -1.55, 's', { spots: 0 }), lights([[9.0, -3.4], [8.0, -3.4]]),
      up(nm('Window lamps'), hang('SM_Light_Heat_Bulb_Cord_01', 9.4, -3.0, 0, 1.2), hang('SM_Light_Heat_Bulb_Cord_01', 9.4, -2.2, 0, 1.2)),
      up(nm('Golden bag'), { sign: 'gold' }, pw('SM_WorkTable_10', 9.0, -2.6, 's', { spots: 0 }), hang('SM_TakeoutBag_01' + GOLD, 9.0, -2.6, 0, 0.46, 2))],
    [put('Menu case', 'SM_Outdoor_Menu_Case_01', 9.98, 1.6, 'b', { spots: 0 }), put('Pickup planter', 'Planter_Tall_01', 9.98, 3.0, 's', { spots: 0 }),
      put('Pickup shelf', 'SM_WorkTable_10', 7.2, -1.1, 's', { spots: 0, on: [['pw/SM_TakeoutBag_01', -0.1, 0], ['pw/SM_TakeoutBag_01', 0.1, 0]] }), put('Counter planter', 'Planter_Tall_01', 9.55, -0.95, 's', { spots: 0 })],
    [staff('Order clerk', 7.9, -4.7, 's'), HELP]
  ])
};

// The patio: a paved terrace in the front corner by the takeout window, on the sidewalk and the front row of the lot. Its fence
// runs along the lot and the lane and leaves the sidewalk end open
var PT = [3.9, 9.7, -0.1, 3.3];
function blk(x0, x1, z0, z1, y0, y1, c) {
  return { box: [x0, x1, z0, z1, y0, y1], c: c, flat: 1 };
}
// a fence from one point to another, a post at every unit and a panel between, ending on posts
function fence(x0, z0, x1, z1) {
  var n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0)));
  var out = [];
  for (var i = 0; i <= n; i++) {
    var x = x0 + (x1 - x0) * i / n;
    var z = z0 + (z1 - z0) * i / n;
    out.push(blk(x - 0.06, x + 0.06, z - 0.06, z + 0.06, 0, 0.95, 0x4a5d50));
    if (i < n) {
      var mx = x0 + (x1 - x0) * (i + 0.5) / n;
      var mz = z0 + (z1 - z0) * (i + 0.5) / n;
      var hl = (Math.hypot(x1 - x0, z1 - z0) / n) / 2 - 0.08;
      out.push(x1 !== x0 ? blk(mx - hl, mx + hl, mz - 0.025, mz + 0.025, 0.12, 0.82, 0x6d9a74) : blk(mx - 0.025, mx + 0.025, mz - hl, mz + hl, 0.12, 0.82, 0x6d9a74));
    }
  }
  return out;
}
var PX = [4.9, 6.1, 7.3, 8.5];
function tables(z) {
  return PX.reduce(function (a, x) {
    return a.concat([pw('Table_Cafe_Round_01', x, z, 's', { spots: 0 }), pw('Chair_Metal_Cafe_01', x, z - 0.42, 's', { spots: 0 }), pw('Chair_Metal_Cafe_01', x, z + 0.42, 'n', { spots: 0 })]);
  }, []);
}
// a parasol on a pole that rises from the table
function umbrellas(z) {
  return PX.reduce(function (a, x, i) {
    var c = i % 2 ? 0xf3ead6 : 0xd3302c;
    return a.concat([blk(x - 0.02, x + 0.02, z - 0.02, z + 0.02, 0.375, 1.25, 0xcfd4dc), blk(x - 0.48, x + 0.48, z - 0.48, z + 0.48, 1.25, 1.32, c), blk(x - 0.26, x + 0.26, z - 0.26, z + 0.26, 1.32, 1.38, c)]);
  }, []);
}
function heater(x, z) {
  return pw('SM_Patio_Heater_01', x, z, 's', { spots: 0 });
}

// The annex rooms: the walk-in cooler and the staff room are places, built a piece at a time; the dish room and the dry
// store beside them are there from the first day
var WING = {
  patio: {
    rect: PT,
    visit: [],
    ups: [
      pack(nm('The patio terrace'), { patch: rbox(PT[0], PT[1], PT[2], PT[3], 0.3), finish: 0xd9c3a0 }, fence(PT[0] + 0.06, PT[3] - 0.06, PT[1] - 0.06, PT[3] - 0.06), fence(PT[1] - 0.06, PT[2] + 0.06, PT[1] - 0.06, PT[3] - 0.06), fence(PT[0] + 0.06, 1.7, PT[0] + 0.06, PT[3] - 0.06)),
      pack(nm('Patio tables and chairs'), tables(0.5)),
      pack(nm('Umbrellas'), umbrellas(0.5)),
      pack(nm('A second row of tables'), tables(2.1)),
      pack(nm('More umbrellas and heaters'), umbrellas(2.1), heater(5.5, 1.3), heater(7.9, 1.3)),
      pack(nm('Planters and lamps'), [[5.0, 1.3], [6.7, 1.3], [9.15, 1.3], [4.2, 0.3]].map(function (p) { return pw('Planter_Tall_01', p[0], p[1], 's', { spots: 0 }); }),
        { lamp: 'roads/light-square', x: 3.78, z: 3.42, r: Math.PI }, { lamp: 'roads/light-square', x: 9.82, z: 3.42, r: Math.PI })
    ]
  },
  rest: {
    rect: [-2.8, -0.2, -14.5, -11.0],
    visit: [],
    ups: [
      pack(nm('The walk-in box'), pw('SM_WalkIn_Box_2x2', -2.15, -13.85, 's', { spots: 0 })),
      pack(nm('A strip curtain'), pw('SM_WalkIn_StripCurtain_01', -2.15, -13.2, 's', { spots: 0 })),
      pack(nm('Chrome shelving'), pw('SM_Shelving_Wire_Chrome_12', -1.25, -14.3, 's', { spots: 0 }), pw('SM_Shelving_Wire_Chrome_12', -0.62, -14.3, 's', { spots: 0 })),
      pack(nm('A condenser and evaporator'), hang('SM_WalkIn_Condenser_01', -2.15, -13.9, 0, 1.43), hang('SM_WalkIn_Evaporator_01', -2.15, -13.5, 0, 1.43)),
      pack(nm('Dunnage racks'), pw('SM_DunnageRack_12', -2.3, -11.3, 's', { spots: 0 }), pw('SM_DunnageRack_12', -1.6, -11.3, 's', { spots: 0 })),
      pack(nm('Loaded shelving'), pw('SM_Shelving_Wire_Loaded_12', -0.45, -12.3, 'k', { spots: 0 }), pw('SM_Shelving_Wire_Loaded_12', -0.45, -12.95, 'k', { spots: 0 })),
      pack(nm('Root beer kegs'), pw('SM_Keg_Sixth_01', -1.9, -11.9, 's', { spots: 0 }), pw('SM_Keg_Sixth_01', -1.6, -11.9, 's', { spots: 0 }), pw('SM_Keg_Sixth_01', -1.75, -11.6, 's', { spots: 0 }),
        pw('SM_CO2_Tank_Wall_01', -2.62, -12.6, 'b', { spots: 0 })),
      pack(nm('Sacks and cans'), pw('SM_Sack_Stack_01', -2.5, -12.2, 's', { spots: 0 }), pw('SM_Sack_Stack_01', -2.05, -12.2, 's', { spots: 0 }), pw('SM_CanGoods_Case_01', -1.0, -11.45, 's', { spots: 0, n: 2 }))
    ]
  },
  lounge: {
    rect: [-0.2, 2.7, -14.5, -11.0],
    visit: [],
    ups: [
      pack(nm('Lockers'), pw('EmployeeLockers_3_01', 0.03, -11.75, 'b', { spots: 0 }), pw('EmployeeLockers_3_01', 0.03, -12.3, 'b', { spots: 0 })),
      pack(nm('A time clock and first aid'), KIT.wp('TimeClock_Wall_01', -0.08, -13.0, 'b', 0.3), KIT.wp('FirstAid_Box_Wall_01', -0.08, -13.6, 'b', 0.3)),
      pack(nm('A notice board'), KIT.wp('Menu_Board_Wall_01', 1.2, -14.46, 's', 0.35)),
      pack(nm('A staff table'), pw('Table_Four_01', 1.0, -13.1, 's', { spots: 0 })),
      pack(nm('Chairs'), pw('Chair_Metal_Cafe_01', 0.75, -13.5, 's', { spots: 0 }), pw('Chair_Metal_Cafe_01', 1.25, -13.5, 's', { spots: 0 }), pw('Chair_Metal_Cafe_01', 0.75, -12.7, 'n', { spots: 0 }),
        pw('Chair_Metal_Cafe_01', 1.25, -12.7, 'n', { spots: 0 })),
      pack(nm('A cook on break'), { staff: [1.25, -12.7, 'n', 'sit'] }),
      pack(nm('A second table'), pw('Table_Cafe_Round_01', 2.2, -13.1, 's', { spots: 0 }), pw('Chair_Metal_Cafe_01', 2.2, -13.52, 's', { spots: 0 }), pw('Chair_Metal_Cafe_01', 2.2, -12.68, 'n', { spots: 0 })),
      pack(nm('A fridge and coffee'), pw('SM_Undercounter_Fridge_10', 0.45, -14.25, 's', { spots: 0, on: [['pw/SM_Coffee_Brewer_Airpot_01', 0, 0, 0, 0.46]] })),
      pack(nm('A server on break'), { staff: [2.2, -12.68, 'n', 'sit'] }),
      pack(nm('A coffee bar and a clock'), pw('CoffeeStation_15', 1.9, -14.2, 's', { spots: 0 }), KIT.wp('WallClock_Kitchen_01', -0.08, -14.2, 'b', 0.6))
    ]
  }
};

var room = KIT.room;
var low = KIT.low;
function flat(list) {
  return list.reduce(function (a, u) { return a.concat(u.piece); }, []);
}
var dish = strip('b', -4.85, -14.35, [
  ['Soiled dish table', 'SM_DishTable_Soiled_15', { s: 0 }],
  ['Dish machine', 'SM_DishMachine_Door_01', { s: 0 }],
  ['Clean dish table', 'SM_DishTable_Clean_15', { s: 0 }],
  ['Three bay sink', 'SM_Sink_3Comp_Drainboards_25', { s: 0 }]
]);
var dry = strip('k', 4.85, -14.35, [
  ['Shelving one', 'SM_Shelving_Wire_Loaded_12', { s: 0 }], ['Shelving two', 'SM_Shelving_Wire_Loaded_12', { s: 0 }], ['Shelving three', 'SM_Shelving_Wire_Loaded_12', { s: 0 }],
  ['Shelving four', 'SM_Shelving_Wire_Chrome_12', { s: 0 }], ['Dunnage rack', 'SM_DunnageRack_12', { s: 0 }]
]);
// The building: a rounded shell 20 x 9.5 with the service annex behind it, the lot in front with the drive-up lane down the
// east side, the fenced yard behind. Every nested object is the diner's own
// the customer restrooms: a block outside the west wall near the front, its door in the wall at z -2.45
var WC = KIT.wc(-10.18, -1, -4.3, -0.6, -2.45);
var SHELL = {
  kind: 'diner',
  front: -0.5, back: -10, edge: 10, wing: 10.4, sb: -14.5, lane: -10.55, annex: 5, corner: 0.8,
  nav: {
    grid: [-15, -10.1, 106, 40],
    walls: [[-10.3, -9.7, -11, 0], [9.7, 11, -11, 0], [-9.75, -9.5, -0.9, -0.4], [9.5, 9.75, -0.9, -0.4], [-9.75, -9.5, -9.9, -9.5], [9.5, 9.75, -9.9, -9.5]],
    back: [-10.3, 10.3, 99], front: [-10.3, 10.3, 10.3], gaps: [[-10.5, -9.5, -3.0, -1.9]]
  },
  lot: [1.3, 9.0], lotX: [-11.6, 9.4], walks: [0], aisle: 5.15, drive: -12.8, exit: -14.4, road: 12.4, curb: 10.2, yard: -18.8, lobby: 1.2,
  yardRect: [-6.0, 10.3, -23.0], yardGate: [-20.8, -16.8], window: [-4.8, -1.2], pylon: [-10.2, 9.3],
  stand: 0, busX: 6.5,
  // the rooms are in the annex behind the back wall, so nobody walks in from the floor
  wingDoor: { out: [0, -10.55], in: [0, -11.4], wc: WC.door },
  wcDoor: [-2.45, 1.0],
  spots: { lot: [0, 6.8], taxi: [0, 10], dock: [3.85, -12.5] },
  tags: { hall: [0, 1.3, -1.0], lot: [-4, 0.8, 6.8], taxi: [0, 1.2, 10.2], dock: [3.85, 1.0, -12.5], patio: [6.8, 0.6, 3.7] },
  patio: PT,
  // the drive-through: the canopy over the lane beside the wall, the cars' lane x (driver's side to the window), the curb
  // that kerbs the lane off from the road, and the way out: round beside the lane mouth, back down the road lane to the street
  garden: { rect: [10.15, 11.37, -5.0, -0.2], gate: 10.7, till: [10.25, -3.0], lane: 10.3,
    drive: { x: 10.85, curb: 11.45, out: [[10.85, -4.6], [11.0, -5.5], [11.7, -6.1], [12.5, -6.0], [13.1, -5.3], [13.1, -4.5], [13.1, 9.4]] } },
  truckX: 13.1,
  // the van's own road: up from the street east of the gas station, west along the branch behind the building, then north on the lane road to the yard
  vanRoad: { x: 21.6, branch: -8.4 },
  bounds: [-26, 32, -32, 14], zoom: [8, 150], fit: 34, turn: Math.PI / 4,
  light: { target: [0, -8], at: [-19, 23, 9], box: [-30, 30, 32, -30] },
  nature: {
    zones: [
      { r: [-22, -10.8, -9.5, 3.6], tr: ['oak', 'lol'], t: 3, b: 10, g: 10, f: 8, k: 1.5 },
      { r: [20.4, 28, -30, 9.4], tr: ['col', 'oak'], t: 5, b: 8, g: 8, f: 6, k: 1.5 },
      { r: [-30, 30, -39, -26], tr: ['pine', 'col'], t: 16, b: 0, g: 0, f: 0, k: 0 },
      { r: [-30, -14.5, -26, -7], tr: ['pine', 'oak'], t: 5, b: 0, g: 0, f: 0, k: 0 }
    ],
    clear: [[13.8, 23, -9, 10.5], [13.6, 31, -10, -6.8], [-17, -12, 4, 10.5], [-15.5, -10, -5, 1.6]]
  }
};

// the counter of the bar, which the pendants hang over
var PLAN_BAR_Z = -5.5;
var DECOR = {
  front: cat([
    { m: 'sub/planter', x: -2.35, z: -0.95, k: 0.6 }, { m: 'nature/plant_bushLarge', x: -2.35, z: -0.95, y: 0.4, k: 1.1, flat: 1 },
    { m: 'sub/planter', x: 2.25, z: -0.95, k: 0.6 }, { m: 'nature/plant_bushLarge', x: 2.25, z: -0.95, y: 0.4, k: 1.1, flat: 1 }
  ], [-1.5, 0.0, 1.5].map(function (x) { return hang('SM_Light_Pendant_Diner_01', x, PLAN_BAR_Z, 0, 1.2); })),
  // the receiving strip beside the delivery door
  stock: cat(
    [pw('Pallet_01', -0.5, -15.8, 's', { spots: 0 }), pw('Pallet_01', 0.6, -15.8, 's', { spots: 0 }), pw('DeliveryBoxes_Dolly_01', 1.9, -16.1, 's', { spots: 0 }),
      pw('SM_PlatformTruck_01', 5.2, -15.5, 's', { spots: 0 }), pw('SM_BreadCrate_Stack_01', 5.9, -15.4, 's', { spots: 0 }), pw('SM_Sack_Stack_01', -1.8, -15.4, 's', { spots: 0 }),
      pw('SM_HandTruck_01', 1.2, -15.3, 0.5, { spots: 0 })]
  ),
  out: cat(
    [{ m: 'furn/bench', x: -5.5, z: 0.7, r: Math.PI, k: 1.5 },
      pw('Planter_Tall_01', -2.8, 0.75, 's', { spots: 0 }), pw('Planter_Tall_01', 2.8, 0.75, 's', { spots: 0 }), pw('SM_TrashCan_Steel_01', 3.4, 0.75, 's', { spots: 0 }),
      { text: 'sign.diner_big', x: 16.6, z: -5.0, r: 0, y: 2.6, w: 3.6, h: 1.4, post: true }],
    // the bin corner of the yard, fenced on three sides
    [pw('SM_Dumpster_01', 7.0, -22.0, 's', { spots: 0 }), pw('SM_Dumpster_01', 8.8, -22.0, 's', { spots: 0 }),
      pw('SM_GreaseBin_Outdoor_01', 1.5, -16.5, 's', { spots: 0 }), pw('SM_PropaneTank_01', -4.8, -16.0, 's', { spots: 0 }), pw('SM_PropaneTank_01', -4.3, -16.0, 's', { spots: 0 }),
      pw('SM_TrashBin_Wheeled_01', -5.0, -21.0, 's', { spots: 0 }), pw('SM_RecycleBin_01', -4.3, -21.0, 's', { spots: 0 }), pw('Pallet_01', -3.0, -17.5, 's', { spots: 0 })]
  ),
  side: [],
  wing: cat(WC.decor,
    [room(-5, -2.8, -14.5, -11, 'tile'), room(-2.8, -0.2, -14.5, -11, 'tile'), room(-0.2, 2.7, -14.5, -11, 'boards'), room(2.7, 5, -14.5, -11, 'cream'), room(-5, 5, -11, -10, 'cream')],
    low(-2.9, -2.7, -14.5, -11.4), low(-0.3, -0.1, -14.5, -11.4), low(2.6, 2.8, -14.5, -11.4),
    low(-5, -4.25, -11.1, -10.9), low(-3.55, -1.85, -11.1, -10.9), low(-1.15, 0.9, -11.1, -10.9), low(1.6, 3.5, -11.1, -10.9), low(4.2, 5, -11.1, -10.9),
    flat(dish),
    [pw('SM_BusCart_01', -3.6, -13.9, 's', { spots: 0 }), pw('SM_DishRack_Stack_01', -3.3, -12.4, 's', { spots: 0 }), pw('SM_FloorSink_FullGrate_01', -3.9, -11.5, 's', { spots: 0 }),
      pw('SM_ServiceSink_Floor_01', -3.2, -14.2, 's', { spots: 0 }), pw('SM_GreaseInterceptor_01', -3.5, -11.5, 's', { spots: 0 })],
    flat(dry),
    [pw('SM_Sack_Stack_01', 3.2, -12.4, 's', { spots: 0 }), pw('SM_Sack_Stack_01', 3.7, -12.4, 's', { spots: 0 }), pw('SM_CanGoods_Case_01', 3.5, -11.6, 's', { spots: 0, n: 2 }),
      pw('SM_FoodBox_Bus_01', 3.5, -13.1, 's', { spots: 0 }), pw('SM_Sack_Flour_01', 3.2, -13.5, 's', { spots: 0 }), pw('SM_Shelving_Wire_Loaded_12', 2.94, -11.6, 'b', { spots: 0 })]
  )
};

// what each Checkouts level adds besides tills, as in plan.js: trays, bins and drinks by the lobby, on the east side
var FRONT = [
  [2, 'pw/SM_TrayStand_Tray_01', 3.6, -1.0, 0], [2, 'pw/SM_TrayStand_Tray_01', 4.0, -1.0, 0], [2, 'pw/SM_TrayStand_Tray_01', 4.4, -1.0, 0], [2, 'pw/SM_TrayStand_Tray_01', 4.8, -1.0, 0],
  [4, 'pw/SM_TrashStation_Tray_01', 5.3, -0.95, Math.PI], [4, 'pw/SM_TrashStation_Tray_01', 5.7, -0.95, Math.PI],
  [8, 'pw/DrinkCooler_Upright_01', 6.1, -0.95, Math.PI], [8, 'pw/DrinkCooler_Upright_01', 6.5, -0.95, Math.PI], [8, 'pw/NewspaperRack_01', 1.95, -0.95, Math.PI],
  [10, 'pw/DiningBench_01', 2.75, -1.5, Math.PI], [10, 'pw/Planter_Tall_01', 2.0, -1.5, 0], [10, 'pw/Planter_Tall_01', 3.5, -1.5, 0]
];

SHELL.decor = { out: DECOR.out, stock: DECOR.stock };

KIT.renew(AREAS.grill.ups, 20, [7], { Oven_Convection_10: 'SM_Oven_Convection_Double_10' }, tl('piece.rn_double_oven'), true);
KIT.renew(AREAS.grill.ups, 21, [0], { SM_WorkTable_15: 'SM_ChefBase_Drawers_15' }, tl('piece.rn_chef_pass'), true);
KIT.renew(AREAS.pizza.ups, 15, [1], { SM_ReachIn_1Door_075: 'SM_ReachIn_Glass_075' }, tl('piece.rn_dough_cooler'), true);
KIT.renew(AREAS.salad.ups, 18, [17], { SM_ReachIn_Open_075: 'SM_ReachIn_Glass_075' }, tl('piece.rn_glass_cooler'), true);

export var DINER = Object.assign({}, PLAN, {
  type: 'diner',
  // the supercenter's own west wall and till widths
  west: undefined,
  tillW: undefined,
  shell: SHELL,
  home: { x: 0, z: -7.5, w: 21 },
  areas: AREAS,
  order: Object.keys(AREAS),
  wing: WING,
  wc: WC,
  decor: DECOR,
  front: FRONT,
  drive: true,
  busser: true,
  openHall: true,
  plainLanes: true,
  hall: [-10, 10, -10, -0.5],
  // what the Counter card frames: the long counter and its lines, not the whole width of the hall its tap target covers
  cards: { hall: [-6.2, 6.3, -7.0, -4.0] },
  stock: [-5, 5, -14.5, -10],
  doors: [-3.07, 1.55],
  docks: [3.5, 3.5, 3.5, 3.5],
  idle: [[-4.4, -10.3], [-3.8, -10.45], [-1.9, -10.3], [-0.6, -10.45], [0.3, -10.3], [3.0, -10.45], [3.9, -10.3], [4.6, -10.45]],
  // shoppers wait at the lobby (cross) for a seat; span is how far from the door they spread
  bank: { x: -6.2, z: -4.5, cross: -2.95, exit: -3.5, span: 1.6 },
  // The service is a bar across the middle of the hall, facing the kitchen line, built a till at a time from the east end in the
  // order of TILLS, and two sections of tables on the floor between it and the windows. A waiter's section is `sec` seats; a bar
  // stool is at `pitch` apart. The counter is at z, the stools south of it, the walk behind the stools at `walk`, the waiters work
  // the aisle between the bar and the pass, and `pass` lists where the kitchens hand over, nearest to the seat first. `tables`
  // gives, for the till of a waiter with tables, the table centres (two chairs each, east and west of it)
  bar: { z: PLAN_BAR_Z, east: 2.5, pitch: 0.5, sec: 4, stool: -5.08, walk: -4.5, aisle: -6.0, passz: -6.75, pass: [-8.2, -4.15, -0.05, 4.08, 8.0],
    bend: [-3.0, 3.0],
    tables: { 1: [[-4.4, -3.7], [-3.1, -3.7]], 4: [[3.3, -3.7], [4.6, -3.7]] } },
  desk: { x: 8.1, z: -1.0, n: 2 },
  floor: [
    { r: [-10, 10, -10, -0.5], finish: HALL },
    { r: [-5, 5, -14.5, -10], finish: 0xd5d5d8 }
  ],
  tint: { wall: 0xffe8c8 },
  entrances: [{ x: 0, w: 3.2, name: 'sign.diner', basket: [-1.35, -1.2], greeter: [-1.95, -1.25, Math.PI / 2] }],
  stackM: 'pw/SM_TrayStand_Tray_01',
  deskM: 'pw/SM_ServerStation_01',
  wingBoard: 'board.d_kitchen',
  bankFloor: HALL,
  carry: { bag: ['pw/SM_TakeoutBag_01*1.4', 0.03], basket: ['pw/SM_TrayStack_01*0.8', 0.07], plant: ['pw/SM_Cup_Paper_Stack_01*1.3', 0.12] },
  models: ['pw/PalletJack_01', 'pw/SM_Patio_Heater_01', 'pw/SM_BarStool_Diner_01', 'pw/SM_Bar_Section_20', 'pw/SM_Bar_Section_10', 'pw/SM_CondimentCaddy_01', 'pw/SM_NapkinDispenser_01', 'pw/SM_Plate_Burger_01', 'pw/SM_Plate_Salad_01', 'pw/SM_Plate_Steak_01', 'pw/Table_Cafe_Round_01', 'pw/Chair_Metal_Cafe_01', 'pw/SM_POS_Terminal_01', 'pw/SM_TrayStack_01', 'pw/SM_TrayStand_Tray_01',
    'pw/SM_ServerStation_01', 'pw/SM_TakeoutBag_01', 'pw/SM_Cup_Paper_Stack_01', 'pw/Table_Cafe_Round_01', 'pw/Chair_Metal_Cafe_01']
});
