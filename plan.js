// The Open Supercenter as data: the building, its entrances and stock doors, the front, the stockroom, the outside, and
// one area for each department. All positions are world coordinates (x east, z south, the camera looks north).
// An area opens with its first upgrade; upgrade k adds ups[k - 1], a list of entries:
//   [kind or model, x, z, face, goods, extras, copies, flag]   a stocked fixture (faces: 's' 'n' 'b' 'k' or radians)
//   { m: model ref, x, z, r, k, y, flat }                      a model turned r, scaled k, raised y; flat: no footprint
//   { box: [x0, x1, z0, z1, y0, y1], c: colour }               a coloured box
//   { text, x, z, r, y, w, h, post }                           a board with words, on a post when post is set
//   { patch: [[x, z]...], finish }                             a floor patch: a colour, 'wood', 'carpet' or 'vinyl'
//   { m, x, z, r, pw: { n, stock, spots, on } }                a Pipework model (see pw() below)
//   { sign: 1 | 'gold' }  { staff: [x, z, face] }  { helper: 1 }  { lights: [[x, z]...] }
//
// A store type's plan is this object's shape: home, west, hall, stock, doors, docks, entrances, tireBay, bank, front, desk, idle,
// decor, wing, areas, order, and the shell that says what building the interior stands in. store.js builds the shell and
// the interior into one group per type, and routes shoppers, cars, buses, stockers, deliveries and the camera by it:
//   shell.kind     the builder in store.js (SHELLS); 'box' is the supercenter's building with a glass front, a stockroom and an
//                  east wing. A type with a different building adds a builder and names it here
//   shell.front, back, edge, wing, sb    the glass front, the wall between sales floor and stockroom, the half width, the wing's
//                  outer wall, the stockroom's back wall; lane is where stockers walk behind the stock doors
//   shell.lot, lotX, walks, aisle, drive, road, curb, yard    the lot's z and x range, the walkways' x, the aisle behind the
//                  bays, the drives' and the service road's x, where they meet the street, and the line trucks turn on
//   shell.stand, busX, spots, tags    the taxi stand's and the bus stop's x on the street; framing spots and tag anchors of
//                  the sales floor, the lot, the taxi stand and the dock
//   shell.garden   the yard beside the building: rect, gate, till and the lane shoppers walk up to it
//   shell.nav      walls, back wall reach, front reach and gaps that people and cars cannot cross
//   shell.bounds, zoom, fit, turn, light    the camera's range, how far in and out it goes, the width the whole-store view fits, how far it turns,
//                  and the sun's target, place and shadow box; home.w is the width the start view fits
//   shell.nature   the zones of trees, bushes and flowers round the building and the spots left bare (the street and the
//                  houses across it are the world's); shell.decor.out and .stock are the outside's and the stockroom's pieces
// The street (z 10 to 14), the houses beyond it and the country are shared, and the ground is flat only inside land.js FLAT,
// so a site has to fit inside it.
// A type starts from KIT.copy(PLAN.shell) and replaces whatever differs wholesale: a changed nav, garden, nature, decor, light,
// spots or tags is a whole new object or list, never a field edited in place, since the supercenter's must stay as it is.

// the Pipework kit is drawn at this size against the shop kit's people (store.js SCALE)
export var PW = 0.5;

// The neighbourhood across the street: a row of houses facing the main street, and two rows facing a residential
// street behind it, which a side street at each end joins to the main street. Lots are 7 wide, and neighbours put their
// drives side by side. walk is the edge of the sidewalk the house fronts on
var HOUSE_TYPES = 'acefghijklmopqrstu'.split('');
// the kit's roofs are all one green (atlas cells 0,1 and 1,1); these move them to red, blue, slate and brown
var ROOFS = ['', '@0,1>6,1;1,1>7,1', '@0,1>8,1;1,1>9,1', '@0,1>2,2;1,1>3,2', '@0,1>10,2;1,1>11,2'];
export var HOMES = { lots: [], street: 33, side: 39 };
[[17.6, Math.PI, 14.4], [27.2, 0, 30.7], [38.8, Math.PI, 35.3]].forEach(function (row, ri) {
  for (var i = 0; i < 10; i++) {
    var x = -31.5 + i * 7;
    HOMES.lots.push({ ref: 'sub/building-type-' + HOUSE_TYPES[(i * 7 + ri * 5) % HOUSE_TYPES.length] + ROOFS[(i * 3 + ri * 2) % ROOFS.length], x: x, z: row[0], rot: row[1],
      dx: x + (i % 2 ? -2.95 : 2.95), walk: row[2], car: (i * 3 + ri) % 4 === 0 });
  }
});

function tints(ref, from, to) {
  return to.map(function (c) { return ref + '@' + from + '>' + c; });
}
var BOX = tints('shop/shelf-boxes.box', '15,2', ['15,2', '3,1', '4,1', '12,2', '8,1', '0,1']);
var CARTON = tints('shop/shelf-boxes.carton', '7,1', ['7,1', '2,1', '12,2', '14,2', '10,1']);
var BAG = tints('shop/shelf-bags.bag', '15,2', ['15,2', '3,1', '4,1', '12,2', '10,1', '0,1']);
var BOTTLE = tints('shop/shelf-end.bottle', '7,1', ['7,1', '2,1', '12,2', '8,1', '14,2']);
var CAN = tints('food/can', '15,2', ['15,2', '1,1', '9,2', '11,2', '5,1']);
var MILK = tints('food/carton', '5,1', ['5,1', '1,1', '15,2', '9,2', '11,2']);
var SMALL = tints('food/carton-small', '1,3', ['1,3', '11,2', '15,2', '1,1']);
var SODA = tints('food/soda-bottle', '15,2', ['15,2', '9,2', '1,1', '11,2']);
var TIN = tints('shop/display-cans.can', '3,1', ['3,1', '4,1', '12,2', '14,2']);
var TEE = tints('shop/clothing-table.clothing', '13,2', ['13,2', '3,1', '4,1', '14,2', '8,1', '2,3', '6,1']);
var RACK = ['shop/clothing-rack', 'shop/clothing-rack@7,1>14,2;13,2>8,1;3,1>2,3', 'shop/clothing-rack@7,1>3,1;13,2>2,2;3,1>4,1',
  'shop/clothing-rack@7,1>10,1;13,2>12,1;3,1>6,1'];
var PIZZA = tints('shop/shelf-boxes.box', '15,2', ['3,1', '0,1']).map(function (r) { return r + '~x'; });
var COOK = ['food/pot*0.7', 'food/pan*0.7', 'food/frying-pan*0.6', 'food/plate*0.55', 'food/bowl*0.6', 'food/mug', 'food/cup', 'food/glass',
  'food/cutting-board*0.6', 'food/knife-block*0.7', 'food/pot-stew*0.7', 'food/plate-deep*0.55'];

function up(name) {
  return { name: name, piece: Array.prototype.slice.call(arguments, 1) };
}
function m(ref, x, z, r, k, y) {
  return { m: ref, x: x, z: z, r: r || 0, k: k || 1, y: y || 0 };
}
var FACES = { s: 0, b: Math.PI / 2, n: Math.PI, k: -Math.PI / 2 };
// a Pipework model standing at x, z, its front turned to a face letter or radians, with options (store.js pwFixture):
//   n copies side by side, stock a stocked version whose goods go with the stock (1 for _Stocked, or the file's suffix),
//   spots 0 for no shoppers looking at it, on goods of other kits in the model's frame (x, z in world units from its centre)
function pw(name, x, z, face, o) {
  o = o || {};
  var e = { m: 'pw/' + name, x: x, z: z, r: typeof face === 'string' ? FACES[face] : face || 0, pw: o };
  if (o.stock) e.g = 'pw/' + name + '.goods' + (o.stock === 1 ? '' : '-' + o.stock);
  if (o.y) e.y = o.y;
  return e;
}
// a produce table with a tray in each of its six wells, the front row and then the back, left to right
function tbl(name, x, z, face, trays) {
  var on = trays.map(function (t, i) {
    var back = i > 2;
    return ['pw/ProduceTray_' + t + '_01', (i % 3 - 1) * 0.5 * PW, back ? -0.2 * PW : 0.2 * PW, 0, (back ? 0.88 : 0.81) * PW];
  });
  return up(name, pw('ProduceTable_15', x, z, face, { on: on }));
}
function sf(a, b, c, d) {
  return [[a, b], [c, d]];
}
// a two-faced shelf unit
function unit(name, x, z, faces) {
  return up(name, ['shelf', x, z, 's', faces]);
}
function cap(name, x, z, face, goods) {
  return up(name, ['end', x, z, face, goods]);
}
function pal(name, x, z, r, goods, kind) {
  return up(name, [kind || 'pallet', x, z, r, goods]);
}
// a rounded rectangle for floor patches
function rbox(x0, x1, z0, z1, r) {
  var out = [];
  [[x0 + r, z0 + r, 270], [x1 - r, z0 + r, 0], [x1 - r, z1 - r, 90], [x0 + r, z1 - r, 180]].forEach(function (c) {
    for (var k = 0; k <= 6; k++) {
      var a = (c[2] + k * 15) * Math.PI / 180;
      out.push([c[0] + r * Math.sin(a), c[1] - r * Math.cos(a)]);
    }
  });
  return out;
}
// the 24 ordinary upgrades with the larger pieces at every fifth: sign, clerk, feature display, floor lights, second
// clerk, showcase
function ups(list, big) {
  var out = list.slice();
  big.forEach(function (b, i) { out.splice(i * 5 + 4, 0, b); });
  return out;
}
var SIGN = up(tl('piece.hanging_sign'), { sign: 1 });
var HELP = up(tl('piece.second_clerk'), { helper: 1 });
function clerk(x, z, face) {
  return up('Clerk', { staff: [x, z, face] });
}
function lights(list) {
  return up(tl('piece.floor_lights'), { lights: list });
}
function d(name, ref, x, z, r, k, y) {
  return up(name, m(ref, x, z, r, k, y));
}
// two runs of shelves in an east block: the order a shopper meets them, from the loop aisle in
function runs(a, b, caps, more) {
  return [a[0], caps[0]].concat(a.slice(1, 3), a.slice(3), [caps[1], more[0], more[1]], b.slice(0, 3), b.slice(3), [caps[2], caps[3]], more.slice(2));
}
function row(x0, z, list) {
  return list.map(function (u, i) { return unit(u[0], x0 + i * 0.8, z, u[1]); });
}

var AREAS = {};

// the grocery half, east
AREAS.produce = {
  cx: 12.2, cz: -5.9, vacant: [9.7, 14.7, -10.4, 0.2], sign: [12.45, -5.2, 1.6],
  floor: [{ poly: rbox(9.7, 14.7, -10.4, 0.2, 0.9), finish: 'vinyl' }],
  ups: ups([
    up(tl('piece.apple_table'), pw('ProduceTable_15', 10.7, -2.7, 'b', { stock: 'Apples' })),
    up(tl('piece.fruit_bin'), pw('DumpBin_Wire_01', 13.9, -2.7, 'k', { stock: 1 })),
    tbl(tl('piece.banana_stand'), 10.7, -3.7, 'b', ['Bananas', 'Bananas', 'Bananas', 'Bananas', 'Bananas', 'Bananas']),
    tbl(tl('piece.tomato_table'), 13.9, -3.7, 'k', ['Tomatoes', 'Tomatoes', 'Peppers', 'Tomatoes', 'Peppers', 'Tomatoes']),
    tbl(tl('piece.lemon_table'), 10.7, -4.7, 'b', ['Lemons', 'Oranges', 'Lemons', 'Oranges', 'Lemons', 'Oranges']),
    tbl(tl('piece.pepper_table'), 13.9, -4.7, 'k', ['Peppers', 'Peppers', 'Peppers', 'Tomatoes', 'Peppers', 'Peppers']),
    up(tl('piece.pumpkin_barrel'), pw('ProduceBin_Round_01', 14.4, -2.15, 'k', { on: [['food/pumpkin', -0.05, 0.03, 0, 0.13], ['food/pumpkin', 0.07, -0.04, 1, 0.13], ['food/pumpkin', 0, 0.02, 2, 0.28]] })),
    tbl(tl('piece.avocado_table'), 10.7, -5.7, 'b', ['Avocados', 'Avocados', 'Bananas', 'Avocados', 'Avocados', 'Avocados']),
    up(tl('piece.tall_planter'), pw('Planter_Tall_01', 12.3, -3.9, 0, { spots: 0 })),
    up(tl('piece.watermelon_bin'), pw('ProduceBin_Round_01', 13.9, -5.7, 'k', { on: [['food/watermelon', -0.07, 0.04, 0, 0.17], ['food/watermelon', 0.07, 0.03, 1, 0.17], ['food/watermelon', 0, -0.07, 2, 0.17]] })),
    tbl(tl('piece.carrot_table'), 13.9, -6.7, 'k', ['Carrots', 'Carrots', 'Potatoes', 'Carrots', 'Onions', 'Carrots']),
    up(tl('piece.tiered_stand'), pw('ProduceStand_Tiered_10', 10.7, -6.7, 'b', { stock: 1 })),
    up(tl('piece.orange_barrel'), pw('ProduceBin_Round_01', 13.9, -7.7, 'k', { on: [['food/orange', -0.08, 0.04, 0, 0.3], ['food/orange', 0.06, 0.06, 1, 0.3], ['food/orange', 0.02, -0.07, 2, 0.3], ['food/orange', -0.05, -0.05, 3, 0.3]] })),
    up(tl('piece.wire_bin'), pw('DumpBin_Wire_01', 10.7, -7.7, 'b', { stock: 1 })),
    up(tl('piece.flower_stand'), pw('FlowerStand_01', 13.9, -8.7, 'k')),
    tbl(tl('piece.lettuce_table'), 10.7, -8.7, 'b', ['Lettuce', 'Lettuce', 'Lettuce', 'Onions', 'Lettuce', 'Lettuce']),
    up(tl('piece.melon_barrel'), pw('ProduceBin_Round_01', 14.4, -0.1, 'k', { stock: 'Melons' })),
    tbl(tl('piece.orange_table'), 10.7, -9.7, 'b', ['Oranges', 'Oranges', 'Oranges', 'Lemons', 'Oranges', 'Oranges']),
    up(tl('piece.berry_bin'), pw('DumpBin_Wire_01', 13.9, -9.7, 'k', { stock: 1 })),
    up(tl('piece.bulk_bins'), pw('ProduceBin_Round_01', 12.3, -8.1, 'k', { spots: 0, stock: 'Melons' })),
    up(tl('piece.basket_stack'), pw('Basket_Stack_01', 13.05, -9.8, 's', { spots: 0 })),
    mat(tl('piece.floor_mat'), 11.7, 12.9, -6.6, -5.4, 0xe3e8c4),
    up(tl('piece.bench'), pw('DiningBench_01', 10.15, -1.7, 'b', { spots: 0 })),
    up(tl('piece.potted_palm'), pw('Planter_Tall_01', 10.0, -0.45, 0, { spots: 0 }))
  ], [SIGN, counter(tl('piece.produce_desk'), 12.5, -9.8, 's', 12.5, -10.25),
    up(tl('piece.fruit_island'), pw('ProduceTable_15', 12.3, -6.0, 'b', { stock: 'Apples' })),
    lights([[12.2, -4.0], [12.2, -7.4]]), HELP,
    up(tl('piece.prize_apple_table'), { sign: 'gold' }, pw('ProduceTable_15', 13.1, -0.55, 's', { stock: 'Apples' }))])
};

// a tiered promo table with goods of another kit on its three tiers: front row, middle row, back, left to right
var TIER = [[-0.2, 0.12, 0.2], [0, 0.12, 0.2], [0.2, 0.12, 0.2], [-0.1, 0, 0.29], [0.1, 0, 0.29], [0, -0.13, 0.38]];
function tt(name, x, z, face, goods) {
  var on = goods.map(function (g, i) {
    var t = TIER[i % 6];
    return [g, t[0], t[1], i * 0.7, t[2]];
  });
  return up(name, pw('Table_Promo_Tiered_01', x, z, face, { on: on }));
}
// something standing on top of a fixture that is already there
function top(name, ref, x, z, y, k) {
  return up(name, { m: ref, x: x, z: z, r: 0, k: k || 1, y: y, flat: 1 });
}
// bakery: tables and cases along the east wall facing the lane, bread racks opposite, a counter with ovens behind
AREAS.bakery = {
  cx: 12.2, cz: -12.3, vacant: [9.7, 14.7, -14.4, -10.4], sign: [11.7, -10.9, 1.9],
  floor: [{ poly: rbox(9.7, 14.7, -14.3, -10.4, 0.9), finish: 0xf0d9aa }],
  ups: ups([
    tt(tl('piece.donut_table'), 13.1, -11.0, 'k', ['food/donut-sprinkles*1.5', 'food/donut-chocolate*1.5', 'food/donut-sprinkles*1.5', 'food/muffin*1.5', 'food/donut-chocolate*1.5', 'food/muffin*1.5']),
    tt(tl('piece.baguette_table'), 13.1, -11.6, 'k', ['pw/Bread_Round_01*1.8', 'pw/Bread_Loaf_Bag_01*1.8', 'pw/Bread_Round_01*1.8', 'pw/Bread_Loaf_Bag_01*1.8', 'pw/Bread_Round_01*1.8', 'pw/Bread_Loaf_Bag_01*1.8']),
    up(tl('piece.bread_rack'), pw('BakeryRack_15', 10.9, -10.98, 'b', { stock: 1 })),
    up(tl('piece.roll_rack'), pw('BakeryRack_15', 10.9, -11.73, 'b', { stock: 1 })),
    up(tl('piece.muffin_case'), pw('BakeryCase_SelfServe_10', 13.1, -12.2, 'k', { stock: 1 })),
    tt(tl('piece.pie_table'), 13.1, -12.8, 'k', ['food/pie*0.55', 'food/pie*0.55', 'food/croissant', 'food/croissant', 'food/pie*0.55', 'food/croissant']),
    up(tl('piece.bagel_case'), pw('BakeryCase_SelfServe_10', 10.9, -13.1, 'b', { stock: 1 })),
    up(tl('piece.loaf_rack'), pw('BakeryRack_15', 10.9, -12.48, 'b', { stock: 1 })),
    up(tl('piece.cake_case'), pw('DisplayCase_Bakery_10', 14.51, -10.85, 'k', { spots: 0 })),
    up(tl('piece.bread_oven'), pw('Oven_Convection_10', 14.51, -12.45, 'k', { spots: 0 })),
    up(tl('piece.pastry_fridge'), pw('Freezer_Upright_01', 14.53, -12.025, 'k', { spots: 0 })),
    up(tl('piece.sample_cart'), pw('SampleCart_01', 14.55, -13.2, 'k', { spots: 0 })),
    top(tl('piece.cake_boxes'), 'pw/Cake_Box_01', 13.1, -11.0, 0.38, 1.6),
    up(tl('piece.bread_boxes'), pw('BreadBox_01', 10.3, -11.35, 'b', { n: 2, spots: 0 })),
    top(tl('piece.bread_box'), 'pw/BreadBox_01', 10.9, -11.73, 0.9, 1.4),
    top(tl('piece.loaf_bags'), 'pw/Bread_Loaf_Bag_01', 10.9, -12.48, 0.9, 2),
    up(tl('piece.bakery_plant'), pw('Planter_Tall_01', 10.3, -12.6, 0, { spots: 0 })),
    top(tl('piece.donut_tray'), 'pw/Donut_Tray_01', 13.1, -12.8, 0.3, 1.4),
    top(tl('piece.baguette_basket'), 'pw/Baguette_Basket_01', 13.1, -11.6, 0.3, 1.4),
    up(tl('piece.bench'), pw('DiningBench_01', 13.8, -10.55, 's', { spots: 0 })),
    up(tl('piece.baking_rug'), { patch: rbox(11.5, 12.5, -13.8, -11.0, 0.3), finish: 0xd8b585 }),
    up(tl('piece.basket_stack'), pw('Basket_Stack_01', 12.3, -10.55, 's', { spots: 0 })),
    up(tl('piece.coffee_station'), pw('CoffeeStation_15', 14.53, -11.475, 'k', { spots: 0 })),
    mat(tl('piece.door_mat'), 11.8, 12.8, -10.8, -10.45, 0xe8c99a)
  ], [SIGN, counter(tl('piece.bakery_desk'), 10.9, -13.8, 'b', 10.4, -13.8),
    up(tl('piece.cake_display'), pw('BakeryCase_SelfServe_10', 12.2, -14.1, 's', { stock: 1 })),
    lights([[11.8, -11.6], [11.8, -13.2]]), HELP,
    up(tl('piece.birthday_cake'), { sign: 'gold' }, { m: 'food/cake-birthday*1.3', x: 14.51, z: -10.85, r: 0, k: 1, y: 0.7, flat: 1 })])
};

