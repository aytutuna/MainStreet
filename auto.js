// The Main Street Parts Depot and Service Center as data: a flat-roofed block with the parts hall in front, a four-bay service wing
// on its west side and the tire and parts stock hall behind it. Pieces are laid out in runs with the helpers of hardware.js.
import { PLAN, PW, KIT } from './plan.js';
import { HK, HARDWARE, SHELL_HW, WING_HW } from './hardware.js';

var up = KIT.up;
var pw = KIT.pw;
var rbox = KIT.rbox;
var lights = KIT.lights;
var pack = KIT.pack;
var cat = KIT.cat;
var SIGN = KIT.SIGN;
var HELP = KIT.HELP;
var det = KIT.det;
var rug = KIT.rug;
var SZ = HK.SZ;
var strip = function (f, l, x, list, d) { return HK.strip(f, l, x, list, Object.assign({ gap: 0.05 }, d)); };
var tools = HK.tools;
var compose = HK.compose;
var staff = HK.staff;
var put = HK.put;
var dais = HK.dais;
var floorSet = HK.floorSet;
var floor = HK.floor;
var nm = HK.nm;
var TURN = HK.TURN;

// sizes in metres of the models this store uses that the hardware store does not (scripts: .scratch/p6/auto/gensz.mjs)
/*SZ*/
Object.assign(SZ, {
  Battery_Car_01: [0.27, 0.18, 0.229],
  CartCorral_Outdoor_30: [3.06, 1.26, 1.11],
  Chair_Metal_Cafe_01: [0.44, 0.49, 0.88],
  CoffeeStation_15: [1.5, 0.665, 1.6],
  DiningBench_01: [1.4, 0.38, 0.46],
  GarageCab_Tall_05: [0.5, 0.495, 2],
  GlassCase_Locked_10: [1, 0.456, 1.8],
  Gondola_EndCap_Low_10_Stocked: [1, 0.5, 1.4],
  Gondola_Island_10_Stocked: [1, 1, 1.8],
  Gondola_Island_Low_10_Stocked: [1, 1, 1.4],
  Gondola_Island_Peg_10_Stocked: [1, 1, 1.8],
  MopBucket_01: [0.41, 0.566, 0.6],
  NewspaperRack_01: [0.9, 0.365, 1.1],
  OilBottle_01: [0.1, 0.073, 0.235],
  OilJug_01: [0.21, 0.121, 0.285],
  PalletDisplay_Half_01: [1, 0.606, 1.4],
  PalletLoad_Cases_01: [1.207, 1.007, 1.5],
  Pallet_01: [1.25, 1, 0.122],
  Planter_Tall_01: [0.49, 0.48, 1.138],
  Register_Classic_01: [0.42, 0.487, 0.37],
  SM_AirHoseReel_01: [0.473, 0.355, 0.724],
  SM_BatteryCharger_01: [0.38, 0.257, 0.304],
  SM_BinRack_Wall_01: [0.9, 0.171, 0.6],
  SM_BrakeRotor_01: [0.3, 0.3, 0.056],
  SM_Bucket_01: [0.314, 0.301, 0.38],
  SM_CarLift_2Post_01: [3.4, 0.985, 2.873],
  SM_CarLift_Scissor_01: [1.914, 1.05, 0.55],
  SM_CarRamp_01: [0.903, 0.32, 0.221],
  SM_Compressor_Pancake_01: [0.47, 0.465, 0.457],
  SM_Cooler_01: [0.62, 0.396, 0.4],
  SM_Crate_Plastic_01: [0.332, 0.33, 0.33],
  SM_Creeper_01: [1, 0.48, 0.123],
  SM_Drum_Oil_01: [0.6, 0.6, 0.9],
  SM_Dumpster_01: [1.82, 1.169, 1.613],
  SM_EngineBlock_V8_01: [0.67, 0.633, 0.65],
  SM_EngineHoist_01: [1.619, 1, 1.626],
  SM_Engine_OnStand_01: [0.92, 0.748, 1.05],
  SM_File_01: [0.3, 0.06, 0.06],
  SM_FireExtinguisher_01: [0.156, 0.13, 0.478],
  SM_FloorJack_01: [0.7, 0.36, 0.964],
  SM_FloorMat_01: [0.9, 0.6, 0.036],
  SM_Funnel_01: [0.19, 0.19, 0.205],
  SM_GarageCab_Base_Door_10: [1, 0.495, 0.88],
  SM_GarageCab_Top_10: [1, 0.532, 0.04],
  SM_GarageCab_Top_20: [2, 0.532, 0.04],
  SM_GasCan_Plastic_01: [0.307, 0.224, 0.341],
  SM_Gondola_Wall_10_Stocked: [1, 0.55, 1.8],
  SM_Gondola_Wall_Peg_10_Stocked: [1, 0.55, 1.8],
  SM_Gondola_Wall_Tall_10_Stocked: [1, 0.55, 2.2],
  SM_GreaseBin_Outdoor_01: [1.24, 0.94, 1.1],
  SM_HandTruck_01: [0.564, 0.52, 1.275],
  SM_ImpulseRack_10: [1, 0.3, 1.4],
  SM_JackStand_01: [0.28, 0.25, 0.43],
  SM_JumperCables_01: [0.387, 0.232, 0.102],
  SM_Muffler_01: [1.31, 0.298, 0.219],
  SM_OilCan_Squirt_01: [0.206, 0.117, 0.196],
  SM_OilDrainPan_01: [0.47, 0.41, 0.125],
  SM_OilDrain_Upright_01: [0.5, 0.53, 1.26],
  SM_OilyRagCan_01: [0.32, 0.359, 0.445],
  SM_POS_Terminal_01: [0.42, 0.44, 0.505],
  SM_PartsWasher_01: [0.83, 0.58, 0.949],
  SM_Pegboard_Tools_10: [1, 0.063, 0.6],
  SM_PressureWasher_01: [0.538, 0.587, 0.984],
  SM_RollUpDoor_Closed_01: [2.62, 0.32, 2.46],
  SM_Shelving_HD_Loaded_01: [1.83, 0.61, 1.8],
  SM_ShopVac_Drum_01: [0.618, 0.59, 0.72],
  SM_SocketSet_Case_01: [0.4, 0.572, 0.057],
  SM_SprayCan_01: [0.09, 0.09, 0.218],
  SM_StackDisplay_SodaCases_01: [0.85, 0.604, 1.52],
  SM_Strut_Spring_01: [0.204, 0.194, 0.556],
  SM_TireChanger_01: [1, 0.946, 1.82],
  SM_Tire_01: [0.65, 0.65, 0.22],
  SM_ToolBag_01: [0.44, 0.28, 0.321],
  SM_ToolCart_01: [0.78, 0.5, 0.942],
  SM_ToolChest_Stack_01: [0.725, 0.539, 1.262],
  SM_ToolChest_Top_01: [0.695, 0.429, 0.4],
  SM_Toolbox_01: [0.504, 0.234, 0.249],
  SM_Tote_Lidded_01: [0.614, 0.422, 0.352],
  SM_Tote_Stack_01: [0.614, 0.422, 1.052],
  SM_TrashCan_Steel_01: [0.503, 0.476, 0.707],
  SM_TroubleLight_01: [0.425, 0.125, 0.191],
  SM_UsedOil_Caddy_01: [0.525, 0.769, 0.69],
  SM_WheelBalancer_01: [1.123, 0.62, 1.17],
  SM_Wheel_Steel_01: [0.65, 0.226, 0.65],
  SM_WipesStand_01: [0.34, 0.34, 1.1],
  SM_Workbench_Steel_01: [1.51, 0.613, 0.9],
  ServiceDesk_20: [2, 0.8, 1.359],
  ShopStool_Rolling_01: [0.433, 0.431, 0.42],
  ShoppingCart_Nested_3_01: [0.59, 1.601, 1],
  SpinnerRack_01_Stocked: [0.5, 0.5, 1.7],
  Table_Cafe_Round_01: [0.8, 0.8, 0.75],
  Table_Promo_Tiered_01_Stocked: [1.2, 0.8, 1.1],
  TireRack_Wall_01: [1.22, 0.652, 0.7],
  Tire_Stack_01: [0.685, 0.695, 0.88],
  ToolChest_Roller_01: [0.692, 0.472, 0.862],
  TrashRecycle_Station_01: [1, 0.583, 1.1],
  VendingMachine_Drink_01: [0.95, 0.863, 1.83],
  VendingMachine_Snack_01: [0.9, 0.878, 1.83],
  Wheel_01: [0.65, 0.228, 0.65]
});
/*END*/
var AREAS = {};
var FLOOR = 0x9ea4ae;

