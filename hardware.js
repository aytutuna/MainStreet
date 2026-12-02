// The Main Street Hardware and Home Improvement store as data, in the style of diner.js: the shared building and checkout bank, with
// its own areas, wing rooms and decor. Pieces are laid out in runs: a strip is pieces side by side along a wall or an
// island, each placed by the size of its model, so a piece is a name and a model.
import { PLAN, PW, KIT } from './plan.js';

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

// the size in metres, width, depth and height, of every model used here, as the model files have them
var SZ = {
  CartCorral_Outdoor_30: [3.06, 1.26, 1.11],
  CoffeeStation_15: [1.5, 0.665, 1.6],
  DiningBench_01: [1.4, 0.38, 0.46],
  EmployeeLockers_3_01: [0.9, 0.52, 1.798],
  FirstAid_Box_Wall_01: [0.3, 0.118, 0.3],
  GarageCab_Tall_05: [0.5, 0.495, 2],
  Locker_Double_01: [0.76, 0.445, 1.8],
  Menu_Board_Wall_01: [1.52, 0.09, 0.7],
  NewspaperRack_01: [0.9, 0.365, 1.1],
  PaintCan_01: [0.208, 0.178, 0.252],
  Pallet_01: [1.25, 1, 0.122],
  PalletJack_01: [0.54, 1.57, 1.2],
  PalletLoad_Cases_01: [1.207, 1.007, 1.5],
  PalletLoad_Water_01: [1.207, 1.007, 1.2],
  PartsBin_01: [0.15, 0.232, 0.12],
  Planter_Tall_01: [0.49, 0.48, 1.138],
  PropaneCage_01: [1.5, 0.845, 1.72],
  Register_Classic_01: [0.42, 0.487, 0.37],
  ShopClock_01: [0.32, 0.066, 0.32],
  ShoppingCart_Nested_3_01: [0.59, 1.601, 1],
  ShopStool_Rolling_01: [0.433, 0.431, 0.42],
  SM_AngleGrinder_01: [0.32, 0.16, 0.113],
  SM_Anvil_Stump_01: [0.612, 0.38, 0.855],
  SM_BandSaw_01: [0.55, 0.515, 1.646],
  SM_BarStool_Swivel_01: [0.42, 0.42, 0.75],
  SM_Bathtub_Alcove_01: [1.52, 0.76, 0.5],
  SM_BeltSander_Bench_01: [0.54, 0.353, 0.383],
  SM_BenchGrinder_01: [0.42, 0.245, 0.322],
  SM_BenchGrinder_Stand_01: [0.42, 0.36, 1.132],
  SM_BenchVise_01: [0.214, 0.236, 0.225],
  SM_Boiler_Floor_Gas_01: [0.676, 0.732, 0.9],
  SM_Boiler_Floor_Oil_01: [0.58, 0.777, 0.925],
  SM_Boiler_Wall_01: [0.45, 0.389, 0.925],
  SM_Broom_Push_01: [0.6, 0.112, 1.45],
  SM_Bucket_01: [0.314, 0.301, 0.38],
  SM_CableTray_Straight_20: [2.001, 0.3, 0.1],
  SM_CaulkGun_01: [0.314, 0.182, 0.064],
  SM_ChopSaw_01: [0.52, 0.357, 0.415],
  SM_CircularSaw_01: [0.3, 0.22, 0.24],
  SM_Clamp_Bar_01: [0.62, 0.145, 0.09],
  SM_Clamp_C_01: [0.138, 0.306, 0.042],
  SM_Compressor_Pancake_01: [0.47, 0.465, 0.457],
  SM_Conduit_Straight_20: [2, 0.026, 0.028],
  SM_ControlPanel_01: [0.6, 0.311, 0.8],
  SM_Copper40_Valve_Ball: [0.14, 0.056, 0.092],
  SM_Copper60_Gauge_Pressure: [0.18, 0.084, 0.201],
  SM_Copper60_Straight_20: [2, 0.06, 0.06],
  SM_Copper60_Valve_Ball: [0.21, 0.084, 0.138],
  SM_Crate_Plastic_01: [0.332, 0.33, 0.33],
  SM_Crate_Wood_01: [0.6, 0.4, 0.35],
  SM_Disconnect_01: [0.215, 0.13, 0.3],
  SM_Disconnect_AC_01: [0.15, 0.103, 0.25],
  SM_Dishwasher_Steel_01: [0.6, 0.569, 0.88],
  SM_Drain_Cleanout: [0.4, 0.326, 0.132],
  SM_Drain_PTrap: [0.466, 0.132, 0.39],
  SM_Drain_Straight_20: [2, 0.11, 0.11],
  SM_Drill_Cordless_01: [0.21, 0.073, 0.225],
  SM_DrillPress_Floor_01: [0.418, 0.72, 1.66],
  SM_DuctTape_01: [0.185, 0.13, 0.06],
  SM_Dumpster_01: [1.82, 1.169, 1.613],
  SM_DustCollector_01: [0.882, 0.532, 1.9],
  SM_EarMuffs_01: [0.222, 0.107, 0.191],
  SM_ExitSign_01: [0.3, 0.061, 0.2],
  SM_ExpansionTank_01: [0.29, 0.29, 0.38],
  SM_Faucet_Bridge_01: [0.3, 0.216, 0.304],
  SM_Faucet_Gooseneck_01: [0.193, 0.304, 0.406],
  SM_Faucet_Low_01: [0.24, 0.206, 0.211],
  SM_Faucet_PullDown_01: [0.195, 0.255, 0.556],
  SM_Faucet_Wall_01: [0.3, 0.246, 0.186],
  SM_File_01: [0.3, 0.06, 0.06],
  SM_FireAlarm_HornStrobe_01: [0.13, 0.074, 0.19],
  SM_FireExtinguisher_01: [0.156, 0.13, 0.478],
  SM_FloorFan_Drum_01: [0.77, 0.32, 0.83],
  SM_FloorMat_01: [0.9, 0.6, 0.036],
  SM_FoldingChair_01: [0.46, 0.559, 0.82],
  SM_Fridge_FrenchDoor_01: [0.9, 0.709, 1.78],
  SM_GarageCab_Base_Door_10: [1, 0.495, 0.88],
  SM_GarageCab_Base_Drawers_05: [0.5, 0.495, 0.88],
  SM_GarageCab_Top_10: [1, 0.532, 0.04],
  SM_GarageCab_Top_20: [2, 0.532, 0.04],
  SM_GardenTools_Rack_01: [1, 0.122, 1.54],
  SM_GasCylinder_01: [0.23, 0.227, 1.45],
  SM_GasMeter_01: [0.336, 0.258, 0.4],
  SM_Generator_Portable_01: [0.666, 0.492, 0.55],
  SM_Hacksaw_01: [0.479, 0.137, 0.038],
  SM_Hammer_BallPeen_01: [0.32, 0.084, 0.061],
  SM_Hammer_Claw_01: [0.35, 0.151, 0.062],
  SM_HandSaw_01: [0.63, 0.155, 0.034],
  SM_HandTruck_01: [0.564, 0.52, 1.275],
  SM_Heater_Torpedo_01: [0.87, 0.34, 0.463],
  SM_HexKeys_01: [0.164, 0.09, 0.038],
  SM_HoseHanger_Garden_01: [0.443, 0.178, 0.443],
  SM_IndirectTank_01: [0.742, 0.622, 1.346],
  SM_Jigsaw_01: [0.216, 0.09, 0.205],
  SM_JunctionBox_01: [0.124, 0.103, 0.112],
  SM_KitCab_Base_Corner_10: [1, 1, 0.88],
  SM_KitCab_Base_Door_10: [1, 0.6, 0.88],
  SM_KitCab_Base_Sink_10: [1, 0.6, 0.88],
  SM_KitCab_Tall_Fridge_10: [1, 0.7, 2.1],
  SM_KitCab_Wall_Door_10: [1, 0.35, 0.7],
  SM_KitIsland_01: [1.6, 1.1, 0.92],
  SM_KitTop_Sink_10: [1, 0.64, 0.08],
  SM_Lathe_Metal_01: [1.4, 0.606, 1.25],
  SM_LaundryBasket_01: [0.53, 0.39, 0.35],
  SM_LawnMower_01: [0.614, 1.5, 1],
  SM_Level_Box_01: [0.61, 0.047, 0.07],
  SM_Light_Caged_01: [0.183, 0.186, 0.222],
  SM_Light_Caged_Wall_01: [0.186, 0.234, 0.198],
  SM_Light_Emergency_01: [0.384, 0.114, 0.272],
  SM_Light_HighBay_01: [0.36, 0.36, 0.315],
  SM_Light_Shop_01: [1.21, 0.18, 0.34],
  SM_Light_Strip_4ft_01: [1.234, 0.126, 0.324],
  SM_LightSwitch_01: [0.07, 0.014, 0.115],
  SM_Lumber_Stack_01: [2.396, 0.62, 0.356],
  SM_Manifold_6Port_01: [0.452, 0.099, 0.397],
  SM_MeshPanel_10: [1, 0.3, 2.4],
  SM_MeterBase_01: [0.28, 0.263, 0.637],
  SM_MiniFridge_01: [0.48, 0.535, 0.82],
  SM_MirrorCabinet_01: [0.6, 0.15, 0.7],
  SM_MiterSaw_Stand_01: [2, 0.68, 1.294],
  SM_OilyRagCan_01: [0.32, 0.359, 0.445],
  SM_Outlet_01: [0.07, 0.016, 0.115],
  SM_Outlet_Box_Surface_01: [0.081, 0.065, 0.18],
  SM_OxyAcetylene_Cart_01: [0.536, 0.442, 1.482],
  SM_PaintBrush_01: [0.24, 0.052, 0.044],
  SM_PaintCan_Open_01: [0.228, 0.178, 0.219],
  SM_PaintRoller_01: [0.228, 0.31, 0.092],
  SM_PaintTray_01: [0.4, 0.28, 0.07],
  SM_Panel_Main_01: [0.36, 0.123, 0.76],
  SM_Panel_Main_01_Open: [0.423, 0.436, 0.76],
  SM_PendantLight_01: [0.4, 0.394, 0.9],
  SM_PendantLight_Trio_01: [1.24, 0.236, 0.9],
  SM_PEX_Coil_Blue: [0.609, 0.6, 0.146],
  SM_PEX_Coil_Red: [0.609, 0.6, 0.146],
  SM_Pipe_Rack_01: [1.4, 0.66, 0.72],
  SM_PipeWrench_01: [0.459, 0.137, 0.047],
  SM_Pliers_01: [0.189, 0.1, 0.033],
  SM_Pliers_Locking_01: [0.235, 0.087, 0.034],
  SM_Plunger_01: [0.148, 0.148, 0.55],
  SM_PressureTank_01: [0.61, 0.4, 1.01],
  SM_PressureWasher_01: [0.538, 0.587, 0.984],
  SM_PropaneTank_01: [0.316, 0.316, 0.465],
  SM_PryBar_01: [0.618, 0.121, 0.03],
  SM_Pump_Inline_Vertical_01: [0.398, 0.392, 0.98],
  SM_Radiator_Column_01: [0.792, 0.122, 0.6],
  SM_Radiator_Panel_01: [0.997, 0.094, 0.612],
  SM_Radio_Jobsite_01: [0.308, 0.236, 0.318],
  SM_Range_Gas_01: [0.75, 0.594, 1.12],
  SM_RangeHood_Chimney_075: [0.75, 0.532, 0.912],
  SM_Ratchet_01: [0.392, 0.088, 0.063],
  SM_RecycleBin_01: [0.6, 0.45, 0.36],
  SM_SafetyGlasses_01: [0.166, 0.154, 0.054],
  SM_SandblastCabinet_01: [0.96, 0.725, 1.45],
  SM_Sander_Orbital_01: [0.155, 0.161, 0.144],
  SM_Sawhorse_Folding_01: [0.7, 0.57, 0.756],
  SM_Sawhorse_Wood_01: [0.9, 0.557, 0.76],
  SM_Screwdriver_Flat_01: [0.248, 0.065, 0.067],
  SM_Screwdriver_Phillips_01: [0.223, 0.065, 0.067],
  SM_Shelving_HD_Loaded_01: [1.83, 0.61, 1.8],
  SM_ShopPress_01: [0.75, 0.6, 1.68],
  SM_ShopStool_01: [0.4, 0.4, 0.62],
  SM_ShopVac_Drum_01: [0.618, 0.59, 0.72],
  SM_Shower_Screen_01: [0.937, 0.041, 1.95],
  SM_Shower_Tray_01: [0.9, 0.9, 0.08],
  SM_Sink_Farmhouse_01: [0.8, 0.52, 0.25],
  SM_SocketSet_Case_01: [0.4, 0.572, 0.057],
  SM_Square_Framing_01: [0.6, 0.4, 0.014],
  SM_StepLadder_01: [0.46, 0.6, 1.036],
  SM_SubPanel_01: [0.3, 0.123, 0.5],
  SM_SumpPump_01: [0.46, 0.5, 1.195],
  SM_TableSaw_01: [1.1, 0.83, 0.965],
  SM_Tank_Buffer_01: [0.918, 0.932, 1.809],
  SM_TapeMeasure_01: [0.117, 0.06, 0.082],
  SM_Toilet_01: [0.45, 0.725, 0.76],
  SM_ToolBag_01: [0.44, 0.28, 0.321],
  SM_Toolbox_01: [0.504, 0.234, 0.249],
  SM_ToolChest_Stack_01: [0.725, 0.539, 1.262],
  SM_ToolChest_Top_01: [0.695, 0.429, 0.4],
  SM_Tote_Lidded_01: [0.614, 0.422, 0.352],
  SM_Tote_Stack_01: [0.614, 0.422, 1.052],
  SM_TowelRadiator_01: [0.526, 0.137, 1.2],
  SM_Transformer_01: [0.539, 0.382, 0.63],
  SM_TrashBin_Wheeled_01: [0.62, 0.748, 1],
  SM_TrashCan_Steel_01: [0.503, 0.476, 0.707],
  SM_TroubleLight_01: [0.425, 0.125, 0.191],
  SM_UtilityKnife_01: [0.185, 0.045, 0.039],
  SM_Vanity_Sink_01: [0.76, 0.595, 0.901],
  SM_VFD_01: [0.25, 0.214, 0.45],
  SM_WalkIn_StripCurtain_01: [0.86, 0.075, 1.95],
  SM_WallOven_Double_01: [0.6, 0.554, 1.204],
  SM_WasherDryer_Stacked_01: [0.7, 0.75, 1.92],
  SM_WaterHeater_Electric_01: [0.675, 0.653, 1.51],
  SM_WaterHeater_Gas_01: [0.79, 0.672, 1.614],
  SM_WaterHeater_Tankless_01: [0.382, 0.293, 0.606],
  SM_WaterMeter_01: [0.25, 0.12, 0.224],
  SM_WaterSoftener_01: [0.785, 0.47, 1.2],
  SM_Welder_MIG_01: [0.606, 0.865, 0.89],
  SM_Welder_Stick_01: [0.36, 0.51, 0.421],
  SM_WeldingHelmet_01: [0.26, 0.306, 0.32],
  SM_WeldingTable_01: [1.2, 0.6, 0.852],
  SM_Wheelbarrow_01: [0.69, 1.481, 0.656],
  SM_Workbench_Backboard_01: [1.8, 0.697, 1.6],
  SM_Workbench_Steel_01: [1.51, 0.613, 0.9],
  SM_WorkGloves_01: [0.222, 0.238, 0.08],
  SM_WorkLight_01: [0.649, 0.57, 1.519],
  SM_Wrench_Combo_01: [0.195, 0.062, 0.022],
  Table_Cafe_Round_01: [0.8, 0.8, 0.75],
  Table_Promo_Tiered_01: [1.2, 0.8, 0.95],
  TimeClock_Wall_01: [0.37, 0.117, 0.4],
  ToolChest_Roller_01: [0.692, 0.472, 0.862],
  TrashRecycle_Station_01: [1, 0.583, 1.1],
  VendingMachine_Drink_01: [0.95, 0.863, 1.83],
  Workbench_Wood_01: [1.8, 0.644, 0.9],
  SM_KitTop_20: [2, 0.64, 0.08],
  'SM_Shelving_HD_Loaded_01*1.5': [2.745, 0.915, 2.7]
};