// shelf faces taken from a pool of goods: unit i shows four neighbours of it
function nm(names, pool, off) {
  return names.map(function (n, i) {
    var o = (off || 0) + i * 3;
    return [n, sf(pool[o % pool.length], pool[(o + 1) % pool.length], pool[(o + 2) % pool.length], pool[(o + 4) % pool.length])];
  });
}
function f(name, kind, x, z, face, goods, extra, n, flag) {
  return up(name, [kind, x, z, face, goods, extra || null, n || 1, flag]);
}
function eastCaps(z, names, goods) {
  return [cap(names[0], 6.65, z[0], 'b', goods[0]), cap(names[1], 1.45, z[0], 'k', goods[1]), cap(names[2], 6.65, z[1], 'b', goods[2]), cap(names[3], 1.45, z[1], 'k', goods[3])];
}

// a run of Pipework pieces side by side, from x going west (or east when dir is 1): [name, model, width, options]
function pwrun(list, x, z, face, dir) {
  dir = dir || -1;
  return list.map(function (it) {
    var cx = x + dir * it[2] / 2;
    x += dir * it[2];
    return up(it[0], pw(it[1], cx, z, face, it[3]));
  });
}
// the same, each piece a run of ks[i] units side by side: a longer run with the same pieces in the same order
function pwrunk(list, ks, x, z, face) {
  return list.map(function (it, i) {
    var o = {};
    Object.keys(it[3] || {}).forEach(function (key) { o[key] = it[3][key]; });
    o.n = (o.n || 1) * ks[i];
    var w = it[2] * ks[i];
    x -= w;
    return up(it[0], pw(it[1], x + w / 2, z, face, o));
  });
}
function gond(name, model, on) {
  return [name, model, 0.5, { stock: 1, spots: 2, on: on }];
}
// goods of other kits standing along the top of a gondola, [ref, x, y] (x from the middle, y from the floor)
function tops(list) {
  return list.map(function (g) { return ['pw/' + g[0], g[1], 0, 0, g[2]]; });
}

AREAS.pantry = {
  cx: 4.05, cz: -6.6, vacant: [1.25, 6.9, -8.9, -3.3], sign: [4.0, -6.6, 1.9],
  floor: [{ poly: rbox(1.25, 6.9, -8.9, -3.3, 0.5), finish: 'quarry' }],
  ups: ups(runs(
    pwrunk([gond(tl('piece.cereal_gondola'), 'Gondola_Island_10'), gond(tl('piece.pasta_gondola'), 'Gondola_Island_10'),
      [tl('piece.rice_rack'), 'BulkBins_Gravity_10', 0.5, { spots: 2 }],
      gond(tl('piece.soup_gondola'), 'Gondola_Island_10'), gond(tl('piece.canned_veg_gondola'), 'Gondola_Island_10'),
      [tl('piece.flour_rack'), 'BulkBins_Gravity_10', 0.5, { spots: 2 }]], [2, 2, 1, 2, 1, 2], 6.55, -5.5, 's'),
    pwrunk([gond(tl('piece.sauce_gondola'), 'Gondola_Island_10'), gond(tl('piece.baking_gondola'), 'Gondola_Island_10'),
      gond(tl('piece.oil_rack'), 'Gondola_Island_Low_10', tops([['Jug_CookingOil_01', -0.15, 0.7], ['Jug_CookingOil_01', 0.1, 0.7]])),
      gond(tl('piece.spice_pegs'), 'Gondola_Island_Peg_10'), gond(tl('piece.coffee_gondola'), 'Gondola_Island_10'),
      gond(tl('piece.tea_rack'), 'Gondola_Island_Low_10')], [2, 1, 2, 2, 1, 2], 6.55, -7.7, 's'),
    [up(tl('piece.soup_end_cap'), pw('Gondola_EndCap_10', 6.73, -5.5, 'b', { stock: 1 })), up(tl('piece.jar_end_cap'), pw('Gondola_EndCap_10', 1.42, -5.5, 'k', { stock: 1 })),
      up(tl('piece.ketchup_end_cap'), pw('Gondola_EndCap_10', 6.73, -7.7, 'b', { stock: 1 })), up(tl('piece.cereal_end_cap'), pw('Gondola_EndCap_10', 1.42, -7.7, 'k', { stock: 1 }))],
    [up(tl('piece.can_bin'), pw('DumpBin_Wire_01', 2.4, -3.65, 's', { stock: 1 })), up(tl('piece.flour_table'), pw('Table_Promo_Tiered_01', 7.4, -5.55, 'b', { stock: 1 })), up(tl('piece.wire_bin'), pw('DumpBin_Wire_01', 7.35, -6.65, 's', { spots: 0, stock: 1 })),
      up(tl('piece.jar_table'), pw('Table_Promo_Tiered_01', 7.4, -7.75, 'b', { stock: 1 })), mat(tl('piece.entry_mat'), 6.2, 7.0, -5.0, -4.7, 0xf0e3bc),
      up(tl('piece.pasta_table'), pw('Table_Promo_Tiered_01', 0.7, -5.6, 'k', { stock: 1 })), up(tl('piece.bean_table'), pw('Table_Promo_Tiered_01', 0.7, -8.5, 'k', { stock: 1 })),
      up(tl('piece.soup_table'), pw('Table_Promo_Tiered_01', 0.7, -4.9, 'k', { stock: 1 }))]),
    [SIGN, counter(tl('piece.pantry_desk'), 7.4, -8.5, 'b', 6.95, -8.5), up(tl('piece.promo_table'), pw('Table_Promo_Tiered_01', 0.7, -6.65, 'k', { stock: 1 })), lights([[3, -6.6], [5.2, -6.6]]), HELP,
      up(tl('piece.bulk_bins'), { sign: 'gold' }, pw('BulkBins_Gravity_10', 0.7, -7.7, 'k', {}))])
};

AREAS.snacks = {
  cx: 4.05, cz: -11.0, vacant: [1.25, 6.9, -13.2, -8.9], sign: [4.0, -10.9, 2.2],
  floor: [{ poly: rbox(1.25, 6.9, -13.2, -8.9, 0.5), finish: 'checker' }],
  ups: ups(runs(
    pwrunk([gond(tl('piece.chip_gondola'), 'Gondola_Island_10'), [tl('piece.chip_racks'), 'WireRack_Chips_01', 0.6, { stock: 1, n: 2 }],
      [tl('piece.candy_spinners'), 'SpinnerRack_01', 0.5, { stock: 1, n: 2 }], [tl('piece.soda_cooler'), 'DrinkCooler_GrabGo_10', 0.5, { stock: 1 }],
      [tl('piece.juice_cooler'), 'DrinkCooler_GrabGo_10', 0.5, { stock: 1 }], [tl('piece.water_cooler'), 'DrinkCooler_Upright_01', 0.325, { stock: 1 }]], [2, 1, 2, 2, 1, 2], 6.55, -9.9, 's'),
    pwrunk([gond(tl('piece.cracker_gondola'), 'Gondola_Island_10'), gond(tl('piece.nut_rack'), 'Gondola_Island_Low_10'),
      [tl('piece.energy_cooler'), 'DrinkCooler_GrabGo_10', 0.5, { stock: 1 }], [tl('piece.tea_cooler'), 'DrinkCooler_GrabGo_10', 0.5, { stock: 1 }],
      [tl('piece.sports_cooler'), 'DrinkCooler_Upright_01', 0.325, { stock: 1 }], [tl('piece.mint_spinners'), 'SpinnerRack_01', 0.6, { stock: 1, n: 2 }]], [2, 2, 2, 1, 2, 1], 6.55, -12.1, 's'),
    [up(tl('piece.chocolate_end_cap'), pw('Gondola_EndCap_10', 6.73, -9.9, 'b', { stock: 1 })), up(tl('piece.candy_end_cap'), pw('Gondola_EndCap_10', 1.67, -9.9, 'k', { stock: 1 })),
      up(tl('piece.cola_end_cap'), pw('Gondola_EndCap_10', 6.73, -12.1, 'b', { stock: 1, on: tops([['Bottle_Soda_2L_01', -0.1, 0.9], ['Bottle_Soda_2L_01', 0, 0.9], ['Bottle_Soda_2L_01', 0.1, 0.9]]) })),
      up(tl('piece.pretzel_end_cap'), pw('Gondola_EndCap_10', 1.67, -12.1, 'k', { stock: 1 }))],
    [up(tl('piece.soda_table'), pw('Table_Promo_Tiered_01', 4.05, -9.1, 's', { stock: 1, on: tops([['Can_Soda_6Pack_01', -0.15, 0.56], ['Can_Soda_6Pack_01', 0.15, 0.56]]) })),
      up(tl('piece.water_table'), pw('Table_Promo_Tiered_01', 7.4, -9.9, 'b', { stock: 1, on: tops([['Bottle_Water_01', 0, 0.56]]) })), up(tl('piece.recycling'), pw('TrashRecycle_Station_01', 7.35, -11.0, 's', { spots: 0 })),
      up(tl('piece.juice_table'), pw('Table_Promo_Tiered_01', 7.4, -12.1, 'b', { stock: 1, on: tops([['Bottle_Juice_01', 0, 0.56]]) })), up(tl('piece.chips_table'), pw('Table_Promo_Tiered_01', 0.7, -9.9, 'k', { stock: 1 })),
      mat(tl('piece.entry_mat'), 6.2, 7.0, -9.5, -8.9, 0xf0d98a), mat(tl('piece.back_mat'), 1.25, 1.9, -9.5, -8.9, 0xf0d98a),
      up(tl('piece.candy_table'), pw('Table_Promo_Tiered_01', 0.7, -12.85, 'k', { stock: 1 }))]),
    [SIGN, counter(tl('piece.snack_desk'), 7.4, -12.85, 'b', 6.95, -12.85), up(tl('piece.gum_spinner'), pw('SpinnerRack_01', 0.7, -11.0, 'k', { stock: 1 })), lights([[3, -11], [5.2, -11]]), HELP,
      up(tl('piece.drink_machine'), { sign: 'gold' }, pw('VendingMachine_Drink_01', 0.7, -12.1, 'k'))])
};

var FISH = [['pets/animal-fish*2.2', 'pets/animal-fish*2.2'], ['pets/animal-fish*2.2', 'pets/animal-fish*2.2']];
function tank(name, x, ref) {
  return up(name, ['tank', x, -18.0, 's', [[ref, ref], [ref, ref]]]);
}
// a low fence ring on straw with the animal standing in it
function pen(name, x, ref) {
  var z = -17.85;
  var h = 0.42;
  return up(name, { patch: rbox(x - h, x + h, z - h, z + h, 0.1), finish: 0xe3cf8a }, m('forest/fence', x, z - h, 0, 0.84), m('forest/fence', x, z + h, 0, 0.84),
    m('forest/fence', x - h, z, Math.PI / 2, 0.84), m('forest/fence', x + h, z, Math.PI / 2, 0.84), { m: ref, x: x, z: z, r: 0.6, k: 1, y: 0, flat: 1 });
}
AREAS.pets = {
  cx: 4.05, cz: -15.8, vacant: [1.25, 6.9, -18.4, -13.2], sign: [4.0, -15.0, 1.6],
  floor: [{ poly: rbox(1.25, 6.9, -18.4, -13.2, 0.5), finish: 0xcfe4bf }],
  ups: ups(runs(
    pwrun([gond(tl('piece.dog_food_gondola'), 'Gondola_Island_10'), gond(tl('piece.cat_food_rack'), 'Gondola_Island_Low_10', tops([['Bag_PetFood_01*1.4', -0.13, 0.7], ['Bag_PetFood_01*1.4', 0.13, 0.7]])),
      gond(tl('piece.puppy_food_gondola'), 'Gondola_Island_10'), gond(tl('piece.kitten_food_rack'), 'Gondola_Island_Low_10', tops([['Bag_PetFood_01*1.4', -0.13, 0.7], ['Bag_PetFood_01*1.4', 0.13, 0.7]])),
      gond(tl('piece.dog_treat_gondola'), 'Gondola_Island_10'), gond(tl('piece.cat_treat_rack'), 'Gondola_Island_Low_10', tops([['Bag_PetFood_01*1.4', 0, 0.7]]))], 5.5, -13.9, 's'),
    pwrun([gond(tl('piece.bird_seed_gondola'), 'Gondola_Island_10'), gond(tl('piece.fish_food_gondola'), 'Gondola_Island_10'),
      gond(tl('piece.litter_rack'), 'Gondola_Island_Low_10', tops([['Bag_PetFood_01*1.4', -0.13, 0.7], ['Bag_PetFood_01*1.4', 0.13, 0.7]])),
      gond(tl('piece.chew_toy_pegs'), 'Gondola_Island_Peg_10'), gond(tl('piece.collar_pegs'), 'Gondola_Island_Peg_10'), gond(tl('piece.pet_bed_rack'), 'Gondola_Island_Low_10')], 5.5, -16.1, 's'),
    [up(tl('piece.treat_end_cap'), pw('Gondola_EndCap_10', 5.68, -13.9, 'b', { stock: 1 })),
      up(tl('piece.dog_toy_end_cap'), pw('Gondola_EndCap_10', 2.37, -13.9, 'k', { stock: 1 }), { m: 'pets/animal-dog*3', x: 2.37, z: -13.9, r: -1.57, k: 1, y: 0.9, flat: 1 }),
      up(tl('piece.catnip_end_cap'), pw('Gondola_EndCap_10', 5.68, -16.1, 'b', { stock: 1 }), { m: 'pets/animal-cat*2.5', x: 5.68, z: -16.1, r: 1.57, k: 1, y: 0.9, flat: 1 }),
      up(tl('piece.leash_end_cap'), pw('Gondola_EndCap_10', 2.37, -16.1, 'k', { stock: 1 }))],
    [up(tl('piece.pet_food_table'), pw('Table_Promo_Tiered_01', 5.7, -3.65, 's', { stock: 1, on: tops([['Bag_PetFood_01', -0.15, 0.56], ['Bag_PetFood_01', 0.15, 0.56]]) })), tank(tl('piece.fish_tank'), 1.75, 'pets/animal-fish*2.2'),
      pen(tl('piece.puppy_pen'), 2.82, 'pets/animal-dog*2.5'), pen(tl('piece.kitten_pen'), 3.9, 'pets/animal-cat*2.5'),
      up(tl('piece.wire_bin'), pw('DumpBin_Wire_01', 6.05, -15.0, 's', { spots: 0, stock: 1 })), up(tl('piece.pet_rug'), { patch: rbox(6.05, 6.85, -17.35, -16.55, 0.2), finish: 0xe6b8a8 }),
      perch(tl('piece.dog_bed'), 'furn/rugRound', 6.45, -16.95, 0.06, 1.0), up(tl('piece.ball_table'), pw('Table_Promo_Tiered_01', 1.45, -15.0, 'k', { stock: 1 }))]),
    [SIGN, counter(tl('piece.pet_desk'), 6.7, -14.5, 'b', 6.25, -14.5),
      up(tl('piece.adoption_corner'), pw('Table_Promo_Tiered_01', 6.65, -13.6, 'b', { stock: 1, on: tops([['Bag_PetFood_01', -0.15, 0.56], ['Bag_PetFood_01', 0.15, 0.56]]) }), on('pets/animal-dog*3', 6.2, -13.6, 0, 1, 1.2), on('pw/Bowl_01*3', 6.6, -13.6, 0.48)),
      lights([[3, -15], [5.2, -15]]), HELP,
      up(tl('piece.fish_tanks'), { sign: 'gold' }, ['tank', 4.95, -18.0, 's', FISH], ['tank', 5.95, -18.0, 's', FISH])])
};

// the power wall: coolers along the back wall, open freezers and wells as islands in front of them
// two rows of three goods in the well of an open island, left to right, back row first
function well(refs, y, k) {
  var out = [];
  for (var i = 0; i < 6; i++) out.push([refs[i % refs.length], (i % 3 - 1) * 0.28, i < 3 ? -0.1 : 0.1, i * 0.9, y, k || 1]);
  return out;
}
function dairyIsland(name, x, refs, k) {
  return up(name, pw('IslandFreezer_Open_20', x, -19.7, 's', { on: well(refs, 0.3, k) }));
}
function cooler(name, kind, x) {
  return up(name, pw(kind, x, -21.97, 's', { stock: 1 }));
}
var CHEESE = 'food/cheese*0.3';
var PUD = 'food/pudding';
AREAS.dairy = {
  cx: 4.0, cz: -21.0, vacant: [0.1, 8.0, -22.2, -18.6], sign: [4.0, -20.5, 1.8],
  floor: [{ poly: rbox(0.1, 7.9, -21.7, -19.5, 0.5), finish: 0xc2dcf2 }],
  ups: ups([
    cooler(tl('piece.milk_cooler'), 'Multideck_Open_20', 1.1),
    cooler(tl('piece.yogurt_cooler'), 'Multideck_Open_20', 2.1),
    cooler(tl('piece.egg_cooler'), 'CoolerDoors_2Door_15', 2.975),
    cooler(tl('piece.pudding_cooler'), 'Multideck_Open_20', 3.85),
    cooler(tl('piece.cream_cooler'), 'CoolerDoors_2Door_15', 4.725),
    cooler(tl('piece.butter_cooler'), 'DrinkCooler_Upright_01', 5.275),
    cooler(tl('piece.juice_cooler'), 'DrinkCooler_Upright_01', 5.675),
    dairyIsland(tl('piece.cheese_island'), 1.4, [CHEESE, PUD, 'pw/Carton_Milk_01', PUD], 1.6),
    dairyIsland(tl('piece.dessert_island'), 2.4, [PUD, 'pw/Carton_JuiceBox_3Pack_01', PUD], 1.8),
    dairyIsland(tl('piece.dip_island'), 3.4, ['pw/Carton_JuiceBox_3Pack_01', PUD, 'pw/Carton_Milk_01'], 1.8),
    dairyIsland(tl('piece.spread_island'), 4.4, ['pw/Carton_Eggs_01', 'pw/Carton_Milk_01', 'pw/Jug_Milk_01'], 1.6),
    dairyIsland(tl('piece.sour_cream_island'), 5.4, ['pw/Carton_JuiceBox_3Pack_01', 'pw/Carton_Milk_01', PUD], 1.8),
    dairyIsland(tl('piece.snack_cheese'), 6.4, ['pw/Carton_JuiceBox_3Pack_01', PUD, 'pw/Carton_Milk_01'], 1.8),
    up(tl('piece.spare_baskets'), pw('Basket_Stack_01', 4.0, -18.85, 'b', { spots: 0 })),
    up(tl('piece.recycling'), pw('TrashRecycle_Station_01', 6.6, -22.05, 's', { spots: 0 })),
    up(tl('piece.dairy_plant'), pw('Planter_Tall_01', 0.3, -21.55, 0, { spots: 0 })),
    up(tl('piece.tall_planter'), pw('Planter_Tall_01', 7.1, -22.03, 0, { spots: 0 })),
    up(tl('piece.juice_end_cap'), pw('Gondola_EndCap_Low_10', 6.1, -22.07, 's', { stock: 1 })),
    up(tl('piece.ice_bags'), pw('IceBag_01', 7.6, -22.1, 0, { n: 3, spots: 0 })),
    up(tl('piece.full_basket'), pw('Basket_Hand_Full_01', 1.0, -20.55, 0, { spots: 0 })),
    up(tl('piece.basket_stack'), pw('Basket_Stack_01', 0.4, -20.35, 'b', { spots: 0 })),
    up(tl('piece.trash_can'), pw('TrashCan_StepOn_01', 7.85, -19.1, 's', { spots: 0 })),
    mat(tl('piece.dairy_mat'), 1.4, 2.9, -21.0, -19.9, 0xd7e6f6),
    up(tl('piece.bench'), pw('DiningBench_01', 0.3, -20.95, 'b', { spots: 0 }))
  ], [SIGN, counter(tl('piece.dairy_desk'), 7.1, -20.7, 'k', 7.55, -20.7), dairyIsland(tl('piece.cheese_display'), 7.4, [CHEESE, PUD, 'pw/Carton_JuiceBox_3Pack_01', PUD], 1.6), lights([[2.5, -20.6], [5.5, -20.6]]), HELP,
    up(tl('piece.cheese_and_yogurt_chest'), { sign: 'gold' }, pw('IceCream_Chest_01', 0.45, -19.7, 's', { on: [[CHEESE, -0.1, 0, 0.5, 0.3], [CHEESE, 0.1, 0, 1.4, 0.3], ['pw/Yogurt_4Pack_01', 0, 0.05, 0, 0.35, 1.6]] }))])
};