// The parts hall is 30 wide and 17 deep: the parts counter runs across the back with its cabinet wall behind it, tires and tools
// on the west wall, oil and batteries on the east wall, car care and accessories in two blocks of low gondolas facing the counter.
// Runs along a wall face the floor: west wall runs face east ('b'), east wall runs face west ('k'), the rest face the front ('s')
var WALL_W = -14.94;
var WALL_E = 14.94;
var WALL_B = -20.94;
var ZF = -9.7;
function W(line, from, list, d) {
  return strip('b', line, from, list, d);
}
function E(line, from, list, d) {
  return strip('k', line, from, list, d);
}
function M(line, from, list, d) {
  return strip('s', line, from, list, d);
}
function g(model, along, out, k, y) {
  return ['pw/' + model, along, out, k, y];
}
function top(model, k, along) {
  return g(model, along || 0, 0, k || 2.4);
}
function area(r, ups) {
  var cx = (r[0] + r[1]) / 2;
  return { cx: cx, cz: (r[2] + r[3]) / 2, vacant: r, sign: [cx, r[3] - 0.7, 1.9], floor: [], ups: ups };
}
// the sign, floor pieces and golden show piece, the small things at the open end of a zone, and the staff
function tail(r, t) {
  var x0 = r[0];
  var x1 = r[1];
  var z1 = r[3];
  var cx = (x0 + x1) / 2;
  return [
    [SIGN, put(t.a[0], t.a[1], x1 - 1.7, z1 - (t.ao || 1.5), 's', { spots: 0, n: t.a[2] }), lights([[x0 + 1.1, z1 - 2.8], [x1 - 1.1, z1 - 2.8]]),
      floorSet(t.cart[0], [pw('SM_ToolCart_01', x0 + 0.6, z1 - 0.9, 's', { spots: 0 }), { m: 'pw/' + t.cart[1], x: x0 + 0.6, z: z1 - 0.9, r: 0, k: t.cart[2], y: 0.47, flat: 1 }]),
      dais(t.gold[0], t.gold[1], cx, z1 - 1.0, { k: t.gold[2] })],
    [put('Shop mat', 'SM_FloorMat_01', cx, z1 - 0.25, 's', { spots: 0 }), put('Rolling stool', 'ShopStool_Rolling_01', x0 + 1.6, z1 - 0.45, 's', { spots: 0 }),
      put('Steel bin', 'SM_TrashCan_Steel_01', x1 - 0.4, z1 - 0.3, 's', { spots: 0 }), put(t.fx[0], t.fx[1], x0 + 0.4, z1 - 0.3, 's', { spots: 0 })],
    [staff(t.clerk, x1 - 0.9, z1 - 1.6, t.face || 's'), HELP]
  ];
}
var EXT = ['Fire extinguisher', 'SM_FireExtinguisher_01'];
var GWT = 'SM_Gondola_Wall_Tall_10_Stocked';
var GW = 'SM_Gondola_Wall_10_Stocked';
var GWP = 'SM_Gondola_Wall_Peg_10_Stocked';
var GI = 'Gondola_Island_10_Stocked';
var GIL = 'Gondola_Island_Low_10_Stocked';
var GIP = 'Gondola_Island_Peg_10_Stocked';
var SPIN = 'SpinnerRack_01_Stocked';
var PROMO = 'Table_Promo_Tiered_01_Stocked';
var WB = 'SM_Workbench_Steel_01';

