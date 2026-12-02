// The Main Street Parts Depot and Service Center as data, laid out like hardware.js: the warehouse shell, with the sales hall
// as seven bays side by side, a service yard of four lift bays outside the west wall, and the tire and parts stock behind.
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
  PalletJack_01: [0.54, 1.57, 1.2],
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
  Table_Promo_Tiered_01: [1.2, 0.8, 0.95],
  Table_Promo_Tiered_01_Stocked: [1.2, 0.8, 1.1],
  TireRack_Wall_01: [1.22, 0.652, 0.7],
  Tire_Stack_01: [0.685, 0.695, 0.88],
  ToolChest_Roller_01: [0.692, 0.472, 0.862],
  TrashRecycle_Station_01: [1, 0.583, 1.1],
  VendingMachine_Drink_01: [0.95, 0.863, 1.83],
  VendingMachine_Snack_01: [0.9, 0.878, 1.83],
  Workbench_Steel_01: [1.51, 0.613, 0.9]
});
/*END*/

var AREAS = {};

// the bays of the hall: the same grid as the warehouse, seven bays 4.4 wide from the racking at the back to the front aisle
var BX = [-17.8, -12.6, -7.4, -2.2, 3.0, 8.2, 13.4];
var BZ0 = -23.2;
var BZF = -11.2;
var R0 = BZ0 + 0.06;
var R1 = BZ0 + 2.9;
var R2 = BZ0 + 5.6;
var R3 = BZ0 + 8.3;
var FLOOR = 0x9ea4ae;

function area(x0, z0, z1, ups) {
  return { cx: x0 + 2.2, cz: (z0 + z1) / 2, vacant: [x0, x0 + 4.4, z0, z1], sign: [x0 + 2.2, z1 - 0.7, 1.9], floor: [], ups: ups };
}
function mat(x0, z1) {
  return put('Shop mat', 'SM_FloorMat_01', x0 + 2.2, z1 - 0.25, 's', { spots: 0 });
}
function bin(x0, z1, dx) {
  return put('Steel bin', 'SM_TrashCan_Steel_01', x0 + dx, z1 - 0.3, 's', { spots: 0 });
}
function g(model, along, out, k, y) {
  return ['pw/' + model, along, out, k, y];
}

// what a bay ends with: the groups in the order they are bought (see compose): the main fixtures, a second set, a third, then the
// sign, lights and floor pieces with the golden show piece, the small things at the front and the staff
var GWT = 'SM_Gondola_Wall_Tall_10_Stocked';
var GW = 'SM_Gondola_Wall_10_Stocked';
var GWP = 'SM_Gondola_Wall_Peg_10_Stocked';
var GI = 'Gondola_Island_10_Stocked';
var GIL = 'Gondola_Island_Low_10_Stocked';
var GIP = 'Gondola_Island_Peg_10_Stocked';
var SPIN = 'SpinnerRack_01_Stocked';
var PROMO = 'Table_Promo_Tiered_01_Stocked';
var WB = 'SM_Workbench_Steel_01';
var CASES = 'PalletLoad_Cases_01';

// pieces on the stocked wall gondolas stand on top of them
function top(model, k, along) {
  return g(model, along || 0, 0, k || 2.4);
}

// Oil and fluids: oil walls across the back, drums and the drain station in a row, jug islands and tables in front
var O0 = BX[0];
var oil0 = strip('s', R0, O0 + 0.04, [
  ['Motor oil wall', GWT, { n: 2 }],
  ['Synthetic oil wall', GWT],
  ['Oil filter wall', GWP],
  ['Additive wall', GWP],
  ['Coolant wall', GW],
  ['Washer fluid wall', GW],
  ['Grease and lube wall', GWP]
]);
var oil1 = strip('s', R1, O0 + 0.1, [
  ['Oil drums', 'SM_Drum_Oil_01', { n: 3 }],
  ['Oil drain station', 'SM_OilDrain_Upright_01', {}],
  ['Used oil caddy', 'SM_UsedOil_Caddy_01', {}],
  ['Oil bench', WB, { on: [g('OilJug_01', 0, 0, 3), g('SM_Funnel_01', 0, 0, 3), g('SM_OilCan_Squirt_01', 0, 0, 3)] }],
  ['Jug island', GIL, { n: 2 }]
]);
var oil2 = strip('s', R2, O0 + 0.1, [
  ['Gas can table', PROMO],
  ['Fluids island', GI],
  ['Peg island', GIP, {}],
  ['Wiper rack', SPIN, { n: 2 }],
  ['Cleaner stand', SPIN, {}],
  ['Funnel table', WB, { on: [g('SM_Funnel_01', 0, 0, 3.5), g('OilBottle_01', 0, 0, 3.5), g('SM_GasCan_Plastic_01', 0, 0, 2.5)] }],
  ['Oil case stack', 'SM_Crate_Plastic_01', { n: 3 }]
]);
AREAS.oil = area(O0, BZ0, BZF, compose([
  oil0,
  oil1,
  oil2,
  [SIGN, put('Oil drain pan', 'SM_OilDrainPan_01', O0 + 3.6, R3 + 0.2, 's', { spots: 0, n: 2 }), lights([[O0 + 1.1, BZ0 + 3.6], [O0 + 3.3, BZ0 + 9.0]]),
    floorSet('Oil cart', [pw('SM_ToolCart_01', O0 + 0.6, R3 + 0.5, 's', { spots: 0 }), { m: 'pw/OilJug_01', x: O0 + 0.6, z: R3 + 0.5, r: 0, k: 2, y: 0.47, flat: 1 }]),
    dais('Golden oil drum', 'SM_Drum_Oil_01', O0 + 2.3, R3 + 0.9, { k: 1.3 })],
  [mat(O0, BZF), put('Spill kit', 'SM_OilyRagCan_01', O0 + 1.6, BZF - 0.4, 's', { spots: 0 }), bin(O0, BZF, 4.0), put('Fire extinguisher', 'SM_FireExtinguisher_01', O0 + 0.5, BZF - 0.3, 's', { spots: 0 })],
  [staff('Oil clerk', O0 + 3.4, BZF - 1.3, 'b'), HELP]
]));