function freezer(name, kind, x) {
  return up(name, pw(kind, x, -19.7, 's', { stock: 1 }));
}
// a freezer door on the back wall
function door(name, x) {
  return up(name, pw('FreezerDoors_2Door_15', x, -21.97, 's', { stock: 1 }));
}
AREAS.frozen = {
  cx: -4.5, cz: -21.0, vacant: [-8.0, -1.0, -22.2, -18.9], sign: [-4.5, -20.5, 1.8],
  floor: [{ poly: rbox(-7.9, -1.1, -21.7, -19.5, 0.5), finish: 0xafcdee }],
  ups: ups([
    door(tl('piece.ice_cream_cooler'), -7.5), door(tl('piece.pizza_cooler'), -6.75), door(tl('piece.veg_cooler'), -6), door(tl('piece.popsicle_cooler'), -5.25), door(tl('piece.dinner_cooler'), -4.5), door(tl('piece.fries_cooler'), -3.75),
    freezer(tl('piece.ice_cream_chest'), 'IslandFreezer_Coffin_20', -5.9),
    freezer(tl('piece.pizza_chest'), 'IslandFreezer_Open_20', -4.9),
    freezer(tl('piece.pops_chest'), 'IslandFreezer_Coffin_20', -3.9),
    freezer(tl('piece.bagged_veg_chest'), 'IslandFreezer_Open_20', -2.9),
    freezer(tl('piece.waffle_chest'), 'IslandFreezer_End_10', -2.15),
    up(tl('piece.spare_baskets'), pw('Basket_Stack_01', -7.2, -20.4, 'b', { spots: 0 })),
    up(tl('piece.recycling'), pw('TrashRecycle_Station_01', -6.2, -20.3, 's', { spots: 0 })),
    up(tl('piece.frozen_plant'), pw('Planter_Tall_01', -6.75, -20.3, 0, { spots: 0 })),
    up(tl('piece.full_basket'), pw('Basket_Hand_Full_01', -5.75, -20.3, 0.4, { spots: 0 })),
    door(tl('piece.meal_cooler'), -3.0),
    up(tl('piece.basket_stack'), pw('Basket_Stack_01', -5.4, -20.3, 0.2, { spots: 0 })),
    up(tl('piece.ice_bags'), pw('IceBag_01', -4.7, -20.3, 0, { n: 3, spots: 0 })),
    door(tl('piece.dessert_cooler'), -2.25),
    up(tl('piece.tub_chest'), pw('IceCream_Chest_01', -2.8, -20.9, 's', { on: [['pw/Tub_IceCream_01', -0.12, 0, 0, 0.43, 2.4], ['pw/Tub_IceCream_01', 0.02, 0, 1, 0.43, 2.4], ['pw/Tub_IceCream_01', 0.14, 0, 2, 0.43, 2.4]] })),
    up(tl('piece.popsicle_chest'), pw('IceCream_Chest_01', -3.5, -20.9, 's', { on: [['food/popsicle*0.3', -0.12, 0, 0, 0.43], ['food/popsicle-chocolate*0.3', 0.02, 0, 1, 0.43], ['food/popsicle*0.3', 0.14, 0, 2, 0.43]] })),
    up(tl('piece.trash_can'), pw('TrashCan_StepOn_01', -4.05, -20.3, 0.2, { spots: 0 })),
    up(tl('piece.cup_chest'), pw('IceCream_Chest_01', -2.1, -20.9, 's', { on: [['food/ice-cream-cup*0.4', -0.12, 0, 0, 0.43], ['food/ice-cream-cup*0.4', 0.02, 0, 1, 0.43], ['food/ice-cream-cup*0.4', 0.14, 0, 2, 0.43]] })),
    mat(tl('piece.cold_floor_mat'), -6.6, -2.2, -20.95, -20.0, 0xc7dcf0)
  ], [SIGN, counter(tl('piece.frozen_desk'), -1.55, -21.5, 'k', -1.32, -21.5), up(tl('piece.ice_cream_island'), pw('IslandFreezer_End_10', -6.65, -19.7, 's', { stock: 1 })), lights([[-6, -20.6], [-3, -20.6]]), HELP,
    up(tl('piece.freezer_island_end'), { sign: 'gold' }, pw('IslandFreezer_End_10', -1.65, -19.7, 'b', { stock: 1 }))])
};

function deli(name, z) {
  return up(name, pw('SelfServe_Meat_20', 13.2, z, 'k', { stock: 1 }));
}
function meatWall(name, kind, x) {
  return up(name, pw(kind, x, -21.97, 's', { stock: 1 }));
}
function meatChest(name, z, refs) {
  return up(name, pw('IslandFreezer_Open_20', 11.3, z, 'k', { on: well(refs, 0.3, 1.6) }));
}
AREAS.meat = {
  cx: 12.0, cz: -18.4, vacant: [9.7, 14.7, -22.2, -14.4], sign: [12.0, -20.5, 2.2],
  floor: [{ poly: rbox(9.7, 14.7, -18.4, -14.4, 0.6), finish: 0xf2ddd8 }, { poly: rbox(9.1, 14.7, -21.7, -19.5, 0.4), finish: 0xf2ddd8 }],
  ups: ups([
    deli(tl('piece.beef_case'), -15.0), deli(tl('piece.rib_case'), -16.0), deli(tl('piece.sausage_case'), -17.0), deli(tl('piece.fish_case'), -18.0),
    meatWall(tl('piece.turkey_cooler'), 'Multideck_Open_20', 10.45),
    meatWall(tl('piece.burger_cooler'), 'Multideck_Open_20', 11.45),
    meatWall(tl('piece.seafood_cooler'), 'Multideck_Open_20', 12.45),
    meatWall(tl('piece.rib_cooler'), 'Multideck_Open_20', 13.45),
    meatWall(tl('piece.ham_cooler'), 'CoolerDoors_2Door_15', 14.325),
    up(tl('piece.meat_fridge'), pw('Freezer_Upright_01', 14.53, -14.8, 'k', { spots: 0 })),
    up(tl('piece.seafood_case'), pw('ServiceCase_Seafood_20', 12.6, -19.6, 's')),
    up(tl('piece.slicer_cart'), pw('SampleCart_01', 9.95, -15.5, 'b', { spots: 0, on: [['pw/DeliScale_Printer_01', 0, 0, 0, 0.48]] })),
    meatChest(tl('piece.bacon_chest'), -15, ['pw/Tray_Meat_01', 'food/bacon-raw*0.5', 'pw/Tray_Meat_01']),
    meatChest(tl('piece.ham_chest'), -16, ['food/whole-ham*0.4', 'pw/Tray_Meat_01', 'food/whole-ham*0.4']),
    meatChest(tl('piece.sausage_chest'), -17, ['food/hot-dog-raw*0.7', 'pw/Tray_Meat_01', 'food/sausage*0.7']),
    up(tl('piece.sample_cart'), pw('SampleCart_01', 12.25, -14.6, 'k', { spots: 0 })),
    up(tl('piece.meat_floor'), { patch: rbox(10.2, 12.6, -17.8, -14.6, 0.3), finish: 0xe9c9c2 }),
    up(tl('piece.brine_tubs'), pw('FoodTub_Stack_01', 9.9, -14.85, 0, { spots: 0 })),
    up(tl('piece.butcher_case'), pw('ServiceCase_Meat_20', 10.5, -19.6, 's')),
    up(tl('piece.meat_tubs'), pw('FoodTub_Stack_01', 14.58, -15.4, 0, { spots: 0 })),
    mat(tl('piece.cold_mat'), 13.9, 14.6, -17.1, -15.8, 0xe3bdb5),
    mat(tl('piece.service_mat'), 10.2, 12.9, -18.9, -18.5, 0xe3bdb5),
    up(tl('piece.basket_stack'), pw('Basket_Stack_01', 9.82, -19.6, 'b', { spots: 0 })),
    up(tl('piece.ice_bags'), pw('IceBag_01', 14.6, -16.7, 'k', { n: 2, spots: 0 }))
  ], [SIGN, counter(tl('piece.meat_desk'), 13.45, -19.6, 's', 13.45, -20.05), up(tl('piece.meat_island'), pw('SelfServe_Meat_20', 11.55, -19.6, 's', { stock: 1 })), lights([[11.8, -20.6], [13.5, -16.5]]), HELP,
    up(tl('piece.drinks_cooler'), { sign: 'gold' }, pw('DrinkCooler_Upright_01', 9.95, -20.5, 's', { stock: 1 }))])
};

// general merchandise, west
function fx(name, kind, x, z, face, goods, extra, n, flag) {
  return up(name, [kind, x, z, face, goods, extra || null, n || 1, flag]);
}
// something standing on a fixture or the floor that takes no room of its own
function on(ref, x, z, y, k, r) {
  return { m: ref, x: x, z: z, r: r || 0, k: k || 1, y: y, flat: 1 };
}
function perch(name, ref, x, z, y, k, r) {
  return up(name, on(ref, x, z, y, k, r));
}
function mat(name, x0, x1, z0, z1, c) {
  return up(name, { patch: rbox(x0, x1, z0, z1, Math.min(0.2, (x1 - x0) / 3, (z1 - z0) / 3)), finish: c });
}
// a cabinet with a till on it
function till(x, z, face, flag) {
  return ['furn/kitchenCabinet', x, z, face, null, [['shop/cash-register*0.4', 0, 0, 0, 0.405]], 1, flag || 'staff'];
}
var GBALL = ['golf/ball-blue*2', 'golf/ball-red*2', 'golf/ball-green*2'];
// the six units of a west row, from the loop aisle in; each face shows four neighbours of a pool of goods
function lane(z, names, pool, off) {
  return names.map(function (n, i) {
    var o = (off || 0) + i * 3;
    return unit(n, -6.05 + i * 0.8, z, sf(pool[o % pool.length], pool[(o + 1) % pool.length], pool[(o + 2) % pool.length], pool[(o + 4) % pool.length]));
  });
}
var XM = 'holiday/';
var XP = [XM + 'present-a-cube*0.35', XM + 'present-b-round*0.35', XM + 'present-a-round*0.35', XM + 'present-b-cube*0.35', XM + 'present-a-rectangle*0.3'];
// goods for the opts.on of a Pipework fixture, in the fixture's own frame (world units: x across, z toward its front, y from the floor).
// shelves of a gondola, per goods across each shelf, lowest shelf first, the front face and then the back
function shelfGoods(refs, per, o) {
  o = o || {};
  var out = [];
  var n = 0;
  (o.zs || [0.25, -0.25]).forEach(function (z) {
    (o.ys || [0.15, 0.55, 0.95, 1.35]).forEach(function (y) {
      for (var j = 0; j < per; j++) out.push([refs[n++ % refs.length], (j - (per - 1) / 2) * 0.84 / per * PW, z * PW, (z < 0 ? Math.PI : 0) + (o.turn || 0), (y + 0.02) * PW]);
    });
  });
  return out;
}
// hooks of a peg gondola, four across and three down on each face; drop is how far a pack hangs below its hook
function pegGoods(refs, drop, o) {
  o = o || {};
  var out = [];
  var n = 0;
  (o.zs || [0.11, -0.11]).forEach(function (z) {
    (o.ys || [1.58, 1.09, 0.6]).forEach(function (y) {
      (o.xs || [-0.33, -0.11, 0.11, 0.33]).forEach(function (x) {
        out.push([refs[n++ % refs.length], x * PW, z * PW, z < 0 ? Math.PI : 0, y * PW - drop]);
      });
    });
  });
  return out;
}
// the three tiers of a promo table: [z, y, count, gap] from the front
function tierGoods(refs, rows) {
  var out = [];
  var n = 0;
  (rows || [[0.125, 0.225, 4, 0.13], [0, 0.35, 3, 0.13]]).forEach(function (r) {
    for (var j = 0; j < r[2]; j++) out.push([refs[n++ % refs.length], (j - (r[2] - 1) / 2) * r[3], r[0], 0, r[1]]);
  });
  return out;
}
// a podium with a register, the clerk standing beside it
function counter(name, x, z, face, sx, sz) {
  return up(name, pw('HostStand_01', x, z, face, { spots: 0, on: [['pw/Register_Classic_01', 0, 0, 0, 0.58]] }), { staff: [sx, sz, face] });
}
var TBOX = BOX.map(function (r) { return r + '*0.5'; });

var SGIFT = ['present-a-round', 'present-b-cube', 'present-a-cube', 'present-b-round', 'present-a-rectangle'].map(function (p) { return XM + p + '*0.25'; });
// a tree standing on a pallet
function xmasTree(name, ref, x, z, k) {
  return up(name, pw('Pallet_01', x, z, 's'), { m: ref, x: x, z: z, r: 0, k: k || 1, y: 0.06, flat: 1 });
}
// trees on pallets, then the wall gondolas and a cap, along the north line; the tables in a row in front
var SW = xs(-12.2, [0.5, 0.5, 0.5, 0.5]);
var ST = xs(-13.7, [0.6, 0.6, 0.6]);
var TREES = xs(-14.7, [0.63, 0.63, 0.63, 0.63]);
AREAS.seasonal = {
  cx: -12.2, cz: -3.0, vacant: [-14.7, -9.7, -4.9, -0.3], sign: [-10.92, -3.9, 1.9],
  floor: [{ poly: rbox(-14.7, -9.7, -4.9, -0.3, 0.6), finish: 0xf1e2e2 }],
  ups: ups([
    xmasTree(tl('piece.christmas_tree'), 'holiday/tree-decorated*0.6', TREES[0], -4.45),
    up(tl('piece.present_table'), pw('Table_Promo_Tiered_01', ST[0], -2.9, 's', { on: tierGoods(SGIFT, [[0.125, 0.225, 4, 0.13], [0, 0.35, 3, 0.13], [-0.125, 0.475, 2, 0.13]]) })),
    up(tl('piece.ornament_shelf'), pw('Gondola_Wall_10', SW[0], -4.55, 's', { on: shelfGoods(SGIFT.slice(0, 2).concat([XM + 'lantern*0.25']), 3, { zs: [0.03] }) })),
    up(tl('piece.candy_cane_end'), pw('Gondola_EndCap_10', -9.825, -4.55, 'b', { on: shelfGoods([XM + 'candy-cane-red*0.35', XM + 'candy-cane-green*0.35'], 3, { zs: [0.03] }) })),
    up(tl('piece.train_table'), pw('Table_Promo_Tiered_01', ST[1], -2.9, 's', { on: [[XM + 'train-locomotive*0.3', -0.12, 0.125, 0, 0.225], [XM + 'train-wagon*0.3', 0.12, 0.125, 0, 0.225], [XM + 'train-tender*0.3', 0, 0, 0, 0.35]] })),
    up(tl('piece.stocking_shelf'), pw('Gondola_Wall_10', SW[1], -4.55, 's', { on: shelfGoods([XM + 'sock-green*0.3', XM + 'sock-red*0.3'], 3, { zs: [0.03] }) })),
    up(tl('piece.snowman_table'), pw('Table_Promo_Tiered_01', ST[2], -2.9, 's', { on: [[XM + 'snowman*0.25', -0.15, 0.125, 0.3, 0.225], [XM + 'nutcracker*0.3', 0.1, 0.1, 0, 0.225], [XM + 'gingerbread-man*0.4', 0.25, 0.12, 0, 0.225], [XM + 'snowman*0.2', 0, -0.02, 0, 0.35]] })),
    up(tl('piece.gift_wrap_shelf'), pw('Gondola_Wall_10', SW[2], -4.55, 's', { on: shelfGoods(SGIFT.slice(2), 3, { zs: [0.03] }) })),
    xmasTree(tl('piece.spruce_tree'), 'nature/tree_pineRoundC*0.4', TREES[1], -4.45),
    up(tl('piece.lantern_shelf'), pw('Gondola_Wall_10', SW[3], -4.55, 's', { on: shelfGoods([XM + 'lantern*0.3', SGIFT[1], 'furn/lampSquareTable*0.8'], 3, { zs: [0.03] }) })),
    xmasTree(tl('piece.pine_tree'), 'nature/tree_small*0.5', TREES[2], -4.45),
    up(tl('piece.sled_bin'), pw('DumpBin_Wire_01', -11.7, -2.9, 's', { on: [[XM + 'sled*0.3', 0, 0.02, 0.3, 0.3], [XM + 'sled*0.3', 0.05, -0.04, -0.2, 0.36], [XM + 'nutcracker*0.3', -0.15, 0.04, 0, 0.3]] })),
    perch(tl('piece.wreath'), XM + 'wreath-decorated*0.5', SW[2], -4.6, 0.92),
    mat(tl('piece.snow_patch'), -14.3, -10.2, -1.7, -0.6, 0xf6f6fa),
    mat(tl('piece.holiday_rug'), -13.9, -11.4, -3.35, -2.45, 0xcf8d8d),
    perch(tl('piece.star_lantern'), 'furn/lampRoundTable', SW[3], -4.55, 0.92),
    up(tl('piece.gift_bin'), pw('DumpBin_Wire_01', -14.45, -2.9, 'b', { spots: 0, on: [[XP[0], 0, 0.03, 0, 0.2], [XP[1], 0.08, -0.05, 0.5, 0.2], [XP[2], -0.08, 0.05, 1, 0.2]] })),
    up(tl('piece.holiday_planter'), pw('Planter_Tall_01', -14.45, -1.0, 0, { spots: 0 })),
    perch(tl('piece.candy_cane'), XM + 'candy-cane-red*0.5', -9.825, -4.55, 0.92),
    perch(tl('piece.shelf_snowman'), XM + 'snowman*0.25', SW[0], -4.55, 0.92),
    d(tl('piece.present_pile'), XP[1], -10.4, -0.75, 0.3, 1.3),
    perch(tl('piece.shelf_presents'), XP[0], SW[1], -4.55, 0.92),
    d(tl('piece.gingerbread'), XM + 'gingerbread-man*0.4', -10.4, -2.1, 0.2, 1.2),
    perch(tl('piece.stocking_topper'), XM + 'sock-red*0.5', SW[1], -4.55, 0.92)
  ], [SIGN, counter(tl('piece.gift_counter'), -10.1, -1.2, 'k', -9.82, -1.2),
    xmasTree(tl('piece.giant_tree'), 'nature/tree_fat*0.45', TREES[3], -4.45),
    lights([[-13, -3.4], [-11.2, -3.4]]), HELP,
    up(tl('piece.santa_display'), { sign: 'gold' }, pw('PalletDisplay_Half_01', -11.1, -2.9, 's', { on: [[XM + 'sled*0.35', 0, 0.1, 0, 0.225], [XM + 'reindeer*0.35', 0, 0, 0, 0.375]] }))])
};

// two rows of racks and tables from the aisle side, shoe caps along the north line, the window and mirror on the west wall
function xw(x0, ws) {
  var out = [];
  ws.forEach(function (w) {
    out.push(+(x0 - w / 2).toFixed(3));
    x0 -= w;
  });
  return out;
}
var CRA = xw(-10.35, [0.5, 0.6, 0.5, 0.5, 0.6]);
var CRB = xw(-10.35, [0.5, 0.6, 0.6, 0.5, 0.5, 0.6]);
var CSH = xw(-10.6, [0.5, 0.5, 0.5, 0.5]);
var CZA = -6.1;
var CZB = -7.6;
AREAS.clothes = {
  cx: -12.2, cz: -8.0, vacant: [-14.7, -9.7, -10.9, -5.0], sign: [-12.5, -10.3, 1.9],
  floor: [{ poly: rbox(-14.7, -9.7, -10.8, -5.1, 0.6), finish: 'carpet' }],
  ups: ups([
    rail(tl('piece.shirt_rack'), CRA[0], CZA, 's'),
    up(tl('piece.tee_table'), pw('Table_Promo_Tiered_01', CRA[1], CZA, 's', { stock: 1 })),
    dummy(tl('piece.window_mannequin'), -10.0, CZA),
    rail(tl('piece.jacket_rack'), CRA[2], CZA, 's'),
    rail(tl('piece.coat_rack'), CRA[3], CZA, 's'),
    up(tl('piece.sweater_table'), pw('Table_Promo_Tiered_01', CRA[4], CZA, 's', { stock: 1 })),
    rail(tl('piece.kids_rack'), CRB[0], CZB, 's'),
    dummy(tl('piece.suit_mannequin'), -10.0, CZB),
    up(tl('piece.denim_table'), pw('Table_Promo_Tiered_01', CRB[1], CZB, 's', { stock: 1 })),
    up(tl('piece.sock_table'), pw('Table_Promo_Tiered_01', CRB[2], CZB, 's', { stock: 1 })),
    rail(tl('piece.skirt_rack'), CRB[3], CZB, 's'),
    rail(tl('piece.hoodie_rack'), CRB[4], CZB, 's'),
    up(tl('piece.hoodie_table'), pw('Table_Promo_Tiered_01', CRB[5], CZB, 's', { stock: 1 })),
    up(tl('piece.sneaker_end'), pw('Gondola_EndCap_Low_10', CSH[0], -10.76, 's', { stock: 1 })),
    up(tl('piece.boot_end'), pw('Gondola_EndCap_Low_10', CSH[1], -10.76, 's', { stock: 1 })),
    up(tl('piece.sandal_end'), pw('Gondola_EndCap_Low_10', CSH[2], -10.76, 's', { stock: 1 })),
    up(tl('piece.slipper_end'), pw('Gondola_EndCap_Low_10', CSH[3], -10.76, 's', { stock: 1 })),
    up(tl('piece.fitting_rooms'), { box: [-14.7, -13.55, -10.8, -9.95, 0, 0.9], c: 0x8a7a68 }, { box: [-14.55, -13.7, -9.97, -9.93, 0.05, 0.85], c: 0xe9dcc4 }),
    up(tl('piece.wall_mirror'), { box: [-14.7, -14.62, -9.95, -8.75, 0.1, 0.85], c: 0xb8d4e0 }),
    d(tl('piece.kids_mannequin'), 'shop/mannequin*0.7', -14.2, -9.4, Math.PI / 2),
    d(tl('piece.clothes_plant'), 'furn/pottedPlant', -14.45, -5.3, 0, 0.9),
    mat(tl('piece.carpet_runner'), -13.3, -10.5, -9.1, -8.6, 0x6f84a8),
    d(tl('piece.hanger_boxes'), 'furn/cardboardBoxOpen', -14.35, -6.2, 0.2, 1.2),
    perch(tl('piece.hat_boxes'), 'furn/cardboardBoxOpen', CRA[4], CZA, 0.475, 0.6)
  ], [SIGN, counter(tl('piece.cash_wrap'), -10.05, -10.35, 'k', -9.8, -10.35),
    up(tl('piece.window_display'), { box: [-14.65, -13.75, -8.75, -7.75, 0, 0.12], c: 0xd9c9a8, flat: 1 }, pw('Slatwall_Panel_10', -14.58, -8.25, 'b', { n: 2, spots: 0 }), m('shop/mannequin', -14.2, -8.5, Math.PI / 2), m('shop/mannequin', -14.2, -8.0, Math.PI / 2)),
    lights([[-13, -6.8], [-11, -8.3]]), HELP,
    up(tl('piece.fashion_podium'), { sign: 'gold' }, { box: [-10.4, -9.75, -9.3, -8.6, 0, 0.1], c: 0xe0b43a }, m('shop/mannequin', -10.05, -8.95, Math.PI / 2))])
};

