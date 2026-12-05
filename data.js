// Departments in unlock order. c0: price of the first upgrade (the unlock), g: price growth per upgrade, s: what every
// shopper spends there per upgrade, w: a stocker's one-way walk there from the stockroom in seconds. ic: sprite shown
// on the row.
var BIZ = [
  { id: 'produce', name: tl('dept.produce'), ic: 'food/apple', c0: 4, g: 1.165, s: 6, w: 18.8 },
  { id: 'bakery', name: tl('dept.bakery'), ic: 'food/croissant', c0: 35, g: 1.202, s: 1.29, w: 14 },
  { id: 'dairy', name: tl('dept.dairy'), ic: 'food/cheese', c0: 320, g: 1.169, s: 11, w: 8.1 },
  { id: 'meat', name: tl('dept.meat'), ic: 'food/meat-raw', c0: 3500, g: 1.201, s: 94, w: 10.4 },
  { id: 'frozen', name: tl('dept.frozen'), ic: 'food/ice-cream', c0: 73000, g: 1.135, s: 804, w: 7.6 },
  { id: 'pantry', name: tl('dept.pantry'), ic: 'food/can', c0: 4.5e6, g: 1.1, s: 6860, w: 16.8 },
  { id: 'snacks', name: tl('dept.snacks'), ic: 'food/soda-bottle', c0: 6.1e6, g: 1.156, s: 58700, w: 13.2 },
  { id: 'toys', name: tl('dept.toys'), ic: 'holiday/present-a-cube', c0: 6e7, g: 1.171, s: 5.01e5, w: 14.4 },
  { id: 'tech', name: tl('dept.tech'), ic: 'furn/televisionModern', c0: 8.5e8, g: 1.134, s: 4.29e6, w: 10 },
  { id: 'kitchen', name: tl('dept.kitchen'), ic: 'food/frying-pan', c0: 9e9, g: 1.16, s: 3.66e7, w: 9.2 },
  { id: 'clothes', name: tl('dept.clothes'), ic: 'shop/clothing-rack', c0: 9e10, g: 1.165, s: 3.13e8, w: 17.5 },
  { id: 'home', name: tl('dept.home'), ic: 'furn/loungeSofa', c0: 9e11, g: 1.165, s: 2.65e9, w: 16.3 },
  { id: 'office', name: tl('dept.office'), ic: 'furn/books', c0: 9e12, g: 1.165, s: 2.25e10, w: 12.1 },
  { id: 'pets', name: tl('dept.pets'), ic: 'pets/animal-dog', c0: 9e13, g: 1.165, s: 1.9e11, w: 11.2 },
  { id: 'sports', name: tl('dept.sports'), ic: 'surv/tent-canvas', c0: 9e14, g: 1.165, s: 1.6e12, w: 14.6 },
  { id: 'tools', name: tl('dept.tools'), ic: 'surv/tool-hammer', c0: 9e15, g: 1.165, s: 1.4e13, w: 10.7 },
  { id: 'auto', name: tl('dept.auto'), ic: 'car/wheel-default', c0: 9e16, g: 1.165, s: 1.2e14, w: 11.2 },
  { id: 'seasonal', name: tl('dept.seasonal'), ic: 'holiday/tree-decorated', c0: 9e17, g: 1.165, s: 1e15, w: 20.3 },
  // the Diner and Pizzeria's, on the curve of the supercenter's first eight
  { id: 'grill', name: tl('dept.grill'), ic: 'food/meat-raw', c0: 4, g: 1.165, s: 6, w: 18.8 },
  { id: 'fry', name: tl('dept.fry'), ic: 'food/frying-pan', c0: 35, g: 1.202, s: 1.29, w: 14 },
  { id: 'soda', name: tl('dept.soda'), ic: 'food/ice-cream', c0: 320, g: 1.169, s: 11, w: 8.1 },
  { id: 'pizza', name: tl('dept.pizza'), ic: 'food/cheese', c0: 3500, g: 1.201, s: 94, w: 10.4 },
  { id: 'coffee', name: tl('dept.coffee'), ic: 'shop/coffee-maker', c0: 73000, g: 1.135, s: 804, w: 7.6 },
  { id: 'salad', name: tl('dept.salad'), ic: 'food/apple', c0: 4.5e6, g: 1.1, s: 6860, w: 16.8 },
  { id: 'takeout', name: tl('dept.takeout'), ic: 'shop/hand-truck', c0: 6.1e6, g: 1.156, s: 58700, w: 13.2 },
  { id: 'dining', name: tl('dept.dining'), ic: 'furn/loungeSofa', c0: 6e7, g: 1.171, s: 5.01e5, w: 14.4 },
  // Main Street Hardware and Home Improvement's, on the same curve again.
  { id: 'hand', name: tl('dept.hand'), ic: 'surv/tool-hammer', c0: 4, g: 1.165, s: 6, w: 18.8 },
  { id: 'paint', name: tl('dept.paint'), ic: 'surv/bucket', c0: 35, g: 1.202, s: 1.29, w: 14 },
  { id: 'lawn', name: tl('dept.lawn'), ic: 'shop/display-flowers', c0: 73000, g: 1.135, s: 804, w: 7.6 },
  { id: 'power', name: tl('dept.power'), ic: 'surv/workbench', c0: 4500000, g: 1.1, s: 6860, w: 16.8 },
  { id: 'storage', name: tl('dept.storage'), ic: 'surv/resource-planks', c0: 60000000, g: 1.171, s: 501000, w: 14.4 },
  // the home improvement departments take the curve slots oil, batteries and tires had in the first hardware store
  { id: 'plumb', name: tl('dept.plumb'), ic: 'hw/plumb', c0: 320, g: 1.169, s: 11, w: 8.1 },
  { id: 'elec', name: tl('dept.elec'), ic: 'hw/elec', c0: 3500, g: 1.201, s: 94, w: 10.4 },
  { id: 'kbath', name: tl('dept.kbath'), ic: 'hw/kbath', c0: 6100000, g: 1.156, s: 58700, w: 13.2 },
  // the Parts Depot and Service Center's, on the same curve a fourth time
  { id: 'oil', name: tl('dept.oil'), ic: 'surv/barrel', c0: 4, g: 1.165, s: 6, w: 18.8 },
  { id: 'batt', name: tl('dept.batt'), ic: 'car/box', c0: 35, g: 1.202, s: 1.29, w: 14 },
  { id: 'care', name: tl('dept.care'), ic: 'surv/bucket', c0: 320, g: 1.169, s: 11, w: 8.1 },
  { id: 'tires', name: tl('dept.tires'), ic: 'car/wheel-default', c0: 3500, g: 1.201, s: 94, w: 10.4 },
  { id: 'parts', name: tl('dept.parts'), ic: 'surv/workbench', c0: 73000, g: 1.135, s: 804, w: 7.6 },
  { id: 'acc', name: tl('dept.acc'), ic: 'car/taxi', c0: 4500000, g: 1.1, s: 6860, w: 16.8 },
  { id: 'gear', name: tl('dept.gear'), ic: 'surv/tool-hammer', c0: 6100000, g: 1.156, s: 58700, w: 13.2 },
  { id: 'bays', name: tl('dept.bays'), ic: 'car/sedan', c0: 60000000, g: 1.171, s: 501000, w: 14.4 },
  // the Pet Emporium's, on the same curve a fifth time
  { id: 'petfood', name: tl('dept.petfood'), ic: 'pet/petfood', c0: 4, g: 1.165, s: 6, w: 18.8 },
  { id: 'ptoys', name: tl('dept.ptoys'), ic: 'pet/ptoys', c0: 35, g: 1.202, s: 1.29, w: 14 },
  { id: 'fish', name: tl('dept.fish'), ic: 'pet/fish', c0: 320, g: 1.169, s: 11, w: 8.1 },
  { id: 'small', name: tl('dept.small'), ic: 'pet/small', c0: 3500, g: 1.201, s: 94, w: 10.4 },
  { id: 'cats', name: tl('dept.cats'), ic: 'pet/cats', c0: 73000, g: 1.135, s: 804, w: 7.6 },
  { id: 'dogs', name: tl('dept.dogs'), ic: 'pet/dogs', c0: 4500000, g: 1.1, s: 6860, w: 16.8 },
  { id: 'beds', name: tl('dept.beds'), ic: 'pet/beds', c0: 6100000, g: 1.156, s: 58700, w: 13.2 },
  { id: 'groom', name: tl('dept.groom'), ic: 'pet/groom', c0: 60000000, g: 1.171, s: 501000, w: 14.4 },
  // the Toy Barn's, on the same curve a sixth time
  { id: 'plush', name: tl('dept.plush'), ic: 'toybarn/plush', c0: 4, g: 1.165, s: 6, w: 18.8 },
  { id: 'bricks', name: tl('dept.bricks'), ic: 'toybarn/bricks', c0: 35, g: 1.202, s: 1.29, w: 14 },
  { id: 'figures', name: tl('dept.figures'), ic: 'toybarn/figures', c0: 320, g: 1.169, s: 11, w: 8.1 },
  { id: 'games', name: tl('dept.games'), ic: 'toybarn/games', c0: 3500, g: 1.201, s: 94, w: 10.4 },
  { id: 'cars', name: tl('dept.cars'), ic: 'toybarn/cars', c0: 73000, g: 1.135, s: 804, w: 7.6 },
  { id: 'trains', name: tl('dept.trains'), ic: 'toybarn/trains', c0: 4500000, g: 1.1, s: 6860, w: 16.8 },
  { id: 'marble', name: tl('dept.marble'), ic: 'toybarn/marble', c0: 6100000, g: 1.156, s: 58700, w: 13.2 },
  { id: 'party', name: tl('dept.party'), ic: 'toybarn/party', c0: 60000000, g: 1.171, s: 501000, w: 14.4 },
  // the Trailhead Lodge's, on the same curve a seventh time
  { id: 'camp', name: tl('dept.camp'), ic: 'lodge/camp', c0: 4, g: 1.165, s: 6, w: 18.8 },
  { id: 'angler', name: tl('dept.angler'), ic: 'lodge/angler', c0: 35, g: 1.202, s: 1.29, w: 14 },
  { id: 'golf', name: tl('dept.golf'), ic: 'lodge/golf', c0: 320, g: 1.169, s: 11, w: 8.1 },
  { id: 'skate', name: tl('dept.skate'), ic: 'lodge/skate', c0: 3500, g: 1.201, s: 94, w: 10.4 },
  { id: 'trail', name: tl('dept.trail'), ic: 'lodge/trail', c0: 73000, g: 1.135, s: 804, w: 7.6 },
  { id: 'paddle', name: tl('dept.paddle'), ic: 'lodge/paddle', c0: 4500000, g: 1.1, s: 6860, w: 16.8 },
  { id: 'cooler', name: tl('dept.cooler'), ic: 'lodge/cooler', c0: 6100000, g: 1.156, s: 58700, w: 13.2 },
  { id: 'winter', name: tl('dept.winter'), ic: 'lodge/winter', c0: 60000000, g: 1.171, s: 501000, w: 14.4 },
  // the Alpine Lodge's, on the same curve an eighth time
  { id: 'orn', name: tl('dept.orn'), ic: 'alpine/ornaments', c0: 4, g: 1.165, s: 6, w: 18.8 },
  { id: 'lamp', name: tl('dept.lamp'), ic: 'alpine/lights', c0: 35, g: 1.202, s: 1.29, w: 14 },
  { id: 'candle', name: tl('dept.candle'), ic: 'alpine/candles', c0: 320, g: 1.169, s: 11, w: 8.1 },
  { id: 'candy', name: tl('dept.candy'), ic: 'alpine/candy', c0: 3500, g: 1.201, s: 94, w: 10.4 },
  { id: 'tree', name: tl('dept.tree'), ic: 'alpine/trees', c0: 73000, g: 1.135, s: 804, w: 7.6 },
  { id: 'gift', name: tl('dept.gift'), ic: 'alpine/gifts', c0: 4500000, g: 1.1, s: 6860, w: 16.8 },
  { id: 'xtoy', name: tl('dept.xtoy'), ic: 'alpine/toys', c0: 6100000, g: 1.156, s: 58700, w: 13.2 },
  { id: 'xwear', name: tl('dept.xwear'), ic: 'alpine/wear', c0: 60000000, g: 1.171, s: 501000, w: 14.4 },
  // the Home Warehouse's, on the same curve a ninth time
  { id: 'sofa', name: tl('dept.sofa'), ic: 'home/living', c0: 4, g: 1.165, s: 6, w: 18.8 },
  { id: 'bed', name: tl('dept.bed'), ic: 'home/bedrooms', c0: 35, g: 1.202, s: 1.29, w: 14 },
  { id: 'dine', name: tl('dept.dine'), ic: 'home/kitchens', c0: 320, g: 1.169, s: 11, w: 8.1 },
  { id: 'desk', name: tl('dept.desk'), ic: 'home/office', c0: 3500, g: 1.201, s: 94, w: 10.4 },
  { id: 'nurs', name: tl('dept.nurs'), ic: 'home/kids', c0: 73000, g: 1.135, s: 804, w: 7.6 },
  { id: 'mtex', name: tl('dept.mtex'), ic: 'home/textiles', c0: 4500000, g: 1.1, s: 6860, w: 16.8 },
  { id: 'mware', name: tl('dept.mware'), ic: 'home/kitchenware', c0: 6100000, g: 1.156, s: 58700, w: 13.2 },
  { id: 'wh', name: tl('dept.wh'), ic: 'home/warehouse', c0: 60000000, g: 1.171, s: 501000, w: 14.4 }
];