// Batteries and electrical: battery walls and bins across the back, a counter and chargers, islands of bulbs and wipers
var B0 = BX[1];
var batt0 = strip('s', R0, B0 + 0.04, [
  ['Battery wall', GWT],
  ['Battery rack', GW, { on: [top('Battery_Car_01', 3), top('Battery_Car_01', 3, 0.2)] }],
  ['Charger wall', GWP, { on: [top('SM_BatteryCharger_01', 2.2)] }],
  ['Cable wall', GWP, { on: [top('SM_JumperCables_01', 3)] }],
  ['Fuse and bulb bins', 'SM_BinRack_Wall_01', { n: 2, y: 0.55 }],
  ['Wiper blade wall', GW],
  ['Light bar wall', GWP]
]);
var batt1 = strip('s', R1, B0 + 0.1, [
  ['Battery counter', 'SM_GarageCab_Base_Door_10', { n: 2, on: [g('Battery_Car_01', -0.25, 0, 4), g('Battery_Car_01', 0.25, 0, 4)] }],
  ['Battery test bench', WB, { on: [g('SM_BatteryCharger_01', 0, 0, 3)] }],
  ['Charging cart', 'SM_ToolCart_01', { on: [g('SM_BatteryCharger_01', 0, 0, 2.2)] }],
  ['Battery pallet', 'Pallet_01', {}],
  ['Starter and alternator cabinets', 'GarageCab_Tall_05', { n: 3 }]
]);
var batt2 = strip('s', R2, B0 + 0.1, [
  ['Battery island', GI, { n: 2 }],
  ['Jump starter island', GIP, {}],
  ['Charger table', PROMO, {}],
  ['Fuse spinner', SPIN, {}],
  ['Dash cam spinner', SPIN, {}],
  ['Bulb island', GIL, {}],
  ['Electrical case stack', 'SM_StackDisplay_SodaCases_01', {}]
]);
AREAS.batt = area(B0, BZ0, BZF, compose([
  batt0,
  batt1,
  batt2,
  [SIGN, put('Battery crates', 'SM_Crate_Plastic_01', B0 + 3.7, R3 + 0.3, 's', { spots: 0, n: 3 }), lights([[B0 + 1.1, BZ0 + 3.6], [B0 + 3.3, BZ0 + 9.0]]),
    floorSet('Charger trolley', [pw('SM_ToolCart_01', B0 + 0.6, R3 + 0.5, 's', { spots: 0 }), { m: 'pw/SM_BatteryCharger_01', x: B0 + 0.6, z: R3 + 0.5, r: 0, k: 1.6, y: 0.47, flat: 1 }]),
    dais('Golden battery', 'Battery_Car_01', B0 + 2.3, R3 + 0.9, { k: 5 })],
  [mat(B0, BZF), put('Rolling stool', 'ShopStool_Rolling_01', B0 + 1.6, BZF - 0.4, 's', { spots: 0 }), bin(B0, BZF, 4.0), put('Fire extinguisher', 'SM_FireExtinguisher_01', B0 + 0.5, BZF - 0.3, 's', { spots: 0 })],
  [staff('Battery clerk', B0 + 3.4, BZF - 1.3, 'b'), HELP]
]));

// Tires and wheels: racks three high on the back wall, the changer and balancer, stacks and wheel pallets, show tables
var T0 = BX[2];
function rackCol(name, x, tiers) {
  var list = [];
  for (var i = 0; i < tiers; i++) list.push(pw('TireRack_Wall_01', x, R0 + 0.33, 's', { spots: i ? 0 : 1, y: i * 0.37 }));
  return up.apply(null, [nm(name)].concat(list));
}
var tire0 = [];
['One tire rack', 'Two tire racks', 'Three tire racks', 'Four tire racks', 'Five tire racks', 'Six tire racks', 'Seven tire racks'].forEach(function (n, i) {
  tire0.push(rackCol(n, T0 + 0.35 + i * 0.62, 3));
});
var tire1 = strip('s', R1, T0 + 0.1, [
  ['Tire changer', 'SM_TireChanger_01'],
  ['Wheel balancer', 'SM_WheelBalancer_01', {}],
  ['Tire stacks', 'Tire_Stack_01', { n: 3 }],
  ['Wheel pallet', 'Pallet_01', { on: [g('SM_Wheel_Steel_01', -0.2, 0, 1.0, 0.3), g('SM_Wheel_Steel_01', 0.2, 0, 1.0, 0.3)] }],
  ['Jacks and stands', 'SM_FloorJack_01', { n: 2 }]
]);
var tire2 = strip('s', R2, T0 + 0.1, [
  ['Rim table', PROMO, { on: [g('SM_Wheel_Steel_01', -0.2, 0, 0.8, 0.5), g('SM_Wheel_Steel_01', 0.2, 0, 0.8, 0.5)] }],
  ['Tire island', GI, {}],
  ['Lug nut spinner', SPIN, {}],
  ['Valve stem peg island', GIP, {}],
  ['Spare tire stack', 'Tire_Stack_01', { n: 2 }],
  ['Wheel bench', WB, { on: [g('SM_Wheel_Steel_01', 0, 0, 0.55, 0.45)] }],
  ['Tire pressure gauges', SPIN, {}]
]);
AREAS.tires = area(T0, BZ0, BZF, compose([
  tire0,
  tire1,
  tire2,
  [SIGN, put('Tire ramp', 'SM_CarRamp_01', T0 + 3.7, R3 + 0.3, 's', { spots: 0, n: 2 }), lights([[T0 + 1.1, BZ0 + 3.6], [T0 + 3.3, BZ0 + 9.0]]),
    floorSet('Tire trolley', [pw('SM_ToolCart_01', T0 + 0.6, R3 + 0.5, 's', { spots: 0 }), { m: 'pw/SM_Tire_01', x: T0 + 0.6, z: R3 + 0.5, r: 0, k: 0.8, y: 0.47, flat: 1 }]),
    dais('Golden wheel', 'SM_Wheel_Steel_01', T0 + 2.3, R3 + 0.9, { k: 1.4 })],
  [mat(T0, BZF), put('Rolling stool', 'ShopStool_Rolling_01', T0 + 1.6, BZF - 0.4, 's', { spots: 0 }), bin(T0, BZF, 4.0), put('Fire extinguisher', 'SM_FireExtinguisher_01', T0 + 0.5, BZF - 0.3, 's', { spots: 0 })],
  [staff('Tire clerk', T0 + 3.4, BZF - 1.3, 'b'), HELP]
]));