// tents on slatwall and a row of camp fixtures along the north line, a second row of tables and racks facing the same walk
var SPN = xs(-14.7, [0.56, 0.56, 0.56, 0.82, 0.5, 0.4, 0.4]);
var SPS = xs(-14.3, [0.5, 0.6, 0.6]);
var SZN = -14.4;
var SZS = -12.2;
// a tent on a slatwall panel
function tentAt(name, x, ref) {
  var u = fx(name, ref, x, SZN, 's');
  u.piece.push(pw('Slatwall_Panel_10', x, SZN - 0.36, 's', { spots: 0 }));
  return u;
}
AREAS.sports = {
  cx: -12.2, cz: -12.9, vacant: [-14.7, -9.7, -14.8, -10.9], sign: [-11.0, -13.35, 1.7],
  floor: [{ poly: rbox(-14.7, -9.7, -14.7, -11.0, 0.6), finish: 0xd9e4ee }],
  ups: ups([
    up(tl('piece.ball_bin'), pw('DumpBin_Wire_01', SPN[5], SZN, 's', { stock: 1 })),
    tentAt(tl('piece.dome_tent'), SPN[0], 'surv/tent-canvas@9,3>8,2'),
    up(tl('piece.skateboard_rack'), pw('Gondola_Island_Low_10', SPS[0], SZS, 's', { on: [['skate/skateboard*0.4', -0.1, 0.1, 0, 0.24], ['skate/skateboard*0.4', 0.1, 0.1, 0, 0.24], ['skate/skateboard*0.4', 0, 0.1, 0, 0.42]] })),
    tentAt(tl('piece.camp_tent'), SPN[1], 'surv/tent-canvas@9,3>0,2'),
    up(tl('piece.bedroll_table'), pw('Table_Promo_Tiered_01', SPS[1], SZS, 's', { on: [['surv/bedroll-packed*0.9', -0.12, 0, 0, 0.33], ['surv/bedroll-packed*0.9', 0.12, 0, 0, 0.33], ['surv/bedroll-packed*0.9', 0.05, -0.1, 0, 0.475]] })),
    tentAt(tl('piece.family_tent'), SPN[2], 'surv/tent-canvas@9,3>4,2'),
    up(tl('piece.camp_stove_table'), pw('Table_Promo_Tiered_01', SPS[2], SZS, 's', { on: [['food/pot*0.5', -0.15, 0, 0, 0.33], ['food/pan*0.5', 0.15, 0, 0, 0.33]] })),
    up(tl('piece.ice_chest'), pw('IceChest_Outdoor_01', SPN[3], SZN, 's')),
    rail(tl('piece.jersey_rack'), SPN[4], SZN, 's'),
    d(tl('piece.canoe'), 'nature/canoe*1.0', -14.25, -13.4, 0),
    up(tl('piece.yoga_balls'), pw('DumpBin_Wire_01', SPN[6], SZN, 's', { stock: 1 })),
    mat(tl('piece.turf_mat'), -14.3, -10.2, -12.6, -11.4, 0x7fb069),
    d(tl('piece.trail_marker'), 'car/cone', -10.1, -13.3, 0, 0.8),
    d(tl('piece.cap_boxes'), 'furn/cardboardBoxClosed', -10.2, -12.0, 0.2, 1.0),
    perch(tl('piece.camp_lantern'), 'furn/lampRoundTable', SPS[1], SZS, 0.5, 0.8),
    d(tl('piece.sports_plant'), 'furn/pottedPlant', -14.45, -11.3, 0, 0.9),
    d(tl('piece.stock_boxes'), 'furn/cardboardBoxClosed', -14.0, -11.25, 0.3, 1.1),
    perch(tl('piece.tent_lantern'), 'furn/lampSquareTable', SPN[2], SZN, 0.5, 1.2),
    perch(tl('piece.water_bottles'), 'surv/bottle*1.6', SPN[5], SZN, 0.5),
    perch(tl('piece.cooler_bucket'), 'surv/bucket', SPN[3], SZN, 0.7, 1.3),
    up(tl('piece.basket_stack'), pw('Basket_Stack_01', -10.5, -13.3, 'b', { spots: 0 })),
    d(tl('piece.spare_cone'), 'roads/construction-cone', -10.1, -13.1, 0, 0.8),
    perch(tl('piece.camp_radio'), 'furn/radio', SPS[2], SZS, 0.5, 1.2),
    perch(tl('piece.ball_on_bin'), 'golf/ball-red*4', SPN[6] + 0.1, SZN, 0.5)
  ], [SIGN, counter(tl('piece.pro_desk'), -10.2, -14.5, 's', -10.2, -14.78),
    up(tl('piece.climbing_wall'), { box: [-14.7, -14.63, -12.9, -12.0, 0, 1.3], c: 0x8e8e96 }, { box: [-14.63, -14.6, -12.7, -12.6, 0.5, 0.6], c: 0xe0524a }, { box: [-14.63, -14.6, -12.4, -12.3, 0.9, 1.0], c: 0x4a8fe0 }, { box: [-14.63, -14.6, -12.2, -12.1, 0.3, 0.4], c: 0xe0b43a }),
    lights([[-13, -13.3], [-11.2, -13.3]]), HELP,
    up(tl('piece.skateboard_showcase'), { sign: 'gold' }, pw('Gondola_Island_Low_10', -10.7, SZS, 's', { on: [[-0.1, 0.24], [0.1, 0.24], [-0.1, 0.42], [0.1, 0.42]].map(function (t) { return ['skate/skateboard*0.4', t[0], 0.1, 0, t[1]]; }) }))])
};

// two island rows from the aisle side, each closed by a turned cap, with the wall pieces and the desk at the west end
var AZ1 = -15.75;
var AZ2 = -18.0;
var AR1 = [-10.3, -10.8, -11.3, -11.72];
var AR2 = [-10.3, -10.8, -11.3, -11.915];
AREAS.auto = {
  cx: -12.2, cz: -17.0, vacant: [-14.7, -9.7, -19.0, -14.9], sign: [-11.2, -17.45, 1.4],
  floor: [{ poly: rbox(-14.7, -9.7, -19.0, -14.9, 0.6), finish: 0xd5d5d8 }],
  ups: ups([
    up(tl('piece.wiper_blades'), pw('Gondola_Island_10', AR1[0], AZ1, 's', { stock: 1, spots: 2 })),
    up(tl('piece.wheel_display'), pw('Gondola_EndCap_10', -9.9, AZ1, 'b', { stock: 1, on: [['pw/Wheel_01', 0, 0, 0, 0.9, 1.3]] })),
    up(tl('piece.motor_oil'), pw('Gondola_Island_Low_10', AR1[1], AZ1, 's', { spots: 2, on: oil(0.24).concat(oil(0.42)) })),
    up(tl('piece.battery_end'), pw('Gondola_EndCap_Low_10', -9.9, AZ2, 'b', { stock: 1, on: [['pw/Battery_Car_01', -0.1, 0, 0, 0.7, 2.2], ['pw/Battery_Car_01', 0.1, 0, 0, 0.7, 2.2]] })),
    up(tl('piece.car_care'), pw('Gondola_Island_10', AR1[2], AZ1, 's', { stock: 1, spots: 2 })),
    up(tl('piece.batteries'), pw('Gondola_Island_Low_10', AR2[0], AZ2, 's', { spots: 2, on: [['pw/Battery_Car_01', -0.12, 0.1, 0, 0.24, 2.2], ['pw/Battery_Car_01', 0.12, 0.1, 0, 0.24, 2.2], ['pw/Battery_Car_01', 0, 0.1, 0, 0.42, 2.2]] })),
    up(tl('piece.car_accessories'), pw('Gondola_Island_10', AR2[1], AZ2, 's', { stock: 1, spots: 2 })),
    up(tl('piece.tire_stack'), pw('Tire_Stack_01', AR1[3], AZ1, 's')),
    up(tl('piece.cleaning_kits'), pw('Gondola_Island_10', AR2[2], AZ2, 's', { stock: 1, spots: 2 })),
    up(tl('piece.racing_wheels'), pw('TireRack_Wall_01', AR2[3], AZ2 + 0.16, 's')),
    d(tl('piece.traffic_cones'), 'car/cone', -10.1, -16.9, 0),
    mat(tl('piece.garage_mat'), -13.4, -10.3, -16.45, -15.35, 0xb8b8be),
    d(tl('piece.auto_boxes'), 'furn/cardboardBoxClosed', -14.55, -18.7, 0.2, 1.1),
    d(tl('piece.auto_plant'), 'furn/pottedPlant', -10.05, -15.1, 0, 0.9),
    perch(tl('piece.jerry_can'), 'pw/JerryCan_01', AR1[2], AZ1, 0.9, 1.6),
    perch(tl('piece.oil_jug'), 'pw/OilJug_01', AR1[1], AZ1, 0.7, 2.4),
    up(tl('piece.recycling'), pw('TrashRecycle_Station_01', -12.6, -16.9, 's', { spots: 0 })),
    d(tl('piece.spare_cones'), 'roads/construction-cone', -10.1, -17.1, 0),
    mat(tl('piece.bay_mat'), -14.4, -12.9, -18.2, -16.6, 0x9a9aa0),
    up(tl('piece.spare_bin'), pw('TrashCan_Outdoor_01', -14.45, -15.2, 's', { spots: 0 })),
    perch(tl('piece.rim_on_unit'), 'pw/Rim_01', AR1[0], AZ1, 0.9, 1.6),
    perch(tl('piece.battery_on_unit'), 'pw/Battery_Car_01', AR2[0], AZ2, 0.7, 2.2),
    up(tl('piece.tool_chest'), pw('ToolChest_Roller_01', -14.1, -18.4, 0.6, { spots: 0 })),
    up(tl('piece.spare_wheel'), pw('Wheel_01', -13.5, -18.65, Math.PI / 2, { spots: 0 }))
  ], [SIGN, counter(tl('piece.tire_desk'), -14.4, -15.5, 'b', -13.95, -15.5),
    up(tl('piece.tire_tower'), pw('Tire_Stack_01', -14.5, -16.9, 'b', { n: 2, spots: 0 })), lights([[-12.4, -16.9], [-10.8, -16.9]]), HELP,
    up(tl('piece.kart_showcase'), { sign: 'gold' }, ['car/kart-oobi', -13.3, -16.9, 'b'])])
};

var TVK = [1.3, 1.15, 1, 1.15, 1.3, 1.15, 1];
// a television hung on a slatwall panel on the north wall, the small ones at the aisle end
function tv(name, u) {
  return fx(name, 'pw/Wall_Slatwall_1m', -13.2 + u * 0.5, -22.19, 's', null, [['furn/televisionModern' + (TVK[u] === 1 ? '' : '*' + TVK[u]), 0, 0.1, 0, 0.3]]);
}
// the table row in front: laptops, computers, audio, games, then the home theater, from the aisle side
var TT = xw(-9.95, [0.6, 1.2, 1.2, 0.5, 0.6]);
var TZ2 = -20.2;
AREAS.tech = {
  cx: -12.2, cz: -20.6, vacant: [-14.7, -9.7, -22.2, -19.0], sign: [-11.0, -21.8, 2.4],
  floor: [{ poly: rbox(-14.7, -9.7, -22.2, -19.1, 0.5), finish: 0xd3d7e3 }],
  ups: ups([
    tv(tl('piece.24_inch_tv'), 6),
    up(tl('piece.laptop_table'), pw('Table_Promo_Tiered_01', TT[0], TZ2, 's', { on: [['furn/laptop*1.0', -0.12, 0.125, 0.2, 0.225], ['furn/laptop*1.0', 0.12, 0.125, -0.2, 0.225], ['furn/laptop*1.0', 0, 0, 0, 0.35]] })),
    tv(tl('piece.32_inch_tv'), 5),
    tv(tl('piece.40_inch_tv'), 4),
    up(tl('piece.computer_table'), pw('Table_Promo_Tiered_01', TT[1], TZ2, 's', { n: 2, on: [['furn/computerScreen*0.8', 0, -0.12, 0, 0.475], ['furn/computerKeyboard*0.9', 0, 0.02, 0, 0.35]] })),
    tv(tl('piece.43_inch_tv'), 3),
    up(tl('piece.radio_table'), pw('Table_Promo_Tiered_01', TT[2], TZ2, 's', { n: 2, on: [['furn/radio*1.0', -0.1, 0.12, 0.1, 0.225], ['furn/speakerSmall*0.8', 0.15, 0.12, 0, 0.225], ['furn/speakerSmall*0.8', -0.15, 0, 0, 0.35]] })),
    tv(tl('piece.50_inch_tv'), 2),
    up(tl('piece.game_rack'), pw('Gondola_EndCap_10', TT[3], TZ2, 's', { on: shelfGoods([TBOX[1], TBOX[3], TBOX[4], TBOX[0]], 2, { zs: [0.03] }) })),
    tv(tl('piece.55_inch_tv'), 1),
    perch(tl('piece.camera_box'), TBOX[3], TT[0], TZ2 - 0.1, 0.475, 1.2),
    tv(tl('piece.65_inch_tv'), 0),
    mat(tl('piece.demo_mat'), -14.2, -10.2, -20.9, -19.4, 0xb9c1d6),
    perch(tl('piece.phone_box'), TBOX[1], TT[2] + 0.2, TZ2 - 0.1, 0.475, 1.1),
    perch(tl('piece.desk_plant'), 'furn/plantSmall1', TT[0] + 0.2, TZ2 - 0.1, 0.475, 2),
    perch(tl('piece.console_box'), TBOX[2], TT[1] - 0.3, TZ2 - 0.1, 0.475, 1.2),
    perch(tl('piece.boxed_console'), TBOX[0], TT[3], TZ2, 0.92, 1.2, 0.3),
    perch(tl('piece.bookshelf_speaker'), 'furn/speakerSmall', TT[1] + 0.3, TZ2, 0.475, 1.1),
    perch(tl('piece.game_stack'), TBOX[4], TT[3], TZ2, 1.0, 1),
    d(tl('piece.cable_boxes'), 'furn/cardboardBoxOpen', -10.0, -19.5, 0, 0.6),
    perch(tl('piece.computer_mouse'), 'furn/computerMouse*1.6', TT[1] + 0.1, TZ2 - 0.05, 0.35),
    perch(tl('piece.monitor'), 'furn/computerScreen*0.8', TT[0], TZ2 - 0.12, 0.475),
    perch(tl('piece.desk_lamp'), 'furn/lampSquareTable', TT[2] - 0.3, TZ2, 0.35, 1.3),
    perch(tl('piece.router_box'), TBOX[5], TT[2] - 0.1, TZ2, 0.35, 1.1)
  ], [SIGN, counter(tl('piece.service_desk'), -14.4, -21.0, 'b', -13.9, -21.0),
    up(tl('piece.home_theater'), ['pw/Table_Promo_Tiered_01', TT[4], TZ2, 's', null, [['furn/televisionModern*1.3', 0, -0.1, 0, 0.475], ['furn/speakerSmall*0.9', 0.2, 0.1, 0, 0.225], ['furn/speakerSmall*0.9', -0.2, 0.1, 0, 0.225]], 1]), lights([[-12.5, -21.0], [-10.5, -20.5]]), HELP,
    up(tl('piece.sound_system'), { sign: 'gold' }, pw('GlassCase_Locked_10', -10.0, -21.15, 's', { on: shelfGoods(['furn/speakerSmall*0.55', 'furn/radio*0.7', 'furn/speaker*0.3'], 2, { zs: [0], ys: [0.45, 0.8, 1.15, 1.5] }) })) ])
};

AREAS.home = {
  cx: -4.1, cz: -7.0, vacant: [-6.9, -1.25, -9.3, -4.7], sign: [-3.0, -6.15, 1.6],
  floor: [{ poly: rbox(-6.9, -1.25, -9.3, -4.7, 0.5), finish: 'wood' }],
  ups: ups([
    fx(tl('piece.sofa'), 'furn/loungeSofa%carpet=5b7fc4*1.4', -5.48, -9.0, 's', null, [['furn/pillowBlue*1.4', -0.4, -0.02, 0.3, 0.3], ['furn/pillow*1.4', 0.4, -0.02, -0.3, 0.3]]),
    perch(tl('piece.living_rug'), 'furn/rugRectangle%=b9c9e6', -5.48, -7.9, 0, 1.6),
    d(tl('piece.coffee_table'), 'furn/tableCoffee', -5.48, -7.6, 0, 1.4),
    fx(tl('piece.double_bed'), 'furn/bedDouble*1.2', -3.76, -8.69, 's', null, [['furn/pillow*1.4', -0.22, -0.42, 0.1, 0.4], ['furn/pillowBlue*1.4', 0.22, -0.42, -0.1, 0.4]]),
    d(tl('piece.armchair'), 'furn/loungeChair%carpet=e0a44a', -6.45, -7.3, Math.PI / 2, 1.4),
    up(tl('piece.dining_table'), pw('DiningTable_Rect_01', -5.26, -5.2, 's')),
    up(tl('piece.night_stand'), m('furn/cabinetBedDrawer', -4.47, -9.1, 0, 1.6), on('pw/Towel_Stack_01*1.4', -4.47, -9.1, 0.4)),
    d(tl('piece.floor_lamp'), 'furn/lampRoundFloor', -4.76, -9.15, 0, 1.3),
    up(tl('piece.dining_chairs'), pw('DiningChair_Padded_01', -5.26, -5.55, 's', { n: 2, spots: 0 }), pw('DiningChair_Padded_01', -5.77, -5.2, 'b', { spots: 0 }),
      pw('DiningChair_Padded_01', -4.75, -5.2, 'k', { spots: 0 })),
    up(tl('piece.sideboard'), pw('Sideboard_01', -2.3, -6.9, 'k'), on('pw/Pitcher_01*1.5', -2.3, -7.1, 0.43), on('pw/Plate_Stack_01*1.3', -2.3, -6.7, 0.43)),
    perch(tl('piece.bedroom_rug'), 'furn/rugRound%=e6b8a8', -3.76, -7.35, 0, 1.5),
    up(tl('piece.washer_and_dryer'), pw('Washer_Front_01', -4.415, -5.14, 's'), pw('Dryer_Front_01', -4.065, -5.14, 's'), on('pw/Bottle_Laundry_01*1.5', -4.065, -5.14, 0.48), on('pw/Detergent_Jug_Blue_01*1.3', -4.415, -5.14, 0.48)),
    d(tl('piece.bookcase'), 'furn/bookcaseOpenLow', -6.5, -9.0, 0, 2.2),
    perch(tl('piece.bed_lamp'), 'furn/lampRoundTable', -4.47, -9.1, 0.38, 1.3),
    up(tl('piece.fridge'), pw('Fridge_FrenchDoor_01', -3.67, -5.13, 's')),
    up(tl('piece.newspaper_rack'), pw('NewspaperRack_01', -2.845, -5.05, 's')),
    d(tl('piece.potted_palm'), 'furn/pottedPlant', -2.35, -6.3, 0, 1.3),
    mat(tl('piece.dining_rug'), -6.0, -4.6, -5.75, -5.05, 0xd8c3a5),
    d(tl('piece.side_table'), 'furn/sideTableDrawers', -2.88, -9.1, 0, 1.5),
    up(tl('piece.runner_rug'), pw('Rug_Runner_01', -3.0, -5.8, 's', { spots: 0 })),
    d(tl('piece.corner_lamp'), 'furn/lampSquareFloor', -4.3, -6.1, 0, 1.3),
    perch(tl('piece.shelf_plant'), 'furn/plantSmall1', -6.5, -9.0, 0.79, 2),
    up(tl('piece.range'), pw('Range_Gas_01', -3.26, -5.1, 's')),
    perch(tl('piece.table_lamp'), 'furn/lampSquareTable', -2.88, -9.1, 0.52, 1.3)
  ], [SIGN, counter(tl('piece.home_desk'), -6.6, -6.3, 's', -6.6, -6.6),
    up(tl('piece.entertainment_center'), ['furn/cabinetTelevisionDoors', -6.24, -5.1, 's', null, [['furn/televisionModern*1.15', 0, -0.03, 0, 0.45]]]), lights([[-5.2, -6.6], [-3.4, -6.6]]), HELP,
    up(tl('piece.dresser'), { sign: 'gold' }, m('furn/cabinetBedDrawer', -2.27, -9.05, 0, 2.2))])
};