// a department has UPS upgrades, each one more thing in it, and they come in items of one kind each: sell raises what
// every shopper spends there, draw brings more shoppers and staff cuts the stockers' work. ITEMS gives each department's
// items as [name, stat], and for every upgrade in the order plan.js lists them the number of the item it belongs to.
// Items are bought a level at a time, each level adding that item's next piece. A star at each of STAR_AT levels
// multiplies the department's sales by STAR_MUL
var UPS = 30;
var STAR_AT = [10, 20, 30];
var STAR_GEMS = [6, 10, 13];
var STAR_MUL = 4;
var ITEMS = {
  produce: { it: [[tl('item.produce.0'), 'sell'], [tl('item.produce.1'), 'sell'], [tl('item.produce.2'), 'sell'], [tl('item.produce.3'), 'draw'], [tl('item.produce.4'), 'draw'], [tl('item.produce.5'), 'staff']],
    of: '020030120532110221132023544443' },
  bakery: { it: [[tl('item.bakery.0'), 'sell'], [tl('item.bakery.1'), 'sell'], [tl('item.bakery.2'), 'sell'], [tl('item.bakery.3'), 'draw'], [tl('item.bakery.4'), 'staff']],
    of: '110031100422221100033113433232' },
  dairy: { it: [[tl('item.dairy.0'), 'sell'], [tl('item.dairy.1'), 'sell'], [tl('item.dairy.2'), 'draw'], [tl('item.dairy.3'), 'draw'], [tl('item.dairy.4'), 'staff']],
    of: '000020001411111123323133432322' },
  meat: { it: [[tl('item.meat.0'), 'sell'], [tl('item.meat.1'), 'sell'], [tl('item.meat.2'), 'sell'], [tl('item.meat.3'), 'draw'], [tl('item.meat.4'), 'draw'], [tl('item.meat.5'), 'staff']],
    of: '000031111512220000334424543441' },
  frozen: { it: [[tl('item.frozen.0'), 'sell'], [tl('item.frozen.1'), 'sell'], [tl('item.frozen.2'), 'draw'], [tl('item.frozen.3'), 'draw'], [tl('item.frozen.4'), 'staff']],
    of: '000020011411121333023301413131' },
  pantry: { it: [[tl('item.pantry.0'), 'sell'], [tl('item.pantry.1'), 'sell'], [tl('item.pantry.2'), 'sell'], [tl('item.pantry.3'), 'sell'], [tl('item.pantry.4'), 'draw'], [tl('item.pantry.5'), 'staff']],
    of: '020040002533112111142243543330' },
  snacks: { it: [[tl('item.snacks.0'), 'sell'], [tl('item.snacks.1'), 'sell'], [tl('item.snacks.2'), 'sell'], [tl('item.snacks.3'), 'sell'], [tl('item.snacks.4'), 'draw'], [tl('item.snacks.5'), 'staff']],
    of: '020041112533002111042243534431' },
  toys: { it: [[tl('item.toys.0'), 'sell'], [tl('item.toys.1'), 'sell'], [tl('item.toys.2'), 'sell'], [tl('item.toys.3'), 'draw'], [tl('item.toys.4'), 'staff']],
    of: '000131212412010013033222422331' },
  tech: { it: [[tl('item.tech.0'), 'sell'], [tl('item.tech.1'), 'sell'], [tl('item.tech.2'), 'sell'], [tl('item.tech.3'), 'sell'], [tl('item.tech.4'), 'draw'], [tl('item.tech.5'), 'staff']],
    of: '010042030530100434243234522433' },
  kitchen: { it: [[tl('item.kitchen.0'), 'sell'], [tl('item.kitchen.1'), 'sell'], [tl('item.kitchen.2'), 'sell'], [tl('item.kitchen.3'), 'sell'], [tl('item.kitchen.4'), 'draw'], [tl('item.kitchen.5'), 'staff']],
    of: '000341132522000114242401510241' },
  clothes: { it: [[tl('item.clothes.0'), 'sell'], [tl('item.clothes.1'), 'sell'], [tl('item.clothes.2'), 'sell'], [tl('item.clothes.3'), 'draw'], [tl('item.clothes.4'), 'draw'], [tl('item.clothes.5'), 'staff']],
    of: '012030102511002122232442544443' },
  home: { it: [[tl('item.home.0'), 'sell'], [tl('item.home.1'), 'sell'], [tl('item.home.2'), 'sell'], [tl('item.home.3'), 'draw'], [tl('item.home.4'), 'staff']],
    of: '000130213422120012033213433211' },
  office: { it: [[tl('item.office.0'), 'sell'], [tl('item.office.1'), 'sell'], [tl('item.office.2'), 'sell'], [tl('item.office.3'), 'draw'], [tl('item.office.4'), 'staff']],
    of: '000131112422030031133233432102' },
  pets: { it: [[tl('item.pets.0'), 'sell'], [tl('item.pets.1'), 'sell'], [tl('item.pets.2'), 'sell'], [tl('item.pets.3'), 'sell'], [tl('item.pets.4'), 'draw'], [tl('item.pets.5'), 'staff']],
    of: '020040002523113111142233544423' },
  sports: { it: [[tl('item.sports.0'), 'sell'], [tl('item.sports.1'), 'sell'], [tl('item.sports.2'), 'sell'], [tl('item.sports.3'), 'draw'], [tl('item.sports.4'), 'draw'], [tl('item.sports.5'), 'staff']],
    of: '202031011524243441434021534122' },
  tools: { it: [[tl('item.tools.0'), 'sell'], [tl('item.tools.1'), 'sell'], [tl('item.tools.2'), 'sell'], [tl('item.tools.3'), 'sell'], [tl('item.tools.4'), 'draw'], [tl('item.tools.5'), 'staff']],
    of: '002043122533320014243420513431' },
  auto: { it: [[tl('item.auto.0'), 'sell'], [tl('item.auto.1'), 'sell'], [tl('item.auto.2'), 'sell'], [tl('item.auto.3'), 'draw'], [tl('item.auto.4'), 'draw'], [tl('item.auto.5'), 'staff']],
    of: '120230112502442440033444511423' },
  seasonal: { it: [[tl('item.seasonal.0'), 'sell'], [tl('item.seasonal.1'), 'sell'], [tl('item.seasonal.2'), 'sell'], [tl('item.seasonal.3'), 'draw'], [tl('item.seasonal.4'), 'draw'], [tl('item.seasonal.5'), 'staff']],
    of: '001130202502000244234412542413' },
  grill: { it: [[tl('item.grill.0'), 'sell'], [tl('item.grill.1'), 'sell'], [tl('item.grill.2'), 'sell'], [tl('item.grill.3'), 'draw'], [tl('item.grill.4'), 'draw'], [tl('item.grill.5'), 'staff']],
    of: '020030120532110221132023544443' },
  fry: { it: [[tl('item.fry.0'), 'sell'], [tl('item.fry.1'), 'sell'], [tl('item.fry.2'), 'sell'], [tl('item.fry.3'), 'draw'], [tl('item.fry.4'), 'draw'], [tl('item.fry.5'), 'staff']],
    of: '020030120532110221132023544443' },
  soda: { it: [[tl('item.soda.0'), 'sell'], [tl('item.soda.1'), 'sell'], [tl('item.soda.2'), 'sell'], [tl('item.soda.3'), 'draw'], [tl('item.soda.4'), 'draw'], [tl('item.soda.5'), 'staff']],
    of: '020030120532110221132023544443' },
  pizza: { it: [[tl('item.pizza.0'), 'sell'], [tl('item.pizza.1'), 'sell'], [tl('item.pizza.2'), 'sell'], [tl('item.pizza.3'), 'draw'], [tl('item.pizza.4'), 'draw'], [tl('item.pizza.5'), 'staff']],
    of: '020030120532110221132023544443' },
  coffee: { it: [[tl('item.coffee.0'), 'sell'], [tl('item.coffee.1'), 'sell'], [tl('item.coffee.2'), 'sell'], [tl('item.coffee.3'), 'draw'], [tl('item.coffee.4'), 'draw'], [tl('item.coffee.5'), 'staff']],
    of: '020030120532110221132023544443' },
  salad: { it: [[tl('item.salad.0'), 'sell'], [tl('item.salad.1'), 'sell'], [tl('item.salad.2'), 'sell'], [tl('item.salad.3'), 'draw'], [tl('item.salad.4'), 'draw'], [tl('item.salad.5'), 'staff']],
    of: '020030120532110221132023544443' },
  takeout: { it: [[tl('item.takeout.0'), 'sell'], [tl('item.takeout.1'), 'sell'], [tl('item.takeout.2'), 'sell'], [tl('item.takeout.3'), 'draw'], [tl('item.takeout.4'), 'draw'], [tl('item.takeout.5'), 'staff']],
    of: '020030120532110221132023544443' },
  dining: { it: [[tl('item.dining.0'), 'seat'], [tl('item.dining.1'), 'seat'], [tl('item.dining.2'), 'seat'], [tl('item.dining.3'), 'draw'], [tl('item.dining.4'), 'draw'], [tl('item.dining.5'), 'staff']],
    of: '020030120532110221132023544443' },
  hand: { it: [[tl('item.hand.0'), 'sell'], [tl('item.hand.1'), 'sell'], [tl('item.hand.2'), 'sell'], [tl('item.hand.3'), 'draw'], [tl('item.hand.4'), 'draw'], [tl('item.hand.5'), 'staff']],
    of: '020030120532110221132023544443' },
  paint: { it: [[tl('item.paint.0'), 'sell'], [tl('item.paint.1'), 'sell'], [tl('item.paint.2'), 'sell'], [tl('item.paint.3'), 'draw'], [tl('item.paint.4'), 'draw'], [tl('item.paint.5'), 'staff']],
    of: '020030120532110221132023544443' },
  lawn: { it: [[tl('item.lawn.0'), 'sell'], [tl('item.lawn.1'), 'sell'], [tl('item.lawn.2'), 'sell'], [tl('item.lawn.3'), 'draw'], [tl('item.lawn.4'), 'draw'], [tl('item.lawn.5'), 'staff']],
    of: '020030120532110221132023544443' },
  power: { it: [[tl('item.power.0'), 'sell'], [tl('item.power.1'), 'sell'], [tl('item.power.2'), 'sell'], [tl('item.power.3'), 'draw'], [tl('item.power.4'), 'draw'], [tl('item.power.5'), 'staff']],
    of: '020030120532110221132023544443' },
  storage: { it: [[tl('item.storage.0'), 'sell'], [tl('item.storage.1'), 'sell'], [tl('item.storage.2'), 'sell'], [tl('item.storage.3'), 'draw'], [tl('item.storage.4'), 'draw'], [tl('item.storage.5'), 'staff']],
    of: '020030120532110221132023544443' },
  plumb: { it: [[tl('item.plumb.0'), 'sell'], [tl('item.plumb.1'), 'sell'], [tl('item.plumb.2'), 'sell'], [tl('item.plumb.3'), 'draw'], [tl('item.plumb.4'), 'draw'], [tl('item.plumb.5'), 'staff']],
    of: '020030120532110221132023544443' },
  elec: { it: [[tl('item.elec.0'), 'sell'], [tl('item.elec.1'), 'sell'], [tl('item.elec.2'), 'sell'], [tl('item.elec.3'), 'draw'], [tl('item.elec.4'), 'draw'], [tl('item.elec.5'), 'staff']],
    of: '020030120532110221132023544443' },
  kbath: { it: [[tl('item.kbath.0'), 'sell'], [tl('item.kbath.1'), 'sell'], [tl('item.kbath.2'), 'sell'], [tl('item.kbath.3'), 'draw'], [tl('item.kbath.4'), 'draw'], [tl('item.kbath.5'), 'staff']],
    of: '020030120532110221132023544443' },
  oil: { it: [[tl('item.oil.0'), 'sell'], [tl('item.oil.1'), 'sell'], [tl('item.oil.2'), 'sell'], [tl('item.oil.3'), 'draw'], [tl('item.oil.4'), 'draw'], [tl('item.oil.5'), 'staff']],
    of: '020030120532110221132023544443' },
  batt: { it: [[tl('item.batt.0'), 'sell'], [tl('item.batt.1'), 'sell'], [tl('item.batt.2'), 'sell'], [tl('item.batt.3'), 'draw'], [tl('item.batt.4'), 'draw'], [tl('item.batt.5'), 'staff']],
    of: '020030120532110221132023544443' },
  care: { it: [[tl('item.care.0'), 'sell'], [tl('item.care.1'), 'sell'], [tl('item.care.2'), 'sell'], [tl('item.care.3'), 'draw'], [tl('item.care.4'), 'draw'], [tl('item.care.5'), 'staff']],
    of: '020030120532110221132023544443' },
  tires: { it: [[tl('item.tires.0'), 'sell'], [tl('item.tires.1'), 'sell'], [tl('item.tires.2'), 'sell'], [tl('item.tires.3'), 'draw'], [tl('item.tires.4'), 'draw'], [tl('item.tires.5'), 'staff']],
    of: '020030120532110221132023544443' },
  parts: { it: [[tl('item.parts.0'), 'sell'], [tl('item.parts.1'), 'sell'], [tl('item.parts.2'), 'sell'], [tl('item.parts.3'), 'draw'], [tl('item.parts.4'), 'draw'], [tl('item.parts.5'), 'staff']],
    of: '020030120532110221132023544443' },
  acc: { it: [[tl('item.acc.0'), 'sell'], [tl('item.acc.1'), 'sell'], [tl('item.acc.2'), 'sell'], [tl('item.acc.3'), 'draw'], [tl('item.acc.4'), 'draw'], [tl('item.acc.5'), 'staff']],
    of: '020030120532110221132023544443' },
  gear: { it: [[tl('item.gear.0'), 'sell'], [tl('item.gear.1'), 'sell'], [tl('item.gear.2'), 'sell'], [tl('item.gear.3'), 'draw'], [tl('item.gear.4'), 'draw'], [tl('item.gear.5'), 'staff']],
    of: '020030120532110221132023544443' },
  bays: { it: [[tl('item.bays.0'), 'sell'], [tl('item.bays.1'), 'sell'], [tl('item.bays.2'), 'sell'], [tl('item.bays.3'), 'draw'], [tl('item.bays.4'), 'draw'], [tl('item.bays.5'), 'staff']],
    of: '020030120532110221132023544443' },
  petfood: { it: [[tl('item.petfood.0'), 'sell'], [tl('item.petfood.1'), 'sell'], [tl('item.petfood.2'), 'sell'], [tl('item.petfood.3'), 'draw'], [tl('item.petfood.4'), 'draw'], [tl('item.petfood.5'), 'staff']],
    of: '020030120532110221132023544443' },
  ptoys: { it: [[tl('item.ptoys.0'), 'sell'], [tl('item.ptoys.1'), 'sell'], [tl('item.ptoys.2'), 'sell'], [tl('item.ptoys.3'), 'draw'], [tl('item.ptoys.4'), 'draw'], [tl('item.ptoys.5'), 'staff']],
    of: '020030120532110221132023544443' },
  fish: { it: [[tl('item.fish.0'), 'sell'], [tl('item.fish.1'), 'sell'], [tl('item.fish.2'), 'sell'], [tl('item.fish.3'), 'draw'], [tl('item.fish.4'), 'draw'], [tl('item.fish.5'), 'staff']],
    of: '020030120532110221132023544443' },
  small: { it: [[tl('item.small.0'), 'sell'], [tl('item.small.1'), 'sell'], [tl('item.small.2'), 'sell'], [tl('item.small.3'), 'draw'], [tl('item.small.4'), 'draw'], [tl('item.small.5'), 'staff']],
    of: '020030120532110221132023544443' },
  cats: { it: [[tl('item.cats.0'), 'sell'], [tl('item.cats.1'), 'sell'], [tl('item.cats.2'), 'sell'], [tl('item.cats.3'), 'draw'], [tl('item.cats.4'), 'draw'], [tl('item.cats.5'), 'staff']],
    of: '020030120532110221132023544443' },
  dogs: { it: [[tl('item.dogs.0'), 'sell'], [tl('item.dogs.1'), 'sell'], [tl('item.dogs.2'), 'sell'], [tl('item.dogs.3'), 'draw'], [tl('item.dogs.4'), 'draw'], [tl('item.dogs.5'), 'staff']],
    of: '020030120532110221132023544443' },
  beds: { it: [[tl('item.beds.0'), 'sell'], [tl('item.beds.1'), 'sell'], [tl('item.beds.2'), 'sell'], [tl('item.beds.3'), 'draw'], [tl('item.beds.4'), 'draw'], [tl('item.beds.5'), 'staff']],
    of: '020030120532110221132023544443' },
  groom: { it: [[tl('item.groom.0'), 'sell'], [tl('item.groom.1'), 'sell'], [tl('item.groom.2'), 'sell'], [tl('item.groom.3'), 'draw'], [tl('item.groom.4'), 'draw'], [tl('item.groom.5'), 'staff']],
    of: '020030120532110221132023544443' },
  plush: { it: [[tl('item.plush.0'), 'sell'], [tl('item.plush.1'), 'sell'], [tl('item.plush.2'), 'sell'], [tl('item.plush.3'), 'draw'], [tl('item.plush.4'), 'draw'], [tl('item.plush.5'), 'staff']],
    of: '020030120532110221132023544443' },
  bricks: { it: [[tl('item.bricks.0'), 'sell'], [tl('item.bricks.1'), 'sell'], [tl('item.bricks.2'), 'sell'], [tl('item.bricks.3'), 'draw'], [tl('item.bricks.4'), 'draw'], [tl('item.bricks.5'), 'staff']],
    of: '020030120532110221132023544443' },
  figures: { it: [[tl('item.figures.0'), 'sell'], [tl('item.figures.1'), 'sell'], [tl('item.figures.2'), 'sell'], [tl('item.figures.3'), 'draw'], [tl('item.figures.4'), 'draw'], [tl('item.figures.5'), 'staff']],
    of: '020030120532110221132023544443' },
  games: { it: [[tl('item.games.0'), 'sell'], [tl('item.games.1'), 'sell'], [tl('item.games.2'), 'sell'], [tl('item.games.3'), 'draw'], [tl('item.games.4'), 'draw'], [tl('item.games.5'), 'staff']],
    of: '020030120532110221132023544443' },
  cars: { it: [[tl('item.cars.0'), 'sell'], [tl('item.cars.1'), 'sell'], [tl('item.cars.2'), 'sell'], [tl('item.cars.3'), 'draw'], [tl('item.cars.4'), 'draw'], [tl('item.cars.5'), 'staff']],
    of: '020030120532110221132023544443' },
  trains: { it: [[tl('item.trains.0'), 'sell'], [tl('item.trains.1'), 'sell'], [tl('item.trains.2'), 'sell'], [tl('item.trains.3'), 'draw'], [tl('item.trains.4'), 'draw'], [tl('item.trains.5'), 'staff']],
    of: '020030120532110221132023544443' },
  marble: { it: [[tl('item.marble.0'), 'sell'], [tl('item.marble.1'), 'sell'], [tl('item.marble.2'), 'sell'], [tl('item.marble.3'), 'draw'], [tl('item.marble.4'), 'draw'], [tl('item.marble.5'), 'staff']],
    of: '020030120532110221132023544443' },
  party: { it: [[tl('item.party.0'), 'sell'], [tl('item.party.1'), 'sell'], [tl('item.party.2'), 'sell'], [tl('item.party.3'), 'draw'], [tl('item.party.4'), 'draw'], [tl('item.party.5'), 'staff']],
    of: '020030120532110221132023544443' },
  camp: { it: [[tl('item.camp.0'), 'sell'], [tl('item.camp.1'), 'sell'], [tl('item.camp.2'), 'sell'], [tl('item.camp.3'), 'draw'], [tl('item.camp.4'), 'draw'], [tl('item.camp.5'), 'staff']],
    of: '020030120532110221132023544443' },
  angler: { it: [[tl('item.angler.0'), 'sell'], [tl('item.angler.1'), 'sell'], [tl('item.angler.2'), 'sell'], [tl('item.angler.3'), 'draw'], [tl('item.angler.4'), 'draw'], [tl('item.angler.5'), 'staff']],
    of: '020030120532110221132023544443' },
  golf: { it: [[tl('item.golf.0'), 'sell'], [tl('item.golf.1'), 'sell'], [tl('item.golf.2'), 'sell'], [tl('item.golf.3'), 'draw'], [tl('item.golf.4'), 'draw'], [tl('item.golf.5'), 'staff']],
    of: '020030120532110221132023544443' },
  skate: { it: [[tl('item.skate.0'), 'sell'], [tl('item.skate.1'), 'sell'], [tl('item.skate.2'), 'sell'], [tl('item.skate.3'), 'draw'], [tl('item.skate.4'), 'draw'], [tl('item.skate.5'), 'staff']],
    of: '020030120532110221132023544443' },
  trail: { it: [[tl('item.trail.0'), 'sell'], [tl('item.trail.1'), 'sell'], [tl('item.trail.2'), 'sell'], [tl('item.trail.3'), 'draw'], [tl('item.trail.4'), 'draw'], [tl('item.trail.5'), 'staff']],
    of: '020030120532110221132023544443' },
  paddle: { it: [[tl('item.paddle.0'), 'sell'], [tl('item.paddle.1'), 'sell'], [tl('item.paddle.2'), 'sell'], [tl('item.paddle.3'), 'draw'], [tl('item.paddle.4'), 'draw'], [tl('item.paddle.5'), 'staff']],
    of: '020030120532110221132023544443' },
  cooler: { it: [[tl('item.cooler.0'), 'sell'], [tl('item.cooler.1'), 'sell'], [tl('item.cooler.2'), 'sell'], [tl('item.cooler.3'), 'draw'], [tl('item.cooler.4'), 'draw'], [tl('item.cooler.5'), 'staff']],
    of: '020030120532110221132023544443' },
  winter: { it: [[tl('item.winter.0'), 'sell'], [tl('item.winter.1'), 'sell'], [tl('item.winter.2'), 'sell'], [tl('item.winter.3'), 'draw'], [tl('item.winter.4'), 'draw'], [tl('item.winter.5'), 'staff']],
    of: '020030120532110221132023544443' },
  orn: { it: [[tl('item.orn.0'), 'sell'], [tl('item.orn.1'), 'sell'], [tl('item.orn.2'), 'sell'], [tl('item.orn.3'), 'draw'], [tl('item.orn.4'), 'draw'], [tl('item.orn.5'), 'staff']],
    of: '020030120532110221132023544443' },
  lamp: { it: [[tl('item.lamp.0'), 'sell'], [tl('item.lamp.1'), 'sell'], [tl('item.lamp.2'), 'sell'], [tl('item.lamp.3'), 'draw'], [tl('item.lamp.4'), 'draw'], [tl('item.lamp.5'), 'staff']],
    of: '020030120532110221132023544443' },
  candle: { it: [[tl('item.candle.0'), 'sell'], [tl('item.candle.1'), 'sell'], [tl('item.candle.2'), 'sell'], [tl('item.candle.3'), 'draw'], [tl('item.candle.4'), 'draw'], [tl('item.candle.5'), 'staff']],
    of: '020030120532110221132023544443' },
  candy: { it: [[tl('item.candy.0'), 'sell'], [tl('item.candy.1'), 'sell'], [tl('item.candy.2'), 'sell'], [tl('item.candy.3'), 'draw'], [tl('item.candy.4'), 'draw'], [tl('item.candy.5'), 'staff']],
    of: '020030120532110221132023544443' },
  tree: { it: [[tl('item.tree.0'), 'sell'], [tl('item.tree.1'), 'sell'], [tl('item.tree.2'), 'sell'], [tl('item.tree.3'), 'draw'], [tl('item.tree.4'), 'draw'], [tl('item.tree.5'), 'staff']],
    of: '020030120532110221132023544443' },
  gift: { it: [[tl('item.gift.0'), 'sell'], [tl('item.gift.1'), 'sell'], [tl('item.gift.2'), 'sell'], [tl('item.gift.3'), 'draw'], [tl('item.gift.4'), 'draw'], [tl('item.gift.5'), 'staff']],
    of: '020030120532110221132023544443' },
  xtoy: { it: [[tl('item.xtoy.0'), 'sell'], [tl('item.xtoy.1'), 'sell'], [tl('item.xtoy.2'), 'sell'], [tl('item.xtoy.3'), 'draw'], [tl('item.xtoy.4'), 'draw'], [tl('item.xtoy.5'), 'staff']],
    of: '020030120532110221132023544443' },
  xwear: { it: [[tl('item.xwear.0'), 'sell'], [tl('item.xwear.1'), 'sell'], [tl('item.xwear.2'), 'sell'], [tl('item.xwear.3'), 'draw'], [tl('item.xwear.4'), 'draw'], [tl('item.xwear.5'), 'staff']],
    of: '020030120532110221132023544443' },
  sofa: { it: [[tl('item.sofa.0'), 'sell'], [tl('item.sofa.1'), 'sell'], [tl('item.sofa.2'), 'sell'], [tl('item.sofa.3'), 'draw'], [tl('item.sofa.4'), 'draw'], [tl('item.sofa.5'), 'staff']],
    of: '020030120532110221132023544443' },
  bed: { it: [[tl('item.bed.0'), 'sell'], [tl('item.bed.1'), 'sell'], [tl('item.bed.2'), 'sell'], [tl('item.bed.3'), 'draw'], [tl('item.bed.4'), 'draw'], [tl('item.bed.5'), 'staff']],
    of: '020030120532110221132023544443' },
  dine: { it: [[tl('item.dine.0'), 'sell'], [tl('item.dine.1'), 'sell'], [tl('item.dine.2'), 'sell'], [tl('item.dine.3'), 'draw'], [tl('item.dine.4'), 'draw'], [tl('item.dine.5'), 'staff']],
    of: '020030120532110221132023544443' },
  desk: { it: [[tl('item.desk.0'), 'sell'], [tl('item.desk.1'), 'sell'], [tl('item.desk.2'), 'sell'], [tl('item.desk.3'), 'draw'], [tl('item.desk.4'), 'draw'], [tl('item.desk.5'), 'staff']],
    of: '020030120532110221132023544443' },
  nurs: { it: [[tl('item.nurs.0'), 'sell'], [tl('item.nurs.1'), 'sell'], [tl('item.nurs.2'), 'sell'], [tl('item.nurs.3'), 'draw'], [tl('item.nurs.4'), 'draw'], [tl('item.nurs.5'), 'staff']],
    of: '020030120532110221132023544443' },
  mtex: { it: [[tl('item.mtex.0'), 'sell'], [tl('item.mtex.1'), 'sell'], [tl('item.mtex.2'), 'sell'], [tl('item.mtex.3'), 'draw'], [tl('item.mtex.4'), 'draw'], [tl('item.mtex.5'), 'staff']],
    of: '020030120532110221132023544443' },
  mware: { it: [[tl('item.mware.0'), 'sell'], [tl('item.mware.1'), 'sell'], [tl('item.mware.2'), 'sell'], [tl('item.mware.3'), 'draw'], [tl('item.mware.4'), 'draw'], [tl('item.mware.5'), 'staff']],
    of: '020030120532110221132023544443' },
  wh: { it: [[tl('item.wh.0'), 'sell'], [tl('item.wh.1'), 'sell'], [tl('item.wh.2'), 'sell'], [tl('item.wh.3'), 'draw'], [tl('item.wh.4'), 'draw'], [tl('item.wh.5'), 'staff']],
    of: '020030120532110221132023544443' }
};