// Tires and wheels, the north half of the west wall: tire racks on the wall, three tiers high, each tier holding wheels standing
var RT = [-14.95, -10.95, -20.8, -15.4];
function rack(name, z, wheels) {
  var list = [];
  for (var i = 0; i < 3; i++) {
    var on = [];
    for (var k = 0; k < wheels; k++) on.push(['pw/Wheel_01', (k - (wheels - 1) / 2) * 0.27, 0, 0, 0.36, 0.45]);
    list.push(pw('TireRack_Wall_01', WALL_W + 0.33, z, 'b', { spots: i ? 0 : 1, y: i * 0.37, on: on }));
  }
  return up.apply(null, [nm(name)].concat(list));
}
var tire0 = ['Passenger tire rack', 'Truck tire rack', 'Winter tire rack', 'Performance tire rack', 'All-season tire rack', 'Spare tire rack', 'Wheel and rim rack'].map(function (n, i) {
  return rack(n, RT[2] + 0.35 + i * 0.62, 2);
});
var tire1 = W(-13.5, RT[2] + 0.1, [
  ['Tire changer', 'SM_TireChanger_01'],
  ['Wheel balancer', 'SM_WheelBalancer_01'],
  ['Tire stacks', 'Tire_Stack_01', { gap: 0.2, n: 3 }],
  ['Wheel pallet', 'Pallet_01', { on: [g('SM_Wheel_Steel_01', -0.2, 0, 1.0, 0.3), g('SM_Wheel_Steel_01', 0.2, 0, 1.0, 0.3)] }],
  ['Jacks and stands', 'SM_FloorJack_01', { n: 2 }]
]);
var tire2 = W(-12.1, RT[2] + 0.1, [
  ['Rim table', PROMO, { on: [g('SM_Wheel_Steel_01', -0.2, 0, 0.8, 0.5), g('SM_Wheel_Steel_01', 0.2, 0, 0.8, 0.5)] }],
  ['Tire island', GI],
  ['Lug nut spinner', SPIN],
  ['Valve stem peg island', GIP],
  ['Spare tire stack', 'Tire_Stack_01', { n: 2 }],
  ['Wheel bench', WB, { on: [g('SM_Wheel_Steel_01', 0, 0, 0.55, 0.45)] }],
  ['Tire pressure gauges', SPIN]
]);
var tt = tail(RT, { a: ['Car ramps', 'SM_CarRamp_01', 2], cart: ['Tire trolley', 'SM_Tire_01', 0.8], gold: ['Golden wheel', 'SM_Wheel_Steel_01', 1.4], fx: EXT, clerk: 'Tire clerk', face: 'b' });
AREAS.tires = area(RT, compose([tire0, tire1, tire2, tt[0], tt[1], tt[2]]));

// Tools and equipment, the south half of the west wall
var RG = [-14.95, -10.95, -15.2, -9.7];
var gear0 = W(WALL_W, RG[2] + 0.1, [
  ['Tall tool cabinet', 'GarageCab_Tall_05'],
  ['Socket pegboard', 'SM_Pegboard_Tools_10', { y: 0.6 }],
  ['Wrench pegboard', 'SM_Pegboard_Tools_10', { y: 0.6 }],
  ['Pliers pegboard', 'SM_Pegboard_Tools_10', { y: 0.6 }],
  ['Second tool cabinet', 'GarageCab_Tall_05'],
  ['Tool bin rack', 'SM_BinRack_Wall_01', { y: 0.55 }],
  ['Third tool cabinet', 'GarageCab_Tall_05']
]);
var gear1 = W(-13.5, RG[2] + 0.1, [
  ['Roller chest', 'ToolChest_Roller_01'],
  ['Chest with top box', 'ToolChest_Roller_01', { n: 2, top: [['SM_ToolChest_Top_01', 1.6]] }],
  ['Chest stack', 'SM_ToolChest_Stack_01'],
  ['Socket bench', WB, { on: [g('SM_SocketSet_Case_01', 0, 0, 2.2), g('SM_Toolbox_01', 0.4, 0, 1.6)] }],
  ['Tool bags', 'SM_Tote_Stack_01', { n: 2 }]
]);
var gear2 = W(-12.1, RG[2] + 0.1, [
  ['Air compressors', 'SM_Compressor_Pancake_01', { n: 2 }],
  ['Hose reels', 'SM_AirHoseReel_01', { n: 2 }],
  ['Engine hoist', 'SM_EngineHoist_01'],
  ['Creeper rack', 'SM_Creeper_01', { n: 2 }],
  ['Jack stands', 'SM_JackStand_01', { n: 3 }],
  ['Work lights', 'SM_TroubleLight_01', { n: 2 }],
  ['Equipment crates', 'SM_Crate_Plastic_01', { n: 2 }]
]);
var gt = tail(RG, { a: ['Tool box', 'SM_Toolbox_01', 2], cart: ['Tool trolley', 'SM_ToolChest_Top_01', 1], gold: ['Golden tool chest', 'SM_ToolChest_Stack_01', 1.4], fx: EXT, clerk: 'Tool clerk', face: 'b' });
AREAS.gear = area(RG, compose([gear0, gear1, gear2, gt[0], gt[1], gt[2]]));

// Oil and fluids, the north half of the east wall
var RO = [10.95, 14.95, -20.8, -15.4];
var oil0 = E(WALL_E, RO[2] + 0.1, [
  ['Motor oil wall', GWT, { n: 2 }],
  ['Synthetic oil wall', GWT],
  ['Oil filter wall', GWP],
  ['Additive wall', GWP],
  ['Coolant wall', GW],
  ['Washer fluid wall', GW],
  ['Grease and lube wall', GWP]
]);
var oil1 = E(13.5, RO[2] + 0.1, [
  ['Oil drums', 'SM_Drum_Oil_01', { n: 3 }],
  ['Oil drain station', 'SM_OilDrain_Upright_01'],
  ['Used oil caddy', 'SM_UsedOil_Caddy_01'],
  ['Oil bench', WB, { on: [g('OilJug_01', 0, 0, 3), g('SM_Funnel_01', 0, 0, 3), g('SM_OilCan_Squirt_01', 0, 0, 3)] }],
  ['Jug island', GIL, { n: 2 }]
]);
var oil2 = E(12.1, RO[2] + 0.1, [
  ['Gas can table', PROMO],
  ['Fluids island', GI],
  ['Peg island', GIP],
  ['Wiper rack', SPIN, { n: 2 }],
  ['Cleaner stand', SPIN],
  ['Funnel table', WB, { on: [g('SM_Funnel_01', 0, 0, 3.5), g('OilBottle_01', 0, 0, 3.5), g('SM_GasCan_Plastic_01', 0, 0, 2.5)] }],
  ['Oil case stack', 'SM_Crate_Plastic_01', { n: 3 }]
]);
var ot = tail(RO, { a: ['Oil drain pan', 'SM_OilDrainPan_01', 2], cart: ['Oil cart', 'OilJug_01', 2], gold: ['Golden oil drum', 'SM_Drum_Oil_01', 1.3], fx: ['Spill kit', 'SM_OilyRagCan_01'], clerk: 'Oil clerk', face: 'k' });
AREAS.oil = area(RO, compose([oil0, oil1, oil2, ot[0], ot[1], ot[2]]));