// The parts counter: the cabinet wall and bin racks at the back, a long counter facing the door, and the displays of the parts
var P0 = BX[3];
var parts0 = strip('s', R0, P0 + 0.04, [
  ['Parts cabinets', 'GarageCab_Tall_05', { n: 2 }],
  ['Bin rack wall', 'SM_BinRack_Wall_01', { n: 2, y: 0.55 }],
  ['Brake rotor wall', GW, { on: [top('SM_BrakeRotor_01', 3.4), top('SM_BrakeRotor_01', 3.4, 0.3)] }],
  ['Muffler wall', GW, { on: [top('SM_Muffler_01', 1.1)] }],
  ['Strut wall', GWP, { on: [top('SM_Strut_Spring_01', 3), top('SM_Strut_Spring_01', 3, 0.2)] }],
  ['Belt and hose wall', GWP],
  ['Second parts cabinets', 'GarageCab_Tall_05', { n: 2 }]
]);
var parts1 = strip('s', R1 + 0.9, P0 + 0.1, [
  ['Parts counter', 'ServiceDesk_20', { n: 2, s: 2, on: [g('Register_Classic_01', 0.5, 0, 1.4), g('SM_POS_Terminal_01', -0.5, 0, 1.4)] }],
  ['Display case', 'GlassCase_Locked_10'],
  ['Parts washer', 'SM_PartsWasher_01', {}],
  ['Engine on a stand', 'SM_Engine_OnStand_01', {}],
  ['Catalog cart', 'SM_ToolCart_01', { on: [g('SM_File_01', 0, 0, 3)] }]
]);
var parts2 = strip('s', R3 - 0.3, P0 + 0.1, [
  ['Spark plug spinner', SPIN],
  ['Brake rotor table', PROMO, { on: [g('SM_BrakeRotor_01', -0.2, 0, 2, 0.55), g('SM_BrakeRotor_01', 0.2, 0, 2, 0.55)] }],
  ['Muffler stand', 'Gondola_EndCap_Low_10_Stocked', {}],
  ['Strut table', PROMO, { on: [g('SM_Strut_Spring_01', 0, 0, 2, 0.55)] }],
  ['Filter island', GIL, {}],
  ['Belt spinner', SPIN, {}],
  ['Parts pallet', 'Pallet_01', {}]
]);
AREAS.parts = area(P0, BZ0, BZF, compose([
  parts0,
  parts1,
  parts2,
  [SIGN, put('Muffler rack', 'SM_Muffler_01', P0 + 3.7, R3 + 0.3, 's', { spots: 0 }), lights([[P0 + 1.1, BZ0 + 3.6], [P0 + 3.3, BZ0 + 9.0]]),
    floorSet('Parts cart', [pw('SM_ToolCart_01', P0 + 0.6, R3 + 0.5, 's', { spots: 0 }), { m: 'pw/SM_BrakeRotor_01', x: P0 + 0.6, z: R3 + 0.5, r: 0, k: 1.5, y: 0.47, flat: 1 }]),
    dais('Golden engine', 'SM_EngineBlock_V8_01', P0 + 2.3, R3 + 0.9, { k: 1.2 })],
  [mat(P0, BZF), put('Rolling stool', 'ShopStool_Rolling_01', P0 + 1.6, BZF - 0.4, 's', { spots: 0 }), bin(P0, BZF, 4.0), put('Fire extinguisher', 'SM_FireExtinguisher_01', P0 + 0.5, BZF - 0.3, 's', { spots: 0 })],
  [staff('Parts clerk', P0 + 3.4, R1 + 0.3, 'n'), HELP]
]));

// Car care: wash and wax walls, the pressure washers and vacuums, buckets and sprays on islands
var C0 = BX[4];
var care0 = strip('s', R0, C0 + 0.04, [
  ['Wax and polish wall', GWT],
  ['Wash soap wall', GW, { n: 2 }],
  ['Air freshener wall', GWP],
  ['Towel and wipes wall', GW],
  ['Glass cleaner wall', GWP],
  ['Tire shine wall', GW],
  ['Detailing wall', GWT]
]);
var care1 = strip('s', R1, C0 + 0.1, [
  ['Pressure washers', 'SM_PressureWasher_01', { n: 2 }],
  ['Shop vacs', 'SM_ShopVac_Drum_01', { n: 2 }],
  ['Bucket stack', 'SM_Bucket_01', { n: 3 }],
  ['Wash bench', WB, { on: [g('SM_SprayCan_01', -0.3, 0, 3), g('SM_Bucket_01', 0.3, 0, 1.6)] }],
  ['Wax display', PROMO, {}]
]);
var care2 = strip('s', R2, C0 + 0.1, [
  ['Soap island', GI],
  ['Wax peg island', GIP, {}],
  ['Microfiber spinner', SPIN, {}],
  ['Sponge island', GIL, {}],
  ['Air freshener spinner', SPIN, {}],
  ['Cleaner pallet', 'Pallet_01', { on: [g('SM_Bucket_01', 0, 0, 2, 0.12)] }],
  ['Detail table', PROMO, {}]
]);
AREAS.care = area(C0, BZ0, BZF, compose([
  care0,
  care1,
  care2,
  [SIGN, put('Wash buckets', 'SM_Bucket_01', C0 + 3.7, R3 + 0.3, 's', { spots: 0, n: 3 }), lights([[C0 + 1.1, BZ0 + 3.6], [C0 + 3.3, BZ0 + 9.0]]),
    floorSet('Wash cart', [pw('SM_ToolCart_01', C0 + 0.6, R3 + 0.5, 's', { spots: 0 }), { m: 'pw/SM_Bucket_01', x: C0 + 0.6, z: R3 + 0.5, r: 0, k: 1.2, y: 0.47, flat: 1 }]),
    dais('Golden pressure washer', 'SM_PressureWasher_01', C0 + 2.3, R3 + 0.9, { k: 1.3 })],
  [mat(C0, BZF), put('Rolling stool', 'ShopStool_Rolling_01', C0 + 1.6, BZF - 0.4, 's', { spots: 0 }), bin(C0, BZF, 4.0), put('Wet mop bucket', 'MopBucket_01', C0 + 0.5, BZF - 0.3, 's', { spots: 0 })],
  [staff('Car care clerk', C0 + 3.4, BZF - 1.3, 'b'), HELP]
]));