// Prices past a billion grow slowly: the last pieces of a place cost hours of the chain's income in the ninth store, not years
// places round the departments. Parking, the bus stop (still 'taxi' in saves) and the garden bring shoppers, the stockroom keeps the
// shelves full and the checkouts take the money. `after` must be open first, `open` places stand from the start, and
// `next` names what each level adds. A place has items like a department: `it` names them and `of` gives the item
// each level of `next` belongs to, so a level is always a piece of one item
var PLACES = [
  { id: 'lot', name: tl('place.lot'), ic: 'car/sedan', after: 'bakery', cost: [500, 5e4, 5e6, 5e8],
    next: [tl('place.lot.next.0'), tl('place.lot.next.1'), tl('place.lot.next.2'), tl('place.lot.next.3')],
    it: [tl('place.lot.it.0')], of: '0000' },
  { id: 'hall', name: tl('place.hall'), ic: 'shop/cash-register', after: 'produce', open: true,
    cost: [300, 3e4, 3e6, 3e8, 1.4e9, 2.2e9, 3.5e9, 5.6e9, 8.9e9, 1.4e10],
    next: [tl('place.hall.next.0'), tl('place.hall.next.1'), tl('place.hall.next.2'), tl('place.hall.next.3'), tl('place.hall.next.4'),
      tl('place.hall.next.5'), tl('place.hall.next.6'), tl('place.hall.next.7'), tl('place.hall.next.8'), tl('place.hall.next.9')],
    it: [tl('place.hall.it.0'), tl('place.hall.it.1'), tl('place.hall.it.2')], of: '0212012212', got: [1, 0, 0] },
  { id: 'dock', name: tl('place.dock'), ic: 'shop/hand-truck', after: 'produce', open: true,
    cost: [150, 1800, 22000, 2.6e5, 3.1e6, 3.7e7, 4.5e8, 1.2e9, 1.5e9, 1.9e9],
    next: [tl('place.dock.next.0'), tl('place.dock.next.1'), tl('place.dock.next.2'), tl('place.dock.next.3'), tl('place.dock.next.4'),
      tl('place.dock.next.5'), tl('place.dock.next.6'), tl('place.dock.next.7'), tl('place.dock.next.8'), tl('place.dock.next.9')],
    it: [tl('place.dock.it.0'), tl('place.dock.it.1')], of: '0010010010', got: [1, 2] },
  { id: 'taxi', name: tl('place.bus'), ic: 'car/bus', after: 'frozen', cost: [2e6, 2e8, 1.3e9, 2.1e9],
    next: [tl('place.bus.next.0'), tl('place.bus.next.1'), tl('place.bus.next.2'), tl('place.bus.next.3')],
    it: [tl('place.bus.it.0')], of: '0000' },
  { id: 'garden', name: tl('place.garden'), ic: 'shop/display-flowers', after: 'kitchen', cost: [1.3e9, 2.1e9, 3.4e9, 5.4e9],
    next: [tl('place.garden.next.0'), tl('place.garden.next.1'), tl('place.garden.next.2'), tl('place.garden.next.3')],
    it: [tl('place.garden.it.0')], of: '0000' },
  { id: 'patio', name: tl('dplace.patio'), ic: 'surv/tent-canvas', after: 'coffee', cost: [1e7, 7e7, 4.9e8, 1.1e9, 1.4e9, 1.7e9],
    next: [0, 1, 2, 3, 4, 5].map(function (n) { return tl('dplace.patio.next.' + n); }), it: [0, 1, 2].map(function (n) { return tl('dplace.patio.it.' + n); }), of: '012120' },
  { id: 'serv', name: tl('place.serv'), ic: 'shop/service-desk', after: 'pantry', cost: [2e6, 1.2e7, 7.7e7, 4.8e8, 1.1e9, 1.3e9, 1.6e9, 1.9e9, 2.3e9],
    next: [tl('place.serv.next.0'), tl('place.serv.next.1'), tl('place.serv.next.2'), tl('place.serv.next.3'), tl('place.serv.next.4'), tl('place.serv.next.5'), tl('place.serv.next.6'),
      tl('place.serv.next.7'), tl('place.serv.next.8')],
    it: [tl('place.serv.it.0'), tl('place.serv.it.1'), tl('place.serv.it.2'), tl('place.serv.it.3')], of: '012201332' },
  { id: 'rest', name: tl('place.rest'), ic: 'shop/toilet', after: 'snacks', cost: [2e7, 1.4e8, 9.8e8, 1.2e9, 1.5e9, 1.8e9, 2.2e9, 2.6e9],
    next: [tl('place.rest.next.0'), tl('place.rest.next.1'), tl('place.rest.next.2'), tl('place.rest.next.3'), tl('place.rest.next.4'), tl('place.rest.next.5'), tl('place.rest.next.6'),
      tl('place.rest.next.7')],
    it: [tl('place.rest.it.0'), tl('place.rest.it.1'), tl('place.rest.it.2')], of: '00100122' },
  { id: 'lounge', name: tl('place.lounge'), ic: 'shop/coffee-maker', after: 'toys', cost: [5e8, 1.1e9, 1.3e9, 1.6e9, 1.8e9, 2.2e9, 2.6e9, 3.1e9, 3.7e9, 4.3e9],
    next: [tl('place.lounge.next.0'), tl('place.lounge.next.1'), tl('place.lounge.next.2'), tl('place.lounge.next.3'), tl('place.lounge.next.4'), tl('place.lounge.next.5'),
      tl('place.lounge.next.6'), tl('place.lounge.next.7'), tl('place.lounge.next.8'), tl('place.lounge.next.9')],
    it: [tl('place.lounge.it.0'), tl('place.lounge.it.1'), tl('place.lounge.it.2'), tl('place.lounge.it.3')], of: '0001131232' },
  { id: 'head', name: tl('place.head'), ic: 'shop/office-desk', after: 'tech', cost: [1e9, 1.2e9, 1.4e9, 1.7e9, 2e9, 2.5e9, 2.9e9, 3.5e9, 4.2e9, 5e9],
    next: [tl('place.head.next.0'), tl('place.head.next.1'), tl('place.head.next.2'), tl('place.head.next.3'), tl('place.head.next.4'), tl('place.head.next.5'), tl('place.head.next.6'),
      tl('place.head.next.7'), tl('place.head.next.8'), tl('place.head.next.9')],
    it: [tl('place.head.it.0'), tl('place.head.it.1'), tl('place.head.it.2')], of: '0001122010' }
];
var PL = {};
PLACES.forEach(function (p) { PL[p.id] = p; });