// Batteries and electrical, the south half of the east wall
var RB = [10.95, 14.95, -15.2, -9.7];
var batt0 = E(WALL_E, RB[2] + 0.1, [
  ['Battery wall', GWT],
  ['Battery rack', GW, { on: [top('Battery_Car_01', 3), top('Battery_Car_01', 3, 0.2)] }],
  ['Charger wall', GWP, { on: [top('SM_BatteryCharger_01', 2.2)] }],
  ['Cable wall', GWP, { on: [top('SM_JumperCables_01', 3)] }],
  ['Fuse and bulb bins', 'SM_BinRack_Wall_01', { n: 2, y: 0.55 }],
  ['Wiper blade wall', GW],
  ['Light bar wall', GWP]
]);
var batt1 = E(13.5, RB[2] + 0.1, [
  ['Battery counter', 'SM_GarageCab_Base_Door_10', { n: 2, on: [g('Battery_Car_01', -0.25, 0, 4), g('Battery_Car_01', 0.25, 0, 4)] }],
  ['Battery test bench', WB, { on: [g('SM_BatteryCharger_01', 0, 0, 3)] }],
  ['Charging cart', 'SM_ToolCart_01', { on: [g('SM_BatteryCharger_01', 0, 0, 2.2)] }],
  ['Battery pallet', 'Pallet_01'],
  ['Starter and alternator cabinets', 'GarageCab_Tall_05', { n: 3 }]
]);
var batt2 = E(12.1, RB[2] + 0.1, [
  ['Battery island', GI, { n: 2 }],
  ['Jump starter island', GIP],
  ['Charger table', PROMO],
  ['Fuse spinner', SPIN],
  ['Dash cam spinner', SPIN],
  ['Bulb island', GIL],
  ['Electrical case stack', 'SM_StackDisplay_SodaCases_01']
]);
var bt = tail(RB, { a: ['Battery crates', 'SM_Crate_Plastic_01', 3], cart: ['Charger trolley', 'SM_BatteryCharger_01', 1.6], gold: ['Golden battery', 'Battery_Car_01', 5], fx: EXT, clerk: 'Battery clerk', face: 'k' });
AREAS.batt = area(RB, compose([batt0, batt1, batt2, bt[0], bt[1], bt[2]]));

// The parts counter across the back: a cabinet wall, the long counter in front of it with the clerks between, and the displays in
// front. The stock doors stand at x -5 and 5, so each of the three runs stops short of them
var RP = [-9.9, 9.9, -20.9, -15.9];
var parts0 = [].concat(
  M(WALL_B, -9.8, [['Parts cabinets', 'GarageCab_Tall_05', { n: 3 }], ['Bin rack wall', 'SM_BinRack_Wall_01', { n: 4, y: 0.55 }], ['Brake rotor wall', GW, { n: 3, on: [top('SM_BrakeRotor_01', 3.4), top('SM_BrakeRotor_01', 3.4, 0.3)] }]]),
  M(WALL_B, -4.1, [['Muffler wall', GW, { n: 6, on: [top('SM_Muffler_01', 1.1)] }], ['Strut wall', GWP, { n: 4, on: [top('SM_Strut_Spring_01', 3), top('SM_Strut_Spring_01', 3, 0.2)] }], ['Belt and hose wall', GWP, { n: 4 }]]),
  M(WALL_B, 5.7, [['Second parts cabinets', 'GarageCab_Tall_05', { n: 8 }]])
);
var parts1 = [].concat(
  M(-18.45, -9.8, [['Parts counter', 'ServiceDesk_20', { n: 4, s: 2, on: [g('Register_Classic_01', 0.5, 0, 1.4), g('SM_POS_Terminal_01', -0.5, 0, 1.4)] }]]),
  M(-18.45, -3.9, [['Display case', 'GlassCase_Locked_10', { n: 4 }], ['Parts washer', 'SM_PartsWasher_01']]),
  M(-18.45, 5.8, [['Engine on a stand', 'SM_Engine_OnStand_01'], ['Catalog cart', 'SM_ToolCart_01', { on: [g('SM_File_01', 0, 0, 3)] }]])
);
var parts2 = [].concat(
  M(-17.1, -9.8, [['Spark plug spinner', SPIN], ['Brake rotor table', PROMO, { on: [g('SM_BrakeRotor_01', -0.2, 0, 2, 0.55), g('SM_BrakeRotor_01', 0.2, 0, 2, 0.55)] }], ['Muffler stand', 'Gondola_EndCap_Low_10_Stocked']]),
  M(-17.1, -3.4, [['Strut table', PROMO, { on: [g('SM_Strut_Spring_01', 0, 0, 2, 0.55)] }], ['Filter island', GIL], ['Belt spinner', SPIN]]),
  M(-17.1, 5.2, [['Parts pallet', 'Pallet_01']])
);
var pt = tail([0, 4.4, -20.9, -15.9], { a: ['Muffler rack', 'SM_Muffler_01', 1], cart: ['Parts cart', 'SM_BrakeRotor_01', 1.5], gold: ['Golden engine', 'SM_EngineBlock_V8_01', 1.2], fx: EXT, clerk: 'Parts clerk' });
// the parts clerk stands behind the counter
pt[2][0] = staff('Parts clerk', 1.2, -19.4, 's');
AREAS.parts = area(RP, compose([parts0, parts1, parts2, pt[0], pt[1], pt[2]]));

// Car care and accessories, two blocks of low gondolas between the parts displays and the front. The run of the department's own
// pieces takes the west half of its block and the stocked gondolas the east half, in rows that face the counter
var RC = [-9.4, -1.0, -15.5, -9.7];
var care0 = M(-15.3, RC[0] + 0.3, [
  ['Wax and polish wall', GWT],
  ['Wash soap wall', GW, { n: 2 }],
  ['Air freshener wall', GWP],
  ['Towel and wipes wall', GW],
  ['Glass cleaner wall', GWP],
  ['Tire shine wall', GW],
  ['Detailing wall', GWT]
]);
var care1 = M(-13.4, RC[0] + 0.3, [
  ['Pressure washers', 'SM_PressureWasher_01', { n: 2 }],
  ['Shop vacs', 'SM_ShopVac_Drum_01', { n: 2 }],
  ['Bucket stack', 'SM_Bucket_01', { gap: 0.2, n: 3 }],
  ['Wash bench', WB, { on: [g('SM_SprayCan_01', -0.3, 0, 3), g('SM_Bucket_01', 0.3, 0, 1.6)] }],
  ['Wax display', PROMO]
]);
var care2 = M(-11.6, RC[0] + 0.3, [
  ['Soap island', GI],
  ['Wax peg island', GIP],
  ['Microfiber spinner', SPIN],
  ['Sponge island', GIL],
  ['Air freshener spinner', SPIN],
  ['Cleaner pallet', 'Pallet_01', { on: [g('SM_Bucket_01', 0, 0, 2, 0.12)] }],
  ['Detail table', PROMO]
]);
var ct = tail([RC[0], -5.0, RC[2], RC[3]], { a: ['Wash buckets', 'SM_Bucket_01', 3], cart: ['Wash cart', 'SM_Bucket_01', 1.2], gold: ['Golden pressure washer', 'SM_PressureWasher_01', 1.3], fx: ['Wet mop bucket', 'MopBucket_01'], clerk: 'Car care clerk', ao: 0.9 });
AREAS.care = area(RC, compose([care0, care1, care2, ct[0], ct[1], ct[2]]));