// Accessories: floor mats, covers and seat covers on the walls, coolers and spinner racks, a pallet of covers
var A0 = BX[5];
var acc0 = strip('s', R0, A0 + 0.04, [
  ['Floor mat wall', GWT, { n: 2 }],
  ['Seat cover wall', GW],
  ['Phone mount wall', GWP],
  ['Sunshade wall', GW],
  ['Steering wheel cover wall', GWP],
  ['Cargo net wall', GW],
  ['License plate frame wall', GWP]
]);
var acc1 = strip('s', R1, A0 + 0.1, [
  ['Cooler table', PROMO, { on: [g('SM_Cooler_01', -0.2, 0, 1.0, 0.55), g('SM_Cooler_01', 0.2, 0, 1.0, 0.55)] }],
  ['Cooler stack', 'SM_Cooler_01', { n: 3 }],
  ['Car cover pallet', 'Pallet_01', {}],
  ['Roof box stand', 'PalletDisplay_Half_01', {}],
  ['Accessory bench', WB, {}]
]);
var acc2 = strip('s', R2, A0 + 0.1, [
  ['Air freshener spinner', SPIN, { n: 2 }],
  ['Sunglasses spinner', SPIN, {}],
  ['Accessory island', GI, {}],
  ['Seat cover island', GIL, {}],
  ['Impulse rack', 'SM_ImpulseRack_10', { n: 2 }],
  ['Wipes stand', 'SM_WipesStand_01', {}],
  ['Peg island', GIP, {}]
]);
AREAS.acc = area(A0, BZ0, BZF, compose([
  acc0,
  acc1,
  acc2,
  [SIGN, put('Floor mats', 'SM_FloorMat_01', A0 + 3.7, R3 + 0.3, 's', { spots: 0, n: 2 }), lights([[A0 + 1.1, BZ0 + 3.6], [A0 + 3.3, BZ0 + 9.0]]),
    floorSet('Accessory cart', [pw('SM_ToolCart_01', A0 + 0.6, R3 + 0.5, 's', { spots: 0 }), { m: 'pw/SM_Cooler_01', x: A0 + 0.6, z: R3 + 0.5, r: 0, k: 0.8, y: 0.47, flat: 1 }]),
    dais('Golden cooler', 'SM_Cooler_01', A0 + 2.3, R3 + 0.9, { k: 1.5 })],
  [mat(A0, BZF), put('Rolling stool', 'ShopStool_Rolling_01', A0 + 1.6, BZF - 0.4, 's', { spots: 0 }), bin(A0, BZF, 4.0), put('Fire extinguisher', 'SM_FireExtinguisher_01', A0 + 0.5, BZF - 0.3, 's', { spots: 0 })],
  [staff('Accessories clerk', A0 + 3.4, BZF - 1.3, 'b'), HELP]
]));

// Tools and equipment: pegboard walls and tall cabinets, roller chests, compressors and hoists
var E0 = BX[6];
var gear0 = strip('s', R0, E0 + 0.04, [
  ['Tall tool cabinet', 'GarageCab_Tall_05'],
  ['Socket pegboard', 'SM_Pegboard_Tools_10', { y: 0.6 }],
  ['Wrench pegboard', 'SM_Pegboard_Tools_10', { y: 0.6 }],
  ['Pliers pegboard', 'SM_Pegboard_Tools_10', { n: 2, y: 0.6 }],
  ['Second tool cabinet', 'GarageCab_Tall_05', {}],
  ['Tool bin rack', 'SM_BinRack_Wall_01', { y: 0.55 }],
  ['Third tool cabinet', 'GarageCab_Tall_05', {}]
]);
var gear1 = strip('s', R1, E0 + 0.1, [
  ['Roller chest', 'ToolChest_Roller_01'],
  ['Chest with top box', 'ToolChest_Roller_01', { n: 2, top: [['SM_ToolChest_Top_01', 1.6]] }],
  ['Chest stack', 'SM_ToolChest_Stack_01', {}],
  ['Socket bench', WB, { on: [g('SM_SocketSet_Case_01', 0, 0, 2.2), g('SM_Toolbox_01', 0.4, 0, 1.6)] }],
  ['Tool bags', 'SM_Tote_Stack_01', { n: 2 }]
]);
var gear2 = strip('s', R2, E0 + 0.1, [
  ['Air compressors', 'SM_Compressor_Pancake_01', { n: 2 }],
  ['Hose reels', 'SM_AirHoseReel_01', { n: 2 }],
  ['Engine hoist', 'SM_EngineHoist_01', {}],
  ['Creeper rack', 'SM_Creeper_01', { n: 2 }],
  ['Jack stands', 'SM_JackStand_01', { n: 3 }],
  ['Work lights', 'SM_TroubleLight_01', { n: 2 }],
  ['Equipment crates', 'SM_Crate_Plastic_01', { n: 2 }]
]);
AREAS.gear = area(E0, BZ0, BZF, compose([
  gear0,
  gear1,
  gear2,
  [SIGN, put('Tool box', 'SM_Toolbox_01', E0 + 3.7, R3 + 0.3, 's', { spots: 0, n: 2 }), lights([[E0 + 1.1, BZ0 + 3.6], [E0 + 3.3, BZ0 + 9.0]]),
    floorSet('Tool trolley', [pw('ToolChest_Roller_01', E0 + 0.6, R3 + 0.5, 's', { spots: 0 }), { m: 'pw/SM_ToolChest_Top_01', x: E0 + 0.6, z: R3 + 0.5, r: 0, y: 0.431, flat: 1 }]),
    dais('Golden tool chest', 'SM_ToolChest_Stack_01', E0 + 2.3, R3 + 0.9, { k: 1.4 })],
  [mat(E0, BZF), put('Rolling stool', 'ShopStool_Rolling_01', E0 + 1.6, BZF - 0.4, 's', { spots: 0 }), bin(E0, BZF, 4.0), put('Fire extinguisher', 'SM_FireExtinguisher_01', E0 + 0.5, BZF - 0.3, 's', { spots: 0 })],
  [staff('Tool clerk', E0 + 3.4, BZF - 1.3, 'b'), HELP]
]));