// What each piece of a place does, so a level is worth what the piece is. A place has a total in each channel once every
// piece is in, and `at` gives each piece's share of it, in the order of the place's `next`:
//   s sales, a share more on every basket     d shoppers, a share more of every kind     h income, a share more
//   tl, ts the lane's and the self checkout's time at the till, as what is left of it     p the staff's time, as what is left of it
//   hr hours away that still pay     k loads more the stockroom holds
// The totals are what the places gave by the level before, so a whole place is worth about what it was. The wording of the
// pieces is in lang, and a store type that words a place its own way can give it a table of its own (fx on the type)
var FX = {
  hall: { tot: { s: 1, tl: 0.349, ts: 0.484 },
    // checkout 2, carts, self checkouts, recycling, checkout 3, self checkouts, courtesy desk, vending and news rack, self checkouts, bench
    at: [{ tl: 1 }, { s: 3 }, { ts: 1 }, { s: 0.5 }, { tl: 1 }, { ts: 1 }, { tl: 1, s: 0.5 }, { s: 5 }, { ts: 1 }, { s: 1 }] },
  serv: { tot: { d: 0.36 },
    // desk, clerk, rope and posts, benches, second desk, second clerk, lockers and returns, sign and information stand, waiting table
    at: [{ d: 2 }, { d: 3 }, { d: 0.5 }, { d: 0.5 }, { d: 2 }, { d: 3 }, { d: 2 }, { d: 1 }, { d: 0.5 }] },
  rest: { tot: { s: 0.24 },
    // stalls, a fourth stall, sinks, family room, urinals, sinks and soap, supplies and plants, the cleaning cart
    at: [{ s: 2 }, { s: 1 }, { s: 1.5 }, { s: 3 }, { s: 1 }, { s: 1.5 }, { s: 0.5 }, { s: 1 }] },
  lounge: { tot: { p: 0.665 },
    // fridge and counters, kettle and cabinets, coffee, a table, pizza boxes, one on break, a second table, lockers, a second on break, sofa and board
    at: [{ p: 2 }, { p: 1 }, { p: 3 }, { p: 3 }, { p: 0.5 }, { p: 0.5 }, { p: 2 }, { p: 2 }, { p: 0.5 }, { p: 2 }] },
  head: { tot: { h: 0.2, hr: 10 },
    // desk, computer, the manager, files, safe and archive, meeting table, whiteboard, six desks and a clerk, archive shelving, rug and plants
    at: [{ h: 1, hr: 1 }, { h: 2, hr: 1 }, { h: 3, hr: 2 }, { h: 1, hr: 1 }, { h: 1, hr: 2 }, { h: 1 }, { h: 0.5 }, { h: 3, hr: 2 }, { h: 1, hr: 1 }, { h: 0.5 }] }
};