var CARS = ['toy/vehicle-suv*0.2', 'toy/vehicle-racer*0.2', 'toy/vehicle-truck*0.2', 'toy/vehicle-speedster*0.2', 'toy/vehicle-monster-truck*0.2', 'toy/vehicle-vintage-racer*0.2'];
var DOLLS = ['pets/animal-cat*1.0', 'pets/animal-dog*0.9', 'pets/animal-fish*1.3', 'pets/animal-dog*0.9'];
var PLUSH = ['pets/animal-cat*1.1', 'pets/animal-dog*1.0', 'pets/animal-fish*1.4', 'pets/animal-cat*1.1'];
// a row of centres along x from x0 for things of the given widths, side by side
function xs(x0, ws) {
  var out = [];
  ws.forEach(function (w) {
    out.push(+(x0 + w / 2).toFixed(3));
    x0 += w;
  });
  return out;
}
var TZ = -10.5;
var TX = xs(-6.9, [0.25, 0.5, 0.6, 0.65, 0.5, 0.5, 0.45, 0.5, 0.6, 0.25]);
AREAS.toys = {
  cx: -4.1, cz: -10.5, vacant: [-6.9, -1.25, -11.7, -9.3], sign: [-3.2, -11.45, 1.6],
  floor: [{ poly: rbox(-6.9, -1.25, -11.7, -9.3, 0.5), finish: 0xe6dff3 }],
  ups: ups([
    up(tl('piece.toy_car_shelf'), pw('Gondola_Island_10', TX[1], TZ, 's', { spots: 2, on: shelfGoods(CARS, 2, { turn: Math.PI / 2 }) })),
    up(tl('piece.monster_truck_end'), pw('Gondola_EndCap_Low_10', TX[0], TZ, 'k', { on: shelfGoods(CARS.slice(2), 2, { zs: [0.03], ys: [0.15, 0.55, 0.95], turn: Math.PI / 2 }) })),
    up(tl('piece.block_table'), pw('Table_Promo_Tiered_01', TX[2], TZ, 's', { on: tierGoods(TBOX) })),
    fx(tl('piece.claw_machine'), 'arcade/claw-machine', TX[3], TZ, 's'),
    up(tl('piece.plush_pegs'), pw('Gondola_Island_Peg_10', TX[4], TZ, 's', { spots: 2, on: pegGoods(DOLLS, 0.16, { xs: [-0.22, 0.22] }) })),
    up(tl('piece.board_game_shelf'), pw('Gondola_Island_10', TX[5], TZ, 's', { spots: 2, on: shelfGoods(TBOX, 3) })),
    fx(tl('piece.gacha_machine'), 'shop/gacha-machine', TX[6], TZ, 's'),
    up(tl('piece.puzzle_pegs'), pw('Gondola_Island_Peg_10', TX[7], TZ, 's', { spots: 2, on: pegGoods(TBOX, 0.09) })),
    up(tl('piece.plush_table'), pw('Table_Promo_Tiered_01', TX[8], TZ, 's', { on: tierGoods(PLUSH) })),
    up(tl('piece.building_set_end'), pw('Gondola_EndCap_10', TX[9], TZ, 'b', { on: shelfGoods([TBOX[1], TBOX[4]], 2, { zs: [0.03] }) })),
    perch(tl('piece.toy_racer'), 'toy/vehicle-racer*0.4', TX[1], TZ, 0.92),
    perch(tl('piece.plush_fish'), 'pets/animal-fish*2.8', TX[4], TZ, 0.92),
    perch(tl('piece.toy_truck'), 'toy/vehicle-truck*0.45', TX[5], TZ, 0.92),
    perch(tl('piece.plush_cat'), 'pets/animal-cat*2.2', TX[7], TZ, 0.92),
    up(tl('piece.wire_bin'), pw('DumpBin_Wire_01', -6.55, TZ - 0.85, 's', { spots: 0, stock: 1 })),
    perch(tl('piece.block_tower'), TBOX[1], TX[2], TZ - 0.12, 0.475),
    mat(tl('piece.play_mat'), -6.5, -5, -11.55, -9.45, 0xf2c6d8),
    perch(tl('piece.monster_truck'), 'toy/vehicle-monster-truck*0.4', TX[7] - 0.1, TZ, 0.92),
    perch(tl('piece.card_game_box'), TBOX[0], TX[1], TZ + 0.1, 0.92),
    perch(tl('piece.puzzle_box'), TBOX[4], TX[5] + 0.1, TZ, 0.92),
    perch(tl('piece.toy_train'), XM + 'train-locomotive*0.45', TX[9], TZ, 0.92),
    perch(tl('piece.jigsaw_box'), TBOX[5], TX[8], TZ - 0.12, 0.475),
    perch(tl('piece.plush_pile'), 'pets/animal-dog*1.0', TX[8] + 0.15, TZ - 0.12, 0.475),
    mat(tl('piece.game_mat'), -3.9, -2.4, -11.55, -9.45, 0xe8d9f4)
  ], [SIGN, counter(tl('piece.toy_desk'), -6.65, TZ + 0.75, 's', -6.65, TZ + 1.05),
    up(tl('piece.building_set_stack'), on(TBOX[1], TX[0], TZ, 0.72, 1.6), on(TBOX[3], TX[0], TZ, 1.04, 1.3, 0.4)), lights([[-5.4, TZ + 0.6], [-3.2, TZ + 0.6]]), HELP,
    up(tl('piece.giant_plush'), { sign: 'gold' }, on('pets/animal-dog*3', TX[4], TZ, 0.92))])
};

var BOOKS = ['furn/books', 'furn/books*1.2', TBOX[0], 'furn/books', TBOX[2], 'furn/books*1.2', TBOX[4], 'furn/books'];
var REAMS = CARTON.map(function (r) { return r + '*0.4'; });
var OZ = -12.8;
var OX = xs(-6.9, [0.25, 0.5, 0.5, 0.6, 0.5, 0.5, 0.6, 0.5, 0.5, 0.45]);
AREAS.office = {
  cx: -4.1, cz: -12.8, vacant: [-6.9, -1.25, -13.9, -11.7], sign: [-3.2, -13.65, 2.2],
  floor: [{ poly: rbox(-6.9, -1.25, -13.9, -11.7, 0.5), finish: 0xe3dccf }],
  ups: ups([
    up(tl('piece.novel_shelf'), pw('Gondola_Island_10', OX[1], OZ, 's', { spots: 2, on: shelfGoods(BOOKS, 3) })),
    up(tl('piece.book_end'), pw('Gondola_EndCap_Low_10', OX[0], OZ, 'k', { on: shelfGoods(BOOKS.slice(1), 3, { zs: [0.03], ys: [0.15, 0.55, 0.95] }) })),
    up(tl('piece.cookbook_shelf'), pw('Gondola_Island_Low_10', OX[2], OZ, 's', { spots: 2, on: shelfGoods(BOOKS.slice(2), 3, { ys: [0.15, 0.55, 0.95] }) })),
    up(tl('piece.notebook_table'), pw('Table_Promo_Tiered_01', OX[3], OZ, 's', { on: [['furn/books', -0.12, 0.1, 0.2, 0.225], [TBOX[3], 0.15, -0.05, 0, 0.35], ['furn/books', 0.1, 0.12, 0.4, 0.225]] })),
    up(tl('piece.kids_book_shelf'), pw('Gondola_Island_10', OX[4], OZ, 's', { spots: 2, on: shelfGoods(BOOKS.slice(3), 3) })),
    up(tl('piece.notebook_pegs'), pw('Gondola_Island_Peg_10', OX[5], OZ, 's', { spots: 2, on: pegGoods(BOOKS, 0.1) })),
    up(tl('piece.stationery_table'), pw('Table_Promo_Tiered_01', OX[6], OZ, 's', { on: tierGoods([TBOX[2], 'furn/books', TBOX[4], TBOX[1], 'furn/books', TBOX[3], TBOX[5]]) })),
    up(tl('piece.pen_pegs'), pw('Gondola_Island_Peg_10', OX[7], OZ, 's', { spots: 2, on: pegGoods(BAG.map(function (r) { return r + '*0.5'; }), 0.1) })),
    up(tl('piece.paper_shelf'), pw('Gondola_Island_10', OX[8], OZ, 's', { spots: 2, on: shelfGoods(REAMS, 2) })),
    up(tl('piece.magazine_rack'), pw('NewspaperRack_01', -2.36, OZ, 'b')),
    perch(tl('piece.book_stack'), 'furn/books', OX[1], OZ, 0.92, 1.6),
    perch(tl('piece.desk_lamp'), 'furn/lampSquareTable', OX[2], OZ, 0.72, 1.4),
    perch(tl('piece.art_supplies'), TBOX[3], OX[1] + 0.12, OZ, 0.92, 1.1, 0.3),
    perch(tl('piece.office_plant'), 'furn/plantSmall1', OX[4], OZ, 0.92, 2),
    perch(tl('piece.paper_boxes'), CARTON[3] + '*0.6', OX[8], OZ, 0.92, 1.1),
    perch(tl('piece.planner_box'), TBOX[4], OX[4] + 0.1, OZ, 0.92, 1.2, 0.2),
    perch(tl('piece.globe_light'), 'furn/lampRoundTable', OX[5], OZ, 0.92, 1.4),
    perch(tl('piece.pencil_box'), TBOX[2], OX[7] - 0.1, OZ, 0.92, 1.1),
    up(tl('piece.paper_header'), { text: 'board.paper', x: OX[8], z: OZ + 0.02, r: 0, y: 1.0, w: 0.5, h: 0.16 }),
    mat(tl('piece.reading_mat'), -6.5, -5, -13.75, -11.85, 0xd9cdb8),
    perch(tl('piece.book_pile'), 'furn/books*1.3', OX[2] - 0.1, OZ, 0.72),
    perch(tl('piece.magazine_pile'), 'furn/books*1.3', -2.36, OZ, 0.55),
    perch(tl('piece.journals'), 'furn/books*1.2', OX[6] - 0.1, OZ, 0.475, 1, 0.3),
    perch(tl('piece.sticky_notes'), TBOX[1], OX[2] + 0.1, OZ, 0.72)
  ], [SIGN, counter(tl('piece.book_desk'), -6.65, OZ + 0.75, 's', -6.65, OZ + 1.05),
    up(tl('piece.bestsellers'), on('furn/books*3', OX[0], OZ, 0.72), on('furn/books*3', OX[0] + 0.03, OZ, 0.99, 1, 0.3), on('furn/books*3', OX[0] - 0.01, OZ, 1.26, 1, 1)), lights([[-5, OZ + 0.6], [-3, OZ + 0.6]]), HELP,
    up(tl('piece.big_book_stack'), { sign: 'gold' }, on('furn/books*2.4', OX[7], OZ, 0.92, 1, 0.4))])
};

var HAM = 'tool/hammer-';
var HAMS = ['simple', 'plastic', 'rectangle', 'ouch', 'bangpop', 'smallhit', 'cool', 'kindathor'].map(function (h) { return HAM + h + '*0.55'; });
var TINS = TIN.map(function (r) { return r + '*0.7'; });
// tools hung on a slatwall rack on the north line: [model, across, height] in the panel's frame, rows from the top
function slatRack(name, x, list) {
  return up(name, pw('Slatwall_Panel_10', x, -15.9, 's', { on: list.map(function (t) { return [t[0], t[1], 0.08, 0, t[2]]; }) }));
}
// a crate of fasteners on an island's top
function partsBin(name, x, ref, bits) {
  var out = [name, on('pw/PartsBin_01*1.8', x, -14.6, 0.92)];
  bits.forEach(function (b) { out.push(on(ref, x + b[0], -14.6 + b[1], 0.97, 1, b[2])); });
  return up.apply(null, out);
}
function hung(x, y, ref, k) {
  return [ref + '*' + (k * 1.25).toFixed(2), x, y];
}
var HX = xs(-6.9, [0.25, 0.5, 0.5, 0.9, 0.5, 0.5, 0.35, 0.5, 0.5, 0.25]);
// the slatwall run along the north edge, one panel after another
function sl(k) {
  return -5.9 + k * 0.5;
}
AREAS.tools = {
  cx: -4.1, cz: -15.0, vacant: [-6.9, -1.25, -16.1, -13.9], sign: [-3.2, -15.85, 1.9],
  floor: [{ poly: rbox(-6.9, -1.25, -16.1, -13.9, 0.5), finish: 0xe2e2dc }],
  ups: ups([
    up(tl('piece.hammer_pegs'), pw('Gondola_Island_Peg_10', HX[1], -14.6, 's', { spots: 2, on: pegGoods(HAMS, 0.2, { xs: [-0.22, 0.22] }) })),
    up(tl('piece.hammer_end'), pw('Gondola_EndCap_Low_10', HX[0], -14.6, 'k', { on: shelfGoods([HAM + 'bangpop~x*0.8', HAM + 'smallhit~x*0.8'], 2, { zs: [0.03], ys: [0.15, 0.55, 0.95] }) })),
    up(tl('piece.paint_shelf'), pw('Gondola_Island_10', HX[2], -14.6, 's', { spots: 2, on: shelfGoods(TINS.concat(['tool/brush~x']), 2, { ys: [0.15, 0.55, 0.95, 1.35] }) })),
    up(tl('piece.workbench'), pw('Workbench_Wood_01', HX[3], -14.6, 's', { on: [[HAM + 'plastic~x*0.8', -0.1, 0.06, 0.5, 0.46], ['tool/saw-small-highcount~x*0.7', 0.2, -0.05, 0.1, 0.46], ['tool/brush~x', -0.25, 0.0, 0.3, 0.46]] })),
    up(tl('piece.fastener_shelf'), pw('Gondola_Island_10', HX[4], -14.6, 's', { spots: 2, on: shelfGoods(['pw/BoltTray_01', TBOX[0], 'tool/bolt-s*2', TBOX[3], 'tool/nut-l*2', 'tool/bolt-s*2'], 2) })),
    up(tl('piece.hand_tool_pegs'), pw('Gondola_Island_Peg_10', HX[5], -14.6, 's', { spots: 2, on: pegGoods(['tool/pliers-dull*0.6', 'tool/screwdriver-poke*0.6', 'tool/pliers-sharp*0.6', 'tool/screwdriver-slap*0.6'], 0.18, { xs: [-0.22, 0.22] }) })),
    up(tl('piece.tool_chest'), pw('ToolChest_Roller_01', HX[6], -14.6, 's', { on: [['tool/brush~x', 0, 0, 0.6, 0.43]] })),
    up(tl('piece.bucket_shelf'), pw('Gondola_Island_10', HX[7], -14.6, 's', { spots: 2, on: shelfGoods(['surv/bucket*0.75', TINS[3], TBOX[3], TINS[1]], 2) })),
    up(tl('piece.tape_and_glue_shelf'), pw('Gondola_Island_Low_10', HX[8], -14.6, 's', { spots: 2, on: shelfGoods([TINS[2], TBOX[5], 'surv/bucket*0.6', CARTON[2] + '*0.5'], 3, { ys: [0.15, 0.55, 0.95] }) })),
    up(tl('piece.axe_and_pick_end'), pw('Gondola_EndCap_10', HX[9], -14.6, 'b', { on: shelfGoods(['tool/axe~x*0.7', 'tool/cylinder-long~x*0.7'], 2, { zs: [0.03] }) })),
    partsBin(tl('piece.bolt_bin'), HX[4], 'tool/bolt-l~x*1.3', [[-0.08, 0, 0.3], [0.03, 0.03, -0.6], [0.08, -0.03, 1.2]]),
    up(tl('piece.paint_tin'), on('pw/PaintCan_01*1.4', HX[2], -14.6, 0.92), on(TINS[1], HX[2] + 0.15, -14.55, 0.92, 1.3)),
    slatRack(tl('piece.mallet_rack'), sl(1), [hung(-0.15, 0.3, HAM + 'kindathor', 0.55), hung(0, 0.3, HAM + 'ouch', 0.55), hung(0.15, 0.3, HAM + 'rocket', 0.55),
      hung(-0.15, 0.03, HAM + 'beemboom', 0.55), hung(0, 0.03, HAM + 'cool', 0.55), hung(0.15, 0.03, HAM + 'rectangle', 0.55)]),
    slatRack(tl('piece.plier_rack'), sl(2), [hung(-0.15, 0.3, 'tool/pliers-dull', 0.6), hung(0, 0.3, 'tool/pliers-sharp', 0.6), hung(0.15, 0.3, 'tool/pliers-dull', 0.6),
      hung(-0.16, 0.03, 'tool/screwdriver-poke', 0.7), hung(-0.05, 0.03, 'tool/screwdriver-slap', 0.7), hung(0.05, 0.03, 'tool/screwdriver-poke', 0.7), hung(0.16, 0.03, 'tool/screwdriver-slap', 0.7)]),
    up(tl('piece.trash_can'), pw('TrashCan_StepOn_01', -6.55, -13.75, 's', { spots: 0 })),
    perch(tl('piece.primer_tin'), TINS[3], HX[7], -14.6, 0.92, 1.5),
    partsBin(tl('piece.nail_bin'), HX[8], 'tool/nail-l~x*1', [[-0.08, -0.02, 0.5], [0.02, 0.03, -0.3], [0.08, -0.02, 1.4]]),
    perch(tl('piece.paint_pile'), TINS[0], HX[7] - 0.12, -14.6, 0.92, 1.5),
    up(tl('piece.brush_pot'), on('surv/bucket*0.8', HX[1], -14.6, 0.92, 1.2), on('tool/brush*0.8', HX[1] - 0.04, -14.6, 1.0), on('tool/brush*0.8', HX[1] + 0.04, -14.62, 1.0)),
    slatRack(tl('piece.claw_hammer_rack'), sl(3), [hung(-0.15, 0.3, HAM + 'simple', 0.55), hung(0, 0.3, HAM + 'plastic', 0.55), hung(0.15, 0.3, HAM + 'simple', 0.55),
      hung(-0.15, 0.03, HAM + 'plastic', 0.55), hung(0, 0.03, HAM + 'simple', 0.55), hung(0.15, 0.03, HAM + 'plastic', 0.55)]),
    slatRack(tl('piece.hand_saw_rack'), sl(4), [hung(0, 0.4, 'tool/saw-big', 0.6), hung(0, 0.25, 'tool/saw-small-highcount', 0.7), hung(0, 0.03, 'tool/saw-precision', 0.6)]),
    partsBin(tl('piece.nut_bin'), HX[5], 'tool/nut-l*2.2', [[-0.08, 0, 0], [0.06, 0.03, 0.4]]),
    mat(tl('piece.workshop_mat'), -6.5, -2.5, -15.45, -13.95, 0xd0d0c6),
    slatRack(tl('piece.axe_and_crowbar_rack'), sl(5), [hung(-0.1, 0.03, 'tool/axe', 0.8), hung(0.1, 0.25, 'tool/crowbar~z', 0.7), hung(0.1, 0.03, 'tool/cylinder-long~z', 0.7)])
  ], [SIGN, counter(tl('piece.tool_desk'), -6.6, -15.65, 's', -6.6, -15.95),
    slatRack(tl('piece.tool_wall'), sl(0), [hung(-0.15, 0.3, HAM + 'simple', 0.55), hung(-0.05, 0.3, HAM + 'plastic', 0.55), hung(0.05, 0.3, HAM + 'rectangle', 0.55), hung(0.15, 0.3, HAM + 'ouch', 0.55),
      hung(-0.15, 0.03, HAM + 'bangpop', 0.55), hung(-0.05, 0.03, HAM + 'smallhit', 0.55), hung(0.05, 0.03, HAM + 'cool', 0.55), hung(0.15, 0.03, 'tool/axe', 0.45)]),
    lights([[-5, -14.6], [-2.8, -14.6]]), HELP,
    up(tl('piece.lumber_rack'), { sign: 'gold' }, pw('Shelving_HD_Loaded_01', -2.69, -15.8, 's'))])
};