// Service bays, in the yard outside the west wall: four lifts along the north side under their roll-up doors, a back row of
// benches and machines, and the cars of waiting customers on the apron in front
var YX = -30.5;
var YX1 = -19.4;
var YZ0 = -17.0;
var YZ1 = -3.0;
var LIFT_X = [-29.1, -26.4, -23.7, -21.0];
var LIFT_Z = -14.3;
var CARS = ['car/sedan', 'car/suv', 'car/hatchback-sports', 'car/van'];
function lift(i, model) {
  return pw(model, LIFT_X[i], LIFT_Z, 's', { spots: 1 });
}
function onLift(i, car, k) {
  return { m: car, x: LIFT_X[i], z: LIFT_Z, r: Math.PI, k: k || 1, y: 0.4, flat: 1 };
}
var bay0 = [
  up(nm('Lift bay one'), lift(0, 'SM_CarLift_2Post_01'), onLift(0, CARS[0])),
  up(nm('Lift bay two'), lift(1, 'SM_CarLift_2Post_01'), onLift(1, CARS[1])),
  up(nm('Lift bay three'), lift(2, 'SM_CarLift_2Post_01'), onLift(2, CARS[2])),
  up(nm('Lift bay four'), lift(3, 'SM_CarLift_2Post_01'), onLift(3, CARS[3])),
  put('Alignment rack', 'SM_CarLift_Scissor_01', -28.6, -9.6, 'n', { spots: 1 }),
  put('Tire machine', 'SM_TireChanger_01', -26.9, -9.4, 's', { spots: 1 }),
  put('Wheel balancer', 'SM_WheelBalancer_01', -22.6, -9.4, 's', { spots: 1 })
];
var bay1 = [
  put('Service workbench', 'SM_Workbench_Steel_01', -29.7, -16.55, 's', { spots: 1, on: [['pw/SM_SocketSet_Case_01', 0, 0, 0, 0.45, 1.6]] }),
  put('Roller tool chest', 'ToolChest_Roller_01', -27.7, -16.6, 's', { spots: 1 }),
  put('Parts washer', 'SM_PartsWasher_01', -25.3, -16.5, 's', { spots: 1 }),
  put('Engine hoist', 'SM_EngineHoist_01', -22.6, -16.4, 's', { spots: 1 }),
  put('Oil drain', 'SM_OilDrain_Upright_01', -20.3, -16.6, 's', { spots: 1 })
];
var bay2 = [
  up(nm('Customer car one'), { m: CARS[0], x: -28.6, z: -6.2, r: Math.PI, k: 1, flat: 1 }),
  up(nm('Customer car two'), { m: CARS[1], x: -21.9, z: -6.5, r: Math.PI, k: 1, flat: 1 }),
  put('Service writer desk', 'ServiceDesk_20', -24.0, -5.2, 'n', { spots: 1 }),
  up(nm('Customer car three'), { m: CARS[2], x: -21.9, z: -10.3, r: Math.PI, k: 1, flat: 1 }),
  put('Air hose reels', 'SM_AirHoseReel_01', -30.1, -12.2, 'b', { spots: 0, n: 2 }),
  up(nm('Customer car four'), { m: CARS[3], x: -28.6, z: -4.3, r: 0, k: 1, flat: 1 }),
  put('Creepers', 'SM_Creeper_01', -25.3, -11.8, 's', { spots: 0, n: 2 })
];
var bay3 = [
  SIGN,
  put('Car ramps', 'SM_CarRamp_01', -29.6, -8.0, 's', { spots: 0, n: 2 }),
  lights([[-28.2, -12.2], [-21.8, -12.2]]),
  floorSet('Tool cart', [pw('SM_ToolCart_01', -23.7, -11.6, 's', { spots: 0 }), { m: 'pw/SM_TroubleLight_01', x: -23.7, z: -11.6, r: 0, k: 1.4, y: 0.47, flat: 1 }]),
  dais('Golden lift', 'SM_CarLift_Scissor_01', -26.0, -7.4, { k: 0.8 })
];
var bay4 = [
  put('Shop mat', 'SM_FloorMat_01', -24.9, -9.0, 's', { spots: 0, n: 2 }),
  put('Steel bin', 'SM_TrashCan_Steel_01', -20.0, -11.5, 's', { spots: 0 }),
  put('Fire extinguisher', 'SM_FireExtinguisher_01', -30.2, -16.0, 's', { spots: 0 }),
  put('Oil rag can', 'SM_OilyRagCan_01', -21.0, -9.3, 's', { spots: 0 })
];
var bay5 = [staff('Technician', -25.0, -13.0, 's'), HELP];
AREAS.bays = {
  cx: -24.95, cz: -10.0, vacant: [YX, YX1, YZ0, YZ1], sign: [-24.95, -4.0, 1.9], floor: [],
  ups: compose([bay0, bay1, bay2, bay3, bay4, bay5])
};