// Store types. A store is built from a type's departments, in the order they open, and its places; mul scales the
// income of the whole store and cost its prices. The curve for the types to come, from the pacing check (scripts/pace.mjs):
// each type from the diner on has 3 times the income of the one before and 9 times its prices (the last, 2.7 times the holiday's), so the stages grow store by store and a free player who plays three hours a day finishes the ninth in about a month. The supercenter is the first type and keeps the first ten departments
// of the old 18, so every place still has the department it comes after. A type words its places itself (pl, see
// typeTexts in sim.js): the levels and prices of a place are the same in every type. The last entry is a stand-in that
// builds like the supercenter, for the checks that need two stores with the same departments
var TYPES = [
  { id: 'super', st: 1.8, depts: BIZ.slice(0, 10).map(function (b) { return b.id; }), places: PLACES.map(function (p) { return p.id; }).filter(function (id) { return id !== 'patio'; }), mul: 1, cost: 5.77 },
  {
    id: 'diner', mul: 10, cost: 82, sn: 6.5, st: 3.75, staff: 'waiter', voc: 'diner', seated: true, sign: ['sign.diner', 'sign.diner_big'],
    depts: ['grill', 'fry', 'soda', 'pizza', 'coffee', 'salad', 'takeout', 'dining'],
    // a guest orders a main, a side and a drink, and one in two something to go
    trip: [{ of: ['grill', 'pizza'], p: 1 }, { of: ['fry', 'salad'], p: 1 }, { of: ['soda', 'coffee'], p: 1 }, { of: ['takeout'], p: 0.5 }],
    places: ['lot', 'hall', 'dock', 'garden', 'patio', 'rest', 'lounge'],
    fx: {
      // waiter 2, tray stands, stools, tray return, waiter 3, stools, pickup station, drink coolers and menu board, stools, bench
      hall: { tot: { s: 1, tl: 0.349, ts: 0.484 }, at: [{ tl: 1 }, { tl: 1 }, { ts: 1 }, { tl: 1 }, { tl: 1 }, { ts: 1 }, { tl: 1, s: 0.5 }, { s: 6 }, { ts: 1 }, { s: 1 }] },
      // the walk-in cooler holds stock instead of raising what a guest spends
      rest: { tot: { k: 30, p: 0.8 }, at: [{ k: 2, p: 2 }, { k: 0.5, p: 0.5 }, { k: 2, p: 2 }, { k: 1.5, p: 1.5 }, { k: 1, p: 1 }, { k: 2, p: 2 }, { k: 1, p: 1 }, { k: 1, p: 1 }] },
      // locker, time clock, notice board, table, chairs, a cook on break, second table, fridge and coffee, a server on break, coffee bar
      lounge: { tot: { p: 0.665 }, at: [{ p: 2 }, { p: 1.5 }, { p: 1 }, { p: 3 }, { p: 2 }, { p: 0.5 }, { p: 2 }, { p: 3 }, { p: 0.5 }, { p: 2 }] }
    },
    pl: {
      lot: { name: tl('place.lot'), after: 'fry', next: [tl('dplace.lot.next.0'), tl('place.lot.next.1'), tl('place.lot.next.2'), tl('place.lot.next.3')], it: [tl('place.lot.it.0')] },
      hall: { name: tl('dplace.hall'), after: 'grill', next: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return tl('dplace.hall.next.' + n); }), it: [0, 1, 2].map(function (n) { return tl('dplace.hall.it.' + n); }) },
      dock: { name: tl('dplace.dock'), after: 'grill', next: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return tl('dplace.dock.next.' + n); }), it: [0, 1].map(function (n) { return tl('dplace.dock.it.' + n); }) },
      garden: { name: tl('dplace.garden'), after: 'salad', next: [0, 1, 2, 3].map(function (n) { return tl('dplace.garden.next.' + n); }), it: [tl('dplace.garden.it.0')] },
      rest: { name: tl('dplace.rest'), after: 'takeout', next: [0, 1, 2, 3, 4, 5, 6, 7].map(function (n) { return tl('dplace.rest.next.' + n); }), it: [0, 1, 2].map(function (n) { return tl('dplace.rest.it.' + n); }) },
      lounge: { name: tl('dplace.lounge'), after: 'dining', next: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return tl('dplace.lounge.next.' + n); }), it: [0, 1, 2, 3].map(function (n) { return tl('dplace.lounge.it.' + n); }) }
    }
  },
  {
    id: 'hardware', mul: 30, cost: 642, voc: 'hw', sign: ['sign.hardware', 'sign.hardware_big'],
    depts: ['hand', 'paint', 'plumb', 'elec', 'lawn', 'power', 'kbath', 'storage'],
    places: ['lot', 'hall', 'dock', 'garden', 'rest', 'lounge'],
    fx: {
      // counter 2, wheelbarrows, self checkouts, hand trucks, counter 3, self checkouts, key cutting, propane cage, self checkouts, bench
      hall: { tot: { s: 1, tl: 0.349, ts: 0.484 }, at: [{ tl: 1 }, { s: 2 }, { ts: 1 }, { s: 2 }, { tl: 1 }, { ts: 1 }, { tl: 1, s: 2 }, { s: 3 }, { ts: 1 }, { s: 0.5 }] },
      // the pros' corner brings contractors in instead of raising what a shopper spends
      rest: { tot: { d: 0.24 }, at: [{ d: 1 }, { d: 1 }, { d: 1 }, { d: 1 }, { d: 1 }, { d: 1 }, { d: 1 }, { d: 1 }] },
      // locker, time clock, job board, work table, stools, a worker on break, two round tables, fridge and radio, a clerk on break, coffee corner
      lounge: { tot: { p: 0.665 }, at: [{ p: 2 }, { p: 1.5 }, { p: 1.5 }, { p: 3 }, { p: 1.5 }, { p: 0.5 }, { p: 2.5 }, { p: 3 }, { p: 0.5 }, { p: 2 }] }
    },
    pl: {
      lot: { name: PL.lot.name, after: 'paint', next: PL.lot.next, it: PL.lot.it },
      hall: { name: tl('hplace.hall'), after: 'hand', next: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return tl('hplace.hall.next.' + n); }), it: [0, 1, 2].map(function (n) { return tl('hplace.hall.it.' + n); }) },
      dock: { name: PL.dock.name, after: 'hand', next: PL.dock.next, it: PL.dock.it },
      garden: { name: tl('hplace.garden'), after: 'kbath', next: [0, 1, 2, 3].map(function (n) { return tl('hplace.garden.next.' + n); }), it: [tl('hplace.garden.it.0')] },
      rest: { name: tl('hplace.rest'), after: 'lawn', next: [0, 1, 2, 3, 4, 5, 6, 7].map(function (n) { return tl('hplace.rest.next.' + n); }), it: [0, 1, 2].map(function (n) { return tl('hplace.rest.it.' + n); }) },
      lounge: { name: tl('hplace.lounge'), after: 'storage', next: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return tl('hplace.lounge.next.' + n); }), it: [0, 1, 2, 3].map(function (n) { return tl('hplace.lounge.it.' + n); }) }
    }
  },
  {
    id: 'auto', mul: 90, cost: 5992, voc: 'auto', sign: ['sign.a_auto', 'sign.a_auto_big'],
    depts: ['oil', 'batt', 'care', 'tires', 'parts', 'acc', 'gear', 'bays'],
    // a customer buys one thing from each of one to three kinds of department: fluids, batteries or tires and parts on the way
    // in, then care or accessories, then tools, and one in three leaves a car at the service bays
    trip: [{ of: ['oil', 'batt', 'tires', 'parts'], p: 1 }, { of: ['care', 'acc'], p: 0.6 }, { of: ['gear'], p: 0.35 }, { of: ['bays'], p: 0.3 }],
    places: ['lot', 'hall', 'dock', 'garden', 'rest', 'lounge'],
    fx: {
      // counter 2, tool carts, self checkouts, hand trucks, counter 3, self checkouts, battery test desk, recycling and coolers, self checkouts, bench
      hall: { tot: { s: 1, tl: 0.349, ts: 0.484 }, at: [{ tl: 1 }, { s: 2 }, { ts: 1 }, { s: 2 }, { tl: 1 }, { ts: 1 }, { tl: 1, s: 2 }, { s: 3 }, { ts: 1 }, { s: 0.5 }] },
      // the waiting room brings fleet customers in instead of raising what a customer spends
      rest: { tot: { d: 0.24 }, at: [{ d: 1 }, { d: 1 }, { d: 1 }, { d: 1 }, { d: 1 }, { d: 1 }, { d: 1 }, { d: 1 }] },
      lounge: { tot: { p: 0.665 }, at: [{ p: 2 }, { p: 1.5 }, { p: 1.5 }, { p: 3 }, { p: 1.5 }, { p: 0.5 }, { p: 2.5 }, { p: 3 }, { p: 0.5 }, { p: 2 }] }
    },
    pl: {
      lot: { name: PL.lot.name, after: 'batt', next: PL.lot.next, it: PL.lot.it },
      hall: { name: tl('aplace.hall'), after: 'oil', next: [tl('hplace.hall.next.0'), tl('aplace.hall.next.1'), tl('hplace.hall.next.2'), tl('hplace.hall.next.3'), tl('hplace.hall.next.4'), tl('hplace.hall.next.5'), tl('aplace.hall.next.6'), tl('aplace.hall.next.7'), tl('hplace.hall.next.8'), tl('aplace.hall.next.9')], it: [0, 1, 2].map(function (n) { return tl('hplace.hall.it.' + n); }) },
      dock: { name: PL.dock.name, after: 'oil', next: PL.dock.next, it: PL.dock.it },
      garden: { name: tl('aplace.garden'), after: 'gear', next: [0, 1, 2, 3].map(function (n) { return tl('aplace.garden.next.' + n); }), it: [tl('aplace.garden.it.0')] },
      rest: { name: tl('aplace.rest'), after: 'parts', next: [0, 1, 2, 3, 4, 5, 6, 7].map(function (n) { return tl('aplace.rest.next.' + n); }), it: [0, 1, 2].map(function (n) { return tl('aplace.rest.it.' + n); }) },
      lounge: { name: tl('hplace.lounge'), after: 'bays', next: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return tl('hplace.lounge.next.' + n); }), it: [0, 1, 2, 3].map(function (n) { return tl('hplace.lounge.it.' + n); }) }
    }
  },
  {
    id: 'pet', mul: 270, cost: 60062, voc: 'pet', sign: ['sign.p_pet', 'sign.p_pet_big'],
    depts: ['petfood', 'ptoys', 'fish', 'small', 'cats', 'dogs', 'beds', 'groom'],
    // an owner buys food and then an extra: toys, a bed, something for the tank or the cage; one in three books the groomer, and one in
    // three goes on to look at the cats and dogs. The groups with two or more departments come first or last in the list, since the
    // sampling of the second and third groups is tied to their share
    trip: [{ of: ['petfood'], p: 1 }, { of: ['ptoys', 'beds', 'fish', 'small'], p: 0.7 }, { of: ['groom'], p: 0.3 }, { of: ['cats', 'dogs'], p: 0.35 }],
    places: ['lot', 'hall', 'dock', 'garden', 'rest', 'lounge'],
    fx: {
      // counter 2, leash racks, self checkouts, carriers, counter 3, self checkouts, tag desk, treat jars, self checkouts, bench
      hall: { tot: { s: 1, tl: 0.349, ts: 0.484 }, at: [{ tl: 1 }, { s: 2 }, { ts: 1 }, { s: 2 }, { tl: 1 }, { ts: 1 }, { tl: 1, s: 2 }, { s: 3 }, { ts: 1 }, { s: 0.5 }] },
      // the dog run brings owners in to let their dogs play, a few more at every piece
      garden: { tot: { d: 0.2 }, at: [{ d: 2 }, { d: 1 }, { d: 1 }, { d: 1 }] },
      // the vet's room brings owners in with their pets instead of raising what a customer spends
      rest: { tot: { d: 0.24 }, at: [{ d: 1 }, { d: 1 }, { d: 1 }, { d: 1 }, { d: 1 }, { d: 1 }, { d: 1 }, { d: 1 }] },
      lounge: { tot: { p: 0.665 }, at: [{ p: 2 }, { p: 1.5 }, { p: 1.5 }, { p: 3 }, { p: 1.5 }, { p: 0.5 }, { p: 2.5 }, { p: 3 }, { p: 0.5 }, { p: 2 }] }
    },
    pl: {
      lot: { name: PL.lot.name, after: 'ptoys', next: PL.lot.next, it: PL.lot.it },
      hall: { name: tl('hplace.hall'), after: 'petfood', next: [tl('hplace.hall.next.0'), tl('pplace.hall.next.1'), tl('hplace.hall.next.2'), tl('pplace.hall.next.3'), tl('hplace.hall.next.4'), tl('hplace.hall.next.5'), tl('pplace.hall.next.6'), tl('pplace.hall.next.7'), tl('hplace.hall.next.8'), tl('pplace.hall.next.9')], it: [tl('hplace.hall.it.0'), tl('hplace.hall.it.1'), tl('pplace.hall.it.2')] },
      dock: { name: PL.dock.name, after: 'petfood', next: PL.dock.next, it: PL.dock.it },
      garden: { name: tl('pplace.garden'), after: 'dogs', next: [0, 1, 2, 3].map(function (n) { return tl('pplace.garden.next.' + n); }), it: [tl('pplace.garden.it.0')] },
      rest: { name: tl('pplace.rest'), after: 'cats', next: [0, 1, 2, 3, 4, 5, 6, 7].map(function (n) { return tl('pplace.rest.next.' + n); }), it: [0, 1, 2].map(function (n) { return tl('pplace.rest.it.' + n); }) },
      lounge: { name: tl('hplace.lounge'), after: 'groom', next: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return tl('hplace.lounge.next.' + n); }), it: [0, 1, 2, 3].map(function (n) { return tl('hplace.lounge.it.' + n); }) }
    }
  },
  {
    id: 'toy', mul: 810, cost: 720748, voc: 'toys', sign: ['sign.t_toy', 'sign.t_toy_big'],
    depts: ['plush', 'bricks', 'figures', 'games', 'cars', 'trains', 'marble', 'party'],
    // a parent takes a gift off the front shelves, one family in two goes on to the cars, trains or marble runs, and one in three
    // stops at the party aisle on the way out
    trip: [{ of: ['plush', 'bricks', 'figures', 'games'], p: 1 }, { of: ['cars', 'trains', 'marble'], p: 0.5 }, { of: ['party'], p: 0.35 }],
    places: ['lot', 'hall', 'dock', 'garden', 'rest', 'lounge'],
    fx: {
      // counter 2, wagons, self checkouts, prize bins, counter 3, self checkouts, gift wrap counter, candy racks, self checkouts, bench
      hall: { tot: { s: 1, tl: 0.349, ts: 0.484 }, at: [{ tl: 1 }, { s: 2 }, { ts: 1 }, { s: 2 }, { tl: 1 }, { ts: 1 }, { tl: 1, s: 2 }, { s: 3 }, { ts: 1 }, { s: 0.5 }] },
      // the play yard brings parents in to let the children try the ride-ons, a few more at every piece
      garden: { tot: { d: 0.2 }, at: [{ d: 2 }, { d: 1 }, { d: 1 }, { d: 1 }] },
      // the party room brings birthday groups in instead of raising what a family spends
      rest: { tot: { d: 0.24 }, at: [{ d: 1 }, { d: 1 }, { d: 1 }, { d: 1 }, { d: 1 }, { d: 1 }, { d: 1 }, { d: 1 }] },
      lounge: { tot: { p: 0.665 }, at: [{ p: 2 }, { p: 1.5 }, { p: 1.5 }, { p: 3 }, { p: 1.5 }, { p: 0.5 }, { p: 2.5 }, { p: 3 }, { p: 0.5 }, { p: 2 }] }
    },
    pl: {
      lot: { name: PL.lot.name, after: 'bricks', next: PL.lot.next, it: PL.lot.it },
      hall: { name: PL.hall.name, after: 'plush', next: [PL.hall.next[0], tl('tplace.hall.next.1'), PL.hall.next[2], tl('tplace.hall.next.3'), PL.hall.next[4], PL.hall.next[5], tl('tplace.hall.next.6'), tl('tplace.hall.next.7'), PL.hall.next[8], tl('tplace.hall.next.9')], it: [PL.hall.it[0], tl('hplace.hall.it.1'), tl('tplace.hall.it.2')] },
      dock: { name: PL.dock.name, after: 'plush', next: PL.dock.next, it: PL.dock.it },
      garden: { name: tl('tplace.garden'), after: 'trains', next: [0, 1, 2, 3].map(function (n) { return tl('tplace.garden.next.' + n); }), it: [tl('tplace.garden.it.0')] },
      rest: { name: tl('tplace.rest'), after: 'cars', next: [0, 1, 2, 3, 4, 5, 6, 7].map(function (n) { return tl('tplace.rest.next.' + n); }), it: [0, 1, 2].map(function (n) { return tl('tplace.rest.it.' + n); }) },
      lounge: { name: tl('hplace.lounge'), after: 'party', next: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return tl('hplace.lounge.next.' + n); }), it: [0, 1, 2, 3].map(function (n) { return tl('hplace.lounge.it.' + n); }) }
    }
  },
  {
    id: 'sports', mul: 2430, cost: 4324286, voc: 'sports', sign: ['sign.s_lodge', 'sign.s_lodge_big'],
    depts: ['camp', 'angler', 'golf', 'skate', 'trail', 'paddle', 'cooler', 'winter'],
    // a shopper takes the gear for the trip off the front shelves, one in two goes on to the trail, paddle or kitchen departments, and one in
    // three stops at the winter shop on the way out
    trip: [{ of: ['camp', 'angler', 'golf', 'skate'], p: 1 }, { of: ['trail', 'paddle', 'cooler'], p: 0.5 }, { of: ['winter'], p: 0.35 }],
    places: ['lot', 'hall', 'dock', 'garden', 'rest', 'lounge'],
    fx: {
      // counter 2, wheelbarrows, self checkouts, firewood bins, counter 3, self checkouts, rental desk, snack racks, self checkouts, bench
      hall: { tot: { s: 1, tl: 0.349, ts: 0.484 }, at: [{ tl: 1 }, { s: 2 }, { ts: 1 }, { s: 2 }, { tl: 1 }, { ts: 1 }, { tl: 1, s: 2 }, { s: 3 }, { ts: 1 }, { s: 0.5 }] },
      // the tent yard and its pond bring campers in to try the tents and the boats, a few more at every piece
      garden: { tot: { d: 0.2 }, at: [{ d: 2 }, { d: 1 }, { d: 1 }, { d: 1 }] },
      // the rental room brings trip groups in instead of raising what a camper spends
      rest: { tot: { d: 0.24 }, at: [{ d: 1 }, { d: 1 }, { d: 1 }, { d: 1 }, { d: 1 }, { d: 1 }, { d: 1 }, { d: 1 }] },
      lounge: { tot: { p: 0.665 }, at: [{ p: 2 }, { p: 1.5 }, { p: 1.5 }, { p: 3 }, { p: 1.5 }, { p: 0.5 }, { p: 2.5 }, { p: 3 }, { p: 0.5 }, { p: 2 }] }
    },
    pl: {
      lot: { name: PL.lot.name, after: 'angler', next: PL.lot.next, it: PL.lot.it },
      hall: { name: PL.hall.name, after: 'camp', next: [PL.hall.next[0], tl('lplace.hall.next.1'), PL.hall.next[2], tl('lplace.hall.next.3'), PL.hall.next[4], PL.hall.next[5], tl('lplace.hall.next.6'), tl('lplace.hall.next.7'), PL.hall.next[8], tl('lplace.hall.next.9')], it: [PL.hall.it[0], tl('hplace.hall.it.1'), tl('lplace.hall.it.2')] },
      dock: { name: PL.dock.name, after: 'camp', next: PL.dock.next, it: PL.dock.it },
      garden: { name: tl('lplace.garden'), after: 'paddle', next: [0, 1, 2, 3].map(function (n) { return tl('lplace.garden.next.' + n); }), it: [tl('lplace.garden.it.0')] },
      rest: { name: tl('lplace.rest'), after: 'trail', next: [0, 1, 2, 3, 4, 5, 6, 7].map(function (n) { return tl('lplace.rest.next.' + n); }), it: [0, 1, 2].map(function (n) { return tl('lplace.rest.it.' + n); }) },
      lounge: { name: tl('hplace.lounge'), after: 'winter', next: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return tl('hplace.lounge.next.' + n); }), it: [0, 1, 2, 3].map(function (n) { return tl('hplace.lounge.it.' + n); }) }
    }
  },
  {
    id: 'holiday', mul: 7290, cost: 25946118, voc: 'holiday', sign: ['sign.h_lodge', 'sign.h_lodge_big'],
    depts: ['orn', 'lamp', 'candle', 'candy', 'tree', 'gift', 'xtoy', 'xwear'],
    // a shopper takes the decorations and the sweets off the front shelves, one in two goes on to the trees, the gifts or the toys, and one in
    // three tries on something from the winter wear
    trip: [{ of: ['orn', 'lamp', 'candle', 'candy'], p: 1 }, { of: ['tree', 'gift', 'xtoy'], p: 0.5 }, { of: ['xwear'], p: 0.35 }],
    places: ['lot', 'hall', 'dock', 'garden', 'rest', 'lounge'],
    fx: {
      // counter 2, baskets and a sled, self checkouts, candy cane bins, counter 3, self checkouts, gift wrap counter, cocoa and treat racks, self checkouts, bench
      hall: { tot: { s: 1, tl: 0.349, ts: 0.484 }, at: [{ tl: 1 }, { s: 2 }, { ts: 1 }, { s: 2 }, { tl: 1 }, { ts: 1 }, { tl: 1, s: 2 }, { s: 3 }, { ts: 1 }, { s: 0.5 }] },
      // the porch and its lit trees bring shoppers in off the street, a few more at every piece
      garden: { tot: { d: 0.2 }, at: [{ d: 2 }, { d: 1 }, { d: 1 }, { d: 1 }] },
      // Santa brings families in instead of raising what a shopper spends
      rest: { tot: { d: 0.24 }, at: [{ d: 1 }, { d: 1 }, { d: 1 }, { d: 1 }, { d: 1 }, { d: 1 }, { d: 1 }, { d: 1 }] },
      // the break room makes the staff quicker at the till and with the stock
      lounge: { tot: { p: 0.665 }, at: [{ p: 2 }, { p: 1.5 }, { p: 1.5 }, { p: 3 }, { p: 1.5 }, { p: 0.5 }, { p: 2.5 }, { p: 3 }, { p: 0.5 }, { p: 2 }] }
    },
    pl: {
      lot: { name: tl('xplace.lot'), after: 'lamp', next: PL.lot.next, it: PL.lot.it },
      hall: { name: PL.hall.name, after: 'orn', next: [PL.hall.next[0], tl('xplace.hall.next.1'), PL.hall.next[2], tl('xplace.hall.next.3'), PL.hall.next[4], PL.hall.next[5], tl('xplace.hall.next.6'), tl('xplace.hall.next.7'), PL.hall.next[8], tl('xplace.hall.next.9')], it: [PL.hall.it[0], tl('hplace.hall.it.1'), tl('xplace.hall.it.2')] },
      dock: { name: PL.dock.name, after: 'orn', next: PL.dock.next, it: PL.dock.it },
      garden: { name: tl('xplace.garden'), after: 'tree', next: [0, 1, 2, 3].map(function (n) { return tl('xplace.garden.next.' + n); }), it: [tl('xplace.garden.it.0')] },
      rest: { name: tl('xplace.rest'), after: 'xtoy', next: [0, 1, 2, 3, 4, 5, 6, 7].map(function (n) { return tl('xplace.rest.next.' + n); }), it: [0, 1, 2].map(function (n) { return tl('xplace.rest.it.' + n); }) },
      lounge: { name: tl('hplace.lounge'), after: 'xwear', next: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return tl('hplace.lounge.next.' + n); }), it: [0, 1, 2, 3].map(function (n) { return tl('hplace.lounge.it.' + n); }) }
    }
  },
  {
    id: 'home', mul: 21870, cost: 155680840, voc: 'home', sign: ['sign.w_home', 'sign.w_home_big'],
    depts: ['sofa', 'bed', 'dine', 'desk', 'nurs', 'mtex', 'mware', 'wh'],
    // a shopper walks the showroom first and sits in one of the room sets, three in five go on through the market hall, and half of
    // those end in the warehouse for the flat packs of what they chose
    trip: [{ of: ['sofa', 'bed', 'dine', 'desk', 'nurs'], p: 1 }, { of: ['mtex', 'mware'], p: 0.6 }, { of: ['wh'], p: 0.5 }],
    places: ['lot', 'hall', 'dock', 'garden', 'rest', 'lounge'],
    fx: {
      // counter 2, baskets and flat carts, self checkouts, planters and a trolley bay, counter 3, self checkouts, a bistro counter, snack racks and
      // a drink machine, self checkouts, a bench
      hall: { tot: { s: 1, tl: 0.349, ts: 0.484 }, at: [{ tl: 1 }, { s: 2 }, { ts: 1 }, { s: 2 }, { tl: 1 }, { ts: 1 }, { tl: 1, s: 2 }, { s: 3 }, { ts: 1 }, { s: 0.5 }] },
      // the loading canopy brings shoppers in with big boxes, a few more at every piece
      garden: { tot: { d: 0.2 }, at: [{ d: 2 }, { d: 1 }, { d: 1 }, { d: 1 }] },
      // the restaurant brings families in instead of raising what a shopper spends
      rest: { tot: { d: 0.24 }, at: [{ d: 1 }, { d: 1 }, { d: 1 }, { d: 1 }, { d: 1 }, { d: 1 }, { d: 1 }, { d: 1 }] },
      // the break room makes the staff quicker at the till and with the stock
      lounge: { tot: { p: 0.665 }, at: [{ p: 2 }, { p: 1.5 }, { p: 1.5 }, { p: 3 }, { p: 1.5 }, { p: 0.5 }, { p: 2.5 }, { p: 3 }, { p: 0.5 }, { p: 2 }] }
    },
    pl: {
      lot: { name: tl('wplace.lot'), after: 'bed', next: PL.lot.next, it: PL.lot.it },
      hall: { name: PL.hall.name, after: 'sofa', next: [PL.hall.next[0], tl('wplace.hall.next.1'), PL.hall.next[2], tl('wplace.hall.next.3'), PL.hall.next[4], PL.hall.next[5], tl('wplace.hall.next.6'), tl('wplace.hall.next.7'), PL.hall.next[8], tl('wplace.hall.next.9')], it: [PL.hall.it[0], tl('hplace.hall.it.1'), tl('wplace.hall.it.2')] },
      dock: { name: PL.dock.name, after: 'sofa', next: PL.dock.next, it: PL.dock.it },
      garden: { name: tl('wplace.garden'), after: 'nurs', next: [0, 1, 2, 3].map(function (n) { return tl('wplace.garden.next.' + n); }), it: [tl('wplace.garden.it.0')] },
      rest: { name: tl('wplace.rest'), after: 'mware', next: [0, 1, 2, 3, 4, 5, 6, 7].map(function (n) { return tl('wplace.rest.next.' + n); }), it: [0, 1, 2].map(function (n) { return tl('wplace.rest.it.' + n); }) },
      lounge: { name: tl('hplace.lounge'), after: 'wh', next: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return tl('hplace.lounge.next.' + n); }), it: [0, 1, 2, 3].map(function (n) { return tl('hplace.lounge.it.' + n); }) }
    }
  },
  { id: 'test', test: true, plan: 'super', st: 1.8, depts: BIZ.slice(0, 10).map(function (b) { return b.id; }), places: PLACES.map(function (p) { return p.id; }).filter(function (id) { return id !== 'patio'; }), mul: 1, cost: 1 }
];
var TY = {};
TYPES.forEach(function (t) { TY[t.id] = t; });