// something of the kitchen kit standing on a lane gondola, at slot i of the run (two to a gondola)
var KZ = -17.2;
var KX = xs(-6.9, [0.25, 0.5, 0.5, 0.38, 0.5, 0.5, 0.5, 0.5, 0.5, 0.25]);
var KG = [KX[1], KX[2], KX[4], KX[5], KX[7], KX[8]];
function kt(name, ref, i, k) {
  var x = KG[Math.floor(i / 2)] + (i % 2 ? 0.12 : -0.12);
  return perch(name, 'pw/' + ref + '*' + (k || 1.6), x, KZ, 0.7);
}
function kg(name, i) {
  return up(name, pw('Gondola_Island_Low_10', KG[i], KZ, 's', { stock: 1, spots: 2 }));
}
AREAS.kitchen = {
  cx: -4.1, cz: -17.2, vacant: [-6.9, -1.25, -18.3, -16.1], sign: [-3.2, -18.05, 2.2],
  floor: [{ poly: rbox(-6.9, -1.25, -18.3, -16.1, 0.5), finish: 0xdcebd5 }],
  ups: ups([
    kg(tl('piece.pot_gondola'), 0),
    up(tl('piece.knife_end_cap'), pw('Gondola_EndCap_10', KX[0], KZ, 'k', { stock: 1 })),
    kg(tl('piece.pan_gondola'), 1),
    up(tl('piece.display_range'), pw('Range_Gas_01', KX[3], KZ, 's')),
    kg(tl('piece.plate_gondola'), 2), kg(tl('piece.bowl_gondola'), 3),
    up(tl('piece.display_sink'), pw('KitCab_Base_Sink_10', KX[6], KZ, 's'), pw('KitTop_Sink_10', KX[6], KZ, 's', { y: 0.44, spots: 0 })),
    kg(tl('piece.mug_gondola'), 4), kg(tl('piece.glass_gondola'), 5),
    up(tl('piece.pan_end_cap'), pw('Gondola_EndCap_10', KX[9], KZ, 'b', { stock: 1 })),
    kt(tl('piece.coffee_maker'), 'CoffeeMaker_Drip_01', 0), kt(tl('piece.toaster'), 'Toaster_01', 1), kt(tl('piece.blender'), 'Blender_01', 2), kt(tl('piece.microwave'), 'Microwave_Counter_01', 3, 1.1),
    up(tl('piece.trash_can'), pw('TrashCan_StepOn_01', -6.55, KZ + 0.85, 's', { spots: 0 })),
    kt(tl('piece.knife_block'), 'KnifeBlock_01', 4), kt(tl('piece.plate_stack'), 'Plate_Stack_01', 5),
    up(tl('piece.cookware_bin'), pw('DumpBin_Wire_01', -2.3, KZ - 0.85, 'b', { on: [['food/pot*0.5', -0.1, 0.03, 0, 0.3], ['food/pan*0.5', 0.1, -0.03, 0.4, 0.3], ['food/plate*0.4', 0, 0.06, 0, 0.3]] })),
    kt(tl('piece.stand_mixer'), 'StandMixer_01', 6), kt(tl('piece.cast_iron_pan'), 'Pan_CastIron_01', 7, 1.2), kt(tl('piece.mixing_bowls'), 'MixingBowls_01', 8, 1.4),
    kt(tl('piece.mug_tree'), 'MugTree_01', 9), kt(tl('piece.pitcher'), 'Pitcher_01', 10),
    mat(tl('piece.cook_mat'), -6.5, -2.5, -17.95, -16.45, 0xd3e4cc)
  ], [SIGN, counter(tl('piece.kitchen_desk'), -6.6, KZ - 0.75, 's', -6.6, KZ - 1.05),
    up(tl('piece.pot_tower'), on('pw/Pot_Stock_01*1.5', KX[0], KZ, 0.9), on('pw/Pot_Sauce_01*1.5', KX[0], KZ, 1.08, 1, 0.4), on('pw/Pan_Frying_01*1.5', KX[0], KZ, 1.22)),
    lights([[-5, KZ + 0.6], [-3, KZ + 0.6]]), HELP,
    up(tl('piece.big_pot'), { sign: 'gold' }, on('pw/Pot_Stock_01*2.2', KG[3], KZ, 0.7))])
};

// The supercenter builds ten departments. The others keep their plans here for the store types that come, and the ten are
// laid out in the hall as a grocery-led store: produce, bakery and meat down the east wall, dairy and frozen on the back
// wall, pantry and snacks in the middle and the general goods on the west side, with a cross aisle between each
export var SPARE = {};
['pets', 'seasonal', 'clothes', 'sports', 'auto', 'home', 'office', 'tools'].forEach(function (id) {
  SPARE[id] = AREAS[id];
  delete AREAS[id];
});

// moves a department with its lot, floor, sign and every piece, after turning it a number of quarter turns about the middle of its
// lot. A turned fixture keeps its face to the room, so a run against the back wall turned once stands against the west wall
function move(a, dx, dz, quarters) {
  var q = (quarters || 0) % 4;
  var c = [1, 0, -1, 0][q];
  var s = [0, 1, 0, -1][q];
  var phi = q * Math.PI / 2;
  var ox = (a.vacant[0] + a.vacant[1]) / 2;
  var oz = (a.vacant[2] + a.vacant[3]) / 2;
  function rd(v) {
    return Math.round(v * 1000) / 1000;
  }
  function pt(p) {
    var x = p[0] - ox;
    var z = p[1] - oz;
    return [rd(ox + x * c + z * s + dx), rd(oz - x * s + z * c + dz)];
  }
  function face(f) {
    if (!q) return f;
    return rd((typeof f === 'string' ? FACES[f] : f || 0) + phi);
  }
  function span(p, r) {
    var u = pt([p[0], p[2]]);
    var v = pt([p[1], p[3]]);
    return [Math.min(u[0], v[0]), Math.max(u[0], v[0]), Math.min(u[1], v[1]), Math.max(u[1], v[1])].concat(r || []);
  }
  var sg = pt([a.sign[0], a.sign[1]]);
  var cc = pt([a.cx, a.cz]);
  a.cx = cc[0];
  a.cz = cc[1];
  a.sign = [sg[0], sg[1], a.sign[2]];
  a.vacant = span(a.vacant);
  a.floor.forEach(function (f) { f.poly = f.poly.map(pt); });
  a.ups.forEach(function (u) {
    u.piece.forEach(function (p) {
      if (Array.isArray(p)) {
        var t = pt([p[1], p[2]]);
        p[1] = t[0];
        p[2] = t[1];
        p[3] = face(p[3]);
      } else if (p.patch) p.patch = p.patch.map(pt);
      else if (p.box) p.box = span([p.box[0], p.box[1], p.box[2], p.box[3]], [p.box[4], p.box[5]]);
      else if (p.lights) p.lights = p.lights.map(pt);
      else if (p.staff) {
        var w = pt([p.staff[0], p.staff[1]]);
        p.staff = [w[0], w[1], face(p.staff[2])].concat(p.staff.slice(3));
      } else if (typeof p.x === 'number') {
        var m = pt([p.x, p.z]);
        p.x = m[0];
        p.z = m[1];
        if (q) p.r = face(p.r || 0);
      }
    });
  });
}
// the west side holds the departments that stand along a wall, the middle and east what stands in the open
move(AREAS.frozen, 1.75, 1.85, 1);
move(AREAS.tech, 9.4, 8.1, 1);
move(AREAS.kitchen, 0.775, 10.775, 1);
move(AREAS.toys, 8.15, -3.9, 0);
// the lots take in the aisle edges, so the floors of neighbours meet
function grow(a, x0, x1, z0, z1) {
  a.vacant = [x0, x1, z0, z1];
  a.floor[0].poly = rbox(x0, x1, z0, z1, 0.5);
}
grow(AREAS.pantry, 0.4, 7.9, -8.9, -2.7);
grow(AREAS.snacks, 0.4, 7.9, -14.6, -8.9);
grow(AREAS.toys, 0.4, 7.9, -16.4, -13.2);
// toys moves up to the dairy aisle, so the cross aisle between it and snacks is a real one and no floor is left bare
move(AREAS.toys, 0, -2, 0);
AREAS.toys.vacant = [0.4, 7.9, -18.6, -14.6];
grow(AREAS.kitchen, -4.4, -0.9, -9.6, -3.6);
grow(AREAS.tech, -4.4, -0.9, -15.1, -9.6);
grow(AREAS.frozen, -4.4, -0.9, -22.2, -15.1);
// the sign of the electronics lot hangs at its south end, clear of the freezer lot's tag
AREAS.tech.sign = [-4.0, -11.0, 2.4];
// a third run of the same fixtures at nz, the pitch the other two keep: each piece of a row places its copy with it
function rowCopy(a, z, nz, x0, x1) {
  a.ups.forEach(function (u) {
    u.piece.slice().forEach(function (e) {
      if (e.pw && Math.abs(e.z - z) < 0.001 && e.x > x0 && e.x < x1 && !/Table_Promo/.test(e.m)) {
        var c = copy(e);
        c.z = nz;
        u.piece.push(c);
      }
    });
  });
}
rowCopy(AREAS.pantry, -5.5, -3.3, 1, 7);
rowCopy(AREAS.snacks, -9.9, -14.3, 1, 7);
// the kitchen run is turned to stand along the west wall, so its second run is a column
AREAS.kitchen.ups.forEach(function (u) {
  u.piece.slice().forEach(function (e) {
    if (e.pw && Math.abs(e.x + 3.3) < 0.001 && /Gondola_(Island|EndCap)/.test(e.m)) {
      var c = copy(e);
      c.x = -1.5;
      u.piece.push(c);
    }
  });
});
AREAS.pantry.ups.forEach(function (u) {
  u.piece.forEach(function (e) { if (e.pw && /DumpBin/.test(e.m) && Math.abs(e.z + 3.65) < 0.001) e.x = 7.4; });
});
// one floor for the whole sales floor: departments are told apart by their fixtures, goods and signs, and a mat is a mat
Object.keys(AREAS).forEach(function (id) {
  AREAS[id].floor = [];
  AREAS[id].ups.forEach(function (u) {
    u.piece.forEach(function (p) { if (p.patch) p.finish = 0x6b7280; });
  });
});

// what stands in the front, the stockroom and outside from the first day: the same entries as an upgrade, plus
//   { slab: [x0, x1, z0, z1, y, h], c }   paint or paving of one colour
//   { lamp: ref, x, z, r }                a street lamp that lights at night
// a board without post is hung flat at its height; with r it turns about y
function bd(text, x, z, w, h, y, r) {
  return { text: text, x: x, z: z, r: r || 0, y: y, w: w, h: h };
}
// a corral of nested carts, n is how many fit of the old row
function carts(x, z, n) {
  return [{ m: 'pw/CartCorral_Outdoor_30', x: x + 0.75, z: z, flat: 1 }, { m: 'pw/ShoppingCart_Nested_3_01', x: x + 0.4, z: z, r: Math.PI / 2, flat: 1 },
    { m: 'pw/ShoppingCart_Nested_3_01', x: x + 1.1, z: z, r: Math.PI / 2, flat: 1 }];
}
// a row of n things along x or z with the given gap
function line(n, x, z, dx, dz, f) {
  var out = [];
  for (var i = 0; i < n; i++) out.push(f(x + dx * i, z + dz * i, i));
  return out;
}
function cat() {
  return Array.prototype.concat.apply([], arguments);
}
// a cabinet of a colour, from the floor up
function cab(x, z, w, d, h, c) {
  return { box: [x - w / 2, x + w / 2, z - d / 2, z + d / 2, 0, h], c: c };
}
function det(x0, x1, z0, z1, y0, y1, c) {
  return { box: [x0, x1, z0, z1, y0, y1], c: c, flat: 1 };
}
function hi(x0, x1, z0, z1, y0, y1, c) {
  return { box: [x0, x1, z0, z1, y0, y1], c: c };
}

var DECOR = {};

// z 2.2 is the inside face of the glass front; the entrance is open from x 8 to 11
DECOR.front = cat([
  { patch: rbox(8.1, 10.9, 0.9, 1.95, 0.25), finish: 0x8791ad },
  ['end', 7.5, 0.5, 'b', ['food/lollypop', 'food/candy-bar-wrapper']],
  // a bank machine by the entrance
  cab(6.9, 2.0, 0.4, 0.35, 0.6, 0x3c63a8), det(6.72, 7.08, 1.82, 1.84, 0.34, 0.54, 0xbdeaff), det(6.72, 7.08, 1.82, 1.88, 0.26, 0.3, 0x2b2f3d),
  { m: 'arcade/claw-machine', x: 3.75, z: 2.0, r: Math.PI }, { m: 'pw/VendingMachine_Drink_01', x: 4.35, z: 2.0, r: Math.PI },
  // a floor sign at the entrance
  { m: 'roads/construction-cone', x: 8.3, z: 0.6, k: 0.7 }
]);

// the stockroom: z -22.5 to -28.5, the lane for the stockers along z -23.45, dock doors in the north wall
var DOCKS = [-2.5, 2.5, 6.5, 10.5];
DECOR.stock = cat(
  [{ slab: [-4.1, 14.5, -22.9, -22.82], c: 0xf2c230 }, { slab: [-4.1, 14.5, -24.1, -24.02], c: 0xf2c230 }],
  DOCKS.map(function (d) { return { slab: [d - 1.3, d + 1.3, -27.6, -27.54], c: 0xf2c230 }; }),
  DOCKS.map(function (d) { return { slab: [d - 1.3, d - 1.24, -28.2, -27.6], c: 0xf2c230 }; }),
  DOCKS.map(function (d) { return { slab: [d + 1.24, d + 1.3, -28.2, -27.6], c: 0xf2c230 }; }),
  DOCKS.map(function (d, i) { return bd('board.dock|' + (i + 1), d, -28.17, 0.8, 0.2, 0.84); }),
  [bd('board.receiving', 0, -28.17, 1.6, 0.36, 0.6), bd('board.employees_only', 8.5, -28.17, 1.2, 0.3, 0.6)],
  // loads waiting between the docks, a jack or a cart at each dock, roll cages by the west wall and drums on the east side
  [pw('PalletLoad_Cases_01', -0.7, -26.3, 0.1, { spots: 0 }), pw('PalletLoad_Water_01', 4.5, -26.4, 0.05, { spots: 0 }), pw('PalletLoad_Cases_01', 8.0, -26.4, -0.1, { spots: 0 }),
    pw('PalletLoad_Water_01', 8.9, -26.3, 0.1, { spots: 0 })],
  [pw('PalletJack_01', -3.5, -25.4, 0.3, { spots: 0 }), pw('UBoat_Cart_01', 4.4, -25.2, -0.2, { spots: 0 }), pw('FlatCart_15', 1.5, -25.0, 0.1, { spots: 0 }),
    pw('PalletJack_01', 9.4, -25.0, -0.4, { spots: 0 }), pw('RollCage_Loaded_01', 12.9, -23.6, 0.2, { spots: 0 }), pw('RollCage_01', 13.5, -23.5, -0.3, { spots: 0 }),
    pw('JanitorCart_01', -3.8, -24.4, 0, { spots: 0 }), pw('FloorScrubber_01', 14.0, -24.15, Math.PI, { spots: 0 })],
  [{ m: 'surv/barrel', x: 11.9, z: -25.6 }, { m: 'surv/barrel', x: 12.3, z: -25.6 }, { m: 'surv/barrel', x: 12.1, z: -25.25 }, { m: 'surv/barrel', x: 12.5, z: -25.25 }],
  // a forklift: body, counterweight, cage, mast and forks
  [hi(0.55, 1.05, -26.9, -26.3, 0.06, 0.3, 0xf2c230), hi(0.55, 1.05, -27.1, -26.9, 0.06, 0.36, 0x3a3d4a), hi(0.55, 1.05, -26.75, -26.45, 0.55, 0.58, 0x3a3d4a),
    hi(0.56, 0.59, -26.7, -26.5, 0.3, 0.55, 0x3a3d4a), hi(1.01, 1.04, -26.7, -26.5, 0.3, 0.55, 0x3a3d4a),
    hi(0.6, 1.0, -26.28, -26.23, 0.06, 0.7, 0x50566a), hi(0.62, 0.68, -26.25, -25.8, 0.06, 0.1, 0x8d93a6), hi(0.92, 0.98, -26.25, -25.8, 0.06, 0.1, 0x8d93a6)],
  // bales and bins by the baler
  [pw('CardboardBale_01', 11.55, -27.0, 's', { spots: 0, on: [['pw/CardboardBale_01', 0, 0, 0, 0.5]] }), pw('CardboardBale_01', 11.55, -26.2, 's', { spots: 0 }),
    cab(14.3, -27.3, 0.4, 0.4, 0.45, 0x3f7a4a), cab(14.3, -27.9, 0.4, 0.4, 0.45, 0x3c63a8)]
);

// cart corrals on the apron
DECOR.side = cat(
  carts(-2.5, 3.35), carts(5.9, 3.35), carts(-11.6, 3.35), carts(13.2, 3.35)
);

// the apron in front of the glass (z 2.8 to 4), the near sidewalk and street, the service road and the yard
DECOR.out = cat(
  [{ m: 'furn/bench', x: -11.0, z: 3.15, k: 1.5 }, { m: 'furn/bench', x: 12.6, z: 3.15, k: 1.5 }, { m: 'furn/bench', x: -1.4, z: 3.15, k: 1.5 },
    { m: 'furn/bench', x: 3.7, z: 3.15, k: 1.5 }],
  [-2.4, 2.4, 16.4].map(function (x, i) { return { m: 'sub/planter', x: x, z: 3.45, k: 0.55, flat: 1 }; }),
  [-2.4, 2.4, 16.4].map(function (x, i) { return { m: 'flora/mk-bush*0.2', x: x, z: 3.45, y: 0.3, flat: 1 }; }),
  [-3.6, 4.9, -6.6, 12.7].map(function (x) { return pw('TrashCan_Outdoor_01', x, 3.2, 's', { spots: 0 }); }),
  [pw('PropaneCage_01', -5.4, 3.35, 's', { spots: 0 }), pw('IceChest_Outdoor_01', 11.7, 3.35, 's', { spots: 0 })],
  [7.8, 11.2].map(function (x) { return pw('BollardCover_01', x, 3.85, 's', { spots: 0 }); }),
  // the bus shelter, a hydrant, a mailbox and bins on the near sidewalk, hedges along the far one
  [hi(-23.0, -21.0, 9.65, 10.35, 0.8, 0.84, 0x50566a), hi(-23.0, -22.96, 9.65, 9.69, 0, 0.8, 0x50566a), hi(-21.04, -21.0, 9.65, 9.69, 0, 0.8, 0x50566a),
    hi(-23.0, -21.0, 9.65, 9.68, 0.2, 0.8, 0xbfe6f2), hi(-23.0, -22.96, 10.31, 10.35, 0, 0.8, 0x50566a), hi(-21.04, -21.0, 10.31, 10.35, 0, 0.8, 0x50566a),
    { m: 'furn/bench', x: -22.0, z: 9.95, k: 1.5, flat: 1 }],
  [cab(-14.0, 10.15, 0.14, 0.14, 0.3, 0xc8402f), cab(14.0, 10.15, 0.14, 0.14, 0.3, 0xc8402f), cab(-16.5, 10.15, 0.22, 0.3, 0.4, 0x3f6fb5),
    pw('TrashCan_Outdoor_01', -12.0, 10.1, 's', { spots: 0 }), pw('TrashCan_Outdoor_01', 12.0, 10.1, 's', { spots: 0 })],
  // broken by the side streets, each drive and front path and the street trees
  line(40, -43, 14.85, 2.2, 0, function (x, z, i) { return { m: 'nature/plant_bush', x: x, z: z, r: i, flat: 1 }; }).filter(function (b) {
    return Math.abs(Math.abs(b.x) - HOMES.side) > 2.6 && [7, 21].every(function (t) { return Math.abs(Math.abs(b.x) - t) > 1; }) &&
      !HOMES.lots.some(function (l) { return l.walk === 14.4 && (Math.abs(b.x - l.dx) < 1 || Math.abs(b.x - l.x) < 0.7); });
  }),
  // the service road: centre dashes, edge lines, lamps, and bays marked at each dock
  line(18, 24.8, 8.5, 0, -2, function (x, z) { return { slab: [x - 0.03, x + 0.03, z - 0.5, z + 0.5, 0.02, 0.01], c: 0xf2c230 }; }),
  [{ slab: [23.15, 23.2, -38, 9.5, 0.02, 0.01], c: 0xf4f2ea }, { slab: [26.3, 26.35, -38, 9.5, 0.02, 0.01], c: 0xf4f2ea }],
  DOCKS.map(function (d) { return { slab: [d - 1.2, d - 1.15, -38, -29.5, 0.02, 0.01], c: 0xf4f2ea }; }),
  DOCKS.map(function (d) { return { slab: [d + 1.15, d + 1.2, -38, -29.5, 0.02, 0.01], c: 0xf4f2ea }; }),
  [[22.9, 4, 0], [22.9, -10, 0], [22.9, -24, 0], [-6, -39.2, Math.PI], [0, -39.2, Math.PI], [12, -39.2, Math.PI]].map(function (q) {
    return { lamp: 'roads/light-curved', x: q[0], z: q[1], r: q[2] };
  }),
  // the yard: staff cars, a fenced pallet cage and bins
  [{ m: 'car/sedan', x: -7.4, z: -36.2, r: Math.PI }, { m: 'car/hatchback-sports', x: -6, z: -36.2, r: Math.PI }, { m: 'car/suv', x: -4.6, z: -36.2, r: Math.PI },
    { m: 'car/van', x: -3.2, z: -36.2, r: Math.PI }],
  line(7, 14.5, -31.2, 1.0, 0, function (x, z) { return { m: 'forest/fence', x: x, z: z, flat: 1 }; }),
  line(7, 14.5, -35.2, 1.0, 0, function (x, z) { return { m: 'forest/fence', x: x, z: z, flat: 1 }; }),
  line(3, 14.0, -31.9, 0, 1.0, function (x, z) { return { m: 'forest/fence', x: x, z: z, r: Math.PI / 2, flat: 1 }; }),
  line(3, 21.0, -31.9, 0, 1.0, function (x, z) { return { m: 'forest/fence', x: x, z: z, r: Math.PI / 2, flat: 1 }; }),
  [['stock', 15.6, -32.4, 's', 'boxes'], ['stock', 16.5, -32.4, 's', 'boxes'], ['stock', 18.5, -33.0, 's', 'boxes'], ['stock', 19.6, -34.2, 's', 'boxes'],
    ['stock', 15.8, -34.2, 's', 'boxes']],
  [cab(-6.8, -31.4, 0.7, 0.45, 0.45, 0x3f7a4a), cab(-6.8, -32.1, 0.7, 0.45, 0.45, 0x3c63a8), cab(-6.8, -32.8, 0.7, 0.45, 0.45, 0x8d93a6)]
);