// Stock for every bay, the way hardware.js fills its bays: a run of loaded shelving in each aisle between two rows, backed on the
// row behind it and turned to the aisle, with overstock on top, a desk at the front and a promotion row of pallets. Each group
// goes into one of the bay's ordinary upgrades, so a bay fills as it is bought; the pieces take no shoppers of their own.
var SHELF = 'SM_Shelving_HD_Loaded_01*1.5';
var H15 = 1.35;
var CASES = 'pw/PalletLoad_Cases_01';
function G(model, o) {
  return ['Tote island', model, o];
}
function sh(n, on) {
  return G(SHELF, on ? { free: true, n: n, on: on } : { n: n });
}
function runW(list) {
  return list.reduce(function (w, e) { return w + SZ[e[1]][0] * PW * ((e[2] && e[2].n) || 1); }, 0);
}
function gond(x0, gap, list) {
  var line = [R1, R2, R3][gap] - 0.15;
  var out = strip('n', line, x0 + (4.4 - runW(list)) / 2, list, { s: 0 }).reduce(function (a, u) { return a.concat(u.piece); }, []);
  if (gap) return out;
  // the run beside the back row is racking two shelves high, with its overstock on the top shelf
  var tops = [];
  out.forEach(function (e) {
    if (e.m !== 'pw/' + SHELF) return;
    tops.push({ m: e.m, x: e.x, z: e.z, r: e.r, y: H15, pw: Object.assign({}, e.pw) });
    e.pw = { spots: 0, n: e.pw.n };
  });
  return out.concat(tops);
}
function ov(model, k, along) {
  return ['pw/' + model, along || 0, 0, k, H15];
}
function stock(id, groups) {
  var ups = AREAS[id].ups;
  var ok = ups.filter(function (u) { return !u.piece.some(function (e) { return e.sign || e.staff || e.lights || e.helper; }); });
  groups.forEach(function (gr, i) {
    var u = ok[Math.floor(i * ok.length / groups.length)];
    gr.forEach(function (e) { u.piece.push(e); });
  });
}
function desk(x0, good) {
  var x = x0 + 2.9;
  return [pw('Workbench_Steel_01', x, -11.75, 'n', { spots: 0, on: HK.onTop('Workbench_Steel_01', [['pw/Register_Classic_01', 0.2, 0, 1.2, 0.45], ['pw/' + good, -0.2, 0, 3, 0.45]]) })];
}
function season(x0, good, load) {
  return [pw('Table_Promo_Tiered_01', x0 + 1.5, -13.3, 's', { spots: 0, on: HK.onTop('Table_Promo_Tiered_01', [['pw/' + good, -0.15, 0, 2, 0.95], ['pw/' + good, 0.15, 0, 2, 0.95]]) }),
    pw('Pallet_01', x0 + 3.1, -13.3, 's', { spots: 0 }), pw(load, x0 + 3.1, -13.3, 's', { spots: 0 })];
}
var PROMO_Z = -9.9;
var PROMOS = {
  cases: function (x) { return [pw('Pallet_01', x, PROMO_Z, 's', { spots: 0 }), pw('PalletLoad_Cases_01', x, PROMO_Z, 's', { spots: 0 })]; },
  tires: function (x) { return [pw('Pallet_01', x, PROMO_Z, 's', { spots: 0 }), pw('Tire_Stack_01', x - 0.16, PROMO_Z, 's', { spots: 0 }), pw('Tire_Stack_01', x + 0.16, PROMO_Z, 's', { spots: 0 })]; },
  drums: function (x) { return [pw('Pallet_01', x, PROMO_Z, 's', { spots: 0 }), pw('SM_Drum_Oil_01', x - 0.14, PROMO_Z, 's', { spots: 0 }), pw('SM_Drum_Oil_01', x + 0.14, PROMO_Z, 's', { spots: 0 })]; },
  batts: function (x) { return [pw('Pallet_01', x, PROMO_Z, 's', { spots: 0 }), pw('Battery_Car_01', x - 0.17, PROMO_Z, 's', { spots: 0, n: 2 }), pw('Battery_Car_01', x + 0.17, PROMO_Z, 's', { spots: 0, n: 2 })]; },
  totes: function (x) { return [pw('Pallet_01', x, PROMO_Z, 's', { spots: 0 }), pw('SM_Tote_Stack_01', x - 0.16, PROMO_Z, 's', { spots: 0 }), pw('SM_Tote_Stack_01', x + 0.16, PROMO_Z, 's', { spots: 0 })]; }
};
function promo(x0, kinds) {
  var at = x0 + 0.1;
  return kinds.map(function (k) {
    at += 0.72;
    return PROMOS[k](at - 0.31);
  });
}
// what each bay keeps on its shelving: goods for the tops, the floor fixtures between, the desk and the seasonal table
var KEEP = {
  oil: { x: O0, top: ['OilJug_01', 'SM_GasCan_Plastic_01', 'SM_Funnel_01'], fx: ['SM_Drum_Oil_01', 'SM_Crate_Plastic_01'], desk: 'OilJug_01', season: 'OilJug_01', load: 'PalletLoad_Cases_01', promo: ['drums', 'cases', 'drums', 'totes', 'cases'] },
  batt: { x: B0, top: ['Battery_Car_01', 'SM_BatteryCharger_01', 'SM_JumperCables_01'], fx: ['SM_Crate_Plastic_01', 'SM_Tote_Stack_01'], desk: 'SM_BatteryCharger_01', season: 'Battery_Car_01', load: 'PalletLoad_Cases_01', promo: ['batts', 'cases', 'batts', 'totes', 'cases'] },
  tires: { x: T0, top: ['SM_Tire_01', 'SM_Wheel_Steel_01', 'SM_JackStand_01'], fx: ['Tire_Stack_01', 'SM_Crate_Plastic_01'], desk: 'SM_Tire_01', season: 'SM_Wheel_Steel_01', load: 'PalletLoad_Cases_01', promo: ['tires', 'tires', 'cases', 'tires', 'totes'] },
  parts: { x: P0, top: ['SM_BrakeRotor_01', 'SM_Strut_Spring_01', 'SM_Muffler_01'], fx: ['SM_Crate_Plastic_01', 'SM_Tote_Stack_01'], desk: 'SM_BrakeRotor_01', season: 'SM_Strut_Spring_01', load: 'PalletLoad_Cases_01', promo: ['cases', 'totes', 'cases', 'totes', 'cases'] },
  care: { x: C0, top: ['SM_Bucket_01', 'SM_SprayCan_01', 'OilBottle_01'], fx: ['SM_Bucket_01', 'SM_Tote_Stack_01'], desk: 'SM_SprayCan_01', season: 'SM_Bucket_01', load: 'PalletLoad_Cases_01', promo: ['cases', 'totes', 'drums', 'cases', 'totes'] },
  acc: { x: A0, top: ['SM_Cooler_01', 'SM_FloorMat_01', 'SM_ToolBag_01'], fx: ['SM_Cooler_01', 'SM_Tote_Stack_01'], desk: 'SM_FloorMat_01', season: 'SM_Cooler_01', load: 'PalletLoad_Cases_01', promo: ['totes', 'cases', 'totes', 'cases', 'totes'] },
  gear: { x: E0, top: ['SM_Toolbox_01', 'SM_ToolBag_01', 'SM_SocketSet_Case_01'], fx: ['SM_Crate_Plastic_01', 'SM_Tote_Stack_01'], desk: 'SM_SocketSet_Case_01', season: 'SM_Toolbox_01', load: 'PalletLoad_Cases_01', promo: ['cases', 'totes', 'cases', 'totes', 'cases'] }
};
Object.keys(KEEP).forEach(function (id) {
  var k = KEEP[id];
  stock(id, [
    gond(k.x, 0, [sh(2, [ov(k.top[0], 3.4, -0.3), ov(k.top[1], 3.2, 0.3)]), G(k.fx[0], { n: 2 })]),
    gond(k.x, 1, [sh(1, [ov(CASES.replace('pw/', ''), 0.7)]), G(k.fx[1], { n: 2 }), sh(1, [ov(k.top[2], 3)])]),
    gond(k.x, 2, [sh(1, [ov(k.top[1], 3)]), G(k.fx[0], { n: 2 }), sh(1, [ov(k.top[0], 3)])]),
    desk(k.x, k.desk),
    season(k.x, k.season, k.load)
  ].concat(promo(k.x, k.promo)));
});