var RA = [1.0, 9.4, -15.5, -9.7];
var acc0 = M(-15.3, RA[0] + 0.3, [
  ['Floor mat wall', GWT, { n: 2 }],
  ['Seat cover wall', GW],
  ['Phone mount wall', GWP],
  ['Sunshade wall', GW],
  ['Steering wheel cover wall', GWP],
  ['Cargo net wall', GW],
  ['License plate frame wall', GWP]
]);
var acc1 = M(-13.4, RA[0] + 0.3, [
  ['Cooler table', PROMO, { on: [g('SM_Cooler_01', -0.2, 0, 1.0, 0.55), g('SM_Cooler_01', 0.2, 0, 1.0, 0.55)] }],
  ['Cooler stack', 'SM_Cooler_01', { n: 3 }],
  ['Car cover pallet', 'Pallet_01'],
  ['Roof box stand', 'PalletDisplay_Half_01'],
  ['Accessory bench', WB]
]);
var acc2 = M(-11.6, RA[0] + 0.3, [
  ['Air freshener spinner', SPIN, { n: 2 }],
  ['Sunglasses spinner', SPIN],
  ['Accessory island', GI],
  ['Seat cover island', GIL],
  ['Impulse rack', 'SM_ImpulseRack_10', { n: 2 }],
  ['Wipes stand', 'SM_WipesStand_01'],
  ['Peg island', GIP]
]);
var at = tail([RA[0], 5.4, RA[2], RA[3]], { a: ['Floor mats', 'SM_FloorMat_01', 2], cart: ['Accessory cart', 'SM_Cooler_01', 0.8], gold: ['Golden cooler', 'SM_Cooler_01', 1.5], fx: EXT, clerk: 'Accessories clerk', ao: 0.9 });
AREAS.acc = area(RA, compose([acc0, acc1, acc2, at[0], at[1], at[2]]));

// Stock for the hall: low gondola rows in the free half of each block, backed on nothing and facing the counter, with overstock
// on top, plus a promotion row of pallets along the front. Each group goes into one of the area's ordinary upgrades
var CASES = 'PalletLoad_Cases_01';
function ov(model, k, along) {
  return ['pw/' + model, along || 0, 0, k, 0.7];
}
function stock(id, groups) {
  var ups = AREAS[id].ups;
  var ok = ups.filter(function (u) { return !u.piece.some(function (e) { return e.sign || e.staff || e.lights || e.helper; }); });
  groups.forEach(function (gr, i) {
    var u = ok[Math.floor(i * ok.length / groups.length)];
    gr.forEach(function (e) { u.piece.push(e); });
  });
}
function rows(x0) {
  var out = [];
  [-14.6, -12.8, -11.0].forEach(function (z, i) {
    var model = [GIL, GI, GIL][i];
    var run = strip('s', z, x0, [['Gondola row', model, { n: 7 }], ['Gondola end', 'Gondola_EndCap_Low_10_Stocked']], { s: 0 });
    out.push(run.reduce(function (a, u) { return a.concat(u.piece); }, []));
  });
  return out;
}
function promoRow(x0, list) {
  return list.map(function (k, i) {
    var x = x0 + 0.5 + i * 0.75;
    var z = -10.2;
    if (k === 'tires') return [pw('Pallet_01', x, z, 's', { spots: 0 }), pw('Tire_Stack_01', x - 0.18, z, 's', { spots: 0 }), pw('Tire_Stack_01', x + 0.18, z, 's', { spots: 0 })];
    if (k === 'drums') return [pw('Pallet_01', x, z, 's', { spots: 0 }), pw('SM_Drum_Oil_01', x - 0.16, z, 's', { spots: 0 }), pw('SM_Drum_Oil_01', x + 0.16, z, 's', { spots: 0 })];
    return [pw('Pallet_01', x, z, 's', { spots: 0 }), pw(CASES, x, z, 's', { spots: 0 })];
  });
}
stock('care', rows(-4.5).concat(promoRow(-4.9, ['cases', 'drums'])));
stock('acc', rows(5.9).concat(promoRow(5.5, ['cases', 'cases'])));
// on the walls the overstock stands on the end caps, and a promotion pallet sits at the front of each zone
function wallStock(id, r, face, items) {
  var x = face === 'b' ? r[1] + 0.2 : r[0] - 0.2;
  stock(id, items.map(function (m, k) { return [pw('Pallet_01', x, r[3] - 0.8 - k * 1.2, 's', { spots: 0 }), pw(m, x, r[3] - 0.8 - k * 1.2, 's', { spots: 0 })]; }));
}
wallStock('tires', RT, 'b', ['Tire_Stack_01', 'Tire_Stack_01', CASES]);
wallStock('gear', RG, 'b', [CASES, 'SM_Tote_Stack_01']);
wallStock('oil', RO, 'k', ['SM_Drum_Oil_01', CASES, 'SM_Drum_Oil_01']);
wallStock('batt', RB, 'k', [CASES, 'Battery_Car_01']);