// the tills in the order they open, with the Checkouts level whose piece adds each: staffed lanes and self checkouts
var TILLS = [{ k: 'lane', lv: 0 }, { k: 'lane', lv: 1 }, { k: 'self', lv: 3 }, { k: 'self', lv: 3 }, { k: 'lane', lv: 5 },
  { k: 'self', lv: 6 }, { k: 'self', lv: 6 }, { k: 'self', lv: 9 }, { k: 'self', lv: 9 }];

// A cashier (a waiter in the diner) can be trained. Each of the max - 1 trainings cuts the service time of that staffed till by
// cut; training to level n + 1 costs price[n - 1]
// times what the till's Checkouts piece cost to hire
var TRAIN = { max: 5, cut: 0.85, price: [0.5, 1.5, 4, 12] };

// Things to tap: one shows up every gap seconds of play and stays life seconds. A tap pays cash worth cash seconds of
// income, or now and then gems or a minute of x2. They add up to roughly a tenth more income for a player who taps all
var GIFT = { gap: [30, 60], life: [10, 15], cash: [3, 9], gems: 0.04, gemN: [1, 2], x2: 0.02, x2Secs: 60 };
// A share jack of the gifts are jackpots: cash seconds of income, or x2 for jx2 seconds one time in jmix
GIFT.jack = 0.01;
GIFT.jcash = [90, 180];
GIFT.jx2 = 300;
GIFT.jmix = 0.25;
// Rush events: one every gap seconds of play, shoppers coming mul times as fast for secs, and each tap on a till gives
// its front shopper tap seconds of service. Taps in a row, each within a second of the one before, make a combo that
// adds combo of a tap for every tap after the first, up to top of them
var RUSH = { gap: [240, 360], secs: 30, mul: 2, sale: 3, tap: 0.9, combo: 0.05, top: 10 };
// the manager's call for a rush: cool seconds between calls, or gems to call one now
var CALL = { cool: 1200, gems: 5 };
// opening tonight, when the store is shut for the night: what it costs in gems, or one ad a day
var NIGHT = { gems: 25 };