function room(x0, x1, z0, z1, c) {
  return det(x0, x1, z0, z1, 0.02, 0.035, c);
}

// the waiting room is one of the stockroom's end rooms, as the hardware store's welding corner is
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

var DECOR = {
  front: [],
  stock: [],
  out: [],
  side: [],
  wing: [room(11.6, 17.8, -31.0, -26.0, 0x4d525c), room(-17.8, -11.6, -31.3, -25.3, 0x8a6a44)]
};
var DOORS = [-8, -2.7, 2.7, 8];
var FRONT_Z = -4;
var backRacks = [];
var overstock = [];
for (var rx = -16.9; rx < 17; rx += 1.85) {
  if (DOORS.every(function (d) { return Math.abs(rx - d) > 2.1; })) {
    backRacks.push({ m: 'pw/SM_Shelving_HD_Loaded_01', x: rx, z: -24.6, r: 0, k: 2 });
    overstock.push({ m: 'pw/SM_Shelving_HD_Loaded_01', x: rx, z: -24.6, r: 0, k: 2, y: 1.8 });
  }
}
DECOR.front = cat(backRacks, overstock, [
  { patch: rbox(-1.6, 1.6, FRONT_Z - 1.2, FRONT_Z - 0.2, 0.25), finish: 0x5a5f69 },
  pw('Planter_Tall_01', -3.6, FRONT_Z - 0.7, 's', { spots: 0 }), pw('Planter_Tall_01', 3.6, FRONT_Z - 0.7, 's', { spots: 0 }),
  { m: 'furn/bench', x: -4.8, z: FRONT_Z - 0.5, r: Math.PI, k: 1.5 }, { m: 'furn/bench', x: 4.8, z: FRONT_Z - 0.5, r: Math.PI, k: 1.5 },
  pw('VendingMachine_Drink_01', 6.2, FRONT_Z - 0.6, 'n', { spots: 0 }), pw('VendingMachine_Drink_01', -6.2, FRONT_Z - 0.6, 'n', { spots: 0 }),
  room(-17.4, 17.4, -8.95, -8.85, 0xc8372d),
  pw('Pallet_01', -16.2, -8.6, 's', { spots: 0 }), pw('Tire_Stack_01', -16.4, -8.6, 's', { spots: 0 }), pw('Tire_Stack_01', -15.7, -8.6, 's', { spots: 0 }),
  pw('Pallet_01', 15.8, -9.0, 's', { spots: 0 }), pw('SM_Drum_Oil_01', 15.5, -9.0, 's', { spots: 0, n: 2 }), pw('SM_HandTruck_01', 17.0, -8.4, 's', { spots: 0 })
]);

var stockRacks = [];
[-27.0, -27.8].forEach(function (rz, i) {
  for (var sx = -10.6; sx < 11; sx += 1.85) if ([-6, 0, 6].every(function (a) { return Math.abs(sx - a) > 1.3; })) stockRacks.push({ m: 'pw/SM_Shelving_HD_Loaded_01', x: sx, z: rz, r: i ? Math.PI : 0, k: 2 });
});
DECOR.stock = cat(stockRacks, [
  { m: 'car/tractor-shovel', x: -6.0, z: -27.4, r: 0, k: 1 }, { m: 'car/tractor-shovel', x: 6.05, z: -27.4, r: 0, k: 1 },
  pw('PalletJack_01', -4.6, -29.4, 's', { spots: 0 }), pw('Pallet_01', 3.4, -29.2, 's', { spots: 0 }), pw('Tire_Stack_01', 3.1, -29.2, 's', { spots: 0, n: 2 }),
  pw('Pallet_01', -2.4, -29.4, 's', { spots: 0 }), pw('SM_Drum_Oil_01', -2.6, -29.4, 's', { spots: 0, n: 2 })
]);