// Service bays, in the wing west of the hall: four lifts in a row along the north, each behind a roll-up door, a back row of benches
// and machines, and the apron in front where the customers' cars drive in. The cars use the lanes in front of each lift, the row
// across the apron at z -6.4 and the entry on the west; no fixture stands in them. Customers walk in from the hall through its west
// door, along the apron and through the narrow service door in the front wall beside the third and fourth lifts
var YR = [-27.2, -15.2, -14.4, -3.2];
var BAY_Z = -9.4;
var LIFT_X = [-25.7, -22.7, -19.7, -16.7];
var LIFT_Z = -12.1;
var bay0 = [
  up(nm('Lift bay one'), pw('SM_CarLift_2Post_01', LIFT_X[0], LIFT_Z, 's', { spots: 1 })),
  up(nm('Lift bay two'), pw('SM_CarLift_2Post_01', LIFT_X[1], LIFT_Z, 's', { spots: 1 })),
  up(nm('Lift bay three'), pw('SM_CarLift_2Post_01', LIFT_X[2], LIFT_Z, 's', { spots: 1 })),
  up(nm('Lift bay four'), pw('SM_CarLift_2Post_01', LIFT_X[3], LIFT_Z, 's', { spots: 1 })),
  put('Alignment rack', 'SM_CarLift_Scissor_01', -23.3, -3.85, 'n', { spots: 1 }),
  put('Tire machine', 'SM_TireChanger_01', -24.2, -7.9, 's', { spots: 1 }),
  put('Wheel balancer', 'SM_WheelBalancer_01', -18.2, -7.9, 's', { spots: 1 })
];
var bay1 = [
  put('Service workbench', 'SM_Workbench_Steel_01', -25.9, -14.0, 's', { spots: 1, on: [['pw/SM_SocketSet_Case_01', 0, 0, 0, 0.45, 1.6]] }),
  put('Roller tool chest', 'ToolChest_Roller_01', -23.9, -14.05, 's', { spots: 1 }),
  put('Parts washer', 'SM_PartsWasher_01', -21.6, -13.95, 's', { spots: 1 }),
  put('Engine hoist', 'SM_EngineHoist_01', -18.9, -13.8, 's', { spots: 1 }),
  put('Oil drain', 'SM_OilDrain_Upright_01', -16.0, -14.0, 's', { spots: 1 })
];
var bay2 = [
  put('Service writer desk', 'ServiceDesk_20', -19.6, -3.9, 'n', { spots: 1 }),
  put('Air hose reels', 'SM_AirHoseReel_01', -26.9, -10.9, 'b', { spots: 0, n: 2 }),
  put('Creepers', 'SM_Creeper_01', -21.2, -8.9, 's', { spots: 0, n: 2 }),
  put('Tire rack for the bays', 'TireRack_Wall_01', -15.55, -7.7, 'k', { spots: 0 }),
  put('Brake lathe bench', 'SM_Workbench_Steel_01', -15.9, -8.9, 'k', { spots: 0 }),
  put('Battery charger cart', 'SM_ToolCart_01', -18.0, -3.85, 's', { spots: 0, on: [['pw/SM_BatteryCharger_01', 0, 0, 0, 0.47, 2]] }),
  put('Fluid caddy', 'SM_UsedOil_Caddy_01', -16.5, -3.85, 's', { spots: 0 })
];
var bay3 = [
  SIGN,
  put('Car ramps', 'SM_CarRamp_01', -24.85, -3.7, 's', { spots: 0, n: 2 }),
  lights([[-25.0, -8.4], [-18.5, -8.4]]),
  floorSet('Tool cart', [pw('SM_ToolCart_01', -21.2, -7.9, 's', { spots: 0 }), { m: 'pw/SM_TroubleLight_01', x: -21.2, z: -7.9, r: 0, k: 1.4, y: 0.47, flat: 1 }]),
  dais('Golden lift', 'SM_CarLift_Scissor_01', -20.35, -13.6, { k: 0.6 })
];
var bay4 = [
  put('Shop mat', 'SM_FloorMat_01', -21.2, -3.6, 's', { spots: 0, n: 2 }),
  put('Steel bin', 'SM_TrashCan_Steel_01', -15.7, -3.8, 's', { spots: 0 }),
  put('Fire extinguisher', 'SM_FireExtinguisher_01', -26.9, -13.9, 's', { spots: 0 }),
  put('Oil rag can', 'SM_OilyRagCan_01', -17.2, -3.8, 's', { spots: 0 })
];
var bay5 = [staff('Technician', -21.2, -10.5, 's'), HELP];
AREAS.bays = { cx: -21.2, cz: -8.8, vacant: YR, sign: [-21.2, -4.0, 1.9], floor: [], ups: compose([bay0, bay1, bay2, bay3, bay4, bay5]) };

var room = KIT.room;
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
  ['patch', 'poly'].forEach(function (k) { if (e[k]) e[k] = e[k].map(function (q) { return [q[0] + dx, q[1] + dz]; }); });
  if (e.staff) e.staff = [e.staff[0] + dx, e.staff[1] + dz].concat(e.staff.slice(2));
  if (e.lights) e.lights = e.lights.map(function (q) { return [q[0] + dx, q[1] + dz]; });
  if (e.rect) e.rect = [e.rect[0] + dx, e.rect[1] + dx, e.rect[2] + dz, e.rect[3] + dz];
  if (e.piece) e.piece.forEach(function (q) { shift(q, dx, dz); });
  if (e.ups) e.ups.forEach(function (q) { shift(q, dx, dz); });
}

// The waiting room and the break room are the end rooms of the stock hall
var WING = {
  rest: {
    rect: [11.6, 17.8, -31.0, -26.0],
    visit: [],
    ups: [
      pack(nm('Waiting room benches'), pw('DiningBench_01', 12.8, -30.6, 's', { spots: 0, n: 2 }), pw('DiningBench_01', 15.4, -30.6, 's', { spots: 0, n: 2 })),
      pack(nm('A coffee station'), pw('CoffeeStation_15', 17.0, -30.4, 's', { spots: 0 })),
      pack(nm('A television'), { m: 'furn/televisionModern', x: 14.7, z: -30.9, r: 0, k: 1.4, y: 0.6, flat: 1 }),
      pack(nm('Vending machines'), pw('VendingMachine_Drink_01', 12.2, -26.5, 'n', { spots: 0 }), pw('VendingMachine_Snack_01', 12.9, -26.5, 'n', { spots: 0 })),
      pack(nm('A newspaper rack'), pw('NewspaperRack_01', 17.3, -26.5, 'n', { spots: 0 })),
      pack(nm('A table with chairs'), pw('Table_Cafe_Round_01', 14.7, -28.0, 's', { spots: 0 }), pw('Chair_Metal_Cafe_01', 14.7, -28.5, 's', { spots: 0 }), pw('Chair_Metal_Cafe_01', 14.7, -27.5, 'n', { spots: 0 })),
      pack(nm('A parts catalog stand'), pw('SM_ToolCart_01', 16.4, -27.6, 'n', { spots: 0, on: [['pw/SM_File_01', 0, 0, 0, 0.47, 3]] })),
      pack(nm('Plants and a rug'), pw('Planter_Tall_01', 17.4, -29.2, 's', { spots: 0 }), pw('Planter_Tall_01', 12.0, -28.0, 's', { spots: 0 }), rug(13.0, 16.4, -29.5, -26.8, 0x8f3b3b))
    ]
  },
  lounge: KIT.copy(WING_HW.lounge)
};
shift(WING.rest, -3.0, 4.25);
shift(WING.lounge, 2.95, 4.25);