// a piece's name is a text of its own: piece.hn_ and the words
function nm(en) {
  return tl('piece.hn_' + en.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''));
}

var FACE = { s: [0, 1], n: [0, -1], b: [1, 0], k: [-1, 0] };
var TURN = { s: 0, b: Math.PI / 2, n: Math.PI, k: -Math.PI / 2 };

// goods standing on a piece of width w and depth d are spread evenly along it, each as big as asked for but no bigger than
// its share, so none overlaps its neighbour or hangs off the piece. A good is [model, along, out, scale, height]
function spread(on, w, d) {
  return on.map(function (g, i) {
    var s = SZ[g[0].replace(/^pw\//, '').replace(/%.*$/, '')];
    var k = g[3] || 1;
    if (s) k = Math.min(k * 1.3, 0.96 * w / on.length / (s[0] * PW), 0.96 * d / (s[1] * PW));
    return [g[0], -w / 2 + w * (i + 0.5) / on.length, g[2] ? Math.max(-d / 4, Math.min(d / 4, g[2])) : 0, k, g[4]];
  });
}

// the same for a piece placed with pw(): goods in the form pw wants, [model, along, out, turn, height, scale]
function onTop(base, on) {
  var s = SZ[base];
  return spread(on, s[0] * PW, s[1] * PW).map(function (g) { return [g[0], g[1], g[2], 0, g[4] === undefined ? s[2] * PW : g[4], g[3]]; });
}

// A run of pieces facing `face`, from `from` along the wall: their backs on `line` (their middles with d.mid). A piece
// is [name, model, options]: s the places to look at it (1 at its front, 2 on both sides, 0 none; the run's own default
// is d.s, else 1), on goods standing on it [model, along, out, scale, height], top models standing on it [model], gap
// before it, n copies side by side, y raised
function strip(face, line, from, list, d) {
  d = d || {};
  var f = FACE[face];
  var vert = f[0] !== 0;
  var at = from;
  return list.map(function (e) {
    var o = e[2] || {};
    var s = SZ[e[1]];
    if (!s) throw new Error('no size for ' + e[1]);
    var w = s[0] * PW * (o.n || 1);
    var dp = s[1] * PW;
    at += o.gap !== undefined ? o.gap : d.gap || 0;
    var mid = at + w / 2;
    at += w;
    var back = d.mid ? 0 : dp / 2;
    var x = vert ? line + f[0] * back : mid;
    var z = vert ? mid : line + f[1] * back;
    var po = { spots: o.s !== undefined ? o.s : d.s !== undefined ? d.s : 1 };
    if (o.n) po.n = o.n;
    if (o.y) po.y = o.y;
    if (o.on) po.on = (o.free ? o.on : spread(o.on, s[0] * PW, dp)).map(function (g) { return [g[0], g[1], g[2], 0, g[4] === undefined ? s[2] * PW : g[4], g[3] || 1]; });
    var u = up(nm(e[0]), pw(e[1], x, z, face, po));
    (o.top || []).forEach(function (t) {
      u.piece.push({ m: 'pw/' + t[0], x: x, z: z, r: TURN[face], k: t[1] || 1, y: s[2] * PW, flat: 1 });
    });
    u.at = { x: x, z: z, face: face, h: s[2] * PW, w: w, d: dp };
    return u;
  });
}

// models standing on a piece of a strip, each [model, along the run, out toward the front, scale]
function tools(base, name, list, y) {
  var a = base.at;
  var f = FACE[a.face];
  var sp = spread(list.map(function (t) { return ['pw/' + t[0], 0, t[2], t[3]]; }), a.w, a.d);
  return up.apply(null, [nm(name)].concat(list.map(function (t, i) {
    t = [t[0], sp[i][1], sp[i][2], sp[i][3], t[4]];
    var x = f[0] ? a.x + f[0] * (t[2] || 0) : a.x + t[1];
    var z = f[0] ? a.z + t[1] : a.z + f[1] * (t[2] || 0);
    return { m: 'pw/' + t[0], x: x, z: z, r: t[4] === undefined ? TURN[a.face] : t[4], k: t[3] || 1, y: y === undefined ? a.h : y, flat: 1 };
  })));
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
// a model that takes no room of its own and may hang in the air: a lamp
function hang(ref, x, z, r, y, k) {
  return { m: ref.indexOf('/') > 0 ? ref : 'pw/' + ref, x: x, z: z, r: r || 0, k: k || 1, y: y, flat: 1 };
}
function floor(x0, x1, z0, z1, finish) {
  return { poly: rbox(x0, x1, z0, z1, 0.5), finish: finish };
}
// a piece of one model standing at a place
function put(name, ref, x, z, face, o) {
  return up(nm(name), pw(ref, x, z, face, o));
}
// a show piece on a table
function plinth(name, table, x, z, face, goods) {
  return up.apply(null, [nm(name), { sign: 'gold' }, pw(table, x, z, face, { spots: 0 })].concat(goods.map(function (g) {
    return { m: 'pw/' + g[0] + GOLD, x: x + (g[1] || 0), z: z + (g[2] || 0), r: TURN[face], k: g[3] || 1, y: 0.45, flat: 1 };
  })));
}
// a show piece on a pallet, raised to the pallet's top: n pallets side by side
function dais(name, ref, x, z, o) {
  return up(nm(name), { sign: 'gold' }, pw('Pallet_01', x, z, 's', { spots: 0, n: o.n }), { m: 'pw/' + ref + GOLD, x: x, z: z, r: TURN[o.face || 's'], k: o.k, y: 0.061, flat: 1 });
}
// a floor piece of one or more entries
function floorSet(name, list) {
  return up.apply(null, [nm(name)].concat(list));
}

// goods of the benches: on a bench top at 0.45
var BT = 0.45;
// the show pieces are tinted gold
var GOLD = '%=gold';

var AREAS = {};

// The hall's seven bays stand side by side, each 4.4 wide with an aisle between, from the tall racking at the back to the
// front aisle. Every bay is laid out on its own: rows across, columns down the sides, showrooms and islands. Lawn and
// Garden has its bay in the garden center
var BX = [-17.8, -12.6, -7.4, -2.2, 3.0, 8.2, 13.4];
var BZ0 = -23.2;
var BZF = -11.2;
var LX = -25.0;
var LZ0 = -16.8;
var LZF = -8.6;
// the sales floor is one sealed concrete for every department, so the bays are told apart by their fixtures, goods and signs;
// the garden centre outside is paved the same
var BAYC = { lawn: 0x8f949d };

// the rows of a bay run across it: the back wall, then a row about every 1.5 further front
var R0 = BZ0 + 0.06;
var R1 = BZ0 + 2.9;
var R2 = BZ0 + 5.6;
var R3 = BZ0 + 8.3;

// what every bay ends with: the hanging sign, the floor lights, a feature on the floor and the golden show piece; then the
// mats and small things at the front; then the clerk and the second clerk
function area(x0, z0, z1, finish, ups) {
  return {
    cx: x0 + 2.2, cz: (z0 + z1) / 2, vacant: [x0, x0 + 4.4, z0, z1], sign: [x0 + 2.2, z1 - 0.7, 1.9],
    floor: finish ? [floor(x0, x0 + 4.4, z0, z1, finish)] : [], ups: ups
  };
}
function mat(x0, z1) {
  return put('Shop mat', 'SM_FloorMat_01', x0 + 2.2, z1 - 0.25, 's', { spots: 0 });
}
function bin(x0, z1, dx) {
  return put('Steel bin', 'SM_TrashCan_Steel_01', x0 + dx, z1 - 0.3, 's', { spots: 0 });
}
// the goods of a piece: the model with where it lies, how far toward the front, how big and how high (the bench top by default)
function g(model, along, out, k, y) {
  return ['pw/' + model, along, out, k, y === undefined ? BT : y];
}

// Hand tools: pegboard walls and tall cabinets along the back, a row of benches with the tools laid out, a row of
// roller chests, and a clamp bench by the front
var H = BX[0];
var ha0 = strip('s', R0, H + 0.04, [
  ['Tall tool cabinet', 'GarageCab_Tall_05'],
  ['Tool wall', 'SM_Workbench_Backboard_01', { gap: 0.03, on: [g('SM_Hammer_Claw_01', 0, 0, 5)] }],
  ['Wrench wall', 'SM_Workbench_Backboard_01', { gap: 0.03, on: [g('SM_Wrench_Combo_01', 0, 0.05, 5), g('SM_Ratchet_01', 0, 0.05, 3)] }],
  ['Saw wall', 'SM_Workbench_Backboard_01', { gap: 0.03, on: [g('SM_HandSaw_01', 0, 0.0, 3)] }],
  ['Pliers wall', 'SM_Workbench_Backboard_01', { gap: 0.03, on: [g('SM_Pliers_01', 0, 0.05, 4.6), g('SM_Pliers_Locking_01', 0, 0.05, 4.4)] }],
  ['Second tool cabinet', 'GarageCab_Tall_05', { gap: 0.03 }]
]);
var ha1 = strip('s', R2, H + 0.3, [
  ['Roller chest', 'ToolChest_Roller_01', { n: 2 }],
  ['Chest with top box', 'ToolChest_Roller_01', { gap: 0.2, n: 2, top: [['SM_ToolChest_Top_01', 1.6]] }],
  ['Chest stack', 'SM_ToolChest_Stack_01', { gap: 0.2, n: 2 }],
  ['Chest and drill', 'ToolChest_Roller_01', { gap: 0.2, n: 2, on: [g('SM_Drill_Cordless_01', 0, 0, 3, 0.431)] }],
  ['Tote island', 'SM_Tote_Stack_01', { gap: 0.2 }]
], { s: 1 });
var hb = strip('s', R1, H + 0.3, [
  ['Wrench bench', 'SM_Workbench_Steel_01'],
  ['Saw bench', 'Workbench_Wood_01', { gap: 0.5 }],
  ['Measuring bench', 'SM_Workbench_Steel_01', { gap: 0.5 }]
]);
var hf = strip('s', R3, H + 0.3, [['Clamp bench', 'Workbench_Wood_01']]);
var hand2 = [hb[0], tools(hb[0], 'Screwdriver set', [['SM_SocketSet_Case_01', 0, 0, 2.2], ['SM_Screwdriver_Phillips_01', 0, 0, 4.6], ['SM_File_01', 0, 0, 3]]),
  hb[1], tools(hb[1], 'Hex keys and pry bar', [['SM_HexKeys_01', 0, 0, 5], ['SM_PryBar_01', 0, 0, 2.2]]),
  hb[2], tools(hb[2], 'Tape and level', [['SM_TapeMeasure_01', 0, 0, 5], ['SM_Level_Box_01', 0, 0, 2]]),
  tools(hf[0], 'Square and clamps', [['SM_Square_Framing_01', 0, 0, 1.3], ['SM_Clamp_C_01', 0, 0, 3.6], ['SM_Clamp_Bar_01', 0, 0, 2]])];
AREAS.hand = area(H, BZ0, BZF, null, compose([
  ha0.concat(hf),
  ha1,
  hand2,
  [SIGN, put('Wood sawhorse', 'SM_Sawhorse_Wood_01', H + 3.5, R3 + 0.4, 's', { spots: 0 }), lights([[H + 1.1, BZ0 + 3.6], [H + 3.3, BZ0 + 9.0]]),
    floorSet('Tool trolley', [pw('ToolChest_Roller_01', H + 0.6, R3 + 0.5, 's', { spots: 0 }), { m: 'pw/SM_ToolChest_Top_01', x: H + 0.6, z: R3 + 0.5, r: 0, y: 0.431, flat: 1 }]),
    dais('Golden tool chest', 'SM_ToolChest_Stack_01', H + 2.3, R3 + 0.9, { k: 1.4 })],
  [mat(H, BZF), put('Rolling stool', 'ShopStool_Rolling_01', H + 1.6, BZF - 0.4, 's', { spots: 0 }), bin(H, BZF, 4.0), put('Buckets', 'SM_Bucket_01', H + 0.5, BZF - 0.3, 's', { spots: 0 })],
  [staff('Tool clerk', H + 3.4, BZF - 1.3, 'b'), HELP]
]));

// Paint: a wall of colour chips over the back shelving, then four tables with big cans of every colour, pallets of cans,
// and the drop cloths, trays and ladder by the front
var P = BX[1];
var CAN = { red: 'e0483f', blue: '3f6fe0', yellow: 'f0c92e', green: '3fb35a', orange: 'f08a2e', purple: '9a5ad6', white: 'f4f1ea', teal: '2fb5b0' };
function can(c, along, out, k, y) {
  return ['pw/PaintCan_01%=' + CAN[c], along, out, k, y === undefined ? BT : y];
}
var chips = [];
['red', 'orange', 'yellow', 'green', 'teal', 'blue', 'purple', 'white'].forEach(function (c, i) {
  chips.push(det(P + 0.1 + i * 0.52, P + 0.58 + i * 0.52, BZ0 - 0.02, BZ0 + 0.04, 1.0, 1.5, parseInt(CAN[c], 16)));
});
var pa0 = strip('s', R0, P + 0.04, [
  ['Paint shelf one', 'SM_Shelving_HD_Loaded_01'],
  ['Paint shelf two', 'SM_Shelving_HD_Loaded_01', { gap: 0.04 }],
  ['Paint shelf three', 'SM_Shelving_HD_Loaded_01', { gap: 0.04 }],
  ['Paint shelf four', 'SM_Shelving_HD_Loaded_01', { gap: 0.04 }],
  ['Paint cabinet', 'GarageCab_Tall_05', { gap: 0.04 }]
]);
var pa1 = strip('s', R1, P + 0.12, [
  ['Mixing bench', 'Workbench_Wood_01', { on: [can('white', -0.28, 0, 3), ['pw/SM_PaintCan_Open_01', 0, 0, 3.2, BT], g('SM_PaintBrush_01', 0.28, 0.05, 3.6)] }],
  ['Red paint table', 'Workbench_Wood_01', { gap: 0.15, on: [can('red', -0.28, 0, 3), can('red', 0, 0, 3), can('orange', 0.28, 0, 3)] }],
  ['Blue paint table', 'Workbench_Wood_01', { gap: 0.15, on: [can('blue', -0.28, 0, 3), can('teal', 0, 0, 3), can('blue', 0.28, 0, 3)] }],
  ['Yellow paint table', 'Workbench_Wood_01', { gap: 0.15, on: [can('yellow', -0.28, 0, 3), can('yellow', 0, 0, 3), can('green', 0.28, 0, 3)] }]
]);
var pa2 = strip('s', R2, P + 0.2, [
  ['Roller bench', 'SM_Workbench_Steel_01', { on: [g('SM_PaintRoller_01', -0.18, 0, 3), g('SM_PaintBrush_01', 0.2, 0, 3.6)] }],
  ['Tray sawhorse', 'SM_Sawhorse_Folding_01', { gap: 0.5, on: [g('SM_PaintTray_01', 0, 0, 2.2, 0.38)] }],
  ['Drop cloth totes', 'SM_Tote_Stack_01', { gap: 0.5, n: 2 }],
  ['Step ladder', 'SM_StepLadder_01', { gap: 0.5 }]
], { s: 1 });
var pa3 = strip('s', R3, P + 0.2, [
  ['Purple can pallet', 'Pallet_01', { free: true, on: [can('purple', -0.15, -0.09, 2.4, 0.061), can('purple', 0.15, -0.09, 2.4, 0.061), can('purple', 0, 0.12, 2.4, 0.061)] }],
  ['Green can pallet', 'Pallet_01', { gap: 0.3, free: true, on: [can('green', -0.15, -0.09, 2.4, 0.061), can('green', 0.15, -0.09, 2.4, 0.061), can('green', 0, 0.12, 2.4, 0.061)] }],
  ['Orange can pallet', 'Pallet_01', { gap: 0.3, free: true, on: [can('orange', -0.15, -0.09, 2.4, 0.061), can('orange', 0.15, -0.09, 2.4, 0.061), can('orange', 0, 0.12, 2.4, 0.061)] }]
], { s: 1 });
AREAS.paint = area(P, BZ0, BZF, null, compose([
  [up.apply(null, [nm('Color wall')].concat(chips)), pa0[0], pa0[1], pa0[2], pa0[3], pa0[4], pa1[0]],
  [pa1[1], pa1[2], pa1[3], pa2[0], pa2[1]],
  [pa2[2], pa2[3], pa3[0], pa3[1], pa3[2], put('Caulk bench', 'Workbench_Wood_01', P + 3.6, R3 + 0.2, 's', { spots: 1, on: [g('SM_CaulkGun_01', -0.2, 0, 3), g('SM_DuctTape_01', 0.2, 0, 3.4)] }),
    put('Safety bench', 'SM_Workbench_Steel_01', P + 3.6, R2 + 1.0, 's', { spots: 0, on: [g('SM_WorkGloves_01', -0.25, 0, 3), g('SM_SafetyGlasses_01', 0, 0, 3.4), g('SM_EarMuffs_01', 0.25, 0, 2.6)] })],
  [SIGN, put('Rag can', 'SM_OilyRagCan_01', P + 4.0, R3 + 1.0, 's', { spots: 0 }), lights([[P + 1.1, BZ0 + 3.6], [P + 3.3, BZ0 + 9.0]]),
    floorSet('Extra ladder', [pw('SM_StepLadder_01', P + 4.0, R2 + 0.2, 's', { spots: 0 })]),
    plinth('Golden paint can', 'Workbench_Wood_01', P + 2.3, R3 + 1.6, 's', [['SM_PaintCan_Open_01', 0, 0, 4]])],
  [mat(P, BZF), put('Second rag can', 'SM_OilyRagCan_01', P + 4.0, BZF - 0.3, 's', { spots: 0 }), bin(P, BZF, 0.4), put('Paint buckets', 'SM_Bucket_01', P + 1.4, BZF - 0.3, 's', { spots: 0 })],
  [staff('Paint clerk', P + 0.7, BZF - 1.3, 'b'), HELP]
]));

// Plumbing and heating: water heaters and boilers across the back, radiators in a row in front of them, pipe racks down the
// west side, valve, trap and meter tables down the east side, and the pumps and tanks on the floor in front
var U = BX[2];
var pl0 = strip('s', R0, U + 0.05, [
  ['Gas water heater', 'SM_WaterHeater_Gas_01'],
  ['Electric water heater', 'SM_WaterHeater_Electric_01', { gap: 0.2 }],
  ['Tankless heaters', 'SM_WaterHeater_Tankless_01', { gap: 0.2, n: 2 }],
  ['Gas boiler', 'SM_Boiler_Floor_Gas_01', { gap: 0.2 }],
  ['Oil boiler', 'SM_Boiler_Floor_Oil_01', { gap: 0.2 }],
  ['Indirect tank', 'SM_IndirectTank_01', { gap: 0.2 }],
  ['Buffer tank', 'SM_Tank_Buffer_01', { gap: 0.2 }]
]);
var pl1 = strip('s', R1, U + 0.1, [
  ['Panel radiators', 'SM_Radiator_Panel_01', { n: 2 }],
  ['Column radiators', 'SM_Radiator_Column_01', { gap: 0.15, n: 2 }],
  ['Towel radiators', 'SM_TowelRadiator_01', { gap: 0.15, n: 3 }],
  ['Wall boilers', 'SM_Boiler_Wall_01', { gap: 0.15, n: 3 }],
  ['Pressure tank', 'SM_PressureTank_01', { gap: 0.15 }]
]);
var pl2 = strip('s', R2, U + 0.1, [
  ['Copper pipe rack', 'SM_Pipe_Rack_01', { free: true, on: [['pw/SM_Copper60_Straight_20', 0, 0, 0.65, 0.4], ['pw/SM_Copper60_Straight_20', 0, -0.07, 0.65, 0.45], ['pw/SM_Copper60_Straight_20', 0, 0.07, 0.65, 0.45]] }],
  ['Drain pipe rack', 'SM_Pipe_Rack_01', { gap: 0.1, free: true, on: [['pw/SM_Drain_Straight_20', 0, -0.05, 0.65, 0.4], ['pw/SM_Drain_Straight_20', 0, 0.07, 0.65, 0.45]] }],
  ['Blue coil table', 'SM_Workbench_Steel_01', { gap: 0.1, on: [['pw/SM_PEX_Coil_Blue', 0, 0, 2.4, BT]] }],
  ['Valve table', 'SM_Workbench_Steel_01', { gap: 0.1, on: [['pw/SM_Copper60_Valve_Ball', 0, 0, 4.4, BT], ['pw/SM_Copper60_Gauge_Pressure', 0, 0, 3.6, BT]] }]
], { s: 1 });
var pl3 = strip('s', R3, U + 0.3, [
  ['Trap table', 'Workbench_Wood_01', { on: [['pw/SM_Drain_PTrap', 0, 0, 3, BT]] }],
  ['Meter bench', 'SM_Workbench_Steel_01', { gap: 0.2, on: [['pw/SM_GasMeter_01', 0, 0, 3, BT], ['pw/SM_WaterMeter_01', 0, 0, 3.4, BT]] }],
  ['Red coil table', 'SM_Workbench_Steel_01', { gap: 0.2, on: [['pw/SM_PEX_Coil_Red', 0, 0, 2.4, BT]] }]
], { s: 1 });
AREAS.plumb = area(U, BZ0, BZF, null, compose([
  pl0,
  pl1,
  pl2.concat(pl3),
  [SIGN, put('Water softener', 'SM_WaterSoftener_01', U + 3.6, R3 + 0.9, 's', { spots: 0 }), lights([[U + 1.1, BZ0 + 3.6], [U + 3.3, BZ0 + 9.0]]),
    floorSet('Pump and tank', [pw('SM_Pump_Inline_Vertical_01', U + 2.0, R3 + 0.9, 's', { spots: 0 }), pw('SM_ExpansionTank_01', U + 2.5, R3 + 0.9, 's', { spots: 0 })]),
    dais('Golden water heater', 'SM_WaterHeater_Gas_01', U + 2.3, R3 + 1.6, { k: 1 })],
  [mat(U, BZF), put('Sump pump', 'SM_SumpPump_01', U + 4.0, BZF - 0.4, 's', { spots: 0 }), bin(U, BZF, 0.4), put('Plumber bucket', 'SM_Bucket_01', U + 1.4, BZF - 0.3, 's', { spots: 0 })],
  [staff('Plumbing clerk', U + 0.7, BZF - 1.3, 'b'), HELP]
]));

// Electrical and lighting: a wall of mesh panels with breaker boxes and meters hung on them, a showroom row of lamps and
// fixtures, cable and conduit on pallets down the west side and signs, alarms and outlets on benches down the east side
var E = BX[3];
function mesh(name, gap, goods) {
  return [name, 'SM_MeshPanel_10', { gap: gap, on: goods }];
}
var el0 = strip('s', R0, E + 0.05, [
  mesh('Breaker panel', 0, [['pw/SM_Panel_Main_01', 0, 0, 2.4, 0.35]]),
  mesh('Open panel', 0.1, [['pw/SM_Panel_Main_01_Open', 0, 0, 2, 0.35]]),
  mesh('Sub panels', 0.1, [['pw/SM_SubPanel_01', -0.1, 0, 2.4, 0.45], ['pw/SM_Disconnect_01', 0, 0, 1.8, 0.4]]),
  mesh('Control panel', 0.1, [['pw/SM_ControlPanel_01', 0, 0, 1.7, 0.3]]),
  mesh('Drives and meters', 0.1, [['pw/SM_VFD_01', -0.1, 0, 2.2, 0.4], ['pw/SM_MeterBase_01', 0.14, 0, 2.4, 0.3]]),
  mesh('Disconnects', 0.1, [['pw/SM_Disconnect_AC_01', -0.1, 0, 3, 0.45], ['pw/SM_JunctionBox_01', 0, 0, 2.2, 0.45]]),
  mesh('Transformer panel', 0.1, [['pw/SM_Transformer_01', 0, 0, 1.6, 0.25]])
]);
var el1 = [
  up(nm('Floor lamps'), pw('Pallet_01', E + 0.5, R1 + 0.5, 's', { spots: 1 }), { m: 'furn/lampRoundFloor', x: E + 0.38, z: R1 + 0.5, r: 0, k: 1.5, y: 0.06, flat: 1 }, { m: 'furn/lampSquareFloor', x: E + 0.64, z: R1 + 0.5, r: 0, k: 1.5, y: 0.06, flat: 1 }),
  up(nm('Table lamps'), pw('Table_Promo_Tiered_01', E + 1.5, R1 + 0.5, 's', { spots: 1 }), { m: 'furn/lampRoundTable', x: E + 1.35, z: R1 + 0.45, r: 0, k: 1.4, y: 0.47, flat: 1 }, { m: 'furn/lampSquareTable', x: E + 1.65, z: R1 + 0.45, r: 0, k: 1.4, y: 0.47, flat: 1 }),
  up(nm('Pendant lights'), pw('Workbench_Wood_01', E + 2.6, R1 + 0.5, 's', { spots: 1, on: onTop('Workbench_Wood_01', [['pw/SM_PendantLight_01', 0, 0, 1.2, BT], ['pw/SM_PendantLight_Trio_01', 0, 0, 0.7, BT]]) })),
  up(nm('Shop lights'), pw('SM_Sawhorse_Wood_01', E + 3.5, R1 + 0.5, 's', { spots: 1, on: onTop('SM_Sawhorse_Wood_01', [['pw/SM_Light_Shop_01', 0, 0, 0.7, 0.38]]) })),
  up(nm('High bay lights'), pw('Pallet_01', E + 4.05, R1 + 0.5, 's', { spots: 1, on: onTop('Pallet_01', [['pw/SM_Light_HighBay_01', 0, 0, 1.4, 0.061], ['pw/SM_Light_HighBay_01', 0, 0, 1.4, 0.061]]) }))
];
var el2 = strip('s', R2, E + 0.1, [
  ['Conduit rack', 'SM_Pipe_Rack_01', { free: true, on: [['pw/SM_Conduit_Straight_20', 0, 0, 0.65, 0.4], ['pw/SM_Conduit_Straight_20', 0, 0.07, 0.65, 0.45], ['pw/SM_Conduit_Straight_20', 0, -0.07, 0.65, 0.45]] }],
  ['Cable tray stack', 'Pallet_01', { gap: 0.1, free: true, on: [['pw/SM_CableTray_Straight_20', 0, 0, 0.6, 0.061], ['pw/SM_CableTray_Straight_20', 0, 0, 0.6, 0.16]] }],
  ['Safety bench', 'SM_Workbench_Steel_01', { gap: 0.1, on: [['pw/SM_ExitSign_01', -0.25, 0, 4, BT], ['pw/SM_FireExtinguisher_01', 0, 0, 3, BT], ['pw/SM_FireAlarm_HornStrobe_01', 0.25, 0, 4, BT]] }],
  ['Outlet bench', 'Workbench_Wood_01', { gap: 0.1, on: [['pw/SM_Outlet_Box_Surface_01', -0.28, 0, 5, BT], ['pw/SM_LightSwitch_01', 0, 0, 5, BT], ['pw/SM_Outlet_01', 0.28, 0, 5, BT]] }],
  ['Emergency lights', 'SM_Workbench_Steel_01', { gap: 0.1, on: [['pw/SM_Light_Emergency_01', -0.15, 0, 3, BT], ['pw/SM_Light_Caged_Wall_01', 0.2, 0, 4, BT]] }]
], { s: 1 });
var el3 = strip('s', R3, E + 0.4, [
  ['Transformer pallet', 'Pallet_01', { free: true, on: [['pw/SM_Transformer_01', -0.12, 0, 1, 0.061], ['pw/SM_Disconnect_01', 0.2, 0, 1.6, 0.061]] }],
  ['Caged lights', 'SM_Workbench_Steel_01', { gap: 0.3, on: [['pw/SM_Light_Caged_01', -0.2, 0, 4, BT], ['pw/SM_Light_Strip_4ft_01', 0.12, 0, 1, BT]] }]
], { s: 1 });
AREAS.elec = area(E, BZ0, BZF, null, compose([
  el0,
  el1,
  el2.concat(el3),
  [SIGN, put('Spare lamp', 'SM_WorkLight_01', E + 3.9, R3 + 0.9, 's', { spots: 0 }), lights([[E + 1.1, BZ0 + 3.6], [E + 3.3, BZ0 + 9.0]]),
    floorSet('Work lights', [pw('SM_WorkLight_01', E + 3.3, R3 + 0.9, 's', { spots: 0 })]),
    plinth('Golden lamp', 'Table_Promo_Tiered_01', E + 2.3, R3 + 1.6, 's', [['SM_PendantLight_01', 0, 0, 1.4]])],
  [mat(E, BZF), put('Trouble lights', 'SM_TroubleLight_01', E + 4.0, BZF - 0.3, 's', { spots: 0 }), bin(E, BZF, 0.4), put('Meter base', 'SM_MeterBase_01', E + 1.4, BZF - 0.3, 's', { spots: 0 })],
  [staff('Electrical clerk', E + 0.7, BZF - 1.3, 'b'), HELP]
]));

// Power tools: the big stationary machines in a row along the back, a row of benches with the hand-held power tools, and
// two columns facing each other down the front for the engines and heaters
var O = BX[4];
var po0 = strip('s', R0, O + 0.05, [
  ['Miter saw station', 'SM_MiterSaw_Stand_01'],
  ['Table saw', 'SM_TableSaw_01', { gap: 0.12 }],
  ['Band saw', 'SM_BandSaw_01', { gap: 0.12 }],
  ['Drill press', 'SM_DrillPress_Floor_01', { gap: 0.12 }],
  ['Grinder stand', 'SM_BenchGrinder_Stand_01', { gap: 0.12 }],
  ['Metal lathe', 'SM_Lathe_Metal_01', { gap: 0.12 }],
  ['Dust collector', 'SM_DustCollector_01', { gap: 0.12 }]
]);
var po1 = strip('s', R1, O + 0.12, [
  ['Drill bench', 'SM_Workbench_Steel_01', { on: [g('SM_Drill_Cordless_01', -0.2, 0, 3.4), g('SM_Jigsaw_01', 0.2, 0, 3.2)] }],
  ['Saw bench', 'Workbench_Wood_01', { gap: 0.15, on: [g('SM_CircularSaw_01', -0.2, 0, 3), g('SM_ChopSaw_01', 0.22, 0, 1.9)] }],
  ['Sander bench', 'SM_Workbench_Steel_01', { gap: 0.15, on: [g('SM_Sander_Orbital_01', -0.2, 0, 3.4), g('SM_BeltSander_Bench_01', 0.2, 0, 1.8)] }],
  ['Grinder bench', 'Workbench_Wood_01', { gap: 0.15, on: [g('SM_AngleGrinder_01', -0.25, 0, 3), g('SM_BenchGrinder_01', 0.2, 0, 2)] }],
  ['Air compressor', 'SM_Compressor_Pancake_01', { gap: 0.15 }]
], { s: 1 });
var po2 = strip('s', R2, O + 0.1, [
  ['Generator', 'SM_Generator_Portable_01'],
  ['Pressure washer', 'SM_PressureWasher_01', { gap: 0.15 }],
  ['Shop vac', 'SM_ShopVac_Drum_01', { gap: 0.15 }],
  ['Torpedo heater', 'SM_Heater_Torpedo_01', { gap: 0.15 }],
  ['Wire welder', 'SM_Welder_MIG_01', { gap: 0.15 }],
  ['Shop press', 'SM_ShopPress_01', { gap: 0.15 }],
  ['Drum fan', 'SM_FloorFan_Drum_01', { gap: 0.15 }]
], { s: 1 });
AREAS.power = area(O, BZ0, BZF, null, compose([
  po0,
  po1,
  po2,
  [SIGN, put('Roller chest', 'ToolChest_Roller_01', O + 3.5, R3 + 0.9, 's', { spots: 0 }), lights([[O + 1.1, BZ0 + 3.6], [O + 3.3, BZ0 + 9.0]]),
    floorSet('Anvil', [pw('SM_Anvil_Stump_01', O + 1.3, R3 + 0.9, 's', { spots: 0 })]),
    dais('Golden drill press', 'SM_DrillPress_Floor_01', O + 2.3, R3 + 1.6, { k: 1.3 })],
  [mat(O, BZF), bin(O, BZF, 4.0), put('Rolling stool', 'ShopStool_Rolling_01', O + 0.6, BZF - 0.4, 's', { spots: 0 }), put('Rag can', 'SM_OilyRagCan_01', O + 1.4, BZF - 0.3, 's', { spots: 0 })],
  [staff('Power tool clerk', O + 0.7, BZF - 1.3, 'b'), HELP]
]));

// Kitchen and bath: a model kitchen down the west wall with cabinets over it, a bathroom down the east wall, the kitchen
// island and its stools in the middle, and the fridge and the washer and dryer across the back
var K = BX[5];
var ki = strip('s', R0, K + 0.1, [
  ['Tall fridge cabinet', 'SM_KitCab_Tall_Fridge_10'],
  ['Base cabinets', 'SM_KitCab_Base_Door_10', { gap: 0.03, n: 2, top: [['SM_KitTop_20']] }],
  ['Sink cabinet', 'SM_KitCab_Base_Sink_10', { gap: 0.03, top: [['SM_KitTop_Sink_10']], on: [['pw/SM_Faucet_PullDown_01', 0, 0, 0.7, 0.48]] }],
  ['Gas range', 'SM_Range_Gas_01', { gap: 0.03 }],
  ['Dishwasher', 'SM_Dishwasher_Steel_01', { gap: 0.03 }]
], { s: 1 });
var kwx = ki[1].at.x - ki[1].at.w / 2 + 0.75;
var wallcab = put('Wall cabinets', 'SM_KitCab_Wall_Door_10', kwx, R0 + 0.15, 's', { spots: 0, y: 0.78, n: 3 });
var hood = put('Range hood', 'SM_RangeHood_Chimney_075', ki[3].at.x, R0 + 0.2, 's', { spots: 0, y: 0.78 });
var ba = strip('s', R1, K + 0.2, [
  ['Alcove bathtub', 'SM_Bathtub_Alcove_01'],
  ['Vanity and sink', 'SM_Vanity_Sink_01', { gap: 0.2 }],
  ['Toilets', 'SM_Toilet_01', { gap: 0.2, n: 2 }],
  ['Shower stall', 'SM_Shower_Tray_01', { gap: 0.2 }]
], { s: 1 });
var shower = up(nm('Shower stall'), pw('SM_Shower_Tray_01', ba[3].at.x, ba[3].at.z, 's', { spots: 1 }), pw('SM_Shower_Screen_01', ba[3].at.x, ba[3].at.z - 0.27, 's', { spots: 0 }));
var mirror = up(nm('Mirror and towel radiator'), pw('SM_MirrorCabinet_01', ba[1].at.x, R1 + 0.04, 's', { spots: 0, y: 0.8 }), pw('SM_TowelRadiator_01', ba[3].at.x + 0.55, R1 + 0.1, 's', { spots: 0, y: 0.1 }));
var kb = [
  put('Kitchen island', 'SM_KitIsland_01', K + 1.0, R2 + 0.3, 's', { spots: 1 }),
  put('Bar stools', 'SM_BarStool_Swivel_01', K + 1.0, R2 + 0.95, 's', { spots: 0, n: 3 }),
  put('Faucet table', 'Table_Promo_Tiered_01', K + 2.5, R2 + 0.3, 's', { spots: 1, on: onTop('Table_Promo_Tiered_01', [['pw/SM_Faucet_Gooseneck_01', 0, 0, 3, 0.95], ['pw/SM_Faucet_Bridge_01', 0, 0, 3, 0.95], ['pw/SM_Faucet_Low_01', 0, 0, 3, 0.95]]) }),
  put('Sink bench', 'Workbench_Wood_01', K + 3.5, R2 + 0.3, 's', { spots: 1, on: onTop('Workbench_Wood_01', [['pw/SM_Sink_Farmhouse_01', 0, 0, 1.4, BT], ['pw/SM_Faucet_Wall_01', 0, 0, 2.2, BT]]) }),
  put('Door fridge', 'SM_Fridge_FrenchDoor_01', K + 3.4, R0 + 0.3, 's', { spots: 1 }),
  put('Washer and dryer', 'SM_WasherDryer_Stacked_01', K + 4.0, R0 + 0.3, 's', { spots: 1 }),
  up(nm('Runner rug'), rug(K + 1.6, K + 3.6, R3 + 0.2, R3 + 0.7, 0xc9503f))
];
AREAS.kbath = area(K, BZ0, BZF, null, compose([
  [ki[0], ki[1], ki[2], ki[3], ki[4], wallcab, hood],
  [ba[0], ba[1], ba[2], shower, mirror],
  kb,
  [SIGN, put('Wall oven', 'SM_WallOven_Double_01', K + 3.9, R3 + 1.0, 's', { spots: 0 }), lights([[K + 1.1, BZ0 + 3.6], [K + 3.3, BZ0 + 9.0]]),
    floorSet('Corner cabinet', [pw('SM_KitCab_Base_Corner_10', K + 0.7, R3 + 1.1, 's', { spots: 0 })]),
    plinth('Golden faucet', 'Workbench_Wood_01', K + 2.3, R3 + 1.6, 's', [['SM_Faucet_PullDown_01', 0, 0, 4]])],
  [mat(K, BZF), put('Laundry basket', 'SM_LaundryBasket_01', K + 4.0, BZF - 0.3, 's', { spots: 0 }), bin(K, BZF, 0.4), put('Step stool', 'SM_StepLadder_01', K + 1.4, BZF - 0.3, 's', { spots: 0 })],
  [staff('Kitchen clerk', K + 0.9, BZF - 1.3, 'b'), HELP]
]));

// Storage and garage: shelves, lockers and tall cabinets across the back, cabinet islands with their tops, and the crates,
// totes and stools in a row by the front
var S = BX[6];
var st0 = strip('s', R0, S + 0.05, [
  ['Garage shelf one', 'SM_Shelving_HD_Loaded_01'],
  ['Garage shelf two', 'SM_Shelving_HD_Loaded_01', { gap: 0.15 }],
  ['Locker pair', 'Locker_Double_01', { gap: 0.15, n: 2 }],
  ['Tall cabinet', 'GarageCab_Tall_05', { gap: 0.15 }],
  ['Door cabinet', 'SM_GarageCab_Base_Door_10', { gap: 0.15 }]
]);
var st1 = strip('s', R1, S + 0.2, [
  ['Door cabinet island', 'SM_GarageCab_Base_Door_10', { top: [['SM_GarageCab_Top_10']] }],
  ['Drawer cabinet island', 'SM_GarageCab_Base_Drawers_05', { gap: 0.3, n: 2, top: [['SM_GarageCab_Top_10']] }],
  ['Steel workbench', 'SM_Workbench_Steel_01', { gap: 0.3 }],
  ['Wood workbench', 'Workbench_Wood_01', { gap: 0.3 }]
], { s: 1 });
var st2 = strip('s', R2, S + 0.2, [
  ['Garage shelf three', 'SM_Shelving_HD_Loaded_01'],
  ['Parts bench', 'SM_Workbench_Backboard_01', { gap: 0.3, on: [['pw/PartsBin_01', -0.3, 0, 2.4, BT], ['pw/PartsBin_01', -0.1, 0, 2.4, BT], ['pw/PartsBin_01', 0.1, 0, 2.4, BT], ['pw/PartsBin_01', 0.3, 0, 2.4, BT]] }],
  ['Tote stacks', 'SM_Tote_Stack_01', { gap: 0.3, n: 2 }],
  ['Hand truck', 'SM_HandTruck_01', { gap: 0.3 }]
], { s: 1 });
var st3 = strip('s', R3, S + 0.1, [
  ['Plastic crates', 'SM_Crate_Plastic_01', { n: 3 }],
  ['Wood crates', 'SM_Crate_Wood_01', { gap: 0.12, n: 2 }],
  ['Lidded totes', 'SM_Tote_Lidded_01', { gap: 0.12, n: 2 }],
  ['Shop stools', 'SM_ShopStool_01', { gap: 0.12, n: 3 }],
  ['Parts drawers', 'SM_GarageCab_Base_Drawers_05', { gap: 0.12, n: 3 }],
  ['Folding chairs', 'SM_FoldingChair_01', { gap: 0.12, n: 2 }]
], { s: 1 });
AREAS.storage = area(S, BZ0, BZF, null, compose([
  st0.concat([st2[0], st2[1]]),
  st1.concat([st2[2]]),
  st3.concat([st2[3]]),
  [SIGN, put('Rag can', 'SM_OilyRagCan_01', S + 4.0, R3 + 1.0, 's', { spots: 0 }), lights([[S + 1.1, BZ0 + 3.6], [S + 3.3, BZ0 + 9.0]]),
    floorSet('Sawhorses', [pw('SM_Sawhorse_Wood_01', S + 0.8, R3 + 1.1, 's', { spots: 0, n: 2 }), { m: 'pw/SM_Lumber_Stack_01', x: S + 0.8, z: R3 + 1.1, r: 0, y: 0.38, flat: 1 }]),
    dais('Golden cabinet', 'GarageCab_Tall_05', S + 2.3, R3 + 1.6, { k: 1.2 })],
  [mat(S, BZF), bin(S, BZF, 0.4), put('Buckets', 'SM_Bucket_01', S + 1.4, BZF - 0.3, 's', { spots: 0 }), put('Second rag can', 'SM_OilyRagCan_01', S + 3.4, BZF - 0.3, 's', { spots: 0 })],
  [staff('Garage clerk', S + 0.7, BZF - 1.3, 'b'), HELP]
]));

// Lawn and garden, in the nursery yard: mowers and barrows down the west side, tool racks and bins down the east side,
// flower tables, shrubs and pots across the middle
var LR0 = LZ0 + 0.06;
var LR1 = LZ0 + 4.0;
var LR2 = LZ0 + 5.3;
var la0 = strip('k', LX + 4.35, LZ0 + 0.4, [
  ['Garden tool rack', 'SM_GardenTools_Rack_01', { y: 0.15 }],
  ['Second tool rack', 'SM_GardenTools_Rack_01', { y: 0.15, gap: 0.05 }],
  ['Hose hangers', 'SM_HoseHanger_Garden_01', { y: 0.45, gap: 0.2, n: 2 }],
  ['Wheeled bin', 'SM_TrashBin_Wheeled_01', { gap: 0.2 }],
  ['Second wheeled bin', 'SM_TrashBin_Wheeled_01', { gap: 0.05 }],
  ['Recycle bin', 'SM_RecycleBin_01', { gap: 0.2 }],
  ['Third tool rack', 'SM_GardenTools_Rack_01', { y: 0.15, gap: 0.2 }]
], { s: 1 });
var la1 = strip('b', LX + 0.05, LZ0 + 0.4, [
  ['Lawn mower', 'SM_LawnMower_01'],
  ['Wheelbarrow', 'SM_Wheelbarrow_01', { gap: 0.3 }],
  ['Hand truck', 'SM_HandTruck_01', { gap: 0.3 }],
  ['Second mower', 'SM_LawnMower_01', { gap: 0.3 }],
  ['Second wheelbarrow', 'SM_Wheelbarrow_01', { gap: 0.3 }]
], { s: 1 });
// the flower displays of the nursery, in four colour mixes
var FLOWERS = ['shop/display-flowers*0.8', 'shop/display-flowers@7,1>3,1;11,1>15,2*0.8', 'shop/display-flowers@7,1>11,1;15,2>2,1*0.8', 'shop/display-flowers@7,1>9,1;11,1>3,1*0.8'];
var la2 = [
  up(nm('Flower display'), { m: FLOWERS[0], x: LX + 1.0, z: LR1 + 0.5, r: 0, k: 1 }),
  up(nm('Second flower display'), { m: FLOWERS[1], x: LX + 2.2, z: LR1 + 0.5, r: 0, k: 1 }),
  up(nm('Third flower display'), { m: FLOWERS[2], x: LX + 3.4, z: LR1 + 0.5, r: 0, k: 1 }),
  up(nm('Shrub row'), { m: 'flora/mk-bush-flowers*0.2', x: LX + 1.0, z: LR2 + 0.3, r: 0, k: 1 }, { m: 'flora/sn-stylised-bush*0.17', x: LX + 1.6, z: LR2 + 0.3, r: 1, k: 1 }, { m: 'flora/bush-flowers*0.35', x: LX + 2.2, z: LR2 + 0.3, r: 2, k: 1 }),
  up(nm('Potted plants'), pw('Pallet_01', LX + 3.1, LR2 + 0.3, 's', { spots: 1, on: onTop('Pallet_01', [['furn/pottedPlant', 0, 0, 1.5, 0.061], ['furn/pottedPlant', 0, 0, 1.5, 0.061], ['furn/plantSmall1', 0, 0, 1.8, 0.061]]) })),
  up(nm('Planters'), pw('Planter_Tall_01', LX + 1.6, LR2 + 1.1, 's', { spots: 1, n: 3 })),
  up(nm('Herb bench'), pw('Workbench_Wood_01', LX + 3.1, LR2 + 1.1, 's', { spots: 1, on: onTop('Workbench_Wood_01', [['furn/plantSmall1', 0, 0, 2.2, BT], ['furn/plantSmall2', 0, 0, 2.2, BT], ['furn/pottedPlant', 0, 0, 1.4, BT]]) }))
];
AREAS.lawn = area(LX, LZ0, LZF, BAYC.lawn, compose([
  la0,
  la1,
  la2,
  [SIGN, put('Propane tank', 'SM_PropaneTank_01', LX + 3.8, LZF - 0.4, 's', { spots: 0 }), lights([[LX + 1.1, LZ0 + 2.5], [LX + 3.3, LZ0 + 5.5]]),
    floorSet('Garden ladder', [pw('SM_StepLadder_01', LX + 0.6, LZF - 0.8, 'k', { spots: 0 })]),
    dais('Golden mower', 'SM_LawnMower_01', LX + 2.2, LZF - 1.2, { n: 2, k: 1.2, face: 'k' })],
  [mat(LX, LZF), bin(LX, LZF, 4.0), put('Broom', 'SM_Broom_Push_01', LX + 0.4, LZF - 0.3, 's', { spots: 0 }), put('Buckets', 'SM_Bucket_01', LX + 1.4, LZF - 0.3, 's', { spots: 0 })],
  [staff('Garden clerk', LX + 1.15, LZF - 1.8, 'b'), HELP]
]));

// Stock for every bay, the way a home-improvement warehouse fills it: a gondola run in each aisle between two rows, backed on
// the row behind it and turned to the aisle, with overstock on top, and a promotion row of pallets along the front. Each
// group goes into one of the bay's ordinary upgrades, spread over all of them, so a bay fills as it is bought; the
// pieces take no shoppers of their own.
// the gondola shelves are the loaded shelving at one and a half times its size
var SHELF = 'SM_Shelving_HD_Loaded_01*1.5';
var H15 = 1.35;
function G(model, o) {
  return ['Tote island', model, o];
}
function sh(n, on) {
  return G(SHELF, on ? { free: true, n: n, on: on } : { n: n });
}
function runW(list) {
  return list.reduce(function (w, e) { return w + SZ[e[1]][0] * PW * ((e[2] && e[2].n) || 1); }, 0);
}
// one run, centred in the bay, in the aisle before row 1, 2 or 3
function gond(x0, gap, list) {
  var line = [R1, R2, R3][gap] - 0.15;
  var out = strip('n', line, x0 + (4.4 - runW(list)) / 2, list, { s: 0 }).reduce(function (a, u) { return a.concat(u.piece); }, []);
  if (gap) return out;
  // the run beside the back row is racking two shelves high, with its overstock on the top shelf
  var top = [];
  out.forEach(function (e) {
    if (e.m !== 'pw/' + SHELF) return;
    top.push({ m: e.m, x: e.x, z: e.z, r: e.r, y: H15, pw: Object.assign({}, e.pw) });
    e.pw = { spots: 0, n: e.pw.n };
  });
  return out.concat(top);
}
function ov(model, k, along) {
  return [model, along || 0, 0, k, H15];
}
var CASES = 'pw/PalletLoad_Cases_01';
function stock(id, groups) {
  var ups = AREAS[id].ups;
  var ok = ups.filter(function (u) { return !u.piece.some(function (e) { return e.sign || e.staff || e.lights || e.helper; }); });
  groups.forEach(function (gr, i) {
    var u = ok[Math.floor(i * ok.length / groups.length)];
    gr.forEach(function (e) { u.piece.push(e); });
  });
}
// the service desk at the front of a bay, where the clerk takes the order and rings it up
function desk(x0, good) {
  var x = x0 + 2.9;
  return [pw('Workbench_Wood_01', x, -11.75, 'n', { spots: 0, on: onTop('Workbench_Wood_01', [['pw/Register_Classic_01', 0.2, 0, 1.2, BT], ['pw/' + good, -0.2, 0, 3, BT]]) })];
}
// a seasonal table and a pallet of overstock on the floor in front of the desk, between the last row and the front
function season(x0, good, load) {
  return [pw('Table_Promo_Tiered_01', x0 + 1.5, -13.3, 's', { spots: 0, on: onTop('Table_Promo_Tiered_01', [['pw/' + good, -0.15, 0, 2, 0.95], ['pw/' + good, 0.15, 0, 2, 0.95]]) }),
    pw('Pallet_01', x0 + 3.1, -13.3, 's', { spots: 0 }), pw(load, x0 + 3.1, -13.3, 's', { spots: 0 })];
}
// the promotion row along the front of a bay, where the main aisle starts
var PROMO_Z = -9.9;
var PROMO = {
  cases: function (x) { return [pw('Pallet_01', x, PROMO_Z, 's', { spots: 0 }), pw('PalletLoad_Cases_01', x, PROMO_Z, 's', { spots: 0 })]; },
  water: function (x) { return [pw('Pallet_01', x, PROMO_Z, 's', { spots: 0 }), pw('PalletLoad_Water_01', x, PROMO_Z, 's', { spots: 0 })]; },
  paint: function (x) {
    return [pw('Pallet_01', x, PROMO_Z, 's', { spots: 0 }), { m: 'pw/PaintCan_01%=e0483f', x: x - 0.2, z: PROMO_Z, r: 0, k: 2.4, y: 0.061, flat: 1 }, { m: 'pw/PaintCan_01%=3f6fe0', x: x + 0.2, z: PROMO_Z, r: 0, k: 2.4, y: 0.061, flat: 1 }];
  },
  lumber: function (x) { return [pw('SM_Sawhorse_Wood_01', x, PROMO_Z, 's', { spots: 0, n: 2 }), { m: 'pw/SM_Lumber_Stack_01', x: x, z: PROMO_Z, r: 0, y: 0.38, flat: 1 }]; },
  propane: function (x) { return [pw('PropaneCage_01', x, PROMO_Z, 's', { spots: 0 })]; },
  planters: function (x) { return [pw('Planter_Tall_01', x - 0.2, PROMO_Z, 's', { spots: 0 }), pw('Planter_Tall_01', x + 0.2, PROMO_Z, 's', { spots: 0 })]; },
  totes: function (x) { return [pw('Pallet_01', x, PROMO_Z, 's', { spots: 0 }), pw('SM_Tote_Stack_01', x - 0.16, PROMO_Z, 's', { spots: 0 }), pw('SM_Tote_Stack_01', x + 0.16, PROMO_Z, 's', { spots: 0 })]; }
};
var PROMO_W = { cases: 0.62, water: 0.62, paint: 0.62, totes: 0.62, planters: 0.62, propane: 0.75, lumber: 1.2 };
function promo(x0, kinds) {
  var at = x0 + 0.1;
  return kinds.map(function (k) {
    var w = PROMO_W[k];
    at += w + 0.1;
    return PROMO[k](at - w / 2);
  });
}
stock('hand', [
  gond(H, 0, [G('SM_Workbench_Backboard_01', { on: [g('SM_Hammer_Claw_01', 0, 0, 5)] }), G('SM_Workbench_Backboard_01', { on: [g('SM_Wrench_Combo_01', 0, 0.05, 5), g('SM_Pliers_01', 0.2, 0.05, 3)] }), G('SM_Workbench_Backboard_01', { on: [g('SM_Screwdriver_Phillips_01', 0, 0, 4.6), g('SM_HandSaw_01', 0.2, 0, 3)] })]),
  gond(H, 1, [sh(1, [ov(CASES, 0.7)]), G('SM_ToolChest_Stack_01', { n: 2 }), G('SM_Tote_Stack_01', { n: 2 })]),
  gond(H, 2, [sh(1, [ov('pw/SM_Toolbox_01', 2.2)]), G('GarageCab_Tall_05', { n: 2 }), sh(1, [ov('pw/SM_ToolBag_01', 1.8, -0.25), ov('pw/SM_Toolbox_01', 1.6, 0.25)])]),
  desk(H, 'SM_SocketSet_Case_01'),
  season(H, 'SM_ToolBag_01', 'PalletLoad_Cases_01')
].concat(promo(H, ['cases', 'lumber', 'totes', 'cases', 'paint'])));
stock('paint', [
  gond(P, 0, [sh(2, [can('red', -0.3, 0, 2.6, H15), can('blue', 0, 0, 2.6, H15), can('yellow', 0.3, 0, 2.6, H15)]), G('SM_Tote_Stack_01', { n: 2 })]),
  gond(P, 1, [sh(1, [ov(CASES, 0.7)]), G('SM_Tote_Stack_01', { n: 3 }), sh(1, [can('white', -0.2, 0, 2.6, H15), can('teal', 0.2, 0, 2.6, H15)])]),
  gond(P, 2, [sh(2, [can('green', -0.3, 0, 2.6, H15), can('white', 0, 0, 2.6, H15), can('orange', 0.3, 0, 2.6, H15)]), G('SM_Tote_Stack_01', { n: 2 })]),
  desk(P, 'SM_PaintCan_Open_01'),
  season(P, 'SM_PaintCan_Open_01', 'PalletLoad_Water_01')
].concat(promo(P, ['paint', 'water', 'paint', 'totes', 'cases'])));
stock('plumb', [
  gond(U, 0, [G('SM_Pipe_Rack_01', { free: true, n: 2, on: [['pw/SM_Copper60_Straight_20', 0, 0, 0.65, 0.4], ['pw/SM_Copper60_Straight_20', 0, 0.07, 0.65, 0.45]] }), sh(1, [ov('pw/SM_Copper60_Valve_Ball', 3.4)]), G('SM_Pipe_Rack_01', { free: true, on: [['pw/SM_Drain_Straight_20', 0, 0, 0.65, 0.4]] })]),
  gond(U, 1, [sh(2, [ov('pw/SM_Copper60_Valve_Ball', 4, -0.3), ov('pw/SM_Copper60_Gauge_Pressure', 3.4, 0.3)]), G('SM_Tote_Stack_01', { n: 2 })]),
  gond(U, 2, [sh(1, [ov(CASES, 0.7)]), G('SM_Tote_Stack_01', { n: 2 }), sh(1, [ov('pw/SM_Drain_PTrap', 2.4)]), G('SM_PressureTank_01')]),
  desk(U, 'SM_Drain_PTrap'),
  season(U, 'SM_Faucet_Low_01', 'PalletLoad_Water_01')
].concat(promo(U, ['water', 'propane', 'cases', 'water', 'totes'])));
stock('elec', [
  gond(E, 0, [mesh('Breaker panel', 0, [['pw/SM_Disconnect_AC_01', 0, 0, 3, 0.35]]), mesh('Breaker panel', 0, [['pw/SM_JunctionBox_01', 0, 0, 3, 0.35]]), mesh('Breaker panel', 0, [['pw/SM_Outlet_Box_Surface_01', 0, 0, 4, 0.35]]), mesh('Breaker panel', 0, [['pw/SM_SubPanel_01', 0, 0, 2.4, 0.35]]), sh(1, [ov(CASES, 0.7)])]),
  gond(E, 1, [sh(2, [ov('pw/SM_Light_Caged_01', 3, -0.3), ov('pw/SM_Light_Strip_4ft_01', 0.7, 0.25)])]),
  gond(E, 2, [sh(1, [ov('pw/SM_Light_HighBay_01', 1.6)]), G('SM_Crate_Plastic_01', { n: 3 }), G('SM_Tote_Stack_01', { n: 2 })]),
  desk(E, 'SM_Light_Caged_01'),
  season(E, 'SM_Light_Caged_01', 'PalletLoad_Cases_01')
].concat(promo(E, ['cases', 'totes', 'cases', 'paint', 'water'])));
stock('power', [
  gond(O, 0, [sh(2, [ov('pw/SM_Drill_Cordless_01', 3.4, -0.3), ov('pw/SM_Jigsaw_01', 3.2, 0.3)])]),
  gond(O, 1, [sh(1, [ov(CASES, 0.7)]), G('SM_Tote_Stack_01', { n: 2 }), G('SM_Compressor_Pancake_01', { n: 2 })]),
  gond(O, 2, [sh(1, [ov('pw/SM_CircularSaw_01', 3)]), G('SM_Crate_Wood_01', { n: 2 }), sh(1, [ov('pw/SM_AngleGrinder_01', 3)])]),
  desk(O, 'SM_Drill_Cordless_01'),
  season(O, 'SM_Drill_Cordless_01', 'PalletLoad_Cases_01')
].concat(promo(O, ['lumber', 'cases', 'propane', 'totes', 'cases'])));
stock('kbath', [
  gond(K, 0, [G('SM_KitCab_Base_Door_10', { n: 6 })]),
  gond(K, 1, [G('SM_Vanity_Sink_01', { n: 3 }), G('SM_Toilet_01', { n: 2 }), G('SM_Radiator_Panel_01', { n: 2 })]),
  gond(K, 2, [G('SM_Shower_Screen_01', { n: 3 }), sh(1, [ov('pw/SM_Faucet_Gooseneck_01', 1.8, -0.25), ov('pw/SM_Faucet_Low_01', 2.4, 0.25)])]),
  desk(K, 'SM_Faucet_Low_01'),
  season(K, 'SM_Faucet_Gooseneck_01', 'PalletLoad_Water_01')
].concat(promo(K, ['planters', 'cases', 'water', 'planters', 'totes'])));
stock('storage', [
  gond(S, 0, [sh(2, [ov('pw/SM_Tote_Lidded_01', 1.1, -0.3), ov('pw/SM_Tote_Lidded_01', 1.1, 0.3)])]),
  gond(S, 1, [G('Locker_Double_01', { n: 4 }), G('SM_Tote_Stack_01', { n: 3 })]),
  gond(S, 2, [sh(1, [ov(CASES, 0.7)]), G('SM_Crate_Wood_01', { n: 3 }), sh(1, [ov('pw/SM_Tote_Lidded_01', 1.1)])]),
  desk(S, 'SM_ToolBag_01'),
  season(S, 'SM_Tote_Lidded_01', 'PalletLoad_Cases_01')
].concat(promo(S, ['cases', 'water', 'lumber', 'totes', 'cases'])));

// the garden centre: bagged soil and mulch on pallets, stacks of pots and a row of barrows in the open middle of the yard
stock('lawn', [
  [pw('Pallet_01', LX + 1.3, LZ0 + 1.3, 's', { spots: 0 }), pw('PalletLoad_Cases_01', LX + 1.3, LZ0 + 1.3, 's', { spots: 0 })],
  [pw('Pallet_01', LX + 2.1, LZ0 + 1.3, 's', { spots: 0 }), pw('PalletLoad_Water_01', LX + 2.1, LZ0 + 1.3, 's', { spots: 0 })],
  [pw('Pallet_01', LX + 2.9, LZ0 + 1.3, 's', { spots: 0 }), pw('PalletLoad_Cases_01', LX + 2.9, LZ0 + 1.3, 's', { spots: 0 })],
  [pw('Planter_Tall_01', LX + 1.3, LZ0 + 2.8, 's', { spots: 0, n: 3 })],
  [pw('PropaneCage_01', LX + 2.8, LZ0 + 2.8, 's', { spots: 0 })],
  [pw('SM_Wheelbarrow_01', LX + 1.8, LZ0 + 3.5, 'b', { spots: 0 }), pw('SM_HoseHanger_Garden_01', LX + 2.6, LZ0 + 3.5, 's', { spots: 0, n: 2 })]
]);

// The wing rooms: the welding corner and the break room are places, built a piece at a time; the returns room and the
// lumber store beside them are there from the first day
var WING = {
  rest: {
    rect: [15.3, 21.5, -8, -3],
    visit: [],
    ups: [
      pack(nm('A welding table'), pw('SM_WeldingTable_01', 18.2, -6.0, 's', { spots: 0 }), pw('SM_ShopStool_01', 18.2, -5.3, 'n', { spots: 0 })),
      pack(nm('A wire welder and a mat'), pw('SM_Welder_MIG_01', 19.3, -6.1, 's', { spots: 0 }), pw('SM_FloorMat_01%=yellow', 19.0, -5.2, 's', { spots: 0, y: 0.06 })),
      pack(nm('A welding helmet'), { m: 'pw/SM_WeldingHelmet_01', x: 17.95, z: -6.0, r: 0, k: 1.6, y: 0.426, flat: 1 }),
      pack(nm('Gas cylinders'), pw('SM_GasCylinder_01', 20.95, -7.7, 's', { spots: 0, n: 3 })),
      pack(nm('A gas cart'), pw('SM_OxyAcetylene_Cart_01', 20.2, -7.55, 's', { spots: 0 })),
      pack(nm('A stick welder and a sandblaster'), pw('SM_Welder_Stick_01', 16.7, -7.65, 's', { spots: 0 }), pw('SM_SandblastCabinet_01', 21.0, -4.2, 'n', { spots: 0 })),
      pack(nm('An anvil, a press and a vise bench'), pw('SM_Anvil_Stump_01', 17.7, -3.7, 'n', { spots: 0 }), pw('SM_ShopPress_01', 19.3, -3.6, 'n', { spots: 0 }),
        pw('SM_Workbench_Steel_01', 16.0, -5.6, 'b', { spots: 0, on: [['pw/SM_BenchVise_01', 0, 0, 1.6, 0.45]] })),
      pack(nm('A fan, a heater and a screen'), pw('SM_FloorFan_Drum_01', 20.4, -3.65, 'n', { spots: 0 }), pw('SM_Heater_Torpedo_01', 21.2, -5.8, 'k', { spots: 0 }), pw('SM_WalkIn_StripCurtain_01', 17.3, -5.9, 'b', { spots: 0 }))
    ]
  },
  lounge: {
    rect: [15.3, 21.5, -14, -8],
    visit: [],
    ups: [
      pack(nm('Lockers'), pw('EmployeeLockers_3_01', 15.6, -9.2, 'b', { spots: 0 }), pw('EmployeeLockers_3_01', 15.6, -10.1, 'b', { spots: 0 })),
      pack(nm('A time clock and first aid'), KIT.wp('TimeClock_Wall_01', 15.32, -12.0, 'b', 0.3), KIT.wp('FirstAid_Box_Wall_01', 15.32, -12.7, 'b', 0.3)),
      pack(nm('A job board and lockers'), KIT.wp('Menu_Board_Wall_01', 18.4, -13.9, 's', 0.35), pw('Locker_Double_01', 19.6, -8.3, 'n', { spots: 0, n: 2 })),
      pack(nm('A work table'), pw('Workbench_Wood_01', 18.4, -11.2, 's', { spots: 0 })),
      pack(nm('Stools'), pw('SM_ShopStool_01', 17.9, -11.75, 's', { spots: 0 }), pw('SM_ShopStool_01', 18.9, -11.75, 's', { spots: 0 }), pw('SM_ShopStool_01', 17.9, -10.65, 'n', { spots: 0 }),
        pw('SM_ShopStool_01', 18.9, -10.65, 'n', { spots: 0 })),
      pack(nm('A worker on break'), { staff: [18.9, -10.65, 'n', 'sit'] }),
      pack(nm('Two round tables'), pw('Table_Cafe_Round_01', 20.5, -11.0, 's', { spots: 0 }), pw('SM_FoldingChair_01', 20.5, -11.5, 's', { spots: 0 }), pw('SM_FoldingChair_01', 20.5, -10.5, 'n', { spots: 0 }),
        pw('Table_Cafe_Round_01', 17.2, -9.2, 's', { spots: 0 }), pw('SM_FoldingChair_01', 17.2, -9.7, 's', { spots: 0 }), pw('SM_FoldingChair_01', 17.2, -8.7, 'n', { spots: 0 })),
      pack(nm('A fridge and a radio'), pw('SM_MiniFridge_01', 17.4, -13.6, 's', { spots: 0, on: [['pw/SM_Radio_Jobsite_01', 0, 0, 0, 0.41, 1]] })),
      pack(nm('A clerk on break'), { staff: [20.5, -10.5, 'n', 'sit'] }),
      pack(nm('A coffee corner and a clock'), pw('CoffeeStation_15', 20.4, -13.6, 's', { spots: 0 }), KIT.wp('ShopClock_01', 15.32, -13.3, 'b', 0.6))
    ]
  }
};

function flat(list) {
  return list.reduce(function (a, u) { return a.concat(u.piece); }, []);
}
var room = KIT.room;
var DOORS = [-8, -2.7, 2.7, 8];
var DOCKS = [-9.6, -6.4, -3.2, 0, 3.2, 6.4, 9.6];
var FRONT_Z = -4;

// the welding corner and the break room sit at the two ends of the stockroom, in the strip behind the hall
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
shift(WING.rest, -3.7, -23.0);
shift(WING.lounge, -33.1, -17.3);

var DECOR = {
  front: [],
  stock: [],
  out: [],
  side: [],
  wing: [room(11.6, 17.8, -31.0, -26.0, 0x4d525c), room(-17.8, -11.6, -31.3, -25.3, 'boards')]
};

// tall racking across the back of the hall, open at the stock doors, and the front end: mats at the way in, benches, pallet
// displays in the corners and a yellow line along the aisle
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
  pw('Planter_Tall_01', -2.6, FRONT_Z - 0.45, 's', { spots: 0 }), pw('Planter_Tall_01', 2.6, FRONT_Z - 0.45, 's', { spots: 0 }),
  room(-17.4, 17.4, -8.95, -8.85, 0xe8b923),
  pw('Pallet_01', -16.2, -8.6, 's', { spots: 0 }), pw('PalletLoad_Cases_01', -16.2, -8.6, 's', { spots: 0 }), pw('SM_Tote_Stack_01', -14.6, -8.8, 's', { spots: 0 }),
  pw('Pallet_01', 15.8, -9.0, 's', { spots: 0 }), pw('PalletLoad_Water_01', 15.8, -9.0, 's', { spots: 0 }), pw('SM_HandTruck_01', 17.0, -8.4, 's', { spots: 0 })
]);

// the stockroom: two back-to-back rows of tall racking with forklift aisles at x 0 and +-6, forklifts by the docks and the receiving sign
var stockRacks = [];
[-27.0, -27.8].forEach(function (rz, i) {
  for (var sx = -10.6; sx < 11; sx += 1.85) if ([-6, 0, 6].every(function (a) { return Math.abs(sx - a) > 1.3; })) stockRacks.push({ m: 'pw/SM_Shelving_HD_Loaded_01', x: sx, z: rz, r: i ? Math.PI : 0, k: 2 });
});
DECOR.stock = cat(stockRacks, [
  { m: 'car/tractor-shovel', x: -6.0, z: -27.4, r: 0, k: 1 }, { m: 'car/tractor-shovel', x: 6.05, z: -27.4, r: 0, k: 1 },
  pw('PalletJack_01', -4.6, -29.4, 's', { spots: 0 }), pw('Pallet_01', 3.4, -29.2, 's', { spots: 0 }), pw('PalletLoad_Cases_01', 3.4, -29.2, 's', { spots: 0 })
]);

// outside: lumber stacks either side of the lane under the canopy against the east wall, the storage yard behind the garden
var lumberOut = [];
[19.4, 20.2, 23.6, 24.4].forEach(function (lx) {
  for (var lz = -21.2; lz < -9.8; lz += 1.4) {
    for (var ly = 0; ly < 3; ly++) lumberOut.push({ m: 'pw/SM_Lumber_Stack_01', x: lx, z: lz, r: Math.PI / 2, y: ly * 0.18, flat: 1 });
  }
});
DECOR.out = cat(lumberOut, [
  { m: 'car/tractor-shovel', x: 22.0, z: -22.4, r: 3.14, k: 1 },
  pw('Pallet_01', 27.4, -12.0, 's', { spots: 0 }), pw('PalletLoad_Water_01', 27.4, -12.0, 's', { spots: 0 }), pw('Pallet_01', 27.4, -14.0, 's', { spots: 0 }), pw('PalletLoad_Cases_01', 27.4, -14.0, 's', { spots: 0 }),
  pw('PropaneCage_01', -28.6, -20.0, 's', { spots: 0 }), pw('PropaneCage_01', -26.6, -20.0, 's', { spots: 0 }), pw('PropaneCage_01', -24.6, -20.0, 's', { spots: 0 }),
  pw('SM_Dumpster_01', -20.4, -29.6, 'b', { spots: 0 }),
  { box: [-29.6, -26.0, -29.8, -27.0, 0, 1.0], c: 0x4a8a4a }, { box: [-29.7, -25.9, -29.9, -26.9, 1.0, 1.15], c: 0x2f5f33 },
  { box: [-24.8, -21.2, -29.8, -27.0, 0, 1.0], c: 0xc8412e }, { box: [-24.9, -21.1, -29.9, -26.9, 1.0, 1.15], c: 0x8f2f20 },
  pw('Pallet_01', -22.6, -23.4, 's', { spots: 0 }), pw('PalletLoad_Cases_01', -22.6, -23.4, 's', { spots: 0 }), pw('Pallet_01', -27.4, -24.4, 's', { spots: 0 }), pw('PalletLoad_Water_01', -27.4, -24.4, 's', { spots: 0 })
]);

// what each Checkouts level adds besides tills, as in plan.js
var FRONT = [
  [2, 'pw/SM_Wheelbarrow_01', -13.6, FRONT_Z - 0.7, 0], [2, 'pw/SM_Wheelbarrow_01', -11.0, FRONT_Z - 0.7, 0], [2, 'pw/SM_Wheelbarrow_01', 10.6, FRONT_Z - 0.7, 0], [2, 'pw/SM_Wheelbarrow_01', 13.2, FRONT_Z - 0.7, 0],
  [4, 'pw/SM_HandTruck_01', 15.4, FRONT_Z - 0.5, Math.PI], [4, 'pw/SM_HandTruck_01', 16.0, FRONT_Z - 0.5, Math.PI],
  [8, 'pw/TrashRecycle_Station_01', -16.6, FRONT_Z - 0.55, Math.PI], [8, 'pw/SM_Tote_Stack_01', -15.8, FRONT_Z - 0.55, Math.PI], [8, 'pw/SM_Sawhorse_Wood_01', -15.0, FRONT_Z - 0.55, Math.PI], [8, 'pw/NewspaperRack_01', -14.2, FRONT_Z - 0.55, Math.PI],
  [10, 'pw/DiningBench_01', -8.4, FRONT_Z - 0.55, Math.PI], [10, 'pw/SM_Sawhorse_Wood_01', 8.6, FRONT_Z - 0.55, 0], [10, 'pw/Planter_Tall_01', 11.0, FRONT_Z - 0.55, 0]
];

// the customer restrooms: a block outside the east wall near the front, its door in the wall at z -6.15
var WC = KIT.wc(18.2, 1, -7.8, -4.4, -6.1);
DECOR.wing = cat(DECOR.wing || [], WC.decor);

var SHELL_HW = {
  kind: 'warehouse',
  front: FRONT_Z, back: -25, edge: 18, wing: 18.4, sb: -31.5, lane: -25.6,
  nav: { grid: [-31, -25, 200, 86], walls: [[-18.5, -17.5, -26, -3.5], [17.5, 18.5, -26, -3.5]], back: [-19, 19, 99], front: [-19, 19.5, 19.5],
    gaps: [[-18.8, -17.2, -8.2, -7.0], [17.4, 18.6, -6.7, -5.5]] },
  lot: [-2.2, 9.6], lotX: [-26, 26], walks: [0], aisle: 0.5, drive: 27.6, road: 29.4, curb: 10.2, yard: -37.2,
  stand: 0, busX: 6.5,
  spots: { lot: [0, 3.5], taxi: [0, 10], dock: [0, -30.5] },
  tags: { hall: [0, 1.3, -5.2], lot: [-4, 0.8, 3.5], taxi: [0, 1.2, 10.2], dock: [0, 1.0, -30.8] },
  garden: { rect: [-30.5, -19.4, -17, -3.0], gate: -24.95, till: [-23.5, -2.45], lane: -29.6 },
  wingDoor: { out: [17.2, -8], in: [18.6, -8], bar: false, wc: WC.door },
  warehouse: { court: [-30.5, 30.8, -40], canopy: [18.6, 25.2, -22, -9], pylon: [-14, 3.7], westDoor: [-7.6, 1.2], eastDoor: [-6.1, 1.0], bays: [[-2.2, -0.6, -1, 0.5], [1.6, 3.2, 1, 0.5], [4.2, 5.8, -1, 6.9], [8.0, 9.6, 1, 6.9]] },
  site: [[-31.5, 34, -43.5, 9.4], [34, 38, -26, -6], [-38, -31.5, -26, -6]],
  bounds: [-31, 31, -41, 16], zoom: [8, 150], fit: 36, turn: Math.PI / 4,
  light: { target: [0, -18], at: [-19, 23, 9], box: [-34, 34, 36, -36] },
  nature: {
    zones: [
      { r: [-30.5, 31, -42.9, -41.2], tr: [], t: 0, b: 4, g: 0, f: 0, k: 0 }
    ],
    clear: []
  },
  decor: { out: DECOR.out, stock: DECOR.stock }
};

function cards() {
  var out = { lot: [-15, 15, -2.2, 9.6], dock: [-11, 11, -32.5, -28.0] };
  [['hand', BX[0]], ['paint', BX[1]], ['plumb', BX[2]], ['elec', BX[3]], ['power', BX[4]], ['kbath', BX[5]], ['storage', BX[6]], ['lawn', LX]].forEach(function (b) {
    var z0 = b[0] === 'lawn' ? LZ0 : BZ0;
    var z1 = b[0] === 'lawn' ? LZF : BZF;
    out[b[0]] = [b[1] - 0.1, b[1] + 4.5, z0 - 0.3, b[0] === 'lawn' ? z1 - 0.9 : BZF - 0.9];
  });
  return out;
}

KIT.renew(AREAS.hand.ups, 21, [8], { Workbench_Wood_01: 'SM_Workbench_Steel_01' }, tl('piece.rn_steel_hand'), true);
KIT.renew(AREAS.paint.ups, 17, [6, 12, 13], { Workbench_Wood_01: 'SM_Workbench_Steel_01' }, tl('piece.rn_steel_paint'), true);
KIT.renew(AREAS.power.ups, 21, [8], { Workbench_Wood_01: 'SM_Workbench_Steel_01' }, tl('piece.rn_steel_power'), true);
KIT.renew(AREAS.storage.ups, 21, [8], { Workbench_Wood_01: 'SM_Workbench_Steel_01' }, tl('piece.rn_steel_storage'), true);
KIT.renew(AREAS.plumb.ups, 22, [16], { Workbench_Wood_01: 'SM_Workbench_Steel_01' }, tl('piece.rn_steel_plumb'), true);
KIT.renew(AREAS.elec.ups, 22, [15], { Workbench_Wood_01: 'SM_Workbench_Steel_01' }, tl('piece.rn_steel_elec'), true);
KIT.renew(AREAS.kbath.ups, 22, [15], { Workbench_Wood_01: 'SM_Workbench_Steel_01' }, tl('piece.rn_steel_kbath'), true);

export var HARDWARE = Object.assign({}, PLAN, {
  type: 'hardware',
  // the supercenter's own west wall and till widths
  west: undefined,
  tillW: undefined,
  shell: SHELL_HW,
  home: { x: -2, z: -11, w: 24 },
  hall: [-18, 18, -25, -4], stock: [-18, 18, -31.5, -25], doors: DOORS, docks: DOCKS,
  idle: [-9.5, -7, -4, -1.5, 1.5, 4, 7, 9.5].map(function (x) { return [x, -26.2]; }),
  bank: { x: -9.1, z: -6.0, cross: -8.8, exit: -5.2, span: 9.1, gap: [-2, 2] },
  desk: { x: 11.55, z: -5.6, n: 2 },
  areas: AREAS,
  // what each card's camera frames: a bay's rows without the front strip, the middle of the lot and the dock doors
  cards: cards(),
  order: Object.keys(AREAS),
  wing: WING,
  wc: WC,
  decor: DECOR,
  front: FRONT,
  yard: true,
  floor: [
    { r: [-18, 18, -25, -4], finish: 0x8f949d },
    { r: [-18, 18, -31.5, -25], finish: 0x7f838c }
  ],
  tint: { wall: 0xc9d1de },
  entrances: [{ x: 0, w: 4, name: 'sign.h_hardware', basket: [-1.15, FRONT_Z - 0.7], greeter: [-1.75, FRONT_Z - 0.75, Math.PI / 2] }],
  laneM: [['pw/SM_GarageCab_Base_Door_10', -0.15, -0.85, -Math.PI / 2], ['pw/SM_GarageCab_Base_Door_10', -0.15, -0.35, -Math.PI / 2], ['pw/SM_GarageCab_Base_Door_10', -0.15, 0.15, -Math.PI / 2],
    ['pw/SM_GarageCab_Top_20', -0.15, -0.6, -Math.PI / 2, 0.44], ['pw/SM_GarageCab_Top_10', -0.15, 0.15, -Math.PI / 2, 0.44], ['pw/Register_Classic_01', -0.15, 0.2, -Math.PI / 2, 0.46]],
  wingBoard: 'board.h_workshop',
  bankFloor: 0x5a5f69,
  carry: { bag: ['pw/SM_ToolBag_01*1.4', 0.03], basket: ['pw/SM_Tote_Lidded_01*0.8', 0.07], plant: ['pw/Planter_Tall_01*0.6', 0.12] },
  models: ['pw/SM_GarageCab_Base_Door_10', 'pw/SM_GarageCab_Top_20', 'pw/SM_GarageCab_Top_10', 'pw/Register_Classic_01', 'pw/SM_ToolBag_01', 'pw/SM_Tote_Lidded_01', 'pw/Planter_Tall_01',
    'car/sedan', 'roads/construction-cone', 'flora/mk-pine-1-lo*0.4', 'flora/mk-pine-2-lo*0.4', 'flora/mk-pine-3-lo*0.4',
    'flora/sn-stylised-tree-8*0.42', 'pw/CartCorral_Outdoor_30*1.5', 'pw/ShoppingCart_Nested_3_01*1.5']
});

// the layout helpers, for the store types that are laid out in the same runs
export var HK = { SZ: SZ, strip: strip, tools: tools, compose: compose, staff: staff, hang: hang, floor: floor, put: put, plinth: plinth, dais: dais, floorSet: floorSet, onTop: onTop, nm: nm, spread: spread, g: g, TURN: TURN, FACE: FACE };
export { SHELL_HW, WING as WING_HW };