// The east wing: four rooms along the east wall, x 15.3 to 21.5 inside, the store's wall at x 15 and the wing's own at
// x 21.8. Customer service and the Restrooms open from the front band of the sales floor through a doorway each in the wall, at z 1 and z -1; the restrooms' goes down a short corridor.
// The break room and the head office are reached from the stockroom by a door at z -23. Each room is a place whose
// levels are the ups below; visit lists the spots where a shopper stands and the piece that has to be in for it.
// walls between the rooms stay low so the camera sees in
function low(x0, x1, z0, z1) {
  return [hi(x0, x1, z0, z1, 0, 0.3, 0xa9aebd), det(x0, x1, z0, z1, 0.3, 0.35, 0x7f8597)];
}
function room(x0, x1, z0, z1, finish) {
  return { patch: [[x0, z1], [x1, z1], [x1, z0], [x0, z0]], finish: finish };
}
// a wall piece of Pipework, stuck to a wall and raised to hang at the height of a person's chest
function wp(name, x, z, face, y) {
  return pw(name, x, z, face, { spots: 0, y: y });
}

// a low partition between two toilet stalls, and a door standing ajar on one
function stall(x) {
  return { box: [x - 0.02, x + 0.02, -7.9, -6.95, 0, 0.5], c: 0xb9c6d4 };
}
function sdoor(x) {
  return det(x - 0.28, x + 0.08, -6.99, -6.95, 0.03, 0.47, 0x8fb4d8);
}
// an upgrade from lists of entries, flattened
function pack(name) {
  return { name: name, piece: Array.prototype.concat.apply([], Array.prototype.slice.call(arguments, 1)) };
}
// a thin rug above the floor patch
function rug(x0, x1, z0, z1, c) {
  return det(x0, x1, z0, z1, 0.05, 0.065, c);
}
// a desk with a rolling stool behind it, a screen and a low divider on its east side
function pod(x, z, screen) {
  return [pw('Workbench_Wood_01', x, z, 's', { spots: 0 }), pw('Chair_Metal_Cafe_01', x, z - 0.55, 's', { spots: 0 }), screen ? pc(x, z) : on('furn/laptop', x, z, 0.45, 0.9),
    hi(x + 0.53, x + 0.57, z - 0.7, z + 0.35, 0, 0.45, 0xaab2c6)];
}
// a table with a chair at each end of both long sides
function seats(x, z) {
  return [pw('DiningTable_Rect_01', x, z, 's', { spots: 0 }), pw('DiningChair_Padded_01', x - 0.4, z - 0.65, 's', { spots: 0 }), pw('DiningChair_Padded_01', x + 0.4, z - 0.65, 's', { spots: 0 }),
    pw('DiningChair_Padded_01', x - 0.4, z + 0.65, 'n', { spots: 0 }), pw('DiningChair_Padded_01', x + 0.4, z + 0.65, 'n', { spots: 0 })];
}
// the top of a kitchen counter with things on it
function kitTop(list) {
  return [['pw/KitTop_10', 0, 0, 0, 0.44]].concat(list);
}
// a screen and keyboard on a desk at x, z
function pc(x, z) {
  return [on('furn/computerScreen', x - 0.1, z, 0.45, 0.9), on('furn/computerKeyboard', x + 0.12, z + 0.2, 0.45, 0.9)];
}

// parcels on the shelves behind a service desk
var boxes = [['furn/cardboardBoxClosed', -0.3, 0, 0, 0.2, 0.7], ['furn/cardboardBoxClosed', 0.1, 0, 0, 0.2, 0.9], ['furn/cardboardBoxOpen', 0.3, 0, 0, 0.45, 0.8], ['furn/cardboardBoxClosed', -0.2, 0, 0, 0.7, 0.8]];

var WING = {
  serv: {
    rect: [15.3, 21.5, -3, 2.4],
    visit: [[18.0, -0.9, Math.PI, 0], [19.0, -0.9, Math.PI, 4], [20.3, -1.25, Math.PI, 6]],
    ups: [
      pack(tl('piece.service_desk'), pw('ServiceDesk_20', 18.0, -1.5, 's', { spots: 0 }), pw('Shelving_HD_01', 18.0, -2.75, 's', { spots: 0, on: boxes }), pw('CallBell_01', 17.6, -1.45, 's', { spots: 0, y: 0.45 })),
      pack('Clerk', { staff: [18.0, -2.15, 's'] }),
      pack('Queue posts', pw('QueuePost_Pair_01', 18.5, -0.1, 's', { spots: 0 }), pw('QueuePost_Pair_01', 18.5, 0.9, 's', { spots: 0 })),
      pack('Waiting benches', pw('DiningBench_01', 19.7, 1.7, 'n', { spots: 0 }), pw('DiningBench_01', 20.55, 1.7, 'n', { spots: 0 }), m('furn/tableCoffee', 20.1, 1.1, 0, 0.6), pw('Planter_Tall_01', 21.1, 2.0, 's', { spots: 0 })),
      pack('Second desk', pw('ServiceDesk_20', 19.0, -1.5, 's', { spots: 0 }), pw('Shelving_HD_01', 19.0, -2.75, 's', { spots: 0, on: boxes })),
      pack(tl('piece.second_clerk'), { staff: [19.0, -2.15, 's'] }),
      pack('Parcel lockers and a returns counter', pw('Locker_Double_01', 19.95, -2.75, 's', { spots: 0 }), pw('Locker_Double_01', 20.35, -2.75, 's', { spots: 0 }), pw('Locker_Double_01', 20.75, -2.75, 's', { spots: 0 }),
        pw('Kiosk_Cash_01', 20.3, -1.8, 's', { spots: 0 }), pw('UBoat_Cart_01', 17.4, -2.2, 's', { spots: 0, on: [['furn/cardboardBoxClosed', 0, 0, 0, 0.3, 0.9]] })),
      pack('A planter and an information stand', pw('Planter_Tall_01', 17.0, 1.5, 's', { spots: 0 }), pw('HostStand_01', 20.3, 0.1, 's', { spots: 0, on: [['furn/televisionModern', 0, 0, 0, 0.58, 0.9]] })),
      pack('Waiting table, plants and a water cooler', pw('Table_Cafe_Round_01', 16.7, 0.55, 's', { spots: 0, on: [['furn/books', 0, 0, 0, 0.375, 0.9]] }), pw('Chair_Metal_Cafe_01', 16.7, 1.05, 'n', { spots: 0 }),
        pw('DrinkCooler_Upright_01', 21.15, -0.9, 'k', { spots: 0 }), pw('Planter_Tall_01', 15.9, 2.0, 's', { spots: 0 }), wp('Menu_Board_Wall_01', 21.46, 0.4, 'k', 0.3))
    ]
  },
  rest: {
    rect: [15.3, 21.5, -8, -3],
    visit: [[17.2, -6.55, Math.PI, 0], [17.65, -4.7, Math.PI, 2], [18.85, -4.7, Math.PI, 2], [16.35, -4.5, -Math.PI / 2, 5], [20.45, -7.1, Math.PI, 4]],
    ups: [
      pack('Three toilet stalls', pw('Toilet_01', 17.2, -7.55, 's', { spots: 0 }), pw('Toilet_02', 17.82, -7.55, 's', { spots: 0 }), pw('Toilet_01', 18.44, -7.55, 's', { spots: 0 }), stall(16.89), stall(17.51), stall(18.13), stall(18.75), sdoor(17.82)),
      pack('A fourth stall and toilet brushes', pw('Toilet_02', 19.06, -7.55, 's', { spots: 0 }), stall(19.37), sdoor(19.06),
        pw('ToiletBrush_01', 18.62, -7.75, 's', { spots: 0 }), pw('ToiletBrush_01', 17.38, -7.75, 's', { spots: 0 })),
      pack('Mirrored sinks', hi(17.25, 19.15, -5.45, -5.41, 0, 0.8, 0xc9d3e0), pw('Vanity_Sink_01', 17.65, -5.22, 's', { spots: 0 }), pw('Vanity_Sink_01', 18.25, -5.22, 's', { spots: 0 }), pw('Vanity_Sink_01', 18.85, -5.22, 's', { spots: 0 }),
        wp('MirrorCabinet_01', 17.65, -5.4, 's', 0.42), wp('MirrorCabinet_01', 18.25, -5.4, 's', 0.42), wp('MirrorCabinet_01', 18.85, -5.4, 's', 0.42)),
      pack('A family room with a baby changing table', hi(19.5, 19.54, -3.55, -3.1, 0, 0.55, 0xd8c8d6), hi(19.5, 19.54, -5.4, -4.3, 0, 0.55, 0xd8c8d6), hi(19.5, 21.5, -5.44, -5.4, 0, 0.55, 0xd8c8d6),
        pw('Toilet_02', 20.65, -5.2, 's', { spots: 0 }), pw('Vanity_Sink_01', 21.3, -3.75, 'k', { spots: 0 }), wp('MirrorCabinet_01', 21.48, -3.75, 'k', 0.42),
        pw('KitCab_Base_Door_10', 21.25, -4.5, 'k', { spots: 0, on: [['pw/Towel_Stack_01', 0, 0, 0, 0.44]] }), pw('HighChair_Wood_01', 20.2, -3.7, 's', { spots: 0 }), rug(19.7, 20.9, -4.9, -3.4, 0xe9b7c8)),
      pack('Urinals', wp('Urinal_01', 19.95, -7.9, 's', 0.22), wp('Urinal_01', 20.5, -7.9, 's', 0.22), wp('Urinal_01', 21.05, -7.9, 's', 0.22),
        { box: [20.2, 20.24, -7.9, -7.5, 0, 0.4], c: 0xb9c6d4 }, { box: [20.75, 20.79, -7.9, -7.5, 0, 0.4], c: 0xb9c6d4 }),
      pack('Sinks along the wall, soap and towels', pw('Vanity_Sink_01', 15.75, -4.2, 'b', { spots: 0 }), pw('Vanity_Sink_01', 15.75, -4.8, 'b', { spots: 0 }), pw('Vanity_Sink_01', 15.75, -5.4, 'b', { spots: 0 }),
        wp('MirrorCabinet_01', 15.32, -4.2, 'b', 0.42), wp('MirrorCabinet_01', 15.32, -4.8, 'b', 0.42), wp('MirrorCabinet_01', 15.32, -5.4, 'b', 0.42),
        wp('SoapDispenser_01', 15.4, -4.5, 'b', 0.42), wp('SoapDispenser_01', 15.4, -5.1, 'b', 0.42), wp('PaperTowel_Dispenser_01', 15.32, -6.0, 'b', 0.45), wp('PaperTowel_Dispenser_01', 15.32, -6.5, 'b', 0.45),
        wp('TowelRail_01', 18.2, -5.4, 's', 0.5)),
      pack('Supply shelves, a bench, bins and plants', pw('UtilityShelf_01', 15.65, -7.7, 's', { spots: 0, on: [['pw/Pack_ToiletPaper_12_01', -0.1, 0, 0, 0.3], ['pw/Pack_ToiletPaper_12_01', 0.1, 0, 0, 0.6], ['pw/Pack_PaperTowel_6_01', 0, 0, 0, 0.9]] }),
        pw('WasteBin_01', 15.75, -6.9, 'b', { spots: 0 }), pw('TrashCan_StepOn_01', 19.25, -4.6, 's', { spots: 0 }), pw('Planter_Tall_01', 21.1, -6.5, 's', { spots: 0 }), pw('DiningBench_01', 18.0, -3.55, 's', { spots: 0 }), pw('Planter_Tall_01', 17.1, -3.5, 's', { spots: 0 }),
        rug(17.3, 19.2, -4.95, -4.4, 0x9fc6d6)),
      pack('A cleaning cart, mop bucket and a trash can', pw('JanitorCart_01', 16.4, -7.5, 's', { spots: 0 }), wp('MopRack_Wall_01', 16.4, -7.9, 's', 0.2), pw('MopBucket_01', 16.95, -6.2, 's', { spots: 0 }), pw('TrashCan_StepOn_01', 18.2, -3.9, 's', { spots: 0 }))
    ]
  },
  lounge: {
    rect: [15.3, 21.5, -14, -8],
    ups: [
      pack('A fridge, pantry and counters', pw('Fridge_TopFreezer_01', 17.5, -13.55, 's', { spots: 0 }), pw('KitCab_Tall_Pantry_10', 19.45, -13.6, 's', { spots: 0 }), pw('KitCab_Base_Sink_10', 17.95, -13.6, 's', { spots: 0 }),
        pw('KitCab_Base_Door_10', 18.45, -13.6, 's', { spots: 0 }), pw('KitCab_Base_Door_10', 18.95, -13.6, 's', { spots: 0 })),
      pack('Worktops, a kettle and wall cupboards', on('pw/KitTop_10', 17.95, -13.6, 0.44), on('pw/KitTop_10', 18.45, -13.6, 0.44), on('pw/KitTop_10', 18.95, -13.6, 0.44), on('pw/Kettle_Electric_01', 18.05, -13.6, 0.48),
        pw('KitCab_Wall_Door_10', 17.95, -13.9, 's', { spots: 0, y: 0.62 }), pw('KitCab_Wall_Door_10', 18.45, -13.9, 's', { spots: 0, y: 0.62 }), pw('KitCab_Wall_Door_10', 18.95, -13.9, 's', { spots: 0, y: 0.62 })),
      pack('Coffee, microwave and toaster', on('pw/CoffeeMaker_Drip_01', 18.35, -13.6, 0.48), on('pw/MugTree_01', 18.57, -13.6, 0.48), on('pw/Microwave_Counter_01', 18.85, -13.6, 0.48), on('pw/Toaster_01', 19.1, -13.6, 0.48)),
      pack('A table with four chairs', rug(16.9, 18.9, -12.3, -10.3, 0xb5524c), seats(17.9, -11.3)),
      pack('Pizza boxes on the table', on('pizza/pizza-box-closed', 17.65, -11.25, 0.375), on('pizza/pizza-box-closed', 17.65, -11.25, 0.41, 1, 0.3), on('pizza/pizza-box-opened', 18.3, -11.3, 0.375, 1, 0.2),
        on('pizza/pizza-pepperoni', 18.3, -11.3, 0.41, 0.7)),
      pack('A staff member on break', { staff: [18.7, -12.5, 'n'] }),
      pack('A second table', rug(19.0, 21.0, -12.6, -10.6, 0x4f7f97), seats(20.0, -11.6), pw('RecycleBin_Dual_01', 20.4, -13.55, 's', { spots: 0 })),
      pack('Lockers and a bench', pw('EmployeeLockers_3_01', 15.5, -9.2, 'b', { spots: 0 }), pw('EmployeeLockers_3_01', 15.5, -10.1, 'b', { spots: 0 }), pw('EmployeeLockers_3_01', 15.5, -11.0, 'b', { spots: 0 }),
        pw('DiningBench_01', 16.1, -10.1, 'b', { spots: 0 })),
      pack('A second staff member', { staff: [18.3, -10.7, 'n', 'sit'] }),
      pack('A sofa corner, notice board and clock', m('furn/loungeSofa%carpet=5b7fc4', 21.0, -9.4, -Math.PI / 2, 1.15), m('furn/tableCoffee', 20.3, -9.4, Math.PI / 2, 0.7), m('furn/lampRoundFloor', 21.15, -8.4, 0, 1.2),
        wp('Menu_Board_Wall_01', 20.8, -13.9, 's', 0.35), wp('WallClock_Kitchen_01', 15.32, -12.6, 'b', 0.6), wp('TimeClock_Wall_01', 15.32, -13.1, 'b', 0.6),
        wp('FirstAid_Box_Wall_01', 15.32, -13.6, 'b', 0.6), pw('VendingMachine_Drink_01', 21.1, -13.4, 'k', { spots: 0 }),
        m('arcade/claw-machine', 21.0, -10.55, -Math.PI / 2, 0.9), m('shop/gacha-machine', 21.0, -11.25, -Math.PI / 2, 0.8), pw('Planter_Tall_01', 15.7, -8.5, 's', { spots: 0 }))
    ]
  },
  head: {
    rect: [15.3, 21.5, -28.2, -14],
    ups: [
      pack('A manager desk and chairs', pw('Workbench_Wood_01', 19.2, -21.4, 's', { spots: 0 }), pw('ShopStool_Rolling_01', 19.2, -22.05, 's', { spots: 0 }), pw('Chair_Metal_Cafe_01', 19.2, -20.75, 'n', { spots: 0 })),
      pack('A computer', pc(19.2, -21.5), pw('CallBell_01', 19.7, -21.3, 's', { spots: 0, y: 0.45 })),
      pack('The manager', { staff: [19.2, -22.05, 's', 'sit'] }),
      pack('Filing cabinets', pw('GarageCab_Tall_05', 20.9, -24.27, 's', { spots: 0, n: 4 }), pw('Planter_Tall_01', 21.2, -23.6, 's', { spots: 0 })),
      pack('A safe and archive shelves', pw('SafetyCabinet_01', 17.7, -24.25, 's', { spots: 0 }), pw('Shelving_HD_Loaded_01', 19.0, -24.2, 's', { spots: 0 })),
      pack('A meeting table with chairs', rug(17.5, 20.5, -17.3, -15.0, 0x4d6a94), pw('Table_Four_01', 19.0, -16.2, 's', { spots: 0, n: 3 }),
        pw('Chair_Metal_Cafe_01', 18.4, -16.8, 's', { spots: 0 }), pw('Chair_Metal_Cafe_01', 19.0, -16.8, 's', { spots: 0 }), pw('Chair_Metal_Cafe_01', 19.6, -16.8, 's', { spots: 0 }),
        pw('Chair_Metal_Cafe_01', 18.4, -15.6, 'n', { spots: 0 }), pw('Chair_Metal_Cafe_01', 19.0, -15.6, 'n', { spots: 0 }), pw('Chair_Metal_Cafe_01', 19.6, -15.6, 'n', { spots: 0 })),
      pack('A whiteboard and a coffee station', pw('Sideboard_01', 20.2, -18.1, 's', { spots: 0, on: [['pw/CoffeeMaker_Drip_01', -0.15, 0, 0, 0.43], ['pw/Pitcher_01', 0.1, 0, 0, 0.43], ['pw/Kettle_Electric_01', 0.3, 0, 0, 0.43]] }), wp('Menu_Board_Wall_01', 21.46, -16.2, 'k', 0.35), wp('ShopClock_01', 21.46, -15.0, 'k', 0.6), wp('Menu_Board_Wall_01', 15.32, -16.2, 'b', 0.35)),
      pack('Six more desks and a clerk', pod(17.9, -25.3, 1), pod(19.0, -25.3, 1), pod(20.1, -25.3, 0), pod(17.9, -26.75, 0), pod(19.0, -26.75, 1), pod(20.1, -26.75, 1),
        { staff: [19.0, -25.85, 's', 'sit'] }),
      pack('Archive shelving and a printer table', pw('Shelving_HD_01', 15.6, -18.9, 'b', { spots: 0, n: 2, on: boxes.map(function (b) { return [b[0], b[1] + 0.45, b[2], b[3] + Math.PI / 2, b[4], b[5]]; }) }), pw('Sideboard_01', 20.9, -20.4, 'k', { spots: 0, on: [['pw/OrderPrinter_01', 0, 0, 0, 0.43], ['furn/books', 0.2, 0, 0, 0.43, 0.9]] })),
      pack('A rug, plants and a water cooler', rug(17.5, 20.9, -23.4, -19.9, 0x7488b0), m('furn/loungeSofa%carpet=7a8f6a', 21.0, -22.2, -Math.PI / 2, 1.1), pw('Planter_Tall_01', 17.5, -14.7, 's', { spots: 0 }),
        pw('DrinkCooler_Upright_01', 21.15, -19.6, 'k', { spots: 0 }), pw('Planter_Tall_01', 17.5, -19.2, 's', { spots: 0 }))
    ]
  }
};