var DOORS = [-5, 5];
var DOCKS = [-4, 4];
var FRONT_Z = -4;
var DECOR = { front: [], stock: [], out: [], side: [], wing: [room(8.6, 14.8, -26.75, -21.75, 0x4d525c), room(-14.85, -8.65, -27.05, -21.05, 0x8a6a44)] };
DECOR.front = [
  { patch: rbox(-1.6, 1.6, FRONT_Z - 1.2, FRONT_Z - 0.2, 0.25), finish: 0x5a5f69 },
  pw('Planter_Tall_01', -3.6, FRONT_Z - 0.7, 's', { spots: 0 }), pw('Planter_Tall_01', 3.6, FRONT_Z - 0.7, 's', { spots: 0 }),
  { m: 'furn/bench', x: -4.8, z: FRONT_Z - 0.5, r: Math.PI, k: 1.5 }, { m: 'furn/bench', x: 4.8, z: FRONT_Z - 0.5, r: Math.PI, k: 1.5 },
  pw('VendingMachine_Drink_01', 6.2, FRONT_Z - 0.6, 'n', { spots: 0 }), pw('VendingMachine_Drink_01', -6.2, FRONT_Z - 0.6, 'n', { spots: 0 }),
  room(-14.4, 14.4, -8.95, -8.85, 0xc8372d),
  pw('Pallet_01', -13.4, -8.4, 's', { spots: 0 }), pw('Tire_Stack_01', -13.6, -8.4, 's', { spots: 0 }), pw('Tire_Stack_01', -12.9, -8.4, 's', { spots: 0 }),
  pw('Pallet_01', 13.0, -8.4, 's', { spots: 0 }), pw('SM_Drum_Oil_01', 12.7, -8.4, 's', { spots: 0, n: 2 }), pw('SM_HandTruck_01', 14.1, -7.6, 's', { spots: 0 })
];
var stockRacks = [];
[-26.4].forEach(function (rz, i) {
  for (var sx = -6.6; sx < 7; sx += 1.85) if ([-4, 0, 4].every(function (a) { return Math.abs(sx - a) > (a ? 2.4 : 1.3); })) stockRacks.push({ m: 'pw/SM_Shelving_HD_Loaded_01', x: sx, z: rz, r: i ? Math.PI : 0, k: 2 });
});
stockRacks.push({ m: 'pw/SM_Shelving_HD_Loaded_01', x: 6.6, z: -26.4, r: 0, k: 2 });
DECOR.stock = stockRacks.concat([
  { m: 'car/tractor-shovel', x: 0.0, z: -22.5, r: 0, k: 1 },
  pw('Pallet_01', -1.7, -23.6, 's', { spots: 0 }), pw('Tire_Stack_01', -1.9, -23.6, 's', { spots: 0, n: 2 }),
  pw('Pallet_01', 1.7, -23.6, 's', { spots: 0 }), pw('SM_Drum_Oil_01', 1.5, -23.6, 's', { spots: 0, n: 2 })
]);
// outside: the small fenced pad east of the hall (waste oil tank, drums, used batteries in a cage), the fenced tire yard north of the
// wing, and the dumpsters and a box truck in the court
var yardOut = [];
for (var tx = -28.8; tx < -23.4; tx += 0.9) for (var tz = -23.8; tz < -18.8; tz += 1.1) yardOut.push(pw('Tire_Stack_01', tx, tz, 's', { spots: 0 }));
var padOut = [
  pw('Pallet_01', 19.0, -15.4, 's', { spots: 0 }), pw('SM_Drum_Oil_01', 18.7, -15.4, 's', { spots: 0, n: 2 }), pw('SM_Drum_Oil_01', 19.3, -15.4, 's', { spots: 0 }),
  pw('Pallet_01', 20.6, -15.4, 's', { spots: 0 }), pw('SM_Drum_Oil_01', 20.3, -15.4, 's', { spots: 0, n: 2 }), pw('SM_Drum_Oil_01', 20.9, -15.4, 's', { spots: 0 }),
  pw('SM_UsedOil_Caddy_01', 19.0, -11.6, 's', { spots: 0 }), pw('SM_GreaseBin_Outdoor_01', 20.9, -11.4, 's', { spots: 0 }),
  pw('Pallet_01', 22.6, -12.2, 's', { spots: 0 }), pw('Battery_Car_01', 22.6, -12.2, 's', { spots: 0, n: 6 }),
  pw('Pallet_01', 22.6, -13.6, 's', { spots: 0 }), pw('Battery_Car_01', 22.6, -13.6, 's', { spots: 0, n: 6 }),
  { box: [21.7, 23.5, -14.4, -14.3, 0, 1.3], c: 0x6b7480 }, { box: [21.7, 23.5, -11.5, -11.4, 0, 1.3], c: 0x6b7480 },
  { box: [21.7, 21.8, -14.4, -11.4, 0, 1.3], c: 0x6b7480 }, { box: [23.4, 23.5, -14.4, -11.4, 0, 1.3], c: 0x6b7480 }
];
DECOR.out = yardOut.concat(padOut, [
  { m: 'car/delivery', x: 26.0, z: -30.5, r: 3.14, k: 1 },
  pw('SM_Dumpster_01', -12.0, -29.6, 'b', { spots: 0 }), pw('SM_Dumpster_01', 12.0, -29.6, 'b', { spots: 0 }),
  pw('Pallet_01', 14.4, -30.6, 's', { spots: 0 }), pw('PalletLoad_Cases_01', 14.4, -30.6, 's', { spots: 0 }),
  pw('Pallet_01', -14.0, -30.6, 's', { spots: 0 }), pw('Tire_Stack_01', -14.2, -30.6, 's', { spots: 0, n: 2 })
]);
var FRONT = [
  [2, 'pw/SM_ToolCart_01', 9.6, FRONT_Z - 0.7, 0], [2, 'pw/SM_ToolCart_01', 11.4, FRONT_Z - 0.7, 0],
  [4, 'pw/SM_HandTruck_01', 13.6, FRONT_Z - 0.5, Math.PI], [4, 'pw/SM_HandTruck_01', 14.2, FRONT_Z - 0.5, Math.PI],
  [8, 'pw/TrashRecycle_Station_01', -11.9, FRONT_Z - 0.55, Math.PI], [8, 'pw/SM_Tote_Stack_01', -11.2, FRONT_Z - 0.55, Math.PI], [8, 'pw/SM_Cooler_01', -10.5, FRONT_Z - 0.55, Math.PI], [8, 'pw/NewspaperRack_01', -9.8, FRONT_Z - 0.55, Math.PI],
  [10, 'pw/DiningBench_01', -8.4, FRONT_Z - 0.55, Math.PI], [10, 'pw/SM_Tire_01', 8.0, FRONT_Z - 0.55, 0], [10, 'pw/Planter_Tall_01', 12.8, FRONT_Z - 0.55, 0]
];

// the customer restrooms: a block outside the east wall near the front
var WC = KIT.wc(15.2, 1, -7.8, -4.4, -6.1);
DECOR.wing = DECOR.wing.concat(WC.decor);