// outside: the waste oil and battery pad east of the building, the tire yard behind the service yard and the dumpsters
var padOut = [];
[19.8, 21.4, 23.0, 24.6].forEach(function (px) {
  for (var pz = -20.6; pz < -10; pz += 2.6) padOut.push(pw('Pallet_01', px, pz, 's', { spots: 0 }));
});
[-20.2, -17.6, -15.0].forEach(function (pz) {
  padOut.push(pw('SM_Drum_Oil_01', 19.8, pz, 's', { spots: 0, n: 3 }), pw('SM_Drum_Oil_01', 21.4, pz, 's', { spots: 0, n: 3 }));
});
[-12.4, -10.4].forEach(function (pz) {
  padOut.push(pw('Battery_Car_01', 23.0, pz, 's', { spots: 0, n: 6 }), pw('Battery_Car_01', 24.6, pz, 's', { spots: 0, n: 6 }));
});
DECOR.out = cat(padOut, [
  { m: 'car/delivery', x: 22.0, z: -22.4, r: 3.14, k: 1 },
  pw('Tire_Stack_01', -28.6, -20.0, 's', { spots: 0, n: 3 }), pw('Tire_Stack_01', -26.6, -20.0, 's', { spots: 0, n: 3 }), pw('Tire_Stack_01', -24.6, -20.0, 's', { spots: 0, n: 3 }),
  pw('SM_Dumpster_01', -20.4, -29.6, 'b', { spots: 0 }),
  { box: [-29.6, -26.0, -29.8, -27.0, 0, 1.0], c: 0x4a8a4a }, { box: [-29.7, -25.9, -29.9, -26.9, 1.0, 1.15], c: 0x2f5f33 },
  { box: [-24.8, -21.2, -29.8, -27.0, 0, 1.0], c: 0xc8412e }, { box: [-24.9, -21.1, -29.9, -26.9, 1.0, 1.15], c: 0x8f2f20 },
  pw('Pallet_01', -22.6, -23.4, 's', { spots: 0 }), pw('PalletLoad_Cases_01', -22.6, -23.4, 's', { spots: 0 }),
  pw('Pallet_01', 27.4, -12.0, 's', { spots: 0 }), pw('PalletLoad_Cases_01', 27.4, -12.0, 's', { spots: 0 }),
  pw('Pallet_01', 27.4, -14.0, 's', { spots: 0 }), pw('PalletLoad_Cases_01', 27.4, -14.0, 's', { spots: 0 })
]);

// what each Checkouts level adds besides tills
var FRONT = [
  [2, 'pw/SM_ToolCart_01', -13.6, FRONT_Z - 0.7, 0], [2, 'pw/SM_ToolCart_01', -11.0, FRONT_Z - 0.7, 0], [2, 'pw/SM_ToolCart_01', 10.6, FRONT_Z - 0.7, 0], [2, 'pw/SM_ToolCart_01', 13.2, FRONT_Z - 0.7, 0],
  [4, 'pw/SM_HandTruck_01', 15.4, FRONT_Z - 0.5, Math.PI], [4, 'pw/SM_HandTruck_01', 16.0, FRONT_Z - 0.5, Math.PI],
  [8, 'pw/TrashRecycle_Station_01', -16.6, FRONT_Z - 0.55, Math.PI], [8, 'pw/SM_Tote_Stack_01', -15.8, FRONT_Z - 0.55, Math.PI], [8, 'pw/SM_Cooler_01', -15.0, FRONT_Z - 0.55, Math.PI], [8, 'pw/NewspaperRack_01', -14.2, FRONT_Z - 0.55, Math.PI],
  [10, 'pw/DiningBench_01', -8.4, FRONT_Z - 0.55, Math.PI], [10, 'pw/SM_Tire_01', 8.6, FRONT_Z - 0.55, 0], [10, 'pw/Planter_Tall_01', 11.0, FRONT_Z - 0.55, 0]
];

var SHELL_AUTO = KIT.copy(SHELL_HW);
SHELL_AUTO.warehouse.auto = true;
SHELL_AUTO.decor = { out: DECOR.out, stock: DECOR.stock };

function cards() {
  var out = { lot: [-15, 15, -2.2, 9.6], dock: [-11, 11, -32.5, -28.0] };
  [['oil', BX[0]], ['batt', BX[1]], ['tires', BX[2]], ['parts', BX[3]], ['care', BX[4]], ['acc', BX[5]], ['gear', BX[6]]].forEach(function (b) {
    out[b[0]] = [b[1] - 0.1, b[1] + 4.5, BZ0 - 0.3, BZF - 0.9];
  });
  out.bays = [YX, YX1, YZ0 - 0.3, YZ1 - 1.4];
  return out;
}

export var AUTO = Object.assign({}, HARDWARE, {
  type: 'auto',
  shell: SHELL_AUTO,
  areas: AREAS,
  cards: cards(),
  order: Object.keys(AREAS),
  wing: WING,
  decor: DECOR,
  front: FRONT,
  yard: true,
  svc: true,
  floor: [
    { r: [-18, 18, -25, -4], finish: FLOOR },
    { r: [-18, 18, -31.5, -25], finish: 0x7f838c }
  ],
  tint: { wall: 0xe3e6ea },
  entrances: [{ x: 0, w: 4, name: 'sign.a_auto', basket: [-1.15, FRONT_Z - 0.7], greeter: [-1.75, FRONT_Z - 0.75, Math.PI / 2] }],
  wingBoard: 'board.a_workshop',
  bankFloor: 0x5a5f69,
  carry: { bag: ['pw/SM_ToolBag_01*1.4', 0.03], basket: ['pw/SM_Tote_Lidded_01*0.8', 0.07], plant: ['pw/Battery_Car_01*3', 0.12] },
  models: ['pw/SM_GarageCab_Base_Door_10', 'pw/SM_GarageCab_Top_20', 'pw/SM_GarageCab_Top_10', 'pw/Register_Classic_01', 'pw/SM_ToolBag_01', 'pw/SM_Tote_Lidded_01', 'pw/Planter_Tall_01',
    'car/sedan', 'car/suv', 'car/hatchback-sports', 'car/van', 'car/delivery', 'roads/construction-cone', 'flora/mk-pine-1-lo*0.4', 'flora/mk-pine-2-lo*0.4', 'flora/mk-pine-3-lo*0.4',
    'flora/sn-stylised-tree-8*0.42', 'pw/CartCorral_Outdoor_30*1.5', 'pw/ShoppingCart_Nested_3_01*1.5', 'furn/televisionModern']
});