// Perks bought with reputation, which each store move pays and which a move keeps. cost is what each level takes in
// reputation and val what the perk is worth at level 0 and then at each level bought: cash, away hours and rush seconds
// are extra on top of the base, the rest are the whole value
var PERKS = [
  { id: 'open', name: tl('perkdef.open.name'), what: tl('perkdef.open.what'), cost: [8, 16, 30, 55, 95], val: [[1, 0], [8, 0], [15, 0], [15, 8], [15, 15], [20, 20]] },
  { id: 'cash', name: tl('perkdef.cash.name'), what: tl('perkdef.cash.what'), cost: [6, 12, 22, 40, 70], val: [0, 100, 2e3, 4e4, 8e5, 1.6e7] },
  { id: 'cheap', name: tl('perkdef.cheap.name'), what: tl('perkdef.cheap.what'), cost: [8, 14, 24, 40, 66, 100], val: [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3] },
  { id: 'pace', name: tl('perkdef.pace.name'), what: tl('perkdef.pace.what'), cost: [10, 18, 30, 50, 80], val: [1, 0.95, 0.9, 0.85, 0.8, 0.75] },
  { id: 'away', name: tl('perkdef.away.name'), what: tl('perkdef.away.what'), cost: [6, 12, 24, 48], val: [0, 1, 2, 3, 4] },
  { id: 'rush', name: tl('perkdef.rush.name'), what: tl('perkdef.rush.what'), cost: [6, 12, 24], val: [0, 5, 10, 15] },
  { id: 'sales', name: tl('perkdef.sales.name'), what: tl('perkdef.sales.what'), cost: [10, 20, 36, 60, 100], val: [1, 1.1, 1.2, 1.3, 1.45, 1.6] },
  { id: 'gems', name: tl('perkdef.gems.name'), what: tl('perkdef.gems.what'), cost: [10, 25, 60], val: [0, 1, 2, 3] },
  { id: 'night', name: tl('perkdef.night.name'), what: tl('perkdef.night.what'), cost: [30], val: [0, 1] }
];
var PK = {};
PERKS.forEach(function (p) { PK[p.id] = p; });

// Regulars: a shopper who starts coming to the store once a feat is done. n is what the feat counts to (see REGV in
// sim.js), ref the shopper model with its colours moved round the atlas and hat the hat it wears. Each one owned
// adds sales of the store, the whole set a little more, and one of them now and then walks in among the shoppers and
// tips when tapped, then stays away for cool seconds
var REGS = [
  { id: 'mabel', name: tl('reg.mabel.name'), line: tl('reg.mabel.line'), feat: tl('reg.mabel.feat'), n: 1,
    ref: 'chars/character-female-e@1,3>9,3', hat: 'sun', hc: 0xe8d28a },
  { id: 'gus', name: tl('reg.gus.name'), line: tl('reg.gus.line'), feat: tl('reg.gus.feat'), n: 1000,
    ref: 'chars/character-male-d@1,3>3,2', hat: 'cap', hc: 0xd0443a },
  { id: 'ollie', name: tl('reg.ollie.name'), line: tl('reg.ollie.line'), feat: tl('reg.ollie.feat'), n: 10,
    ref: 'chars/character-male-a@3,2>9,2', hat: 'beanie', hc: 0x3f78b8 },
  { id: 'priya', name: tl('reg.priya.name'), line: tl('reg.priya.line'), feat: tl('reg.priya.feat'), n: 10,
    ref: 'chars/character-female-b@5,2>3,2', hat: 'cap', hc: 0x4f9a40 },
  { id: 'hana', name: tl('reg.hana.name'), line: tl('reg.hana.line'), feat: tl('reg.hana.feat'), n: 1e6,
    ref: 'chars/character-female-c@9,3>1,3', hat: 'none', hc: 0 },
  { id: 'theo', name: tl('reg.theo.name'), line: tl('reg.theo.line'), feat: tl('reg.theo.feat'), n: 1,
    ref: 'chars/character-male-e@5,2>11,2', hat: 'beanie', hc: 0xe8553a },
  { id: 'walt', name: tl('reg.walt.name'), line: tl('reg.walt.line'), feat: tl('reg.walt.feat'), n: 7,
    ref: 'chars/character-male-b@9,2>15,2', hat: 'top', hc: 0x2a2a30 },
  { id: 'rosa', name: tl('reg.rosa.name'), line: tl('reg.rosa.line'), feat: tl('reg.rosa.feat'), n: 3,
    ref: 'chars/character-female-a@11,2>9,2', hat: 'none', hc: 0 },
  { id: 'nina', name: tl('reg.nina.name'), line: tl('reg.nina.line'), feat: tl('reg.nina.feat'), n: 10,
    ref: 'chars/character-female-d@3,3>7,3', hat: 'sun', hc: 0xf2c230 },
  { id: 'ivy', name: tl('reg.ivy.name'), line: tl('reg.ivy.line'), feat: tl('reg.ivy.feat'), n: 1,
    ref: 'chars/character-female-f@5,2>3,2', hat: 'sun', hc: 0x68bd5c },
  { id: 'bruno', name: tl('reg.bruno.name'), line: tl('reg.bruno.line'), feat: tl('reg.bruno.feat'), n: 3,
    ref: 'chars/character-male-f@11,3>5,3', hat: 'cap', hc: 0x3f78b8 },
  { id: 'felix', name: tl('reg.felix.name'), line: tl('reg.felix.line'), feat: tl('reg.felix.feat'), n: 20,
    ref: 'chars/character-male-c@11,2>3,2', hat: 'top', hc: 0x7a3f9a }
];
var REGC = { sales: 0.01, set: 0.05, odds: 0.02, tip: [3, 8], cool: 600 };
var RG = {};
REGS.forEach(function (r) { RG[r.id] = r; });
// The VIP is not a regular to collect: a gold shopper who comes in once in gap seconds of play (the first after first), and
// a tap before they leave tips tip seconds of income, now and then with a few gems
var VIP = { first: [300, 720], gap: [600, 900], tip: [40, 60], gems: 0.1, gemN: [1, 3] };
RG.vip = { id: 'vip', name: tl('reg.vip.name'), ref: 'chars/character-male-b@9,2>15,2', hat: 'top', hc: 0xf2c230, vip: true };