var SHELL_AUTO = KIT.copy(SHELL_HW);
Object.assign(SHELL_AUTO, {
  kind: 'autoblock', lot: [-2.2, 7.4], front: FRONT_Z, back: -21, edge: 15, wing: 15.4, sb: -27, lane: -22.2,
  nav: {
    grid: [-31, -21, 200, 72],
    // the hall's walls, the entrance tower, the wing's walls and fence (its gate on the lot, the service door in the front wall) and
    // the hall's west door onto the apron
    walls: [[-15.6, -14.4, -21.5, -3.5], [14.4, 15.6, -21.5, -3.5], [-13.9, -12.5, -4.9, -3.8], [-27.4, -15.0, -14.6, -14.2], [-27.4, -27.0, -14.6, -3.0],
      [-27.4, -15.0, -9.8, -9.2], [-27.4, -15.0, -3.4, -3.0], [-24.3, -24.1, -14.4, -11.0], [-21.3, -21.1, -14.4, -11.0], [-18.3, -18.1, -14.4, -11.0]],
    back: [-15.6, 15.6, 99], front: [-15.4, 15.4, 15.4],
    gaps: [[14.2, 15.8, -6.7, -5.5], [-15.8, -14.2, -6.7, -5.3], [-18.7, -17.7, -9.9, -9.1], [-22.0, -20.4, -3.5, -2.9]]
  },
  wingDoor: { out: [14.2, -8], in: [15.6, -8], bar: false, wc: WC.door },
  spots: { lot: [0, 3.5], taxi: [0, 10], dock: [0, -28.5] },
  tags: { hall: [0, 1.3, -5.2], lot: [-4, 0.8, 3.5], taxi: [0, 1.2, 10.2], dock: [0, 1.0, -27.8] },
  garden: { rect: YR, gate: -21.2, till: [-20.0, -2.45], lane: -29.6, carGap: [-27.0, -25.4] },
  warehouse: { auto: true, court: [-15.3, 30.8, -40], canopy: [17.8, 23.8, -17, -10], tireYard: [-29.4, -23.0, -24.6, -18.4], pylon: [-14, 3.7], eastDoor: [-6.1, 1.0], westDoor: [-6.0, 1.2], bays: KIT.copy(SHELL_HW.warehouse.bays).slice(0, 3) },
  nature: {
    zones: SHELL_HW.nature.zones.concat([
      { r: [-31, -16.5, -26.8, -14.8], tr: ['oak', 'col', 'pine'], t: 9, b: 16, g: 10, f: 8, k: 1.1 },
      { r: [16, 26.5, -26.8, -3.2], tr: ['oak', 'col'], t: 12, b: 24, g: 14, f: 10, k: 1.1 },
      { r: [-31, -15.5, -39.5, -28], tr: ['pine', 'oak'], t: 10, b: 10, g: 4, f: 0, k: 1.1 },
      { r: [-26, 26, 7.7, 9.4], tr: ['col'], t: 5, b: 26, g: 16, f: 12, k: 1 }
    ]),
    clear: [[-29.7, -22.7, -24.9, -18.1], [17.3, 24.3, -17.4, -9.6], [14.8, 19.8, -8.4, -4.0], [-28.6, -15.8, -14.8, -3.0], [-1.8, 1.8, 7.2, 10.4], [4.8, 8.4, 7.2, 10.4]]
  },
  decor: { out: DECOR.out, stock: DECOR.stock },
  bay: { door: BAY_Z, lift: LIFT_Z, x: LIFT_X, entry: -26.2 }
});

function cards() {
  var out = { lot: [-15, 15, -2.2, 9.6], dock: [-11, 11, -30.5, -25.5] };
  var zw = { tires: 2.2, gear: 2.2, oil: 2.2, batt: 2.2, care: 7.2, acc: 7.2 };
  Object.keys(zw).forEach(function (id) {
    var r = AREAS[id].vacant;
    var cx = (r[0] + r[1]) / 2;
    var cz = (r[2] + r[3]) / 2;
    out[id] = [cx - zw[id] / 2, cx + zw[id] / 2, cz - 1.5, cz + 1.5];
  });
  out.parts = [-10.3, 10.3, -21.3, -15.4];
  out.bays = [-26.3, -16.1, -14.4, -6.0];
  return out;
}

export var AUTO = Object.assign({}, HARDWARE, {
  type: 'auto',
  shell: SHELL_AUTO,
  home: { x: -6, z: -11, w: 42 },
  hall: [-15, 15, -21, -4], stock: [-15, 15, -27, -21], doors: DOORS, docks: DOCKS,
  idle: [-7.4, -6.2, -2.4, -1.2, 1.2, 9.0, 6.2, 7.4].map(function (x) { return [x, -22.6]; }),
  areas: AREAS,
  cards: cards(),
  order: Object.keys(AREAS),
  wing: WING,
  wc: WC,
  decor: DECOR,
  front: FRONT,
  yard: true,
  svc: true,
  floor: [
    { r: [-15, 15, -21, -4], finish: FLOOR },
    { r: [-15, 15, -27, -21], finish: 0x7f838c }
  ],
  tint: { wall: 0xe3e6ea },
  entrances: [{ x: 0, w: 4, name: 'sign.a_auto', basket: [-1.15, FRONT_Z - 0.7], greeter: [-1.75, FRONT_Z - 0.75, Math.PI / 2] }],
  wingBoard: 'board.a_workshop',
  bankFloor: 0x5a5f69,
  carry: { bag: ['pw/SM_ToolBag_01*1.4', 0.03], basket: ['pw/SM_Tote_Lidded_01*0.8', 0.07], plant: ['pw/Battery_Car_01*3', 0.12] },
  models: ['pw/PalletJack_01', 'pw/SM_GarageCab_Base_Door_10', 'pw/SM_GarageCab_Top_20', 'pw/SM_GarageCab_Top_10', 'pw/Register_Classic_01', 'pw/SM_ToolBag_01', 'pw/SM_Tote_Lidded_01', 'pw/Planter_Tall_01',
    'car/sedan', 'car/suv', 'car/hatchback-sports', 'car/van', 'car/delivery', 'roads/construction-cone', 'flora/mk-pine-1-lo*0.4', 'flora/mk-pine-2-lo*0.4', 'flora/mk-pine-3-lo*0.4',
    'flora/sn-stylised-tree-8*0.42', 'pw/CartCorral_Outdoor_30*1.5', 'pw/ShoppingCart_Nested_3_01*1.5', 'furn/televisionModern', 'pw/SM_RollUpDoor_Closed_01']
});