DECOR.wing = cat(
  [room(15.3, 21.5, -2.9, 2.2, 'lino'), room(15.3, 21.5, -7.9, -3.1, 'tile'), room(15.3, 21.5, -13.9, -8.1, 'boards'), room(15.3, 21.5, -28.2, -14.1, 'carpet')],
  // dividers: a door at the west end of the first and the third, the head office split into a meeting room, an open office and the manager's
  low(16.5, 21.5, -3.1, -2.9), low(16.5, 16.7, -2.9, -0.1), low(15.3, 16.5, -0.2, 0), low(15.3, 21.5, -8.1, -7.9), low(15.3, 15.9, -14.1, -13.9), low(17.1, 21.5, -14.1, -13.9),
  low(17.1, 21.5, -18.6, -18.4), low(17.1, 21.5, -24.6, -24.4)
);

renew(AREAS.produce.ups, 21, [0, 3], { ProduceTable_15: 'ProduceStand_Tiered_10' }, tl('piece.rn_produce_cases'));
renew(AREAS.bakery.ups, 14, [0, 1], { Table_Promo_Tiered_01: 'DisplayCase_Bakery_10' }, tl('piece.rn_bakery_cases'));
renew(AREAS.dairy.ups, 7, [0, 1, 3], { Multideck_Open_20: 'CoolerDoors_2Door_15' }, tl('piece.rn_dairy_doors'));
renew(AREAS.meat.ups, 10, [5, 6], { Multideck_Open_20: 'CoolerDoors_2Door_15' }, tl('piece.rn_meat_doors'));
renew(AREAS.frozen.ups, 12, [8, 11], { IslandFreezer_Open_20: 'IslandFreezer_Coffin_20' }, tl('piece.rn_frozen_lids'));

export var PLAN = {
  // models the garden draws that no piece names
  models: ['surv/bucket'],
  // where the start view looks: the grocery entrance, the produce market and the east wing
  home: { x: 10.5, z: -4.5 },
  // the sales floor, the stockroom behind it, stock doors in the wall between and dock doors in the north wall
  // views of their own for the places whose whole-width pick would frame too much: x, z and the width to fit
  cards: { dock: [-1.5, 11.9, -25.3, -25.3], taxi: [-3.7, 3.7, 11, 11] },
  // the west wall, and the sales floor and stockroom it closes (a plan without west is as wide on the west as on the east)
  west: -4.6, hall: [-4.6, 15, -22.5, 2.5], stock: [-4.6, 15, -28.5, -22.5],
  doors: [-0.5, 8.5], docks: DOCKS,
  // the entrance in the glass front, with a basket stack and a greeter just inside
  entrances: [{ x: 9.5, w: 3, name: 'sign.grocery', basket: [8.35, 1.8], greeter: [7.75, 1.75, Math.PI / 2] }],
  // the checkout bank runs from bank.x, its counters on bank.z; shoppers cross the front aisle at cross
  bank: { x: -4.2, z: 0.5, cross: -2.3, exit: 1.3, span: 6.0 },
  tillW: { lane: 1.6, self: 1.1 },
  // what each Checkouts level adds besides tills: [level, model, x, z, turn], carts as a row of five
  front: [[2, 'carts', -2.0, 1.9], [2, 'carts', 2.0, 1.9], [2, 'carts', 5.0, 1.9], [2, 'carts', 11.6, 1.9],
    [4, 'pw/TrashRecycle_Station_01', 13.4, 2.1, Math.PI], [4, 'pw/TrashRecycle_Station_01', 14.0, 2.1, Math.PI],
    [8, 'pw/VendingMachine_Drink_01', -4.1, 1.95, Math.PI], [8, 'pw/VendingMachine_Snack_01', -3.55, 1.95, Math.PI], [8, 'pw/VendingMachine_Drink_01', -3.0, 1.95, Math.PI],
    [8, 'pw/NewspaperRack_01', -2.45, 1.95, Math.PI], [10, 'pw/DiningBench_01', 0.2, 1.95, Math.PI], [10, 'pw/Planter_Tall_01', -0.5, 1.95, 0], [10, 'pw/Planter_Tall_01', 0.9, 1.95, 0]],
  desk: { x: 11.55, z: 0.9, n: 2 },
  // the stockroom: where stockers wait, by the stock doors
  idle: [0.7, 3.2, 8.5, -3, -1.7, 7, 5.5, 10].map(function (x) { return [x, -23.8]; }),
  decor: DECOR,
  wing: WING,
  areas: AREAS,
  order: Object.keys(AREAS)
};

// a clothing rail: a peg gondola with a hanging rod of shirts on each face
function rail(name, x, z, face) {
  return up(name, pw('Gondola_Island_Peg_10', x, z, face, { on: [['pw/HangingRod_Wall_10', 0, 0.02, 0, 0.42], ['pw/HangingRod_Wall_10', 0, -0.02, Math.PI, 0.42]] }));
}

// a mannequin in front of a slatwall panel
function dummy(name, x, z) {
  var u = fx(name, 'shop/mannequin', x, z, Math.PI / 2);
  u.piece.push(pw('Slatwall_Panel_10', x - 0.25, z, 'b', { spots: 0 }));
  return u;
}

function tent(name, x, z) {
  var u = fx(name, 'surv/tent-canvas', x, z, 's');
  u.piece.push(pw('Slatwall_Panel_10', x, z - 0.36, 's', { spots: 0 }));
  return u;
}

// a row of oil on a shelf step
function oil(y) {
  return [['pw/OilJug_01', -0.14, 0.1, 0, y, 2], ['pw/OilBottle_01', 0, 0.1, 0, y, 2.4], ['pw/OilJug_01', 0.14, 0.1, 0, y, 2]];
}

// Scenery on the grass round the site. Species are refs with their scale; a zone is a rectangle with how many of each
// kind to scatter per 100 square units (trees from the species named in tr). Spots in clear are left bare
export var NATURE = {
  tree: {
    oak: ['flora/mk-common-1-lo*0.37', 'flora/mk-common-2-lo*0.35', 'flora/mk-common-5-lo*0.38'],
    col: ['flora/mk-common-3-lo*0.28', 'flora/mk-common-4-lo*0.28', 'flora/mk-pine-3-lo*0.4'],
    pine: ['flora/mk-pine-1-lo*0.4', 'flora/mk-pine-2-lo*0.4', 'flora/mk-pine-3-lo*0.4', 'flora/mk-pine-4-lo*0.29'],
    lol: ['flora/mk-common-2-lo*0.35', 'flora/mk-common-5-lo*0.38'],
    maple: ['flora/mk-common-1-lo%Leaves_NormalTree=ffb060*0.37'],
    // the street trees are seen closest, so they keep the fuller model
    street: ['flora/mk-common-1*0.37', 'flora/mk-common-5*0.38']
  },
  bush: ['flora/mk-bush*0.42', 'flora/mk-bush*0.35', 'flora/mk-bush-flowers*0.4'],
  grass: ['flora/fern-1*0.15', 'flora/fern-1*0.12'],
  flower: ['flora/flower-2-clump*0.7', 'flora/flower-3-clump*0.7', 'flora/flower-4-clump*0.7', 'flora/flower-5-clump*0.7'],
  fern: ['flora/fern-1*0.15'],
  rock: ['flora/kk-rock-1-a*0.5', 'flora/kk-rock-1-e*0.35', 'flora/kk-rock-3-a*0.4'],
  // the woods beyond the lot's drives and behind the yard: world, scattered once after the zones of the store the world was
  // drawn for
  outer: {
    zones: [
      // beyond the service road and the west drive, then behind the yard
      { r: [27.4, 40, -41, 9.4], tr: ['pine', 'oak', 'col'], t: 20, b: 8, g: 0, f: 0, k: 0 },
      { r: [40, 48, -41, 9.4], tr: ['col', 'lol', 'oak', 'pine'], t: 20, b: 8, g: 0, f: 0, k: 0 },
      { r: [-40, -27.3, -41, 9.4], tr: ['oak', 'pine', 'lol'], t: 20, b: 8, g: 0, f: 0, k: 0 },
      { r: [-48, -40, -41, 9.4], tr: ['col', 'lol', 'oak', 'pine'], t: 20, b: 8, g: 0, f: 0, k: 0 }
    ]
  },
  // the street and the houses across it belong to the world, not to a building; they are scattered after the zones of the
  // store the world was drawn for, so the random sequence stays as it was
  town: {
    zones: [
      // across the street: flower strips along the sidewalks, back gardens, and woods beyond the side streets
      { r: [-35, 35, 14.5, 15.2], tr: [], t: 0, b: 14, g: 0, f: 30, k: 0 },
      { r: [-35, 35, 19.6, 22.6], tr: ['oak', 'lol', 'maple'], t: 3, b: 10, g: 6, f: 8, k: 0 },
      { r: [-35, 35, 23.3, 24.8], tr: [], t: 0, b: 10, g: 0, f: 6, k: 0 },
      { r: [-35, 35, 29.8, 30.6], tr: [], t: 0, b: 14, g: 0, f: 30, k: 0 },
      { r: [-35, 35, 35.4, 36.2], tr: [], t: 0, b: 14, g: 0, f: 30, k: 0 },
      { r: [-35, 35, 41.4, 44], tr: ['oak', 'lol', 'pine'], t: 6, b: 8, g: 0, f: 0, k: 0 },
      { r: [35, 36.6, 14.5, 30.6], tr: [], t: 0, b: 12, g: 0, f: 10, k: 0 },
      { r: [-36.6, -35, 14.5, 30.6], tr: [], t: 0, b: 12, g: 0, f: 10, k: 0 },
      { r: [41.4, 48, 14.6, 44], tr: ['oak', 'col', 'pine'], t: 16, b: 8, g: 0, f: 0, k: 0 },
      { r: [-48, -41.4, 14.6, 44], tr: ['oak', 'col', 'pine'], t: 16, b: 8, g: 0, f: 0, k: 0 }
    ],
    // each house and its drive
    clear: [[HOMES.side - 2.4, HOMES.side + 2.4, 13.5, HOMES.street + 2.4], [-HOMES.side - 2.4, -HOMES.side + 2.4, 13.5, HOMES.street + 2.4],
      [-HOMES.side, HOMES.side, HOMES.street - 2.4, HOMES.street + 2.4]].concat(HOMES.lots.reduce(function (a, l) {
      return a.concat([[l.x - 2.5, l.x + 2.5, l.z - 2.5, l.z + 2.5], [l.dx - 0.8, l.dx + 0.8, Math.min(l.z, l.walk) - 0.2, Math.max(l.z, l.walk) + 0.2]]);
    }, [])),
    // street trees where two lots meet away from their drives
    singles: [-21, -7, 7, 21].reduce(function (a, x) { return a.concat([['street', x, 14.85], ['street', x, 30.2], ['street', x, 35.8]]); }, [])
  }
};

// The building and its site, which a store type draws round its interior (see the note above PLAN in store.js for every
// field). Positions are world coordinates. The street across the front, the houses beyond it and the country are shared
// by every type; the building, its lot, the yard behind it and the scenery round them belong to the plan.
var GX = 2.9;
export var SHELL = {
  kind: 'box',
  // the glass front, the wall between the sales floor and the stockroom, the half width of the building, the east wing's
  // outer wall and the stockroom's back wall
  front: 2.5, back: -22.5, edge: 15, wing: 21.8, sb: -28.5,
  // where stockers walk behind the stock doors
  lane: -23.1,
  // what people and cars cannot cross: the walkable grid (its corner x, z and the cells across and down; a cell is 0.25), the
  // walls (x0, x1, z0, z1), the back wall's reach [from, to, end marker] and the front's, and the gaps carved through them
  // (the doorway into the wing)
  // the doorway into the wing shoppers carry nothing through: the spot outside it and the spot just inside
  wingDoor: { out: [14.2, 1], in: [15.6, 1], rest: { out: [14.2, -1], in: [15.6, -1] } },
  nav: { grid: [-5.1, -22.5, 111, 100], walls: [[-5.6, -4.3, -23, 3], [14.7, 15.3, -23, 3], [21.5, 22.4, -23, 3]], back: [-5.6, 16, 16.5], front: [-5.6, 17.5, 22.4], gaps: [[14.3, 15.9, 0.55, 1.45], [14.3, 15.9, -1.45, -0.55]] },
  // the lot between the front and the sidewalk: its z range, the walkways' x, the aisle behind the bays, the drives' x,
  // the service road's x, where the drives and the service road meet the street, and the yard line trucks turn on
  lot: [4, 9.6], lotX: [-12.5, 17], walks: [9.5], aisle: 6.8, drive: 18, exit: -13.2, road: 24.8, curb: 10.2, yard: -37,
  // the taxi stand and the bus stop on the street, where the stand's, the lot's and the dock's tags and framing sit
  stand: 0, busX: 6.5,
  spots: { lot: [0, 6.8], taxi: [0, 10], dock: [5.2, -25] },
  tags: { hall: [5.2, 1.3, 1.0], lot: [-4, 0.8, 6.8], taxi: [0, 1.2, 10.2], dock: [5.2, 1.0, -25.5] },
  // the yard beside the building where a garden, patio or bay stands: its rectangle, the gate's x, the till and the lane
  // shoppers walk up to the gate
  garden: { rect: [-12.75 + GX, -7.8 + GX, -2.1, 2.86], gate: -10.475 + GX, till: [-9.2 + GX, 3.4], lane: -11.6 + GX },
  // the camera: what the middle of the view may reach, how far in and out it goes, the width the whole-store view fits, how
  // far it turns (everything faces the doors, so no more than an eighth either way), and the sun's target, place and shadow box
  bounds: [-18, 32, -42, 16], zoom: [8, 80], fit: 28, turn: Math.PI / 4,
  light: { target: [0, -9], at: [-19, 23, 9], box: [-28, 28, 29, -29] },
  // the grass round the building: zones scattered with trees, bushes, flowers and rocks, and spots left bare
  nature: {
    zones: [
      // the lawns at the front corners, either side of the lot's drives
      { r: [19.2, 22.7, 4.3, 9.4], tr: ['col', 'oak'], t: 3, b: 11, g: 12, f: 8, k: 1.5 },
      { r: [-27.3, -12.9, 3.3, 9.4], tr: ['col', 'oak'], t: 18, b: 34, g: 10, f: 8, k: 1.2 },
      { r: [17.2, 19.2, 4.3, 6.0], tr: [], t: 0, b: 12, g: 12, f: 8, k: 0 },
      // along the west side, round the garden center
      { r: [-27.3, -5.4, -22.4, -3.1], tr: ['oak', 'lol', 'pine', 'col'], t: 24, b: 44, g: 10, f: 8, k: 1.2 },
      { r: [-27.3, -10.3, -2.5, 3.1], tr: ['oak', 'lol'], t: 20, b: 34, g: 10, f: 8, k: 1.2 },
      { r: [-27.3, -5.4, -28.5, -22.4], tr: ['pine', 'oak', 'col'], t: 22, b: 30, g: 6, f: 4, k: 1.2 },
      { r: [-27.3, -8.7, -40.5, -28.9], tr: ['pine', 'col', 'oak'], t: 20, b: 20, g: 0, f: 0, k: 1 },
      // between the wing's hedge and the service road
      { r: [22.0, 22.35, -28, 2.2], tr: [], t: 0, b: 0, g: 20, f: 40, k: 0 }
    ],
    // the garden center and the pylon sign by the street
    clear: [[-9.9, -4.6, -2.5, 3.1], [20.4, 22.1, 8.0, 9.6]]
  }
};
SHELL.decor = { out: DECOR.out, stock: DECOR.stock };
PLAN.shell = SHELL;

// a copy that shares no array or object with the original, for a shell a type starts from the supercenter's
function copy(v) {
  if (Array.isArray(v)) return v.map(copy);
  if (v && typeof v === 'object') {
    var o = {};
    Object.keys(v).forEach(function (k) { o[k] = copy(v[k]); });
    return o;
  }
  return v;
}

// An upgrade that renews fixtures the item already has: the pieces in `victims` (upgrade numbers of the same item, bought
// before this one) drop out of the picture once it is bought, and it stands the same fixtures again where they stood, the
// models in `swap` (name -> better name) changed. It still counts as one upgrade of the item, so saves keep their levels
function renew(list, by, victims, swap, name, keepOn) {
  var u = list[by];
  var add = [];
  victims.forEach(function (v) {
    list[v].piece.forEach(function (e) {
      var base = e.pw && e.m.replace(/^pw\//, '');
      var tail = base && base.match(/[%*].*$/);
      var to = base && swap[base.replace(/[%*].*$/, '')];
      if (!to) {
        add.push(e);
        return;
      }
      var o = Object.assign({}, e.pw);
      if (!keepOn) delete o.on;
      if (o.stock) o.stock = 1;
      if (e.y) o.y = e.y;
      add.push(pw(to + (tail ? tail[0] : ''), e.x, e.z, e.r, o));
    });
  });
  u.piece = u.piece.concat(add);
  u.name = name;
  u.rep = victims.map(function (v) { return list[v]; });
}

// Customer restrooms off a side wall of the sales floor, with a door of their own: a small block outside the wall at x
// `ox`, running `dir` (1 east, -1 west) for 4.2, from z0 to z1, its door in the wall at `dz`. A vestibule, then a women's
// room and a men's room. Returns what the plan needs: the room's pieces, where shoppers stand, the doorway and the board
function wc(ox, dir, z0, z1, dz) {
  var D = 4.2;
  function X(v) {
    return ox + dir * v;
  }
  function wall(v0, v1, a, b, h) {
    var xa = Math.min(X(v0), X(v1));
    var xb = Math.max(X(v0), X(v1));
    return hi(xa, xb, a, b, 0, h || 0.8, 0xc3c9d6);
  }
  var zm = (z0 + z1) / 2;
  var za = (z0 + zm) / 2;
  var zb = (zm + z1) / 2;
  var toHall = dir > 0 ? 'k' : 'b';
  var out = [room(Math.min(X(0), X(D)), Math.max(X(0), X(D)), z0, z1, 'tile'),
    wall(0, D, z0 - 0.05, z0 + 0.05), wall(0, D, z1 - 0.05, z1 + 0.05), wall(D - 0.05, D + 0.05, z0, z1),
    // the vestibule's wall, open at the door of each room, and the wall between the rooms
    wall(1.0, 1.1, z0, za - 0.5), wall(1.0, 1.1, za + 0.5, zb - 0.5), wall(1.0, 1.1, zb + 0.5, z1), wall(1.1, D, zm - 0.04, zm + 0.04, 0.7),
    // women: two stalls at the far wall, a sink on the side wall
    pw('Toilet_01', X(D - 0.3), za - 0.5, toHall, { spots: 0 }), pw('Toilet_01', X(D - 0.3), za + 0.5, toHall, { spots: 0 }),
    wall(D - 0.9, D, za - 0.02, za + 0.02, 0.55), pw('Vanity_Sink_01', X(1.9), z0 + 0.3, 's', { spots: 0 }), wp('MirrorCabinet_01', X(1.9), z0 + 0.13, 's', 0.42),
    // men: two urinals and a stall
    wp('Urinal_01', X(D - 0.13), zb - 0.55, toHall, 0.22), wp('Urinal_01', X(D - 0.13), zb - 0.1, toHall, 0.22), pw('Toilet_01', X(D - 0.3), zb + 0.55, toHall, { spots: 0 }),
    wall(D - 0.9, D, zb + 0.25, zb + 0.29, 0.55), pw('Vanity_Sink_01', X(1.9), z1 - 0.3, 'n', { spots: 0 }), wp('MirrorCabinet_01', X(1.9), z1 - 0.13, 'n', 0.42),
    // the board over the door, on the hall side of the wall
    { text: 'board.restrooms', x: ox - dir * 0.42, z: dz, r: dir > 0 ? -Math.PI / 2 : Math.PI / 2, y: 0.95, w: 1.1, h: 0.3 }];
  var face = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
  return { decor: out, door: { out: [ox - dir * 1.3, dz], in: [X(0.6), dz] }, visit: [[X(2.9), za, face], [X(2.9), zb, face]] };
}

// the helpers other store types lay out their plans with
export var KIT = { wc: wc, renew: renew, copy: copy, up: up, pw: pw, m: m, on: on, mat: mat, wp: wp, room: room, low: low, hi: hi, det: det, cab: cab, rbox: rbox, lights: lights, SIGN: SIGN, HELP: HELP, pack: pack, rug: rug, cat: cat, bd: bd, clerk: clerk };