// Things sold in the shop, under the ids com.aytutuna.mainstreet.<id> in both stores. A one-time product is kept as a
// flag in S.iap; a gem pack pays its gems every time. The starter pack is a consumable that pays STARTER once per
// transaction, and S.iap.starter keeps a second one from being bought
var STARTER = { gems: 150, x2: 7200, rep: 10 };
var PRODUCTS = [
  { id: 'starter1', ic: 'ui_gift', name: tl('product.starter.name'), text: tl('product.starter.text', { g: tl('common.gems', { n: STARTER.gems }), t: tl('common.h', { n: STARTER.x2 / 3600 }), rep: STARTER.rep }) },
  { id: 'noads', once: 1, ic: 'ui_star', name: tl('product.noads.name'), line: tl('product.noads.line') },
  { id: 'x2', once: 1, ic: 'ui_bolt', name: tl('product.x2.name'), line: tl('product.x2.line') },
  { id: 'gems1', gems: 80, ic: 'ui_gem', name: tl('shop.gems', { n: 80 }) },
  { id: 'gems2', gems: 500, ic: 'ui_gem', name: tl('shop.gems', { n: 500 }) },
  { id: 'gems3', gems: 1200, ic: 'ui_gem', name: tl('shop.gems', { n: 1200 }) },
  { id: 'gems4', gems: 2800, ic: 'ui_gem', name: tl('shop.gems', { n: 2800 }) }
];
// The starter pack is offered in a
// window of hours that starts when its button is first shown and never comes back. The deal of the day is one of these
// packs, a day each in turn, with bonus extra gems; no pack follows itself, also where the list starts again
var STARTER_HOURS = 24;
var DEAL = { bonus: 0.2, packs: ['gems2', 'gems3', 'gems1', 'gems4'] };

// Ads the player chooses to watch: what each one gives and how many a day. With Skip ads (noads) the same rewards come
// for free, up to the same number
var AD_CAP = { x2: 4, away: 3, warp: 8, gems: 3, rush: 2, night: 1 };
// (the ad kind keeps its old key warp, so counts in saves carry over) what a cash ad pays: this many seconds of what the whole chain earns now, so the eight a day come to about an hour of it
var AD_CASH_SECS = 480;
// warps a day that gems can buy
var WARP_GEMS = 2;
var AD_GEMS = 3;
// a gem pack the store lists is credited if it is no older than this many seconds and not credited before
var RECOVER = 3 * 86400;
// Ask to Buy requests lapse after a day
var ASK_WAIT = 86400;
// a game that had played this many seconds before the first-star rule keeps its ads
var AD_START = 180;

// How a store can look: a multiplying tint for the floors, the walls and the steel trim, the colours of the sign over the
// doors and of the pylon by the street. A look opens at store `store` or with the achievement `ach`, and then costs
// `gems` once if it has a price. They change nothing but looks
var LOOKS = [
  { id: 'classic', name: tl('look.classic.name'), text: tl('look.classic.text'), floor: null, wall: null, trim: null,
    sign: { bg: ['#363d54', '#1b1f2c'], edge: '#f2c230', text: '#ffe27a', shade: '#a8700c' },
    pylon: { panel: ['#fffaf0', '#f2e4c0'], band: '#d63a2f', text: '#2a2f40', star: '#ffd23a', post: 0x50566a, edge: 0x3a3d4a } },
  { id: 'fresh', name: tl('look.fresh.name'), text: tl('look.fresh.text'), store: 2, floor: 0xd8f5d0, wall: 0xdff5d6, trim: 0x8fcf80,
    sign: { bg: ['#34853f', '#1d5226'], edge: '#fff3b0', text: '#ffffff', shade: '#14401c' },
    pylon: { panel: ['#f4fff0', '#d8efc8'], band: '#3f9e47', text: '#1f5a28', star: '#ffd23a', post: 0x3f7a45, edge: 0x2c5a32 } },
  { id: 'rustic', name: tl('look.rustic.name'), text: tl('look.rustic.text'), store: 3, floor: 0xf0c890, wall: 0xe8b48a, trim: 0x8a5a30,
    sign: { bg: ['#6a4426', '#45290f'], edge: '#d9a45a', text: '#fbe6bf', shade: '#2b1708' },
    pylon: { panel: ['#f3dcb4', '#d9b684'], band: '#8a4b22', text: '#4a2a12', star: '#e8b04a', post: 0x6a4426, edge: 0x45290f } },
  { id: 'seaside', name: tl('look.seaside.name'), text: tl('look.seaside.text'), store: 3, gems: 60, floor: 0xbfe6f6, wall: 0xcfeafa, trim: 0x4fa6c8,
    sign: { bg: ['#2077aa', '#134868'], edge: '#ffffff', text: '#e8fbff', shade: '#0b2c45' },
    pylon: { panel: ['#f4fcff', '#cce9f4'], band: '#1f8fc0', text: '#15486a', star: '#ffe27a', post: 0x4a7a96, edge: 0x2c5a76 } },
  { id: 'neon', name: tl('look.neon.name'), text: tl('look.neon.text'), ach: 'dep2', gems: 120, floor: 0x8c7cc4, wall: 0x7468b0, trim: 0xff3df0,
    sign: { bg: ['#1c1038', '#05020f'], edge: '#ff3df0', text: '#5cf5ff', shade: '#a010a0' },
    pylon: { panel: ['#1c1038', '#0a0618'], band: '#c01fb4', text: '#5cf5ff', star: '#fff03a', post: 0x2a2050, edge: 0x120a24 } },
  { id: 'gold', name: tl('look.gold.name'), text: tl('look.gold.text'), ach: 'all2', gems: 300, floor: 0xf6e6b4, wall: 0xf2dea4, trim: 0xd9a21f,
    sign: { bg: ['#3b3320', '#181208'], edge: '#f2c230', text: '#fff1b0', shade: '#7a5200' },
    pylon: { panel: ['#fff6d6', '#f0d88a'], band: '#2a2418', text: '#5a3d00', star: '#ffd23a', post: 0xb08a2a, edge: 0x3b3320 } }
];
var LK = {};
LOOKS.forEach(function (l) { LK[l.id] = l; });

// Achievements, up to three tiers (t) of each kind. k is what is counted (see ACHV in sim.js) and n what it counts to.
// A tier pays its gems once; gold also adds its `sales` to sales for good, and all of them together add at most ACH_CAP
var ACHS = [
  { id: 'srv1', t: 0, k: 'srv', n: 1e3, name: tl('ach.srv1.name'), text: tl('ach.srv1.text') },
  { id: 'srv2', t: 1, k: 'srv', n: 1e5, name: tl('ach.srv2.name'), text: tl('ach.srv2.text') },
  { id: 'srv3', t: 2, k: 'srv', n: 1e7, name: tl('ach.srv3.name'), text: tl('ach.srv3.text') },
  { id: 'all1', t: 0, k: 'all', n: 1e7, name: tl('ach.all1.name'), text: tl('ach.all1.text') },
  { id: 'all2', t: 1, k: 'all', n: 1e12, name: tl('ach.all2.name'), text: tl('ach.all2.text') },
  { id: 'all3', t: 2, k: 'all', n: 1e18, name: tl('ach.all3.name'), text: tl('ach.all3.text') },
  { id: 'st1', t: 0, k: 'store', n: 2, name: tl('ach.st1.name'), text: tl('ach.st1.text') },
  { id: 'st2', t: 1, k: 'store', n: 3, name: tl('ach.st2.name'), text: tl('ach.st2.text') },
  { id: 'st3', t: 2, k: 'store', n: 9, name: tl('ach.st3.name'), text: tl('ach.st3.text') },
  { id: 'dep1', t: 0, k: 'dep', n: 6, name: tl('ach.dep1.name'), text: tl('ach.dep1.text') },
  { id: 'dep2', t: 1, k: 'dep', n: 12, name: tl('ach.dep2.name'), text: tl('ach.dep2.text') },
  { id: 'dep3', t: 2, k: 'dep', n: 18, name: tl('ach.dep3.name'), text: tl('ach.dep3.text') },
  { id: 'star1', t: 0, k: 'star', n: 3, name: tl('ach.star1.name'), text: tl('ach.star1.text') },
  { id: 'rate1', t: 1, k: 'rate', n: 36, name: tl('ach.rate1.name'), text: tl('ach.rate1.text') },
  { id: 'rate2', t: 2, k: 'rate', n: 54, name: tl('ach.rate2.name'), text: tl('ach.rate2.text') },
  { id: 'reg1', t: 0, k: 'reg', n: 6, name: tl('ach.reg1.name'), text: tl('ach.reg1.text') },
  { id: 'reg2', t: 2, k: 'reg', n: 12, name: tl('ach.reg2.name'), text: tl('ach.reg2.text') },
  { id: 'rush1', t: 1, k: 'rush', n: 20, name: tl('ach.rush1.name'), text: tl('ach.rush1.text') },
  { id: 'rush2', t: 2, k: 'rush', n: 40, name: tl('ach.rush2.name'), text: tl('ach.rush2.text') },
  { id: 'gift1', t: 0, k: 'gift', n: 25, name: tl('ach.gift1.name'), text: tl('ach.gift1.text') },
  { id: 'gift2', t: 2, k: 'gift', n: 250, name: tl('ach.gift2.name'), text: tl('ach.gift2.text') },
  { id: 'day1', t: 1, k: 'day', n: 14, name: tl('ach.day1.name'), text: tl('ach.day1.text') },
  { id: 'day2', t: 2, k: 'day', n: 30, name: tl('ach.day2.name'), text: tl('ach.day2.text') },
  { id: 'pk1', t: 0, k: 'pk', n: 20, name: tl('ach.pk1.name'), text: tl('ach.pk1.text') },
  { id: 'pk2', t: 1, k: 'pkmax', n: 1, name: tl('ach.pk2.name'), text: tl('ach.pk2.text') },
  { id: 'pk3', t: 2, k: 'pkmax', n: 4, name: tl('ach.pk3.name'), text: tl('ach.pk3.text') }
];
var ACH = {};
ACHS.forEach(function (a) { ACH[a.id] = a; });
var ACH_TIER = [{ name: tl('ach.tier.bronze'), gems: 5 }, { name: tl('ach.tier.silver'), gems: 15 }, { name: tl('ach.tier.gold'), gems: 40, sales: 0.01 }];
var ACH_CAP = 0.1;

// Main Street Mix: bundled songs in assets/music/<f>.m4a (Pixabay Content License), shuffled
var MIX = [
  { f: 'positive-easy-listening', t: 'Positive Easy Listening', a: '331music' },
  { f: 'feel-good-feel-good', t: 'Feel Good - Feel Good Music', a: 'STAROSTIN' },
  { f: 'upbeat-upbeat-music', t: 'Upbeat - Upbeat Music', a: 'ViacheslavStarostin' },
  { f: 'happy-happy-music', t: 'Happy - Happy Music', a: 'kulishov' },
  { f: 'pop-light', t: 'Pop Light', a: '331music' },
  { f: 'shopping-shopping-music', t: 'Shopping - Shopping Music', a: 'iepmusic' },
  { f: 'summer-pop', t: 'Summer Pop', a: 'Caldena' },
  { f: 'ukulele-circus-funk', t: 'Ukulele Circus Funk' },
  { f: 'cheerful-cheerful-music', t: 'Cheerful - Cheerful Music', a: 'JonasBlakewood' },
  { f: 'indie-pop', t: 'Indie Pop', a: 'AtlasAudio' },
  { f: 'fun-jazz-background', t: 'Fun Jazz Background' },
  { f: 'country-pop', t: 'Country Pop', a: 'Music_for_Creators' }
];
