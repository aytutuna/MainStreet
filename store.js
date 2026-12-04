import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { PLAN as SUPER, PW, NATURE, HOMES } from './plan.js';
import { DINER } from './diner.js';
import { HARDWARE } from './hardware.js';
import { AUTO } from './auto.js';
import { PET } from './pet.js';
import { TOYS } from './toys.js';
import { SPORTS } from './sports.js';
import { HOLIDAY } from './holiday.js';
import { HOME } from './home.js';
import * as LAND from './land.js';
import { buildWalls } from './walls.js';
import { buildDinerWalls } from './dinerwalls.js';

var BASE = 'assets/models/';
var TILT = 52 * Math.PI / 180;

// The supercenter is one open sales floor in a complete building, laid out in plan.js: x -15..15, z 2.5 (the glass front)
// back to -22.5, and the stockroom behind it to -28.5. In front: the parking lot, the sidewalk and the street. The street
// is the same for every store type; the building and its site are the type's shell (SH).
var WALK_N = 10.05;
var LANE_W = 11.25;
var LANE_E = 12.75;
var WALK_S = 13.95;
var STREET = 75;
// the type on screen: its plan, and the shell round its interior
var PLAN = SUPER;
var SH = SUPER.shell;
var PLANS = { super: SUPER, diner: DINER, hardware: HARDWARE, auto: AUTO, pet: PET, toy: TOYS, sports: SPORTS, holiday: HOLIDAY, home: HOME };
// the kits are drawn at different sizes; these bring them to the shop kit's people
var SCALE = { car: 0.47, roads: 3, nature: 1.4, furn: 0.9, food: 0.5, sub: 3.2, toy: 1.1, forest: 0.9, golf: 0.45, pets: 0.08, tool: 0.03, pw: PW, pizza: 0.5 };

var FOLK = 'abcdef'.split('').reduce(function (a, c) { return a.concat(['chars/character-female-' + c, 'chars/character-male-' + c]); }, []);
var CARS = ['car/sedan', 'car/suv', 'car/suv-luxury', 'car/hatchback-sports', 'car/van'];

// Fixtures, with the surfaces their goods stand on, in the model's own frame (front toward +z). A shelf is stocked on
// both faces, two levels each; an end cap on its front only; tables, crates and pallets carry heaps, one kind of goods
// per section; coolers hold goods behind their glass, on two levels, and chests in their tub. A bunker is a chest
// left open. `stock` is overstock on a pallet, which nobody shops from
var WHITE = '@13,3>2,2';
var RED = '@13,3>2,1';
var KIND = {
  shelf: { ref: 'shop/shelf-boxes', two: true, rows: [0.18, 0.56], x: [-0.33, 0.33], z: [0.04, 0.32] },
  end: { ref: 'shop/shelf-end', rows: [0.18, 0.56], x: [-0.33, 0.33], z: [-0.36, -0.06] },
  table: { ref: 'shop/clothing-table', top: 0.35, x: [-0.4, 0.4], z: [-0.25, 0.1] },
  stand: { ref: 'shop/clothing-table@3,3>9,2', top: 0.35, x: [-0.4, 0.4], z: [-0.25, 0.1] },
  crate: { ref: 'shop/display-bread', top: 0.22, x: [-0.26, 0.26], z: [-0.2, 0.24] },
  pallet: { ref: 'shop/display-cans', top: 0.3, x: [-0.35, 0.35], z: [-0.35, 0.35] },
  cooler: { ref: 'shop/freezers-standing', rows: [0.1, 0.5], x: [-0.42, 0.42], z: [-0.33, -0.1] },
  coolerW: { ref: 'shop/freezers-standing' + WHITE, rows: [0.1, 0.5], x: [-0.42, 0.42], z: [-0.33, -0.1] },
  coolerR: { ref: 'shop/freezers-standing' + RED, rows: [0.1, 0.5], x: [-0.42, 0.42], z: [-0.33, -0.1] },
  tank: { ref: 'shop/freezers-standing@13,3>15,3;3,2>6,1', rows: [0.2, 0.6], x: [-0.42, 0.42], z: [-0.44, -0.16] },
  chest: { ref: 'shop/freezer', top: 0.06, x: [-0.34, 0.34], z: [-0.25, 0.25], flat: true },
  bunker: { ref: 'shop/freezer', top: 0.06, x: [-0.34, 0.34], z: [-0.25, 0.25], flat: true, open: true },
  stock: { ref: 'skate/pallet', top: 0.16, x: [-0.24, 0.24], z: [-0.24, 0.24], none: true }
};

// recoloured packaging: the label cell of each item moved round the atlas
function tints(ref, from, to) {
  return to.map(function (c) { return ref + '@' + from + '>' + c; });
}
var BOX = tints('shop/shelf-boxes.box', '15,2', ['15,2', '3,1', '4,1', '12,2', '8,1', '0,1']);
var PARCEL = 'shop/shelf-boxes.box@2,2>10,2;3,2>11,2;15,2>8,2~x';
var CARTON = tints('shop/shelf-boxes.carton', '7,1', ['7,1', '2,1', '12,2', '14,2', '10,1']);
var BAG = tints('shop/shelf-bags.bag', '15,2', ['15,2', '3,1', '4,1', '12,2', '10,1', '0,1']);


// what stands on overstock pallets
var OVERSTOCK = { boxes: ['furn/cardboardBoxClosed*1.2'] };

var IT = 64;
var IB = 118;
var cv;
var renderer;
var scene;
var cam;
var sun;
var onTap = function () {};
var cw = 1;
var ch = 1;
var ready = false;
var lib;
var root;
var bestId = null;
var VIEW_AZ = 0;
var focus = { x: 0, z: 0, dist: 30, az: VIEW_AZ };
// the distance the game opens at; store sounds are at the mixer's level there
var homeDist = 30;
var goal = null;
var bump = {};
var tagsEl;
var arrowEl;
var loadingEl;
var ptr = {};
var drag = null;
var pinch = null;
var ray = new THREE.Raycaster();
var ndc = new THREE.Vector2();
var plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
var hitA = new THREE.Vector3();
var hitB = new THREE.Vector3();
var proj = new THREE.Vector3();
var picks = [];
var puffs = [];
var shops = {};
var order = [];
var lookG = { floor: [], wall: [], trim: [] };
var lookM = {};
var curLook = null;
var places = {};
var people = [];
var cars = [];
var bays = [];
var shadowDirty = true;

// WKWebView has no Safari token in its user agent, so GLTFLoader would pick the ImageBitmap path, which iOS 16 flips wrongly
var textureFix = function (parser) {
  return {
    name: 'TextureFix',
    beforeRoot: function () {
      var ua = navigator.userAgent;
      if (/AppleWebKit/.test(ua) && !/Chrome|Chromium|Edg/.test(ua)) parser.textureLoader = new THREE.TextureLoader(parser.options.manager);
    }
  };
};

// A ref names a model file, and optionally one product out of it, colours and a size:
//   shop/shelf-boxes          the shelf without the goods it comes with (see BARE)
//   shop/shelf-boxes.box      one of those goods on its own, standing on the origin
//   food/can@14,2>4,1         atlas cells moved to other cells, which recolours a label, a garment or a wrapper
//   furn/loungeSofa%carpet=5b7fc4   a named material in another colour
//   food/carrot~z             laid on its side, turned a quarter about z (or x)
//   holiday/present-a-cube*0.4      drawn that much bigger or smaller than the rest of its kit
var REF = /^([^.@%~*]+)(?:\.([\w-]+))?(?:@([\d,>;]+))?(?:%([\w=;]*))?(?:~([xz]))?(?:\*([\d.]+))?$/;
function parseRef(ref) {
  var m = REF.exec(ref);
  return {
    file: m[1],
    part: m[2] || null,
    cells: m[3] ? m[3].split(';').map(function (c) { return c.split('>').map(function (p) { return p.split(',').map(Number); }); }) : null,
    mats: m[4] ? m[4].split(';').map(function (c) { return c.split('='); }) : null,
    lay: m[5] || null,
    k: m[6] ? +m[6] : 1
  };
}

// fixtures whose goods are separate nodes; the bare fixture is stocked with other things in place
// the tools pack has near black wood and plastic, which would read as holes in the shelves
var FLAT_TINT = { gold: [0xf2c230, 0x5a3c00], yellow: [0xe8b923, 0x3a2e00] };
var TOOLTINT = { wood: 'c08a52', plastic: '4f5868', metal: 'e7e7e7', screw: 'e7e7e7' };

var BARE = { 'shop/shelf-boxes': 1, 'shop/shelf-bags': 1, 'shop/shelf-end': 1, 'shop/display-cans': 1, 'shop/display-bread': 1,
  'shop/clothing-table': 1, 'shop/hand-truck': 1 };

// The kit's coolers are solid boxes with their glass painted on (atlas cell 3,2). For goods to show, the glass gets
// its own see-through material, the body face behind it goes, and a lit inner box closes the opening
var glassMat = new THREE.MeshLambertMaterial({ color: 0xd8eef8, transparent: true, opacity: 0.25, depthWrite: false });
var innerMat = new THREE.MeshLambertMaterial({ color: 0xe6eef6, side: THREE.BackSide });
var waterMat = new THREE.MeshLambertMaterial({ color: 0x7fc8e8, transparent: true, opacity: 0.35, depthWrite: false });
var tankMat = new THREE.MeshLambertMaterial({ color: 0x4fa6c8, side: THREE.BackSide });
var shelfMat = new THREE.MeshLambertMaterial({ color: 0xc9d3de });
var COOLER = {
  'shop/freezers-standing': { face: 2, at: -0.055, inner: [-0.5, 0.5, 0.1, 0.9, -0.5, -0.06], shelf: 0.49 },
  'shop/freezer': { face: 1, at: 0.31, inner: [-0.4, 0.4, 0.06, 0.3, -0.3, 0.3] }
};

function cell(uv, a, b, c) {
  return [Math.floor((uv.getX(a) + uv.getX(b) + uv.getX(c)) / 3 * 16), Math.floor((uv.getY(a) + uv.getY(b) + uv.getY(c)) / 3 * 4)];
}

// splits a cooler's geometry into body and glass, leaving out the body face behind the glass
function openCooler(geom, cfg) {
  var g = geom.index ? geom.toNonIndexed() : geom;
  var pos = g.attributes.position;
  var uv = g.attributes.uv;
  var keep = [];
  var glass = [];
  var e1 = new THREE.Vector3();
  var e2 = new THREE.Vector3();
  var v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  for (var t = 0; t < pos.count; t += 3) {
    var c = cell(uv, t, t + 1, t + 2);
    for (var i = 0; i < 3; i++) v[i].fromBufferAttribute(pos, t + i);
    e1.subVectors(v[1], v[0]);
    e2.subVectors(v[2], v[0]);
    var n = e1.cross(e2).toArray();
    var mid = (v[0].getComponent(cfg.face) + v[1].getComponent(cfg.face) + v[2].getComponent(cfg.face)) / 3;
    var big = Math.abs(n[cfg.face]) > Math.abs(n[(cfg.face + 1) % 3]) && Math.abs(n[cfg.face]) > Math.abs(n[(cfg.face + 2) % 3]) && n[cfg.face] > 0;
    if (c[0] === 3 && c[1] === 2) glass.push(t);
    else if (!(c[0] === 13 && c[1] === 3 && big && mid < cfg.at)) keep.push(t);
  }
  function pick(list) {
    var out = new THREE.BufferGeometry();
    Object.keys(g.attributes).forEach(function (k) {
      var a = g.attributes[k];
      var arr = new Float32Array(list.length * 3 * a.itemSize);
      list.forEach(function (t, j) {
        for (var q = 0; q < 3 * a.itemSize; q++) arr[j * 3 * a.itemSize + q] = a.array[t * a.itemSize + q];
      });
      out.setAttribute(k, new THREE.BufferAttribute(arr, a.itemSize));
    });
    return out;
  }
  var b = cfg.inner;
  var box = new THREE.BoxGeometry(b[1] - b[0], b[3] - b[2], b[5] - b[4]);
  box.translate((b[0] + b[1]) / 2, (b[2] + b[3]) / 2, (b[4] + b[5]) / 2);
  box.deleteAttribute('uv');
  var shelf = null;
  if (cfg.shelf) {
    shelf = new THREE.BoxGeometry(b[1] - b[0] - 0.02, 0.012, b[5] - b[4] - 0.02);
    shelf.translate((b[0] + b[1]) / 2, cfg.shelf, (b[4] + b[5]) / 2);
    shelf.deleteAttribute('uv');
  }
  return { body: pick(keep), glass: pick(glass), inner: box, shelf: shelf };
}

// moves every triangle whose middle lies in one atlas cell to another cell; the kits' atlases are 16 columns by 4 rows
function recolour(geom, cells) {
  var uv = geom.attributes.uv;
  if (!uv) return;
  var idx = geom.index ? geom.index.array : null;
  var n = idx ? idx.length : uv.count;
  var done = new Uint8Array(uv.count);
  // cells are judged on the UVs as they were: triangles of a quad share corners, and moved corners would mislead
  var src = uv.array.slice();
  var w = uv.itemSize;
  for (var t = 0; t < n; t += 3) {
    var a = idx ? idx[t] : t;
    var b = idx ? idx[t + 1] : t + 1;
    var c = idx ? idx[t + 2] : t + 2;
    var cu = Math.floor((src[a * w] + src[b * w] + src[c * w]) / 3 * 16);
    var cv = Math.floor((src[a * w + 1] + src[b * w + 1] + src[c * w + 1]) / 3 * 4);
    for (var i = 0; i < cells.length; i++) {
      var f = cells[i][0];
      var to = cells[i][1];
      if (f[0] !== cu || f[1] !== cv) continue;
      [a, b, c].forEach(function (v) {
        if (done[v]) return;
        done[v] = 1;
        uv.setXY(v, src[v * w] + (to[0] - f[0]) / 16, src[v * w + 1] + (to[1] - f[1]) / 4);
      });
      break;
    }
  }
  uv.needsUpdate = true;
}

// a model's meshes that share a material are drawn as one
function joinParts(parts) {
  var by = {};
  var out = [];
  parts.forEach(function (p) {
    var g = p.geom;
    var key = p.mat.uuid + (g.index ? 'i' : 'n') + Object.keys(g.attributes).sort().join();
    if (!by[key]) {
      by[key] = { mat: p.mat, list: [] };
      out.push(by[key]);
    }
    by[key].list.push(g);
  });
  return out.map(function (e) { return { geom: e.list.length > 1 ? mergeGeometries(e.list, false) : e.list[0], mat: e.mat }; });
}

// the old kit's teal bushes give way to the greener ones of the scenery
var SWAP = { 'nature/plant_bush': 'flora/mk-bush*0.2', 'nature/plant_bushLarge': 'flora/mk-bush*0.3', 'nature/tree_small': 'flora/mk-common-3-lo*0.2' };
// scenery that is too small to be worth a shadow
var GROUND = /^flora\/(flower|fern|sn-stone)/;
// pw/Gondola_Island_10.goods is the goods of Gondola_Island_10_Stocked; pw/ProduceTable_15.goods-Apples those of ProduceTable_15_Apples
var GOODS = /^goods(-(\w+))?$/;

// prev is an earlier load whose models and materials this one adds to
function loadModels(list, progress, done, prev) {
  var loader = new GLTFLoader();
  loader.register(textureFix);
  var mats = prev ? prev.mats : {};
  var models = prev ? prev.models : {};
  progress = progress || function () {};
  var files = {};
  list.forEach(function (ref) {
    var f = parseRef(ref).file;
    (files[f] = files[f] || []).push(ref);
  });
  var names = Object.keys(files);
  var n = 0;
  // Every file of the scenery carries its own copy of a texture, so the copies are told apart by their name and size in
  // the file and the first one stands for all
  function sameTexture(g, src) {
    var a = g.parser.associations.get(src);
    var j = g.parser.json;
    var d = a && j.materials[a.materials];
    var t = d && d.pbrMetallicRoughness.baseColorTexture;
    return t ? d.name + ':' + j.bufferViews[j.images[j.textures[t.index].source].bufferView].byteLength + ':' + src.color.getHex() : '';
  }
  function material(src, kit, tint, g, file) {
    var see = src.transparent || src.opacity < 1;
    var key = kit + '|' + (src.map ? 'map' : tint ? '' : src.name + src.color.getHex()) + (tint || '') + (see ? 't' + src.opacity : '') + (kit === 'flora' && src.map ? sameTexture(g, src) : '');
    if (mats[key]) return mats[key];
    // a model tinted gold or safety yellow is one flat colour, as the golden cart is
    if (FLAT_TINT[tint]) {
      mats[key] = new THREE.MeshLambertMaterial({ color: FLAT_TINT[tint][0], emissive: FLAT_TINT[tint][1] });
      mats[key].name = src.name;
      return mats[key];
    }
    if (src.map && kit !== 'flora') {
      src.map.magFilter = THREE.NearestFilter;
      src.map.minFilter = THREE.NearestFilter;
      src.map.generateMipmaps = false;
      src.map.colorSpace = THREE.SRGBColorSpace;
    }
    var c = tint ? new THREE.Color(parseInt(tint, 16)) : src.map && kit !== 'flora' ? new THREE.Color(1, 1, 1) : src.color;
    // the scenery's leaves a touch warmer and greener, to sit with the bright grass
    if (kit === 'flora' && src.map && !tint && !/^flora\/mk-/.test(file) && /lea|bush|pine|grass/i.test(src.name)) c = c.clone().multiply(new THREE.Color(1.02, 1.1, 0.82));
    var opt = src.map ? { map: src.map, color: c } : { color: c };
    if (src.alphaTest) {
      opt.alphaTest = src.alphaTest;
      opt.side = THREE.DoubleSide;
    }
    if (see) {
      opt.transparent = true;
      opt.opacity = src.opacity;
      opt.depthWrite = false;
    }
    mats[key] = new THREE.MeshLambertMaterial(opt);
    mats[key].name = src.name;
    if (GROUND.test(file)) mats[key].userData.noShadow = true;
    if (/^flora\/mk-/.test(file)) mats[key].userData.flora = true;
    return mats[key];
  }
  var missing = { parts: [], box: { x0: -0.3, x1: 0.3, z0: -0.3, z1: 0.3, y0: 0, h: 0.3 }, gltf: null };
  function one() {
    progress(++n / names.length);
    if (n === names.length) done();
  }
  // what a stocked Pipework fixture has over its empty one is its goods: the triangles of the stocked file that the empty
  // file lacks, one part per product (a run of joined vertices) with a rank for the shelves to empty in
  function goods(empty, full, k) {
    function pos(o) {
      var geom = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      geom.applyMatrix4(o.matrixWorld);
      return geom;
    }
    function find(sc) {
      var out = null;
      sc.updateMatrixWorld(true);
      sc.traverse(function (o) { if (o.isMesh && !out) out = o; });
      return out;
    }
    function key(a, i) {
      return Math.round(a.getX(i) * 1000) + ',' + Math.round(a.getY(i) * 1000) + ',' + Math.round(a.getZ(i) * 1000);
    }
    function mid(a, t) {
      var x = 0;
      var y = 0;
      var z = 0;
      for (var j = 0; j < 3; j++) {
        x += a.getX(t * 3 + j);
        y += a.getY(t * 3 + j);
        z += a.getZ(t * 3 + j);
      }
      return Math.round(x / 3 * 1000) + ',' + Math.round(y / 3 * 1000) + ',' + Math.round(z / 3 * 1000);
    }
    var eo = find(empty.scene);
    var fo = find(full.scene);
    var ea = pos(eo).attributes.position;
    var fg = pos(fo);
    var fa = fg.attributes.position;
    var seen = {};
    var t;
    for (t = 0; t < ea.count / 3; t++) seen[mid(ea, t)] = 1;
    var own = [];
    for (t = 0; t < fa.count / 3; t++) if (!seen[mid(fa, t)]) own.push(t);
    // triangles that share a corner belong to the same product
    var up = {};
    function root(a) {
      while (up[a] !== a) a = up[a];
      return a;
    }
    own.forEach(function (t) {
      var r0 = null;
      for (var j = 0; j < 3; j++) {
        var c = key(fa, t * 3 + j);
        if (up[c] === undefined) up[c] = c;
        var rc = root(c);
        if (r0 === null) r0 = rc;
        else up[rc] = r0;
      }
    });
    var by = {};
    var names = [];
    own.forEach(function (t) {
      var c = root(key(fa, t * 3));
      if (!by[c]) {
        by[c] = [];
        names.push(c);
      }
      by[c].push(t);
    });
    var mat = material(fo.material, 'pw');
    var nm = fg.attributes.normal;
    var uv = fg.attributes.uv;
    return names.map(function (c, i) {
      var ts = by[c];
      var p = new Float32Array(ts.length * 9);
      var n = new Float32Array(ts.length * 9);
      var u = new Float32Array(ts.length * 6);
      ts.forEach(function (t, a) {
        for (var j = 0; j < 3; j++) {
          var v = t * 3 + j;
          p[a * 9 + j * 3] = fa.getX(v) * k;
          p[a * 9 + j * 3 + 1] = fa.getY(v) * k;
          p[a * 9 + j * 3 + 2] = fa.getZ(v) * k;
          n[a * 9 + j * 3] = nm.getX(v);
          n[a * 9 + j * 3 + 1] = nm.getY(v);
          n[a * 9 + j * 3 + 2] = nm.getZ(v);
          u[a * 6 + j * 2] = uv.getX(v);
          u[a * 6 + j * 2 + 1] = uv.getY(v);
        }
      });
      var geom = new THREE.BufferGeometry();
      geom.setAttribute('position', new THREE.BufferAttribute(p, 3));
      geom.setAttribute('normal', new THREE.BufferAttribute(n, 3));
      geom.setAttribute('uv', new THREE.BufferAttribute(u, 2));
      var rk = (i + 1) * 0.6180339887;
      return { geom: geom, mat: mat, u: rk - Math.floor(rk) };
    });
  }
  function make(g, ref, full) {
    var r = parseRef(ref);
    var kit = r.file.split('/')[0];
    var k = (SCALE[kit] || 1) * r.k;
    if (full) {
      models[ref] = { parts: goods(g, full, k), box: { x0: 0, x1: 0, z0: 0, z1: 0, y0: 0, h: 0 }, gltf: null };
      return;
    }
    // the tools lie in the side plane of their file; turned, they face the camera
    var spin = new THREE.Matrix4().makeRotationY(-Math.PI / 2);
    var skinned = false;
    g.scene.traverse(function (o) { if (o.isSkinnedMesh) skinned = true; });
    g.scene.updateMatrixWorld(true);
    var meshes = [];
    var origin = null;
    g.scene.traverse(function (o) {
      if (!o.isMesh) return;
      if (r.part) {
        // a node of several materials loads as a group of meshes; repeated names get a suffix, so this is the first one
        var own = o.name === r.part ? o : o.parent && o.parent.name === r.part ? o.parent : null;
        if (!own || origin && origin !== own) return;
        origin = own;
      } else if (BARE[r.file] && o.parent && o.parent.isMesh) return;
      meshes.push(o);
    });
    var at = new THREE.Matrix4();
    if (origin) at.makeTranslation(-origin.matrixWorld.elements[12], -origin.matrixWorld.elements[13], -origin.matrixWorld.elements[14]);
    var parts = [];
    var box = new THREE.Box3();
    meshes.forEach(function (o) {
      var geom = o.geometry.clone();
      if (!o.isSkinnedMesh) geom.applyMatrix4(new THREE.Matrix4().multiplyMatrices(at, o.matrixWorld));
      ['color', 'tangent', 'uv1', 'uv2'].forEach(function (a) { if (geom.attributes[a]) geom.deleteAttribute(a); });
      var cool = COOLER[r.file] && !r.part ? COOLER[r.file] : null;
      if (r.cells && !cool) recolour(geom, r.cells);
      var tint = null;
      // an empty material name tints the whole model
      (r.mats || []).forEach(function (mt) { if (!mt[0] || mt[0] === o.material.name) tint = mt[1]; });
      if (kit === 'tool') {
        geom.applyMatrix4(spin);
        if (!tint) tint = TOOLTINT[o.material.name] || null;
      }
      geom.computeBoundingBox();
      box.union(geom.boundingBox);
      if (cool) {
        var oc = openCooler(geom, cool);
        if (r.cells) recolour(oc.body, r.cells);
        // glass recoloured blue holds water: a fish tank
        var wet = !!r.cells && r.cells.some(function (c) { return c[0][0] === 3 && c[0][1] === 2; });
        parts.push({ geom: oc.body, mat: material(o.material, kit, tint, g, r.file) }, { geom: oc.glass, mat: wet ? waterMat : glassMat }, { geom: oc.inner, mat: wet ? tankMat : innerMat });
        if (oc.shelf) parts.push({ geom: oc.shelf, mat: shelfMat });
      } else parts.push({ geom: geom, mat: material(o.material, kit, tint, g, r.file) });
    });
    if (r.lay) {
      var turn = new THREE.Matrix4()[r.lay === 'x' ? 'makeRotationX' : 'makeRotationZ'](Math.PI / 2);
      parts.forEach(function (p) { p.geom.applyMatrix4(turn); });
      box.makeEmpty();
      parts.forEach(function (p) {
        p.geom.computeBoundingBox();
        box.union(p.geom.boundingBox);
      });
    }
    // the furniture kit puts its models' corner at the origin; the tools are off centre and float
    var sm = new THREE.Matrix4().makeScale(k, k, k);
    if (kit === 'furn') sm.multiply(new THREE.Matrix4().makeTranslation(-(box.min.x + box.max.x) / 2, 0, -(box.min.z + box.max.z) / 2));
    if (kit === 'tool') sm.multiply(new THREE.Matrix4().makeTranslation(-(box.min.x + box.max.x) / 2, -box.min.y, -(box.min.z + box.max.z) / 2));
    if (!skinned) {
      parts.forEach(function (p) { p.geom.applyMatrix4(sm); });
      box.applyMatrix4(sm);
      parts = joinParts(parts);
    } else box.set(new THREE.Vector3(-0.2, 0, -0.2), new THREE.Vector3(0.2, 0.75, 0.2));
    models[ref] = { parts: parts, box: { x0: box.min.x, x1: box.max.x, z0: box.min.z, z1: box.max.z, y0: box.min.y, h: box.max.y }, gltf: skinned ? g : null };
  }
  names.forEach(function (f) {
    loader.load(BASE + f + '.glb', function (g) {
      var wants = files[f].filter(function (ref) { return GOODS.test(parseRef(ref).part); });
      files[f].forEach(function (ref) { if (wants.indexOf(ref) < 0) make(g, ref); });
      var left = wants.length;
      if (!left) return one();
      wants.forEach(function (ref) {
        var suffix = GOODS.exec(parseRef(ref).part)[2] || 'Stocked';
        loader.load(BASE + f + '_' + suffix + '.glb', function (full) {
          make(g, ref, full);
          if (!--left) one();
        }, undefined, function () {
          console.warn('missing model', f + '_' + suffix);
          if (!--left) one();
        });
      });
    }, undefined, function () {
      console.warn('missing model', f);
      one();
    });
  });
  if (!names.length) setTimeout(done, 0);
  return { mats: mats, models: models, model: function (ref) { return models[SWAP[ref] || ref] || missing; } };
}

// every model the store can show, gathered from the tables
// every model the store can show: the shared tables and the plan of one store type
function modelList(key) {
  var seen = {};
  function walk(v) {
    if (typeof v === 'string') {
      if (v.indexOf('/') > 0) seen[v.replace(/^\w+:/, '')] = 1;
    } else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') Object.keys(v).forEach(function (k) { walk(v[k]); });
  }
  Object.keys(KIND).forEach(function (k) { seen[KIND[k].ref] = 1; });
  var p = PLANS[key];
  walk(p.shell.decor);
  walk(p.areas);
  walk(p.front);
  walk(p.decor);
  walk(p.wing);
  walk(p.models);
  walk(p.carry);
  walk(NATURE);
  walk(LAND.REFS);
  walk(SWAP);
  walk(FLOWERS);
  walk(OVERSTOCK.boxes);
  walk(['food/plate-rectangle*0.55', 'skate/pallet', 'shop/character-employee@5,3>2,2', JAN, 'shop/freezers-standing@13,3>2,2',
    'shop/freezers-standing@13,3>2,1', PARCEL, STAFF]);
  ['shop/floor', 'shop/floor%=d5d5d8', 'shop/cash-register', 'shop/character-employee', 'arcade/cash-register', 'pw/Checkout_Lane_30', 'pw/LaneLight_Pole_01',
    'pw/Basket_Stack_01', 'pw/SelfCheckout_Kiosk_01', 'pw/SelfCheckout_Attendant_01', 'pw/ServiceDesk_20', 'pw/CartCorral_Indoor_20', 'pw/ShoppingCart_Nested_3_01',
    'shop/hand-truck', 'shop/shopping-basket', 'shop/shopping-basket*0.62', 'furn/cardboardBoxClosed', 'furn/cardboardBoxOpen', 'furn/rugDoormat',
    'furn/bench', 'furn/trashcan', 'furn/pottedPlant', 'sub/planter', 'roads/road-straight', 'roads/road-crossing', 'roads/light-square',
    'roads/light-curved', 'roads/construction-fence', 'roads/construction-light', 'roads/construction-barrier', 'roads/construction-cone',
    'roads/dumpster', 'roads/road-sign-street', 'car/taxi', 'car/delivery', 'car/tractor-shovel', 'car/box', 'car/truck-flat',
    'flora/mk-common-3-lo*0.2', 'nature/tree_fat', 'nature/tree_pineRoundC', 'food/bag', 'food/bag-flat', 'nature/flower_redA', 'nature/flower_yellowA', 'nature/flower_purpleA',
    'forest/fence', 'furn/plantSmall2*1.6', 'sub/building-type-a', 'sub/building-type-c', 'sub/building-type-e', 'sub/building-type-h',
    'sub/building-type-k'].forEach(function (r) { seen[r] = 1; });
  CABIN_REFS.forEach(function (r) { seen[r] = 1; });
  HOMES.lots.forEach(function (l) { seen[l.ref] = 1; });
  ['sub/fence', 'roads/road-intersection', 'roads/road-bend'].forEach(function (r) { seen[r] = 1; });
  FOLK.forEach(function (r) { seen[r] = 1; });
  REGS.forEach(function (r) { seen[r.ref] = 1; });
  CARS.forEach(function (r) { seen[r] = 1; });
  // a swapped model is never drawn, so its file is not fetched
  Object.keys(SWAP).forEach(function (r) { delete seen[r]; });
  return Object.keys(seen);
}

// the sim's clock sets the light: dawn from 4:30 to 6:30, day, dusk from 6 to 8 PM and night. Only the light changes, so
// the shadows stay put and need no redraw
var hemi;
var skyDay = new THREE.Color(0xa9d8ee);
var skyNight = new THREE.Color(0x27335c);
var hemiDay = new THREE.Color(0xeef3ff);
var hemiNight = new THREE.Color(0x8fa0d8);
var lampOn = new THREE.Color(0xffe2a0);
var dayT = 60;

function daylight() {
  var h = dayHour();
  if (h >= 6.5 && h < 18) return 1;
  if (h >= 18 && h < 20) return 1 - (h - 18) / 2;
  if (h >= 4.5 && h < 6.5) return (h - 4.5) / 2;
  return 0;
}

// 1 while the store is shut: the interior lights drop to what a night cleaner leaves on
var closedK = 0;

var wash;
function dayStep(dt) {
  dayT += dt;
  var l = daylight();
  var k = l * l * (3 - 2 * l);
  closedK += ((shut() ? 1 : 0) - closedK) * Math.min(1, dt * 1.5);
  // by day a strong warm sun over a softer, slightly cool fill, so shapes and shadows read
  sun.intensity = 0.35 + 2.75 * k;
  hemi.intensity = (1.3 + 0.3 * k) * (1 - 0.6 * closedK);
  hemi.color.copy(hemiNight).lerp(hemiDay, k);
  sheen((sun.intensity + hemi.intensity) / 4.7);
  scene.background.copy(skyNight).lerp(skyDay, k);
  scene.fog.color.copy(scene.background);
  bulbMat.emissive.copy(lampOn).multiplyScalar(1 - k);
  doorMats.concat(glowMats).forEach(function (m) { m.emissive.setScalar((0.3 + 0.7 * (1 - k)) * (1 - 0.9 * closedK)); });
  poolMat.opacity = 0.5 * (1 - k);
  poolMat.visible = k < 0.98;
  washMat.opacity = 0.2 * (1 - k) * (1 - 0.8 * closedK);
  wash.visible = k < 0.98;
  if (openSign) {
    paintOpen(closedK < 0.5);
    openSign.mat.emissive.setScalar(closedK > 0.5 ? 0 : 0.35 + 0.65 * (1 - k));
  }
  waterU.t.value = (dayT * 0.9) % (10 * Math.PI);
  waterU.sun.value = k;
  lifeStep(dt, k);
}

function sceneUp() {
  var dpr = window.devicePixelRatio || 1;
  renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: dpr < 2, powerPreference: 'high-performance' });
  cv.addEventListener('webglcontextrestored', function () { shadowDirty = true; });
  renderer.setPixelRatio(Math.min(2, dpr));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0xa9d8ee);
  scene.fog = new THREE.Fog(0xa9d8ee, 115, 250);
  cam = new THREE.PerspectiveCamera(40, 1, 1, 400);
  hemi = new THREE.HemisphereLight(0xffffff, 0xb4bedc, 2.4);
  scene.add(hemi);
  sun = new THREE.DirectionalLight(0xffeccb, 2.0);
  sun.position.set(-12, 30, 10);
  sun.target.position.set(0, 0, -6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  var sc = sun.shadow.camera;
  sc.left = -22;
  sc.right = 22;
  sc.top = 26;
  sc.bottom = -26;
  sc.near = 2;
  sc.far = 80;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.02;
  scene.add(sun);
  scene.add(sun.target);
  root = new THREE.Group();
  scene.add(root);
}

function resize() {
  var r = cv.getBoundingClientRect();
  cw = Math.max(1, Math.round(r.width));
  ch = Math.max(1, Math.round(r.height));
  if (renderer) renderer.setSize(cw, ch, false);
  if (cam) {
    cam.aspect = cw / ch;
    var dy = IT + (ch - IT - IB) / 2 - ch / 2;
    cam.setViewOffset(cw, ch, 0, -dy, cw, ch);
    cam.updateProjectionMatrix();
  }
  if (barsCv) {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    barsCv.width = Math.round(cw * dpr);
    barsCv.height = Math.round(ch * dpr);
  }
}

function place() {
  var cx = Math.cos(TILT);
  cam.position.set(focus.x + focus.dist * Math.sin(focus.az) * cx, focus.dist * Math.sin(TILT), focus.z + focus.dist * Math.cos(focus.az) * cx);
  cam.near = Math.max(0.5, focus.dist * 0.3);
  cam.far = focus.dist * 4 + 80;
  cam.updateProjectionMatrix();
  cam.lookAt(focus.x, 0, focus.z);
  cam.updateMatrixWorld(true);
}


// the middle of the view stays far enough in that its edges don't run past the dressed ground, so the room to pan grows
// as the camera comes in
function clamp() {
  focus.az = Math.max(-SH.turn, Math.min(SH.turn, focus.az));
  focus.dist = Math.max(SH.zoom[0], Math.min(SH.zoom[1], focus.dist));
  var hw = (focus.dist - 2) * Math.tan(Math.atan(Math.tan(cam.fov * Math.PI / 360) * cw / ch));
  var lim = function (v, lo, hi, m) {
    lo += m;
    hi -= m;
    return lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, v));
  };
  focus.x = lim(focus.x, SH.bounds[0], SH.bounds[1], hw * 0.5);
  focus.z = lim(focus.z, SH.bounds[2], SH.bounds[3], hw * 0.7);
}

function under(sx, sy, out) {
  ndc.set(sx / cw * 2 - 1, -(sy / ch * 2 - 1));
  ray.setFromCamera(ndc, cam);
  return ray.ray.intersectPlane(plane, out);
}

function stepCam(dt) {
  if (!goal) return;
  goal.t += dt;
  var u = Math.min(1, goal.t / goal.d);
  var e = u * u * (3 - 2 * u);
  focus.x = goal.x0 + (goal.x - goal.x0) * e;
  focus.z = goal.z0 + (goal.z - goal.z0) * e;
  focus.dist = goal.k0 + (goal.k - goal.k0) * e;
  if (u >= 1) goal = null;
}

// how far back the camera sits to show `w` units across the screen
function fit(w) {
  var h = Math.atan(Math.tan(cam.fov * Math.PI / 360) * cw / ch);
  return Math.max(SH.zoom[0], Math.min(SH.zoom[1], w / 2 / Math.tan(h) + 2));
}

function flyTo(x, z, dist, secs) {
  var d = Math.hypot(x - focus.x, z - focus.z);
  goal = { x0: focus.x, z0: focus.z, k0: focus.dist, x: x, z: z, k: dist === undefined ? focus.dist : dist, t: 0, d: calm() ? 0.01 : secs || Math.min(1.2, 0.4 + d / 30) };
  return goal.d;
}

function bind() {
  cv.addEventListener('pointerdown', function (e) {
    if (e.isPrimary) {
      ptr = {};
      pinch = null;
      drag = null;
    }
    cv.setPointerCapture(e.pointerId);
    ptr[e.pointerId] = { x: e.clientX, y: e.clientY };
    var ids = Object.keys(ptr);
    goal = null;
    if (ids.length === 1) {
      var r = cv.getBoundingClientRect();
      var g = under(e.clientX - r.left, e.clientY - r.top, new THREE.Vector3());
      drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, g: g, t: performance.now(), moved: false, button: e.button, az: focus.az };
    } else if (ids.length === 2) {
      var a = ptr[ids[0]];
      var b = ptr[ids[1]];
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, k: focus.dist, ang: Math.atan2(b.y - a.y, b.x - a.x), az: focus.az };
      if (drag) drag.moved = true;
    }
  });
  cv.addEventListener('pointermove', function (e) {
    if (!ptr[e.pointerId]) return;
    ptr[e.pointerId] = { x: e.clientX, y: e.clientY };
    var r = cv.getBoundingClientRect();
    if (pinch) {
      var ids = Object.keys(ptr);
      var a = ptr[ids[0]];
      var b = ptr[ids[1]];
      var mx = (a.x + b.x) / 2 - r.left;
      var my = (a.y + b.y) / 2 - r.top;
      var before = under(mx, my, hitA);
      var bx = before ? before.x : focus.x;
      var bz = before ? before.z : focus.z;
      focus.dist = pinch.k * pinch.d / (Math.hypot(a.x - b.x, a.y - b.y) || 1);
      var da = Math.atan2(b.y - a.y, b.x - a.x) - pinch.ang;
      focus.az = pinch.az + Math.atan2(Math.sin(da), Math.cos(da));
      clamp();
      place();
      var after = under(mx, my, hitB);
      if (after) {
        focus.x += bx - after.x;
        focus.z += bz - after.z;
      }
      clamp();
      place();
      return;
    }
    if (!drag || e.pointerId !== drag.id) return;
    if (Math.abs(e.clientX - drag.x0) > 7 || Math.abs(e.clientY - drag.y0) > 7) drag.moved = true;
    if (!drag.moved) return;
    if (drag.button === 2 || e.shiftKey) {
      focus.az = drag.az - (e.clientX - drag.x0) * 0.008;
      clamp();
      place();
      return;
    }
    var p = under(e.clientX - r.left, e.clientY - r.top, hitA);
    if (p && drag.g) {
      focus.x += drag.g.x - p.x;
      focus.z += drag.g.z - p.z;
      clamp();
      place();
    }
  });
  function up(e) {
    delete ptr[e.pointerId];
    var left = Object.keys(ptr);
    if (pinch && left.length < 2) {
      pinch = null;
      var q = ptr[left[0]];
      if (q) {
        var r2 = cv.getBoundingClientRect();
        drag = { id: +left[0], x0: q.x, y0: q.y, g: under(q.x - r2.left, q.y - r2.top, new THREE.Vector3()), t: 0, moved: true, az: focus.az };
      } else drag = null;
      return;
    }
    if (!drag || e.pointerId !== drag.id) return;
    var d = drag;
    drag = null;
    if (!d.moved && performance.now() - d.t < 600 && e.type === 'pointerup') {
      var r = cv.getBoundingClientRect();
      onTap(hit(e.clientX - r.left, e.clientY - r.top));
    }
  }
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);
  cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  cv.addEventListener('wheel', function (e) {
    e.preventDefault();
    var r = cv.getBoundingClientRect();
    var mx = e.clientX - r.left;
    var my = e.clientY - r.top;
    var b = under(mx, my, hitA);
    var bx = b ? b.x : focus.x;
    var bz = b ? b.z : focus.z;
    focus.dist *= Math.exp(e.deltaY * 0.0012);
    clamp();
    place();
    var a = under(mx, my, hitB);
    if (a) {
      focus.x += bx - a.x;
      focus.z += bz - a.z;
    }
    clamp();
    place();
  }, { passive: false });
}

function hit(sx, sy) {
  var g = giftScreen();
  if (g && Math.hypot(g.x - sx, g.y - sy) < GIFT_R) return { kind: 'gift' };
  for (var k = 0; k < regList.length; k++) {
    var rp = regList[k];
    var rc = rp.cust;
    if (!rc || rc.reg !== rp.reg || rc.tipped || !rp.f.obj.visible) continue;
    toScreen(rp.f.obj.position.x, 0.5, rp.f.obj.position.z, sp);
    if (sp.z < 1 && Math.hypot(sp.x - sx, sp.y - sy) < REG_R) return { kind: 'reg', c: rc, x: sp.x, y: sp.y };
  }
  ndc.set(sx / cw * 2 - 1, -(sy / ch * 2 - 1));
  ray.setFromCamera(ndc, cam);
  var h = ray.intersectObjects(picks.filter(function (p) { return p.visible; }), false);
  // in a rush a tap close to a busy till, or on the checkouts, serves faster; with a card or the list open it is a plain tap
  if (rush && !cardId && !sheetOpen) {
    var best = -1;
    var onHall = h.length && h[0].object.userData.id === 'hall';
    var bd = onHall ? HALL_R : TILL_R;
    var near = onHall;
    places.hall.tills.forEach(function (t, i) {
      toScreen(t.till[0], t.till[1] + 0.3, t.till[2], sp);
      var d = Math.hypot(sp.x - sx, sp.y - sy);
      if (d >= bd) return;
      near = true;
      if (!tills[i] || !tills[i].q.length || (tills[i].q[0].v && !tills[i].q[0].here && !tills[i].q[0].timed)) return;
      bd = d;
      best = i;
    });
    // a tap at the checkouts with nobody to serve does nothing, rather than opening the card
    if (best >= 0 || near) return { kind: 'till', i: best };
  }
  if (h.length) return { kind: 'biz', id: h[0].object.userData.id };
  return { kind: 'none' };
}

function mesh(ref, x, z, rot, y) {
  var m = lib.model(ref);
  var g = new THREE.Group();
  m.parts.forEach(function (p) {
    var o = new THREE.Mesh(p.geom, p.mat);
    o.castShadow = true;
    o.receiveShadow = true;
    g.add(o);
  });
  g.position.set(x, (y || 0) - Math.min(0, m.box.y0), z);
  g.rotation.y = rot || 0;
  return g;
}

// Seen from far off a model is drawn as a coarse copy: the corners that fall in the same cell of a grid are joined into
// one, the triangles that collapse go, and each keeps the colour spot of its source triangle. Goods take a coarser grid
// than fixtures. Worked out once per source geometry
var LOD_DIST = 40;
var GOODS_CELL = 0.04;
var FIX_CELL = 0.02;
// trees are big enough that their far copies can be much coarser. Bushes share the leaf material, so the grid follows
// the model's size, or a whole bush falls into a few cells and is gone
var FLORA_CELL = 0.25;
function floraCell(geom) {
  if (!geom.boundingBox) geom.computeBoundingBox();
  var b = geom.boundingBox;
  return Math.min(FLORA_CELL, Math.max(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z) / 18);
}
var lodFar = false;
var noLow = false;
var lowCache = new WeakMap();
function lowOf(geom, LOW_CELL) {
  var all = lowCache.get(geom);
  if (!all) lowCache.set(geom, all = {});
  var low = all[LOW_CELL];
  if (low) return low;
  var pos = geom.attributes.position;
  var uv = geom.attributes.uv;
  var ix = geom.index;
  var n = ix ? ix.count : pos.count;
  var sum = {};
  var ids = [];
  var i;
  for (i = 0; i < n; i++) {
    var v = ix ? ix.getX(i) : i;
    var key = Math.round(pos.getX(v) / LOW_CELL) + ',' + Math.round(pos.getY(v) / LOW_CELL) + ',' + Math.round(pos.getZ(v) / LOW_CELL);
    var c = sum[key] = sum[key] || { x: 0, y: 0, z: 0, n: 0 };
    c.x += pos.getX(v);
    c.y += pos.getY(v);
    c.z += pos.getZ(v);
    c.n++;
    ids.push(key);
  }
  var seen = {};
  var pp = [];
  var tt = [];
  var nn = [];
  for (i = 0; i < n; i += 3) {
    if (ids[i] === ids[i + 1] || ids[i + 1] === ids[i + 2] || ids[i] === ids[i + 2]) continue;
    var tri = [ids[i], ids[i + 1], ids[i + 2]];
    // the facing is part of the key, so the back of a thin model is not taken for a copy of its front
    var a0 = ix ? ix.getX(i) : i;
    var a1 = ix ? ix.getX(i + 1) : i + 1;
    var a2 = ix ? ix.getX(i + 2) : i + 2;
    var ox = (pos.getY(a1) - pos.getY(a0)) * (pos.getZ(a2) - pos.getZ(a0)) - (pos.getZ(a1) - pos.getZ(a0)) * (pos.getY(a2) - pos.getY(a0));
    var oy = (pos.getZ(a1) - pos.getZ(a0)) * (pos.getX(a2) - pos.getX(a0)) - (pos.getX(a1) - pos.getX(a0)) * (pos.getZ(a2) - pos.getZ(a0));
    var oz = (pos.getX(a1) - pos.getX(a0)) * (pos.getY(a2) - pos.getY(a0)) - (pos.getY(a1) - pos.getY(a0)) * (pos.getX(a2) - pos.getX(a0));
    var tk = tri.slice().sort().join('|') + (ox < 0 ? 'x' : '') + (oy < 0 ? 'y' : '') + (oz < 0 ? 'z' : '');
    if (seen[tk]) continue;
    seen[tk] = 1;
    var q = tri.map(function (k) { return [sum[k].x / sum[k].n, sum[k].y / sum[k].n, sum[k].z / sum[k].n]; });
    var ux = q[1][0] - q[0][0];
    var uy = q[1][1] - q[0][1];
    var uz = q[1][2] - q[0][2];
    var wx = q[2][0] - q[0][0];
    var wy = q[2][1] - q[0][1];
    var wz = q[2][2] - q[0][2];
    var nx = uy * wz - uz * wy;
    var ny = uz * wx - ux * wz;
    var nz = ux * wy - uy * wx;
    var l = Math.hypot(nx, ny, nz) || 1;
    // the corner order of the source triangle gives which way it faced
    var order = nx * ox + ny * oy + nz * oz < 0 ? [0, 2, 1] : [0, 1, 2];
    if (order[1] === 2) {
      nx = -nx;
      ny = -ny;
      nz = -nz;
    }
    order.forEach(function (j) {
      pp.push(q[j][0], q[j][1], q[j][2]);
      nn.push(nx / l, ny / l, nz / l);
      tt.push(uv ? uv.getX(a0) : 0, uv ? uv.getY(a0) : 0);
    });
  }
  var g = new THREE.BufferGeometry();
  // too little saved: keep the model
  if (pp.length / 9 > n / 3 * 0.7) {
    g = geom.index ? geom.toNonIndexed() : geom.clone();
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    ['color', 'tangent', 'uv1', 'uv2'].forEach(function (k) { if (g.attributes[k]) g.deleteAttribute(k); });
    if (!g.attributes.normal) g.computeVertexNormals();
  } else {
    g.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(tt, 2));
  }
  all[LOW_CELL] = g;
  return g;
}

var lodQ = [];

// builds the far copy of one merged mesh and swaps it in
function lodBuild(j) {
  var o = j.o;
  var low = j.low;
  var mk = function (d) { return d.g.clone().applyMatrix4(d.m); };
  var lo;
  if (j.ord) {
    lo = new THREE.Mesh(mergeGeometries(j.ord.map(function (i) { return mk(low[i]); }), false), o.material);
    var lc = [0];
    j.ord.forEach(function (i) { lc.push(lc[lc.length - 1] + low[i].g.attributes.position.count); });
    lo.userData.shelf = { rank: o.userData.shelf.rank, cum: lc };
    var at = o.userData.shelf.cum.indexOf(o.geometry.drawRange.count);
    if (at >= 0) lo.geometry.setDrawRange(0, lc[at]);
  } else {
    lo = new THREE.Mesh(mergeGeometries(low.map(mk), false), o.material);
    // a model that barely shrinks stays as it is
    var tris = function (m) { return (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3; };
    var bytes = function (m) { var a = m.geometry.attributes; return Object.keys(a).reduce(function (t, n) { return t + a[n].array.byteLength; }, 0); };
    if (tris(lo) > tris(o) * 0.8 || bytes(lo) >= bytes(o)) {
      lo.geometry.dispose();
      return;
    }
  }
  if (o.userData.m0) lo.userData.m0 = o.userData.m0;
  o.userData.lod = 'hi';
  lo.userData.lod = 'lo';
  o.visible = !lodFar;
  lo.visible = lodFar;
  lo.castShadow = o.castShadow;
  lo.receiveShadow = true;
  j.g.add(lo);
  swapped = true;
  // the detailed mesh is not drawn while the view is far; its buffers go back up if the camera comes in
  if (lodFar) o.geometry.dispose();
}

var swapped = false;

function lodStep() {
  var t = performance.now();
  while (lodQ.length && performance.now() - t < 4) {
    var j = lodQ.shift();
    var top = j.o;
    while (top.parent) top = top.parent;
    if (top === scene) lodBuild(j);
  }
  // one shadow redraw when the last far copy is in, not one per swap
  if (swapped && !lodQ.length) {
    swapped = false;
    if (lodFar) shadowDirty = true;
  }
}

// fixed pieces are merged into one mesh per material, so a row of the mall is a few draw calls
function Batch() {
  var sets = {};
  var mtx = new THREE.Matrix4();
  var q = new THREE.Quaternion();
  var up = new THREE.Vector3(0, 1, 0);
  var one = new THREE.Vector3(1, 1, 1);
  // goods carry a rank from 0 to 1: a department draws the ones below how full its shelves are. A rank of -1 stays
  // on the shelf whatever the stock
  function put(geom, mat, x, y, z, rot, k, rank) {
    var goods = rank !== undefined;
    var key = mat.uuid + (geom.index ? 'i' : 'n') + Object.keys(geom.attributes).sort().join() + (goods ? 'g' : '');
    if (!sets[key]) sets[key] = { mat: mat, list: [], goods: goods, rank: [], low: mat === vcMat || noLow ? null : [] };
    q.setFromAxisAngle(up, rot || 0);
    mtx.compose(new THREE.Vector3(x, y, z), q, k ? new THREE.Vector3(k, k, k) : one);
    sets[key].list.push(geom.clone().applyMatrix4(mtx));
    if (goods) sets[key].rank.push(rank);
    if (sets[key].low) sets[key].low.push({ g: lowOf(geom, goods ? GOODS_CELL : mat.userData.flora ? floraCell(geom) : FIX_CELL), m: mtx.clone() });
  }
  this.sets = sets;
  // where each model stands and the way it faces, kept so an icon can be framed on and turned to the piece itself
  var fp = [];
  function note(ref, x, z, rot, k, y) {
    var b = lib.model(ref).box;
    if (b.x1 <= b.x0) return;
    k = k || 1;
    y = y || 0;
    var c = rotY((b.x0 + b.x1) / 2 * k, (b.z0 + b.z1) / 2 * k, rot || 0);
    var w = (b.x1 - b.x0) * k;
    var d = (b.z1 - b.z0) * k;
    var a = w * d * (b.h * k > 0.3 ? 1 : 0.2);
    var cn = [[b.x0, b.z0], [b.x1, b.z0], [b.x1, b.z1], [b.x0, b.z1]].map(function (q) {
      var o = rotY(q[0] * k, q[1] * k, rot || 0);
      return [x + o[0], z + o[1]];
    });
    fp.push([x + c[0], z + c[1], Math.hypot(w, d) / 2, y + b.y0 * k, y + b.h * k, a * Math.sin(rot || 0), a * Math.cos(rot || 0), cn]);
  }
  this.fp = fp;
  this.add = function (ref, x, z, rot, y, skip) {
    var m = lib.model(ref);
    note(ref, x, z, rot, 1, (y || 0) - Math.min(0, m.box.y0));
    m.parts.forEach(function (p) { if (p.mat !== skip) put(p.geom, p.mat, x, (y || 0) - Math.min(0, m.box.y0), z, rot); });
  };
  this.model = function (ref, x, y, z, rot, k) {
    note(ref, x, z, rot, k, y);
    lib.model(ref).parts.forEach(function (p) { put(p.geom, p.mat, x, y, z, rot, k); });
  };
  this.plane = function (mat, w, h, x, y, z, rot, rank) {
    var g = new THREE.PlaneGeometry(w, h);
    put(g, mat, x, y, z, rot, 0, rank);
  };
  this.raw = function (ref, x, z, rot, y, k, rank) {
    if (rank === undefined) note(ref, x, z, rot, k, y);
    lib.model(ref).parts.forEach(function (p) { put(p.geom, p.mat, x, y, z, rot, k, rank === undefined ? -1 : rank); });
  };
  // the goods of a stocked Pipework fixture, each product at its own rank shifted by salt
  this.pile = function (ref, x, z, rot, y, salt) {
    lib.model(ref).parts.forEach(function (p) {
      var r = p.u + salt;
      put(p.geom, p.mat, x, y || 0, z, rot, 0, r - Math.floor(r));
    });
  };
  this.take = function (o) {
    fp.push.apply(fp, o.fp);
    Object.keys(o.sets).forEach(function (key) {
      var from = o.sets[key];
      if (!sets[key]) sets[key] = { mat: from.mat, list: [], rank: [], low: from.low ? [] : null };
      sets[key].goods = from.goods;
      sets[key].list = sets[key].list.concat(from.list);
      sets[key].rank = sets[key].rank.concat(from.rank);
      sets[key].low = sets[key].low && from.low ? sets[key].low.concat(from.low) : null;
    });
  };
  // a flat slab of one colour, for paving, asphalt and paint
  this.slab = function (mat, x0, x1, z0, z1, y, h) {
    var g = new THREE.BoxGeometry(x1 - x0, h || 0.02, z1 - z0);
    g.deleteAttribute('uv');
    put(g, dye(g, mat), (x0 + x1) / 2, (y || 0) - (h || 0.02) / 2, (z0 + z1) / 2, 0);
  };
  // a box of one colour with no texture, from y0 up to y1
  this.block = function (mat, x0, x1, z0, z1, y0, y1) {
    var g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
    g.deleteAttribute('uv');
    put(g, dye(g, mat), (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, 0);
  };
  // any flat geometry, lying at height y
  this.geom = function (g, mat, y) {
    put(g, mat.userData.flat ? dye(g, mat) : mat, 0, y, 0, 0);
  };
  this.bulb = function (x, y, z) {
    put(bulbGeo, bulbMat, x, y, z, 0);
  };
  this.pool = function (x, z) {
    put(poolGeo, poolMat, x, 0.07, z, 0);
  };
  this.group = function (shadow) {
    var g = new THREE.Group();
    if (fp.length) g.userData.fp = fp.slice();
    Object.keys(sets).forEach(function (k) {
      var list = sets[k].list;
      var o;
      var job = { low: sets[k].low && sets[k].low.slice(), g: g };
      if (sets[k].goods) {
        // lowest rank first, so the mesh can draw just the first part of its index
        var ord = list.map(function (x, i) { return i; }).sort(function (a, c) { return sets[k].rank[a] - sets[k].rank[c]; });
        var cum = [0];
        list = ord.map(function (i) {
          cum.push(cum[cum.length - 1] + (list[i].index ? list[i].index.count : list[i].attributes.position.count));
          return list[i];
        });
        o = new THREE.Mesh(mergeGeometries(list, false), sets[k].mat);
        var rk = ord.map(function (i) { return sets[k].rank[i]; });
        o.userData.shelf = { rank: rk, cum: cum };
        job.ord = ord;
      } else {
        o = new THREE.Mesh(mergeGeometries(list, false), sets[k].mat);
      }
      o.castShadow = shadow !== false && !sets[k].goods && !sets[k].mat.transparent && !sets[k].mat.userData.noShadow && sets[k].mat !== poolMat && sets[k].mat !== bulbMat && sets[k].mat !== innerMat;
      o.receiveShadow = true;
      g.add(o);
      // the far copy is built later, a little each frame, so the detailed one is all a switch has to wait for
      if (sets[k].low) {
        job.o = o;
        lodQ.push(job);
      }
    });
    return g;
  };
}

// draws the goods whose rank is below how full the shelves are. The sim's fill is read off window, since this module
// has a function of that name
function shelve(g, f) {
  g.traverse(function (o) {
    var sh = o.userData.shelf;
    if (!sh) return;
    var lo = 0;
    var hi = sh.rank.length;
    while (lo < hi) {
      var mid = (lo + hi) >> 1;
      if (sh.rank[mid] < f) lo = mid + 1;
      else hi = mid;
    }
    if (o.geometry.drawRange.count !== sh.cum[lo]) o.geometry.setDrawRange(0, sh.cum[lo]);
  });
}

function shelves(s) {
  var f = window.fill[s.id];
  if (f === s.stocked) return;
  s.stocked = f;
  if (s.merged) shelve(s.merged, f);
  s.pcs.forEach(function (pc) { if (pc && pc.gb) shelve(pc.gb, f); });
}

var bulbMat = new THREE.MeshLambertMaterial({ color: 0xfff3d0, emissive: 0x000000 });
var bulbGeo = new THREE.SphereGeometry(0.09, 8, 6);
function fade() {
  var c = document.createElement('canvas');
  c.width = c.height = 64;
  var x = c.getContext('2d');
  var g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}
var poolMat = new THREE.MeshBasicMaterial({ color: 0xffc870, map: fade(), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
var poolGeo = new THREE.PlaneGeometry(2.8, 2.8).rotateX(-Math.PI / 2);
poolGeo.deleteAttribute('normal');
// the store floor is lit evenly at night: the roof is cut away, so pools of light under no visible lamp read as stains
var washMat = new THREE.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
var LAMP = { 'roads/light-curved': [1.9, -0.55], 'roads/light-square': [1.72, -0.58] };

// a street lamp, and the bulb under the end of its arm
function lamp(b, ref, x, z, rot) {
  b.add(ref, x, z, rot);
  var l = LAMP[ref];
  b.bulb(x + l[1] * Math.sin(rot), l[0], z + l[1] * Math.cos(rot));
  b.pool(x + l[1] * Math.sin(rot), z + l[1] * Math.cos(rot));
}

var MAT = {};
function flat(c) {
  if (!MAT[c]) {
    MAT[c] = new THREE.MeshLambertMaterial({ color: c });
    MAT[c].userData.flat = true;
  }
  return MAT[c];
}

// plain colours in a batch share one material, the colour carried by each vertex, so a lot of colours is one draw call
var vcMat = new THREE.MeshLambertMaterial({ vertexColors: true });
function dye(g, mat) {
  if (!mat.userData.flat) return mat;
  var n = g.attributes.position.count;
  var a = new Float32Array(n * 3);
  for (var i = 0; i < n; i++) mat.color.toArray(a, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return vcMat;
}
var GRASS = 0x8acb58;
var PAVE = 0xd9d3c7;
var ASPHALT = 0x5b5e66;
var GRAVEL = 0xa39886;
var PAINT = 0xf4f2ea;

function floors(b, ref, x0, x1, z0, z1) {
  for (var x = x0 + 0.5; x < x1; x++) for (var z = z0 + 0.5; z < z1; z++) b.add(ref, x, z, 0);
}

var FACE = { s: 0, b: Math.PI / 2, n: Math.PI, k: -Math.PI / 2 };
// the way a fixture faces: a letter, or an angle in radians
function faceRot(f) {
  return typeof f === 'number' ? f : FACE[f];
}

function figure(ref, clip) {
  var m = lib.model(ref);
  var g = new THREE.Group();
  if (!m.gltf) return { obj: g, mixer: null, acts: {}, cur: null };
  var obj = clone(m.gltf.scene);
  var cells = parseRef(ref).cells;
  obj.traverse(function (o) {
    if (!o.isMesh) return;
    if (cells) {
      o.geometry = o.geometry.clone();
      recolour(o.geometry, cells);
    }
    o.material = m.parts[0].mat;
    o.castShadow = false;
  });
  g.add(obj);
  var f = { obj: g, mixer: new THREE.AnimationMixer(obj), acts: {}, cur: null, ref: ref };
  ['idle', 'walk', 'pick-up', 'sit'].forEach(function (c) {
    var a = THREE.AnimationClip.findByName(m.gltf.animations, c);
    if (a) f.acts[c] = f.mixer.clipAction(a);
  });
  act(f, clip || 'idle', 0);
  f.mixer.update(0);
  return f;
}

// staff stand on the same soft blob as shoppers; every blob but the stockers' is one instance of a single mesh
var figs = [];
var blobs;
var blobM = new THREE.Matrix4();
var blobP = new THREE.Vector3();
var blobS = new THREE.Vector3();
function crew(ref, clip) {
  var f = figure(ref, clip);
  figs.push(f.obj);
  return f;
}

function blobsStep() {
  var n = 0;
  for (var i = 0; i < figs.length && n < 256; i++) {
    var o = figs[i];
    var p = o;
    while (p.parent && p.visible) p = p.parent;
    if (!p.isScene || !o.visible) continue;
    o.getWorldPosition(blobP);
    blobM.makeRotationX(-Math.PI / 2).setPosition(blobP.x, 0.035, blobP.z);
    if (o.scale.x !== 1) blobM.scale(blobS.setScalar(o.scale.x));
    blobs.setMatrixAt(n++, blobM);
  }
  blobs.count = n;
  blobs.instanceMatrix.needsUpdate = true;
}

function act(f, name, fade) {
  var a = f.acts[name];
  if (!a || f.cur === a) return;
  a.reset().play();
  if (f.cur && fade) {
    a.crossFadeFrom(f.cur, fade, false);
  } else if (f.cur) f.cur.stop();
  f.cur = a;
}


function rotY(x, z, r) {
  var c = Math.cos(r);
  var s = Math.sin(r);
  return [x * c + z * s, -x * s + z * c];
}

// only round things are piled two deep; everything else is one layer. Heavy models are capped per section
var HEAP = { can: 1, apple: 1, orange: 1, lemon: 1, tomato: 1, onion: 1, coconut: 1, pear: 1, paprika: 1, avocado: 1, 'pumpkin-basic': 1, mushroom: 1 };
var CAP = { watermelon: 4, grapes: 6, pineapple: 8, cheese: 4, strawberry: 4, can: 12, 'soda-bottle': 16, lollypop: 12, popsicle: 16, mussel: 16,
  'vehicle-suv': 2, 'vehicle-racer': 2, 'vehicle-truck': 2, 'vehicle-monster-truck': 2, 'vehicle-speedster': 2, 'vehicle-vintage-racer': 2,
  'train-locomotive': 2, 'train-wagon': 2, 'train-tender': 2, 'cake-birthday': 1, cake: 1, pie: 1, turkey: 1, 'whole-ham': 2, broccoli: 6,
  cauliflower: 6, cabbage: 6, 'animal-fish': 3, 'tent-canvas': 1, 'resource-planks': 2, barrel: 4, workbench: 1,
  'kart-oobi': 1, snowman: 2, reindeer: 2, nutcracker: 4, 'wheel-default': 6, 'wheel-dark': 6, 'wheel-racing': 6, cone: 6, lantern: 4 };

function base(ref) {
  return parseRef(ref.replace(/^\w+:/, '')).file.split('/')[1];
}

// A few goods are built from several models: berries on a tray, bananas as a hand
function composite(ref) {
  var m = /^(\w+):(.+)$/.exec(ref);
  if (!m) return null;
  if (m[1] === 'flat') {
    var tray = 'food/plate-rectangle*0.55';
    var tb = lib.model(tray).box;
    var out = [[tray, 0, 0, 0, 0, 1]];
    var b = lib.model(m[2]).box;
    var step = (b.x1 - b.x0) * 0.95;
    for (var i = -0.5; i <= 0.5; i++) for (var j = -0.5; j <= 0.5; j++) out.push([m[2], i * step, j * step, i * 0.7 + j, tb.h - tb.y0 - 0.01, 1]);
    return { parts: out, box: { x0: tb.x0, x1: tb.x1, z0: tb.z0, z1: tb.z1, y0: 0, h: tb.h - tb.y0 + b.h - b.y0 } };
  }
  // a hand of four bananas fanned out from one stem
  var bb = lib.model(m[2]).box;
  var parts = [];
  var hb = { x0: 9, x1: -9, z0: 9, z1: -9, y0: 0, h: bb.h - bb.y0 };
  for (var k = 0; k < 4; k++) {
    var px = (k - 1.5) * 0.05;
    var pr = (k - 1.5) * 0.35;
    parts.push([m[2], px, 0, pr, 0, 1]);
    [[bb.x0, bb.z0], [bb.x1, bb.z0], [bb.x0, bb.z1], [bb.x1, bb.z1]].forEach(function (q) {
      var p = rotY(q[0], q[1], pr);
      hb.x0 = Math.min(hb.x0, px + p[0]);
      hb.x1 = Math.max(hb.x1, px + p[0]);
      hb.z0 = Math.min(hb.z0, p[1]);
      hb.z1 = Math.max(hb.z1, p[1]);
    });
  }
  return { parts: parts, box: hb };
}

var item = 0;

// Goods on a flat surface: as many of one item as fit in the rectangle x0..x1, z0..z1 (in the fixture's own frame,
// front toward +z), at height y. Round produce gets a second layer in the hollows of the first. Long items are turned
// if more of them fit that way, and an item too tall for its shelf or too big for its section is shrunk to fit
function fill(out, ref, x0, x1, z0, z1, y, heap, room) {
  var comp = composite(ref);
  var b = comp ? comp.box : lib.model(ref).box;
  var name = base(ref);
  var k = 1;
  if (room && b.h - b.y0 > room) k = room / (b.h - b.y0);
  var w = (b.x1 - b.x0) * k;
  var d = (b.z1 - b.z0) * k;
  var gap = heap ? 0.004 : 0.012;
  function fit(a, c) {
    return [Math.floor((x1 - x0 + gap) / (a + gap)), Math.floor((z1 - z0 + gap) / (c + gap))];
  }
  var s = fit(w, d);
  var t = fit(d, w);
  var turn = t[0] * t[1] > s[0] * s[1];
  var n = turn ? t : s;
  if (n[0] < 1 || n[1] < 1) {
    // bigger than the section either way: one, shrunk to fit
    var f = Math.min((x1 - x0) / w, (z1 - z0) / d);
    k *= f;
    w *= f;
    d *= f;
    n = [1, 1];
    turn = false;
  }
  var cap = CAP[name] || 10;
  while (n[0] * n[1] > cap) {
    if (n[0] >= n[1]) n[0]--;
    else n[1]--;
  }
  var iw = turn ? d : w;
  var id = turn ? w : d;
  var ax = x0 + (x1 - x0 - n[0] * iw - (n[0] - 1) * gap) / 2;
  var az = z0 + (z1 - z0 - n[1] * id - (n[1] - 1) * gap) / 2;
  // the item's own middle is not always its origin
  var c = turn ? rotY((b.x0 + b.x1) / 2 * k, (b.z0 + b.z1) / 2 * k, Math.PI / 2) : [(b.x0 + b.x1) / 2 * k, (b.z0 + b.z1) / 2 * k];
  var r = turn ? Math.PI / 2 : 0;
  var count = 0;
  // every item is numbered, and a piled item carries its layer, so a department can take whole items off its shelves
  function put(x, z, yy, rr, layer) {
    var num = item++;
    if (!comp) {
      out.push([ref, x, z, rr, yy, k, num, layer]);
      return;
    }
    comp.parts.forEach(function (p) {
      var q = rotY(p[1] * k, p[2] * k, rr);
      out.push([p[0], x + q[0], z + q[1], rr + p[3], yy + p[4] * k, k * p[5], num, layer]);
    });
  }
  var piled = heap && HEAP[name];
  for (var i = 0; i < n[0] && count < cap; i++) {
    for (var j = 0; j < n[1] && count < cap; j++) {
      put(ax + iw / 2 + i * (iw + gap) - c[0], az + id / 2 + j * (id + gap) - c[1], y, r, piled ? 0 : undefined);
      count++;
    }
  }
  if (!piled) return;
  var h = (b.h - b.y0) * k * 0.55;
  for (var i2 = 0; i2 < n[0] - 1 && count < cap * 1.6; i2++) {
    for (var j2 = 0; j2 < Math.max(1, n[1] - 1) && count < cap * 1.6; j2++) {
      var dz = n[1] > 1 ? id / 2 + gap / 2 : 0;
      put(ax + iw + i2 * (iw + gap) + gap / 2 - c[0], az + id / 2 + dz + j2 * (id + gap) - c[1], y + h, r + 0.6, 1);
      count++;
    }
  }
}

// the goods a fixture is stocked with, in its own frame. Shelves and coolers take [top, bottom] for a face, or a list
// of those for sections side by side; two-faced shelves take one face for each side. Tables, crates, pallets and
// chests take a list of goods, one per section across the top
function stock(kd, goods, out) {
  if (!goods) return;
  if (kd.none) {
    var ob = OVERSTOCK[goods];
    fill(out, ob[0], kd.x[0], kd.x[1], kd.z[0], kd.z[1], kd.top, false);
    var hb = lib.model(ob[0]).box;
    var layer = out.length;
    for (var o = 0; o < layer; o++) if (o % 3 !== 2) out.push([out[o][0], out[o][1], out[o][2], out[o][3] + 0.1, kd.top + hb.h - hb.y0 + 0.002, out[o][5]]);
    return;
  }
  if (kd.rows) {
    var faces = !kd.two ? [goods] : typeof goods[0] === 'string' ? [goods, goods] : [goods[0], goods[1] || goods[0]];
    faces.forEach(function (face, si) {
      var sd = si === 0 ? 1 : -1;
      var secs = typeof face[0] === 'string' ? [face] : face;
      var w = (kd.x[1] - kd.x[0]) / secs.length;
      secs.forEach(function (g, gi) {
        kd.rows.forEach(function (y, ri) {
          var top = ri === kd.rows.length - 1;
          var room = top ? (kd.ref === 'shop/freezers-standing' ? 0.32 : 0.3) : kd.rows[ri + 1] - y - 0.05;
          var ref = g[kd.rows.length - 1 - ri];
          var part = [];
          var za = sd > 0 ? kd.z[0] : -kd.z[1];
          var zb = sd > 0 ? kd.z[1] : -kd.z[0];
          fill(part, ref, kd.x[0] + gi * w + 0.01, kd.x[0] + (gi + 1) * w - 0.01, za, zb, y, false, room);
          part.forEach(function (p) {
            if (sd < 0) p[3] += Math.PI;
            out.push(p);
          });
        });
      });
    });
    return;
  }
  var n = goods.length;
  var sw = (kd.x[1] - kd.x[0]) / n;
  goods.forEach(function (ref, i) {
    fill(out, ref, kd.x[0] + i * sw + 0.01, kd.x[0] + (i + 1) * sw - 0.01, kd.z[0], kd.z[1], kd.top, !kd.flat, kd.flat ? 0.2 : 0.3);
  });
}

// a TV's picture: a bright canvas just in front of its screen, lit day and night
var screenMat = (function () {
  var c = document.createElement('canvas');
  c.width = 64;
  c.height = 40;
  var x = c.getContext('2d');
  var g = x.createLinearGradient(0, 0, 0, 40);
  g.addColorStop(0, '#6fc3ff');
  g.addColorStop(0.6, '#bfe8ff');
  g.addColorStop(0.61, '#69c25a');
  g.addColorStop(1, '#3e8f3a');
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 40);
  x.fillStyle = '#ffe27a';
  x.beginPath();
  x.arc(48, 11, 6, 0, 7);
  x.fill();
  var t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({ map: t });
})();

// where an item goes when the shelves empty: the golden ratio spreads neighbours apart, and each fixture starts its
// sequence somewhere else. A piled item's rank keeps the second layer after the first, so nothing is left floating
function shelfRank(k, fx, num, layer) {
  var r = (num + 1) * 0.6180339887 + k * 0.37 + Math.abs(fx[1]) * 3.7 + Math.abs(fx[2]) * 5.3;
  r -= Math.floor(r);
  return layer === undefined ? r : (layer + r) / 2;
}

// one fixture (or a row of n alike) with its goods, merged into a batch, the places shoppers stand to look at it and
// its footprint. Placed in world coordinates by the middle of its footprint; its front faces `fx[3]`
function fixture(fx, k) {
  item = 0;
  var b = new Batch();
  var kd = KIND[fx[0]];
  var ref = kd ? kd.ref : fx[0];
  var box = lib.model(ref).box;
  var rot = faceRot(fx[3]);
  var copies = fx[6] || 1;
  var width = box.x1 - box.x0;
  var depth = box.z1 - box.z0;
  var sn = Math.sin(rot);
  var cs = Math.cos(rot);
  var spots = [];
  var c = rotY((box.x0 + box.x1) / 2, (box.z0 + box.z1) / 2, rot);
  for (var ci = 0; ci < copies; ci++) {
    var off = (ci - (copies - 1) / 2) * width;
    var wx = fx[1] + cs * off;
    var wz = fx[2] - sn * off;
    var ox = wx - c[0];
    var oz = wz - c[1];
    b.add(ref, ox, oz, rot, 0, kd && kd.open ? glassMat : null);
    var goods = [];
    if (kd) stock(kd, copies > 1 ? fx[4] && fx[4][ci] : fx[4], goods);
    (fx[5] || []).forEach(function (e) { goods.push(e.slice(0, 5).concat([e[5] || 1, item++])); });
    // goods are given by the height of the surface they stand on
    goods.forEach(function (g) {
      var p = rotY(g[1], g[2], rot);
      var gk = g[5] || 1;
      var gb = lib.model(g[0]).box;
      var rk = kd && kd.none || fx[7] === 'staff' ? -1 : shelfRank(k, fx, g[6], g[7]);
      b.raw(g[0], ox + p[0], oz + p[1], rot + g[3], g[4] - gb.y0 * gk, gk, rk);
      if (g[0].indexOf('televisionModern') >= 0) {
        var sp = rotY(g[1], g[2] + gb.z1 * gk + 0.004, rot);
        b.plane(screenMat, (gb.x1 - gb.x0) * gk * 0.86, (gb.h - gb.y0) * gk * 0.62, ox + sp[0], g[4] + (gb.h - gb.y0) * gk * 0.58, oz + sp[1], rot + g[3], rk);
      }
    });
    if (kd && kd.none || fx[7] === 'staff') continue;
    var st = depth / 2 + 0.28;
    spots.push({ at: [wx + sn * st, wz + cs * st], face: rot + Math.PI });
    if (kd && kd.two) spots.push({ at: [wx - sn * st, wz - cs * st], face: rot });
  }
  return { b: b, spots: spots, foot: [{ x: fx[1], z: fx[2], hw: width * copies / 2, hd: depth / 2, a: rot }] };
}

var WOODMAT;
var PLANKMAT;
var CARPET;
var VINYL;
var ROOMMAT = {};

function tiled(c, unit) {
  var t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1 / unit, 1 / unit);
  t.anisotropy = 4;
  return new THREE.MeshLambertMaterial({ map: t });
}

// floor finishes for the patches: a colour, wood boards, vinyl or carpet
function finishMat(f) {
  if (typeof f === 'number') return flat(f);
  if (f === 'wood') {
    if (!WOODMAT) {
      var wc = document.createElement('canvas');
      wc.width = wc.height = 256;
      var g = wc.getContext('2d');
      g.fillStyle = '#9a5a36';
      g.fillRect(0, 0, 256, 256);
      for (var r = 0; r < 4; r++) {
        for (var q = 0; q < 2; q++) {
          var sh = 188 + ((r * 7 + q * 13) % 5) * 4;
          g.fillStyle = 'rgb(' + sh + ',' + (sh - 68) + ',' + (sh - 112) + ')';
          g.fillRect(((q * 128 + (r % 2) * 64) % 256) + 2, r * 64 + 2, 124, 60);
        }
      }
      WOODMAT = tiled(wc, 2);
    }
    return WOODMAT;
  }
  // wide boards of pale pine with a warm grain, the lodge's floor
  if (f === 'lodge') {
    if (!ROOMMAT.lodge) {
      var lc = document.createElement('canvas');
      lc.width = lc.height = 256;
      var lg = lc.getContext('2d');
      for (var lr = 0; lr < 6; lr++) {
        var lt = 226 + ((lr * 7) % 3) * 5;
        lg.fillStyle = 'rgb(' + lt + ',' + (lt - 30) + ',' + (lt - 78) + ')';
        lg.fillRect(0, lr * 43, 256, 43);
        lg.fillStyle = 'rgba(110,70,30,0.4)';
        lg.fillRect(0, lr * 43, 256, 2);
        lg.fillRect(((lr * 83) % 190) + 24, lr * 43, 2, 43);
        lg.fillStyle = 'rgba(150,100,50,0.18)';
        lg.fillRect(20 + lr * 9, lr * 43 + 18, 120, 2);
      }
      ROOMMAT.lodge = tiled(lc, 3);
    }
    return ROOMMAT.lodge;
  }
  // wide boards of warm walnut with cream knots, the alpine lodge's floor
  if (f === 'cabin') {
    if (!ROOMMAT.cabin) {
      var cc = document.createElement('canvas');
      cc.width = cc.height = 256;
      var cg = cc.getContext('2d');
      for (var cr = 0; cr < 6; cr++) {
        var ct = 196 + ((cr * 7) % 3) * 6;
        cg.fillStyle = 'rgb(' + ct + ',' + (ct - 62) + ',' + (ct - 112) + ')';
        cg.fillRect(0, cr * 43, 256, 43);
        cg.fillStyle = 'rgba(70,30,12,0.45)';
        cg.fillRect(0, cr * 43, 256, 2);
        cg.fillRect(((cr * 71) % 190) + 30, cr * 43, 2, 43);
        cg.fillStyle = 'rgba(120,60,28,0.2)';
        cg.fillRect(16 + cr * 11, cr * 43 + 16, 110, 2);
      }
      ROOMMAT.cabin = tiled(cc, 3);
    }
    return ROOMMAT.cabin;
  }
  // long light boards laid end to end, the pet store's one floor
  if (f === 'planks') {
    if (!PLANKMAT) {
      var pc = document.createElement('canvas');
      pc.width = pc.height = 256;
      var pg = pc.getContext('2d');
      for (var pr = 0; pr < 8; pr++) {
        var pt = 214 + ((pr * 5) % 4) * 4;
        pg.fillStyle = 'rgb(' + pt + ',' + (pt - 38) + ',' + (pt - 92) + ')';
        pg.fillRect(0, pr * 32, 256, 32);
        pg.fillStyle = 'rgba(120,80,40,0.35)';
        pg.fillRect(0, pr * 32, 256, 2);
        pg.fillRect(((pr * 97) % 200) + 20, pr * 32, 2, 32);
      }
      PLANKMAT = tiled(pc, 3);
    }
    return PLANKMAT;
  }
  if (f === 'vinyl') {
    if (!VINYL) {
      var vc = document.createElement('canvas');
      vc.width = vc.height = 128;
      var v = vc.getContext('2d');
      v.fillStyle = '#dfe8d0';
      v.fillRect(0, 0, 128, 128);
      v.fillStyle = '#c5d6b6';
      v.fillRect(0, 0, 64, 64);
      v.fillRect(64, 64, 64, 64);
      VINYL = tiled(vc, 1.4);
    }
    return VINYL;
  }
  if (f === 'quarry' || f === 'checker' || f === 'redtile' || f === 'greentile' || f === 'amber' || f === 'cream' || f === 'quarrybw' || f === 'quarryslate' || f === 'dinerrc' || f === 'toycheck') {
    if (!ROOMMAT[f]) {
      var tc = document.createElement('canvas');
      tc.width = tc.height = 128;
      var t = tc.getContext('2d');
      var pair = { quarry: ['#8e4a32', '#7b3d29'], checker: ['#f6efdf', '#6fbdb3'], redtile: ['#f6efdf', '#d4574d'], greentile: ['#f6efdf', '#7db36b'], amber: ['#f6efdf', '#e6b04a'], cream: ['#efe5cf', '#e9dec6'], quarrybw: ['#f1eee6', '#33353b'], quarryslate: ['#8a909c', '#767c88'], dinerrc: ['#f3e8d0', '#cc8478'], toycheck: ['#fbf1de', '#c3d3ec'] }[f];
      t.fillStyle = pair[0];
      t.fillRect(0, 0, 128, 128);
      t.fillStyle = pair[1];
      t.fillRect(0, 0, 64, 64);
      t.fillRect(64, 64, 64, 64);
      if (f === 'quarry' || f === 'quarrybw' || f === 'quarryslate') {
        t.fillStyle = '#c9b8a2';
        t.fillRect(62, 0, 4, 128);
        t.fillRect(0, 62, 128, 4);
        t.fillRect(0, 0, 128, 2);
        t.fillRect(0, 0, 2, 128);
      }
      ROOMMAT[f] = tiled(tc, f === 'quarry' ? 0.8 : f === 'cream' ? 1.6 : f === 'dinerrc' ? 1.1 : f === 'toycheck' ? 0.5 : 0.9);
    }
    return ROOMMAT[f];
  }
  if (f === 'lino' || f === 'tile' || f === 'boards') {
    if (!ROOMMAT[f]) {
      var rc = document.createElement('canvas');
      rc.width = rc.height = 128;
      var q = rc.getContext('2d');
      if (f === 'boards') {
        q.fillStyle = '#b98f63';
        q.fillRect(0, 0, 128, 128);
        for (var r = 0; r < 4; r++) {
          q.fillStyle = r % 2 ? '#d2aa7b' : '#c69d6e';
          q.fillRect(2 + (r % 2) * 40, r * 32 + 2, 84, 28);
          q.fillRect(86 + (r % 2) * 40 - 128 * (r % 2), r * 32 + 2, 40, 28);
        }
      } else {
        q.fillStyle = f === 'tile' ? '#e4f1f3' : '#d4dae6';
        q.fillRect(0, 0, 128, 128);
        q.fillStyle = f === 'tile' ? '#bcdde4' : '#c4ccdc';
        var n = f === 'tile' ? 4 : 2;
        for (var a = 0; a < n; a++) for (var c = 0; c < n; c++) if ((a + c) % 2) q.fillRect(a * 128 / n, c * 128 / n, 128 / n, 128 / n);
      }
      ROOMMAT[f] = tiled(rc, f === 'tile' ? 0.8 : f === 'boards' ? 1.6 : 1.4);
    }
    return ROOMMAT[f];
  }
  if (!CARPET) {
    var cc = document.createElement('canvas');
    cc.width = cc.height = 64;
    var x = cc.getContext('2d');
    x.fillStyle = '#8b9bb6';
    x.fillRect(0, 0, 64, 64);
    x.fillStyle = '#8091ad';
    for (var i = 0; i < 64; i += 4) x.fillRect(i, 0, 1, 64);
    CARPET = tiled(cc, 1);
  }
  return CARPET;
}

// a flat polygon of floor (points [x, z]), optionally with holes
function patch(pts, holes) {
  var sh = new THREE.Shape();
  pts.forEach(function (p, i) { if (i) sh.lineTo(p[0], -p[1]); else sh.moveTo(p[0], -p[1]); });
  (holes || []).forEach(function (h) {
    var pa = new THREE.Path();
    h.forEach(function (p, i) { if (i) pa.lineTo(p[0], -p[1]); else pa.moveTo(p[0], -p[1]); });
    sh.holes.push(pa);
  });
  var g = new THREE.ShapeGeometry(sh);
  g.rotateX(-Math.PI / 2);
  return g;
}

var FONT = 'ui-rounded, "SF Pro Rounded", "Arial Rounded MT Bold", ' + I18N.font;
var FONT_BLACK = '"Arial Black", Impact, ' + (I18N.script ? I18N.script + ', ' : '') + I18N.font;
var FONT_PLAIN = (I18N.script ? I18N.script + ', ' : '') + 'sans-serif, ' + I18N.font;
function font(px) {
  return '800 ' + px + 'px ' + FONT;
}

function dir(g) {
  g.direction = I18N.rtl ? 'rtl' : 'ltr';
}

// a board's text is a table key, or key|n for one with a number; anything else is shown as it is
function boardText(t) {
  var p = t.split('|');
  return p.length > 1 ? tl(p[0], { n: Number(p[1]) }) : tl(t);
}

function caps(t) {
  return t.toLocaleUpperCase(I18N.locale);
}

// a text cut in two near the middle: at a space, or between words for scripts that have none; null if it has no place to cut
function halves(t) {
  var w = t.split(' ');
  if (w.length > 1) {
    var half = Math.ceil(w.length / 2);
    return [w.slice(0, half).join(' '), w.slice(half).join(' ')];
  }
  var seg = typeof Intl !== 'undefined' && Intl.Segmenter ? Array.from(new Intl.Segmenter(I18N.locale, { granularity: 'word' }).segment(t), function (x) { return x.segment; }) : Array.from(t);
  if (seg.length < 2) return null;
  var len = 0;
  var at = 0;
  while (at < seg.length - 1 && len + seg[at].length / 2 < t.length / 2) len += seg[at++].length;
  if (!at) at = 1;
  return [seg.slice(0, at).join(''), seg.slice(at).join('')];
}

// letters spaced apart only in scripts that are not joined or stacked
function spaced(t) {
  return !/[\u0590-\u08FF\u0900-\u0DFF\u0E00-\u0EFF]/.test(t);
}

function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}

// the largest size at or under fs that fits every line in w, down to 8; leaves the font set. Text still wider than w at
// that size is squeezed by the maxWidth argument of fillText
function fitFont(g, lines, w, fs) {
  g.font = font(fs);
  while (fs > 8 && lines.some(function (l) { return g.measureText(l).width > w; })) g.font = font(fs -= 2);
  return fs;
}

// deals look like shelf price cards, the rest of the standing boards like chalkboards, flat ones like plates
function boardKind(text, post) {
  var en = LANG.en[text.split('|')[0]];
  if (typeof en !== 'string') en = text;
  return !post ? 'plate' : /\d|SALE/.test(en) ? 'deal' : 'chalk';
}

// a deal's text is the product on the first line and the offer below it; one line is split before the first number
function paintDeal(g, w, h, text) {
  var head;
  var price;
  var nl = text.indexOf('\n');
  if (nl > 0) {
    head = text.slice(0, nl);
    price = text.slice(nl + 1).replace(/\n/g, ' ');
  } else {
    var t = text.split(' ');
    var i = t.findIndex(function (s) { return /\d/.test(s); });
    if (i < 0) i = t.length - 1;
    head = t.slice(0, i).join(' ') || tl('board.this_week');
    price = t.slice(i).join(' ');
  }
  if (/^\d+\.\d\d$/.test(price)) price = '$' + price;
  var e = h * 0.05;
  rr(g, 0, 0, w, h, h * 0.16);
  g.fillStyle = '#a82a22';
  g.fill();
  rr(g, e, e, w - 2 * e, h - 2 * e, h * 0.12);
  var gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#ffe46a');
  gr.addColorStop(1, '#ffc928');
  g.fillStyle = gr;
  g.fill();
  g.save();
  g.clip();
  var hb = h * 0.34;
  g.fillStyle = '#e0382c';
  g.fillRect(0, 0, w, hb);
  g.fillStyle = '#ff8c7c';
  g.fillRect(0, hb - 3, w, 3);
  g.fillStyle = 'rgba(120,60,0,0.22)';
  g.fillRect(0, hb, w, 5);
  g.restore();
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  fitFont(g, [head], w * 0.8, Math.floor(hb * 0.62));
  g.fillStyle = '#7a1710';
  g.fillText(head, w / 2, hb * 0.5 + 3, w * 0.8);
  g.fillStyle = '#fff';
  g.fillText(head, w / 2, hb * 0.5, w * 0.8);
  var py = hb + (h - e - hb) * 0.5;
  fitFont(g, [price], w * 0.84, Math.floor((h - hb - e) * 0.95));
  g.fillStyle = 'rgba(255,255,255,0.65)';
  g.fillText(price, w / 2, py + 4, w * 0.84);
  g.fillStyle = '#3a1410';
  g.fillText(price, w / 2, py, w * 0.84);
  rr(g, e + 2, e + 2, w - 2 * e - 4, h - 2 * e - 4, h * 0.1);
  g.strokeStyle = 'rgba(120,60,0,0.3)';
  g.lineWidth = 3;
  g.stroke();
}

function paintChalk(g, w, h, lines) {
  rr(g, 0, 0, w, h, h * 0.14);
  g.fillStyle = '#7d5129';
  g.fill();
  g.strokeStyle = '#4a2d14';
  g.lineWidth = 4;
  g.stroke();
  rr(g, 5, 5, w - 10, h - 10, h * 0.11);
  g.strokeStyle = '#b8814a';
  g.lineWidth = 3;
  g.stroke();
  var f = h * 0.11;
  rr(g, f, f, w - 2 * f, h - 2 * f, h * 0.05);
  var gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#3b4843');
  gr.addColorStop(1, '#2a3531');
  g.fillStyle = gr;
  g.fill();
  g.save();
  g.clip();
  rr(g, f + 5, f + 5, w - 2 * f, h - 2 * f, h * 0.05);
  g.strokeStyle = 'rgba(0,0,0,0.35)';
  g.lineWidth = 9;
  g.stroke();
  g.restore();
  rr(g, f + 9, f + 9, w - 2 * f - 18, h - 2 * f - 18, h * 0.03);
  g.setLineDash([10, 8]);
  g.strokeStyle = 'rgba(255,255,255,0.25)';
  g.lineWidth = 2.5;
  g.stroke();
  g.setLineDash([]);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  var fs = fitFont(g, lines, w * 0.76, Math.floor((h - 2 * f - 24) / lines.length * 0.74));
  g.fillStyle = '#f6f2e4';
  g.shadowColor = 'rgba(255,255,255,0.4)';
  g.shadowBlur = 5;
  lines.forEach(function (l, i) { g.fillText(l, w / 2, h / 2 + (i + 0.5 - lines.length / 2) * fs * 1.05, w * 0.76); });
  g.shadowBlur = 0;
}

function paintPlate(g, w, h, lines) {
  rr(g, 0, 0, w, h, h * 0.2);
  g.fillStyle = '#2f3446';
  g.fill();
  var e = h * 0.07;
  rr(g, e, e, w - 2 * e, h - 2 * e, h * 0.15);
  var gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#fffaf0');
  gr.addColorStop(1, '#f1e2bc');
  g.fillStyle = gr;
  g.fill();
  g.save();
  g.clip();
  g.fillStyle = '#f2c230';
  g.fillRect(0, h - e - h * 0.1, w, h * 0.1);
  g.restore();
  rr(g, e + 2, e + 2, w - 2 * e - 4, h - 2 * e - 4, h * 0.13);
  g.strokeStyle = 'rgba(80,50,0,0.22)';
  g.lineWidth = 3;
  g.stroke();
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  var fs = fitFont(g, lines, w * 0.84, Math.floor((h - 2 * e - h * 0.1) / lines.length * 0.7));
  g.fillStyle = '#2f3446';
  lines.forEach(function (l, i) { g.fillText(l, w / 2, h * 0.47 + (i + 0.5 - lines.length / 2) * fs * 1.05, w * 0.84); });
}

// a board's face painted in a w by h cell at (x, y) of a canvas. The board is asp times wider than high, so the cell
// is drawn in the board's own proportions and squeezed in
function paintBoard(g, x, y, w, h, text, asp, post) {
  g.save();
  g.translate(x, y);
  g.scale(w / (h * asp), 1);
  dir(g);
  g.lineJoin = 'round';
  var kind = boardKind(text, post);
  var shown = boardText(text);
  if (kind === 'deal') paintDeal(g, h * asp, h, shown);
  else (kind === 'chalk' ? paintChalk : paintPlate)(g, h * asp, h, shown.split('\n'));
  g.restore();
}

// a board of its own: one plane
function boardFace(e) {
  var c = document.createElement('canvas');
  c.width = 400;
  c.height = Math.round(400 * e.h / e.w);
  paintBoard(c.getContext('2d'), 0, 0, c.width, c.height, e.text, e.w / e.h, e.post);
  var t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  var m = new THREE.Mesh(new THREE.PlaneGeometry(e.w, e.h), new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5 }));
  m.position.set(e.x, e.y, e.z);
  m.rotation.y = e.r || 0;
  return m;
}

// the boards of the areas share one picture, so a whole area's boards are drawn in the same call as its fixtures
var BA = { w: 2048, h: 2048, cw: 400, ch: 160, cols: 5, n: 0, cells: {}, c: null, tex: null, mat: null };
function boardAtlas(b, e) {
  if (!BA.c) {
    BA.c = document.createElement('canvas');
    BA.c.width = BA.w;
    BA.c.height = BA.h;
    BA.tex = new THREE.CanvasTexture(BA.c);
    BA.tex.colorSpace = THREE.SRGBColorSpace;
    BA.tex.anisotropy = 4;
    BA.mat = new THREE.MeshLambertMaterial({ map: BA.tex, alphaTest: 0.5 });
  }
  var asp = e.w / e.h;
  var key = e.text + '|' + asp.toFixed(2) + (e.post ? 'p' : '');
  if (BA.cells[key] === undefined) {
    BA.cells[key] = BA.n++;
    var k = BA.cells[key];
    paintBoard(BA.c.getContext('2d'), (k % BA.cols) * BA.cw, Math.floor(k / BA.cols) * BA.ch, BA.cw, BA.ch, e.text, asp, e.post);
    BA.tex.needsUpdate = true;
  }
  var k2 = BA.cells[key];
  var g = new THREE.PlaneGeometry(e.w, e.h);
  var uv = g.attributes.uv;
  for (var i = 0; i < uv.count; i++) {
    uv.setXY(i, ((k2 % BA.cols) + uv.getX(i)) * BA.cw / BA.w, 1 - (Math.floor(k2 / BA.cols) + 1 - uv.getY(i)) * BA.ch / BA.h);
  }
  if (e.r) g.rotateY(e.r);
  g.translate(e.x, e.y, e.z);
  b.geom(g, BA.mat, 0);
}

// a sign stand: a base plate with a post up the board's back
function post(b, e) {
  var c = boardKind(e.text, true) === 'chalk' ? 0x7d5129 : 0x50566a;
  b.block(flat(c), e.x - 0.1, e.x + 0.1, e.z - 0.12, e.z + 0.06, 0, 0.03);
  b.block(flat(c), e.x - 0.025, e.x + 0.025, e.z - 0.06, e.z - 0.01, 0.03, e.y);
}

function board(e) {
  var o = new THREE.Group();
  o.add(boardFace(e));
  var b = new Batch();
  post(b, e);
  o.add(b.group());
  return o;
}

// each department's own colour on its sign
var DEPT = { produce: '#3f9e47', bakery: '#d98a3d', dairy: '#4a8fd6', meat: '#c8453d', frozen: '#4cb6d8', pantry: '#a87a3d',
  snacks: '#e0592f', toys: '#e04a8e', tech: '#5d6ad6', kitchen: '#d9a21f', clothes: '#a05cc4', home: '#7a9a5a', office: '#3a7a9a',
  pets: '#e8855a', sports: '#2f9e8a', tools: '#d96a20', auto: '#5c6270', seasonal: '#c43a4a', grill: '#c8453d', fry: '#e08a1e', soda: '#3f9ed8',
  pizza: '#d6402f', coffee: '#8a5a3c', salad: '#4f9a40', takeout: '#d9a21f', dining: '#a8453f', hand: '#d98a1f', paint: '#2f9e9a', oil: '#8a9a2a', batt: '#c8453d', lawn: '#4f9a40',
  power: '#6a5acd', tires: '#4a4f5a', storage: '#b0703c', plumb: '#b8602a', elec: '#d9b92e', kbath: '#3a9fa0', care: '#2f8fc8', parts: '#c8372d', acc: '#e0873a', gear: '#6a7080', bays: '#3a4a6a',
  petfood: '#2f9e44', ptoys: '#e84a8a', fish: '#1d6fa5', small: '#7c5cff', cats: '#f08a24', dogs: '#b8643c', beds: '#c8372d', groom: '#1ea896',
  plush: '#e8855a', bricks: '#d93a30', figures: '#7c5cff', games: '#2f56a8', cars: '#e8b923', trains: '#3f8f4a', marble: '#2f9e8a', party: '#e84a8a',
  camp: '#2f8f5a', angler: '#1d6fa5', golf: '#4fae45', skate: '#d9482e', trail: '#8a5a2e', paddle: '#2f6fd0', cooler: '#e8a21c', winter: '#6fb5d9',
  orn: '#c8372d', lamp: '#e8a21c', candle: '#9b5fc4', candy: '#e84a8a', tree: '#2f7a4a', gift: '#d9382e', xtoy: '#2f6fd0', xwear: '#4aa6c8',
  sofa: '#3d7a8a', bed: '#8a6fb5', dine: '#c8803a', desk: '#4a6a9a', nurs: '#e8855a', mtex: '#c95a8a', mware: '#c8a02a', wh: '#5a8a3a' };
var signIcons = {};

function star(g, x, y, r) {
  g.beginPath();
  for (var i = 0; i < 10; i++) {
    var a = -Math.PI / 2 + i * Math.PI / 5;
    var d = i % 2 ? r * 0.45 : r;
    g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
  }
  g.closePath();
}

function paintSign(g, id, gold, im) {
  var W = 768, H = 204, e = 10, bh = 34;
  rr(g, 0, 0, W, H, 36);
  var gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, gold ? '#ffe27a' : '#3b4258');
  gr.addColorStop(1, gold ? '#c4931a' : '#262b3b');
  g.fillStyle = gr;
  g.fill();
  g.strokeStyle = gold ? '#7a5a10' : '#171a24';
  g.lineWidth = 4;
  g.stroke();
  rr(g, e, e, W - 2 * e, H - 2 * e, 28);
  gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, gold ? '#fff0b0' : '#fffaf0');
  gr.addColorStop(1, gold ? '#f3d37a' : '#f2e4c0');
  g.fillStyle = gr;
  g.fill();
  g.save();
  g.clip();
  g.fillStyle = gold ? '#e0b43a' : DEPT[id];
  g.fillRect(0, H - e - bh, W, bh);
  g.fillStyle = 'rgba(255,255,255,0.35)';
  g.fillRect(0, H - e - bh, W, 3);
  rr(g, e + 6, e + 6, W - 2 * e, H - 2 * e, 28);
  g.strokeStyle = 'rgba(70,40,0,0.16)';
  g.lineWidth = 12;
  g.stroke();
  g.restore();
  if (gold) {
    g.fillStyle = '#fff2a8';
    g.strokeStyle = '#8a6410';
    g.lineWidth = 3;
    for (var i = -1; i <= 1; i++) {
      star(g, W / 2 + i * 44, H - e - bh / 2, 14);
      g.fill();
      g.stroke();
    }
  }
  var cy = (e + H - e - bh) / 2;
  g.beginPath();
  g.arc(100, cy, 66, 0, Math.PI * 2);
  g.fillStyle = '#fff';
  g.fill();
  g.beginPath();
  g.arc(100, cy, 58, 0, Math.PI * 2);
  g.fillStyle = DEPT[id];
  g.fill();
  if (im) {
    g.imageSmoothingEnabled = false;
    g.drawImage(im, 100 - 44, cy - 44, 88, 88);
  }
  var t = caps(BZ[id].name);
  var lines = [t];
  var fs = fitFont(g, lines, 550, 100);
  var hv = fs < 56 && halves(t);
  if (hv) {
    lines = hv;
    fs = fitFont(g, lines, 550, 70);
  }
  dir(g);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#2a2f40';
  lines.forEach(function (l, i) { g.fillText(l, 460, cy + 3 + (i + 0.5 - lines.length / 2) * fs * 1.05, 550); });
}

function signTex(id, gold) {
  var c = document.createElement('canvas');
  c.width = 768;
  c.height = 204;
  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  var ic = BZ[id].ic;
  var im = signIcons[ic];
  if (!im) {
    im = signIcons[ic] = new Image();
    im.src = 'assets/' + ic + '.png';
  }
  paintSign(c.getContext('2d'), id, gold, im.complete ? im : null);
  if (!im.complete) im.addEventListener('load', function () {
    paintSign(c.getContext('2d'), id, gold, im);
    tex.needsUpdate = true;
  });
  return tex;
}

// the department's name on a plate hung from the ceiling on two cables and tilted a little toward the camera; the
// cables go into the piece's batch, the plate is one box
var SIGN_Y = 1.75;
var SIGN_TILT = -0.22;
function makeSign(s, b) {
  var sg = s.a.sign;
  var w = sg[2];
  var h = w * 0.266;
  var x = sg[0];
  var z = sg[1];
  var top = SIGN_Y + Math.cos(SIGN_TILT) * h / 2;
  var tz = z + Math.sin(SIGN_TILT) * h / 2;
  [-1, 1].forEach(function (sd) {
    var cx = x + sd * (w / 2 - 0.16);
    b.block(flat(0x6c7388), cx - 0.008, cx + 0.008, tz - 0.008, tz + 0.008, top, 2.8);
    b.block(flat(0x50566a), cx - 0.03, cx + 0.03, tz - 0.03, tz + 0.03, 2.8, 2.83);
  });
  var edge = flat(0x262b3b);
  var mat = new THREE.MeshLambertMaterial({ map: signTex(s.id, false), alphaTest: 0.5 });
  var face = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), [edge, edge, edge, edge, mat, edge]);
  face.position.set(x, SIGN_Y, z);
  face.rotation.x = SIGN_TILT;
  s.signMat = mat;
  return face;
}

// light falling on the floor from above, day and night
function floorLight(pts) {
  var g = new THREE.Group();
  var mat = new THREE.MeshBasicMaterial({ color: 0xfff0c8, map: fade(), transparent: true, opacity: 0.28, depthWrite: false, blending: THREE.AdditiveBlending });
  pts.forEach(function (q) {
    var m = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2).rotateX(-Math.PI / 2), mat);
    m.position.set(q[0], 0.03, q[1]);
    g.add(m);
  });
  return g;
}

// a light bar hung on two rods from a rail over the point
function lightBar(b, x, z) {
  b.block(flat(0x50566a), x - 0.6, x + 0.6, z - 0.02, z + 0.02, 2.5, 2.54);
  b.block(flat(0x50566a), x - 0.5, x - 0.48, z - 0.01, z + 0.01, 2.14, 2.5);
  b.block(flat(0x50566a), x + 0.48, x + 0.5, z - 0.01, z + 0.01, 2.14, 2.5);
  b.block(flat(0xfff3d0), x - 0.55, x + 0.55, z - 0.07, z + 0.07, 2.06, 2.14);
}

var STAFF_COUNTER = 'shop/character-employee@5,3>2,2';

// a Pipework model with its footprint and the spots shoppers stand at, placed like fixture() by the middle of its footprint.
// e.pw has n (copies side by side), stock (the model has goods that leave with the stock), spots (0 none, 1 front, 2 both
// sides) and on (goods of other kits standing on it, in its own frame)
function pwFixture(e, k) {
  var o = e.pw;
  var b = new Batch();
  var box = lib.model(e.m).box;
  var rot = e.r || 0;
  var n = o.n || 1;
  var width = box.x1 - box.x0;
  var depth = box.z1 - box.z0;
  var sn = Math.sin(rot);
  var cs = Math.cos(rot);
  var spots = [];
  var c = rotY((box.x0 + box.x1) / 2, (box.z0 + box.z1) / 2, rot);
  var nspot = o.spots === undefined ? 1 : o.spots;
  for (var i = 0; i < n; i++) {
    var off = (i - (n - 1) / 2) * width;
    var wx = e.x + cs * off;
    var wz = e.z - sn * off;
    var ox = wx - c[0];
    var oz = wz - c[1];
    b.add(e.m, ox, oz, rot, e.y);
    if (o.stock) b.pile(e.g, ox, oz, rot, e.y || 0, k * 0.37 + i * 0.21 + Math.abs(e.x) * 3.7 + Math.abs(e.z) * 5.3);
    (o.on || []).forEach(function (g, gi) {
      var p = rotY(g[1], g[2], rot);
      var gk = g[5] || 1;
      var gb = lib.model(g[0]).box;
      b.raw(g[0], ox + p[0], oz + p[1], rot + (g[3] || 0), (e.y || 0) + (g[4] || 0) - gb.y0 * gk, gk, shelfRank(k, [0, e.x + i, e.z], gi));
    });
    var st = depth / 2 + 0.28;
    if (nspot) spots.push({ at: [wx + sn * st, wz + cs * st], face: rot + Math.PI });
    if (nspot > 1) spots.push({ at: [wx - sn * st, wz - cs * st], face: rot });
  }
  return { b: b, spots: spots, foot: [{ x: e.x, z: e.z, hw: width * n / 2, hd: depth / 2, a: rot }] };
}

// what one upgrade puts in the area: fixtures and models are merged into its batch; boards, staff, the sign and
// the floor lights are objects of their own, kept in pc.x
function entry(pc, s, e) {
  var b = pc.b;
  if (e.pw) {
    var px = pwFixture(e, s.i);
    b.take(px.b);
    pc.spots = pc.spots.concat(px.spots);
    pc.foot = pc.foot.concat(px.foot);
  } else if (Array.isArray(e)) {
    var fx = fixture(e, s.i);
    b.take(fx.b);
    pc.spots = pc.spots.concat(fx.spots);
    pc.foot = pc.foot.concat(fx.foot);
  } else if (e.m) {
    var k = e.k || 1;
    var r = e.r || 0;
    var mb = lib.model(e.m).box;
    if (e.flat && e.y >= 0.3 && mb.h * k > 0.35 && (pc.k + 1) % 5) k = 0.35 / mb.h;
    if (pc.still) b.model(e.m, e.x, (e.y || 0) - mb.y0 * k, e.z, r, k);
    else b.raw(e.m, e.x, e.z, r, (e.y || 0) - mb.y0 * k, k);
    var c = rotY((mb.x0 + mb.x1) / 2 * k, (mb.z0 + mb.z1) / 2 * k, r);
    if (!e.flat) pc.foot.push({ x: e.x + c[0], z: e.z + c[1], hw: (mb.x1 - mb.x0) * k / 2, hd: (mb.z1 - mb.z0) * k / 2, a: r });
  } else if (e.box) {
    var q = e.box;
    b.block(flat(e.c), q[0], q[1], q[2], q[3], q[4], q[5]);
    if (!e.flat) pc.foot.push({ x: (q[0] + q[1]) / 2, z: (q[2] + q[3]) / 2, hw: (q[1] - q[0]) / 2, hd: (q[3] - q[2]) / 2, a: 0 });
  } else if (e.text) {
    boardAtlas(b, e);
    if (e.post) {
      post(b, e);
      pc.foot.push({ x: e.x, z: e.z - 0.03, hw: 0.1, hd: 0.09, a: 0 });
    }
  } else if (e.slab) {
    var sl = e.slab;
    b.slab(flat(e.c), sl[0], sl[1], sl[2], sl[3], sl[4] || 0.014, sl[5] || 0.01);
  } else if (e.lamp) {
    lamp(b, e.lamp, e.x, e.z, e.r || 0);
    pc.foot.push({ x: e.x, z: e.z, hw: 0.08, hd: 0.08, a: 0 });
  } else if (e.patch) b.geom(patch(e.patch), finishMat(e.finish), 0.045);
  else if (e.sign) {
    pc.sign = e.sign;
    if (e.sign === 1) pc.x.add(makeSign(s, b));
  } else if (e.staff) {
    var f = crew(e.staff[4] || STAFF_COUNTER, e.staff[3] || 'idle');
    f.obj.position.set(e.staff[0], 0, e.staff[1]);
    f.obj.rotation.y = faceRot(e.staff[2]);
    pc.x.add(f.obj);
    pc.staff = f;
    if (pc.figs) pc.figs.push(f);
    pc.foot.push({ x: e.staff[0], z: e.staff[1], hw: 0.2, hd: 0.2, a: 0 });
  } else if (e.helper) {
    var h = { f: crew('shop/character-employee', 'walk'), i: 0, wait: 0, path: null, placed: false };
    h.f.obj.position.set(s.a.hx === undefined ? s.a.cx : s.a.hx, 0, s.a.hx === undefined ? s.a.cz : s.a.hz);
    pc.x.add(h.f.obj);
    pc.helper = h;
  } else if (e.lights) {
    pc.glow = true;
    pc.x.add(floorLight(e.lights));
    e.lights.forEach(function (q) { lightBar(b, q[0], q[1]); });
  }
}

// what stands in the front, the stockroom and outside from the first day: the same entries as an upgrade, all kept in one
// merged batch; the footprints of the front's keep people off them
var fixed = [];
var still = { b: new Batch(), x: new THREE.Group(), spots: [], foot: [], figs: [], still: true };
function decor(list, solid) {
  var n = still.foot.length;
  list.forEach(function (e) { entry(still, { a: {}, i: 0 }, e); });
  if (solid) fixed = fixed.concat(still.foot.slice(n));
}

function makePiece(s, k) {
  var u = s.a.ups[k];
  var pc = { s: s, k: k, name: u.name, b: new Batch(), x: new THREE.Group(), spots: [], foot: [], on: false, g: null, gb: null };
  u.piece.forEach(function (e) { entry(pc, s, e); });
  pc.x.visible = false;
  return pc;
}

// a helper starts on the free floor nearest the middle of its area, found when its piece turns on
function startHelper(s, h) {
  if (nav.dirty) navBuild();
  var c = nearFree(s.a.hx === undefined ? s.a.cx : s.a.hx, s.a.hx === undefined ? s.a.cz : s.a.hz);
  if (c >= 0) h.f.obj.position.set(NX0 + (c % NX + 0.5) * NC, 0, NZ0 + (((c / NX) | 0) + 0.5) * NC);
  h.placed = true;
}

function pieceOf(s, k) {
  if (!s.pcs[k]) s.pcs[k] = makePiece(s, k);
  return s.pcs[k];
}

// the pieces that are standing, built or not
function standing(s) {
  return s.pcs.filter(function (pc) { return pc && pc.on; });
}

// where shoppers can look at something in the area
function lookable(s) {
  return standing(s).filter(function (pc) { return pc.spots.length; });
}

// the fence on an edge two sites share is drawn by the one that opens later, which is the one still closed when the
// other is open
function sharedWithLater(s, x, z) {
  return BIZ.some(function (bz) {
    var r = PLAN.areas[bz.id] && PLAN.areas[bz.id].vacant;
    var di = kind().di;
    if (!r || di[bz.id] <= di[s.id] || x < r[0] - 0.05 || x > r[1] + 0.05 || z < r[2] - 0.05 || z > r[3] + 0.05) return false;
    return Math.min(x - r[0], r[1] - x, z - r[2], r[3] - z) < 0.05;
  });
}

// every lot's name is painted the same size, in world units; one too long for its lot goes on three lines split at the &
var NAME = 0.46;
var SOON = 0.18;
var meter;

function nameLines(id, w) {
  if (!meter) meter = document.createElement('canvas').getContext('2d');
  meter.font = '900 100px ' + FONT_BLACK;
  var name = caps(BZ[id].name);
  var fit = function (t) { return w * 0.98 * 100 / meter.measureText(t).width; };
  var lines = fit(name) < NAME && name.indexOf(' & ') > 0 ? [name.split(' & ')[0], '&', name.split(' & ')[1]] : [name];
  var hv = lines.length === 1 && fit(name) < NAME && halves(name);
  if (hv && Math.min(fit(hv[0]), fit(hv[1])) > fit(name) * 1.25) lines = hv;
  var size = Math.min.apply(null, [NAME].concat(lines.map(fit)));
  return { lines: lines, size: size, h: 0.42 + lines.length * size * 0.95 + 0.06 };
}

// the department's name painted across the empty floor, its top toward the back wall so the default view reads it. The
// small line goes at the back: the price tag and a neighbour's hanging sign cover the front
function floorName(id, w, h) {
  var L = nameLines(id, w);
  var k = 512 / w;
  var c = document.createElement('canvas');
  c.width = 512;
  c.height = Math.round(h * k);
  var g = c.getContext('2d');
  var size = L.size * k;
  g.font = '900 ' + size + 'px ' + FONT_BLACK;
  dir(g);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  g.lineWidth = size * 0.06;
  g.strokeStyle = 'rgba(255,255,255,0.55)';
  g.fillStyle = DEPT[id];
  L.lines.forEach(function (t, i) {
    var y = (0.36 + (i + 0.5) * L.size * 0.95) * k;
    g.strokeText(t, c.width / 2, y, c.width * 0.98);
    g.fillText(t, c.width / 2, y, c.width * 0.98);
  });
  var small = SOON * k;
  g.font = '800 ' + small + 'px ' + FONT_BLACK;
  var soon = tl('sign.opening_soon');
  g.letterSpacing = spaced(soon) ? small * 0.25 + 'px' : '0px';
  g.fillStyle = 'rgba(70,70,80,0.75)';
  g.fillText(soon, c.width / 2, 0.15 * k, c.width * 0.96);
  // scuffs, so it reads as paint on concrete
  g.globalCompositeOperation = 'destination-out';
  for (var i = 0; i < 130; i++) {
    g.globalAlpha = 0.2 + (i * 7 % 10) / 20;
    g.beginPath();
    g.arc(c.width * ((i * 0.618) % 1), c.height * ((i * 0.377 + i * i * 0.0013) % 1), 1 + i % 3, 0, 7);
    g.fill();
  }
  var t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2),
    new THREE.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  m.position.y = 0.03;
  m.renderOrder = 1;
  return m;
}

// the name is drawn only while the lot is empty, and its picture is freed when the department opens
function lotName(s, on) {
  var n = s.name;
  if (on === !!n.mesh) return;
  if (on) {
    n.mesh = floorName(s.id, n.w, n.h);
    n.mesh.position.x = n.x;
    n.mesh.position.z = n.z;
    s.vacant.add(n.mesh);
    return;
  }
  s.vacant.remove(n.mesh);
  n.mesh.geometry.dispose();
  n.mesh.material.map.dispose();
  n.mesh.material.dispose();
  n.mesh = null;
}

// an area that is not open yet: plain floor behind a low hoarding in the department's colour along the edges that open
// onto aisles, and its name painted on the floor
function vacantSite(s) {
  var r = s.a.vacant;
  var g = new THREE.Group();
  var b = new Batch();
  // an area may have more floor than its one rectangle (a.more), as the diner's dining room has either side of the lobby
  [r].concat(s.a.more || []).forEach(function (q) { b.slab(flat(0xcdcac2), q[0], q[1], q[2], q[3], 0.012, 0.01); });
  var mx = (r[0] + r[1]) / 2;
  var mz = (r[2] + r[3]) / 2;
  var stripe = flat(parseInt(DEPT[s.id].slice(1), 16));
  var panel = flat(0xe4e7ef);
  var postC = flat(0x8d93a6);
  var edges = [[r[0], r[2], r[1], r[2], 0], [r[0], r[3], r[1], r[3], 0], [r[0], r[2], r[0], r[3], 1], [r[1], r[2], r[1], r[3], 1]];
  // an open hall has no hoarding between its departments, only the name painted on the floor
  if (PLAN.openHall) edges = [];
  edges.forEach(function (e) {
    var len = Math.hypot(e[2] - e[0], e[3] - e[1]);
    var n = Math.floor(len / 0.8);
    for (var i = 0; i < n; i++) {
      var x = e[0] + (e[2] - e[0]) * (i + 0.5) / n;
      var z = e[1] + (e[3] - e[1]) * (i + 0.5) / n;
      if (x < westX() + 0.6 || x > SH.edge - 0.6 || z < SH.back + 0.3 || sharedWithLater(s, x, z)) continue;
      var hx = e[4] ? 0.04 : 0.38;
      var hz = e[4] ? 0.38 : 0.04;
      b.block(panel, x - hx, x + hx, z - hz, z + hz, 0.02, 0.4);
      b.block(stripe, x - hx, x + hx, z - hz, z + hz, 0.4, 0.45);
      if (e[4]) b.block(postC, x - 0.05, x + 0.05, z - hz - 0.04, z - hz + 0.04, 0.02, 0.5);
      else b.block(postC, x - hx - 0.04, x - hx + 0.04, z - 0.05, z + 0.05, 0.02, 0.5);
    }
  });
  g.add(b.group());
  // the name gets 80% of the lot's width and sits in the back part: the price tag is at the front edge and a
  // neighbour's hanging sign reaches over the front of the lot from the aisle
  var pw = Math.min((r[1] - r[0]) * 0.8, 6);
  var ph = nameLines(s.id, pw).h;
  s.name = { w: pw, h: ph, x: mx, z: r[2] + (r[3] - r[2]) * 0.03 + ph / 2, mesh: null };
  return g;
}

// the west wall's x: a store whose plan names no west is as wide on the west as on the east
function westX() {
  return PLAN.west === undefined ? -SH.edge : PLAN.west;
}

// the plain rectangle round a rounded one, so a department's floor meets the aisles and walls squarely
function square(poly) {
  var x0 = 1e9;
  var x1 = -1e9;
  var z0 = 1e9;
  var z1 = -1e9;
  poly.forEach(function (p) {
    x0 = Math.min(x0, p[0]);
    x1 = Math.max(x1, p[0]);
    z0 = Math.min(z0, p[1]);
    z1 = Math.max(z1, p[1]);
  });
  return [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
}

// an upgrade lists the upgrades it renews in `rep`; the lists are turned into their numbers once
function renewed(ups) {
  ups.forEach(function (u) {
    if (u.rep) u.ri = u.rep.map(function (v) { return ups.indexOf(v); });
  });
}

function buildAreas() {
  BIZ.filter(function (bz) { return PLAN.areas[bz.id]; }).forEach(function (bz) {
    var i = bz.i;
    var a = PLAN.areas[bz.id];
    var r = a.vacant;
    if (ITEMS[bz.id].of.length !== a.ups.length) console.error('ITEMS in data.js does not match the upgrades of', bz.id);
    var s = { id: bz.id, a: a, i: i, cx: a.cx, cz: a.cz, pcs: [], shown: -1, key: null, merged: null, open: false };
    shops[bz.id] = s;
    order.push(bz.id);
    s.group = new THREE.Group();
    root.add(s.group);
    s.vacant = vacantSite(s);
    s.group.add(s.vacant);
    var fb = new Batch();
    a.floor.forEach(function (f, j) { fb.geom(patch(square(f.poly)), finishMat(f.finish), 0.02 + j * 0.002); });
    s.floorG = fb.group(false);
    s.group.add(s.floorG);
    s.pick = addPick(bz.id, (r[0] + r[1]) / 2, (r[2] + r[3]) / 2, r[1] - r[0], r[3] - r[2]);
    renewed(a.ups);
  });
  var fl = new Batch();
  if (PLAN.floor) {
    // a plan with its own finishes lays them as patches, lowest first
    PLAN.floor.forEach(function (f, j) { fl.geom(patch([[f.r[0], f.r[3]], [f.r[1], f.r[3]], [f.r[1], f.r[2]], [f.r[0], f.r[2]]]), finishMat(f.finish), 0.006 + j * 0.002); });
  } else {
    floors(fl, 'shop/floor', westX(), SH.edge, SH.back, SH.front);
    floors(fl, 'shop/floor%=d5d5d8', westX(), SH.edge, SH.sb, SH.back);
    floors(fl, 'shop/floor%=d5d5d8', SH.edge, SH.wing + 0.2, SH.sb, SH.front);
  }
  var fg = fl.group();
  lookG.floor.push(fg);
  root.add(fg);
}

// once nothing in an area is moving, its pieces are drawn as one merged batch, a few draw calls for the lot
function settle(s) {
  if (s.merged) {
    s.group.remove(s.merged);
    s.merged.traverse(function (o) { if (o.geometry) o.geometry.dispose(); });
    s.merged = null;
  }
  var all = new Batch();
  var any = false;
  s.pcs.forEach(function (pc) {
    if (!pc || !pc.on || pc.rising) return;
    all.take(pc.b);
    if (pc.g) {
      s.group.add(pc.x);
      s.group.remove(pc.g);
      pc.gb.traverse(function (o) { if (o.geometry) o.geometry.dispose(); });
      pc.g = null;
      pc.gb = null;
    }
    any = true;
  });
  if (!any) return;
  s.merged = all.group();
  s.group.add(s.merged);
  s.stocked = -1;
  shadowDirty = true;
}


// a lane's number on a round lit badge turned up toward the camera, standing on its impulse rack
function laneSign(n) {
  var c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  var x = c.getContext('2d');
  x.fillStyle = '#262b3b';
  x.fillRect(0, 0, 128, 128);
  // a cylinder's cap maps u along z and v along x
  x.translate(64, 64);
  x.rotate(-Math.PI / 2);
  x.translate(-64, -64);
  x.beginPath();
  x.arc(64, 64, 58, 0, Math.PI * 2);
  x.fillStyle = '#1b1f2c';
  x.fill();
  x.lineWidth = 9;
  x.strokeStyle = '#f2c230';
  x.stroke();
  x.fillStyle = '#ffe27a';
  x.font = font(n > 9 ? 62 : 80);
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(String(n), 64, 70);
  var t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  var lit = new THREE.MeshLambertMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.7 });
  var m = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.05, 28), [flat(0x262b3b), lit, flat(0x262b3b)]);
  m.rotation.x = 0.9;
  return m;
}

// the store's name in lit letters on a fascia over an entrance, leaning toward the camera; a second picture of the letters
// alone makes them glow at night
function paintDoor(g, name, glow) {
  var W = 768, H = 164;
  var sg = LK[here().lk.on].sign;
  g.fillStyle = glow ? '#000' : '#262b3b';
  g.fillRect(0, 0, W, H);
  rr(g, 12, 12, W - 24, H - 24, 34);
  if (!glow) {
    var gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, sg.bg[0]);
    gr.addColorStop(1, sg.bg[1]);
    g.fillStyle = gr;
    g.fill();
  }
  g.strokeStyle = sg.edge;
  g.lineWidth = 7;
  g.stroke();
  dir(g);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  name = tl(name);
  fitFont(g, [name], W - 200, 104);
  g.lineWidth = 6;
  g.lineJoin = 'round';
  if (!glow) {
    g.strokeStyle = sg.shade;
    g.strokeText(name, W / 2, H / 2 + 5, W - 200);
  }
  g.fillStyle = sg.text;
  g.fillText(name, W / 2, H / 2 + 5, W - 200);
  [60, W - 60].forEach(function (sx) {
    star(g, sx, H / 2, 24);
    g.fill();
  });
}

function doorSign(en) {
  function tex(glow) {
    var c = document.createElement('canvas');
    c.width = 768;
    c.height = 164;
    paintDoor(c.getContext('2d'), en.name, glow);
    var t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }
  var m = new THREE.MeshLambertMaterial({ map: tex(false), emissiveMap: tex(true), emissive: 0x000000 });
  var rim = flat(0x262b3b);
  var w = en.w - 0.1;
  var b = new THREE.Mesh(new THREE.BoxGeometry(w, w * 164 / 768, 0.08), [rim, rim, rim, rim, m, rim]);
  b.position.set(en.x, 1.3, SH.front + 0.08);
  b.rotation.x = -0.5;
  b.castShadow = true;
  root.add(b);
  m.userData.name = en.name;
  doorMats.push(m);
  openCard(en);
}
// the OPEN / CLOSED card on the sill by the doors
function openCard(en) {
  var cd = new THREE.Mesh(openBoard(), openSign.faces);
  cd.scale.setScalar(0.75);
  cd.position.set(en.x, 0.72, SH.front + 0.3);
  cd.rotation.x = -0.5;
  root.add(cd);
}
var doorMats = [];
// name boards that glow at night but are not repainted with the doors' look
var glowMats = [];

// a staffed lane: the counter, its cashier, the light pole with the lane number on it, and the baskets left at the end. Its line runs north up the west side of the counter, the one paying at the front
function lane(hall, li, lv, x) {
  var zc = PLAN.bank.z;
  var m = new THREE.Group();
  m.position.set(x, 0, zc);
  m.userData.fp = [[-0.15, -0.35, 1.1, 0, 1, -2, 0]];
  // the belt runs south toward the cashier's end, so the shopper pays at the south end of the lane's west side
  (PLAN.laneM || [['pw/Checkout_Lane_30', -0.15, -0.35, -Math.PI / 2]]).forEach(function (q) { m.add(mesh(q[0], q[1], q[2], q[3], q[4])); });
  var cashier = crew('shop/character-employee', 'idle');
  cashier.obj.position.set(0.4, 0, -0.1);
  cashier.obj.rotation.y = -Math.PI / 2;
  m.add(cashier.obj);
  var rack = new Batch();
  (PLAN.laneRack || [['pw/LaneLight_Pole_01', -0.4, -1.12, 0], ['pw/Basket_Stack_01', -0.15, 0.55, 0]]).forEach(function (q) { rack.add(q[0], q[1], q[2], q[3]); });
  m.add(rack.group());
  if (!PLAN.plainLanes) {
    var sign = laneSign(li + 1);
    sign.position.set(-0.4, 1.1, -1.12);
    m.add(sign);
  }
  m.visible = false;
  root.add(m);
  hall.items.push({ g: m, lv: lv });
  hall.staff.push(cashier);
  hall.solids.push({ r: [x - 0.45, x + 0.05, zc - 1.15, zc + 0.75], lv: lv }, { r: [x + 0.25, x + 0.6, zc - 0.3, zc + 0.2], lv: lv });
  var qx = x - 0.72;
  return { k: 'lane', staff: 1, x: qx, till: [x - 0.15, 0.5, zc + 0.1], cashier: cashier, head: [x + 0.4, zc - 0.1],
    spot: function (n) { return n ? [qx, zc - 0.85 - 0.5 * (n - 1), 0] : [qx, zc + 0.15, Math.PI / 2]; } };
}

// a self checkout faces east, its shopper standing east of it
function kiosk(hall, ki, lv, x) {
  var zc = PLAN.bank.z;
  hall.lv[lv] = hall.lv[lv] || new Batch();
  (PLAN.kioskM || [['pw/SelfCheckout_Kiosk_01', 0, 0, Math.PI / 2]]).forEach(function (q) { hall.lv[lv].add(q[0], x + q[1], zc + q[2], q[3], q[4]); });
  hall.solids.push({ r: [x - 0.2, x + 0.2, zc - 0.35, zc + 0.35], lv: lv });
  return { k: 'self', x: x + 0.55, z: zc, till: [x, 0.7, zc] };
}

var wallsLit;
var sheenK = -1;

// the env map's sheen on the glass and the aluminium follows the scene's light, or it would glow at night and when closed
function sheen(f) {
  if (!wallsLit) return;
  if (Math.abs(f - sheenK) < 0.003) return;
  sheenK = f;
  var set = function (m) { if (m.userData.lit) m.envMapIntensity = m.userData.lit * f; };
  wallsLit.lit.forEach(set);
  Object.keys(lookM).forEach(function (k) { set(lookM[k]); });
  wallsLit.glare.emissiveIntensity = 0.3 * f;
}

function boxShell() {
  var tire = PLAN.tireBay;
  var walls = buildWalls({ root: root, renderer: renderer, back: SH.back, sb: SH.sb, front: SH.front, edge: SH.edge, west: westX(), wing: SH.wing, tire: tire,
    docks: PLAN.docks, doors: PLAN.doors, entrances: PLAN.entrances, wingDoors: SH.wingDoor.rest ? [SH.wingDoor.in[1], SH.wingDoor.rest.in[1]] : null });
  lookG.wall.push.apply(lookG.wall, walls.wall);
  lookG.trim.push.apply(lookG.trim, walls.trim);
  wallsLit = walls;
  if (tire) {
    // the header over the tire bay's open doorway
    var tz = tire.z;
    var tw = tire.w;
    var head = new Batch();
    head.block(flat(0xd9dce6), westX() - 0.15, westX() + 0.15, tz - tw / 2, tz + tw / 2, 0.82, 0.98);
    for (var sl = 0; sl < 4; sl++) head.block(flat(0x9aa0b4), westX() - 0.16, westX() + 0.16, tz - tw / 2, tz + tw / 2, 0.84 + sl * 0.04, 0.855 + sl * 0.04);
    var hg = head.group();
    walls.west.add(hg);
    lookG.wall.push(hg);
    var bay = new Batch();
    for (var hz = 0; hz < 6; hz++) bay.slab(flat(hz % 2 ? 0x2a2d36 : 0xf2c230), westX() - 0.5, westX() + 0.5, tz - tw / 2 + hz * tw / 6, tz - tw / 2 + (hz + 1) * tw / 6, 0.03, 0.01);
    root.add(bay.group());
  }
  PLAN.doors.forEach(function (d, i) { stockDoor(d, i); });
  var hb = new Batch();
  for (var z = -3.1; z > SH.back + 0.4; z -= 1.1) {
    if (tire && z < tire.z + 2.5 && z > tire.z - 3.2) continue;
    hb.add('flora/mk-bush*0.3', westX() - 0.65, z, z * 1.7);
  }
  for (z = 1.9; z > SH.sb + 0.4; z -= 1.1) {
    if (Math.abs(z + 10) < 0.6 || Math.abs(z + 24) < 0.6) continue;
    hb.add('flora/mk-bush*0.2', SH.wing + 0.85, z, z * 1.7);
  }
  root.add(hb.group());
  boxWallArt();
}

// Posters, signs, a clock, pictures and a notice board on the stockroom's north wall, one mesh of quads cut from a single
// painted sheet. The walls are one unit high, so everything hangs below that
var WALL_ART = { fresh: [0, 0, 512, 128], low: [512, 0, 512, 128], clock: [512, 128, 128, 128],
  sun: [640, 128, 128, 128], fruit: [768, 128, 128, 128], board: [0, 256, 256, 192] };

function wallSheet() {
  var c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  var g = c.getContext('2d');
  g.lineJoin = 'round';
  function box(r, fill, line) {
    g.fillStyle = fill;
    g.fillRect(r[0], r[1], r[2], r[3]);
    g.strokeStyle = line || '#2a1c10';
    g.lineWidth = 8;
    g.strokeRect(r[0] + 4, r[1] + 4, r[2] - 8, r[3] - 8);
  }
  dir(g);
  function text(r, s, col, size) {
    g.fillStyle = col;
    g.font = 'bold ' + size + 'px ' + FONT_PLAIN;
    while (size > 24 && g.measureText(s).width > r[2] - 30) g.font = 'bold ' + (size -= 2) + 'px ' + FONT_PLAIN;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(s, r[0] + r[2] / 2, r[1] + r[3] / 2 + 3, r[2] - 30);
  }
  var r = WALL_ART.fresh;
  box(r, '#3f9a4a');
  text(r, tl('sign.fresh_every_day'), '#fff', 54);
  r = WALL_ART.low;
  box(r, '#e8553a');
  text(r, tl('sign.low_prices'), '#ffd84a', 66);
  r = WALL_ART.clock;
  g.fillStyle = '#fff';
  g.strokeStyle = '#2a1c10';
  g.lineWidth = 8;
  g.beginPath();
  g.arc(r[0] + 64, r[1] + 64, 56, 0, 6.2832);
  g.fill();
  g.stroke();
  g.lineWidth = 4;
  for (var t = 0; t < 12; t++) {
    var a = t * Math.PI / 6;
    g.beginPath();
    g.moveTo(r[0] + 64 + Math.sin(a) * 44, r[1] + 64 - Math.cos(a) * 44);
    g.lineTo(r[0] + 64 + Math.sin(a) * 50, r[1] + 64 - Math.cos(a) * 50);
    g.stroke();
  }
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(r[0] + 64, r[1] + 64);
  g.lineTo(r[0] + 64, r[1] + 26);
  g.moveTo(r[0] + 64, r[1] + 64);
  g.lineTo(r[0] + 92, r[1] + 76);
  g.stroke();
  r = WALL_ART.sun;
  box(r, '#9fd0f0', '#8a5a36');
  g.fillStyle = '#ffd84a';
  g.beginPath();
  g.arc(r[0] + 84, r[1] + 44, 18, 0, 6.2832);
  g.fill();
  g.fillStyle = '#5fae4a';
  g.beginPath();
  g.moveTo(r[0] + 8, r[1] + 120);
  g.quadraticCurveTo(r[0] + 50, r[1] + 50, r[0] + 120, r[1] + 120);
  g.fill();
  r = WALL_ART.fruit;
  box(r, '#f6e6c8', '#8a5a36');
  g.fillStyle = '#d8452f';
  g.beginPath();
  g.arc(r[0] + 50, r[1] + 70, 22, 0, 6.2832);
  g.fill();
  g.fillStyle = '#f2c230';
  g.beginPath();
  g.arc(r[0] + 84, r[1] + 76, 18, 0, 6.2832);
  g.fill();
  g.fillStyle = '#4f9a40';
  g.fillRect(r[0] + 48, r[1] + 36, 6, 14);
  r = WALL_ART.board;
  box(r, '#b98f63', '#6b4a2a');
  [['#fff', 24, 28, 70, 56], ['#ffe9a8', 110, 24, 60, 70], ['#cfe4f6', 186, 36, 54, 60], ['#f6d1d1', 40, 104, 66, 64], ['#fff', 130, 112, 80, 56]].forEach(function (n) {
    g.fillStyle = n[0];
    g.fillRect(r[0] + n[1], r[1] + n[2], n[3], n[4]);
    g.fillStyle = '#d8452f';
    g.beginPath();
    g.arc(r[0] + n[1] + n[3] / 2, r[1] + n[2] + 6, 5, 0, 6.2832);
    g.fill();
  });
  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// items: [name, place along the wall, height of the middle, width, height], as seen from inside
function wallArt(items, tex) {
  var pos = [];
  var uv = [];
  var idx = [];
  var at = SH.sb + 0.31;
  items.forEach(function (it) {
    var a = WALL_ART[it[0]];
    var u0 = a[0] / 1024;
    var u1 = (a[0] + a[2]) / 1024;
    var v0 = 1 - (a[1] + a[3]) / 512;
    var v1 = 1 - a[1] / 512;
    var l = it[1] - it[3] / 2;
    var r = it[1] + it[3] / 2;
    var b = it[2] - it[4] / 2;
    var t = it[2] + it[4] / 2;
    var n = pos.length / 3;
    pos.push(l, b, at, r, b, at, r, t, at, l, t, at);
    uv.push(u0, v0, u1, v0, u1, v1, u0, v1);
    idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
  });
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  var m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.5 }));
  var g = new THREE.Group();
  g.add(m);
  root.add(g);
  return g;
}

function boxWallArt() {
  wallArt([['sun', -4.0, 0.74, 0.4, 0.4], ['board', 0, 0.64, 0.8, 0.6], ['fresh', 4.5, 0.74, 1.6, 0.4], ['clock', 8.5, 0.76, 0.36, 0.36], ['low', 12.6, 0.76, 1.3, 0.33],
    ['fruit', 14.2, 0.74, 0.4, 0.4]], wallSheet());
}

// The diner serves at a bar across the middle of the hall, facing the kitchen line, and at two sections of tables between the bar
// and the windows. Both grow a section at a time in the order of TILLS. A waiter's section is four seats, at the bar or at two
// tables; a pair of stools has a server who works the pair. Customers sit, a waiter takes the order, fetches the plate from the
// nearest kitchen along the aisle behind the bar (round the end of the bar to the tables) and puts it down, and the customer eats
// and pays at the seat
var PLATES = ['pw/SM_Plate_Burger_01', 'pw/SM_Plate_Salad_01', 'pw/SM_Plate_Steak_01'];

function buildBar(hall) {
  var B = PLAN.bar;
  var x = B.east;
  var server = null;
  TILLS.forEach(function (t, i) {
    var lane = t.k === 'lane';
    var tables = B.tables[i];
    var n = lane ? B.sec : 1;
    var w = n * B.pitch;
    var x0 = Math.round((x - w) * 100) / 100;
    if (!tables) x = x0;
    var xm = x0 + w / 2;
    var b = hall.lv[t.lv] = hall.lv[t.lv] || new Batch();
    var seats = [];
    var stand;
    if (tables) {
      // two tables with a chair either side of each; the waiter stands on the walk behind them
      var th = lib.model('pw/Table_Cafe_Round_01').box.h;
      tables.forEach(function (q, k) {
        b.add('pw/Table_Cafe_Round_01', q[0], q[1], 0);
        hall.solids.push({ r: [q[0] - 0.22, q[0] + 0.22, q[1] - 0.22, q[1] + 0.22], lv: t.lv });
        [-1, 1].forEach(function (d) {
          var cx = q[0] + d * 0.42;
          b.add('pw/Chair_Metal_Cafe_01', cx, q[1], d < 0 ? Math.PI / 2 : -Math.PI / 2);
          hall.solids.push({ r: [cx - 0.15, cx + 0.15, q[1] - 0.15, q[1] + 0.15], lv: t.lv });
          var plate = mesh(PLATES[(i + k + d + 1) % PLATES.length], q[0] + d * 0.12, q[1], 0, th);
          plate.traverse(function (o) { o.castShadow = false; });
          plate.visible = false;
          root.add(plate);
          seats.push({ x: cx, z: q[1], who: null, plate: plate, dirty: 0, appr: [cx, B.walk], face: d < 0 ? Math.PI / 2 : -Math.PI / 2, at: [q[0], B.walk], lv: t.lv });
        });
      });
      xm = tables.reduce(function (a, q) { return a + q[0]; }, 0) / tables.length;
      stand = [xm, B.walk];
    } else {
      // the counter in runs of 1: two for a section, and one for a pair of stools, laid by the first of the pair
      var pair = t.k === 'self' && (i === 0 || TILLS[i - 1].k !== 'self' || TILLS[i - 1].lv !== t.lv);
      if (lane) {
        b.add('pw/SM_Bar_Section_20', x0 + 0.5, B.z, 0);
        b.add('pw/SM_Bar_Section_20', x0 + 1.5, B.z, 0);
      } else if (pair) b.add('pw/SM_Bar_Section_20', x0, B.z, 0);
      hall.solids.push({ r: [x0, x0 + w, B.z - 0.2, B.z + 0.2], lv: t.lv });
      for (var s = 0; s < n; s++) {
        var sx = x0 + (s + 0.5) * B.pitch;
        b.add('pw/SM_BarStool_Diner_01', sx, B.stool, 0);
        hall.solids.push({ r: [sx - 0.12, sx + 0.12, B.stool - 0.12, B.stool + 0.12], lv: t.lv });
        var plate = mesh(PLATES[(i + s) % PLATES.length], sx, B.z + 0.02, 0, 0.55);
        plate.traverse(function (o) { o.castShadow = false; });
        plate.visible = false;
        root.add(plate);
        seats.push({ x: sx, z: B.stool, who: null, plate: plate, dirty: 0, appr: [sx, B.walk], face: Math.PI, at: [sx, B.aisle], lv: t.lv });
      }
      // napkins and condiments along the counter, one set to a pair of stools
      for (var k2 = 0; k2 < n; k2 += 2) b.add(k2 % 4 ? 'pw/SM_NapkinDispenser_01' : 'pw/SM_CondimentCaddy_01', x0 + (k2 + 1) * B.pitch, B.z - 0.03, 0, 0.55);
      stand = [lane ? xm : x0, B.aisle];
    }
    // the waiter of a section and the server of a pair of stools work the aisle; the server's second stool shares them
    var first = lane || i === 0 || TILLS[i - 1].k !== 'self' || TILLS[i - 1].lv !== t.lv;
    if (first) {
      var f = crew('shop/character-employee', 'idle');
      f.obj.position.set(stand[0], 0, stand[1]);
      f.obj.rotation.y = 0;
      var g = new THREE.Group();
      g.add(f.obj);
      g.visible = false;
      root.add(g);
      hall.items.push({ g: g, lv: t.lv });
      hall.staff.push(f);
      f.plate = carried(f, PLATES[i % PLATES.length], 0.8);
      f.home = stand;
      f.owner = i;
      server = f;
    }
    seats.forEach(function (q) { hall.seats.push(q); });
    var staffed = i === server.owner;
    hall.tills.push({ k: t.k, staff: staffed ? 1 : 0, idx: i, x: xm, z: B.walk, till: [xm, 0.6, tables ? tables[0][1] : B.z + 0.05], cashier: server, seats: seats });
  });
}

// the way out for one who has paid: from the seat back to the walk and out to the door
function outPath(x, z, en, from) {
  if (!PLAN.bar) return [{ x: x, z: z }, { x: x, z: PLAN.bank.exit }, { x: en.x, z: PLAN.bank.exit }, { x: en.x, z: SH.front + 0.4 }];
  var pts = [{ x: x, z: z }];
  if (from) pts.push({ x: from[0], z: from[1] });
  if (!walkTo(pts, en.x, SH.front - 0.7)) pts.push({ x: en.x, z: SH.front - 0.7 });
  pts.push({ x: en.x, z: SH.front + 0.4 });
  return pts;
}

function buildFront() {
  var bk = PLAN.bank;
  var b = new Batch();
  var hall = { items: [], shown: -1, add: true, tills: [], staff: [], solids: [], lv: {}, seats: [] };
  PLAN.entrances.forEach(function (en) {
    [-0.5, 0.5].forEach(function (o) { b.add('furn/rugDoormat', en.x + o, SH.front - 0.45, 0, 0.004); });
    b.add(PLAN.stackM || 'pw/Basket_Stack_01', en.basket[0], en.basket[1], 0);
    hall.solids.push({ r: [en.basket[0] - 0.2, en.basket[0] + 0.2, en.basket[1] - 0.2, en.basket[1] + 0.2], lv: 0 });
    // the greeter stands by the baskets from the first day
    var g = crew('shop/character-employee', 'idle');
    g.obj.position.set(en.greeter[0], 0, en.greeter[1]);
    g.obj.rotation.y = en.greeter[2];
    root.add(g.obj);
    hall.items.push({ g: g.obj, lv: 0 });
    hall.staff.push(g);
    hall.solids.push({ r: [en.greeter[0] - 0.2, en.greeter[0] + 0.2, en.greeter[1] - 0.2, en.greeter[1] + 0.2], lv: 0 });
  });
  root.add(b.group());
  var li = 0;
  var ki = 0;
  // the first till stands at the east end, by the grocery entrance
  // a bank may leave a gap for the way in (bank.gap, the x range kept clear), and moves with its z
  var bz = bk.z - 0.5;
  var gap = bk.gap;
  var TW = PLAN.tillW || { lane: 1.9, self: 1.3 };
  var cx = bk.x + TILLS.reduce(function (w, t) { return w + TW[t.k]; }, 0) + (gap ? gap[1] - gap[0] : 0);
  if (PLAN.bar) buildBar(hall);
  else TILLS.forEach(function (t) {
    var tw = TW[t.k];
    cx -= tw;
    if (gap && cx < gap[1] && cx + tw > gap[0]) cx = gap[0] - tw;
    // the floor of the bank grows with its tills
    hall.lv[t.lv] = hall.lv[t.lv] || new Batch();
    hall.lv[t.lv].geom(patch(square([[cx, bz - 1.25], [cx + tw, bz + 1.35]])), finishMat(PLAN.bankFloor || 0xc4cad8), 0.045);
    hall.tills.push(t.k === 'lane' ? lane(hall, li++, t.lv, cx + 0.95) : kiosk(hall, ki++, t.lv, cx + 0.35));
  });
  hall.tills.push(gardenTill);
  hall.staff.push(gardenTill.cashier);
  // the attendant who watches the self checkouts, and the service desk by the grocery entrance
  if (!PLAN.bar) {
    var att = crew('shop/character-employee', 'idle');
    att.obj.position.set(bk.x - 0.25, 0, bz + 0.3);
    att.obj.rotation.y = Math.PI / 2;
    att.obj.visible = false;
    root.add(att.obj);
    hall.items.push({ g: att.obj, lv: 3 });
    hall.staff.push(att);
    hall.solids.push({ r: [bk.x - 0.45, bk.x + 0.15, bz + 0.1, bz + 0.5], lv: 3 });
    hall.lv[3] = hall.lv[3] || new Batch();
    hall.lv[3].add(PLAN.attM || 'pw/SelfCheckout_Attendant_01', bk.x + 0.03, bz + 0.3, -Math.PI / 2);
  }
  var desk = new THREE.Group();
  for (var di = 0; di < PLAN.desk.n; di++) {
    var dm = mesh(PLAN.deskM || 'pw/ServiceDesk_20', PLAN.desk.x + di * 1.0, PLAN.desk.z, Math.PI);
    if (PLAN.desk.n < 3 || di !== 1) {
      var cl = crew('shop/character-employee', 'idle');
      cl.obj.position.set(0, 0, -0.42);
      dm.add(cl.obj);
      hall.staff.push(cl);
    }
    desk.add(dm);
  }
  desk.visible = false;
  root.add(desk);
  hall.items.push({ g: desk, lv: 7 });
  hall.solids.push({ r: [PLAN.desk.x - 0.5, PLAN.desk.x + 1.0 * PLAN.desk.n - 0.5, PLAN.desk.z - 0.3, PLAN.desk.z + 0.9], lv: 7 });
  PLAN.front.forEach(function (it) {
    var w = 0.5;
    hall.lv[it[0]] = hall.lv[it[0]] || new Batch();
    if (it[1] === 'carts') {
      hall.lv[it[0]].add('pw/CartCorral_Indoor_20', it[2] + 0.5, it[3], 0);
      hall.lv[it[0]].add('pw/ShoppingCart_Nested_3_01', it[2] + 0.5, it[3], Math.PI / 2);
      w = 1.2;
    } else hall.lv[it[0]].add(it[1], it[2], it[3], it[4], it[5]);
    hall.solids.push({ r: [it[2] - 0.3, it[2] + w - 0.1, it[3] - 0.3, it[3] + 0.3], lv: it[0] });
  });
  // what a level adds without people in it is one merged batch
  Object.keys(hall.lv).forEach(function (lv) {
    var g = hall.lv[lv].group();
    g.visible = false;
    root.add(g);
    hall.items.push({ g: g, lv: +lv });
  });
  places.hall = hall;
  addPick('hall', (westX() + SH.edge) / 2, bz + 0.5, SH.edge - westX(), 3.2);
  decor(PLAN.decor.front, true);
}

// glass doors that slide apart when someone comes near; a fixed pane either side, a rail across the top
var glass = new THREE.MeshLambertMaterial({ color: 0xbfe6f2, transparent: true, opacity: 0.38, depthWrite: false });
var ents = [];
function buildDoors() {
  var pane = new THREE.BoxGeometry(0.72, 0.9, 0.03);
  var edge = new THREE.BoxGeometry(0.03, 0.9, 0.05);
  PLAN.entrances.forEach(function (en) {
    var rail = new THREE.Mesh(new THREE.BoxGeometry(en.w, 0.08, 0.16), flat(0x50566a));
    rail.position.set(en.x, 0.96, SH.front);
    root.add(rail);
    var d = { x: en.x, open: 0, panes: [] };
    [-1, 1].forEach(function (sd) {
      var fixed = new THREE.Mesh(pane, glass);
      fixed.position.set(en.x + sd * (en.w / 2 - 0.42), 0.47, SH.front + 0.05);
      root.add(fixed);
      var g = new THREE.Group();
      g.add(new THREE.Mesh(pane, glass));
      [-0.35, 0.35].forEach(function (ex) {
        var e = new THREE.Mesh(edge, flat(0x8d93a6));
        e.position.x = ex;
        g.add(e);
      });
      g.position.set(en.x + sd * 0.36, 0.47, SH.front - 0.05);
      root.add(g);
      d.panes.push({ g: g, sd: sd, x: en.x });
    });
    ents.push(d);
  });
}

function doorsStep(dt) {
  ents.forEach(function (d) {
    var near = false;
    for (var i = 0; i < people.length && !near; i++) {
      var p = people[i].f.obj.position;
      if (people[i].path && Math.abs(p.x - d.x) < 1.6 && Math.abs(p.z - SH.front) < 1.4) near = true;
    }
    var want = near ? 1 : 0;
    if (want === d.open) return;
    d.open = want > d.open ? Math.min(1, d.open + dt * 2.5) : Math.max(0, d.open - dt * 1.5);
    var e = d.open * d.open * (3 - 2 * d.open);
    d.panes.forEach(function (q) { q.g.position.x = q.x + q.sd * (0.36 + e * 0.7); });
  });
}

function addPick(id, x, z, w, d) {
  var pick = new THREE.Mesh(new THREE.BoxGeometry(w, 1.2, d), new THREE.MeshBasicMaterial({ visible: false }));
  pick.position.set(x, 0.6, z);
  pick.userData.id = id;
  root.add(pick);
  picks.push(pick);
  return pick;
}

// a place that shows a different set of pieces at each of its levels; level 0 is the bare site
function levels(n) {
  var out = [];
  for (var i = 0; i <= n; i++) out.push(new Batch());
  return out;
}

function finishPlace(id, batches) {
  var pl = { items: [], shown: -1 };
  batches.forEach(function (b, lv) {
    var g = b.group();
    g.visible = false;
    root.add(g);
    pl.items.push({ g: g, lv: lv, only: lv === 0 });
  });
  places[id] = pl;
  return pl;
}

// The garden center is a fenced yard outside the west wall, next to Home & More, its gate on the lot. Before it is built
// the corner is a lawn with a bench or two; each level then adds tables of flowers, potted plants, young trees and
// lights. The fence comes in one unit pieces with a post at each end, so every run, and the gate opening, ends on a post
// everything in the yard is laid out from its rectangle: a distance from its west edge (x) or its north edge (z)
var gardenTill;
var FLOWERS = ['shop/display-flowers', 'shop/display-flowers@7,1>3,1;11,1>15,2', 'shop/display-flowers@7,1>11,1;15,2>2,1',
  'shop/display-flowers@7,1>9,1;11,1>3,1'];

function buildGarden() {
  var lv = levels(4);
  var x0 = SH.garden.rect[0];
  var x1 = SH.garden.rect[1];
  var z0 = SH.garden.rect[2];
  var z1 = SH.garden.rect[3];
  [[2.55, 3.3], [1.55, 1.1], [3.15, 1.9]].forEach(function (p, i) { lv[0].add(i % 2 ? 'nature/flower_yellowA' : 'nature/flower_redA', x0 + p[0], z0 + p[1], i); });
  lv[0].add('furn/bench', x0 + 2.35, z0 + 2.5, -Math.PI / 2);
  lv[0].add('furn/bench', x0 + 2.35, z0 + 4.3, -Math.PI / 2);
  var step = (x1 - x0) / 5;
  // the levels add up, so each piece is in the batch of the level that brings it
  lv[1].slab(flat(GRAVEL), x0, x1, z0, z1, 0.006, 0.02);
  lv[1].slab(flat(PAVE), x0 + 2 * step, x0 + 3 * step, z1, SH.lot[0], 0.004, 0.02);
  for (var i = 0; i < 5; i++) {
    if (i !== 2) lv[1].add('forest/fence', x0 + (i + 0.5) * step, z1, 0);
    lv[1].add('forest/fence', x0 + (i + 0.5) * step, z0, 0);
    lv[1].add('forest/fence', x0, z0 + (i + 0.5) * (z1 - z0) / 5, Math.PI / 2);
  }
  [-0.74, 0.74].forEach(function (o) { lv[1].block(flat(0x50566a), SH.garden.gate + o - 0.03, SH.garden.gate + o + 0.03, z1 - 0.03, z1 + 0.03, 0, 1.0); });
  lv[1].block(flat(0x2f3446), SH.garden.gate - 0.8, SH.garden.gate + 0.8, z1 - 0.04, z1 + 0.02, 0.78, 1.08);
  boardAtlas(lv[1], { text: 'board.garden_center', x: SH.garden.gate, y: 0.93, z: z1 + 0.03, w: 1.5, h: 0.28 });
  lv[1].add('skate/pallet', x0 + 0.5, z0 + 4.65, 0.2);
  for (var sb = 0; sb < 6; sb++) lv[1].add('food/bag', x0 + 0.5 + (sb % 2 - 0.5) * 0.2, z0 + 4.65 + (sb % 3 - 1) * 0.1, sb, 0.16 + (sb >> 1) * 0.06);
  // flower displays in pairs, a row more each level, with the gate's path between the two columns
  [[1, 4.1], [2, 2.7], [3, 1.3]].forEach(function (r, ri) {
    [1.2, 3.35].forEach(function (x, ci) {
      lv[r[0]].add(FLOWERS[(ri + ci) % 4], x0 + x - 0.42, z0 + r[1], 0);
      lv[r[0]].add(FLOWERS[(ri + ci + 2) % 4], x0 + x + 0.42, z0 + r[1], 0);
    });
  });
  for (var t = 0; t < 6; t++) lv[3].add('furn/pottedPlant', x0 + 0.75 + t * 0.72, z0 + 0.38, t);
  [[1.25, 4.7], [4.05, 4.4], [4.25, 1.2]].forEach(function (p, i) {
    lv[3].add('surv/bucket', x0 + p[0], z0 + p[1], i);
    lv[3].add(['nature/flower_redA', 'nature/flower_yellowA', 'nature/flower_purpleA'][i], x0 + p[0], z0 + p[1], i, 0.17);
  });
  [[x0 + 0.25, z0 + 3.4], [x0 + 0.25, z0 + 2.0], [x1 - 0.3, z0 + 3.4], [x1 - 0.3, z0 + 2.0]].forEach(function (p, i) { lv[4].add('flora/mk-common-3-lo*0.2', p[0], p[1], i); });
  lamp(lv[4], 'roads/light-square', x0 + 0.2, z0 + 0.25, Math.PI);
  lamp(lv[4], 'roads/light-square', x1 - 0.2, z0 + 0.25, Math.PI);
  var pl = finishPlace('garden', lv);
  pl.add = true;
  // the garden's own till outside the gate, its cashier on the east side and the one paying on the west; the next
  // in line waits behind on the paving
  var gt = SH.garden.till;
  var desk = mesh('arcade/cash-register', gt[0], gt[1], -Math.PI / 2);
  var cashier = crew('shop/character-employee', 'idle');
  cashier.obj.position.set(0, 0, -0.5);
  desk.add(cashier.obj);
  desk.visible = false;
  root.add(desk);
  pl.items.push({ g: desk, lv: 1 });
  var qx = gt[0] - 0.55;
  gardenTill = { k: 'garden', till: [gt[0], 0.8, gt[1]], cashier: cashier, head: [gt[0] + 0.5, gt[1]],
    spot: function (n) { return n ? [qx, gt[1] + 0.5 * n, Math.PI] : [qx, gt[1], Math.PI / 2]; } };
  pl.pick = addPick('garden', (x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0);
}

// The diner's patio is the garden center's yard seen as an outdoor dining area: the same fence and gate and the same
// window where an order is paid, with round tables and their chairs in rows either side of the path
function buildPatio() {
  var lv = levels(4);
  var x0 = SH.garden.rect[0];
  var x1 = SH.garden.rect[1];
  var z0 = SH.garden.rect[2];
  var z1 = SH.garden.rect[3];
  [[2.55, 3.3], [1.55, 1.1], [3.15, 1.9]].forEach(function (p, i) { lv[0].add(i % 2 ? 'nature/flower_yellowA' : 'nature/flower_redA', x0 + p[0], z0 + p[1], i); });
  lv[0].add('furn/bench', x0 + 2.35, z0 + 2.5, -Math.PI / 2);
  lv[0].add('furn/bench', x0 + 2.35, z0 + 4.3, -Math.PI / 2);
  yardShell(lv, 0xd9cdb8, 'board.patio');
  // a table and two chairs: the chairs north and south of it, facing it
  function set(l, x, z) {
    lv[l].add('pw/Table_Cafe_Round_01', x, z, 0);
    lv[l].add('pw/Chair_Metal_Cafe_01', x, z - 0.4, 0);
    lv[l].add('pw/Chair_Metal_Cafe_01', x, z + 0.4, Math.PI);
  }
  [[1, 4.1], [2, 2.7], [3, 1.3]].forEach(function (r) {
    [1.2, 3.35].forEach(function (x) { set(r[0], x0 + x, z0 + r[1]); });
  });
  [[x0 + 0.35, z0 + 3.3], [x1 - 0.35, z0 + 3.3], [x0 + 0.35, z0 + 0.6], [x1 - 0.35, z0 + 0.6]].forEach(function (p) { lv[3].add('pw/SM_Patio_Heater_01', p[0], p[1], 0); });
  [[x0 + 0.3, z0 + 4.6], [x1 - 0.3, z0 + 4.6]].forEach(function (p) { lv[4].add('pw/Planter_Tall_01', p[0], p[1], 0); });
  for (var t = 0; t < 4; t++) lv[4].add('furn/pottedPlant', x0 + 0.9 + t * 0.9, z0 + 0.25, t);
  lamp(lv[4], 'roads/light-square', x0 + 0.2, z0 + 0.25, Math.PI);
  lamp(lv[4], 'roads/light-square', x1 - 0.2, z0 + 0.25, Math.PI);
  finishYard(lv);
}

// the fenced yard outside the west wall, as the garden center and the patio have it: the slab, the fence with the gate on
// the lot, the board over the gate
function yardShell(lv, slab, text) {
  var x0 = SH.garden.rect[0];
  var x1 = SH.garden.rect[1];
  var z0 = SH.garden.rect[2];
  var z1 = SH.garden.rect[3];
  var step = (x1 - x0) / 5;
  lv[1].slab(flat(slab), x0, x1, z0, z1, 0.006, 0.02);
  lv[1].slab(flat(PAVE), x0 + 2 * step, x0 + 3 * step, z1, SH.lot[0], 0.004, 0.02);
  for (var i = 0; i < 5; i++) {
    if (i !== 2) lv[1].add('forest/fence', x0 + (i + 0.5) * step, z1, 0);
    lv[1].add('forest/fence', x0 + (i + 0.5) * step, z0, 0);
    lv[1].add('forest/fence', x0, z0 + (i + 0.5) * (z1 - z0) / 5, Math.PI / 2);
  }
  // the gate is the gap in the fence: a post at each side of it and the header across
  var gx = x0 + 2.5 * step;
  [-1, 1].forEach(function (o) { lv[1].block(flat(0x50566a), gx + o * step / 2 - 0.03, gx + o * step / 2 + 0.03, z1 - 0.03, z1 + 0.03, 0, 1.0); });
  lv[1].block(flat(0x2f3446), gx - step / 2, gx + step / 2, z1 - 0.04, z1 + 0.02, 0.78, 1.08);
  boardAtlas(lv[1], { text: text, x: gx, y: 0.93, z: z1 + 0.03, w: step - 0.04, h: 0.28 });
}

// the yard's own till outside the gate, its cashier on the east side and the one paying on the west; the next in line
// waits behind on the paving
function finishYard(lv) {
  var pl = finishPlace('garden', lv);
  pl.add = true;
  var gt = SH.garden.till;
  var desk = mesh(SH.garden.desk || 'arcade/cash-register', gt[0], gt[1], -Math.PI / 2);
  var cashier = crew('shop/character-employee', 'idle');
  cashier.obj.position.set(0, 0, SH.garden.cash || -0.5);
  desk.add(cashier.obj);
  desk.visible = false;
  root.add(desk);
  pl.items.push({ g: desk, lv: 1 });
  var qx = gt[0] - 0.55;
  gardenTill = { k: 'garden', till: [gt[0], 0.8, gt[1]], cashier: cashier, head: [gt[0] + 0.5, gt[1]],
    spot: function (n) { return n ? [qx, gt[1] + 0.5 * n, Math.PI] : [qx, gt[1], Math.PI / 2]; } };
  pl.pick = addPick('garden', (SH.garden.rect[0] + SH.garden.rect[1]) / 2, (SH.garden.rect[2] + SH.garden.rect[3]) / 2, SH.garden.rect[1] - SH.garden.rect[0], SH.garden.rect[3] - SH.garden.rect[2]);
  return pl;
}

// The east wing: four rooms along the east wall, each a place whose levels add one piece from plan.js. Before a room is
// bought it holds an opening soon board; its floor and walls are part of the building
var WING_IDS = ['serv', 'rest', 'lounge', 'head', 'patio'];

function wingIds() {
  return WING_IDS.filter(function (id) { return PLAN.wing[id]; });
}

function buildWing() {
  decor(PLAN.decor.wing, true);
  // the bar and sign over the doorway in the x 15 wall
  if (SH.wingDoor.bar !== false && SH.nav.gaps.length) {
    var dw = new THREE.Group();
    var lb = new Batch();
    var doors = [[SH.wingDoor.in[1], PLAN.wingBoard || 'board.service_restrooms']];
    if (SH.wingDoor.rest) doors = [[SH.wingDoor.in[1], caps(PL.serv.name)], [SH.wingDoor.rest.in[1], caps(PL.rest.name)]];
    doors.forEach(function (d) {
      lb.block(flat(0x7f8597), SH.edge - 0.3, SH.edge + 0.3, d[0] - 0.5, d[0] + 0.5, 0.82, 1.0);
    });
    dw.add(lb.group());
    doors.forEach(function (d) {
      dw.add(boardFace({ text: d[1], x: SH.edge - 0.32, z: d[0], y: 0.9, w: 1.1, h: 0.3, r: -Math.PI / 2 }));
    });
    root.add(dw);
  }
  wingIds().forEach(function (id) {
    var r = PLAN.wing[id];
    var cx = (r.rect[0] + r.rect[1]) / 2;
    var cz = (r.rect[2] + r.rect[3]) / 2;
    var pl = { items: [], shown: -1, add: true, staff: [], foot: [] };
    var site = board({ text: tl('board.opening_soon', { name: caps(PL[id].name) }), x: cx, z: cz, y: 0.6, w: 1.3, h: 0.5, post: true });
    site.visible = false;
    root.add(site);
    pl.items.push({ g: site, lv: 0, only: true });
    renewed(r.ups);
    r.ups.forEach(function (u, k) {
      var pc = { k: k, b: new Batch(), x: new THREE.Group(), spots: [], foot: [] };
      u.piece.forEach(function (e) { entry(pc, { a: { cx: cx, cz: cz }, i: k }, e); });
      var g = new THREE.Group();
      g.add(pc.b.group(), pc.x);
      g.visible = false;
      root.add(g);
      pl.items.push({ g: g, lv: k + 1, rep: u.ri && u.ri.map(function (j) { return j + 1; }) });
      pl.foot[k + 1] = pc.foot;
      if (pc.staff) pl.staff.push({ f: pc.staff, g: g });
    });
    places[id] = pl;
    pl.pick = addPick(id, cx, cz, r.rect[1] - r.rect[0], r.rect[3] - r.rect[2]);
  });
}

// a pylon sign by the street with the store's name; "Market" until most of the store is open
function boxPylon() {
  var g = new THREE.Group();
  var posts = [];
  [-1, 1].forEach(function (sd) {
    var post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.4, 0.16), flat(0x50566a));
    post.position.set(sd * 0.9, 1.2, -0.16);
    post.castShadow = true;
    g.add(post);
    posts.push(post);
  });
  var c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  var mat = new THREE.MeshLambertMaterial({ map: tex, emissiveMap: tex, emissive: 0x000000 });
  var board = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.15, 0.14), [flat(0x3a3d4a), flat(0x3a3d4a), flat(0x3a3d4a), flat(0x3a3d4a), mat, flat(0x3a3d4a)]);
  board.position.y = 2.0;
  board.castShadow = true;
  g.add(board);
  g.position.set(SH.pylon ? SH.pylon[0] : 21.2, 0, SH.pylon ? SH.pylon[1] : 8.8);
  root.add(g);
  pylon = { c: c, tex: tex, mat: mat, big: null, posts: posts, board: board };
  var sg = new THREE.Mesh(openBoard(), openSign.faces);
  sg.position.set(0, 1.12, 0.03);
  g.add(sg);
}
var pylon;
var openSign = null;

// the OPEN / CLOSED board: one canvas, shared by the pylon and the doors
function openBoard() {
  if (!openSign) {
    var sc = document.createElement('canvas');
    sc.width = 256;
    sc.height = 96;
    var st = new THREE.CanvasTexture(sc);
    st.colorSpace = THREE.SRGBColorSpace;
    var sm = new THREE.MeshLambertMaterial({ map: st, emissiveMap: st, emissive: 0x000000 });
    var rim = flat(0x3a3d4a);
    openSign = { c: sc, tex: st, mat: sm, on: null, faces: [rim, rim, rim, rim, sm, rim] };
  }
  return new THREE.BoxGeometry(0.9, 0.34, 0.06);
}

function paintOpen(on) {
  if (openSign.on === on) return;
  openSign.on = on;
  var x = openSign.c.getContext('2d');
  x.fillStyle = on ? '#1f9d55' : '#c62828';
  x.fillRect(0, 0, 256, 96);
  x.strokeStyle = '#fff';
  x.lineWidth = 6;
  x.strokeRect(6, 6, 244, 84);
  x.fillStyle = '#fff';
  dir(x);
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  var word = tl(on ? 'sign.open' : 'sign.closed');
  fitFont(x, [word], 220, 56);
  x.fillText(word, 128, 52, 220);
  openSign.tex.needsUpdate = true;
}

function paintPylon() {
  if (pylon.own) return;
  var big = order.filter(has).length >= Math.min(8, Math.ceil(kind().depts.length * 0.75));
  var key = (big ? 'b' : 's') + S.cur + here().lk.on + kind().id;
  if (pylon.big === key) return;
  pylon.big = key;
  var pl = LK[here().lk.on].pylon;
  var x = pylon.c.getContext('2d');
  var n = S.cur > 0;
  x.fillStyle = '#2a2e3f';
  x.fillRect(0, 0, 512, 256);
  rr(x, 12, 12, 488, 232, 38);
  var gr = x.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, pl.panel[0]);
  gr.addColorStop(1, pl.panel[1]);
  x.fillStyle = gr;
  x.fill();
  x.save();
  x.clip();
  x.fillStyle = pl.band;
  x.fillRect(0, 186, 512, 70);
  x.fillStyle = 'rgba(255,255,255,0.35)';
  x.fillRect(0, 186, 512, 3);
  rr(x, 18, 18, 488, 232, 38);
  x.strokeStyle = 'rgba(70,40,0,0.16)';
  x.lineWidth = 12;
  x.stroke();
  x.restore();
  x.fillStyle = pl.star;
  x.strokeStyle = '#8a6410';
  x.lineWidth = 5;
  star(x, 84, 98, 50);
  x.fill();
  x.stroke();
  x.fillStyle = pl.text;
  dir(x);
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  var tx = n ? 262 : 300;
  var tw = n ? 200 : 280;
  var nm = tl('sign.main_street').split('\n');
  fitFont(x, nm, tw, 84);
  nm.forEach(function (l, i) { x.fillText(l, tx, nm.length > 1 ? 66 + i * 74 : 103, tw); });
  x.fillStyle = '#fff';
  var word = tl((kind().sign || ['sign.market', 'sign.supercenter'])[big ? 1 : 0]);
  fitFont(x, [word], 440, 46);
  x.fillText(word, 256, 222, 440);
  if (n) {
    x.beginPath();
    x.arc(434, 100, 54, 0, Math.PI * 2);
    x.fillStyle = pl.band;
    x.fill();
    x.lineWidth = 7;
    x.strokeStyle = '#fff';
    x.stroke();
    x.fillStyle = '#fff';
    x.font = font(S.cur > 8 ? 54 : 70);
    x.fillText('#' + (S.cur + 1), 434, 106);
  }
  pylon.tex.needsUpdate = true;
}

// in front of the store: a paved apron, the parking lot with a walkway to each entrance, the sidewalk and the street,
// and across the street the neighbourhood. Behind and beside: the yard with the service road, the tire bay drive, woods
// The neighbourhood: a side street down from the main street at each end of the houses, turning into the residential
// street behind the first row; sidewalks, a drive and a front path to every house, a car in some drives, fenced back
// gardens between the first two rows and lamps along the residential street
function homes(b) {
  var sx = HOMES.side;
  var sz = HOMES.street;
  var walk = flat(PAVE);
  [-1, 1].forEach(function (s) {
    for (var z = 15; z < sz - 1; z += 3) b.add('roads/road-straight', s * sx, z, Math.PI / 2, 0.002);
    b.add('roads/road-bend', s * sx, sz, s > 0 ? Math.PI : -Math.PI / 2, 0.002);
    b.slab(walk, s * (sx - 1.9) - 0.4, s * (sx - 1.9) + 0.4, 14.4, sz - 2.3, 0, 0.02);
    b.slab(walk, s * (sx + 1.9) - 0.4, s * (sx + 1.9) + 0.4, 14.4, sz + 2.3, 0, 0.02);
  });
  for (var x = -sx + 3; x < sx - 1; x += 3) b.add('roads/road-straight', x, sz, 0, 0.002);
  b.slab(walk, -sx + 1.5, sx - 1.5, sz - 2.3, sz - 1.5, 0, 0.02);
  b.slab(walk, -sx - 2.3, sx + 2.3, sz + 1.5, sz + 2.3, 0, 0.02);
  for (var lx = -28; lx <= 28; lx += 14) lamp(b, 'roads/light-curved', lx, sz + 2.05, 0);
  var drive = flat(0xc9c3b6);
  var path = flat(0xddd3bf);
  HOMES.lots.forEach(function (l, i) {
    b.add(l.ref, l.x, l.z, l.rot);
    var z0 = Math.min(l.z, l.walk);
    var z1 = Math.max(l.z, l.walk);
    b.slab(drive, l.dx - 0.65, l.dx + 0.65, z0, z1, 0.012, 0.02);
    b.slab(path, l.x - 0.3, l.x + 0.3, z0, z1, 0.01, 0.02);
    if (l.car) b.add(CARS[i % CARS.length], l.dx, l.walk + (l.rot ? 1.6 : -1.6), l.rot ? Math.PI : 0, 0.01);
  });
  // the back fence between the first two rows, and one between each pair of back gardens from the houses to it. Each
  // piece has its posts 1.28 apart, so pieces that far apart share a post
  for (var fi = 0; fi < 55; fi++) b.add('sub/fence', -34.36 + fi * 68.72 / 54, 23, 0);
  for (var px = -35; px <= 35; px += 7) [22.36, 21.08].forEach(function (fz) { b.add('sub/fence', px, fz, Math.PI / 2); });
}

// The world every store type shares: the street across the front with its sidewalks and lamps, the houses beyond it, the
// stream's bridge, the country and the lake house. The country's trees and the shade under them are worked out against
// the supercenter's yards, so a type with other grounds is drawn over that ground
var SIDE_N = 9.6;
var natureTrees = [];
var townTrees = [];
var natureOpen = [];
function buildOutside() {
  var b = new Batch();
  b.slab(flat(PAVE), -STREET - 1.5, STREET + 1.5, SIDE_N, 10.5, 0, 0.02);
  var sx = HOMES.side;
  // the far sidewalk stops where each side street comes in
  [[-STREET - 1.5, -sx - 1.5], [-sx + 1.5, sx - 1.5], [sx + 1.5, STREET + 1.5]].forEach(function (r) { b.slab(flat(PAVE), r[0], r[1], 13.5, 14.4, 0, 0.02); });
  b.slab(flat(ASPHALT), -STREET - 1.5, STREET + 1.5, 10.5, 13.5, 0, 0.015);
  for (var x = -STREET; x <= STREET; x += 3) {
    b.add(Math.abs(x) < 1 ? 'roads/road-crossing' : Math.abs(Math.abs(x) - sx) < 1 ? 'roads/road-intersection' : 'roads/road-straight', x, 12, Math.abs(Math.abs(x) - sx) < 1 ? Math.PI : 0, 0.002);
  }
  for (var lx = -48; lx <= 48; lx += 8) if (Math.abs(Math.abs(lx + 4) - sx) > 2.5) lamp(b, 'roads/light-curved', lx + 4, 14.15, 0);
  homes(b);
  // the stream on the west runs under the street on a short bridge
  var bx = LAND.BRIDGE.x;
  b.block(flat(0x9a968c), bx - 8, bx + 8, 9.35, 14.65, -0.75, -0.02);
  [9.35, 14.4].forEach(function (rz) {
    b.block(flat(0xb9b4a8), bx - 8, bx + 8, rz, rz + 0.25, -0.02, 0.5);
    [-8, 7.7].forEach(function (rx) { b.block(flat(0xa39e92), bx + rx, bx + rx + 0.3, rz - 0.05, rz + 0.3, -0.02, 0.75); });
  });
  root.add(b.group());
  var yards = scatterNature(SUPER.shell.nature.zones, SUPER.shell.nature.clear, null, NATURE_SEED);
  var woods = scatterNature(NATURE.outer.zones, [], null, yards.seed);
  var town = scatterNature(NATURE.town.zones, NATURE.town.clear, NATURE.town.singles, woods.seed);
  plantWoods(woods);
  plantNature(town, root);
  townTrees = woods.trees.concat(town.trees);
  natureTrees = yards.trees.concat(woods.trees, town.trees);
  natureOpen = yards.trees.concat(shadeOpen, town.trees);
  buildLand();
  buildCabin();
}

// The building and its site, drawn into the group of the store type on screen by the builder its shell names: the paving
// round it, the scenery, the lot, the taxi stand, the stockroom and its dock, the pylon, the walls and the doors. A type
// with another kind of building adds a builder here; the supercenter's is the box. The box* functions (lot, taxi stand, dock,
// walls, pylon, racking) are laid out for that building's own plan and are not for another kind to reuse
var NATURE_SEED = 7;
var siteTrees = [];

function buildBox() {
  var b = new Batch();
  b.slab(flat(PAVE), PLAN.tireBay ? westX() - 3 : SH.lotX[0], 22.9, SH.front, SH.lot[0], 0, 0.02);
  // the yard behind the store, the service road down the east side and the tire bay's drive on the west
  b.slab(flat(ASPHALT), westX() - 4, 26.5, -40, SH.sb - 0.3, 0.008, 0.02);
  b.slab(flat(ASPHALT), 23, 26.5, -40, 10.5, 0.008, 0.02);
  b.slab(flat(ASPHALT), 23, 26.5, SIDE_N, 10.5, 0.016, 0.01);
  PLAN.docks.forEach(function (d) { b.slab(flat(0x8b8f99), d - 1.2, d + 1.2, SH.sb - 0.6, SH.sb - 0.3, 0.12, 0.12); });
  b.add('roads/dumpster', westX() - 1.8, -34.3, 0);
  if (PLAN.tireBay) {
    b.slab(flat(ASPHALT), -26.5, -22.5, -21, 10.5, 0.008, 0.02);
    b.slab(flat(ASPHALT), -26.5, -22.5, SIDE_N, 10.5, 0.016, 0.01);
    var tz = PLAN.tireBay.z;
    b.slab(flat(0xcfc9bd), -22.5, westX() - 0.3, tz - 3.2, tz + 3.2, 0.006, 0.02);
  }
  decor(SH.decor.out);
  root.add(b.group());
  var grounds = scatterNature(SH.nature.zones, SH.nature.clear, null, NATURE_SEED);
  plantNature(grounds, root);
  siteTrees = grounds.trees;
  wash = new THREE.Mesh(new THREE.PlaneGeometry(SH.wing - westX(), SH.front - SH.sb).rotateX(-Math.PI / 2), washMat);
  wash.position.set((SH.wing + westX()) / 2, 0.08, (SH.front + SH.sb) / 2);
  wash.renderOrder = 2;
  root.add(wash);
  boxLot();
  boxTaxi();
  boxDock();
  boxPylon();
  boxShell();
  buildDoors();
}
// The hardware warehouse: a steel shed with a garden center and a storage yard on its west, a lumber canopy against its east
// wall, loading docks and a fenced truck court behind, and a low front with the name on its kerb. Everything is laid out from the
// shell's numbers; the lot, the docks, the yards and the signs take nothing from the supercenter
var WH = { base: 0x8e939c, steel: 0xaab5c3, band: 0xe8821a, cap: 0x5d6672, blue: 0x2f56a8, rib: 0x8d99a9, deck: 0xcfc9bd };
// the parts depot is a white block with a red band
var WH_HW = Object.assign({}, WH);
var WH_AUTO = { base: 0x8e939c, steel: 0xe6e8ec, band: 0xc8372d, cap: 0x6a6f78, blue: 0xc8372d, rib: 0xc3c8d0, deck: 0xcfcdc8 };

function whCuts(a, c, gaps) {
  var cuts = [a];
  (gaps || []).forEach(function (g) { cuts.push(g[0] - g[1] / 2, g[0] + g[1] / 2); });
  cuts.push(c);
  cuts.sort(function (p, q) { return p - q; });
  var out = [];
  for (var i = 0; i < cuts.length; i += 2) if (cuts[i + 1] - cuts[i] > 0.05) out.push([cuts[i], cuts[i + 1]]);
  return out;
}

function whBlock(b, x0, x1, z0, z1, H) {
  b.block(flat(WH.base), x0 - 0.03, x1 + 0.03, z0 - 0.03, z1 + 0.03, 0, 0.35);
  b.block(flat(WH.steel), x0, x1, z0, z1, 0.35, H - 0.14);
  b.block(flat(WH.band), x0 - 0.02, x1 + 0.02, z0 - 0.02, z1 + 0.02, 0.62, 0.8);
  b.block(flat(WH.band), x0 - 0.02, x1 + 0.02, z0 - 0.02, z1 + 0.02, H - 0.5, H - 0.36);
  b.block(flat(WH.cap), x0 - 0.06, x1 + 0.06, z0 - 0.06, z1 + 0.06, H - 0.14, H);
}

// a wall along x at z, and one along z at x, each with gaps given as [middle, width], H high
function whWallX(b, z, a, c, H, gaps) {
  whCuts(a, c, gaps).forEach(function (s) {
    whBlock(b, s[0], s[1], z - 0.12, z + 0.12, H);
    for (var x = Math.ceil(s[0] / 0.9) * 0.9; x < s[1]; x += 0.9) {
      b.block(flat(WH.rib), x - 0.02, x + 0.02, z - 0.14, z - 0.12, 0.82, H - 0.52);
      b.block(flat(WH.rib), x - 0.02, x + 0.02, z + 0.12, z + 0.14, 0.82, H - 0.52);
    }
  });
}

function whWallZ(b, x, a, c, H, gaps) {
  whCuts(a, c, gaps).forEach(function (s) {
    whBlock(b, x - 0.12, x + 0.12, s[0], s[1], H);
    for (var z = Math.ceil(s[0] / 0.9) * 0.9; z < s[1]; z += 0.9) {
      b.block(flat(WH.rib), x - 0.14, x - 0.12, z - 0.02, z + 0.02, 0.82, H - 0.52);
      b.block(flat(WH.rib), x + 0.12, x + 0.14, z - 0.02, z + 0.02, 0.82, H - 0.52);
    }
  });
}

// green chain link along a line: posts, a top rail, a mid rail and a thin mesh band, with gaps [from, to] left open
function whFence(b, x0, z0, x1, z1, gaps) {
  var along = Math.abs(x1 - x0) >= Math.abs(z1 - z0);
  var a0 = along ? Math.min(x0, x1) : Math.min(z0, z1);
  var a1 = along ? Math.max(x0, x1) : Math.max(z0, z1);
  var at = along ? z0 : x0;
  function put(p0, p1, y0, y1, th) {
    if (along) b.block(flat(0x3f6f4a), p0, p1, at - th, at + th, y0, y1);
    else b.block(flat(0x3f6f4a), at - th, at + th, p0, p1, y0, y1);
  }
  var runs = [];
  var p = a0;
  (gaps || []).slice().sort(function (g, h) { return g[0] - h[0]; }).forEach(function (g) { runs.push([p, g[0]]); p = g[1]; });
  runs.push([p, a1]);
  runs.forEach(function (r) {
    if (r[1] - r[0] < 0.05) return;
    var n = Math.max(1, Math.round((r[1] - r[0]) / 1.6));
    var st = (r[1] - r[0]) / n;
    for (var i = 0; i <= n; i++) {
      var t = r[0] + i * st;
      put(t - 0.04, t + 0.04, 0, 0.62, 0.04);
      if (i < n) {
        put(t, t + st, 0.58, 0.62, 0.02);
        put(t, t + st, 0.3, 0.33, 0.02);
        put(t + 0.04, t + st - 0.04, 0.1, 0.55, 0.008);
      }
    }
  });
}

// a trailer on the court backed against a dock, running len north from z
function whTrailer(b, x, z, len) {
  b.block(flat(0xf3f5f7), x - 0.65, x + 0.65, z - len, z, 0.3, 1.3);
  b.block(flat(0xdfe3e8), x - 0.67, x + 0.67, z - len, z - len + 0.08, 0.3, 1.3);
  b.block(flat(WH.band), x - 0.66, x + 0.66, z - len + 0.6, z - len + 1.0, 0.55, 0.75);
  b.block(flat(0x2c3038), x - 0.6, x + 0.6, z - len + 0.2, z - len + 1.1, 0.05, 0.3);
  b.block(flat(0x2c3038), x - 0.6, x + 0.6, z - 0.9, z - 0.2, 0.05, 0.3);
  [-0.4, 0.4].forEach(function (o) { b.block(flat(0x6b7480), x + o - 0.04, x + o + 0.04, z - len + 2.2, z - len + 2.3, 0, 0.3); });
}

function whBox(b, x0, x1, z0, z1, h, c, roof) {
  b.block(flat(c), x0, x1, z0, z1, 0.02, h);
  b.block(flat(roof || WH.cap), x0 - 0.05, x1 + 0.05, z0 - 0.05, z1 + 0.05, h, h + 0.12);
}

// a post and beam shelter, open to the sky so the stock stays in view
function whCanopy(b, x0, x1, z0, z1, h) {
  var n = 4;
  var step = (z1 - z0) / n;
  [x0, x1].forEach(function (x) {
    for (var i = 0; i <= n; i++) {
      b.block(flat(0x6b7480), x - 0.1, x + 0.1, z0 + i * step - 0.1, z0 + i * step + 0.1, 0, h);
      b.block(flat(WH.band), x - 0.11, x + 0.11, z0 + i * step - 0.11, z0 + i * step + 0.11, 0.3, 0.45);
    }
  });
  for (var j = 0; j <= n; j++) b.block(flat(0x4f5864), x0 - 0.2, x1 + 0.2, z0 + j * step - 0.07, z0 + j * step + 0.07, h - 0.14, h);
  [x0, x1].forEach(function (bx) { b.block(flat(0x4f5864), bx - 0.07, bx + 0.07, z0, z1, h - 0.14, h); });
  b.block(flat(0xc9d0d8), x0 - 0.3, x1 + 0.3, z0 - 0.2, z1 + 0.2, h, h + 0.08);
  for (var k = 0; k < n; k++) b.block(flat(0x9aa3ad), x0 - 0.3, x1 + 0.3, z0 + k * step + 0.1, z0 + k * step + 0.18, h + 0.08, h + 0.12);
}

function buildWarehouse() {
  Object.assign(WH, WH_HW);
  var e = SH.edge;
  var f = SH.front;
  var bk = SH.back;
  var sb = SH.sb;
  var W = SH.warehouse;
  var ct = W.court;
  var b = new Batch();
  // paving: the whole site is concrete behind the lot, with asphalt for the court, the drives and the service road
  b.slab(flat(WH.deck), -31, 31, sb - 0.3, f, 0.002, 0.012);
  b.slab(flat(PAVE), -31, 31, f, SH.lot[0], 0, 0.02);
  b.slab(flat(PAVE), -31, SH.lotX[0], SH.lot[0], 10.5, 0.004, 0.012);
  b.slab(flat(WH.deck), SH.lotX[1], 31, SH.lot[0], 10.5, 0.004, 0.012);
  [-1, 1].forEach(function (sd) {
    b.slab(flat(ASPHALT), sd * SH.drive - 0.9, sd * SH.drive + 0.9, SH.lot[0], 10.5, 0.008, 0.02);
    b.slab(flat(ASPHALT), sd * SH.drive - 0.9, sd * SH.drive + 0.9, SIDE_N, 10.5, 0.016, 0.01);
  });
  b.slab(flat(ASPHALT), SH.road - 1.0, SH.road + 1.0, ct[2], 10.5, 0.008, 0.02);
  b.slab(flat(ASPHALT), SH.road - 1.0, SH.road + 1.0, SIDE_N, 10.5, 0.016, 0.01);
  b.slab(flat(ASPHALT), ct[0], ct[1], ct[2], sb - 0.3, 0.008, 0.02);
  // the court: a bay in front of each dock, the line the trucks turn on, and the fence closed all round with a gate for the road
  PLAN.docks.forEach(function (d) {
    b.slab(flat(PAINT), d - 1.35, d - 1.29, sb - 5.2, sb - 0.7, 0.014, 0.006);
    b.slab(flat(PAINT), d + 1.29, d + 1.35, sb - 5.2, sb - 0.7, 0.014, 0.006);
    b.slab(flat(0x8b8f99), d - 1.2, d + 1.2, sb - 0.6, sb - 0.3, 0.12, 0.12);
    b.block(flat(0x1f2229), d - 1.0, d - 0.7, sb - 0.32, sb - 0.1, 0.12, 0.5);
    b.block(flat(0x1f2229), d + 0.7, d + 1.0, sb - 0.32, sb - 0.1, 0.12, 0.5);
  });
  b.slab(flat(PAINT), -3, 3, SH.yard - 0.05, SH.yard + 0.05, 0.014, 0.006);
  var gate = [SH.road - 1.2, SH.road + 1.2];
  whFence(b, ct[0], ct[2], ct[1], ct[2]);
  whFence(b, ct[0], ct[2], ct[0], sb - 0.3);
  whFence(b, ct[1], ct[2], ct[1], sb - 0.3);
  whFence(b, ct[0], sb - 0.3, -e - 0.3, sb - 0.3);
  whFence(b, e + 0.3, sb - 0.3, ct[1], sb - 0.3, [gate]);
  [gate[0], gate[1]].forEach(function (gx) {
    b.block(flat(WH.blue), gx - 0.08, gx + 0.08, sb - 0.4, sb - 0.2, 0, 1.2);
    b.block(flat(WH.band), gx - 0.1, gx + 0.1, sb - 0.42, sb - 0.18, 1.2, 1.3);
  });
  // trailers at the docks the delivery trucks do not use, a trailer park in the west of the court, containers in the east
  PLAN.docks.forEach(function (d, i) { if (i !== 2 && i !== 3) whTrailer(b, d, sb - 0.5, 4.2 + (i % 3) * 0.3); });
  for (var tx = -28; tx <= -12; tx += 1.8) whTrailer(b, tx, sb - 1.3, 6.0);
  [0xe8821a, 0x2f6fa8, 0xc8412e, 0x4a8a4a, 0xe8821a, 0x2f6fa8].forEach(function (c, i) {
    var cx = 8.5 + i * 3.2;
    b.block(flat(c), cx, cx + 3.0, ct[2] + 0.3, ct[2] + 2.0, 0.05, 0.95);
    b.block(flat(0x2c3038), cx, cx + 3.0, ct[2] + 0.3, ct[2] + 2.0, 0.95, 1.0);
  });
  whBox(b, SH.road - 3.4, SH.road - 2.0, sb - 3.4, sb - 1.8, 0.9, 0xe9edf1, WH.blue);
  [[-26, sb - 4], [-18, sb - 4], [14, sb - 4], [24, sb - 4]].forEach(function (p) { b.block(flat(0x4f5864), p[0] - 0.05, p[0] + 0.05, p[1] - 0.05, p[1] + 0.05, 0, 2.2); b.bulb(p[0], 2.25, p[1]); });
  // the storage yard behind the garden, fenced
  whFence(b, SH.garden.rect[0], sb - 0.3, SH.garden.rect[0], SH.garden.rect[2]);
  // the lumber canopy against the east wall
  var cn = W.canopy;
  whCanopy(b, cn[0], cn[1], cn[2], cn[3], 1.7);
  // the windbreak behind the court: pines in a regular row, and the neighbours' sheds at either side
  var pines = ['flora/mk-pine-1-lo*0.4', 'flora/mk-pine-2-lo*0.4', 'flora/mk-pine-3-lo*0.4'];
  var tb = new Batch();
  for (var px = -30.5, pi = 0; px <= 30.6; px += 2.2, pi++) {
    var ref = pines[pi % pines.length];
    var pz = ct[2] - 0.7 - (pi % 2) * 0.5;
    tb.model(ref, px, LAND.ground(px, pz) - 0.05 - lib.model(ref).box.y0, pz, pi * 2.1, 1.0 + (pi % 3) * 0.08);
  }
  root.add(tb.group());
  [[-1, 0x9aa3ae], [1, 0xb9c0c8]].forEach(function (n) {
    var x0 = n[0] * 34;
    var x1 = n[0] * 37;
    var nb2 = new Batch();
    nb2.block(flat(n[1]), Math.min(x0, x1), Math.max(x0, x1), -24, -9, -2, 3.0);
    nb2.block(flat(WH.cap), Math.min(x0, x1) - 0.1, Math.max(x0, x1) + 0.1, -24.1, -8.9, 3.0, 3.2);
    for (var rz = -22; rz < -10; rz += 3.4) nb2.block(flat(0xe8821a), n[0] > 0 ? x0 - 0.04 : x0 + 0.04 - 0.1, n[0] > 0 ? x0 + 0.04 + 0.1 : x0 + 0.04, rz, rz + 2.4, 0, 2.2);
    root.add(nb2.group());
  });
  decor(SH.decor.out);
  root.add(b.group());
  // the building
  var wb = new Batch();
  var eb = new Batch();
  var nb = new Batch();
  var fb = new Batch();
  whWallZ(wb, -e, sb, f, 1.3, [W.westDoor]);
  whWallZ(eb, e, sb, f, 1.3, W.eastDoor ? [W.eastDoor] : []);
  whWallX(nb, sb, -e, e, 2.4, PLAN.docks.map(function (d) { return [d, 2.4]; }));
  whWallX(fb, f, -e, e, 1.7, PLAN.entrances.map(function (en) { return [en.x, en.w]; }));
  [[-e, f], [e, f]].forEach(function (c) { fb.block(flat(WH.cap), c[0] - 0.2, c[0] + 0.2, c[1] - 0.2, c[1] + 0.2, 0, 1.9); });
  [[-e, sb], [e, sb]].forEach(function (c) { nb.block(flat(WH.cap), c[0] - 0.2, c[0] + 0.2, c[1] - 0.2, c[1] + 0.2, 0, 2.6); });
  PLAN.docks.forEach(function (d) {
    nb.block(flat(0xd5dae0), d - 1.2, d + 1.2, sb - 0.06, sb + 0.06, 1.95, 2.2);
    [-1, 1].forEach(function (s) { nb.block(flat(WH.band), d + s * 1.25 - 0.06, d + s * 1.25 + 0.06, sb - 0.12, sb + 0.12, 0, 2.2); });
  });
  var hb = new Batch();
  // the line where the hall ends and the stockroom begins, with a mark at each stock door
  hb.slab(flat(0xe8b923), -e, e, bk - 0.08, bk + 0.08, 0.03, 0.01);
  PLAN.doors.forEach(function (d) { hb.slab(flat(WH.band), d - 0.5, d + 0.5, bk - 0.2, bk + 0.2, 0.034, 0.008); });
  root.add(hb.group());
  var gw = new THREE.Group();
  gw.add(wb.group());
  var ge = new THREE.Group();
  ge.add(eb.group());
  var gn = new THREE.Group();
  gn.add(nb.group());
  var gf = new THREE.Group();
  gf.add(fb.group());
  root.add(gw, ge, gn, gf);
  wash = new THREE.Mesh(new THREE.PlaneGeometry(2 * e, f - sb).rotateX(-Math.PI / 2), washMat);
  wash.position.set(0, 0.08, (f + sb) / 2);
  wash.renderOrder = 2;
  root.add(wash);
  var grounds = scatterNature(SH.nature.zones, SH.nature.clear, null, NATURE_SEED);
  plantNature(grounds, root);
  siteTrees = grounds.trees;
  PLAN.doors.forEach(function (d, i) {
    stockDoor(d, i);
    sdoors[sdoors.length - 1].leaf.visible = false;
  });
  whLot();
  whDock();
  whName();
  whPylon();
  buildDoors();
}

// The parts depot's block: the same shell numbers as the warehouse's drives, docks and court, but a flat-roofed hall with a glass front and
// a red tower, a stock hall with two docks behind it and the oil and battery pad beside it
function buildAutoBlock() {
  var e = SH.edge;
  var f = SH.front;
  var bk = SH.back;
  var sb = SH.sb;
  var W = SH.warehouse;
  var ct = W.court;
  Object.assign(WH, WH_AUTO);
  var b = new Batch();
  // paving: the whole site is concrete behind the lot, with asphalt for the court, the drives and the service road
  b.slab(flat(WH.deck), -16, 16, sb - 0.3, f, 0.002, 0.012);
  b.slab(flat(PAVE), -31, 31, f, SH.lot[0], 0, 0.02);
  b.slab(flat(PAVE), SH.garden.lane - 0.8, SH.garden.lane + 0.8, SH.lot[0], 10.5, 0.004, 0.012);
  [-1, 1].forEach(function (sd) {
    b.slab(flat(ASPHALT), sd * SH.drive - 0.9, sd * SH.drive + 0.9, SH.lot[0], 10.5, 0.008, 0.02);
    b.slab(flat(ASPHALT), sd * SH.drive - 0.9, sd * SH.drive + 0.9, SIDE_N, 10.5, 0.016, 0.01);
  });
  b.slab(flat(ASPHALT), SH.road - 1.0, SH.road + 1.0, ct[2], 10.5, 0.008, 0.02);
  b.slab(flat(ASPHALT), SH.road - 1.0, SH.road + 1.0, SIDE_N, 10.5, 0.016, 0.01);
  b.slab(flat(ASPHALT), ct[0], ct[1], ct[2], sb - 0.3, 0.008, 0.02);
  // the court: a bay in front of each dock, the line the trucks turn on, and the fence closed all round with a gate for the road
  PLAN.docks.forEach(function (d) {
    b.slab(flat(PAINT), d - 1.35, d - 1.29, sb - 5.2, sb - 0.7, 0.014, 0.006);
    b.slab(flat(PAINT), d + 1.29, d + 1.35, sb - 5.2, sb - 0.7, 0.014, 0.006);
    b.slab(flat(0x8b8f99), d - 1.2, d + 1.2, sb - 0.6, sb - 0.3, 0.12, 0.12);
    b.block(flat(0x1f2229), d - 1.0, d - 0.7, sb - 0.32, sb - 0.1, 0.12, 0.5);
    b.block(flat(0x1f2229), d + 0.7, d + 1.0, sb - 0.32, sb - 0.1, 0.12, 0.5);
  });
  b.slab(flat(PAINT), -3, 3, SH.yard - 0.05, SH.yard + 0.05, 0.014, 0.006);
  var gate = [SH.road - 1.2, SH.road + 1.2];
  whFence(b, ct[0], ct[2], ct[1], ct[2]);
  whFence(b, ct[0], ct[2], ct[0], sb - 0.3);
  whFence(b, ct[1], ct[2], ct[1], sb - 0.3);
  whFence(b, e + 0.3, sb - 0.3, ct[1], sb - 0.3, [gate]);
  [gate[0], gate[1]].forEach(function (gx) {
    b.block(flat(WH.blue), gx - 0.08, gx + 0.08, sb - 0.4, sb - 0.2, 0, 1.2);
    b.block(flat(WH.band), gx - 0.1, gx + 0.1, sb - 0.42, sb - 0.18, 1.2, 1.3);
  });
  // containers along the back fence of the court
  [0xe8821a, 0x2f6fa8, 0xc8412e, 0x4a8a4a, 0xe8821a, 0x2f6fa8].forEach(function (c, i) {
    var cx = 8.5 + i * 3.2;
    b.block(flat(c), cx, cx + 3.0, ct[2] + 0.3, ct[2] + 2.0, 0.05, 0.95);
    b.block(flat(0x2c3038), cx, cx + 3.0, ct[2] + 0.3, ct[2] + 2.0, 0.95, 1.0);
  });
  whBox(b, SH.road - 3.4, SH.road - 2.0, sb - 3.4, sb - 1.8, 0.9, 0xe9edf1, WH.blue);
  [[-8, sb - 4], [8, sb - 4], [20, sb - 4], [27, sb - 4]].forEach(function (p) { b.block(flat(0x4f5864), p[0] - 0.05, p[0] + 0.05, p[1] - 0.05, p[1] + 0.05, 0, 2.2); b.bulb(p[0], 2.25, p[1]); });
  // the waste oil and battery pad, the fenced tire yard north of the wing, trailers in the east of the court and a lawn strip by the street
  var cn = W.canopy;
  autoPad(b, cn);
  var ty = W.tireYard;
  whFence(b, ty[0], ty[2], ty[1], ty[2]);
  whFence(b, ty[0], ty[3], ty[1], ty[3]);
  whFence(b, ty[0], ty[2], ty[0], ty[3]);
  whFence(b, ty[1], ty[2], ty[1], ty[3], [[(ty[2] + ty[3]) / 2 - 0.8, (ty[2] + ty[3]) / 2 + 0.8]]);
  b.slab(flat(WH.deck), ty[0], ty[1], ty[2], ty[3], 0.01, 0.014);
  // trailers parked in the court beside the dock trucks, and the grass strip between the lot and the sidewalk
  [16.5, 18.7, 20.9, 23.1, 25.3, 27.5].forEach(function (tx, i) { whTrailer(b, tx, sb - 0.5, 3.6 + (i % 3) * 0.4); });
  var gr = flat(0x6fae4a);
  b.slab(gr, SH.lotX[0], SH.lotX[1], SH.lot[1] + 0.1, SIDE_N - 0.1, 0.01, 0.02);
  // the windbreak behind the court: pines in a regular row, and the neighbours' sheds at either side
  var pines = ['flora/mk-pine-1-lo*0.4', 'flora/mk-pine-2-lo*0.4', 'flora/mk-pine-3-lo*0.4'];
  var tb = new Batch();
  for (var px = -30.5, pi = 0; px <= 30.6; px += 2.2, pi++) {
    var ref = pines[pi % pines.length];
    var pz = ct[2] - 0.7 - (pi % 2) * 0.5;
    tb.model(ref, px, LAND.ground(px, pz) - 0.05 - lib.model(ref).box.y0, pz, pi * 2.1, 1.0 + (pi % 3) * 0.08);
  }
  root.add(tb.group());
  [[-1, 0x9aa3ae], [1, 0xb9c0c8]].forEach(function (n) {
    var x0 = n[0] * 34;
    var x1 = n[0] * 37;
    var nb2 = new Batch();
    nb2.block(flat(n[1]), Math.min(x0, x1), Math.max(x0, x1), -24, -9, -2, 3.0);
    nb2.block(flat(WH.cap), Math.min(x0, x1) - 0.1, Math.max(x0, x1) + 0.1, -24.1, -8.9, 3.0, 3.2);
    for (var rz = -22; rz < -10; rz += 3.4) nb2.block(flat(0xe8821a), n[0] > 0 ? x0 - 0.04 : x0 + 0.04 - 0.1, n[0] > 0 ? x0 + 0.04 + 0.1 : x0 + 0.04, rz, rz + 2.4, 0, 2.2);
    root.add(nb2.group());
  });
  decor(SH.decor.out);
  root.add(b.group());
  // the building
  var wb = new Batch();
  var eb = new Batch();
  var nb = new Batch();
  var fb = new Batch();
  whWallZ(wb, -e, sb, f, 1.3, W.westDoor ? [W.westDoor] : []);
  whWallZ(eb, e, sb, f, 1.3, W.eastDoor ? [W.eastDoor] : []);
  whWallX(nb, sb, -e, e, 2.4, PLAN.docks.map(function (d) { return [d, 2.4]; }));
  autoFront(fb, f, e, PLAN.entrances.map(function (en) { return [en.x, en.w]; }));
  [[-e, f], [e, f]].forEach(function (c) { fb.block(flat(WH.cap), c[0] - 0.2, c[0] + 0.2, c[1] - 0.2, c[1] + 0.2, 0, 1.9); });
  [[-e, sb], [e, sb]].forEach(function (c) { nb.block(flat(WH.cap), c[0] - 0.2, c[0] + 0.2, c[1] - 0.2, c[1] + 0.2, 0, 2.6); });
  PLAN.docks.forEach(function (d) {
    nb.block(flat(0xd5dae0), d - 1.2, d + 1.2, sb - 0.06, sb + 0.06, 1.95, 2.2);
    [-1, 1].forEach(function (s) { nb.block(flat(WH.band), d + s * 1.25 - 0.06, d + s * 1.25 + 0.06, sb - 0.12, sb + 0.12, 0, 2.2); });
  });
  var hb = new Batch();
  // the line where the hall ends and the stockroom begins, with a mark at each stock door
  hb.slab(flat(0xe8b923), -e, e, bk - 0.08, bk + 0.08, 0.03, 0.01);
  PLAN.doors.forEach(function (d) { hb.slab(flat(WH.band), d - 0.5, d + 0.5, bk - 0.2, bk + 0.2, 0.034, 0.008); });
  root.add(hb.group());
  var gw = new THREE.Group();
  gw.add(wb.group());
  var ge = new THREE.Group();
  ge.add(eb.group());
  var gn = new THREE.Group();
  gn.add(nb.group());
  var gf = new THREE.Group();
  gf.add(fb.group());
  root.add(gw, ge, gn, gf);
  wash = new THREE.Mesh(new THREE.PlaneGeometry(2 * e, f - sb).rotateX(-Math.PI / 2), washMat);
  wash.position.set(0, 0.08, (f + sb) / 2);
  wash.renderOrder = 2;
  root.add(wash);
  var grounds = scatterNature(SH.nature.zones, SH.nature.clear, null, NATURE_SEED);
  plantNature(grounds, root);
  siteTrees = grounds.trees;
  PLAN.doors.forEach(function (d, i) {
    stockDoor(d, i);
    sdoors[sdoors.length - 1].leaf.visible = false;
  });
  whLot();
  whDock();
  whName();
  whPylon();
  buildDoors();
}

// the front is a low kerb with slim posts instead of a wall, so the checkouts and the front row stay in view from the default
// camera and from close in; the store's name runs along the kerb on each side of the entrance
function whFront(b, z, a, c, gaps) {
  whCuts(a, c, gaps).forEach(function (s) {
    b.block(flat(WH.base), s[0] - 0.03, s[1] + 0.03, z - 0.15, z + 0.15, 0, 0.3);
    b.block(flat(WH.steel), s[0], s[1], z - 0.12, z + 0.12, 0.3, 0.46);
    b.block(flat(WH.cap), s[0] - 0.06, s[1] + 0.06, z - 0.14, z + 0.14, 0.46, 0.56);
    for (var x = Math.ceil(s[0] / 3) * 3; x < s[1]; x += 3) b.block(flat(WH.rib), x - 0.07, x + 0.07, z - 0.07, z + 0.07, 0.56, 1.7);
  });
  gaps.forEach(function (g) {
    [-1, 1].forEach(function (sd) {
      var x = g[0] + sd * (g[1] / 2 + 0.2);
      b.block(flat(WH.blue), x - 0.14, x + 0.14, z - 0.14, z + 0.14, 0, 2.0);
    });
  });
}

// the store's name on the south face of the kerb, one board each side of the entrance
function whName() {
  var f = SH.front;
  var c = document.createElement('canvas');
  c.width = 1024;
  c.height = 80;
  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  var x = c.getContext('2d');
  x.fillStyle = SH.warehouse.auto ? '#c8372d' : '#2f56a8';
  x.fillRect(0, 0, 1024, 80);
  dir(x);
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  var word = tl(SH.warehouse.auto ? 'sign.a_auto_big' : 'sign.hardware_big');
  x.fillStyle = '#fff';
  fitFont(x, [word], 960, 62);
  x.fillText(word, 512, 42, 960);
  var mat = new THREE.MeshBasicMaterial({ map: tex });
  [-1, 1].forEach(function (sd) {
    var m = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 0.5), mat);
    m.position.set(sd * 5.4, 0.2, f + 0.153);
    root.add(m);
  });
}

// the pylon by the street, at the shell's spot
function whPylon() {
  var g = new THREE.Group();
  var posts = [];
  [-1, 1].forEach(function (sd) {
    var post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.4, 0.16), flat(0x50566a));
    post.position.set(sd * 0.9, 1.2, -0.16);
    post.castShadow = true;
    g.add(post);
    posts.push(post);
  });
  var c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  var mat = new THREE.MeshLambertMaterial({ map: tex, emissiveMap: tex, emissive: 0x000000 });
  var board = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.15, 0.14), [flat(0x3a3d4a), flat(0x3a3d4a), flat(0x3a3d4a), flat(0x3a3d4a), mat, flat(0x3a3d4a)]);
  board.position.y = 2.0;
  board.castShadow = true;
  g.add(board);
  g.position.set(SH.warehouse.pylon[0], 0, SH.warehouse.pylon[1]);
  root.add(g);
  pylon = { c: c, tex: tex, mat: mat, big: null, posts: posts, board: board };
  var sg = new THREE.Mesh(openBoard(), openSign.faces);
  sg.position.set(0, 1.12, 0.03);
  g.add(sg);
}

// the lot: four rows of bays on two aisles, green islands between the pairs with trees and lamps, one crossing to the entrance, cart
// corrals on the islands and a pickup lane painted orange at the east end of the first row
function whLot() {
  var lv = levels(4);
  var X0 = SH.lotX[0];
  var X1 = SH.lotX[1];
  var z0 = SH.lot[0];
  var z1 = SH.lot[1];
  var mid = (z0 + z1) / 2;
  var rows = SH.warehouse.bays;
  var wk = SH.walks[0];
  var au = SH.warehouse.auto;
  lv[0].slab(flat(au ? ASPHALT : GRAVEL), X0, X1, z0, z1, 0.006, 0.02);
  for (var fx = X0 + 0.6; au ? false : fx < X1; fx += 1.15) {
    if (Math.abs(fx - wk) < 1.6) continue;
    lv[0].add('roads/construction-fence', fx, z0 + 0.25, Math.PI / 2);
    lv[0].add('roads/construction-fence', fx, z1 - 0.25, Math.PI / 2);
  }
  for (var fz = z0 + 0.85; au ? false : fz < z1 - 0.4; fz += 1.15) {
    lv[0].add('roads/construction-fence', X0 + 0.2, fz, 0);
    lv[0].add('roads/construction-fence', X1 - 0.2, fz, 0);
  }
  if (!au) {
    lv[0].add('car/tractor-shovel', -3.5, mid - 0.8, 1.2);
    lv[0].add('car/truck-flat', 3.2, mid - 0.5, -Math.PI / 2);
    lv[0].add('car/box', 3.0, mid - 0.5, 0.1, 0.3);
    lv[0].add('car/box', 3.5, mid - 0.5, -0.2, 0.3);
    lv[0].add('roads/construction-light', -5.9, z0 + 0.3, 0);
    lv[0].add('roads/construction-light', 5.9, z1 - 0.3, 0);
    [[-6.6, z0 + 1.2], [-13.2, z1 - 1.1], [6.8, z1 - 1.0], [-7.4, mid + 0.5], [14.4, mid]].forEach(function (c) { lv[0].add('roads/construction-cone', c[0], c[1], 0); });
  }
  var isle = rows[1][1];
  for (var l = 1; l <= 4; l++) {
    lv[l].slab(flat(ASPHALT), X0, X1, z0, z1, 0.008, 0.02);
    lv[l].slab(flat(PAVE), wk - 1.4, wk + 1.4, z0, z1, 0.012, 0.02);
  }
  var paint = flat(PAINT);
  var green = flat(0x6fae4a);
  // the islands: grass strips either side of the walk, from the second level; trees, corrals and lamps come later
  for (var il = 2; il <= 4; il++) {
    [[X0, wk - 1.4], [wk + 1.4, X1]].forEach(function (r) {
      lv[il].block(flat(0xcfc9bd), r[0], r[1], isle, isle + 1.0, 0.0, 0.1);
      lv[il].slab(green, r[0] + 0.1, r[1] - 0.1, isle + 0.05, isle + 0.95, 0.11, 0.02);
    });
  }
  for (var ix = X0 + 3.5; ix < X1 - 1; ix += 5.5) {
    if (Math.abs(ix - wk) < 3) continue;
    for (var tl3 = 3; tl3 <= 4; tl3++) lv[tl3].add('flora/sn-stylised-tree-8*0.42', ix, isle + 0.5, ix, 0.1);
  }
  [-1, 1].forEach(function (sd) {
    for (var cl = 2; cl <= 4; cl++) {
      lv[cl].add('pw/CartCorral_Outdoor_30*1.5', wk + sd * 2.9, isle + 0.5, 0, 0.1);
      lv[cl].add('pw/ShoppingCart_Nested_3_01*1.5', wk + sd * 2.9, isle + 0.5, Math.PI / 2, 0.1);
    }
  });
  [-19, -8, 8, 19].forEach(function (lx) { for (var u = 4; u <= 4; u++) lamp(lv[u], 'roads/light-square', lx, isle + 0.5, Math.PI); });
  [-21, -7, 7, 21].forEach(function (lx) { for (var u = 1; u <= 4; u++) lamp(lv[u], 'roads/light-square', lx, z0 - 0.1, Math.PI); });
  for (var hu = 1; hu <= 4; hu++) {
    [-4.6, 4.6].forEach(function (hx) {
      lv[hu].slab(flat(0x3c63a8), hx - 0.42, hx + 0.42, z0 + 0.15, z0 + 1.45, 0.018, 0.008);
      lv[hu].slab(paint, hx - 0.12, hx + 0.12, z0 + 0.55, z0 + 0.9, 0.026, 0.008);
    });
  }
  for (var pk = 2; pk <= 4; pk++) lv[pk].slab(flat(0xe8821a), 19, 25, z0 + 0.05, z0 + 1.55, 0.016, 0.006);
  var near = 10;
  var lines = {};
  for (var bx = X0 + 0.5; bx < X1; bx++) {
    if (Math.abs(bx - wk) < 2) continue;
    for (var r = 0; r < rows.length; r++) {
      if (r === 0 && Math.abs(bx - SH.garden.gate) < 2.6) continue;
      var rz = rows[r];
      var unlock = Math.min(4, (Math.abs(bx) < near ? 1 : 2) + r);
      bays.push({ x: bx, z: (rz[0] + rz[1]) / 2, nose: rz[2], lv: unlock, car: null, aisle: rz[3] });
      [bx - 0.5, bx + 0.5].forEach(function (px) {
        var key = px + ':' + r;
        if (lines[key]) return;
        lines[key] = 1;
        for (var u = unlock; u <= 4; u++) lv[u].slab(paint, px - 0.03, px + 0.03, rz[0] + 0.1, rz[1] - 0.1, 0.02, 0.008);
      });
    }
  }
  [[rows[0][3], 1], [rows[2][3], 3]].forEach(function (a) {
    var ai = a[0];
    for (var zl = a[1]; zl <= 4; zl++) for (var zs = -1.2; zs < 1.3; zs += 0.5) lv[zl].slab(paint, wk + zs - 0.16, wk + zs + 0.16, ai - 0.7, ai + 0.7, 0.024, 0.008);
  });
  var pl = finishPlace('lot', lv);
  pl.pick = addPick('lot', 0, mid, X1 - X0, z1 - z0);
}

// a forklift built from blocks, as the plan's: its rear at (x, z), forks pointing to +z; the third, sixth and ninth levels of a
// Stockroom put a pallet jack and then forklifts by the docks
function forklift(b, x, z) {
  var x0 = x - 0.25;
  var z0 = z - 0.3;
  b.block(flat(0xf2c230), x0, x0 + 0.5, z0, z0 + 0.6, 0.06, 0.3);
  b.block(flat(0x3a3d4a), x0, x0 + 0.5, z0 - 0.2, z0, 0.06, 0.36);
  b.block(flat(0x3a3d4a), x0, x0 + 0.5, z0 + 0.15, z0 + 0.45, 0.55, 0.58);
  b.block(flat(0x3a3d4a), x0, x0 + 0.03, z0 + 0.2, z0 + 0.4, 0.3, 0.55);
  b.block(flat(0x3a3d4a), x0 + 0.47, x0 + 0.5, z0 + 0.2, z0 + 0.4, 0.3, 0.55);
  b.block(flat(0x50566a), x0 + 0.05, x0 + 0.45, z0 + 0.62, z0 + 0.67, 0.06, 0.7);
  b.block(flat(0x8d93a6), x0 + 0.07, x0 + 0.13, z0 + 0.65, z0 + 1.1, 0.06, 0.1);
  b.block(flat(0x8d93a6), x0 + 0.37, x0 + 0.43, z0 + 0.65, z0 + 1.1, 0.06, 0.1);
}

// the dock gear of a Stockroom: the third level a pallet jack, the sixth a forklift and the ninth a second one
function dockGear(lv, l, x, z) {
  if (l === 3) lv[l].add('pw/PalletJack_01', x, z, 0.3);
  else if (l === 6 || l === 9) {
    var fb = new Batch();
    forklift(fb, x, z);
    lv[l].take(fb);
  }
}

// the stockroom: pallets of boxes at each dock, one more pile at every level of the place, and the racking from the plan
function whDock() {
  var e = SH.edge;
  var sb = new Batch();
  decor(SH.decor.stock);
  var pz = SH.sb + 1.7;
  PLAN.docks.forEach(function (d, i) {
    if (i === 2 || i === 3) return;
    for (var k = 0; k < 4; k++) sb.add(k % 3 ? 'furn/cardboardBoxClosed' : 'furn/cardboardBoxOpen', d - 0.3 + (k % 2) * 0.4, pz + 0.3 + (k >> 1) * 0.3, k * 0.7, 0);
  });
  root.add(sb.group());
  var lv = levels(10);
  for (var l = 1; l <= 10; l++) {
    var d = PLAN.docks[(l - 1) % PLAN.docks.length];
    var round = Math.floor((l - 1) / PLAN.docks.length);
    var x = d + (round ? 0.8 : -0.8);
    var gz = pz + 1.4;
    var gx = x + (round ? 1.0 : -1.0);
    var sz = pz;
    var nd = PLAN.docks.length;
    if (nd === 2) {
      // a few docks: each level gets its own spot in a grid of three columns across the opening and rows going back
      x = d + [-1.3, 0, 1.3][round % 3];
      sz = pz + 1.9 * Math.floor(round / 3);
      gx = d + (l === 9 ? 1.9 : l === 6 ? -1.9 : 0);
      gz = pz + (l === 3 ? 3.9 : 3.4);
    } else if (nd === 1 || nd === 3) {
      // one dock takes all ten levels, in five columns and two rows; three docks take about three each, in three columns
      var cols = nd === 1 ? 5 : 3;
      x = d + (round % cols - (cols - 1) / 2) * (nd === 1 ? 1.2 : 1.3);
      sz = pz + 1.9 * Math.floor(round / cols);
      gx = d + (l === 9 ? 0 : l === 6 ? 2.6 : -2.6);
      gz = pz + (nd === 1 ? 3.8 : l === 3 ? 3.9 : 3.4);
    }
    lv[l].take(fixture(['stock', x, sz - 0.3, 's', 'boxes'], 0).b);
    for (var i = 0; i < 3 + l; i++) lv[l].add(PARCEL, x + (i % 3 - 1) * 0.28, sz + 0.45 + (i >> 2) * 0.3, (i % 3 - 1) * 0.15, (i >> 2) * 0.1);
    dockGear(lv, l, gx, gz);
  }
  var pl = finishPlace('dock', lv);
  pl.add = true;
  pl.pick = addPick('dock', 0, SH.sb - 1.5, 2 * e - 4, 4);
}

// the garden center: a fenced gravel yard west of the building, its gate on the lot, rows of nursery tables near the gate, a
// greenhouse at the back and a shade roof over the tables, with Lawn and Garden under its own shade roof behind
function whYard(lv, slab, text) {
  var R = SH.garden.rect;
  var x0 = R[0];
  var x1 = R[1];
  var z0 = R[2];
  var z1 = R[3];
  var step = (x1 - x0) / 5;
  lv[1].slab(flat(slab), x0, x1, z0, z1, 0.006, 0.02);
  lv[1].slab(flat(PAVE), x0 + 2 * step, x0 + 3 * step, z1, SH.lot[0], 0.004, 0.02);
  var fb = new Batch();
  whFence(fb, x0, z0, x1, z0);
  whFence(fb, x0, z0, x0, z1);
  var cg = SH.garden.carGap;
  whFence(fb, x0, z1, x1, z1, [[x0 + 2 * step, x0 + 3 * step]].concat(cg ? [cg] : []));
  if (cg) lv[1].slab(flat(ASPHALT), cg[0], cg[1], z1, SH.lot[0], 0.01, 0.02);
  lv[1].take(fb);
  var gx = x0 + 2.5 * step;
  [-1, 1].forEach(function (o) { lv[1].block(flat(0x50566a), gx + o * step / 2 - 0.05, gx + o * step / 2 + 0.05, z1 - 0.05, z1 + 0.05, 0, 1.1); });
  lv[1].block(flat(0x2f3446), gx - step / 2, gx + step / 2, z1 - 0.05, z1 + 0.03, 0.9, 1.2);
  boardAtlas(lv[1], { text: text, x: gx, y: 1.05, z: z1 + 0.04, w: step - 0.04, h: 0.28 });
}

function buildNursery() {
  var lv = levels(4);
  var R = SH.garden.rect;
  var x0 = R[0];
  var x1 = R[1];
  var z0 = R[2];
  var z1 = R[3];
  var gx = (x0 + x1) / 2;
  var rows = [0.86, 2.26, 3.66].map(function (o) { return z1 - o; });
  [[x0 + 0.6, z1 - 1.0], [x1 - 0.6, z1 - 1.0], [x0 + 0.6, z1 - 6.0]].forEach(function (p) { lv[0].add('roads/construction-cone', p[0], p[1], 0); });
  lv[0].add('furn/bench', gx - 1.8, z1 - 0.6, Math.PI);
  whYard(lv, 0xb4a88e, 'board.h_nursery');
  lv[1].add('skate/pallet', x1 - 1.6, z1 - 0.8, 0.2);
  for (var sb = 0; sb < 6; sb++) lv[1].add('food/bag', x1 - 1.6 + (sb % 2 - 0.5) * 0.2, z1 - 0.8 + (sb % 3 - 1) * 0.1, sb, 0.16 + (sb >> 1) * 0.06);
  rows.forEach(function (rz, ri) {
    [-1.08, 1.08].forEach(function (o, ci) {
      lv[ri + 1].add(FLOWERS[(ri + ci) % 4], gx + o - 0.42, rz, 0);
      lv[ri + 1].add(FLOWERS[(ri + ci + 2) % 4], gx + o + 0.42, rz, 0);
    });
  });
  // the greenhouse in the south-west corner, beside the gate: a frame with glazed walls and benches of plants
  var g = [x0 + 0.5, x0 + 3.3, z1 - 4.2, z1 - 0.9];
  var fr = new Batch();
  [[g[0], g[2]], [g[1], g[2]], [g[0], g[3]], [g[1], g[3]]].forEach(function (c) { fr.block(flat(0xe9edf1), c[0] - 0.06, c[0] + 0.06, c[1] - 0.06, c[1] + 0.06, 0, 1.0); });
  fr.block(flat(0xe9edf1), g[0], g[1], g[2] - 0.04, g[2] + 0.04, 0.94, 1.0);
  fr.block(flat(0xe9edf1), g[0], g[1], g[3] - 0.04, g[3] + 0.04, 0.94, 1.0);
  fr.block(flat(0xe9edf1), g[0] - 0.04, g[0] + 0.04, g[2], g[3], 0.94, 1.0);
  fr.block(flat(0xe9edf1), g[1] - 0.04, g[1] + 0.04, g[2], g[3], 0.94, 1.0);
  fr.block(flat(0xe9edf1), (g[0] + g[1]) / 2 - 0.04, (g[0] + g[1]) / 2 + 0.04, g[2], g[3], 1.0, 1.15);
  for (var tb = 0; tb < 3; tb++) {
    fr.block(flat(0x8a6a44), g[0] + 0.5, g[1] - 0.5, g[2] + 0.5 + tb * 0.8, g[2] + 0.85 + tb * 0.8, 0.3, 0.38);
    for (var pt = 0; pt < 3; pt++) fr.add(pt % 2 ? 'nature/flower_yellowA' : 'nature/flower_redA', g[0] + 0.8 + pt * 0.7, g[2] + 0.7 + tb * 0.8, pt, 0.38);
  }
  lv[2].take(fr);
  var panes = new THREE.Group();
  [g[2], g[3]].forEach(function (pz) {
    var pm = new THREE.Mesh(new THREE.PlaneGeometry(g[1] - g[0], 0.9), glass);
    pm.position.set((g[0] + g[1]) / 2, 0.5, pz);
    panes.add(pm);
  });
  [g[0], g[1]].forEach(function (px) {
    var pm = new THREE.Mesh(new THREE.PlaneGeometry(g[3] - g[2], 0.9).rotateY(Math.PI / 2), glass);
    pm.position.set(px, 0.5, (g[2] + g[3]) / 2);
    panes.add(pm);
  });
  // the shade roof over the tables near the gate, on posts with open slats, kept inside the yard's fence
  var zlo = Math.max(z0 + 0.3, Math.min.apply(null, rows) - 1.0);
  var zhi = Math.min(z1 - 0.3, Math.max.apply(null, rows) + 1.0);
  var sh = [gx - 2.2, gx + 2.4];
  var sf = new Batch();
  [[sh[0], zlo], [sh[1], zlo], [sh[0], zhi], [sh[1], zhi]].forEach(function (c) { sf.block(flat(0x6b7480), c[0] - 0.06, c[0] + 0.06, c[1] - 0.06, c[1] + 0.06, 0, 1.4); });
  for (var sl = zlo; sl <= zhi + 0.01; sl += 0.9) sf.block(flat(0x2f6a3a), sh[0] - 0.2, sh[1] + 0.2, sl - 0.05, sl + 0.05, 1.4, 1.44);
  lv[3].take(sf);
  // potted plants along the north fence; Lawn and Garden has a paver floor of its own and no roof
  for (var t = 0; t < 6; t++) lv[3].add('furn/pottedPlant', x0 + 0.9 + t * 0.72, z0 + 0.7, t);
  [[x0 + 0.4, z1 - 5.4], [x1 - 0.5, z1 - 1.8]].forEach(function (p, i) { lv[4].add('nature/tree_small', p[0], p[1], i); });
  lamp(lv[4], 'roads/light-square', x0 + 0.2, z0 + 0.3, Math.PI);
  lamp(lv[4], 'roads/light-square', x1 - 0.2, z0 + 0.3, Math.PI);
  var pl = finishYard(lv);
  pl.items[2].g.add(panes);
}

// The parts depot's front: a low white sill and a red band with the glass storefront above it, posts at the doors, and the
// red entrance tower with its name on the west side of the doors
function autoFront(b, z, e, gaps) {
  whCuts(-e, e, gaps).forEach(function (s) {
    b.block(flat(WH.base), s[0] - 0.03, s[1] + 0.03, z - 0.15, z + 0.15, 0, 0.3);
    b.block(flat(WH.steel), s[0], s[1], z - 0.12, z + 0.12, 0.3, 0.7);
    b.block(flat(WH.band), s[0] - 0.02, s[1] + 0.02, z - 0.13, z + 0.13, 0.7, 0.86);
    for (var x = Math.ceil(s[0] / 3) * 3; x < s[1]; x += 3) b.block(flat(WH.rib), x - 0.05, x + 0.05, z - 0.1, z + 0.1, 0.86, 1.8);
    b.block(flat(WH.cap), s[0] - 0.06, s[1] + 0.06, z - 0.14, z + 0.14, 1.8, 1.9);
    var gp = new THREE.Mesh(new THREE.PlaneGeometry(s[1] - s[0], 0.94), glass);
    gp.position.set((s[0] + s[1]) / 2, 1.33, z + 0.13);
    root.add(gp);
  });
  gaps.forEach(function (g) {
    [-1, 1].forEach(function (sd) {
      var x = g[0] + sd * (g[1] / 2 + 0.2);
      b.block(flat(WH.blue), x - 0.14, x + 0.14, z - 0.14, z + 0.14, 0, 2.1);
    });
  });
  var tx = -13.2;
  b.block(flat(WH.band), tx - 0.7, tx + 0.7, z - 0.8, z + 0.2, 0, 3.0);
  b.block(flat(WH.steel), tx - 0.75, tx + 0.75, z - 0.85, z + 0.25, 3.0, 3.2);
  var c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  var cx = c.getContext('2d');
  cx.fillStyle = '#c8372d';
  cx.fillRect(0, 0, 256, 128);
  dir(cx);
  cx.textAlign = 'center';
  cx.textBaseline = 'middle';
  var word = tl('sign.a_tower');
  cx.fillStyle = '#fff';
  fitFont(cx, [word], 224, 90);
  cx.fillText(word, 128, 66, 224);
  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  var sg = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.65), new THREE.MeshBasicMaterial({ map: tex }));
  sg.position.set(tx, 2.3, z + 0.26);
  root.add(sg);
}

// the pad east of the building where the shop keeps its waste oil and used batteries: paved, fenced, with two tanks
function autoPad(b, r) {
  b.slab(flat(WH.deck), r[0], r[1], r[2], r[3], 0.01, 0.014);
  whFence(b, r[0], r[2], r[1], r[2]);
  whFence(b, r[1], r[2], r[1], r[3]);
  whFence(b, r[0], r[3], r[1], r[3]);
  whFence(b, r[0], r[2], r[0], r[3], [[-9.6, -7.4]]);
  [[r[1] - 1.1, r[2] + 1.0, 0xe9c13a], [r[1] - 1.1, r[2] + 2.5, 0x4a8a4a]].forEach(function (t) {
    var m = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 1.3, 14), flat(t[2]));
    m.position.set(t[0], 0.65, t[1]);
    m.castShadow = true;
    root.add(m);
  });
}

// the service wing: a low building of four bays along the north of the west yard, each behind a roll-up door that opens for a
// customer's car, and an apron in front with a gate on the lot. The bays are there from the first day, since the Service Bays
// department stands in them
function buildService() {
  var lv = levels(4);
  var R = SH.garden.rect;
  var x0 = R[0];
  var x1 = R[1];
  var z0 = R[2];
  var bz = SH.bay.door;
  lv[0].slab(flat(0x6f747d), x0, x1, z0, R[3], 0.003, 0.012);
  var wb = new Batch();
  whWallX(wb, z0, x0, x1, 1.0, []);
  whWallZ(wb, x0, z0, bz, 1.0, []);
  var step = (x1 - x0) / 4;
  var doors = [];
  for (var i = 0; i < 4; i++) {
    var bx = x0 + (i + 0.5) * step;
    if (i) whWallZ(wb, x0 + i * step, z0, bz - 0.6, 0.9, []);
    // the pier either side of each door and the red lintel over it
    // the pier between the third and fourth doors is left out: the service door for people stands there
    if (i !== 3) wb.block(flat(WH.steel), x0 + i * step - 0.12, x0 + i * step + 0.12, bz - 0.12, bz + 0.12, 0, 1.95);
    wb.block(flat(WH.band), bx - step / 2, bx + step / 2, bz - 0.14, bz + 0.14, 1.7, 1.95);
    var dm = mesh('pw/SM_RollUpDoor_Closed_01', bx, bz, 0);
    // the two doors either side of the people's door are narrower and drawn back so walkers get a metre between shutters
    var dw = i === 2 || i === 3 ? 2.2 : step - 0.5;
    if (i === 2) dm.position.x -= 0.15;
    if (i === 3) dm.position.x += 0.15;
    dm.scale.set(dw / 1.31, 1.35, 1);
    root.add(dm);
    doors.push({ g: dm, o: 0, car: null });
  }
  wb.block(flat(WH.steel), x1 - 0.12, x1 + 0.12, bz - 0.12, bz + 0.12, 0, 1.95);
  lv[0].take(wb);
  whYard(lv, 0x6f747d, 'board.a_service');
  // lane lines on the apron, a pair of lanes for each level
  var paint = flat(PAINT);
  var yel = flat(0xe9b83a);
  for (var l = 1; l <= 4; l++) {
    for (var k = 0; k < 4; k++) {
      var lx = x0 + (k + 0.5) * step;
      if (l <= 2 && k % 2 !== l - 1) continue;
      lv[l].slab(paint, lx - step / 2 + 0.1, lx - step / 2 + 0.16, bz + 0.3, R[3] - 0.3, 0.014, 0.006);
      lv[l].slab(yel, lx - 0.04, lx + 0.04, bz + 0.4, bz + 1.8, 0.014, 0.006);
    }
  }
  // the red drop-off canopy over the doors, a frame of posts and beams that leaves the apron in view
  var cb = new Batch();
  [x0, x0 + step * 2, x1].forEach(function (px) { cb.block(flat(0x6b7480), px - 0.1, px + 0.1, bz + 2.0, bz + 2.2, 0, 2.2); });
  cb.block(flat(WH.band), x0 - 0.2, x1 + 0.2, bz + 1.95, bz + 2.25, 2.2, 2.45);
  [x0, x1].forEach(function (bx) { cb.block(flat(0x4f5864), bx - 0.07, bx + 0.07, bz, bz + 2.2, 2.2, 2.34); });
  lv[3].take(cb);
  [[x0 + 0.3, R[3] - 0.5], [x1 - 0.3, R[3] - 0.5], [x0 + 0.3, bz + 1.3], [x1 - 0.3, bz + 1.3]].forEach(function (p) { lamp(lv[4], 'roads/light-square', p[0], p[1], Math.PI); });
  [[x1 - 0.6, R[3] - 1.2], [x0 + 3.0, bz + 3.4], [x1 - 0.6, bz + 2.8]].forEach(function (p) { lv[2].add('roads/construction-cone', p[0], p[1], 0); });
  finishYard(lv);
  var techs = [];
  for (var t = 0; t < 4; t++) {
    var f = crew('shop/character-employee', 'idle');
    f.obj.visible = false;
    root.add(f.obj);
    techs.push(f);
  }
  bayWork = { doors: doors, cars: [], techs: techs, t: 5 };
}

// Customers' cars come down the west drive, cross the apron, drive through a bay's door onto its lift, stand there while a technician
// works on them, back out and leave. They are for show: sales run on the sim clock and never wait for one
var bayWork = null;
var SVC_LEVEL = [1, 3, 4, 6];
var SVC_CARS = ['car/sedan', 'car/suv', 'car/hatchback-sports', 'car/van'];

function svcRoute(i) {
  var B = SH.bay;
  var R = SH.garden.rect;
  var lx = B.x[i];
  var rz = R[3] - 3.2;
  var ex = B.entry;
  return {
    inn: [{ x: STREET, z: LANE_W }, { x: ex + 0.6, z: LANE_W }, { x: ex, z: SH.curb }, { x: ex, z: R[3] + 0.8 }, { x: ex, z: rz }, { x: lx, z: rz }, { x: lx, z: B.door + 0.7 }, { x: lx, z: B.lift, stop: 11 }],
    out: [{ x: lx, z: rz, rev: true }, { x: ex, z: rz }, { x: ex, z: R[3] + 0.8 }, { x: ex, z: SH.curb }, { x: ex + 0.6, z: LANE_W }, { x: -STREET, z: LANE_W }]
  };
}

// the cars of the service bays go when the store leaves the screen
function bayClear(w) {
  if (!w) return;
  w.cars.forEach(function (c) { if (c.o.parent) c.o.parent.remove(c.o); });
  w.cars = [];
  w.doors.forEach(function (d) {
    d.car = null;
    d.o = 0;
    d.g.scale.y = 1.35;
    d.g.position.y = 0;
  });
  w.techs.forEach(function (f) { f.obj.visible = false; });
}

function svcBusy(x, z, r) {
  return bayWork.cars.some(function (c) { return Math.hypot(c.o.position.x - x, c.o.position.z - z) < r; });
}

function svcStep(dt) {
  if (!bayWork || !ready) return;
  var lv = S.b.bays && S.b.bays.l || 0;
  var B = SH.bay;
  bayWork.t -= dt;
  if (bayWork.t <= 0 && lv > 0) {
    bayWork.t = 7 + Math.random() * 9;
    var free = [];
    for (var i = 0; i < 4; i++) if (lv >= SVC_LEVEL[i] && !bayWork.doors[i].car) free.push(i);
    var corridor = bayWork.cars.some(function (c) { return c.o.position.x < B.entry + 3 && c.o.position.z > B.door - 8 || c.o.position.z > 9; });
    if (free.length && (calm() || !corridor)) {
      var bi = free[Math.floor(Math.random() * free.length)];
      var route = svcRoute(bi);
      var o = vehicle(SVC_CARS[Math.floor(Math.random() * SVC_CARS.length)]);
      o.position.set(route.inn[0].x, 0, route.inn[0].z);
      var car = { o: o, pts: route.inn, out: route.out, i: 1, bay: bi, wait: 0, speed: 0, phase: 0 };
      if (calm()) {
        o.position.set(B.x[bi], 0, B.lift);
        o.rotation.y = Math.PI;
        car.cut = true;
        car.phase = 1;
        car.wait = 11;
      }
      bayWork.doors[bi].car = car;
      bayWork.cars.push(car);
    }
  }
  bayWork.cars.forEach(function (c) { svcMove(c, dt); });
  bayWork.cars = bayWork.cars.filter(function (c) {
    if (c.done) {
      root.remove(c.o);
      if (bayWork.doors[c.bay].car === c) bayWork.doors[c.bay].car = null;
      return false;
    }
    return true;
  });
  bayWork.doors.forEach(function (d, i) {
    var c = d.car;
    var want = c && c.o.position.z < B.door + 3.2 && c.o.position.z > B.door - 3.4 && c.o.position.x > B.x[i] - 1 && c.o.position.x < B.x[i] + 1 ? 1 : 0;
    d.o += Math.max(-1, Math.min(1, want - d.o)) * Math.min(1, dt * 1.6);
    var e = d.o * d.o * (3 - 2 * d.o);
    d.g.scale.y = 1.35 * (1 - 0.72 * e);
    d.g.position.y = 1.15 * e;
    var f = bayWork.techs[i];
    var on = !!c && c.phase === 1;
    if (f.obj.visible !== on) {
      f.obj.visible = on;
      if (on) {
        f.obj.position.set(B.x[i] + 1.05, 0, B.lift + 0.2);
        f.obj.rotation.y = -Math.PI / 2;
        act(f, 'pick-up', 0.2);
      }
    }
    if (on && f.mixer) f.mixer.update(dt);
  });
}

// a car's move along its points: forward at a steady speed, a point with stop holds it there, a point with rev is reached backwards
function svcMove(c, dt) {
  var o = c.o;
  if (c.wait > 0) {
    c.wait -= dt;
    if (c.wait <= 0 && c.cut) c.done = true;
    else if (c.wait <= 0) {
      c.pts = c.out;
      c.i = 0;
      c.phase = 2;
    }
    return;
  }
  var p = c.pts[c.i];
  if (!p) {
    c.done = true;
    return;
  }
  var dx = p.x - o.position.x;
  var dz = p.z - o.position.z;
  var d = Math.hypot(dx, dz);
  // a lot car in the way on the shared drive: wait for it, but not for good
  var hx = dx / (d || 1);
  var hz = dz / (d || 1);
  var wait = false;
  for (var k = 0; k < cars.length && c.held < 6; k++) {
    if (cars[k].parked || cars[k].fade >= 0) continue;
    var e = cars[k].o.position;
    var rx = e.x - o.position.x;
    var rz = e.z - o.position.z;
    var ahead = (rx * hx + rz * hz) * (p.rev ? -1 : 1);
    if (ahead > 0 && ahead < 2.2 && Math.abs(rx * hz - rz * hx) < 1.0) wait = true;
  }
  for (var j = 0; j < people.length && !wait && c.held < 6; j++) {
    if (!people[j].path) continue;
    var pp = people[j].f.obj.position;
    var qx = pp.x - o.position.x;
    var qz = pp.z - o.position.z;
    var qa = (qx * hx + qz * hz) * (p.rev ? -1 : 1);
    if (qa > 0 && qa < 1.6 && Math.abs(qx * hz - qz * hx) < 0.8) wait = true;
  }
  c.held = wait ? (c.held || 0) + dt : Math.max(0, (c.held || 0) - dt * 2);
  if (wait) return;
  var sp = c.phase === 2 && c.i === 0 ? 1.6 : 3.6;
  var step = Math.min(d, sp * dt);
  if (d > 0.001) {
    o.position.x += dx / d * step;
    o.position.z += dz / d * step;
    var head = Math.atan2(p.rev ? -dx : dx, p.rev ? -dz : dz);
    var da = Math.atan2(Math.sin(head - o.rotation.y), Math.cos(head - o.rotation.y));
    o.rotation.y += da * Math.min(1, dt * 7);
  }
  if (d - step < 0.02) {
    if (p.stop) {
      c.wait = p.stop;
      c.phase = 1;
    }
    c.i++;
    if (c.phase === 0 && c.i >= c.pts.length) c.phase = 1;
  }
}

// The home warehouse's building and its site: a one-level box of cream panels with a green band, glass between piers across the front
// and a taller glass entrance with a timber canopy, the receiving strip behind it, the lot, the customer loading canopy on the east side
// and the delivery yard. The roof is left off like the other stores', so the floor shows.
var HM = { cream: 0xe9e2cd, band: 0x2f6a45, cap: 0xf5f0e2, base: 0xa9a698, sheet: 0xd9dde0, rib: 0xb5bcc7, timber: 0xc08a52, dark: 0x8a5a30, green: 0x3f7a52, yel: 0xe8b923 };
var homeGlass = [];

function glassBox(x0, x1, y0, y1, z0, z1) {
  var g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
  g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  homeGlass.push(g);
}

function flushGlass() {
  if (!homeGlass.length) return;
  var m = new THREE.Mesh(mergeGeometries(homeGlass, false), glass);
  m.renderOrder = 1;
  root.add(m);
  homeGlass = [];
}

// a wall along x at z, or along z at x, from a to c with gaps [middle, width]: panels on a low base under a green band and a cap, with a
// row of windows between piers when win is set, ribbed sheet for the receiving strip when sheet is set
function homeWall(b, along, at, a, c, H, gaps, opt) {
  opt = opt || {};
  function rc(lo, hi, th, y0, y1, col) {
    if (along === 'x') b.block(flat(col), lo, hi, at - th, at + th, y0, y1);
    else b.block(flat(col), at - th, at + th, lo, hi, y0, y1);
  }
  function pane(lo, hi, y0, y1) {
    if (along === 'x') glassBox(lo, hi, y0, y1, at - 0.02, at + 0.02);
    else glassBox(at - 0.02, at + 0.02, y0, y1, lo, hi);
  }
  var wall = opt.sheet ? HM.sheet : HM.cream;
  whCuts(a, c, gaps).forEach(function (s) {
    rc(s[0] - 0.02, s[1] + 0.02, 0.14, 0, 0.25, HM.base);
    if (opt.win && s[1] - s[0] > 2.5) {
      var y0 = 0.42;
      var y1 = H - 0.34;
      rc(s[0], s[1], 0.12, 0.25, y0, wall);
      var n = Math.max(1, Math.round((s[1] - s[0]) / 2.6));
      var st = (s[1] - s[0]) / n;
      for (var i = 0; i <= n; i++) {
        var px = s[0] + i * st;
        var p0 = Math.max(s[0], px - 0.14);
        var p1 = Math.min(s[1], px + 0.14);
        rc(p0, p1, 0.12, y0, y1, wall);
        if (i < n) pane(p1, px + st - 0.14, y0, y1);
      }
      rc(s[0], s[1], 0.12, y1, H - 0.32, wall);
    } else {
      rc(s[0], s[1], 0.12, 0.25, H - 0.32, wall);
    }
    if (opt.sheet) {
      for (var t = Math.ceil(s[0] / 0.5) * 0.5; t < s[1]; t += 0.5) {
        if (along === 'x') {
          b.block(flat(HM.rib), t - 0.03, t + 0.03, at - 0.135, at - 0.12, 0.25, H - 0.32);
          b.block(flat(HM.rib), t - 0.03, t + 0.03, at + 0.12, at + 0.135, 0.25, H - 0.32);
        } else {
          b.block(flat(HM.rib), at - 0.135, at - 0.12, t - 0.03, t + 0.03, 0.25, H - 0.32);
          b.block(flat(HM.rib), at + 0.12, at + 0.135, t - 0.03, t + 0.03, 0.25, H - 0.32);
        }
      }
    }
    rc(s[0] - 0.01, s[1] + 0.01, 0.13, H - 0.32, H - 0.1, HM.band);
    rc(s[0] - 0.03, s[1] + 0.03, 0.15, H - 0.1, H, HM.cap);
  });
}

// the storefront: a low sill under glass between cream piers every three units, a green header band, and the sill itself never moves
function homeFront(b, x0, x1, z, gaps) {
  whCuts(x0, x1, gaps).forEach(function (s) {
    b.block(flat(HM.base), s[0] - 0.02, s[1] + 0.02, z - 0.16, z + 0.16, 0, 0.1);
    b.block(flat(HM.cream), s[0], s[1], z - 0.13, z + 0.13, 0.1, 0.4);
    b.block(flat(HM.cap), s[0] - 0.02, s[1] + 0.02, z - 0.15, z + 0.15, 0.4, 0.46);
    b.block(flat(HM.band), s[0], s[1], z - 0.14, z + 0.14, 0.98, 1.14);
    b.block(flat(HM.cap), s[0] - 0.03, s[1] + 0.03, z - 0.16, z + 0.16, 1.14, 1.2);
    var n = Math.max(1, Math.round((s[1] - s[0]) / 3));
    var st = (s[1] - s[0]) / n;
    for (var i = 0; i <= n; i++) {
      var px = s[0] + i * st;
      b.block(flat(HM.cream), px - (i ? 0.15 : 0), px + (i < n ? 0.15 : 0), z - 0.13, z + 0.13, 0.46, 0.98);
      if (i < n) glassBox(px + (i ? 0.15 : 0.02), px + st - (i + 1 < n ? 0.15 : 0.02), 0.46, 0.98, z - 0.02, z + 0.02);
    }
  });
}

// the entrance: glass cheeks either side of the doors reaching out under a slatted timber canopy on four posts, and a green header
// carrying the name. The doors' own rail and panes come from buildDoors
function homeEntrance(x, hw) {
  var F = SH.front;
  var b = new Batch();
  var x0 = x - hw - 0.12;
  var x1 = x + hw + 0.12;
  var zo = F + 1.9;
  [x0, x1].forEach(function (px) {
    b.block(flat(HM.cream), px - 0.1, px + 0.1, F - 0.14, F + 0.3, 0, 1.9);
    b.block(flat(HM.timber), px - 0.08, px + 0.08, zo - 0.08, zo + 0.08, 0, 1.95);
    b.block(flat(HM.dark), px - 0.11, px + 0.11, zo - 0.11, zo + 0.11, 0, 0.1);
    glassBox(px - 0.02, px + 0.02, 0.1, 1.5, F + 0.3, zo - 0.08);
    b.block(flat(HM.cream), px - 0.05, px + 0.05, F + 0.3, zo - 0.08, 0, 0.1);
    b.block(flat(HM.cap), px - 0.07, px + 0.07, F + 0.3, zo - 0.08, 1.5, 1.56);
  });
  b.block(flat(HM.band), x0 - 0.1, x1 + 0.1, F - 0.14, F + 0.34, 1.36, 1.9);
  b.block(flat(HM.cap), x0 - 0.14, x1 + 0.14, F - 0.17, F + 0.38, 1.9, 2.0);
  b.block(flat(HM.dark), x0 - 0.2, x1 + 0.2, zo - 0.1, zo + 0.1, 1.95, 2.1);
  b.block(flat(HM.dark), x0 - 0.2, x1 + 0.2, F + 0.2, F + 0.4, 1.95, 2.1);
  for (var sx = x0 - 0.1; sx < x1 + 0.1; sx += 0.55) b.block(flat(HM.timber), sx, sx + 0.1, F + 0.4, zo - 0.1, 2.0, 2.06);
  root.add(b.group());
  // the name on the header's face, with a green disc and a house on it
  var c = document.createElement('canvas');
  c.width = 1024;
  c.height = 200;
  var g = c.getContext('2d');
  g.fillStyle = '#2f6a45';
  g.fillRect(0, 0, 1024, 200);
  rr(g, 8, 8, 1008, 184, 20);
  g.lineWidth = 6;
  g.strokeStyle = '#f5f0e2';
  g.stroke();
  g.fillStyle = '#f5f0e2';
  g.beginPath();
  g.arc(110, 100, 66, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#2f6a45';
  g.beginPath();
  g.moveTo(54, 104);
  g.lineTo(110, 54);
  g.lineTo(166, 104);
  g.closePath();
  g.fill();
  g.fillRect(70, 100, 80, 50);
  g.fillStyle = '#f5f0e2';
  g.fillRect(100, 114, 20, 36);
  dir(g);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  var t1 = tl('sign.w_home_big');
  fitFont(g, [t1], 760, 112);
  g.fillStyle = '#f5f0e2';
  g.fillText(t1, 600, 106, 760);
  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  var w = x1 - x0 + 0.1;
  var bh = 0.5;
  var glow = new THREE.MeshLambertMaterial({ map: tex, emissiveMap: tex, emissive: 0x000000 });
  glowMats.push(glow);
  var edge = flat(HM.band);
  var board = new THREE.Mesh(new THREE.BoxGeometry(w, bh, 0.06), [edge, edge, edge, edge, glow, edge]);
  board.position.set(x, 2.32, F + 0.37);
  board.castShadow = true;
  root.add(board);
}

function homeDigit(b, n, cx, z, w, h, col) {
  var t = 0.07;
  var seg = {
    a: [-w / 2, w / 2, h / 2 - t, h / 2], b: [w / 2 - t, w / 2, 0, h / 2], c: [w / 2 - t, w / 2, -h / 2, 0], d: [-w / 2, w / 2, -h / 2, -h / 2 + t],
    e: [-w / 2, -w / 2 + t, -h / 2, 0], f: [-w / 2, -w / 2 + t, 0, h / 2], g: [-w / 2, w / 2, -t / 2, t / 2]
  };
  var on = ['', 'bc', 'abged', 'abgcd'][n];
  on.split('').forEach(function (k) {
    var s = seg[k];
    b.slab(flat(col), cx + s[0], cx + s[1], z - s[3], z - s[2], 0.024, 0.008);
  });
}

// ---- the site: the ground, the forecourt, the building, the court behind, then the lot, the pylon and the doors
function buildHome() {
  homeGlass = [];
  var e = SH.edge;
  var F = SH.front;
  var bk = SH.back;
  var sb = SH.sb;
  var ae = SH.annex;
  var b = new Batch();
  var pave = flat(PAVE);
  var asph = flat(ASPHALT);
  var L0 = SH.lot[0];
  // the pavement across the front from the west end to the loading yard, the drive in and the way out, the service road down the east edge
  b.slab(pave, -e - 0.6, SH.garden.rect[1], F, L0, 0, 0.02);
  b.slab(asph, SH.drive - 0.9, SH.drive + 0.9, 3.9, 10.5, 0.008, 0.02);
  b.slab(asph, SH.exit - 0.9, SH.exit + 0.9, 3.9, 10.5, 0.008, 0.02);
  b.slab(asph, SH.road - 1.0, SH.road + 1.0, SH.yard - 1.2, 10.5, 0.008, 0.02);
  homeCourt(b);
  // a lawn strip with a hedge along the west wall, and one between the restrooms and the loading yard
  var soil = flat(0x6b5a45);
  b.slab(soil, -e - 0.7, -e - 0.2, -27.0, F, 0.1, 0.1);
  for (var wz = -26.6; wz < F - 0.2; wz += 0.8) b.add('nature/plant_bush', -e - 0.45, wz, wz * 1.7);
  b.slab(soil, e + 0.5, e + 1.0, -15.9, -9.6, 0.1, 0.1);
  for (var ez = -15.5; ez < -9.8; ez += 0.8) b.add('nature/plant_bush', e + 0.75, ez, ez * 1.7);
  decor(SH.decor.out);
  root.add(b.group());
  var grounds = scatterNature(SH.nature.zones, SH.nature.clear, null, NATURE_SEED);
  plantNature(grounds, root);
  siteTrees = grounds.trees;
  wash = new THREE.Mesh(new THREE.PlaneGeometry(2 * e, F - sb).rotateX(-Math.PI / 2), washMat);
  wash.position.set(0, 0.08, (F + sb) / 2);
  wash.renderOrder = 2;
  root.add(wash);
  // the walls: panels round the hall with windows on the sides, ribbed sheet round the receiving strip, the break room inside the corner
  var wb = new Batch();
  var gaps = PLAN.doors.map(function (d) { return [d, 1.0]; });
  var BR = SH.breakRoom;
  homeWall(wb, 'z', -e, bk, F, 1.0, [], { win: true });
  homeWall(wb, 'z', e, bk, F, 1.0, [[-2.5, 1.8], [-17.9, 1.6]], { win: true });
  homeWall(wb, 'x', bk, -e, e, 1.3, gaps);
  homeWall(wb, 'z', -ae - 0.15, sb, bk, 1.45, [[-24.2, 1.0]], { sheet: true });
  homeWall(wb, 'z', ae, sb, bk, 1.45, [], { sheet: true });
  homeWall(wb, 'x', sb, -ae - 0.15, ae, 1.7, PLAN.docks.map(function (d) { return [d, 2.4]; }), { sheet: true });
  homeWall(wb, 'z', BR[0] + 0.2, BR[2], bk, 1.3, [], { sheet: true });
  homeWall(wb, 'x', BR[2] + 0.2, BR[0] + 0.2, -ae - 0.15, 1.3, [], { sheet: true });
  [[-e, F], [e, F], [-e, bk], [e, bk]].forEach(function (c) { wb.block(flat(HM.band), c[0] - 0.17, c[0] + 0.17, c[1] - 0.17, c[1] + 0.17, 0, c[1] === F ? 1.1 : 1.4); });
  [[-ae - 0.15, sb], [ae, sb], [ae, bk], [BR[0] + 0.2, BR[2] + 0.2]].forEach(function (c) { wb.block(flat(HM.base), c[0] - 0.15, c[0] + 0.15, c[1] - 0.15, c[1] + 0.15, 0, 1.7); });
  PLAN.docks.forEach(function (d) {
    wb.block(flat(0xd5dae0), d - 1.2, d + 1.2, sb - 0.06, sb + 0.06, 1.45, 1.7);
    [-1, 1].forEach(function (s) { wb.block(flat(HM.yel), d + s * 1.25 - 0.06, d + s * 1.25 + 0.06, sb - 0.12, sb + 0.12, 0, 1.7); });
  });
  // the break room's own door in the wall toward the receiving strip: a frame and a header, nothing on the sales floor side
  wb.block(flat(HM.dark), -ae - 0.3, -ae, -24.85, -24.7, 0, 1.2);
  wb.block(flat(HM.dark), -ae - 0.3, -ae, -23.7, -23.55, 0, 1.2);
  wb.block(flat(HM.dark), -ae - 0.3, -ae, -24.85, -23.55, 1.1, 1.2);
  root.add(wb.group());
  var fb = new Batch();
  homeFront(fb, -e, e, F, PLAN.entrances.map(function (en) { return [en.x, en.w]; }));
  PLAN.entrances.forEach(function (en) {
    [-1, 1].forEach(function (sd) {
      var px = en.x + sd * (en.w / 2 + 0.05);
      fb.block(flat(HM.band), px - 0.08, px + 0.08, F - 0.12, F + 0.12, 0, 1.2);
    });
  });
  root.add(fb.group());
  PLAN.entrances.forEach(function (en) { homeEntrance(en.x, en.w / 2 + 0.05); });
  var hb = new Batch();
  hb.slab(flat(HM.yel), -e, e, bk - 0.08, bk + 0.08, 0.03, 0.01);
  PLAN.docks.forEach(function (d) { hb.slab(flat(0xd9c9a8), d - 0.5, d + 0.5, sb - 0.2, sb + 0.2, 0.034, 0.008); });
  PLAN.doors.forEach(function (d) { hb.slab(flat(0xd9c9a8), d - 0.5, d + 0.5, bk - 0.2, bk + 0.2, 0.034, 0.008); });
  root.add(hb.group());
  PLAN.doors.forEach(function (d) {
    stockDoor(d);
    sdoors[sdoors.length - 1].leaf.visible = false;
  });
  flushGlass();
  buildHomeLot();
  whDock();
  buildHomePylon();
  buildDoors();
}

// the stock-door hazard strip, the court behind the receiving strip: asphalt fenced all round with a gap on the east for the truck lane
// to the service road. The lane runs along the yard line; trucks back into the docks from it, so the apron between is kept clear
function homeCourt(b) {
  var sb = SH.sb;
  var cz0 = sb - 9.5;
  var cz1 = sb - 0.1;
  var cx0 = -14;
  var cx1 = 20.4;
  var asph = flat(ASPHALT);
  var paint = flat(PAINT);
  var yel = flat(HM.yel);
  b.slab(asph, cx0, cx1, cz0, cz1, 0.008, 0.02);
  b.slab(asph, cx1, SH.road + 1.0, SH.yard - 1.2, SH.yard + 1.2, 0.008, 0.02);
  for (var dx = cx1 + 0.5; dx < SH.road - 0.8; dx += 1.2) b.slab(paint, dx, dx + 0.6, SH.yard - 0.03, SH.yard + 0.03, 0.02, 0.008);
  PLAN.docks.forEach(function (d) {
    b.slab(paint, d - 1.35, d - 1.29, sb - 3.4, sb - 0.6, 0.014, 0.006);
    b.slab(paint, d + 1.29, d + 1.35, sb - 3.4, sb - 0.6, 0.014, 0.006);
    b.slab(flat(0x8b8f99), d - 1.2, d + 1.2, sb - 0.6, sb - 0.3, 0.12, 0.12);
    for (var h = 0; h < 6; h++) b.slab(h % 2 ? flat(0x24262c) : yel, d - 1.2 + h * 0.4, d - 0.8 + h * 0.4, sb - 0.72, sb - 0.6, 0.125, 0.006);
    b.block(flat(0x1f2229), d - 1.0, d - 0.7, sb - 0.32, sb - 0.1, 0.12, 0.5);
    b.block(flat(0x1f2229), d + 0.7, d + 1.0, sb - 0.32, sb - 0.1, 0.12, 0.5);
    [-1.6, 1.6].forEach(function (o) { b.block(yel, d + o - 0.07, d + o + 0.07, sb - 0.55, sb - 0.41, 0, 0.45); });
  });
  for (var tx = cx0 + 2; tx < cx1 - 0.2; tx += 1.4) b.slab(paint, tx, tx + 0.7, SH.yard - 0.03, SH.yard + 0.03, 0.02, 0.008);
  var gate = [SH.yard - 1.4, SH.yard + 1.4];
  whFence(b, cx0, cz0, cx1, cz0);
  whFence(b, cx0, cz0, cx0, cz1);
  whFence(b, cx0, cz1, -SH.annex - 0.3, cz1);
  whFence(b, cx1, cz0, cx1, cz1, [gate]);
  whFence(b, SH.annex + 0.12, cz1, cx1, cz1);
  // staff parking along the back fence
  var staff = ['car/sedan', 'car/suv', 'car/van', 'car/hatchback-sports'];
  for (var ex = -13.4; ex < -6.3; ex += 1.0) b.slab(paint, ex - 0.03, ex + 0.03, cz0 + 0.1, cz0 + 1.4, 0.02, 0.008);
  [[-12.9, 0], [-11.9, 1], [-9.9, 2], [-8.9, 3], [-6.9, 0]].forEach(function (c) { b.add(staff[c[1]], c[0], cz0 + 0.75, Math.PI); });
  // the pallet store behind the lane: two rows of loaded pallets, roll cages, trolleys and a forklift
  [[-4.6, 4.6, cz0 + 0.35, cz0 + 0.4], [-4.6, 4.6, cz0 + 3.0, cz0 + 3.05], [-4.6, -4.55, cz0 + 0.35, cz0 + 3.05], [4.55, 4.6, cz0 + 0.35, cz0 + 3.05]].forEach(function (r) { b.slab(yel, r[0], r[1], r[2], r[3], 0.02, 0.008); });
  var pn = 0;
  for (var px = -4.0; px < 4.4; px += 0.9) {
    [cz0 + 0.95, cz0 + 2.15].forEach(function (pz, i) {
      pn++;
      if (i && pn % 5 === 0) return;
      b.add('pw/Pallet_01', px, pz, 0);
      var kind = (pn * 7 + i) % 3;
      if (kind === 2) for (var cr = 0; cr < 3; cr++) b.add('pw/SM_Crate_Plastic_01', px + (cr - 1) * 0.1, pz, cr, 0.06 + cr * 0.17);
      else b.add('pw/PalletLoad_Cases_01', px, pz, 0);
    });
  }
  [5.6, 6.2, 6.8].forEach(function (rx) { b.add('pw/RollCage_Loaded_01', rx, cz0 + 0.9, 0); });
  [7.7, 8.4].forEach(function (rx) { b.add('pw/DeliveryBoxes_Dolly_01', rx, cz0 + 0.8, 0); });
  forklift(b, 9.9, cz0 + 1.3);
  // the bin pen at the east end: a baler with the dumpsters and bales of the plan's outside pieces beside it
  b.block(flat(0x2f56a8), 15.4, 17.0, cz0 + 0.3, cz0 + 1.3, 0.02, 0.95);
  b.block(flat(0x1f2229), 15.6, 16.8, cz0 + 1.25, cz0 + 1.35, 0.2, 0.5);
  b.block(yel, 15.4, 17.0, cz0 + 0.3, cz0 + 0.4, 0.95, 1.05);
  [[-13.2, -28.4], [cx1 - 0.6, sb - 1.4]].forEach(function (c) { b.add('roads/construction-cone', c[0], c[1], 0); });
  for (var hx = cx0 + 0.6; hx < cx1; hx += 1.2) b.add('nature/plant_bush', hx, cz0 - 0.5, hx * 1.7);
  for (var hz = cz0 + 0.6; hz < sb - 1; hz += 1.2) b.add('nature/plant_bush', cx0 - 0.5, hz, hz * 1.7);
  [[-7.9, cz0 + 0.3], [2.0, cz0 + 0.3], [12.0, cz0 + 0.3]].forEach(function (p) { lamp(b, 'roads/light-square', p[0], p[1], 0); });
}

var HOME_ISLES = [-21, -12, 9, 17];

// the lot in front: bare gravel with cones, then asphalt with a row of stalls against the apron and a double row across the first aisle,
// the second aisle along the street, kerbed islands with trees, cart corrals and lamps, the bay for the disabled and a hedge bed along
// the street, one level at a time
function buildHomeLot() {
  var lv = levels(4);
  var X0 = SH.lotX[0];
  var X1 = SH.lotX[1];
  var z0 = SH.lot[0];
  var z1 = SH.lot[1];
  var paint = flat(PAINT);
  var lane = SH.garden.lane;
  lv[0].slab(flat(GRAVEL), X0, X1, z0, z1, 0.006, 0.02);
  [[X0 + 1.5, z0 + 1.4], [X1 - 1.5, z0 + 1.4], [X0 + 2.5, z1 - 1.2], [X1 - 3, z1 - 1.2], [-8, z0 + 2.7], [4, z0 + 2.7], [14, 6.3], [-24, 6]].forEach(function (c) { lv[0].add('roads/construction-cone', c[0], c[1], 0); });
  for (var l = 1; l <= 4; l++) lv[l].slab(flat(ASPHALT), X0, X1, z0, z1, 0.008, 0.02);
  var lines = {};
  for (var bx = X0 + 2.5; bx < X1 - 2.2; bx++) {
    if (SH.walks.some(function (w) { return Math.abs(bx - w) < 2; }) || Math.abs(bx - lane) < 1.8) continue;
    for (var r = 0; r < 3; r++) {
      var row = LOT_ROWS[r];
      if (r && HOME_ISLES.some(function (xi) { return Math.abs(bx - xi) < 1.9; })) continue;
      var unlock = Math.min(4, (Math.abs(bx) < 9 ? 1 : Math.abs(bx) < 19 ? 2 : 3) + (r ? 1 : 0));
      bays.push({ x: bx, z: (row[0] + row[1]) / 2, nose: row[2], lv: unlock, car: null, aisle: row[3] });
      var zf = row[2] < 0 ? row[0] : row[1];
      for (var u = unlock; u <= 4; u++) lv[u].slab(paint, bx - 0.5, bx + 0.5, zf - 0.03, zf + 0.03, 0.02, 0.008);
      [bx - 0.5, bx + 0.5].forEach(function (px) {
        var key = px + ':' + r;
        if (lines[key]) return;
        lines[key] = 1;
        for (var u2 = unlock; u2 <= 4; u2++) lv[u2].slab(paint, px - 0.03, px + 0.03, row[0] + 0.03, row[1] - 0.03, 0.02, 0.008);
      });
    }
  }
  for (var hu = 1; hu <= 4; hu++) {
    lv[hu].slab(flat(0x3c63a8), -1.2, -0.4, z0 + 0.12, z0 + 1.13, 0.018, 0.008);
    lv[hu].slab(paint, -0.9, -0.7, z0 + 0.4, z0 + 0.8, 0.026, 0.008);
  }
  // the walkway across the lot and the footpath to the loading yard, with zebra crossings over both aisles
  [[SH.walks[0], 1.2], [lane, 1.0]].forEach(function (p) {
    for (var wl = 0; wl <= 4; wl++) lv[wl].slab(flat(PAVE), p[0] - p[1], p[0] + p[1], z0, z1 + 0.6, 0.012, 0.02);
    [LOT_ROWS[0][3], LOT_ROWS[2][3]].forEach(function (ai) {
      for (var cl = 1; cl <= 4; cl++) for (var zs = -p[1] + 0.2; zs < p[1]; zs += 0.4) lv[cl].slab(paint, p[0] + zs - 0.12, p[0] + zs + 0.12, ai - 0.6, ai + 0.6, 0.024, 0.008);
    });
  });
  // the islands between the aisles, level 2: a kerb and grass, a cart corral with nested carts on two; level 3: trees and bushes; level 4: a lamp
  HOME_ISLES.forEach(function (xi, ii) {
    for (var il = 2; il <= 4; il++) {
      lv[il].block(flat(0xcfc9bd), xi - 1.4, xi + 1.4, 5.6, 8.4, 0, 0.1);
      lv[il].slab(flat(0x6fae4a), xi - 1.3, xi + 1.3, 5.7, 8.3, 0.11, 0.02);
    }
    if (ii % 2 === 0) {
      for (var cl2 = 2; cl2 <= 4; cl2++) {
        lv[cl2].add('pw/CartCorral_Outdoor_30*1.5', xi, 6.4, 0, 0.1);
        lv[cl2].add('pw/ShoppingCart_Nested_3_01*1.5', xi, 6.4, Math.PI / 2, 0.1);
      }
    } else {
      for (var fl = 2; fl <= 4; fl++) {
        lv[fl].add('nature/flower_redA', xi - 0.8, 6.3, 0, 0.1);
        lv[fl].add('nature/flower_yellowA', xi + 0.2, 6.3, 1, 0.1);
        lv[fl].add('nature/flower_purpleA', xi + 0.9, 6.5, 2, 0.1);
      }
    }
    for (var tl3 = 3; tl3 <= 4; tl3++) {
      lv[tl3].add('flora/sn-stylised-tree-8*0.25', xi - 0.3, 7.6, xi, 0.1);
      lv[tl3].add('nature/plant_bush', xi + 0.9, 7.8, xi * 1.7, 0.1);
      lv[tl3].add('nature/plant_bush', xi - 1.0, 7.3, xi * 0.7, 0.1);
    }
    lamp(lv[4], 'roads/light-square', xi + 0.9, 7.0, Math.PI);
  });
  // the narrow beds at both ends of the double row
  [[X1 - 2.2, X1 - 0.9, 5.6, 8.4], [X0 + 0.7, X0 + 2.0, 5.6, 8.4]].forEach(function (r) {
    for (var el = 2; el <= 4; el++) {
      lv[el].block(flat(0xcfc9bd), r[0], r[1], r[2], r[3], 0, 0.1);
      lv[el].slab(flat(0x6fae4a), r[0] + 0.1, r[1] - 0.1, r[2] + 0.1, r[3] - 0.1, 0.11, 0.02);
    }
    for (var bl = 3; bl <= 4; bl++) for (var bz = r[2] + 0.5; bz < r[3]; bz += 0.8) lv[bl].add('nature/plant_bush', (r[0] + r[1]) / 2, bz, bz * 1.7, 0.1);
  });
  // lamps along the apron edge and at the lot's corners
  [[1, -8.8, z0 + 0.1], [1, 8.8, z0 + 0.1], [2, -16, z0 + 0.1], [2, 16, z0 + 0.1], [3, -24, z0 + 0.1], [3, 22, z0 + 0.1], [4, -28, z0 + 0.1], [4, 28.4, z0 + 0.1]].forEach(function (p) {
    for (var ul = p[0]; ul <= 4; ul++) lamp(lv[ul], 'roads/light-square', p[1], p[2], Math.PI);
  });
  // a hedge bed along the street, open at the walkway, the footpath and the drives
  [[X0 + 0.6, -1.5], [1.5, lane - 1.2], [lane + 1.2, X1 - 0.8]].forEach(function (c) {
    lv[4].slab(flat(0x6b5a45), c[0], c[1], z1 + 0.15, z1 + 0.6, 0.1, 0.1);
    for (var hx = c[0] + 0.4; hx < c[1] - 0.2; hx += 0.9) {
      var atPost = SH.pylon && [-1.1, 1.1].some(function (o) { return Math.abs(hx - SH.pylon[0] - o) < 0.4; });
      if (!atPost) lv[4].add('nature/plant_bush', hx, z1 + 0.38, hx * 1.7);
    }
  });
  var pl = finishPlace('lot', lv);
  pl.pick = addPick('lot', (X0 + X1) / 2, (z0 + z1) / 2, X1 - X0, z1 - z0);
}

// the pylon by the street: the name on a green board between two timber posts
function buildHomePylon() {
  var g = new THREE.Group();
  var posts = [];
  [-1, 1].forEach(function (sd) {
    var post = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.4, 0.2), flat(HM.timber));
    post.position.set(sd * 1.1, 1.7, -0.16);
    post.castShadow = true;
    g.add(post);
    posts.push(post);
  });
  var c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  var cx = c.getContext('2d');
  cx.fillStyle = '#f5f0e2';
  cx.fillRect(0, 0, 512, 256);
  rr(cx, 14, 14, 484, 228, 26);
  cx.fillStyle = '#2f6a45';
  cx.fill();
  cx.lineWidth = 6;
  cx.strokeStyle = '#f5f0e2';
  cx.stroke();
  cx.fillStyle = '#f5f0e2';
  cx.beginPath();
  cx.moveTo(206, 100);
  cx.lineTo(256, 50);
  cx.lineTo(306, 100);
  cx.closePath();
  cx.fill();
  cx.fillRect(220, 96, 72, 36);
  cx.fillStyle = '#2f6a45';
  cx.fillRect(248, 106, 16, 26);
  dir(cx);
  cx.textAlign = 'center';
  cx.textBaseline = 'middle';
  var t1 = tl('sign.w_home');
  fitFont(cx, [t1], 440, 78);
  cx.fillStyle = '#f5f0e2';
  cx.fillText(t1, 256, 180, 440);
  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  var mat = new THREE.MeshLambertMaterial({ map: tex, emissiveMap: tex, emissive: 0x000000 });
  var edge = flat(HM.band);
  var board = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.4, 0.16), [edge, edge, edge, edge, mat, edge]);
  board.position.y = 2.7;
  board.castShadow = true;
  g.add(board);
  g.position.set(SH.pylon[0], 0, SH.pylon[1]);
  root.add(g);
  pylon = { c: c, tex: tex, mat: mat, big: null, posts: posts, board: board, own: true };
}

// the customer loading yard on the east side: bare gravel with cones and a bench until the first level lays the paving, paints the three
// bays and puts the collection desk and the first bay of the cantilevered timber canopy up; each level adds a bay with its numbers, a
// vehicle being loaded and its stacks of boxes; the last adds trolleys, lamps, planters and a hedge
function buildLoadingYard() {
  var lv = levels(4);
  var R = SH.garden.rect;
  var x0 = R[0];
  var x1 = R[1];
  var z0 = R[2];
  var z1 = R[3];
  var paint = flat(PAINT);
  var wood = flat(HM.timber);
  var wood2 = flat(HM.dark);
  var bw = 2.8;
  var bx = x0 + 0.8;
  var zb = -7.0;
  var zf = -1.0;
  lv[0].slab(flat(GRAVEL), x0, x1, z0, z1, 0.006, 0.02);
  [[x0 + 0.6, z0 + 0.6], [x1 - 0.6, z0 + 0.6], [x0 + 0.6, z1 - 0.5], [x1 - 0.6, z1 - 0.5]].forEach(function (c) { lv[0].add('roads/construction-cone', c[0], c[1], 0); });
  lv[0].add('furn/bench', x0 + 1.5, z0 + 1.6, 0);
  lv[0].add('furn/bench', x1 - 1.5, z0 + 1.6, 0);
  lv[1].slab(flat(PAVE), x0, x1, z0, z1, 0.006, 0.02);
  lv[1].slab(flat(0xb9b4a8), x0, x1, z1 - 0.12, z1, 0.012, 0.01);
  var cars = ['car/suv', 'car/van', 'car/sedan'];
  var boxes = ['furn/cardboardBoxClosed*1.2', 'furn/cardboardBoxOpen*1.2'];
  [0, 1, 2].forEach(function (i) {
    var l = i + 1;
    var xa = bx + i * bw;
    var xc = xa + bw / 2;
    // the bay: lines each side, a stop line, a big number on the ground
    lv[l].slab(paint, xa - 0.03, xa + 0.03, zf - 5.6, zf - 0.4, 0.02, 0.008);
    lv[l].slab(paint, xa + bw - 0.03, xa + bw + 0.03, zf - 5.6, zf - 0.4, 0.02, 0.008);
    lv[l].slab(paint, xa, xa + bw, zf - 0.43, zf - 0.37, 0.02, 0.008);
    homeDigit(lv[l], i + 1, xc, zf - 1.1, 0.5, 0.9, 0xf2c230);
    // the canopy: a back beam on posts, slats cantilevered forward under a deep green fascia
    // a post under each end of the beam, at the back and on the front edge, so every built bay stands on four
    [xa, xa + bw].forEach(function (px, pi) {
      if (!pi && i) return;
      lv[l].block(wood2, px - 0.07, px + 0.07, zb - 0.07, zb + 0.07, 0, 2.25);
      lv[l].block(wood2, px - 0.07, px + 0.07, zf - 0.07, zf + 0.07, 0, 2.0);
    });
    lv[l].block(wood2, xa - 0.1, xa + bw + 0.1, zb - 0.1, zb + 0.1, 2.15, 2.3);
    lv[l].block(flat(HM.band), xa, xa + bw, zf - 0.06, zf + 0.06, 2.0, 2.36);
    lv[l].block(flat(HM.cap), xa - 0.02, xa + bw + 0.02, zf - 0.08, zf + 0.08, 2.36, 2.42);
    for (var sx = xa + 0.2; sx < xa + bw - 0.1; sx += 0.8) lv[l].block(wood, sx, sx + 0.08, zb, zf, 2.3, 2.35);
    [zb + 2.0, zb + 4.0].forEach(function (cz) { lv[l].block(wood2, xa, xa + bw, cz - 0.05, cz + 0.05, 2.3, 2.37); });
    lv[l].block(flat(HM.dark), xa + 0.1, xa + bw - 0.1, zb + 0.06, zb + 0.16, 0, 0.9);
    // a vehicle with its nose to the back screen and boxes stacked behind it
    lv[l].add(cars[i], xc, zb + 1.6, Math.PI);
    lv[l].add(boxes[0], xc - 0.45, zf - 3.1, 0.2, 0.0);
    lv[l].add(boxes[1], xc + 0.4, zf - 3.2, -0.3, 0.0);
    lv[l].add(boxes[0], xc + 0.5, zf - 3.5, 0.6, 0.28);
    lv[l].add('pw/SM_HandTruck_01', xc - 1.0, zf - 2.9, 0.3);
  });
  // level 4: lamps, planters, a hedge along the back and trolleys at the end
  [[x0 + 0.35, z1 - 0.9], [x1 - 0.35, z1 - 0.9]].forEach(function (p, i) { lamp(lv[4], 'roads/light-square', p[0], p[1], i ? -Math.PI / 2 : Math.PI / 2); });
  lv[4].slab(flat(0x6b5a45), x0 + 0.2, x1 - 0.2, z0 + 0.1, z0 + 0.6, 0.1, 0.1);
  for (var hx = x0 + 0.5; hx < x1 - 0.4; hx += 0.9) lv[4].add('nature/plant_bush', hx, z0 + 0.35, hx * 1.7, 0.1);
  lv[4].add('pw/ShoppingCart_Nested_3_01*1.5', x0 + 0.7, zf + 0.1, Math.PI / 2);
  lv[4].add('pw/FlatCart_15', x1 - 0.9, zf - 0.4, Math.PI / 2);
  lv[4].add('nature/plant_bush', x0 + 0.5, z1 - 0.3, 0.5);
  lv[4].add('nature/plant_bush', x1 - 0.5, z1 - 0.3, 1.5);
  return finishYard(lv);
}

var SHELLS = { box: buildBox, warehouse: buildWarehouse, diner: buildDiner, autoblock: buildAutoBlock, petcottage: buildPetCottage, toybarn: buildToyBarn, lodge: buildLodge, cabin: buildAlpine, homebox: buildHome };

// Trees, bushes, grass and flowers scattered over zones on a jittered grid; a zone is a rectangle with how many of each
// kind to scatter per 100 square units, and spots in clear are left bare. The scatter is the same every time for the same
// zones, starting from a seed, and says the seed it ended on so the next set can carry on. Each 12 unit tile of ground is
// its own batch, so what is off the screen is not drawn
var TILE = 12;
function scatterNature(zones, clear, singles, seed) {
  var set = { puts: [], trees: [], seed: seed };
  function rand() {
    set.seed = (set.seed * 1664525 + 1013904223) >>> 0;
    return set.seed / 4294967296;
  }
  function pick(list) {
    return list[Math.floor(rand() * list.length)];
  }
  function put(ref, x, z, big) {
    var k = (big ? 0.85 + rand() * 0.4 : 0.8 + rand() * 0.5);
    if (big && LAND.nearRock(x, z, 5)) return;
    var box = lib.model(ref).box;
    if (big) set.trees.push([x, z, (box.x1 - box.x0) * k]);
    set.puts.push([ref, x, LAND.ground(x, z) - 0.05 - box.y0 * k, z, rand() * 6.283, k]);
  }
  function bare(x, z) {
    return clear.some(function (c) { return x > c[0] && x < c[1] && z > c[2] && z < c[3]; });
  }
  function scatter(r, per, add) {
    if (!per) return;
    var w = r[1] - r[0];
    var d = r[3] - r[2];
    var step = Math.sqrt(100 / per);
    var nx = Math.max(1, Math.round(w / step));
    var nz = Math.max(1, Math.round(d / step));
    var p = per * (w / nx) * (d / nz) / 100;
    for (var i = 0; i < nx; i++) {
      for (var j = 0; j < nz; j++) {
        for (var n = Math.floor(p + rand()); n > 0; n--) {
          var x = r[0] + (i + rand()) * w / nx;
          var z = r[2] + (j + rand()) * d / nz;
          if (!bare(x, z)) add(x, z);
        }
      }
    }
  }
  zones.forEach(function (zn) {
    var trees = [];
    zn.tr.forEach(function (s) { trees = trees.concat(NATURE.tree[s]); });
    // twice the trees offered, most kept, so the woods close up with a few clearings in them
    scatter(zn.r, zn.t * 2, function (x, z) {
      if (rand() < LAND.smooth(0.22, 0.42, LAND.noise(x / 9 + 3, z / 9 - 2))) put(pick(trees), x, z, true);
    });
    // where there are woods the bushes keep to them and their edges
    scatter(zn.r, zn.b, function (x, z) {
      if (!zn.t || rand() < LAND.smooth(0.3, 0.5, LAND.noise(x / 9 + 3, z / 9 - 2))) put(pick(NATURE.bush), x, z);
    });
    scatter(zn.r, zn.g, function (x, z) { put(pick(NATURE.grass), x, z); });
    scatter(zn.r, zn.f, function (x, z) { put(pick(NATURE.flower), x, z); });
    scatter(zn.r, zn.k, function (x, z) { put(pick(NATURE.rock), x, z); });
    scatter(zn.r, zn.t ? zn.b / 3 : 0, function (x, z) { put(pick(NATURE.fern), x, z); });
  });
  (singles || []).forEach(function (q) {
    put(pick(NATURE.tree[q[0]]), q[1], q[2], true);
  });
  return set;
}

// the world's woods, planted once; a store type that clears ground for its site (shell.site, a list of x0, x1, z0, z1)
// has the trees inside those rectangles hidden while it is on screen
var woodSets = [];
function hidersOf(x, z) {
  return Object.keys(PLANS).filter(function (k) {
    return (PLANS[k].shell.site || []).some(function (r) { return x >= r[0] && x <= r[1] && z >= r[2] && z <= r[3]; });
  });
}

// the trees of the woods that no type clears, and those a type does, with the types that clear them
var shadeOpen = [];
var shadeSited = {};
function plantWoods(set) {
  set.trees.forEach(function (t) {
    var hide = hidersOf(t[0], t[1]);
    if (!hide.length) shadeOpen.push(t);
    else (shadeSited[hide.join('+')] = shadeSited[hide.join('+')] || { hide: hide, trees: [] }).trees.push(t);
  });
  var tiles = {};
  set.puts.forEach(function (p) {
    var hide = hidersOf(p[1], p[3]);
    var key = Math.floor(p[1] / TILE) + ',' + Math.floor(p[3] / TILE) + ':' + hide.join('+');
    (tiles[key] = tiles[key] || { b: new Batch(), hide: hide }).b.model(p[0], p[1], p[2], p[3], p[4], p[5]);
  });
  Object.keys(tiles).forEach(function (k) {
    var g = tiles[k].b.group();
    root.add(g);
    woodSets.push({ g: g, hide: tiles[k].hide });
  });
}

function plantNature(set, into) {
  var tiles = {};
  set.puts.forEach(function (p) {
    var key = Math.floor(p[1] / TILE) + ',' + Math.floor(p[3] / TILE);
    (tiles[key] = tiles[key] || new Batch()).model(p[0], p[1], p[2], p[3], p[4], p[5]);
  });
  Object.keys(tiles).forEach(function (k) { into.add(tiles[k].group()); });
}

// The country beyond the yards: hills, lakes and streams as one vertex-coloured ground, water laid over it, and the
// trees, rocks and flowers merged by 50 unit chunk so what is off the screen is not drawn
var LAND_STEP = 2;
var LAND_CHUNK = 50;
var landWater = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false });
var waterU = { t: { value: 0 }, sun: { value: 1 } };
landWater.onBeforeCompile = function (sh) {
  sh.uniforms.wt = waterU.t;
  sh.uniforms.wsun = waterU.sun;
  sh.vertexShader = 'varying vec2 wp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nwp = (modelMatrix * vec4(position, 1.0)).xz;');
  sh.fragmentShader = 'varying vec2 wp;\nuniform float wt;\nuniform float wsun;\n' + sh.fragmentShader.replace('#include <color_fragment>',
    '#include <color_fragment>\nfloat rip = sin(wp.x * 0.7 + wt) * sin(wp.y * 0.9 - wt * 0.8) + sin(wp.x * 1.9 - wt * 1.6 + wp.y * 1.7) * 0.7;\n' +
    'diffuseColor.rgb *= 1.0 + 0.05 * rip;\ndiffuseColor.rgb += smoothstep(1.2, 1.6, rip) * 0.22 * wsun;');
};

// the colours the kit's flat materials take, one picked for each tree or stone
var LEAF = {
  leafsGreen: [0x5cb54e, 0x4aa34a, 0x72c05a, 0x3f9247, 0x86c961],
  leafsDark: [0x2f7d4c, 0x3a8c52, 0x28704a, 0x4b9a58],
  leafsFall: [0xf1a43c, 0xe27a30, 0xf3c24c],
  woodBark: [0x8a5e3c, 0x7a5236], woodBarkDark: [0x6b4a34], woodBirch: [0xe8e2d4], woodInner: [0xe9cfa6],
  grass: [0x68bd5c, 0x58ad58, 0x82c860], dirt: [0x938b7c, 0x8a8478, 0xa09886], stone: [0xa9a79e, 0xb7b4aa],
  wood: [0xa97b50], colorRed: [0xe0484f], colorYellow: [0xffc247], colorPurple: [0x9a86ff], _defaultMat: [0xcfcac0]
};

// Life on the land: ducks and a canoe on the water, gulls over the lake, fireflies on summer nights and the shadows of
// clouds on the hills. Each is one mesh or one draw call, moved in place by lifeStep
var lifeT = 0;
var lifeM = new THREE.Matrix4();
var lifeQ = new THREE.Quaternion();
var lifeP = new THREE.Vector3();
var lifeS = new THREE.Vector3(1, 1, 1);
var lifeE = new THREE.Euler();
var ducks = [];
var duckMesh;
var gulls = [];
var gullMesh;
var canoe = null;
var flies = null;
var cloudU = { t: { value: 0 }, sun: waterU.sun };
// the ground takes slow cloud shadows; the flat ground round the store keeps only a trace of them
var landMat = new THREE.MeshLambertMaterial({ vertexColors: true });
landMat.onBeforeCompile = function (sh) {
  sh.uniforms.ct = cloudU.t;
  sh.uniforms.csun = cloudU.sun;
  sh.vertexShader = 'varying vec2 cp;\nvarying float cy;\nvarying vec3 cn3;\n' + sh.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\nvec4 cw = modelMatrix * vec4(position, 1.0);\ncp = cw.xz;\ncy = cw.y;\ncn3 = normalize(mat3(modelMatrix) * objectNormal);');
  sh.fragmentShader = 'varying vec2 cp;\nvarying float cy;\nvarying vec3 cn3;\nuniform float ct;\nuniform float csun;\n' +
    'float gh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\n' +
    'float gv(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);\n' +
    '  return mix(mix(gh(i), gh(i + vec2(1.0, 0.0)), f.x), mix(gh(i + vec2(0.0, 1.0)), gh(i + vec2(1.0, 1.0)), f.x), f.y); }\n' +
    sh.fragmentShader.replace('#include <color_fragment>',
    // grass grain: a broad wash and a finer mottle, each tilting the green a little warmer or cooler
    '#include <color_fragment>\nfloat gg = gv(cp * 0.22) * 0.6 + gv(mat2(0.8, 0.6, -0.6, 0.8) * cp * 0.9) * 0.4 - 0.5;\n' +
    'diffuseColor.rgb *= 1.0 + gg * 0.22;\ndiffuseColor.r += gg * 0.035;\n' +
    // painted grass: broad sunlit patches and short strokes laid one way, lighter on the tips
    'float sunp = smoothstep(0.55, 0.78, gv(cp * 0.09 + 7.0));\n' +
    'diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.12, 1.12, 0.92), sunp * 0.7);\n' +
    'vec2 sp = mat2(0.94, 0.34, -0.34, 0.94) * cp;\n' +
    'float stroke = gv(vec2(sp.x * 4.5, sp.y * 1.2)) * 0.65 + gv(vec2(sp.x * 9.0, sp.y * 2.4) + 3.0) * 0.35;\n' +
    'diffuseColor.rgb *= 0.95 + 0.11 * smoothstep(0.35, 0.8, stroke);\n' +
    // where the ground is too steep for grass it is bare rock in layers, warmer low down
    'vec3 nn = normalize(cn3);\nfloat steep = 1.0 - smoothstep(0.4, 0.62, nn.y);\n' +
    'float band = 0.8 + 0.12 * sin(cy * 2.6 + gv(cp * 0.3) * 5.0) + 0.08 * sin(cy * 7.0 + gv(cp * 0.8) * 3.0) + (gv(cp * 2.1 + cy * 1.3) - 0.5) * 0.14;\n' +
    'vec3 rock = mix(vec3(0.66, 0.55, 0.44), vec3(0.62, 0.61, 0.58), smoothstep(0.0, 10.0, cy)) * band;\n' +
    'diffuseColor.rgb = mix(diffuseColor.rgb, rock, steep * 0.92);\n' +
    // the scene light comes from above, which leaves gentle hills looking flat from this camera; a low light from the
    // north-west shades each slope by the way it faces, and flat ground keeps its colour
    'float relief = dot(nn, normalize(vec3(-0.55, 0.45, -0.7))) - 0.45;\n' +
    'diffuseColor.rgb *= 1.0 + clamp(relief, -0.45, 0.35) * 0.75;\n' +
    'vec2 cq = cp * 0.03 + vec2(ct, ct * 0.5);\n' +
    'float cn = sin(cq.x * 2.0) * sin(cq.y * 2.0 + 1.0) + 0.6 * sin(cq.x * 4.0 + 2.0) * sin(cq.y * 4.0) + 0.25 * sin(cq.x * 8.0 + cq.y * 6.0);\n' +
    'vec2 cf = max(vec2(-48.0 - cp.x, -42.0 - cp.y), vec2(cp.x - 48.0, cp.y - 44.0));\n' +
    'float cz = 0.15 + 0.85 * smoothstep(0.0, 14.0, max(cf.x, cf.y));\n' +
    'diffuseColor.rgb *= 1.0 - 0.17 * smoothstep(0.2, 0.7, cn) * cz * csun;');
};


// the widest loop round a point that stays over deep enough water, so nothing sails up the bank
function loopOn(x0, z0, rx, rz, m) {
  function wet(x, z) {
    return [[0, 0], [m, 0], [-m, 0], [0, m], [0, -m]].every(function (d) { return LAND.shore(x + d[0], z + d[1]) < -0.4; });
  }
  for (var f = 1; f > 0.2; f -= 0.05) {
    var ok = true;
    for (var a = 0; a < 6.3 && ok; a += 0.3) ok = wet(x0 + Math.cos(a) * rx * f, z0 + Math.sin(a) * rz * f);
    if (ok) return { x: x0, z: z0, rx: rx * f, rz: rz * f };
  }
  return { x: x0, z: z0, rx: 0.5, rz: 0.5 };
}

function tinted(g, hex, x, y, z, sx, sy, sz) {
  g.scale(sx, sy, sz).translate(x, y, z);
  var n = g.attributes.position.count;
  var a = new Float32Array(n * 3);
  var c = new THREE.Color(hex);
  for (var i = 0; i < n; i++) c.toArray(a, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  g.deleteAttribute('uv');
  return g;
}

function duckGeo() {
  return mergeGeometries([
    tinted(new THREE.SphereGeometry(0.3, 8, 6), 0xf1ede0, 0, 0.1, 0, 0.8, 0.65, 1.3),
    tinted(new THREE.ConeGeometry(0.12, 0.3, 5).rotateX(-Math.PI / 2.6), 0xd9d3c0, 0, 0.2, -0.42, 1, 1, 1),
    tinted(new THREE.SphereGeometry(0.14, 7, 5), 0x2f8a5c, 0, 0.42, 0.34, 1, 1, 1),
    tinted(new THREE.BoxGeometry(0.1, 0.04, 0.14), 0xf2a22e, 0, 0.38, 0.5, 1, 1, 1)
  ], false);
}

function gullGeo() {
  var p = [0, 0, 0.3, 0.12, 0, -0.1, 0, 0.05, -0.3, 0, 0, 0.3, 0, 0.05, -0.3, -0.12, 0, -0.1,
    0.12, 0, 0.1, 1.1, 0.14, -0.15, 0.12, 0, -0.1, -0.12, 0, 0.1, -0.12, 0, -0.1, -1.1, 0.14, -0.15];
  var g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  var col = [];
  for (var i = 0; i < 12; i++) {
    var tip = i === 7 || i === 11;
    col.push(tip ? 0.32 : 0.96, tip ? 0.35 : 0.96, tip ? 0.4 : 0.98);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

function buildLife(sc) {
  var wy = function (x, z) { return LAND.waterAt(x, z) + 0.03; };
  [[43, -54.3, 3, 2, 2, 0.12], [-8, -57, 6, 3, 4, 0.08]].forEach(function (l) {
    var lp = loopOn(l[0], l[1], l[2], l[3], 1);
    for (var i = 0; i < l[4]; i++) ducks.push({ x: lp.x, z: lp.z, rx: lp.rx, rz: lp.rz, a: i * 0.5 + (l[5] > 0 ? 0 : 2), w: l[5] * (1 + i * 0.05), y: wy(l[0], l[1]) });
  });
  duckMesh = new THREE.InstancedMesh(duckGeo(), vcMat, ducks.length);
  duckMesh.frustumCulled = false;
  root.add(duckMesh);

  for (var b = 0; b < 6; b++) gulls.push({ r: 11 + (b % 3) * 2.5, a: b * 1.05, h: 9 + (b % 4) * 1.3, w: 0.2 + (b % 3) * 0.015 });
  gullMesh = new THREE.InstancedMesh(gullGeo(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), gulls.length);
  gullMesh.frustumCulled = false;
  root.add(gullMesh);

  // its own end of the lake, going the other way
  var cl = loopOn(-7, -56, 7, 2.4, 1.6);
  canoe = { g: mesh('nature/canoe*2.2', 0, 0, 0, wy(-7, -56)), x: cl.x, z: cl.z, rx: cl.rx, rz: cl.rz, y: wy(-7, -56) };
  canoe.g.traverse(function (o) { o.castShadow = false; o.receiveShadow = false; });
  root.add(canoe.g);

  // by the reeds and over the flower beds
  var spots = [];
  sc.water.forEach(function (s, i) { if (s[5] === null && i % 2 === 0) spots.push(s); });
  sc.flowers.forEach(function (s, i) { if (i % 3 === 0) spots.push(s); });
  var n = spots.length;
  var pos = new Float32Array(n * 3);
  var seed = new Float32Array(n);
  spots.forEach(function (s, i) {
    var u = (i * 0.618) % 1;
    pos[i * 3] = s[1] + (u - 0.5) * 1.6;
    pos[i * 3 + 1] = LAND.ground(s[1], s[2]) + 0.4 + ((i * 0.377) % 1) * 1.4;
    pos[i * 3 + 2] = s[2] + (((i * 0.839) % 1) - 0.5) * 1.6;
    seed[i] = u;
  });
  var g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
  var mat = new THREE.ShaderMaterial({
    uniforms: { t: { value: 0 }, night: { value: 0 }, px: { value: 400 } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'attribute float seed;\nuniform float t;\nuniform float px;\nvarying float glow;\nvoid main() {\n' +
      '  vec3 p = position + vec3(sin(t * 0.5 + seed * 40.0), sin(t * 0.8 + seed * 17.0) * 0.4, cos(t * 0.45 + seed * 23.0)) * 0.9;\n' +
      '  vec4 mv = modelViewMatrix * vec4(p, 1.0);\n' +
      '  glow = pow(0.5 + 0.5 * sin(t * 2.2 + seed * 90.0), 2.0);\n' +
      '  gl_PointSize = max(px * 0.3 / -mv.z, 6.0);\n  gl_Position = projectionMatrix * mv;\n}',
    fragmentShader: 'uniform float night;\nvarying float glow;\nvoid main() {\n' +
      '  float d = length(gl_PointCoord - 0.5) * 2.0;\n  float a = pow(max(0.0, 1.0 - d), 1.6) * (0.35 + 0.65 * glow) * night;\n' +
      '  gl_FragColor = vec4(0.85, 1.0, 0.4, 1.0) * a;\n}'
  });
  flies = new THREE.Points(g, mat);
  flies.frustumCulled = false;
  flies.visible = false;
  root.add(flies);
}

function lifeStep(dt, k) {
  lifeT += dt;
  cloudU.t.value = (dayT * 0.03) % (2 * Math.PI);
  var t = lifeT;
  if (duckMesh) {
    for (var i = 0; i < ducks.length; i++) {
      var d = ducks[i];
      var a = d.a + d.w * t;
      var s = d.w < 0 ? -1 : 1;
      var dx = d.x + Math.cos(a) * d.rx;
      var dz = d.z + Math.sin(a) * d.rz;
      var wl = LAND.waterAt(dx, dz);
      if (wl !== null) d.y = wl + 0.03;
      lifeP.set(dx, d.y + Math.sin(t * 1.3 + i) * 0.015, dz);
      lifeE.set(0, Math.atan2(-Math.sin(a) * d.rx * s, Math.cos(a) * d.rz * s), Math.sin(t * 0.9 + i * 2) * 0.05, 'YXZ');
      duckMesh.setMatrixAt(i, lifeM.compose(lifeP, lifeQ.setFromEuler(lifeE), lifeS));
    }
    duckMesh.instanceMatrix.needsUpdate = true;
  }
  if (gullMesh) {
    // the gulls sleep at night
    gullMesh.visible = k > 0.3;
    var lake = LAND.LAKES[0];
    var cx = lake.x + Math.sin(t * 0.03) * 8;
    var cz = lake.z + Math.cos(t * 0.021) * 3;
    for (var j = 0; j < gulls.length; j++) {
      var b = gulls[j];
      var ang = b.a + b.w * t;
      var gx = cx + Math.cos(ang) * b.r * 1.5;
      var gz = cz + Math.sin(ang) * b.r * 0.6;
      lifeP.set(gx, Math.max(b.h + Math.sin(t * 0.7 + j) * 0.5, LAND.ground(gx, gz) + 3), gz);
      lifeE.set(Math.sin(t * 0.6 + j) * 0.05, Math.atan2(-Math.sin(ang) * 1.5, Math.cos(ang) * 0.6), 0.45 + Math.sin(t * 0.5 + j * 2) * 0.15, 'YXZ');
      gullMesh.setMatrixAt(j, lifeM.compose(lifeP, lifeQ.setFromEuler(lifeE), lifeS));
    }
    gullMesh.instanceMatrix.needsUpdate = true;
  }
  if (canoe) {
    var ca = 1 - t * 0.035;
    var cx2 = canoe.x + Math.cos(ca) * canoe.rx;
    var cz2 = canoe.z + Math.sin(ca) * canoe.rz;
    var cw = LAND.waterAt(cx2, cz2);
    if (cw !== null) canoe.y = cw + 0.03;
    canoe.g.position.set(cx2, canoe.y + Math.sin(t * 0.8) * 0.01, cz2);
    canoe.g.rotation.set(0, Math.atan2(Math.sin(ca) * canoe.rx, -Math.cos(ca) * canoe.rz), Math.sin(t * 0.6) * 0.03);
  }
  if (flies) {
    var night = 1 - k;
    flies.visible = night > 0.02;
    if (flies.visible) {
      flies.material.uniforms.t.value = t;
      flies.material.uniforms.night.value = night;
      flies.material.uniforms.px.value = ch * renderer.getPixelRatio() / 0.73;
    }
  }
}

// A soft dark pool under each tree the sun's shadow map does not reach, laid over the ground and pushed a little away
// from the sun. Dark in the middle, clear at the rim, all of them one mesh
var shadeMat = new THREE.MeshBasicMaterial({ color: 0x1f3a1a, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
function treeShade(list) {
  var pos = [];
  var col = [];
  var idx = [];
  var SEG = 10;
  list.forEach(function (t) {
    var x = t[0];
    var z = t[1];
    if (Math.abs(x) < 22 && z > -32 && z < 20) return;
    var r = t[2] * 0.62;
    x += r * 0.3;
    z -= r * 0.4;
    var o = pos.length / 3;
    pos.push(x, LAND.ground(x, z) + 0.05, z);
    col.push(1, 1, 1, 0.5);
    for (var i = 0; i < SEG; i++) {
      var a = i / SEG * 6.283;
      var px = x + Math.cos(a) * r * 1.15;
      var pz = z + Math.sin(a) * r;
      pos.push(px, LAND.ground(px, pz) + 0.05, pz);
      col.push(1, 1, 1, 0);
      idx.push(o, o + 1 + (i + 1) % SEG, o + 1 + i);
    }
  });
  if (!idx.length) return;
  var g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
  g.setIndex(idx);
  var m = new THREE.Mesh(g, shadeMat);
  m.renderOrder = 1;
  return m;
}

// The lake house on its pad behind the back lot: a log cabin from the kit's pieces, three cells wide and two deep, its
// door toward the lot and the camera, a dock from the bank out into the lake and a canoe tied to it
var CABIN_REFS = ['cabin-corner', 'cabin-wall', 'cabin-window-b', 'cabin-window-large', 'cabin-overhang-doorway', 'cabin-door-rotate',
  'cabin-roof', 'cabin-roof-chimney', 'cabin-wall-roof'].map(function (n) { return 'holiday/' + n; })
  .concat(['pirate/structure-platform-dock', 'nature/canoe*2.2']);
function buildCabin() {
  var c = LAND.CABIN;
  var k = 1.5;
  var W = 3;
  var D = 2;
  var x0 = c.x - (W - 1) / 2 * k;
  var z0 = c.z - (D - 1) / 2 * k;
  var b = new Batch();
  var H = Math.PI / 2;
  function put(n, i, j, rot, up) { b.model('holiday/' + n, x0 + i * k, c.h - 0.03 + (up || 0) * k, z0 + j * k, rot, k); }
  for (var i = 0; i < W; i++) {
    put(i === 1 ? 'cabin-overhang-doorway' : 'cabin-window-b', i, D - 1, 0);
    put(i === 1 ? 'cabin-window-large' : 'cabin-wall', i, 0, Math.PI);
    // the roof falls to the front and the back from a ridge along the middle
    put(i === 2 ? 'cabin-roof-chimney' : 'cabin-roof', i, D - 1, -H, 1);
    put('cabin-roof', i, 0, H, 1);
  }
  put('cabin-door-rotate', 1, D - 1, 0);
  for (var j = 0; j < D; j++) {
    put(j ? 'cabin-window-b' : 'cabin-wall', 0, j, -H);
    put('cabin-wall', W - 1, j, H);
  }
  // the gable ends: half triangles rising toward the ridge, the back halves set from the next cell out
  put('cabin-wall-roof', 0, 1, -H, 1);
  put('cabin-wall-roof', -1, 0, H, 1);
  put('cabin-wall-roof', W - 1, 0, H, 1);
  put('cabin-wall-roof', W, 1, -H, 1);
  put('cabin-corner', 0, D - 1, 0);
  put('cabin-corner', W - 1, D - 1, H);
  put('cabin-corner', W - 1, 0, Math.PI);
  put('cabin-corner', 0, 0, -H);
  [-1, 1].forEach(function (sd) { b.model('flora/bush-flowers%Bush_Leaves=b8cc98*0.48', c.x + sd * 2.9, c.h - 0.05, c.z + D / 2 * k + 0.7, sd, 1); });
  // the river comes into the lake here, its water a little above the lake's
  [-51.4, -53.9].forEach(function (dz) { b.model('pirate/structure-platform-dock', c.x - 2.5, LAND.waterAt(c.x - 2.5, -53.9) - 0.5, dz, 0, 1); });
  root.add(b.group());
  root.add(mesh('nature/canoe*2.2', c.x - 0.6, -54.2, 0.15, LAND.waterAt(c.x - 0.6, -54.2) + 0.03));
}

// the ground round the building that a store's own trees shade: the vertices there, with the colour they have before the
// forest floor and the shade the street's and the country's trees already give
// (a site lies inside the flat ground, and a crown shades about 8 units beyond its tree)
var SITE_ZONE = [LAND.FLAT[0][1] + 8, LAND.FLAT[0][2] - 8, LAND.FLAT[0][3] + 8];
var groundNear = [];
var floorTint = new THREE.Color(0x3a722e);
var shaded = null;

// trees binned by 6 units, so the shade under a stand of them is a short sum
function binTrees(list) {
  var stands = {};
  list.forEach(function (t) {
    var key = Math.floor(t[0] / 6) + ',' + Math.floor(t[1] / 6);
    (stands[key] = stands[key] || []).push(t);
  });
  return stands;
}

function crown(stands, x, z) {
  var s = 0;
  for (var a = -1; a <= 1; a++) {
    for (var b = -1; b <= 1; b++) {
      (stands[(Math.floor(x / 6) + a) + ',' + (Math.floor(z / 6) + b)] || []).forEach(function (t) {
        s += Math.max(0, 1 - Math.hypot(x - t[0], z - t[1]) / (t[2] * 1.2 + 2.6));
      });
    }
  }
  return s;
}

// the forest floor under the trees round the building of the store on screen
function shadeGround(site) {
  if (shaded === site) return;
  shaded = site;
  var stands = binTrees(site.trees);
  var gone = binTrees(site.hidden);
  var c = new THREE.Color();
  groundNear.forEach(function (ch) {
    var a = ch.attr.array;
    ch.v.forEach(function (q) {
      c.setRGB(q.r, q.g, q.b).lerp(floorTint, Math.min(1, q.s - crown(gone, q.x, q.z) + crown(stands, q.x, q.z)) * 0.7);
      c.toArray(a, q.i);
    });
    ch.attr.needsUpdate = true;
  });
}

function buildLand() {
  var X0 = LAND.DOM[0];
  var Z0 = LAND.DOM[2];
  var nx = Math.round((LAND.DOM[1] - X0) / LAND_STEP);
  var nz = Math.round((LAND.DOM[3] - Z0) / LAND_STEP);
  var W = nx + 1;
  var hh = new Float32Array(W * (nz + 1));
  var wl = new Float32Array(W * (nz + 1));
  var NONE = -99;
  for (var j = 0; j <= nz; j++) {
    for (var i = 0; i <= nx; i++) {
      var x = X0 + i * LAND_STEP;
      var z = Z0 + j * LAND_STEP;
      hh[j * W + i] = LAND.ground(x, z);
      var w = LAND.waterAt(x, z);
      wl[j * W + i] = w === null ? NONE : w;
    }
  }
  function hAt(i, j) { return hh[Math.max(0, Math.min(nz, j)) * W + Math.max(0, Math.min(nx, i))]; }
  var sc = LAND.scenery(function (x, z) {
    return natureTrees.some(function (t) { return Math.hypot(x - t[0], z - t[1]) < 2.2; });
  });
  // the trees of the street and the country shade the ground under them as forest floor; the trees round the building on
  // screen add theirs when the store changes (shadeGround)
  var stands = binTrees(townTrees.concat(sc.trees.map(function (s) {
    var b = lib.model(s[0]).box;
    return [s[1], s[2], (b.x1 - b.x0) * s[4]];
  })));
  var c = new THREE.Color();
  var c2 = new THREE.Color();
  var cMeadow = [new THREE.Color(0xa8dc58), new THREE.Color(0x74c046)];
  var cDry = new THREE.Color(0xd4d86a);
  var cBloom = [new THREE.Color(0xf0d95e), new THREE.Color(0xd8c4f0), new THREE.Color(0xf0a2bb)];
  var cWood = [new THREE.Color(0x4c9238), new THREE.Color(0x3c7e34)];
  var cRock = new THREE.Color(0x9a9b8e);
  var cHigh = new THREE.Color(0x88b65a);
  var cSand = new THREE.Color(0xead690);
  var cBed = new THREE.Color(0x6d9486);
  var cLot = new THREE.Color(GRASS);
  function tint(i, j, ny) {
    var x = X0 + i * LAND_STEP;
    var z = Z0 + j * LAND_STEP;
    var h = hh[j * W + i];
    var d = LAND.away(x, z);
    var n = LAND.noise(x / 14 + 5, z / 14) - 0.5;
    c.copy(cMeadow[0]).lerp(cMeadow[1], LAND.noise(x / 13, z / 13 + 8));
    var fo = LAND.forest(x, z);
    c.lerp(cDry, LAND.smooth(0.55, 0.75, LAND.noise(x / 17 + 30, z / 17)) * 0.55 * (1 - fo));
    c.lerp(cBloom[Math.floor(LAND.noise(x / 23, z / 23) * 2.99)], LAND.smooth(0.6, 0.78, LAND.noise(x / 11 + 70, z / 11 + 10)) * LAND.meadow(x, z) * 0.45 * (1 - fo));
    c.lerp(c2.copy(cWood[0]).lerp(cWood[1], LAND.noise(x / 9, z / 9)), fo * 0.8);
    c.lerp(cHigh, LAND.smooth(5, 16, h) * 0.5);
    c.lerp(cRock, LAND.smooth(0.7, 0.9, 1 - ny) * 0.55 + LAND.smooth(14, 26, h) * 0.35);
    c.multiplyScalar(1 + n * 0.05);
    var w = wl[j * W + i];
    if (w > NONE) {
      var up = h - w;
      c.lerp(cSand, 1 - LAND.smooth(0.15, 0.8, up));
      if (up < 0) c.lerp(cBed, LAND.smooth(0.2, 2.2, -up));
    }
    c.lerp(cLot, 1 - LAND.smooth(0, 12, d));
    return c;
  }

  var span = LAND_CHUNK / LAND_STEP;
  for (var cj = 0; cj * span < nz; cj++) {
    for (var ci = 0; ci * span < nx; ci++) {
      var i0 = ci * span;
      var j0 = cj * span;
      var i1 = Math.min(nx, i0 + span);
      var j1 = Math.min(nz, j0 + span);
      var cw = i1 - i0 + 1;
      var pos = [];
      var nrm = [];
      var col = [];
      var idx = [];
      var wp = [];
      var wc = [];
      var wi = [];
      var wmap = {};
      var near = [];
      for (var gj = j0; gj <= j1; gj++) {
        for (var gi = i0; gi <= i1; gi++) {
          var nxv = hAt(gi - 1, gj) - hAt(gi + 1, gj);
          var nzv = hAt(gi, gj - 1) - hAt(gi, gj + 1);
          var nl = Math.hypot(nxv, 2 * LAND_STEP, nzv);
          pos.push(X0 + gi * LAND_STEP, hh[gj * W + gi], Z0 + gj * LAND_STEP);
          nrm.push(nxv / nl, 2 * LAND_STEP / nl, nzv / nl);
          tint(gi, gj, 2 * LAND_STEP / nl);
          var vx = X0 + gi * LAND_STEP;
          var vz = Z0 + gj * LAND_STEP;
          var shade = crown(stands, vx, vz);
          if (Math.abs(vx) < SITE_ZONE[0] && vz > SITE_ZONE[1] && vz < SITE_ZONE[2]) near.push({ i: col.length, x: vx, z: vz, r: c.r, g: c.g, b: c.b, s: shade });
          c.lerp(floorTint, Math.min(1, shade) * 0.7);
          col.push(c.r, c.g, c.b);
        }
      }
      for (var cy = 0; cy < j1 - j0; cy++) {
        for (var cx = 0; cx < i1 - i0; cx++) {
          var a = cy * cw + cx;
          idx.push(a, a + cw, a + 1, a + 1, a + cw, a + cw + 1);
        }
      }
      // water covers every triangle that has a corner under it, flat, and clear where the ground comes up through it
      var wv = function (gi, gj, lv) {
        var key = gi + ',' + gj;
        if (wmap[key] === undefined) {
          var depth = lv - hh[gj * W + gi];
          wmap[key] = wp.length / 3;
          wp.push(X0 + gi * LAND_STEP, lv, Z0 + gj * LAND_STEP);
          c.setHex(0x4fd8cf).lerp(c2.setHex(0x1586b8), LAND.smooth(0.1, 1.8, depth));
          wc.push(c.r, c.g, c.b, Math.max(0, Math.min(0.92, 0.45 + depth * 0.8)));
        }
        return wmap[key];
      };
      for (var gj2 = j0; gj2 < j1; gj2++) {
        for (var gi2 = i0; gi2 < i1; gi2++) {
          [[[0, 0], [0, 1], [1, 0]], [[1, 0], [0, 1], [1, 1]]].forEach(function (t) {
            var lv = NONE;
            var under = false;
            t.forEach(function (o) {
              var k = (gj2 + o[1]) * W + gi2 + o[0];
              if (wl[k] > NONE && lv === NONE) lv = wl[k];
            });
            if (lv === NONE) return;
            t.forEach(function (o) { if (hh[(gj2 + o[1]) * W + gi2 + o[0]] < lv) under = true; });
            if (!under) return;
            t.forEach(function (o) {
              var k = (gj2 + o[1]) * W + gi2 + o[0];
              wi.push(wv(gi2 + o[0], gj2 + o[1], wl[k] > NONE ? wl[k] : lv));
            });
          });
        }
      }
      // normals from the height field, so the hills roll instead of breaking into facets
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      g.setIndex(idx);
      if (near.length) groundNear.push({ attr: g.attributes.color, v: near });
      var m = new THREE.Mesh(g, landMat);
      var wx0 = X0 + i0 * LAND_STEP;
      var wz0 = Z0 + j0 * LAND_STEP;
      // only the ground the store's shadows reach takes them
      m.receiveShadow = wx0 < 26 && wx0 + LAND_CHUNK > -26 && wz0 < 22 && wz0 + LAND_CHUNK > -38;
      root.add(m);
      if (wi.length) {
        var wg = new THREE.BufferGeometry();
        wg.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3));
        wg.setAttribute('color', new THREE.Float32BufferAttribute(wc, 4));
        wg.setIndex(wi);
        wg.computeVertexNormals();
        var wm = new THREE.Mesh(wg, landWater);
        wm.renderOrder = 1;
        root.add(wm);
      }
    }
  }

  // trees, rocks and the rest, each standing on the ground and coloured from the kit's palette
  var seed = 5;
  function rand() {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  var mtx = new THREE.Matrix4();
  var q = new THREE.Quaternion();
  var up = new THREE.Vector3(0, 1, 0);
  var lists = {};
  var batches = {};
  function stand(ref, x, y, z, rot, k) {
    var key = Math.floor((x - X0) / LAND_CHUNK) + ',' + Math.floor((z - Z0) / LAND_CHUNK);
    // the textured flora keeps its own materials
    if (ref.indexOf('flora/') === 0) {
      (batches[key] = batches[key] || new Batch()).model(ref, x, y - lib.model(ref).box.y0 * k, z, rot, k);
      return;
    }
    var list = lists[key] = lists[key] || [];
    mtx.compose(new THREE.Vector3(x, y, z), q.setFromAxisAngle(up, rot), new THREE.Vector3(k, k, k));
    var pick = rand();
    var shade = 0.92 + rand() * 0.16;
    lib.model(ref).parts.forEach(function (p) {
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', p.geom.attributes.position.clone());
      g.setAttribute('normal', p.geom.attributes.normal.clone());
      g.setIndex(p.geom.index);
      g.applyMatrix4(mtx);
      var pal = LEAF[p.mat.name];
      var n = g.attributes.position.count;
      var a = new Float32Array(n * 3);
      if (pal) c.setHex(pal[Math.floor(pick * pal.length)]);
      else c.copy(p.mat.color);
      c.multiplyScalar(shade);
      for (var v = 0; v < n; v++) c.toArray(a, v * 3);
      g.setAttribute('color', new THREE.BufferAttribute(a, 3));
      list.push(g);
    });
  }
  LAND.TRACKS.forEach(function (tr) {
    var l = tr.line;
    var tp = [];
    var tc = [];
    var pp = [];
    l.forEach(function (p, i) {
      var a = l[Math.max(0, i - 1)];
      var e = l[Math.min(l.length - 1, i + 1)];
      var tl = Math.hypot(e[0] - a[0], e[1] - a[1]);
      var nx = -(e[1] - a[1]) / tl;
      var nz = (e[0] - a[0]) / tl;
      var taper = Math.min(1, (l.length - 1 - i) / 12);
      [-1, 0, 1].forEach(function (s) {
        var px = p[0] + nx * s * tr.w / 2 * taper;
        var pz = p[1] + nz * s * tr.w / 2 * taper;
        pp.push(px, LAND.ground(px, pz) + 0.12, pz);
        c.setHex(s ? 0xb6a47c : 0xcdb98c);
        tc.push(c.r, c.g, c.b);
      });
    });
    var ti = [];
    for (var k = 0; k < l.length - 1; k++) {
      for (var s = 0; s < 2; s++) {
        var o = k * 3 + s;
        ti.push(o, o + 1, o + 3, o + 1, o + 4, o + 3);
      }
    }
    var tg = new THREE.BufferGeometry();
    tg.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3));
    tg.setAttribute('color', new THREE.Float32BufferAttribute(tc, 3));
    tg.setIndex(ti);
    tg.computeVertexNormals();
    root.add(new THREE.Mesh(tg, vcMat));
  });

  ['trees', 'low', 'rocks', 'flowers'].forEach(function (kind) {
    sc[kind].forEach(function (s) {
      var r = kind === 'trees' ? 0.4 : kind === 'rocks' ? 0.8 * Math.max(1, s[4]) : 0.2;
      var gy = Math.min(LAND.ground(s[1], s[2]), LAND.ground(s[1] + r, s[2]), LAND.ground(s[1] - r, s[2]), LAND.ground(s[1], s[2] + r), LAND.ground(s[1], s[2] - r));
      stand(s[0], s[1], gy - (kind === 'trees' ? 0.08 : kind === 'rocks' ? 0.1 * s[4] : 0), s[2], s[3], s[4]);
    });
  });
  sc.water.forEach(function (s) {
    var rock = /stone/.test(s[0]);
    stand(s[0], s[1], s[5] === null ? LAND.ground(s[1], s[2]) : rock ? s[5] - 0.12 : s[5], s[2], s[3], s[4]);
  });
  Object.keys(lists).forEach(function (key) {
    var merged = mergeGeometries(lists[key], false);
    if (merged) root.add(new THREE.Mesh(merged, vcMat));
  });
  Object.keys(batches).forEach(function (key) {
    var ij = key.split(',');
    var wx0 = X0 + ij[0] * LAND_CHUNK;
    var wz0 = Z0 + ij[1] * LAND_CHUNK;
    root.add(batches[key].group(wx0 < 26 && wx0 + LAND_CHUNK > -26 && wz0 < 22 && wz0 + LAND_CHUNK > -38));
  });
  var decal = treeShade(natureOpen.concat(sc.trees.map(function (s) {
    var b = lib.model(s[0]).box;
    return [s[1], s[2], (b.x1 - b.x0) * s[4]];
  })));
  if (decal) root.add(decal);
  Object.keys(shadeSited).forEach(function (k) {
    var d = treeShade(shadeSited[k].trees);
    if (!d) return;
    root.add(d);
    woodSets.push({ g: d, hide: shadeSited[k].hide });
  });
  buildLife(sc);
}
// parking bays: two rows across the front split by a walkway to each entrance; the lot paints more of them at each level
function boxLot() {
  var lv = levels(4);
  var X0 = SH.lotX[0];
  var X1 = SH.lotX[1];
  lv[0].slab(flat(GRAVEL), X0, X1, SH.lot[0], SH.lot[1], 0.006, 0.02);
  for (var fx = X0 + 0.6; fx < X1; fx += 1.15) {
    if (SH.walks.some(function (w) { return Math.abs(fx - w) < 1.6; })) continue;
    lv[0].add('roads/construction-fence', fx, SH.lot[0] + 0.25, Math.PI / 2);
    lv[0].add('roads/construction-fence', fx, SH.lot[1] - 0.25, Math.PI / 2);
  }
  for (var fz = SH.lot[0] + 0.85; fz < SH.lot[1] - 0.4; fz += 1.15) {
    lv[0].add('roads/construction-fence', X0 + 0.2, fz, 0);
    lv[0].add('roads/construction-fence', X1 - 0.2, fz, 0);
  }
  lv[0].add('car/tractor-shovel', -3.5, 6.6, 1.2);
  lv[0].add('car/truck-flat', 3.2, 6.9, -Math.PI / 2);
  lv[0].add('car/box', 3.0, 6.9, 0.1, 0.3);
  lv[0].add('car/box', 3.5, 6.9, -0.2, 0.3);
  lv[0].add('car/box', -14.6, 5.0, 0.4);
  lv[0].add('car/box', -14.15, 5.1, -0.1);
  lv[0].add('roads/construction-light', -5.9, SH.lot[0] + 0.3, 0);
  lv[0].add('roads/construction-light', 5.9, SH.lot[1] - 0.3, 0);
  [[-6.6, 5.2], [-13.2, 8.5], [6.8, 8.6], [-7.4, 7.9]].forEach(function (c) { lv[0].add('roads/construction-cone', c[0], c[1], 0); });
  for (var l = 1; l <= 4; l++) {
    lv[l].slab(flat(ASPHALT), X0, X1, SH.lot[0], SH.lot[1], 0.008, 0.02);
    SH.walks.forEach(function (w) { lv[l].slab(flat(PAVE), w - 1.4, w + 1.4, SH.lot[0], SH.lot[1], 0.012, 0.02); });
  }
  var paint = flat(PAINT);
  for (var hu = 1; hu <= 4; hu++) {
    [-6.5, 6.5].forEach(function (hx) {
      lv[hu].slab(flat(0x3c63a8), hx - 0.42, hx + 0.42, 4.15, 5.45, 0.018, 0.008);
      lv[hu].slab(paint, hx - 0.12, hx + 0.12, 4.55, 4.9, 0.026, 0.008);
    });
  }
  var rowsZ = [[4.0, 5.6, -1], [8.0, 9.6, 1]];
  var lines = {};
  for (var bx = X0 + 0.5; bx < X1; bx++) {
    if (SH.walks.some(function (w) { return Math.abs(bx - w) < 2; })) continue;
    for (var r = 0; r < 2; r++) {
      var rz = rowsZ[r];
      var unlock = Math.abs(bx) < 7.5 ? 1 + r : 3 + r;
      bays.push({ x: bx, z: (rz[0] + rz[1]) / 2, nose: rz[2], lv: unlock, car: null });
      [bx - 0.5, bx + 0.5].forEach(function (px) {
        var key = px + ':' + r;
        if (lines[key]) return;
        lines[key] = 1;
        for (var u = unlock; u <= 4; u++) lv[u].slab(paint, px - 0.03, px + 0.03, rz[0] + 0.1, rz[1] - 0.1, 0.02, 0.008);
      });
    }
  }
  // zebra stripes where each walkway crosses the aisle
  SH.walks.forEach(function (w) {
    for (var zl = 1; zl <= 4; zl++) for (var zs = -1.2; zs < 1.3; zs += 0.5) lv[zl].slab(paint, w + zs - 0.16, w + zs + 0.16, 6.1, 7.5, 0.024, 0.008);
  });
  [[1, -5.7, 3.9], [1, 5.7, 3.9], [3, -13.5, 3.9], [3, 13.5, 3.9], [4, -5.7, 9.8], [4, 5.7, 9.8], [4, -13.5, 9.8], [4, 13.5, 9.8]].forEach(function (p) {
    for (var u = p[0]; u <= 4; u++) lamp(lv[u], 'roads/light-square', p[1], p[2], p[2] < 5 ? Math.PI : 0);
  });
  // potted trees along the walkways' edges, clear of the bays beside them
  SH.walks.forEach(function (w, wi) {
    [[-1.22, 4.3], [1.22, 4.3], [-1.22, 9.3], [1.22, 9.3]].forEach(function (q, i) { lv[4].add('furn/pottedPlant', w + q[0], q[1], i + wi); });
  });
  var pl = finishPlace('lot', lv);
  pl.pick = addPick('lot', 0, (SH.lot[0] + SH.lot[1]) / 2, 34, SH.lot[1] - SH.lot[0]);
}

// the taxi stand on the curb in the middle of the lot
// the bus stop at the curb: a bus lane marked in white, a pole sign, then a glass shelter with a bench, a timetable and a
// second shelter bay. (The place is still called taxi in the saves.)
function boxTaxi() {
  var lv = levels(4);
  var steel = flat(0x50566a);
  var glass = flat(0xbfe6f2);
  for (var l = 1; l <= 4; l++) {
    // the stop's pole and its blue sign
    lv[l].block(steel, 2.2, 2.26, 9.95, 10.01, 0, 2.2);
    lv[l].block(flat(0x2a6fb8), 2.0, 2.46, 9.93, 9.97, 1.7, 2.2);
    lv[l].block(flat(0xffffff), 2.1, 2.36, 9.92, 9.93, 1.9, 2.0);
    lv[l].slab(flat(0xf4f4f0), -2.8, 2.8, 10.55, 10.62, 0.02, 0.008);
    lv[l].slab(flat(0xf4f4f0), -2.8, -2.73, 10.55, 11.95, 0.02, 0.008);
    lv[l].slab(flat(0xf4f4f0), 2.73, 2.8, 10.55, 11.95, 0.02, 0.008);
  }
  for (var u = 2; u <= 4; u++) {
    // a glass shelter with a bench under its roof
    lv[u].block(steel, -1.9, -1.84, 9.7, 9.76, 0, 2.1);
    lv[u].block(steel, -0.1, -0.04, 9.7, 9.76, 0, 2.1);
    lv[u].block(steel, -1.9, -0.04, 9.68, 10.3, 2.1, 2.16);
    lv[u].block(glass, -1.84, -0.1, 9.7, 9.73, 0.4, 2.0);
    lv[u].add('furn/bench', -1.0, 9.95, Math.PI);
    lv[u].add('furn/trashcan', 0.5, 9.95, 0);
  }
  for (var w = 3; w <= 4; w++) {
    lv[w].block(flat(0xffffff), -1.6, -0.4, 9.74, 9.76, 1.0, 1.5);
    lv[w].block(steel, -0.1, 1.5, 9.68, 9.74, 0, 0.05);
    lv[w].add('furn/bench', 0.9, 9.95, Math.PI);
    lamp(lv[w], 'roads/light-curved', -2.4, 9.85, Math.PI);
  }
  lv[4].add('sub/planter', 3.0, 9.95, 0);
  lv[4].add('nature/flower_purpleA', 2.8, 9.95, 0, 0.18);
  lv[4].add('nature/flower_yellowA', 3.2, 9.95, 0, 0.18);
  var pl = finishPlace('taxi', lv);
  pl.pick = addPick('taxi', 0, 10.4, 3.4, 1.6);
}

// the stockroom behind the sales floor: racking, pallets and boxes, a baler and a stack of boxes for each level that loads
// the dollies heavier. A new stocker shows by itself, with a puff, where it waits
function boxRackRow(b, x0, x1, z) {
  var n = Math.floor((x1 - x0) / 0.8);
  if (n < 1) return;
  var goods = [];
  for (var i = 0; i < n; i++) goods.push([[BOX[i % 6], CARTON[(i + 1) % 5]], [BAG[(i + 2) % 6], BOX[(i + 3) % 6]]]);
  b.take(fixture(['shelf', (x0 + x1) / 2, z, 's', goods, null, n], 0).b);
}

// the dollies and the ground shadows of the staff, shared by every store type
function buildCrewKit() {
  dollies = [0, 1, 2, 3, 4, 5].map(dollyGroup);
  shadows = new THREE.InstancedMesh(blobGeo, blobMat, 8);
  shadows.count = 0;
  shadows.frustumCulled = false;
  root.add(shadows);
  blobs = new THREE.InstancedMesh(blobGeo, blobMat, 256);
  blobs.count = 0;
  blobs.frustumCulled = false;
  root.add(blobs);
}

function boxDock() {
  var sb = new Batch();
  var doors = PLAN.doors;
  var docks = PLAN.docks;
  var x = westX() + 0.6;
  doors.concat([99]).forEach(function (d) {
    boxRackRow(sb, x, Math.min(SH.edge - 0.6, d - 2), -24.9);
    x = d + 2;
  });
  x = westX() + 0.6;
  docks.concat([99]).forEach(function (d) {
    boxRackRow(sb, x, Math.min(SH.edge - 0.6, d - 1.4), -27.8);
    x = d + 1.4;
  });
  docks.forEach(function (d, i) {
    [[d - 0.85, -26.5], [d + 0.85, -26.5 + (i % 2 ? 0.2 : 0)]].forEach(function (q) { sb.take(fixture(['stock', q[0], q[1], 's', 'boxes'], 0).b); });
    for (var k = 0; k < 5 + i; k++) sb.add(k % 3 ? 'furn/cardboardBoxClosed' : 'furn/cardboardBoxOpen', d + 0.3 + (k % 3) * 0.26, -26.2 + (k >> 1) * 0.1, k * 0.7, (k >> 2) * 0.25);
  });
  root.add(sb.group());
  decor(SH.decor.stock);
  var baler = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.9, 0.7), flat(0x6b7387));
  baler.position.set(13.2, 0.45, -26.3);
  baler.castShadow = true;
  root.add(baler);
  [-1, 1].forEach(function (sd) { root.add(mesh('furn/trashcan', 14.2, -26.3 + sd * 0.5, 0)); });
  // the trucks backed up to the first two docks
  [0, 1].forEach(function (i) {
    var t = mesh('car/delivery', docks[i], SH.sb - 1.95, Math.PI);
    t.scale.setScalar(1.7);
    root.add(t);
  });
  var lv = levels(10);
  [[3, -14.0], [6, -13.3], [9, -12.6]].forEach(function (p) {
    for (var i = 0; i < 6; i++) lv[p[0]].add(PARCEL, p[1] + (i % 2 - 0.5) * 0.3, -26.2 + (i % 3 - 1) * 0.1, (i % 3 - 1) * 0.15, (i >> 1) * 0.1);
    dockGear(lv, p[0], p[1] + 1.2, -25.4);
  });
  var pl = finishPlace('dock', lv);
  pl.add = true;
  pl.pick = addPick('dock', (westX() + SH.edge) / 2, -25.5, SH.edge - westX() - 2, 5);
}

var puffMat = new THREE.MeshBasicMaterial({ color: 0xf2efe8, transparent: true, opacity: 0.8, depthWrite: false });

function dust(x0, x1, z0, z1, now, n) {
  for (var i = 0; i < n; i++) {
    var m = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 5), puffMat.clone());
    var side = i % 4;
    var u = Math.random();
    var x = side < 2 ? x0 + (x1 - x0) * u : (side === 2 ? x0 : x1);
    var z = side < 2 ? (side === 0 ? z0 : z1) : z0 + (z1 - z0) * u;
    m.position.set(x, 0.06, z);
    root.add(m);
    puffs.push({ m: m, t0: now + Math.random() * 120, vx: (x - (x0 + x1) / 2) * 0.3, vz: (z - (z0 + z1) / 2) * 0.3 });
  }
}

function dustAt(g, now, n) {
  var b = new THREE.Box3().setFromObject(g);
  if (b.isEmpty()) return;
  dust(b.min.x, b.max.x, b.min.z, b.max.z, now, n || 8);
}

function puffsStep(now) {
  for (var i = puffs.length - 1; i >= 0; i--) {
    var p = puffs[i];
    var u = (now - p.t0) / 900;
    if (u < 0) continue;
    if (u >= 1) {
      root.remove(p.m);
      p.m.geometry.dispose();
      p.m.material.dispose();
      puffs.splice(i, 1);
      continue;
    }
    p.m.position.x += p.vx * 0.016;
    p.m.position.z += p.vz * 0.016;
    p.m.position.y = 0.06 + u * 0.3;
    p.m.scale.setScalar(0.6 + u * 1.8);
    p.m.material.opacity = 0.8 * (1 - u);
  }
}

// The sales floor as a grid of 0.25 cells, blocked where a wall, a counter or a fixture stands, grown by about half a
// person. Shoppers, staff and stockers find their way on it with A*, pulled straight where the floor is open
var NC = 0.25;
var NX = 148;
var NZ = 100;
var NX0 = -15;
var NZ0 = -22.5;
var NR = 0.2;
var nav = { b: new Uint8Array(NX * NZ), dirty: true, cache: {}, g: new Float32Array(NX * NZ), from: new Int32Array(NX * NZ), seen: new Int32Array(NX * NZ), closed: new Int32Array(NX * NZ), stamp: 0 };

// the grid covers the walkable floor of the shell on screen: its corner and how many cells across and down
function navSize(g) {
  NX0 = g[0];
  NZ0 = g[1];
  if (NX === g[2] && NZ === g[3]) return;
  NX = g[2];
  NZ = g[3];
  nav.b = new Uint8Array(NX * NZ);
  nav.g = new Float32Array(NX * NZ);
  nav.from = new Int32Array(NX * NZ);
  nav.seen = new Int32Array(NX * NZ);
  nav.closed = new Int32Array(NX * NZ);
  nav.stamp = 0;
}

function markRect(x0, x1, z0, z1, g) {
  if (g === undefined) g = NR;
  var i0 = Math.max(0, Math.floor((x0 - g - NX0) / NC));
  var i1 = Math.min(NX - 1, Math.floor((x1 + g - NX0) / NC));
  var j0 = Math.max(0, Math.floor((z0 - g - NZ0) / NC));
  var j1 = Math.min(NZ - 1, Math.floor((z1 + g - NZ0) / NC));
  for (var i = i0; i <= i1; i++) {
    var cx = NX0 + (i + 0.5) * NC;
    if (cx < x0 - g || cx > x1 + g) continue;
    for (var j = j0; j <= j1; j++) {
      var cz = NZ0 + (j + 0.5) * NC;
      if (cz >= z0 - g && cz <= z1 + g) nav.b[j * NX + i] = 1;
    }
  }
}

// a fixture is grown by half a person; something small, a plant or a lamp, only by enough to keep people off it
function markObb(o) {
  var r = Math.max(o.hw, o.hd) <= 0.2 ? 0.06 : NR;
  var c = Math.cos(o.a);
  var s = Math.sin(o.a);
  var ex = Math.abs(c) * o.hw + Math.abs(s) * o.hd + r;
  var ez = Math.abs(s) * o.hw + Math.abs(c) * o.hd + r;
  var i0 = Math.max(0, Math.floor((o.x - ex - NX0) / NC));
  var i1 = Math.min(NX - 1, Math.floor((o.x + ex - NX0) / NC));
  var j0 = Math.max(0, Math.floor((o.z - ez - NZ0) / NC));
  var j1 = Math.min(NZ - 1, Math.floor((o.z + ez - NZ0) / NC));
  for (var i = i0; i <= i1; i++) {
    for (var j = j0; j <= j1; j++) {
      var dx = NX0 + (i + 0.5) * NC - o.x;
      var dz = NZ0 + (j + 0.5) * NC - o.z;
      if (Math.abs(dx * c - dz * s) < o.hw + r && Math.abs(dx * s + dz * c) < o.hd + r) nav.b[j * NX + i] = 1;
    }
  }
}

function navBuild() {
  nav.b.fill(0);
  nav.cache = {};
  nav.dirty = false;
  var nv = SH.nav;
  nv.walls.forEach(function (r) { markRect(r[0], r[1], r[2], r[3]); });
  var x = nv.back[0];
  PLAN.doors.concat([nv.back[2]]).forEach(function (d) {
    markRect(x, d === nv.back[2] ? nv.back[1] : d - 0.5, SH.back - 0.3, SH.back + 0.3);
    x = d + 0.5;
  });
  x = nv.front[0];
  PLAN.entrances.concat([{ x: nv.front[1], w: 0 }]).forEach(function (en) {
    markRect(x, en.w ? en.x - en.w / 2 + 0.36 : nv.front[2], SH.front - 0.3, SH.front + 0.3);
    x = en.x + en.w / 2 - 0.36;
  });
  order.forEach(function (id) {
    var s = shops[id];
    if (!s.open) {
      [s.a.vacant].concat(s.a.more || []).forEach(function (r) { markRect(r[0], r[1], r[2], r[3], 0); });
      return;
    }
    standing(s).forEach(function (pc) { pc.foot.forEach(markObb); });
  });
  places.hall.solids.forEach(function (q) { if (placeHas('hall', q.lv - 1)) markRect(q.r[0], q.r[1], q.r[2], q.r[3]); });
  fixed.forEach(markObb);
  wingIds().forEach(function (id) {
    var gone = goneOf(id, places[id]);
    places[id].foot.forEach(function (fs, lv) { if (placeHas(id, lv - 1) && !gone[lv]) fs.forEach(markObb); });
  });
  nv.gaps.forEach(function (r) { carve(r[0], r[1], r[2], r[3]); });
}

// opens the cells whose middle lies in a rectangle, for a doorway
function carve(x0, x1, z0, z1) {
  for (var i = 0; i < NX; i++) {
    var cx = NX0 + (i + 0.5) * NC;
    if (cx < x0 || cx > x1) continue;
    for (var j = 0; j < NZ; j++) {
      var cz = NZ0 + (j + 0.5) * NC;
      if (cz >= z0 && cz <= z1) nav.b[j * NX + i] = 0;
    }
  }
}

function blockedAt(x, z) {
  var i = Math.floor((x - NX0) / NC);
  var j = Math.floor((z - NZ0) / NC);
  return i < 0 || j < 0 || i >= NX || j >= NZ || nav.b[j * NX + i] === 1;
}

function free(x, z) {
  if (nav.dirty) navBuild();
  return !blockedAt(x, z);
}

// the free cell nearest to a point, or -1
function nearFree(x, z) {
  var i = Math.max(0, Math.min(NX - 1, Math.floor((x - NX0) / NC)));
  var j = Math.max(0, Math.min(NZ - 1, Math.floor((z - NZ0) / NC)));
  for (var r = 0; r < 10; r++) {
    var best = -1;
    var bd = 1e9;
    for (var di = -r; di <= r; di++) {
      for (var dj = -r; dj <= r; dj++) {
        if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
        var a = i + di;
        var b = j + dj;
        if (a < 0 || b < 0 || a >= NX || b >= NZ || nav.b[b * NX + a]) continue;
        var d = Math.hypot(NX0 + (a + 0.5) * NC - x, NZ0 + (b + 0.5) * NC - z);
        if (d < bd) {
          bd = d;
          best = b * NX + a;
        }
      }
    }
    if (best >= 0) return best;
  }
  return -1;
}

// whether someone can stand at a point: a free cell lies within a step of it
function canStand(x, z) {
  if (nav.dirty) navBuild();
  var c = nearFree(x, z);
  return c >= 0 && Math.hypot(NX0 + (c % NX + 0.5) * NC - x, NZ0 + (((c / NX) | 0) + 0.5) * NC - z) < 0.3;
}

function clearLine(ax, az, bx, bz) {
  var n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.01);
  for (var i = 1; i < n; i++) if (blockedAt(ax + (bx - ax) * i / n, az + (bz - az) * i / n)) return false;
  return true;
}

var STEPS8 = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.4142], [1, -1, 1.4142], [-1, 1, 1.4142], [-1, -1, 1.4142]];

// A* over the cells with eight neighbours, no cutting corners and an octile guess; null when there is no way
var heapC = [];
var heapF = [];

function heapPush(c, f) {
  var i = heapC.length;
  heapC.push(c);
  heapF.push(f);
  while (i > 0) {
    var p = (i - 1) >> 1;
    if (heapF[p] <= f) break;
    heapC[i] = heapC[p];
    heapF[i] = heapF[p];
    i = p;
  }
  heapC[i] = c;
  heapF[i] = f;
}

function heapPop() {
  var top = heapC[0];
  var c = heapC.pop();
  var f = heapF.pop();
  var n = heapC.length;
  if (n) {
    var i = 0;
    for (;;) {
      var l = i * 2 + 1;
      if (l >= n) break;
      if (l + 1 < n && heapF[l + 1] < heapF[l]) l++;
      if (heapF[l] >= f) break;
      heapC[i] = heapC[l];
      heapF[i] = heapF[l];
      i = l;
    }
    heapC[i] = c;
    heapF[i] = f;
  }
  return top;
}

function cellPath(s, g) {
  var gi = g % NX;
  var gj = (g / NX) | 0;
  var st = ++nav.stamp;
  heapC.length = 0;
  heapF.length = 0;
  nav.g[s] = 0;
  nav.from[s] = -1;
  nav.seen[s] = st;
  heapPush(s, 0);
  while (heapC.length) {
    var cur = heapPop();
    if (cur === g) {
      var out = [];
      for (var c = g; c >= 0; c = nav.from[c]) out.push(c);
      return out.reverse();
    }
    if (nav.closed[cur] === st) continue;
    nav.closed[cur] = st;
    var ci = cur % NX;
    var cj = (cur / NX) | 0;
    for (var k = 0; k < 8; k++) {
      var d = STEPS8[k];
      var ni = ci + d[0];
      var nj = cj + d[1];
      if (ni < 0 || nj < 0 || ni >= NX || nj >= NZ || nav.b[nj * NX + ni]) continue;
      if (d[0] && d[1] && (nav.b[cj * NX + ni] || nav.b[nj * NX + ci])) continue;
      var n = nj * NX + ni;
      var ng = nav.g[cur] + d[2];
      if (nav.seen[n] === st && ng >= nav.g[n]) continue;
      nav.seen[n] = st;
      nav.g[n] = ng;
      nav.from[n] = cur;
      var dx = Math.abs(ni - gi);
      var dz = Math.abs(nj - gj);
      heapPush(n, ng + dx + dz - 0.5858 * Math.min(dx, dz));
    }
  }
  return null;
}

// the way from one point to another across the floor: points to walk to, the last one the goal; null if blocked
function route(ax, az, bx, bz) {
  if (nav.dirty) navBuild();
  var s = nearFree(ax, az);
  var g = nearFree(bx, bz);
  if (s < 0 || g < 0) return null;
  var key = s * NX * NZ + g;
  var hit = nav.cache[key];
  if (hit === undefined) {
    var cells = cellPath(s, g);
    if (!cells) hit = null;
    else {
      var pts = cells.map(function (c) { return [NX0 + (c % NX + 0.5) * NC, NZ0 + (((c / NX) | 0) + 0.5) * NC]; });
      var out = [pts[0]];
      var at = 0;
      while (at < pts.length - 1) {
        var far = at + 1;
        for (var k = pts.length - 1; k > at + 1; k--) {
          if (clearLine(pts[at][0], pts[at][1], pts[k][0], pts[k][1])) {
            far = k;
            break;
          }
        }
        out.push(pts[far]);
        at = far;
      }
      hit = out;
    }
    nav.cache[key] = hit;
  }
  if (!hit) return null;
  var r = hit.map(function (p) { return { x: p[0], z: p[1] }; });
  if (Math.hypot(r[0].x - ax, r[0].z - az) > 0.05) r.unshift({ x: ax, z: az });
  r.shift();
  if (!r.length || Math.hypot(r[r.length - 1].x - bx, r[r.length - 1].z - bz) > 0.05) r.push({ x: bx, z: bz });
  return r;
}

// pieces and rows that appear grow up out of the floor
var rising = [];
function rise(g, now, len, s, pc) {
  g.visible = true;
  g.scale.y = 0.01;
  shadowDirty = true;
  if (pc) pc.rising = true;
  rising.push({ g: g, t0: now, len: len || 500, s: s, pc: pc });
}

function riseStep(now) {
  for (var i = rising.length - 1; i >= 0; i--) {
    var r = rising[i];
    var u = Math.min(1, (now - r.t0) / r.len);
    var e = 1 - Math.pow(1 - u, 3);
    r.g.scale.y = Math.max(0.01, e * (1 + 0.15 * Math.sin(u * Math.PI)));
    if (u >= 1) {
      r.g.scale.y = 1;
      rising.splice(i, 1);
      shadowDirty = true;
      if (r.pc) {
        r.pc.rising = false;
        if (!r.s.pcs.some(function (pc) { return pc && pc.rising; })) settle(r.s);
      }
    }
  }
}

// the levels of a place that a level it has bought has renewed
function goneOf(id, pl) {
  var gone = {};
  pl.items.forEach(function (it) {
    if (it.rep && !it.only && placeHas(id, it.lv - 1)) it.rep.forEach(function (v) { gone[v] = 1; });
  });
  return gone;
}

function syncPlace(id, animate, now) {
  var pl = places[id];
  var l = S.pl[id];
  var key = S.pi[id].join();
  if (l === pl.shown && key === pl.key) return;
  var gone = goneOf(id, pl);
  pl.items.forEach(function (it) {
    var want = (it.only ? l === it.lv : (pl.add ? placeHas(id, it.lv - 1) : it.lv === l)) && !gone[it.lv];
    it.want = want;
    if (want && !it.g.visible && animate && pl.shown >= 0) {
      rise(it.g, now, 450);
      dustAt(it.g, now, pl.add ? 8 : 20);
    } else it.g.visible = want;
  });
  pl.shown = l;
  pl.key = key;
  if (id === 'hall') pl.fohSet = null;
  if (id === 'hall' || pl.foot) nav.dirty = true;
  shadowDirty = true;
}

// brings the area to the pieces the sim says it has, in whatever order its items were bought, rising when one is new
function syncArea(s, animate, now) {
  var own = has(s.id);
  var have = own ? pieces(s.id).sort(function (p, q) { return p - q; }) : [];
  var n = have.length;
  var key = have.join();
  if (key === s.key) return;
  var grew = false;
  var late = [];
  // an upgrade that renews fixtures takes the older pieces it replaces out of the picture
  var gone = {};
  have.forEach(function (k) {
    var ri = s.a.ups[k].ri;
    if (ri) ri.forEach(function (j) { gone[j] = 1; });
  });
  for (var i = 0; i < s.a.ups.length; i++) {
    var inn = have.indexOf(i) >= 0 && !gone[i];
    var pc = inn ? pieceOf(s, i) : s.pcs[i];
    if (!pc) continue;
    if (inn && !pc.on && animate && s.shown >= 0) {
      pc.on = true;
      if (pc.helper && !pc.helper.placed) late.push(pc.helper);
      pc.x.visible = true;
      pc.gb = pc.b.group();
      pc.g = new THREE.Group();
      pc.g.add(pc.gb, pc.x);
      s.group.add(pc.g);
      s.stocked = -1;
      rise(pc.g, now, 450, s, pc);
      dustAt(pc.g, now);
      grew = true;
    } else if (inn) {
      pc.on = true;
      if (pc.helper && !pc.helper.placed) late.push(pc.helper);
      pc.x.visible = true;
      if (!pc.g && !pc.x.parent) s.group.add(pc.x);
    } else {
      pc.on = false;
      pc.x.visible = false;
      if (pc.g) {
        // replaced while still rising: take the half grown copy out too
        for (var ri = rising.length - 1; ri >= 0; ri--) if (rising[ri].pc === pc) rising.splice(ri, 1);
        pc.rising = false;
        pc.g.remove(pc.x);
        s.group.remove(pc.g);
        pc.gb.traverse(function (o) { if (o.geometry) o.geometry.dispose(); });
        pc.g = null;
        pc.gb = null;
        shadowDirty = true;
      }
    }
  }
  var first = animate && s.shown === 0 && n > 0;
  if (first) {
    var r = s.a.vacant;
    dust(r[0], r[1], r[2], r[3], now, 30);
  }
  s.open = own;
  s.vacant.visible = !own;
  // a lot the store's type has no department for stays bare and cannot be tapped
  lotName(s, !own && built(s.id));
  s.pick.visible = built(s.id);
  s.floorG.visible = own;
  if (!grew && !s.pcs.some(function (pc) { return pc && pc.rising; })) settle(s);
  var on = standing(s);
  var glow = on.some(function (pc) { return pc.glow; });
  var gold = on.some(function (pc) { return pc.sign === 'gold'; });
  if (s.signMat && (s.glow !== glow || s.gold !== gold)) {
    if (s.gold !== gold) {
      s.signMat.map.dispose();
      s.signMat.map = signTex(s.id, gold);
    }
    s.signMat.emissive.set(glow ? 0x333333 : 0x000000);
    s.signMat.emissiveMap = glow ? s.signMat.map : null;
    s.signMat.needsUpdate = true;
    s.glow = glow;
    s.gold = gold;
  }
  s.shown = n;
  s.key = key;
  helpersC = null;
  nav.dirty = true;
  if (first) grandOpening(s, now);
  // placed once every piece of the area is in, or the route grid misses the later ones
  late.forEach(function (h) { startHelper(s, h); });
  shadowDirty = true;
}

// a store look recolours the meshes it covers with copies of their materials multiplied by the look's tint, so it
// costs a few more materials and no new draw calls, and the plain ones come back with Classic
function dyed(m, hex) {
  var k = m.uuid + hex;
  if (!lookM[k]) {
    lookM[k] = m.clone();
    lookM[k].color.multiply(new THREE.Color(hex));
  }
  return lookM[k];
}

function tintGroup(g, hex) {
  g.traverse(function (o) {
    if (!o.isMesh) return;
    if (!o.userData.m0) o.userData.m0 = o.material;
    o.material = hex === null ? o.userData.m0 : dyed(o.userData.m0, hex);
  });
}

function applyLook() {
  if (curLook === here().lk.on) return;
  curLook = here().lk.on;
  var l = LK[curLook];
  // Classic wears the store type's own walls; any other look tints them
  var tint = PLAN.tint || {};
  var wall = l.wall === null && tint.wall !== undefined ? tint.wall : l.wall;
  var trim = l.trim === null && tint.trim !== undefined ? tint.trim : l.trim;
  order.forEach(function (id) { tintGroup(shops[id].floorG, l.floor); });
  lookG.floor.forEach(function (g) { tintGroup(g, l.floor); });
  lookG.wall.forEach(function (g) { tintGroup(g, wall); });
  lookG.trim.forEach(function (g) { tintGroup(g, trim); });
  doorMats.forEach(function (m) {
    paintDoor(m.map.image.getContext('2d'), m.userData.name, false);
    paintDoor(m.emissiveMap.image.getContext('2d'), m.userData.name, true);
    m.map.needsUpdate = true;
    m.emissiveMap.needsUpdate = true;
  });
  pylon.posts.forEach(function (p) { p.material = flat(l.pylon.post); });
  pylon.board.material = pylon.board.material.map(function (m, i) { return i === 4 ? m : flat(l.pylon.edge); });
  paintPylon();
  shadowDirty = true;
}

function sync(animate, now) {
  if (!useType()) return;
  applyLook();
  order.forEach(function (id) { syncArea(shops[id], animate, now); });
  PLACES.forEach(function (p) { if (places[p.id]) syncPlace(p.id, animate, now); });
  ['lot', 'taxi', 'garden'].concat(WING_IDS).forEach(function (id) {
    if (places[id]) places[id].pick.visible = !!kind().pd[id] && has(PL[id].after);
  });
  paintPylon();
}

// the sun's shadows cover the store from the street to the stockroom
function fitShadow() {
  var l = SH.light;
  sun.target.position.set(l.target[0], 0, l.target[1]);
  // low enough in the west for the shadows to show the shape of things
  sun.position.set(l.at[0], l.at[1], l.at[2]);
  var sc = sun.shadow.camera;
  sc.left = l.box[0];
  sc.right = l.box[1];
  sc.top = l.box[2];
  sc.bottom = l.box[3];
  sc.far = 100;
  sc.updateProjectionMatrix();
  shadowDirty = true;
}

function pop(now) {
  for (var id in bump) {
    var u = (now - bump[id]) / 650;
    var s = shops[id];
    if (!s) {
      delete bump[id];
      continue;
    }
    var k = u >= 1 ? 1 : 1 + 0.04 * Math.sin(u * Math.PI) * (1 - u);
    s.group.scale.set(k, k, k);
    s.group.position.set(s.cx * (1 - k), 0, s.cz * (1 - k));
    if (u >= 1) {
      delete bump[id];
      shadowDirty = true;
    }
  }
}

// A department's first purchase is its grand opening: a ribbon across the edge that is easiest to reach, cut a moment
// later, balloons in the department's colour rising away, and a few spare figures cheering at the front. Purely visual:
// the figures are not the sim's shoppers, and nothing here touches the sim or the saves
var openings = [];
var opened = false;
var balloonGeo = new THREE.SphereGeometry(0.17, 8, 6).scale(1, 1.25, 1);
var postGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.95, 6).translate(0, 0.475, 0);
var bandGeo = new THREE.BoxGeometry(1, 0.05, 0.3);
var RIB = 0.85;
var bowGeo = null;
var fxS = new THREE.Vector3();
var fxC = new THREE.Color();
var OPEN_CUT = 1500;
var OPEN_END = 4800;

// the edge of the site with the most open floor in front of it, the one facing the front of the store first
function frontEdge(r) {
  var mx = (r[0] + r[1]) / 2;
  var mz = (r[2] + r[3]) / 2;
  var edges = [
    { x: mx, z: r[3], nx: 0, nz: 1, len: r[1] - r[0] },
    { x: r[0], z: mz, nx: -1, nz: 0, len: r[3] - r[2] },
    { x: r[1], z: mz, nx: 1, nz: 0, len: r[3] - r[2] },
    { x: mx, z: r[2], nx: 0, nz: -1, len: r[1] - r[0] }
  ];
  var best = edges[0];
  var most = -1;
  edges.forEach(function (e) {
    var n = 0;
    [-0.3, 0, 0.3].forEach(function (f) {
      if (free(e.x + e.nx * 0.8 + e.nz * f * e.len, e.z + e.nz * 0.8 + e.nx * f * e.len)) n++;
    });
    if (n > most) {
      most = n;
      best = e;
    }
  });
  return best;
}

function grandOpening(s, now) {
  var e = frontEdge(s.a.vacant);
  var L = e.len - 0.2;
  var along = e.nz ? [1, 0] : [0, 1];
  var col = new THREE.Color(DEPT[s.id]);
  var o = { t0: now, ax: along[0], az: along[1], L: L, ex: e.x + e.nx * 0.06, ez: e.z + e.nz * 0.06, n: 6, crowd: [],
    // a half swings down no further than the floor
    drop: Math.min(1.45, Math.asin(Math.min(1, (RIB - 0.05) / (L / 2)))) };
  if (!bowGeo) {
    bowGeo = mergeGeometries([
      new THREE.BoxGeometry(0.22, 0.05, 0.12).rotateY(0.5).translate(-0.12, 0.02, 0),
      new THREE.BoxGeometry(0.22, 0.05, 0.12).rotateY(-0.5).translate(0.12, 0.02, 0),
      new THREE.BoxGeometry(0.09, 0.07, 0.09)
    ], false);
  }
  o.band = new THREE.MeshLambertMaterial({ color: 0xd93b3b, transparent: true });
  o.gold = new THREE.MeshLambertMaterial({ color: 0xf2c230, transparent: true });
  o.post = new THREE.MeshLambertMaterial({ color: col });
  o.g = new THREE.Group();
  o.g.position.set(o.ex, 0, o.ez);
  o.g.rotation.y = e.nz ? 0 : Math.PI / 2;
  o.g.scale.y = 0.01;
  [-L / 2, L / 2].forEach(function (x) {
    var p = new THREE.Mesh(postGeo, o.post);
    p.position.x = x;
    o.g.add(p);
  });
  o.pivots = [-1, 1].map(function (side) {
    var pv = new THREE.Group();
    pv.position.set(side * L / 2, RIB, 0);
    var m = new THREE.Mesh(bandGeo, o.band);
    m.scale.x = L / 2;
    m.position.x = -side * L / 4;
    pv.add(m);
    o.g.add(pv);
    return pv;
  });
  o.bow = new THREE.Mesh(bowGeo, o.gold);
  o.bow.scale.setScalar(1.8);
  o.bow.position.set(0, RIB + 0.03, 0);
  o.g.add(o.bow);
  root.add(o.g);

  o.bmat = new THREE.MeshLambertMaterial({ transparent: true });
  o.balloons = new THREE.InstancedMesh(balloonGeo, o.bmat, o.n);
  for (var i = 0; i < o.n; i++) o.balloons.setColorAt(i, fxC.copy(col).lerp(new THREE.Color(i % 3 === 1 ? 0xffffff : 0x202020), i % 3 === 0 ? 0 : i % 3 === 1 ? 0.45 : 0.2));
  o.balloons.frustumCulled = false;
  o.balloons.visible = false;
  root.add(o.balloons);
  o.strings = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xf4f2ea, transparent: true }));
  o.strings.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(o.n * 6), 3));
  o.strings.frustumCulled = false;
  o.strings.visible = false;
  root.add(o.strings);

  // spare figures, a few steps in front of the ribbon where the floor is clear
  var spots = [];
  for (var row = 0; row < 3; row++) {
    for (var c = -2; c <= 2; c++) {
      var lat = Math.max(-L / 2, Math.min(L / 2, c * 0.75 + (row % 2) * 0.35));
      var fwd = 0.9 + row * 0.7;
      var x = o.ex + e.nx * fwd + along[0] * lat;
      var z = o.ez + e.nz * fwd + along[1] * lat;
      if (free(x, z)) spots.push([x, z, Math.random()]);
    }
  }
  spots.sort(function (a, b) { return a[2] - b[2]; });
  for (var k = 0; k < spots.length && o.crowd.length < 5; k++) {
    var q = spots[k];
    if (o.crowd.some(function (w) { return Math.hypot(w.x - q[0], w.z - q[1]) < 0.65; })) continue;
    if (spare() <= 8) break;
    var p = idlePerson();
    if (!p) break;
    p.hold = true;
    p.bag.visible = false;
    p.basket.visible = false;
    p.plant.visible = false;
    p.f.obj.position.set(q[0], 0, q[1]);
    p.f.obj.rotation.y = Math.atan2(o.ex - q[0], o.ez - q[1]);
    p.f.obj.scale.setScalar(0.01);
    p.f.obj.visible = false;
    act(p.f, 'idle', 0);
    o.crowd.push({ p: p, x: q[0], z: q[1], ph: Math.random() * 6 });
  }
  openings.push(o);
  opened = true;
}

// the opening's materials are built once at load, so the first purchase does not stop to compile their shaders
function warmFx() {
  var mats = [new THREE.MeshLambertMaterial({ transparent: true }), new THREE.MeshBasicMaterial({ transparent: true }), new THREE.LineBasicMaterial({ transparent: true })];
  var inst = new THREE.InstancedMesh(balloonGeo, mats[0], 1);
  inst.setColorAt(0, fxC.set(0xffffff));
  var parts = [new THREE.Mesh(postGeo, mats[0]), inst, new THREE.Mesh(postGeo, mats[1]), new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(6, 3)), mats[2])];
  parts.forEach(function (o) {
    o.frustumCulled = false;
    root.add(o);
  });
  cf.m.visible = true;
  renderer.compile(scene, cam);
  cf.m.visible = false;
  parts.forEach(function (o) { root.remove(o); });
  inst.dispose();
  mats.forEach(function (m) { m.dispose(); });
}

function endOpening(o) {
  root.remove(o.g, o.balloons, o.strings);
  o.balloons.dispose();
  o.strings.geometry.dispose();
  o.strings.material.dispose();
  [o.band, o.gold, o.post, o.bmat].forEach(function (m) { m.dispose(); });
  o.crowd.forEach(function (w) {
    w.p.hold = false;
    w.p.f.obj.visible = false;
    w.p.f.obj.scale.setScalar(1);
    w.p.f.obj.position.y = 0;
  });
}

function openingsClear() {
  openings.forEach(endOpening);
  openings.length = 0;
}

function openingsStep(now) {
  for (var i = openings.length - 1; i >= 0; i--) {
    var o = openings[i];
    var t = now - o.t0;
    if (t >= OPEN_END) {
      endOpening(o);
      openings.splice(i, 1);
      continue;
    }
    var cut = Math.max(0, Math.min(1, (t - OPEN_CUT) / 450));
    var fade = Math.max(0, Math.min(1, (t - OPEN_CUT - 450) / 700));
    o.g.scale.y = t > 3400 ? Math.max(0.01, 1 - (t - 3400) / 400) : Math.max(0.01, Math.min(1, t / 250));
    if (fade < 1) {
      o.pivots[0].rotation.z = -o.drop * cut * cut;
      o.pivots[1].rotation.z = o.drop * cut * cut;
      o.bow.position.y = RIB + 0.03 - (RIB - 0.02) * cut * cut;
      o.bow.rotation.z = t < OPEN_CUT ? Math.sin(t * 0.012) * 0.12 : cut * 3;
      o.band.opacity = o.gold.opacity = 1 - fade;
    } else {
      o.pivots[0].visible = o.pivots[1].visible = o.bow.visible = false;
    }
    // balloons let go at the cut
    var u = (t - OPEN_CUT) / 3000;
    o.balloons.visible = o.strings.visible = u > 0 && u < 1;
    if (o.balloons.visible) {
      var sp = o.strings.geometry.attributes.position.array;
      o.bmat.opacity = o.strings.material.opacity = u > 0.6 ? 1 - (u - 0.6) / 0.4 : 1;
      for (var b = 0; b < o.n; b++) {
        var lat = -o.L / 2 + o.L * (b + 0.5) / o.n + Math.sin(u * 4 + b * 2) * 0.35;
        var y = 0.75 + u * (3.2 + (b % 3) * 0.7);
        var x = o.ex + o.ax * lat;
        var z = o.ez + o.az * lat;
        fxS.setScalar(1);
        o.balloons.setMatrixAt(b, lifeM.compose(lifeP.set(x, y, z), lifeQ.identity(), fxS));
        sp[b * 6] = x;
        sp[b * 6 + 1] = y - 0.2;
        sp[b * 6 + 2] = z;
        sp[b * 6 + 3] = x + Math.sin(u * 3 + b) * 0.1;
        sp[b * 6 + 4] = y - 0.95;
        sp[b * 6 + 5] = z;
      }
      o.balloons.instanceMatrix.needsUpdate = true;
      o.strings.geometry.attributes.position.needsUpdate = true;
    }
    o.crowd.forEach(function (w, k) {
      var s0 = 300 + k * 90;
      var f = w.p.f.obj;
      var u2 = Math.max(0, Math.min(1, (t - s0) / 250));
      var out = Math.max(0, Math.min(1, (t - 3700) / 300));
      f.visible = u2 > 0 && out < 1;
      f.scale.setScalar(Math.max(0.01, u2 * (1 - out)));
      f.position.y = t > OPEN_CUT && t < 3500 ? Math.abs(Math.sin((t - OPEN_CUT) * 0.011 + w.ph)) * 0.14 : 0;
    });
  }
}

// Traffic. Cars run both ways along the street; a shopper's car turns into the lot from the east, parks in a free bay
// and leaves by the west exit once its driver is back. Taxis stop at the stand, the delivery van backs into the loading
// bay, and everything waits for people on the crossing and for the car in front
var blobGeo = new THREE.CircleGeometry(0.2, 16);
var blobMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.18, depthWrite: false });
var carShadow = new THREE.PlaneGeometry(0.8, 1.3);

function vehicle(ref) {
  var g = typeof ref === 'string' ? mesh(ref, 0, 0, 0) : ref;
  g.traverse(function (o) { if (o.isMesh) o.castShadow = false; });
  // its half length and width, for keeping vehicles of every size apart
  var bb = new THREE.Box3().setFromObject(g);
  g.userData.hl = (bb.max.z - bb.min.z) / 2;
  g.userData.hw = (bb.max.x - bb.min.x) / 2;
  var sh = new THREE.Mesh(carShadow, blobMat);
  sh.rotation.x = -Math.PI / 2;
  sh.position.y = 0.03;
  g.add(sh);
  root.add(g);
  return g;
}

var carUid = 0;

function addCar(ref, path, kind, extra) {
  var o = vehicle(ref);
  o.position.set(path[0].x, 0, path[0].z);
  var c = { uid: ++carUid, o: o, path: path, i: 1, kind: kind, speed: 0, wait: 0, out: 0, jam: 0, free: 0, idle: 0, by: null, mx: path[0].x, mz: path[0].z, fade: -1 };
  for (var k in extra) c[k] = extra[k];
  var q = path[1];
  o.rotation.y = Math.atan2(q.x - path[0].x, q.z - path[0].z);
  cars.push(c);
  return c;
}

function road(dir) {
  return dir > 0 ? [{ x: -STREET, z: LANE_E }, { x: STREET, z: LANE_E }] : [{ x: STREET, z: LANE_W }, { x: -STREET, z: LANE_W }];
}

var trafficT = 0;
var carT = 4;
var taxiT = 8;
var docked = 0;
var truckDrive = 0;

// the entrance nearest an x, which is also the walkway that leads to it
function entranceAt(x) {
  var at = 0;
  PLAN.entrances.forEach(function (en, i) {
    if (Math.abs(en.x - x) <= Math.abs(PLAN.entrances[at].x - x)) at = i;
  });
  return at;
}

// the aisle a bay opens on: a lot with more than one has it on the bay
function aisleOf(b) {
  return b.aisle === undefined ? SH.aisle : b.aisle;
}

function freeBay() {
  var l = S.pl.lot;
  var free = bays.filter(function (b) { return b.lv <= l && !b.car; });
  if (!free.length) return null;
  free.sort(function (a, b) { return Math.abs(a.x) - Math.abs(b.x) + (Math.random() - 0.5) * 3; });
  return free[0];
}

function trafficStep(dt) {
  svcStep(dt);
  trafficT -= dt;
  winDelay = Math.max(0, winDelay - dt);
  carT -= dt;
  taxiT -= dt;
  bays.forEach(function (b) {
    if (b.gap > 0 && (b.gap -= dt) <= 0 && b.car === b.left) b.car = null;
  });
  var through = cars.filter(function (c) { return c.kind === 'pass'; }).length;
  if (trafficT <= 0 && through < 5) {
    var d = Math.random() < 0.5 ? 1 : -1;
    addCar(CARS[Math.floor(Math.random() * CARS.length)], road(d), 'pass', { lane: d });
    trafficT = 2 + Math.random() * 3;
  }
  // no more than a few cars at a time between the street and the bays, so the aisle never backs up into the road
  var coming = cars.filter(function (c) { return c.inn; }).length;
  if (carRush) carT -= dt;
  if (carT <= 0 && carQ.length && coming < (carRush ? 12 : 8)) {
    var bay = freeBay();
    if (bay) {
      var p = [{ x: STREET, z: LANE_W }, { x: SH.drive + 0.6, z: LANE_W, lane: -1 }, { x: SH.drive, z: SH.curb }, { x: SH.drive, z: aisleOf(bay) + 0.4 }, { x: SH.drive - 0.6, z: aisleOf(bay) },
        { x: bay.x + 0.6, z: aisleOf(bay) }, { x: bay.x, z: aisleOf(bay) + bay.nose * 0.6 }, { x: bay.x, z: bay.z, park: true }];
      bay.car = addCar(shopCar(), p, 'shop', { bay: bay, lane: -1, cust: carQ.shift(), inn: true });
    }
    carT = 1.2 + Math.random();
  }
  // with no bay free the driver parks down the street and walks over
  if (carQ.length && carQ[0].age > 15) onFoot(carQ.shift());
  // a city bus pulls up at the stop once a few riders are waiting, or one has waited a while
  if (taxiT <= 0 && taxiQ.length && (taxiQ.length >= 3 || taxiQ[0].age > 8) && !cars.some(function (c) { return c.kind === 'taxi'; })) {
    addCar(busUp(0x2a6fb8), [{ x: STREET, z: LANE_W }, { x: SH.stand, z: LANE_W, stop: 4, drop: taxiQ.splice(0, 6), lane: -1 }, { x: -STREET, z: LANE_W, lane: -1 }],
      'taxi', { lane: -1, transit: true });
    taxiT = 6;
  }
  if (taxiQ.length && taxiQ[0].age > 25) onFoot(taxiQ.shift());
  // the truck is the sim's: it sets out so as to dock as the sim's arrives, and stays while the sim unloads
  if (truck && !cars.some(function (c) { return c.kind === 'truck'; }) && truck.eta <= (truckDrive || 55)) {
    // down the service road to the yard, then backing into a dock
    // the warehouse backs trucks into its third and fourth docks; a store with fewer docks takes them in turn
    var dx = PLAN.docks.length > 3 ? PLAN.docks[2 + (docked++ & 1)] : PLAN.docks[docked++ % PLAN.docks.length];
    var dz = SH.sb - 1.95;
    var tx = SH.truckX === undefined ? SH.road : SH.truckX;
    var vr = SH.vanRoad;
    var bz = vr && vr.branch;
    // the diner's van has a road of its own, so it never meets the window cars at the street mouth
    var way = vr ? [{ x: STREET, z: LANE_W }, { x: vr.x + 0.6, z: LANE_W, lane: -1 }, { x: vr.x, z: SH.curb }, { x: vr.x, z: bz + 1.6 }, { x: vr.x - 0.5, z: bz + 0.4 }, { x: vr.x - 1.2, z: bz },
      { x: tx + 1.1, z: bz }, { x: tx + 0.4, z: bz - 0.2 }, { x: tx, z: bz - 1.2 }] : [{ x: STREET, z: LANE_W }, { x: tx + 0.6, z: LANE_W, lane: -1 }, { x: tx, z: SH.curb }];
    var back = vr ? [{ x: tx, z: bz - 1.2 }, { x: tx + 0.4, z: bz - 0.2 }, { x: tx + 1.1, z: bz }, { x: vr.x - 1.2, z: bz }, { x: vr.x - 0.5, z: bz + 0.4 }, { x: vr.x, z: bz + 1.6 }, { x: vr.x, z: 9.0 }, { x: vr.x - 0.6, z: LANE_W, lane: -1 }] : [{ x: tx, z: SH.curb }, { x: tx - 0.6, z: LANE_W, lane: -1 }];
    var van = addCar('car/delivery', way.concat([{ x: tx, z: SH.yard }, { x: dx, z: SH.yard },
      { x: dx, z: dz, rev: true, stop: 1e9, hold: true, unload: true }, { x: dx, z: SH.yard }, { x: tx, z: SH.yard }], back, [{ x: -STREET, z: LANE_W, lane: -1 }]), 'truck', { lane: 0 });
    van.o.scale.setScalar(1.7);
  }
  for (var i = cars.length - 1; i >= 0; i--) {
    var c = cars[i];
    if (c.win) driveStep(c, dt);
    if (carStep(c, dt)) {
      root.remove(c.o);
      cars.splice(i, 1);
      if (c.bay && c.bay.car === c) c.bay.car = null;
      // a car that never made it to its bay: the driver carries on unseen
      if ((c.inn || c.win === 1) && c.cust) c.cust.v = false;
      if (c.hand) root.remove(c.hand.m);
    }
  }
}

// half length and half width of a vehicle as it stands, scale included
function vsize(c) {
  var u = c.o.userData;
  return [(u.hl || 0.65) * c.o.scale.x, (u.hw || 0.35) * c.o.scale.x];
}

// the diner's traffic keeps bumpers and sides apart whatever the sizes: e is in c's way when its box, along c's heading, is
// across c's width and nearer than the braking distance
function crowds(c, e, fx, fz) {
  var rx = e.o.position.x - c.o.position.x;
  var rz = e.o.position.z - c.o.position.z;
  var ahead = rx * fx + rz * fz;
  // two on the very same spot: the later one waits for the earlier
  if (ahead <= 0 && !(ahead > -0.05 && e.uid < c.uid)) return false;
  var hc = vsize(c);
  var he = vsize(e);
  // both boxes as they stand, a turning one reaching sideways of the way it is going
  var head = Math.atan2(fx, fz);
  var da = head - e.o.rotation.y;
  var ca = Math.abs(Math.cos(da));
  var sa = Math.abs(Math.sin(da));
  var db = head - c.o.rotation.y;
  var cb = Math.abs(Math.cos(db));
  var sb = Math.abs(Math.sin(db));
  var gap = ahead - (cb * hc[0] + sb * hc[1]) - (ca * he[0] + sa * he[1]);
  var clear = Math.abs(rx * fz - rz * fx) - (sb * hc[0] + cb * hc[1]) - (sa * he[0] + ca * he[1]);
  return clear < 0.03 && gap < 0.2 + c.speed * c.speed / 12 + c.speed * 0.2;
}

// a vehicle merging onto the street lane from the side waits while traffic on that lane is close to the merge point
function givesWay(c, q) {
  var z = c.o.position.z;
  // it stops on a line short of the lane, where its body is clear of the traffic, not creeping into it
  var hold = LANE_W - Math.max(vsize(c)[0], vsize(c)[1]) - 0.9;
  // a vehicle that has crossed the line is merging, and the traffic gives way to it instead
  if (q.z !== LANE_W || z > hold + 0.1 || hold - z > 0.15 + c.speed * c.speed / 12) return false;
  for (var i = 0; i < cars.length; i++) {
    var e = cars[i];
    if (e === c || e.parked || e.fade >= 0) continue;
    var p = e.o.position;
    if (Math.abs(p.z - LANE_W) >= 0.9) continue;
    // a standing vehicle blocks the merge only where its box is; a moving one needs about a second of room
    var span = vsize(e)[0] + vsize(c)[0] + 0.2;
    // the room it needs grows with its length: a van takes longer to clear the lane than a car
    if (p.x > q.x - span && p.x < q.x + span + (e.speed > 0.3 ? 0.6 + e.speed * (0.6 + vsize(c)[0] * 1.4) : 0)) return true;
  }
  return false;
}

function blocked(c) {
  c.by = null;
  var o = c.o.position;
  var q = c.path[c.i];
  var dx = q.x - o.x;
  var dz = q.z - o.z;
  // a car standing on its queue slot is waiting its turn, not stuck behind anyone
  if (PLAN.drive && q.slot && Math.hypot(dx, dz) < 0.02) return false;
  var d = Math.hypot(dx, dz) || 1;
  var fx = dx / d;
  var fz = dz / d;
  // a service car on the shared drive has the way: lot cars hold back for it
  if (bayWork) {
    for (var q = 0; q < bayWork.cars.length; q++) {
      var sp = bayWork.cars[q].o.position;
      var sx = sp.x - o.x;
      var sz = sp.z - o.z;
      var sa = sx * fx + sz * fz;
      if (sa > 0.2 && sa < 2.2 && Math.abs(sx * fz - sz * fx) < 0.9) {
        c.by = null;
        return true;
      }
    }
  }
  // near a corner the way past it counts as well
  var q2 = PLAN.drive && c.path[c.i + 1];
  var next = q2 && d < 1.2;
  var nx = 0;
  var nz = 0;
  if (next) {
    var d2 = Math.hypot(q2.x - o.x, q2.z - o.z) || 1;
    nx = (q2.x - o.x) / d2;
    nz = (q2.z - o.z) / d2;
  }
  for (var i = 0; i < cars.length; i++) {
    var e = cars[i];
    if (e === c || e.parked || e.fade >= 0 || c.free > 0 || !PLAN.drive && c.kind === 'truck') continue;
    if (PLAN.drive) {
      if (crowds(c, e, fx, fz) || next && crowds(c, e, nx, nz)) {
        c.by = e;
        return true;
      }
      continue;
    }
    var rx = e.o.position.x - o.x;
    var rz = e.o.position.z - o.z;
    var ahead = rx * fx + rz * fz;
    var side = Math.abs(rx * fz - rz * fx);
    if (ahead > 0.2 && ahead < 1.7 && side < 0.6) {
      c.by = e;
      return true;
    }
  }
  if (PLAN.drive && c.free <= 0 && givesWay(c, q)) return true;
  // people on the crossing or the walkway, unless a car has waited out a whole crowd
  if (c.idle > 8) return false;
  if (Math.abs(o.z - 12) < 2 && Math.abs(o.x) < 4.5 && o.x * fx < 0) {
    for (var j = 0; j < people.length; j++) {
      var p = people[j].f.obj.position;
      if (people[j].path && Math.abs(p.x) < 1.6 && p.z > 10.3 && p.z < 13.7) return true;
    }
  }
  var wx = SH.walks[entranceAt(o.x)];
  var ai = c.bay ? aisleOf(c.bay) : SH.aisle;
  if (Math.abs(o.z - ai) < 0.8 && Math.abs(o.x - wx) < 3.4 && (o.x - wx) * fx < 0) {
    for (var k = 0; k < people.length; k++) {
      var pp = people[k].f.obj.position;
      if (people[k].path && Math.abs(pp.x - wx) < 1.5 && Math.abs(pp.z - ai) < 0.8) return true;
    }
  }
  return false;
}

// a car backs out of its bay only into a clear stretch of aisle that no other car is backing into
function pullOk(c) {
  var bx = c.bay.x;
  var ai = aisleOf(c.bay);
  for (var i = 0; i < cars.length; i++) {
    var e = cars[i];
    if (e === c || e.parked) continue;
    var p = e.o.position;
    if (e.out === 2 && e.bay && aisleOf(e.bay) === ai && Math.abs(p.x - bx) < 2.2) return false;
    // the aisle runs west, so a car still to come from the east counts too
    if (p.x - bx > -1.2 && p.x - bx < 3 && Math.abs(p.z - ai) < 1.3) return false;
  }
  return true;
}

function carStep(c, dt) {
  if (c.parked) return false;
  if (c.kind === 'truck' && !c.atDock) c.drove = (c.drove || 0) + dt;
  if (c.wait > 0) {
    // a truck at the dock waits for the sim's to be unloaded
    if (c.hold && !truck) c.wait = 0;
    else {
      c.wait -= dt;
      return false;
    }
  }
  if (c.out === 1) {
    c.jam += dt;
    if (!pullOk(c) && c.jam < 12) return false;
    c.out = 2;
    c.jam = 0;
    c.idle = 0;
    c.bay.left = c;
    c.bay.gap = 2.5;
  }
  var o = c.o.position;
  if (c.fade >= 0) {
    c.fade -= dt;
    o.y = 0;
    c.o.scale.setScalar(Math.max(0.01, c.fade));
    return c.fade <= 0;
  }
  var q = c.path[c.i];
  var dx = q.x - o.x;
  var dz = q.z - o.z;
  var d = Math.hypot(dx, dz);
  var onRoad = Math.abs(o.z - 12) < 1.6;
  var top = onRoad ? (c.bus ? 7 : 3.2) : 1.5;
  var jam = blocked(c);
  var want = jam ? 0 : top;
  // two cars waiting on each other never sort it out, so such a pair, or a car held up for a long time, drives through
  // the others for a few seconds, and one that makes no headway at all shrinks away
  if (c.free > 0) c.free -= dt;
  if (jam) {
    c.jam += dt;
    // on the diner's street and lane road a vehicle that has stood a long while shrinks away rather than driving through the others
    var road = PLAN.drive && (o.z > 8 || o.x > 10);
    if (c.jam > (c.by && c.by.by === c ? (road ? 20 : 2) : road ? 60 : 25)) {
      if (road) c.fade = 1;
      else c.free = 3;
      c.jam = 0;
    }
  } else c.jam = 0;
  if (Math.hypot(o.x - c.mx, o.z - c.mz) > 0.5) {
    c.mx = o.x;
    c.mz = o.z;
    c.idle = 0;
  } else c.idle += dt;
  if (c.idle > 30 && c.kind === 'shop') c.fade = 1;
  if (q.stop || q.park || q.slot) want = Math.min(want, Math.max(0.35, d * 1.6));
  c.speed += Math.max(-6 * dt, Math.min(3 * dt, want - c.speed));
  var step = c.speed * dt;
  if (d > 0.001) {
    var head = Math.atan2(dx, dz) + (q.rev ? Math.PI : 0);
    var da = Math.atan2(Math.sin(head - c.o.rotation.y), Math.cos(head - c.o.rotation.y));
    c.o.rotation.y += da * Math.min(1, dt * (onRoad ? 6 : 4));
  }
  // the end of a drive-through line is no stop on the path: the car stays at its place, which moves up as the cars ahead go
  if (q.slot && d <= Math.max(step, 0.02)) {
    o.x = q.x;
    o.z = q.z;
    c.speed = 0;
    return false;
  }
  if (d <= Math.max(step, 0.02)) {
    o.x = q.x;
    o.z = q.z;
    c.i++;
    c.idle = 0;
    c.mx = q.x;
    c.mz = q.z;
    if (c.out === 2 && c.i >= 2) c.out = 0;
    if (q.park) {
      c.parked = true;
      c.inn = false;
      c.speed = 0;
      spawnFrom('car', c, 0, c.cust);
      return false;
    }
    if (q.stop) {
      c.wait = q.stop;
      c.hold = !!q.hold;
      c.speed = 0;
      if (q.bus) c.docked = true;
      if (q.drop) q.drop.forEach(function (r, n) { spawnFrom('taxi', c, n, r); });
      if (q.unload) {
        shadowDirty = true;
        // the next truck sets out this long before the sim's arrives
        c.atDock = true;
        truckDrive = c.drove + 1;
      }
    }
    return c.i >= c.path.length;
  }
  o.x += dx / d * step;
  o.z += dz / d * step;
  return false;
}

// The diner's walk-up window is a drive-through: a shopper for it comes in a car, turns in from the street, waits in the
// lane behind the cars ahead, stops with its window at the till and leaves by the east road. The sim runs the line on its
// own clock and the cars follow it, each taking its place in the lane behind the ones ahead of it
var winSeq = 0;
var winDelay = 0;
var WIN_GAP = 1.8;

function driveIn(c) {
  var g = SH.garden;
  // a full lane: the sale goes through unseen
  if (cars.filter(function (e) { return e.win === 1; }).length >= 5) {
    c.v = false;
    return;
  }
  // shoppers that come in the same moment leave the street one after another, on the cars' own clock
  var delay = winDelay;
  winDelay += 1.4;
  var p = [{ x: STREET, z: LANE_W }, { x: g.drive.x + 0.6, z: LANE_W, lane: -1 }, { x: g.drive.x, z: SH.curb }, { x: g.drive.x, z: g.till[1], slot: true }];
  c.car = addCar(CARS[Math.floor(Math.random() * CARS.length)], p, 'window', { lane: -1, cust: c, win: 1, seq: ++winSeq, wait: delay });
  c.timed = true;
}

// the till of the window on the store on screen; the global one is whichever store type was built last
function windowTill() {
  return places.hall.tills.filter(function (t) { return t.k === 'garden'; })[0];
}

// after the window the car turns round beside the lane mouth, goes back down the road lane and out onto the street, west
// like the lot's cars; one still on the street just carries on along it
function driveOut(c, wait) {
  var o = c.o.position;
  var out = { x: -STREET, z: LANE_W, lane: -1 };
  c.win = 2;
  if (o.z > SH.curb - 0.3) c.path = [{ x: o.x, z: o.z }, out];
  else c.path = [{ x: o.x, z: o.z }].concat(SH.garden.drive.out.map(function (a) { return { x: a[0], z: a[1] }; }), [{ x: 13.7, z: LANE_W, lane: -1 }, out]);
  c.i = 1;
  c.wait = wait;
  c.speed = 0;
  c.jam = 0;
  c.idle = 0;
}

function driveStep(c, dt) {
  var cu = c.cust;
  var o = c.o.position;
  var g = SH.garden;
  if (c.win === 1) {
    // the sim let this shopper go (a figure stuck too long): no sale, the car carries on
    if (!cu.v) driveOut(c, 0);
    // a car that finds the lane mouth blocked drives on along the street instead of holding it; its sale goes through unseen
    else if (o.z > SH.curb - 0.2 && c.jam > 1.5 && c.by && c.by.win) {
      cu.v = false;
      driveOut(c, 0);
    } else {
      var rank = 0;
      cars.forEach(function (e) {
        if (e.win === 1 && (e.o.position.z < o.z || e.o.position.z === o.z && e.seq < c.seq)) rank++;
      });
      c.path[c.path.length - 1].z = g.till[1] + WIN_GAP * rank;
      if (c.speed === 0 && Math.abs(o.z - g.till[1]) < 0.02) {
        if (!c.at) {
          c.at = true;
          act(windowTill().cashier, 'pick-up', 0.2);
        }
        if (c.sale === 'paid') handOver(c);
      } else if (c.sale === 'paid') {
        // the sale was made long ago and the car is still far from the window: it is just not shown any more
        c.late = (c.late || 0) + dt;
        if (c.late > 20 && c.fade < 0) c.fade = 1;
      }
    }
  }
  // the bag goes from the window to the driver's door and in
  var h = c.hand;
  if (h) {
    h.t += dt;
    var u = Math.min(1, h.t / 0.8);
    h.m.position.set(g.till[0] + 0.12 + (o.x - 0.3 - g.till[0] - 0.12) * u, 0.9 - 0.4 * u + Math.sin(u * Math.PI) * 0.1, o.z);
    if (u >= 1) {
      root.remove(h.m);
      c.hand = null;
    }
  }
}

// the bag goes across and the car leaves
function handOver(c) {
  var m = mesh(PLAN.carry.bag[0], 0, 0, 0, 0);
  m.traverse(function (o) { o.castShadow = false; });
  root.add(m);
  c.hand = { m: m, t: 0 };
  act(windowTill().cashier, 'idle', 0.3);
  driveOut(c, 1.1);
}

// the sim sells and loses window shoppers on its own clock; the car only shows it: one paid before it reaches the window
// still drives up and takes its bag, one that was lost drives on
function driveEvent(ev, c, t) {
  var d = c.car;
  var tt = t && places.hall.tills[t.i];
  var live = cars.indexOf(d) >= 0 && d.win === 1;
  if (ev === 'lost') {
    if (live) {
      if (d.at) act(windowTill().cashier, 'idle', 0.3);
      driveOut(d, 0);
    }
    return null;
  }
  if (ev === 'paid') {
    if (!live) return null;
    d.sale = 'paid';
    return payPop(tt);
  }
  return null;
}

// the driver is back: reverse out of the bay and leave by the west exit
function leaveBay(c) {
  var b = c.bay;
  var ex = SH.exit === undefined ? -SH.drive : SH.exit;
  c.parked = false;
  c.path = [{ x: b.x, z: b.z }, { x: b.x, z: aisleOf(b), rev: true }, { x: b.x - 0.6, z: aisleOf(b) }, { x: ex + 0.6, z: aisleOf(b) }, { x: ex, z: aisleOf(b) + 0.4 },
    { x: ex, z: SH.curb }, { x: ex - 0.6, z: LANE_W, lane: -1 }, { x: -STREET, z: LANE_W, lane: -1 }];
  c.i = 1;
  c.speed = 0;
  c.out = 1;
  c.jam = 0;
  c.idle = 0;
  c.free = 0;
  c.by = null;
  c.mx = b.x;
  c.mz = b.z;
}

// Every shopper the sim lets in gets a figure when one is free. It comes by car, by taxi or on foot, takes a basket
// inside the doors, looks round one or two departments and goes to the line the sim gives it at the front aisle,
// and leaves with its bags the way it came. Cars and taxis wait here for a bay or a turn
var carQ = [];
var taxiQ = [];
var passT = 0;
var seed = 0;

function arrive(c) {
  if (!ready || speed !== 1) return;
  c.v = true;
  // most of a big store's shoppers drive; the diner has a mix. A parked car needs a bay free
  if (c.by === 'walk' && !c.garden && S.pl.lot >= 1 && Math.random() < carShare() && bays.some(function (b) { return b.lv <= S.pl.lot && !b.car; })) c.by = 'car';
  if (c.garden) PLAN.drive ? driveIn(c) : gardenRoute(c);
  else if (c.by === 'car' && !(mad && Math.random() < 0.6)) carQ.push(c);
  else if (c.by === 'taxi') taxiQ.push(c);
  else onFoot(c);
}

function carShare() {
  var t = PLAN.type || 'super';
  if (carRush) return 0.95;
  return t === 'hardware' || t === 'auto' ? 0.8 : t === 'diner' ? 0.35 : 0.7;
}

// the cars of a store: contractors drive trucks and vans
var WORK_CARS = ['car/truck-flat', 'car/van', 'car/truck-flat', 'car/suv', 'car/delivery'];
function shopCar() {
  if (PLAN.type === 'hardware') return WORK_CARS[Math.floor(Math.random() * (carRush ? 3 : WORK_CARS.length))];
  // a fleet's trucks and vans come in a rush at the parts depot
  if (PLAN.type === 'auto' && carRush) return WORK_CARS[Math.floor(Math.random() * 3)];
  return CARS[Math.floor(Math.random() * CARS.length)];
}

function onFoot(c) {
  // while the tour bus is in, most of the people on foot come off it
  if (busStopped() && !c.garden && Math.random() < 0.9) spawnFrom('taxi', busC, (SH.busX + 0.4) / 0.5 + Math.random() * 3 - 1.5, c);
  else spawnFrom('walk', null, 0, c);
}

// a coin that jumps off the till when a shopper pays
var pops = [];
var coinGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.03, 14);
var coinMat = new THREE.MeshLambertMaterial({ color: 0xffd23a, emissive: 0x6a4a00 });
var tillAt = 0;

function paid(till, now) {
  var m = new THREE.Mesh(coinGeo, coinMat);
  m.rotation.x = Math.PI / 2;
  m.position.set(till[0], till[1] + 0.1, till[2]);
  root.add(m);
  pops.push({ m: m, t0: now, y: till[1] + 0.1 });
  // in a rush the tills ring faster and louder
  if (focus.dist < 30 && now - tillAt > (rush ? 450 : 1500) && window.sfx) {
    tillAt = now;
    sfx('till', rush ? 1.3 : 1, rush ? 1.7 : 1);
  }
}

function popsStep(now) {
  for (var i = pops.length - 1; i >= 0; i--) {
    var p = pops[i];
    var u = (now - p.t0) / 900;
    if (u >= 1) {
      root.remove(p.m);
      pops.splice(i, 1);
      continue;
    }
    p.m.position.y = p.y + Math.sin(u * Math.PI * 0.8) * 0.55;
    p.m.rotation.z = u * 9;
    p.m.scale.setScalar(1 - u * u * 0.8);
  }
}

function carried(f, ref, y) {
  var m = mesh(ref, -0.26, 0.03, 0.3, y);
  m.traverse(function (o) { o.castShadow = false; });
  m.visible = false;
  f.obj.add(m);
  return m;
}

// what a shopper carries: a bag, a basket and, from the garden, a plant; a store type may carry other things (plan.carry)
var CARRY = { bag: ['food/bag', 0.03], basket: ['shop/shopping-basket*0.62', 0.07], plant: ['furn/plantSmall2*1.6', 0.12] };

function carry(p, key) {
  if (!p.sets[key]) {
    var c = PLANS[key].carry || CARRY;
    p.sets[key] = { bag: carried(p.f, c.bag[0], c.bag[1]), basket: carried(p.f, c.basket[0], c.basket[1]), plant: carried(p.f, c.plant[0], c.plant[1]) };
  }
  var s = p.sets[key];
  p.bag.visible = false;
  p.basket.visible = false;
  p.plant.visible = false;
  p.bag = s.bag;
  p.basket = s.basket;
  p.plant = s.plant;
}

function person(i, ref) {
  var f = figure(ref || FOLK[i % FOLK.length], 'walk');
  var bag = carried(f, CARRY.bag[0], CARRY.bag[1]);
  var basket = carried(f, CARRY.basket[0], CARRY.basket[1]);
  var plant = carried(f, CARRY.plant[0], CARRY.plant[1]);
  figs.push(f.obj);
  f.obj.traverse(function (o) { if (o.isMesh) o.castShadow = false; });
  f.obj.visible = false;
  root.add(f.obj);
  var p = { f: f, bag: bag, basket: basket, plant: plant, sets: { super: { bag: bag, basket: basket, plant: plant } }, path: null, i: 0, wait: 0, speed: 1.05 + (i % 5) * 0.08 };
  if (ctx && ctx.key !== 'super') carry(p, ctx.key);
  return p;
}

function busy(p) {
  return p.path || p.lane || p.hold;
}

// how many figures the idle pool hands out; the tester menu's sweep changes it
var pool = 64;

function spare() {
  var n = 0;
  people.forEach(function (p) { if (busy(p)) n++; });
  return pool - n;
}

function idlePerson() {
  for (var i = 0; i < people.length; i++) if (!busy(people[i]) && !people[i].reg) return people[i];
  if (people.length >= pool + regList.length) return null;
  var p = person(people.length * 7 + 3);
  people.push(p);
  return p;
}

// The regulars the sim lets in are figures of their own, made the first time one comes and kept: the shopper model of
// their look and a hat, with a name tag that follows them while the sim has them as a shopper. They are in `people`
// like any figure, but the idle pool never hands them out
var regs = {};
var regList = [];
var REG_R = 28;
var hats = {};
var HAT = {
  cap: function (c) {
    return mergeGeometries([tinted(new THREE.SphereGeometry(0.25, 10, 6, 0, 6.283, 0, 1.571), c, 0, 0.55, -0.04, 1, 0.9, 1),
      tinted(new THREE.BoxGeometry(0.3, 0.015, 0.16), c, 0, 0.6, 0.22, 1, 1, 1)], false);
  },
  top: function (c) {
    return mergeGeometries([tinted(new THREE.CylinderGeometry(0.15, 0.15, 0.2, 10), c, 0, 0.84, -0.04, 1, 1, 1),
      tinted(new THREE.CylinderGeometry(0.27, 0.27, 0.02, 12), c, 0, 0.74, -0.04, 1, 1, 1)], false);
  },
  beanie: function (c) {
    return mergeGeometries([tinted(new THREE.SphereGeometry(0.26, 10, 6, 0, 6.283, 0, 1.571), c, 0, 0.53, -0.04, 1, 1, 1),
      tinted(new THREE.SphereGeometry(0.05, 6, 4), c, 0, 0.8, -0.04, 1, 1, 1)], false);
  },
  sun: function (c) {
    return mergeGeometries([tinted(new THREE.CylinderGeometry(0.42, 0.42, 0.015, 14), c, 0, 0.66, -0.04, 1, 1, 1),
      tinted(new THREE.SphereGeometry(0.22, 10, 6, 0, 6.283, 0, 1.571), c, 0, 0.6, -0.04, 1, 1, 1)], false);
  }
};

function hatOf(r) {
  if (!HAT[r.hat]) return null;
  if (!hats[r.id]) hats[r.id] = HAT[r.hat](r.hc);
  return new THREE.Mesh(hats[r.id], vcMat);
}

function regPerson(id) {
  var p = regs[id];
  if (!p) {
    var r = RG[id];
    p = person(r.vip ? REGS.length : REGS.indexOf(r), r.ref);
    p.reg = id;
    if (r.vip) {
      // gilds only the body, keeping its texture; the bag and basket they carry stay as they are
      p.f.obj.traverse(function (o) {
        if (o.isSkinnedMesh) o.material = new THREE.MeshLambertMaterial({ map: o.material.map, color: 0xffe08a, emissive: 0x5a4200 });
      });
      var halo = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4).rotateX(-Math.PI / 2), sparkMat);
      halo.position.y = 0.06;
      halo.renderOrder = 2;
      p.f.obj.add(halo);
    }
    var h = hatOf(r);
    if (h) p.f.obj.add(h);
    p.tag = document.createElement('div');
    p.tag.className = r.vip ? 'say reg vip' : 'say reg';
    p.tag.textContent = r.name;
    p.tag.hidden = true;
    tagsEl.appendChild(p.tag);
    people.push(p);
    regs[id] = p;
    regList.push(p);
  }
  return busy(p) ? null : p;
}

// the name tags ride over the regulars who are in; the one of a regular with a tip waiting glows
function regsStep() {
  for (var i = 0; i < regList.length; i++) {
    var p = regList[i];
    var c = p.cust;
    var on = !!c && c.reg === p.reg && p.f.obj.visible;
    if (on) {
      toScreen(p.f.obj.position.x, 0.95, p.f.obj.position.z, sp);
      on = sp.z < 1;
    }
    if (p.tag.hidden === on) p.tag.hidden = !on;
    if (!on) continue;
    p.tag.style.transform = 'translate(' + Math.round(sp.x) + 'px,' + Math.round(sp.y) + 'px) translate(-50%,-100%)';
    if (p.tip !== !c.tipped) {
      p.tip = !c.tipped;
      p.tag.classList.toggle('tip', p.tip);
    }
  }
}

function spotsOf(pc) {
  return pc.spots.filter(function (q) { return canStand(q.at[0], q.at[1]); });
}

function pickShop(not) {
  var open = order.filter(function (id) { return id !== not && has(id) && lookable(shops[id]).some(function (pc) { return spotsOf(pc).length; }); });
  if (!open.length) return null;
  var tot = 0;
  var w = open.map(function (id) {
    var v = Math.sqrt(lv(id)) + 1;
    tot += v;
    return v;
  });
  var r = Math.random() * tot;
  for (var i = 0; i < open.length; i++) {
    r -= w[i];
    if (r <= 0) return shops[open[i]];
  }
  return shops[open[open.length - 1]];
}

// adds the way from the last point of a path to (x, z); false if the floor has none
function walkTo(pts, x, z) {
  var last = pts[pts.length - 1];
  var r = route(last.x, last.z, x, z);
  if (!r) return false;
  r.forEach(function (q) { pts.push(q); });
  return true;
}

// into an area to one of its pieces and a look at the goods
function visit(s, pts) {
  var pcs = lookable(s).filter(function (pc) { return spotsOf(pc).length; });
  if (!pcs.length) return false;
  for (var tries = 0; tries < 6; tries++) {
    var sps = spotsOf(pcs[Math.floor(Math.random() * pcs.length)]);
    var sp = sps[Math.floor(Math.random() * sps.length)];
    if (!walkTo(pts, sp.at[0], sp.at[1])) continue;
    var stand = pts[pts.length - 1];
    stand.wait = 1.6 + Math.random();
    stand.act = 'pick-up';
    stand.face = sp.face;
    return true;
  }
  return false;
}

// now and then a shopper looks in at the service desk or the restrooms: through the doorway in the east wall, a moment at a
// spot of the room and out again
function roomVisit(pts, wcOnly) {
  if (!wcOnly && Math.random() > 0.25) return false;
  var spots = [];
  if (!wcOnly) ['serv', 'rest'].forEach(function (id) {
    if (PLAN.wing[id]) PLAN.wing[id].visit.forEach(function (v) { if (placeHas(id, v[3])) spots.push(v.concat([id])); });
  });
  // the customer restrooms of a store that has them are always open
  if (PLAN.wc) PLAN.wc.visit.forEach(function (v) { spots.push(v.concat([0, 'wc'])); });
  if (!spots.length) return false;
  var v = spots[Math.floor(Math.random() * spots.length)];
  var n = pts.length;
  // the basket stays outside: it goes down at the doorway and comes back up when the shopper is out again
  var wd = SH.wingDoor[v[4]] || SH.wingDoor;
  if (!walkTo(pts, wd.out[0], wd.out[1])) return false;
  pts.push({ x: wd.in[0], z: wd.in[1], drop: true });
  if (!walkTo(pts, v[0], v[1])) {
    pts.length = n;
    return false;
  }
  var at = pts[pts.length - 1];
  at.wait = 2 + Math.random() * 1.5;
  at.act = 'idle';
  at.face = v[2];
  walkTo(pts, wd.in[0], wd.in[1]);
  pts.push({ x: wd.out[0], z: wd.out[1], basket: true });
  return true;
}

// the walk from an entrance to a basket, round one or two areas and down to the front aisle, where the shopper
// picks a checkout
function storeRoute(pts, ei, cu) {
  var en = PLAN.entrances[ei];
  var jx = (Math.random() - 0.5) * 0.4;
  pts.push({ x: en.x + jx, z: SH.front + 0.4 }, { x: en.x + jx, z: SH.front - 0.7, door: true });
  // a diner comes in with nothing in its hands and waits at the lobby for a seat
  if (!PLAN.bar) {
    pts.push({ x: en.basket[0] + 0.45, z: en.basket[1], wait: 0.7, act: 'pick-up', face: -Math.PI / 2, basket: true });
    // the departments on the shopper's trip, in the order of the shelves along the walk; one that cannot be reached is skipped
    var trip = cu && cu.trip && cu.trip.filter(function (x) { return shops[x.id] && has(x.id); });
    if (trip && trip.length) trip.forEach(function (x) { visit(shops[x.id], pts); });
    else {
      var s = pickShop();
      visit(s, pts);
    }
    roomVisit(pts);
  }
  var ax = Math.max(-PLAN.bank.span, Math.min(PLAN.bank.hi === undefined ? PLAN.bank.span : PLAN.bank.hi, pts[pts.length - 1].x)) + (Math.random() - 0.5) * 1.2;
  ax = Math.max(westX() + 0.8, ax);
  if (!walkTo(pts, ax, PLAN.bank.cross)) pts.push({ x: ax, z: PLAN.bank.cross });
  pts[pts.length - 1].pick = true;
  return pts;
}

function start(p, pts, extra) {
  p.seat = null;
  p.path = pts;
  p.i = 1;
  p.wait = 0;
  p.car = null;
  p.lane = null;
  p.hold = false;
  p.cust = null;
  p.after = null;
  p.cum = [0];
  pts.forEach(function (q, k) { if (k) p.cum.push(p.cum[k - 1] + Math.hypot(q.x - pts[k - 1].x, q.z - pts[k - 1].z)); });
  p.trip = 0;
  pts.forEach(function (q, k) { if (q.pick) p.trip = p.cum[k]; });
  p.stow = false;
  p.in = 0;
  for (var j = 0; j < pts.length && !p.in; j++) if (pts[j].z < SH.front && j) p.in = p.cum[j];
  for (var k in extra) p[k] = extra[k];
  p.f.obj.position.set(pts[0].x, 0, pts[0].z);
  p.f.obj.visible = true;
  p.bag.visible = false;
  p.basket.visible = false;
  p.plant.visible = false;
  act(p.f, 'walk', 0.2);
}

// where a shopper who has paid walks out: down the lane or past the kiosk to the front, along it to the nearest
// entrance and out the way it came
function leave(p, x, z, from) {
  var ei = entranceAt(x);
  var en = PLAN.entrances[ei];
  p.path = outPath(x, z, en, from).concat(p.after(ei));
  p.i = 1;
  act(p.f, 'walk', 0.2);
}

// at the front aisle the sim sends the shopper to a line; while every line is full it steps out of the aisle and waits
function front(p) {
  var c = p.cust;
  var o = p.f.obj.position;
  p.trip = 0;
  if (c.lost) return giveUp(p);
  if (c.done) return outWith(p);
  p.path = [{ x: o.x, z: o.z }, c.garden ? { x: o.x, z: o.z, stop: true, face: Math.PI / 2 } : { x: o.x, z: PLAN.bank.cross - 0.45, stop: true, face: PLAN.bar ? Math.PI : 0 }];
  p.i = 1;
  if (c.at) toTill(p);
  else atFront(c);
}

// to a stool of the bar: the first free one of the till's seats, along the walk behind the stools and in from there
// the Dining Room's seats: a booth's bench, and the chairs of a row once its tables are in, made the first time they are looked for
function diningSeats() {
  var h = places.hall;
  if (h.dseats) return h.dseats;
  h.dseats = [];
  var s = shops.dining;
  if (!s) return h.dseats;
  s.a.ups.forEach(function (u, k) {
    (u.seats || []).forEach(function (q) {
      var plate = mesh(PLATES[h.dseats.length % PLATES.length], q.plate[0], q.plate[1], 0, 0.4);
      plate.traverse(function (o) { o.castShadow = false; });
      plate.visible = false;
      // in the diner's own group, so it goes with the diner when another store is on screen
      ctx.group.add(plate);
      h.dseats.push({ x: q.x, z: q.z, who: null, guest: null, plate: plate, dirty: 0, appr: q.appr, face: q.face, at: q.at || q.appr, up: k, table: q.table ? s.a.ups.indexOf(q.table) : -1 });
    });
  });
  return h.dseats;
}

// every seat a customer can take: the stools and tables of the bar that are in, and a Dining Room seat once its booth or its
// table and chairs are built. Whoever the sim gave the customer serves them, wherever they sit
function openSeats() {
  var h = places.hall;
  var out = h.seats.filter(function (q) { return placeHas('hall', q.lv - 1); });
  if (has('dining')) {
    var have = pieces('dining');
    diningSeats().forEach(function (q) { if (have.indexOf(q.up) >= 0 && (q.table < 0 || have.indexOf(q.table) >= 0)) out.push(q); });
  }
  return out;
}

// every seat of the store on screen, in one list that is only made again when the Dining Room's seats first are
var seatList = null;
var seatListOf = null;

function allSeats() {
  var h = places.hall;
  if (!h || !h.seats) return [];
  if (seatListOf !== h || (h.dseats && seatList.length !== h.seats.length + h.dseats.length)) {
    seatListOf = h;
    seatList = h.seats.concat(h.dseats || []);
  }
  return seatList;
}

function seatTo(p, t) {
  var c = p.cust;
  var o = p.f.obj.position;
  var pool = openSeats();
  var free = pool.filter(function (q) { return !q.who && !q.guest; });
  // with every seat taken, one who has paid and is finishing their coffee gets up for the next
  if (!free.length) {
    var stay = pool.filter(function (q) { return q.guest; })[0];
    if (stay) leaveSeat(stay.guest);
    free = stay ? [stay] : [];
  }
  // none to be had yet: stand at the host's until one is
  if (!free.length) {
    p.seatWait = true;
    return false;
  }
  var seat = free[Math.floor(Math.random() * free.length)];
  p.seatWait = false;
  seat.who = c;
  seat.dirty = 0;
  seat.by = c.at.i;
  p.seat = c.seat = seat;
  var pts = [{ x: o.x, z: o.z }];
  if (!walkTo(pts, seat.appr[0], seat.appr[1])) pts.push({ x: seat.appr[0], z: seat.appr[1] });
  pts.push({ x: seat.x, z: seat.z, stop: true, here: true, face: seat.face, act: p.f.acts.sit ? 'sit' : 'idle' });
  p.path = pts;
  p.i = 1;
  p.hold = false;
  p.lane = null;
  act(p.f, 'walk', 0.2);
  return true;
}

// the one at a stool has paid and gets up to go
function leaveSeat(p) {
  var o = p.f.obj.position;
  var from = p.seat && p.seat.appr;
  seatFree(p);
  p.hold = false;
  // now and then a diner uses the restroom on the way out
  if (PLAN.wc && Math.random() < 0.15) {
    var pts = [{ x: o.x, z: o.z }];
    if (from) pts.push({ x: from[0], z: from[1] });
    if (roomVisit(pts, true)) {
      var en = PLAN.entrances[entranceAt(o.x)];
      var at = pts[pts.length - 1];
      p.path = pts.concat(outPath(at.x, at.z, en));
      p.i = 1;
      act(p.f, 'walk', 0.2);
      return;
    }
  }
  leave(p, o.x, o.z, from);
}

function seatFree(p) {
  var q = p.seat;
  if (!q) return;
  if (q.guest === p) q.guest = null;
  if (q.who === p.cust || q.who === null || (q.who && q.who.done)) {
    q.who = null;
    // what is left on the counter is cleared by whoever serves the stool next, or in a few seconds
    if (q.plate.visible) q.dirty = PLAN.busser ? 12 : 4;
  }
  p.seat = null;
}

function toTill(p) {
  var c = p.cust;
  var t = places.hall.tills[c.at.i];
  var o = p.f.obj.position;
  if (t.seats) {
    seatFree(p);
    seatTo(p, t);
    return;
  }
  p.hold = false;
  p.path = null;
  if (t.k !== 'self') {
    p.lane = t;
    if (p.f.cur !== p.f.acts.walk) act(p.f, 'walk', 0.2);
    return;
  }
  p.path = [{ x: o.x, z: o.z }, { x: t.x, z: PLAN.bank.cross }, { x: t.x, z: t.z, stop: true, here: true, face: -Math.PI / 2, act: 'pick-up' }];
  p.i = 1;
  act(p.f, 'walk', 0.2);
}

// a line: the one at the front pays, the rest stand behind and step up when it moves. A lane is reached along the
// front aisle and then down its west side
function queueStep(p, dt) {
  var t = p.lane;
  var c = p.cust;
  var o = p.f.obj.position;
  var slot = Math.max(0, c.at ? c.at.q.indexOf(c) : 0);
  var at = t.spot(slot);
  var tx = at[0];
  var tz = at[1];
  if (t.k === 'lane' && Math.abs(o.x - tx) > 0.01 && o.z < PLAN.bank.cross + 0.05) tz = PLAN.bank.cross;
  var dx = tx - o.x;
  var dz = tz - o.z;
  var d = Math.hypot(dx, dz);
  if (d > 0.01) {
    var step = Math.min(d, p.speed * dt);
    o.x += dx / d * step;
    o.z += dz / d * step;
    var want = Math.atan2(dx, dz);
    p.f.obj.rotation.y += Math.atan2(Math.sin(want - p.f.obj.rotation.y), Math.cos(want - p.f.obj.rotation.y)) * Math.min(1, dt * 10);
    if (p.f.cur !== p.f.acts.walk) act(p.f, 'walk', 0.2);
    return;
  }
  if (p.f.cur !== p.f.acts.idle) act(p.f, 'idle', 0.2);
  p.f.obj.rotation.y = at[2];
  if (slot === 0 && !c.here) {
    c.here = true;
    act(t.cashier, 'pick-up', 0.2);
  }
}

var WAITER_V = 3.2;
var seatT = 0;

// the kitchen that hands over nearest to x
function passNear(x) {
  return PLAN.bar.pass.reduce(function (a, c) { return Math.abs(c - x) < Math.abs(a - x) ? c : a; }, PLAN.bar.pass[0]);
}

// the point a fraction k of the way along a polyline of [x, z] corners
function polyAt(pts, k) {
  var len = [0];
  for (var i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  var d = Math.max(0, Math.min(1, k)) * len[len.length - 1];
  for (var j = 1; j < pts.length; j++) {
    if (d <= len[j] || j === pts.length - 1) {
      var f = len[j] > len[j - 1] ? (d - len[j - 1]) / (len[j] - len[j - 1]) : 1;
      return [pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * f, pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * f];
    }
  }
  return pts[0];
}

// the way from the waiter's place by a seat to the pass: along the aisle behind the bar, and for a table out round the end of
// the bar and across the walk
function aisleRoute(seat, px) {
  var B = PLAN.bar;
  if (seat.at[1] > B.walk + 0.2) {
    // a seat in the Dining Room: step out between the tables first
    var lo = B.bend[seat.x < 0 ? 0 : 1];
    return [seat.at, [seat.at[0] + 0.45, seat.at[1]], [seat.at[0] + 0.45, B.walk], [lo, B.walk], [lo, B.aisle], [px, B.aisle], [px, B.passz]];
  }
  if (seat.at[1] > B.aisle + 0.5 && seat.z > B.walk - 0.3) {
    var lo2 = B.bend[seat.x < 0 ? 0 : 1];
    return [seat.at, [lo2, B.walk], [lo2, B.aisle], [px, B.aisle], [px, B.passz]];
  }
  return [seat.at, [px, B.aisle], [px, B.passz]];
}

// the customer a till is serving, if it has one at a seat, and how far on the service is
function serving(t, i) {
  var st = tills[i];
  var c0 = st && st.q[0];
  var c = c0 && c0.here && !c0.done && c0.seat ? c0 : null;
  return { c: c, u: c ? Math.min(1, st.t / Math.max(0.01, svc(t.k, i))) : -1 };
}

// The waiters and servers follow the sim's clock for the customer they serve: the waiter comes to the seat and takes the order,
// walks to the nearest kitchen, takes the plate from the pass, brings it back and puts it down, and the customer pays when the
// sim says so. Between customers a waiter clears the seat that was left dirty, or waits in the section
function barStep(dt) {
  var B = PLAN.bar;
  if (!B) return;
  // the seats, all of them whoever serves: guests get up, stale claims lapse, what is left is cleared, and a plate shows once the
  // customer's plate has been brought
  var plated = [];
  places.hall.tills.forEach(function (t, i) {
    if (!t.seats || !t.cashier || !t.cashier.obj.parent.visible) return;
    var sv = serving(t, i);
    if (sv.c && sv.u >= 0.85) plated.push(sv.c.seat);
  });
  allSeats().forEach(function (q) {
    if (q.guest && (q.guest.linger -= dt) <= 0) leaveSeat(q.guest);
    if (q.who && (q.who.done || q.who.lost)) q.who = null;
    if (q.dirty > 0) {
      q.dirty -= dt;
      if (q.dirty <= 0) q.plate.visible = false;
    }
    if (plated.indexOf(q) >= 0) {
      q.plate.visible = true;
      q.dirty = 0;
    } else if (q.plate.visible && !q.dirty && !q.guest) q.plate.visible = false;
  });
  // the staff, once each: the waiter of a section, and the server of a pair of stools for both of them
  places.hall.tills.forEach(function (t, i) {
    var f = t.cashier;
    if (!t.seats || !f || f.owner !== i || !f.obj.parent.visible) return;
    var mine = [t];
    var at = [i];
    for (var j = i + 1; j < places.hall.tills.length && places.hall.tills[j].cashier === f; j++) {
      mine.push(places.hall.tills[j]);
      at.push(j);
    }
    var c = null;
    var u = -1;
    var seat = null;
    mine.forEach(function (m, k) {
      var sv = serving(m, at[k]);
      if (sv.c && !c) {
        c = sv.c;
        u = sv.u;
      }
    });
    var pose = f.pose || (f.pose = { x: f.home[0], z: f.home[1] });
    var tx = f.home[0];
    var tz = f.home[1];
    var mode = 'idle';
    var carrying = false;
    if (c) {
      seat = c.seat;
      if (c.pass === undefined) c.pass = passNear(seat.at[0]);
      if (!c.route) {
        c.route = aisleRoute(seat, c.pass);
        c.back = c.route.slice().reverse();
      }
      var route = c.route;
      var a;
      if (u < 0.28) a = route[0];
      else if (u < 0.55) a = polyAt(route, (u - 0.28) / 0.27);
      else if (u < 0.6) a = route[route.length - 1];
      else if (u < 0.78) a = polyAt(c.back, (u - 0.6) / 0.18);
      else a = route[0];
      tx = a[0];
      tz = a[1];
      mode = u < 0.12 ? 'idle' : u < 0.28 ? 'pick-up' : u > 0.5 && u < 0.6 ? 'pick-up' : u >= 0.78 ? 'pick-up' : 'walk';
      carrying = u >= 0.58 && u < 0.85;
    } else {
      var dirty = null;
      allSeats().forEach(function (q) { if (q.dirty > 0 && !dirty && at.indexOf(q.by) >= 0) dirty = q; });
      if (dirty) {
        tx = dirty.at[0];
        tz = dirty.at[1];
        mode = 'pick-up';
      }
    }
    var dx = tx - pose.x;
    var dz = tz - pose.z;
    var d = Math.hypot(dx, dz);
    var step = WAITER_V * dt;
    var walking = d > 0.05;
    var want = 0;
    if (walking) {
      want = Math.atan2(dx, dz);
      pose.x += d > step ? dx / d * step : dx;
      pose.z += d > step ? dz / d * step : dz;
    } else if (c && u > 0.5 && u < 0.6) want = Math.PI;

    var o = f.obj;
    o.position.set(pose.x, 0, pose.z);
    o.rotation.y += Math.atan2(Math.sin(want - o.rotation.y), Math.cos(want - o.rotation.y)) * Math.min(1, dt * 10);
    act(f, walking ? 'walk' : mode === 'pick-up' ? 'pick-up' : 'idle', 0.15);
    if (f.plate) f.plate.visible = carrying;
  });
  // a customer who found no seat tries again, a few times a second
  seatT -= dt;
  if (seatT > 0) return;
  seatT = 0.4;
  people.forEach(function (p) {
    if (!p.seatWait || !p.cust || p.cust.done || !p.cust.at) {
      p.seatWait = false;
      return;
    }
    seatTo(p, places.hall.tills[p.cust.at.i]);
  });
}

// paid: a bag instead of the basket (a garden shopper keeps its plant), and out the way it came
function done(p, t) {
  var o = p.f.obj.position;
  p.lane = null;
  p.hold = false;
  p.i = 1;
  // a diner leaves from the stool with nothing in its hands
  if (t.seats) {
    p.basket.visible = false;
    p.bag.visible = false;
    // having paid at the seat they finish their meal, as long as the sim keeps the seat
    if (p.seat && speed === 1) {
      p.seat.guest = p;
      p.seat.who = null;
      p.hold = true;
      p.linger = EAT_T * (0.8 + Math.random() * 0.4);
      return;
    }
    var from = p.seat && p.seat.appr;
    seatFree(p);
    leave(p, o.x, o.z, from);
    return;
  }
  if (t.k === 'garden') {
    act(t.cashier, 'idle', 0.3);
    p.path = [{ x: o.x, z: o.z }].concat(p.after(0));
    act(p.f, 'walk', 0.2);
    return;
  }
  p.basket.visible = false;
  p.bag.visible = true;
  if (t.k === 'lane') {
    act(t.cashier, 'idle', 0.3);
    leave(p, o.x, o.z);
  } else {
    var ei = entranceAt(o.x);
    var en = PLAN.entrances[ei];
    p.path = outPath(o.x, o.z, en).concat(p.after(ei));
    act(p.f, 'walk', 0.2);
  }
}

// paid while nobody watched it (at a test speed): straight out with the bag
function outWith(p) {
  var o = p.f.obj.position;
  p.basket.visible = false;
  p.bag.visible = !p.cust.garden;
  if (p.cust.garden) {
    p.path = [{ x: o.x, z: o.z }].concat(p.after(0));
    p.i = 1;
    act(p.f, 'walk', 0.2);
  } else leave(p, o.x, o.z);
}

// the lines stayed full: the basket goes back on the stack inside the doors and the shopper leaves without buying
function giveUp(p) {
  var o = p.f.obj.position;
  p.hold = false;
  p.lane = null;
  p.i = 1;
  say(p, tl(p.cust.empty ? 'tag.shelves_empty' : PLAN.bar ? 'tag.no_seat' : tk('tag.lines_too_long')));
  if (p.cust.garden) {
    if (!PLAN.run) p.plant.visible = false;
    p.path = [{ x: o.x, z: o.z }].concat(p.after(0));
  } else if (PLAN.bar) {
    leave(p, o.x, o.z);
  } else {
    var ei = entranceAt(o.x);
    var en = PLAN.entrances[ei];
    var stack = { x: en.basket[0] + 0.45, z: en.basket[1] + 0.1, wait: 0.7, act: 'pick-up', face: -Math.PI / 2, drop: true };
    var pts = [{ x: o.x, z: o.z }];
    if (!walkTo(pts, stack.x, stack.z)) pts.push({ x: o.x, z: PLAN.bank.exit });
    pts.push(stack);
    p.path = pts.concat([{ x: en.x, z: stack.z }, { x: en.x, z: SH.front + 0.4 }], p.after(ei));
  }
  act(p.f, 'walk', 0.2);
}

// what the sim tells the view about its shoppers; for a payment it returns where on screen the till is, if it shows
function shopperEvent(ev, c, t) {
  if (ev === 'in') return arrive(c);
  if (c.car) return driveEvent(ev, c, t);
  var p = c.p;
  if (!p || p.cust !== c) return null;
  if (ev === 'till') toTill(p);
  else if (ev === 'lost') giveUp(p);
  else if (ev === 'paid') {
    var tt = places.hall.tills[t.i];
    // the coin pops at the stool the customer paid at
    var at = p.seat ? [p.seat.plate.position.x, p.seat.plate.position.y + 0.1, p.seat.plate.position.z] : null;
    done(p, tt);
    return payPop(tt, at);
  }
  return null;
}

// the coin off the till, and where it is on screen if it shows
function payPop(tt, at) {
  var pt = at || tt.till;
  paid(pt, performance.now());
  toScreen(pt[0], pt[1] + 0.45, pt[2], sp);
  if (focus.dist < 45 && sp.z < 1 && sp.x > 20 && sp.x < cw - 20 && sp.y > IT + 20 && sp.y < ch - IB) return { x: sp.x, y: sp.y };
  return null;
}

// a few words over a shopper's head, or the name of an upgrade over the piece it added
var says = [];

function say(p, text) {
  if (says.filter(function (w) { return w.p; }).length > 2) return;
  var el = document.createElement('div');
  el.className = 'say';
  el.textContent = text;
  tagsEl.appendChild(el);
  says.push({ p: p, el: el, t0: performance.now(), len: 2200 });
}

function popName(x, z, text, id) {
  var el = document.createElement('div');
  el.className = 'say';
  el.textContent = text;
  tagsEl.appendChild(el);
  says.push({ at: [x, 1.0, z], id: id, el: el, t0: performance.now(), len: 2800 });
}

function saysStep(now) {
  for (var i = says.length - 1; i >= 0; i--) {
    var w = says[i];
    var u = (now - w.t0) / w.len;
    if (w.p) {
      var o = w.p.f.obj.position;
      toScreen(o.x, 1.7, o.z, sp);
    } else toScreen(w.at[0], w.at[1], w.at[2], sp);
    if (u >= 1 || w.p && !w.p.f.obj.visible || sp.z > 1) {
      w.el.remove();
      says.splice(i, 1);
      continue;
    }
    var hw = w.at ? w.el.offsetWidth / 2 + 6 : 0;
    var px = hw ? Math.max(hw, Math.min(cw - hw, sp.x)) : sp.x;
    w.el.style.transform = 'translate(' + Math.round(px) + 'px,' + Math.round(sp.y - u * 12) + 'px) translate(-50%,-100%)';
    w.el.style.opacity = u > 0.8 ? ((1 - u) * 5).toFixed(2) : '1';
  }
}

function spawnFrom(kind, c, n, cu) {
  // with every figure in use the shopper does not come in: nobody unseen stands in a line
  var p = pickShop() && (cu.reg && regPerson(cu.reg) || idlePerson());
  if (!p) {
    if (kind === 'car') leaveBay(c);
    gone(cu);
    return false;
  }
  var pts = [];
  var back;
  var ei;
  if (kind === 'car') {
    var b = c.bay;
    var ex = b.x + 0.5;
    ei = entranceAt(b.x);
    pts.push({ x: ex, z: b.z }, { x: ex, z: aisleOf(b) }, { x: SH.walks[ei], z: aisleOf(b) }, { x: SH.walks[ei], z: SH.lot[0] - 0.2 });
    // the bag goes in the trunk, at the end of the car that faces the aisle, and then the driver gets in
    var tz = b.z - b.nose * 0.85;
    back = function (e) {
      return [{ x: SH.walks[e], z: SH.lot[0] - 0.2 }, { x: SH.walks[e], z: aisleOf(b) }, { x: ex, z: aisleOf(b) }, { x: b.x, z: tz, wait: 1.4, act: 'pick-up', face: b.nose > 0 ? 0 : Math.PI, stow: true },
        { x: ex, z: tz }, { x: ex, z: b.z }];
    };
  } else if (kind === 'taxi') {
    var tx = SH.stand + (c && c.transit ? -1.1 : -0.4) + n * 0.5;
    ei = Math.floor(Math.random() * PLAN.entrances.length);
    pts.push({ x: tx, z: 10.9 }, { x: tx, z: WALK_N }, { x: SH.walks[ei], z: WALK_N }, { x: SH.walks[ei], z: SH.lot[0] - 0.2 });
    var gone2 = 16 + Math.random() * 4;
    back = function (e) { return [{ x: SH.walks[e], z: SH.lot[0] - 0.2 }, { x: SH.walks[e], z: WALK_N }, { x: (SH.walks[e] < 0 ? -1 : 1) * gone2, z: WALK_N }]; };
  } else {
    var sd = Math.random() < 0.5 ? -1 : 1;
    var south = Math.random() < 0.4;
    var wz = south ? WALK_S : WALK_N;
    var off = 18 + Math.random() * 4;
    var off2 = 18 + Math.random() * 4;
    ei = entranceAt(sd * off);
    pts.push({ x: sd * off, z: wz }, { x: SH.walks[ei], z: wz });
    if (south) pts.push({ x: SH.walks[ei], z: WALK_N });
    pts.push({ x: SH.walks[ei], z: SH.lot[0] - 0.2 });
    back = function (e) {
      var out = [{ x: SH.walks[e], z: SH.lot[0] - 0.2 }, { x: SH.walks[e], z: WALK_N }];
      if (south) out.push({ x: SH.walks[e], z: WALK_S });
      out.push({ x: (SH.walks[e] < 0 ? -1 : 1) * off2, z: wz });
      return out;
    };
  }
  storeRoute(pts, ei, cu);
  start(p, pts, { car: kind === 'car' ? c : null, cust: cu });
  cu.p = p;
  p.after = back;
  // the store opens with a few shoppers already inside: one past the baskets, one in an area, one on its way to pay
  if (seed > 0) {
    seed--;
    var k = 0;
    while (!pts[k].basket && !pts[k].door) k++;
    k = [pts.length - 2, Math.round((k + pts.length - 2) / 2), k][seed];
    p.i = k + 1;
    p.f.obj.position.set(pts[k].x, 0, pts[k].z);
    // a seeded spot can fall inside a wing room visit, where the basket is left at the door
    var vis = false;
    for (var j = 0; j <= k; j++) {
      if (pts[j].basket) vis = true;
      if (pts[j].drop) vis = false;
    }
    p.basket.visible = vis;
  }
  return true;
}

// A garden visitor only wants a plant: along the sidewalk, up the grass west of the lot (clear of the cars' exit),
// in through the gate to a flower display, and out again to pay at the garden's till by the gate
function gardenRoute(c) {
  var p = idlePerson();
  if (!p) {
    gone(c);
    return;
  }
  var sd = Math.random() < 0.5 ? -1 : 1;
  // the patio and the yard have their gate in the middle of the fence gap, the garden center's is off to one side
  var gx = PLAN.patio || PLAN.yard || PLAN.run || PLAN.play ? SH.garden.rect[0] + (SH.garden.rect[1] - SH.garden.rect[0]) / 2 : SH.garden.gate;
  var rows = (PLAN.svc ? [0.7, 1.3, 1.9] : [0.86, 2.26, 3.66]).map(function (o) { return SH.garden.rect[3] - o; }).slice(0, Math.min(3, S.pl.garden));
  var z = rows[Math.floor(Math.random() * rows.length)];
  var west = Math.random() < 0.5;
  var ex = sd * (16 + Math.random() * 4) - 2;
  var lane = SH.garden.lane;
  // the tent yard's visitors walk on to a tent, a campfire or the pond's edge instead of stopping on the grass by the gate
  var stops = (PLAN.camp || PLAN.porch || PLAN.loading) && SH.garden.stops;
  var stop = stops && stops[Math.floor(Math.random() * Math.min(stops.length, Math.max(1, S.pl.garden)))];
  var pts = [{ x: ex, z: WALK_N }, { x: lane, z: WALK_N }, { x: lane, z: SH.lot[0] + 0.3 }, { x: gx, z: SH.lot[0] - 0.1 }, { x: gx, z: z + 0.7 }];
  // under a canopy the visitor walks along the yard's south edge to the bay's middle and in between its posts
  if (stop && PLAN.loading) pts.push({ x: stop[0], z: z + 0.7 });
  pts.push(stop ? { x: stop[0], z: stop[1], wait: 1.8, act: 'pick-up', face: stop[2], plant: false }
      : { x: gx, z: z, wait: 1.8, act: 'pick-up', face: west ? -Math.PI / 2 : Math.PI / 2, plant: !(PLAN.run || PLAN.play) });
  if (stop && PLAN.loading) pts.push({ x: stop[0], z: z + 0.7 });
  pts.push({ x: gx, z: SH.garden.rect[3] + 0.45, pick: true });
  start(p, pts, { cust: c });
  // a visitor to the dog run walks in with the dog beside them and leaves with it
  if (PLAN.run) p.plant.visible = true;
  c.p = p;
  var out = [{ x: gx, z: SH.lot[0] - 0.1 }, { x: lane, z: SH.lot[0] + 0.3 }, { x: lane, z: WALK_N }, { x: ex, z: WALK_N }];
  p.after = function () { return out; };
}

function crowdStep(dt) {
  passT -= dt;
  if (passT <= 0) {
    var p = spare() > 8 && idlePerson();
    if (p) {
      var sd = Math.random() < 0.5 ? -1 : 1;
      var wz = Math.random() < 0.5 ? WALK_N : WALK_S;
      start(p, [{ x: sd * (STREET - 2), z: wz + (Math.random() - 0.5) * 0.3 }, { x: -sd * (STREET - 2), z: wz }]);
    }
    passT = 3 + Math.random() * 3;
  }
  people.forEach(function (p) {
    if (p.lane) {
      if (p.f.mixer) p.f.mixer.update(dt);
      queueStep(p, dt);
      return;
    }
    if (p.hold) {
      if (p.f.mixer) p.f.mixer.update(dt);
      return;
    }
    if (!p.path) return;
    var o = p.f.obj;
    heatAt(o.position.x, o.position.z, dt);
    var far = Math.abs(o.position.x) > 26;
    var run = 1 + 0.9 * saleK;
    if (p.f.mixer && !far) p.f.mixer.update(dt * run);
    if (p.wait > 0) {
      p.wait -= dt;
      if (p.wait <= 0) {
        act(p.f, 'walk', 0.2);
        if (p.stow) {
          p.stow = false;
          p.bag.visible = false;
        }
      }
      return;
    }
    var q = p.path[p.i];
    var dx = q.x - o.position.x;
    var dz = q.z - o.position.z;
    var d = Math.hypot(dx, dz);
    var step = p.speed * dt * (far ? 2.5 : 1) * run;
    if (d > 0.001) {
      var want = Math.atan2(dx, dz);
      var da = Math.atan2(Math.sin(want - o.rotation.y), Math.cos(want - o.rotation.y));
      o.rotation.y += da * Math.min(1, dt * 10);
    }
    if (d > step) {
      o.position.x += dx / d * step;
      o.position.z += dz / d * step;
      return;
    }
    o.position.x = q.x;
    o.position.z = q.z;
    p.i++;
    if (q.wait && (!q.stow || p.bag.visible)) {
      p.wait = q.wait;
      p.stow = !!q.stow;
      if (q.face !== undefined) o.rotation.y = q.face;
      act(p.f, q.act || 'idle', 0.2);
    }
    if (q.basket) p.basket.visible = true;
    if (q.drop) p.basket.visible = false;
    if (q.plant) p.plant.visible = true;
    if (q.pick) {
      front(p);
      return;
    }
    // standing at a self checkout, or out of the aisle waiting for room in a line
    if (q.stop) {
      p.path = null;
      p.hold = true;
      o.rotation.y = q.face;
      act(p.f, q.act || 'idle', 0.2);
      if (q.here) p.cust.here = true;
      return;
    }
    if (p.i >= p.path.length) {
      p.path = null;
      p.cust = null;
      o.visible = false;
      if (p.car) leaveBay(p.car);
    }
  });
}

// Now and then a janitor comes out of a stock door, walks to a spot where shoppers stand, sets down a wet floor sign and
// mops for a few seconds before heading back. Nothing the sim knows about
var JAN = 'shop/character-employee@5,3>12,3';
var jan = null;
var janT = 40;
var janM = new THREE.MeshBasicMaterial({ color: 0x9fd0ff, transparent: true, opacity: 0.35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });

function janitorUp() {
  var f = crew(JAN, 'walk');
  f.obj.visible = false;
  root.add(f.obj);
  var mop = new THREE.Group();
  mop.add(new THREE.Mesh(mergeGeometries([
    tinted(new THREE.CylinderGeometry(0.014, 0.014, 0.5, 5).translate(0, 0.25, 0).rotateX(-0.25), 0xb08a5a, 0, 0, 0, 1, 1, 1),
    tinted(new THREE.BoxGeometry(0.18, 0.04, 0.09), 0xc9d3dd, 0, 0.02, 0.01, 1, 1, 1)
  ], false), vcMat));
  mop.position.set(0.22, 0, 0.3);
  mop.visible = false;
  f.obj.add(mop);
  var sign = new THREE.Mesh(mergeGeometries([
    tinted(new THREE.BoxGeometry(0.2, 0.3, 0.012).translate(0, 0.15, 0).rotateX(-0.3).translate(0, 0, 0.089), 0xf5c518, 0, 0, 0, 1, 1, 1),
    tinted(new THREE.BoxGeometry(0.2, 0.3, 0.012).translate(0, 0.15, 0).rotateX(0.3).translate(0, 0, -0.089), 0xf5c518, 0, 0, 0, 1, 1, 1),
    tinted(new THREE.BoxGeometry(0.14, 0.06, 0.016).translate(0, 0.17, 0).rotateX(-0.3).translate(0, 0, 0.075), 0x2a2a30, 0, 0, 0, 1, 1, 1)
  ], false), vcMat);
  sign.visible = false;
  root.add(sign);
  var wet = new THREE.Mesh(new THREE.CircleGeometry(0.6, 16).rotateX(-Math.PI / 2), janM);
  wet.position.y = 0.04;
  wet.renderOrder = 1;
  wet.visible = false;
  root.add(wet);
  jan = { f: f, mop: mop, sign: sign, wet: wet, st: 0, path: null, i: 0, t: 0 };
}

// walks the path at a person's pace; true on the last point
function janWalk(dt) {
  var o = jan.f.obj;
  var q = jan.path[jan.i];
  var dx = q.x - o.position.x;
  var dz = q.z - o.position.z;
  var d = Math.hypot(dx, dz);
  var step = 0.95 * dt;
  if (d > 0.001) {
    var want = Math.atan2(dx, dz);
    o.rotation.y += Math.atan2(Math.sin(want - o.rotation.y), Math.cos(want - o.rotation.y)) * Math.min(1, dt * 8);
  }
  if (d > step) {
    o.position.x += dx / d * step;
    o.position.z += dz / d * step;
    return false;
  }
  o.position.x = q.x;
  o.position.z = q.z;
  jan.i++;
  return jan.i >= jan.path.length;
}

function janGo(pts) {
  jan.path = pts;
  jan.i = 1;
  act(jan.f, 'walk', 0.2);
}

// The busser of a restaurant comes out of the kitchen when a seat has been left with its plate and clears it, then the next one,
// and goes back in when there are none
var BUSSER = 'shop/character-employee@5,3>9,2';
var busser = null;

function busHome(x) {
  var B = PLAN.bar;
  var px = B.pass.reduce(function (a, v) { return Math.abs(v - x) < Math.abs(a - x) ? v : a; });
  return [px, B.passz + 0.35];
}

function busserStep(dt) {
  if (!ready || !PLAN.busser) return;
  if (!busser) {
    var f = crew(BUSSER, 'walk');
    f.obj.visible = false;
    root.add(f.obj);
    busser = { f: f, st: 0, path: null, i: 0, t: 0, seat: null };
  }
  var b = busser;
  var o = b.f.obj;
  if (b.st === 0) {
    if (speed !== 1 || shut()) return;
    var q = null;
    allSeats().forEach(function (s) { if (!q && s.dirty > 0 && s.plate.visible && !s.guest && !s.who) q = s; });
    if (!q) return;
    // he comes through the pass nearest the seat
    var home = busHome(q.at[0]);
    var r = route(home[0], home[1], q.at[0], q.at[1]);
    if (!r) return;
    o.position.set(home[0], 0, home[1]);
    o.visible = true;
    b.seat = q;
    b.path = [{ x: home[0], z: home[1] }].concat(r);
    b.i = 1;
    b.st = 1;
    act(b.f, 'walk', 0.2);
  }
  if (b.f.mixer) b.f.mixer.update(dt);
  if (b.st === 2) {
    b.t -= dt;
    if (b.t > 0) return;
    // the seat is cleared; the next dirty one nearby, or back to the kitchen
    if (b.seat.plate.visible) b.seat.dirty = 0.01;
    var nx = null;
    allSeats().forEach(function (s) {
      if (s.dirty > 0 && s.plate.visible && !s.guest && !s.who && s !== b.seat && Math.hypot(s.at[0] - o.position.x, s.at[1] - o.position.z) < 9 && (!nx || Math.hypot(s.at[0] - o.position.x, s.at[1] - o.position.z) < Math.hypot(nx.at[0] - o.position.x, nx.at[1] - o.position.z))) nx = s;
    });
    var tgt = nx ? nx.at : busHome(o.position.x);
    var rr = route(o.position.x, o.position.z, tgt[0], tgt[1]);
    if (!rr) rr = [{ x: tgt[0], z: tgt[1] }];
    b.seat = nx;
    b.path = [{ x: o.position.x, z: o.position.z }].concat(rr);
    b.i = 1;
    b.st = nx ? 1 : 3;
    act(b.f, 'walk', 0.2);
    return;
  }
  if (!b.path) return;
  var p = b.path[b.i];
  var dx = p.x - o.position.x;
  var dz = p.z - o.position.z;
  var d = Math.hypot(dx, dz);
  var step = 1.0 * dt;
  if (d > 0.001) o.rotation.y += Math.atan2(Math.sin(Math.atan2(dx, dz) - o.rotation.y), Math.cos(Math.atan2(dx, dz) - o.rotation.y)) * Math.min(1, dt * 8);
  if (d > step) {
    o.position.x += dx / d * step;
    o.position.z += dz / d * step;
    return;
  }
  o.position.x = p.x;
  o.position.z = p.z;
  if (++b.i < b.path.length) return;
  b.path = null;
  if (b.st === 1) {
    b.st = 2;
    b.t = 1.6;
    act(b.f, 'pick-up', 0.2);
  } else {
    o.visible = false;
    b.st = 0;
  }
}

// where shoppers have walked, in cells of 2 m: the cleaner goes where the traffic has been
var heat = {};
function heatKey(x, z) {
  return (Math.round(x / 2) + 100) * 1000 + Math.round(z / 2) + 100;
}
function heatAt(x, z, dt) {
  var k = heatKey(x, z);
  heat[k] = (heat[k] || 0) + dt;
}

// one cleaner in the day, and a second one with the closing crew once the store is shut
var janList = [null, null];
var janTs = [40, 70];
function janitorStep(dt) {
  janOne(0, dt);
  if (shut() || (janList[1] && janList[1].st !== 0)) janOne(1, dt);
}

function janOne(n, dt) {
  jan = janList[n];
  janT = janTs[n];
  janBody(dt);
  janList[n] = jan;
  janTs[n] = janT;
}

function janBody(dt) {
  if (!ready) return;
  if (!jan) {
    janT -= shut() ? dt * 5 : dt;
    if (janT > 0) return;
    janitorUp();
    jan.t = 0;
  }
  var f = jan.f;
  if (jan.st === 0) {
    // the night cleaner works more
    jan.t -= shut() ? dt * 5 : dt;
    if (jan.t > 0 || speed !== 1) return;
    var spots = [];
    order.forEach(function (id) {
      if (has(id)) lookable(shops[id]).forEach(function (pc) { spotsOf(pc).forEach(function (q) { spots.push(q); }); });
    });
    var door = PLAN.doors[Math.floor(Math.random() * PLAN.doors.length)];
    // the spots are weighted by the traffic that has passed them since the last round
    var wts = spots.map(function (q) { return 0.3 + (heat[heatKey(q.at[0], q.at[1])] || 0); });
    var wsum = wts.reduce(function (a, b) { return a + b; }, 0) * Math.random();
    var pick = 0;
    while (pick < spots.length - 1 && (wsum -= wts[pick]) > 0) pick++;
    var sp = spots.length ? spots[pick] : null;
    if (sp) heat[heatKey(sp.at[0], sp.at[1])] = 0;
    Object.keys(heat).forEach(function (k) { heat[k] *= 0.8; });
    var r = sp && route(door, SH.back + 0.6, sp.at[0], sp.at[1]);
    if (!r) {
      jan.t = 15;
      return;
    }
    f.obj.position.set(door, 0, SH.back + 0.6);
    f.obj.rotation.y = 0;
    f.obj.visible = true;
    // he mops with his back to the fixture, so the sign and the patch land in the aisle
    jan.face = sp.face + Math.PI;
    janGo([{ x: door, z: SH.back + 0.6 }].concat(r));
    jan.st = 1;
  } else if (jan.st === 1) {
    if (f.mixer) f.mixer.update(dt);
    if (!janWalk(dt)) return;
    // the sign goes down beside the spot, the wet patch in front of it
    var o = f.obj.position;
    f.obj.rotation.y = jan.face;
    var sx = Math.sin(jan.face);
    var sz = Math.cos(jan.face);
    var put = [[0.7, 0.3], [0.7, -0.3], [0.45, 0.4], [0.45, -0.4]].filter(function (q) { return free(o.x + sx * q[0] + sz * q[1], o.z + sz * q[0] - sx * q[1]); })[0] || [0.7, 0.3];
    jan.sign.position.set(o.x + sx * put[0] + sz * put[1], 0, o.z + sz * put[0] - sx * put[1]);
    jan.sign.rotation.y = jan.face;
    jan.wet.position.set(o.x + sx * 0.4, 0.04, o.z + sz * 0.4);
    // no standing sign: the wet patch and the mop say it
    jan.wet.visible = jan.mop.visible = true;
    janM.opacity = 0.35;
    act(f, 'pick-up', 0.2);
    jan.t = 0;
    jan.st = 2;
  } else if (jan.st === 2) {
    if (f.mixer) f.mixer.update(dt);
    jan.t += dt;
    jan.mop.rotation.y = Math.sin(jan.t * 4.5) * 0.7;
    if (jan.t < 7) return;
    jan.sign.visible = jan.wet.visible = jan.mop.visible = false;
    var p = f.obj.position;
    var door2 = PLAN.doors.reduce(function (a, d) { return Math.abs(d - p.x) < Math.abs(a - p.x) ? d : a; });
    var back = route(p.x, p.z, door2, SH.back + 0.6);
    janGo([{ x: p.x, z: p.z }].concat(back || [{ x: door2, z: SH.back + 0.6 }]));
    jan.st = 3;
  } else {
    if (f.mixer) f.mixer.update(dt);
    if (!janWalk(dt)) return;
    f.obj.visible = false;
    jan.st = 0;
    jan.t = 60 + Math.random() * 60;
  }
}

function janitorReset() {
  heat = {};
  if (busser) {
    busser.f.obj.visible = false;
    busser.st = 0;
    busser.path = null;
    busser.seat = null;
  }
  janList.forEach(function (j) {
    if (!j) return;
    j.f.obj.visible = j.sign.visible = j.wet.visible = j.mop.visible = false;
    j.st = 0;
    j.t = 40;
  });
}

// Things to tap: a golden cart, a dropped wallet or a VIP with a crown, put on the floor near where the camera looks. The
// sim says when one shows up and what a tap pays; here it is only drawn, with a marker that stays on screen
var gv = null;
var goldMat = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x4a3300 });
var sparkMat = new THREE.MeshBasicMaterial({ color: 0xffd23a, map: fade(), transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending });
var markEl;
var GIFT_R = 48;
var TILL_R = 24;
var HALL_R = 70;
var GIFT_K = { cart: 1.5, wallet: 1.9, vip: 1.12 };

function wheel(x, z) {
  return tinted(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 8).rotateZ(Math.PI / 2), 0x4a3a20, x, 0.07, z, 1, 1, 1);
}

function giftUp() {
  var cart = new THREE.Mesh(mergeGeometries([
    tinted(new THREE.BoxGeometry(0.5, 0.26, 0.62), 0xffc928, 0, 0.5, 0, 1, 1, 1),
    tinted(new THREE.BoxGeometry(0.54, 0.04, 0.04), 0xfff0a0, 0, 0.64, 0.3, 1, 1, 1),
    tinted(new THREE.BoxGeometry(0.46, 0.04, 0.5), 0xb8860b, 0, 0.34, 0, 1, 1, 1),
    tinted(new THREE.BoxGeometry(0.04, 0.3, 0.04), 0xfff0a0, -0.22, 0.75, -0.3, 1, 1, 1),
    tinted(new THREE.BoxGeometry(0.04, 0.3, 0.04), 0xfff0a0, 0.22, 0.75, -0.3, 1, 1, 1),
    tinted(new THREE.BoxGeometry(0.5, 0.04, 0.04), 0xfff0a0, 0, 0.9, -0.3, 1, 1, 1),
    wheel(-0.22, 0.22), wheel(0.22, 0.22), wheel(-0.22, -0.22), wheel(0.22, -0.22)
  ], false), goldMat);
  var wallet = new THREE.Mesh(mergeGeometries([
    tinted(new THREE.BoxGeometry(0.34, 0.05, 0.24), 0x8a4b22, 0, 0.03, 0, 1, 1, 1),
    tinted(new THREE.BoxGeometry(0.34, 0.02, 0.12), 0xa65e2e, 0, 0.065, -0.06, 1, 1, 1),
    tinted(new THREE.BoxGeometry(0.07, 0.03, 0.05), 0xffd23a, 0, 0.075, 0.02, 1, 1, 1)
  ], false), goldMat);
  var vip = figure(FOLK[3], 'walk');
  figs.push(vip.obj);
  var crown = new THREE.Mesh(mergeGeometries([
    tinted(new THREE.CylinderGeometry(0.1, 0.085, 0.06, 8), 0xffc928, 0, 0, 0, 1, 1, 1),
    tinted(new THREE.ConeGeometry(0.03, 0.09, 4), 0xffc928, -0.07, 0.07, 0, 1, 1, 1),
    tinted(new THREE.ConeGeometry(0.03, 0.11, 4), 0xffc928, 0, 0.08, 0, 1, 1, 1),
    tinted(new THREE.ConeGeometry(0.03, 0.09, 4), 0xffc928, 0.07, 0.07, 0, 1, 1, 1)
  ], false), goldMat);
  crown.position.set(0, 0.92, 0);
  crown.scale.setScalar(1.6);
  vip.obj.add(crown);
  var glow = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5).rotateX(-Math.PI / 2), sparkMat);
  glow.position.y = 0.06;
  glow.renderOrder = 2;
  [cart, wallet, vip.obj, glow].forEach(function (o) {
    o.visible = false;
    root.add(o);
  });
  gv = { cart: cart, wallet: wallet, vip: vip, glow: glow, on: false, obj: null, path: null, i: 0, kind: '', jack: false, k: 1, out: 0, x: 0, z: 0 };
}

function giftStart(kind, jack) {
  if (!ready) return;
  if (!gv) giftUp();
  var spots = [];
  order.forEach(function (id) {
    if (has(id)) lookable(shops[id]).forEach(function (pc) { spotsOf(pc).forEach(function (q) { spots.push(q.at); }); });
  });
  if (!spots.length) return;
  spots.sort(function (a, b) { return Math.hypot(a[0] - focus.x, a[1] - focus.z) - Math.hypot(b[0] - focus.x, b[1] - focus.z); });
  var a = spots[Math.floor(Math.random() * Math.min(6, spots.length))];
  gv.kind = kind;
  gv.jack = !!jack;
  gv.k = GIFT_K[kind] * (jack ? 1.5 : 1);
  markEl.classList.toggle('jack', gv.jack);
  gv.cart.visible = gv.wallet.visible = gv.vip.obj.visible = false;
  gv.obj = kind === 'cart' ? gv.cart : kind === 'wallet' ? gv.wallet : gv.vip.obj;
  gv.path = null;
  if (kind !== 'wallet') {
    var far = spots.filter(function (q) { var d = Math.hypot(q[0] - a[0], q[1] - a[1]); return d > 3 && d < 9; });
    var b = far[Math.floor(Math.random() * far.length)];
    var r = b && route(a[0], a[1], b[0], b[1]);
    if (r) {
      gv.path = [{ x: a[0], z: a[1] }].concat(r);
      if (kind === 'vip') gv.path = gv.path.concat(gv.path.slice(0, -1).reverse());
      gv.i = 1;
    }
  }
  gv.obj.position.set(a[0], 0, a[1]);
  gv.obj.rotation.y = Math.random() * 6.28;
  gv.obj.scale.setScalar(gv.k);
  gv.obj.visible = gv.glow.visible = true;
  if (kind === 'vip') act(gv.vip, 'walk', 0);
  gv.on = true;
  gv.out = 0;
  gv.x = a[0];
  gv.z = a[1];
  markEl.hidden = false;
}

function giftHide() {
  if (!gv) return;
  gv.on = false;
  gv.cart.visible = gv.wallet.visible = gv.vip.obj.visible = gv.glow.visible = false;
  markEl.hidden = true;
}

function giftStep(dt, now) {
  if (!gv || !gv.on) return;
  var o = gv.obj;
  if (gv.out) {
    var u = (now - gv.out) / 350;
    if (u >= 1) return giftHide();
    o.scale.setScalar(gv.k * (1 - u));
  }
  if (gv.path) {
    var q = gv.path[gv.i];
    var dx = q.x - o.position.x;
    var dz = q.z - o.position.z;
    var d = Math.hypot(dx, dz);
    var step = (gv.kind === 'vip' ? 0.8 : 1.4) * dt;
    if (d > 0.001) {
      var want = Math.atan2(dx, dz);
      o.rotation.y += Math.atan2(Math.sin(want - o.rotation.y), Math.cos(want - o.rotation.y)) * Math.min(1, dt * 8);
    }
    if (d > step) {
      o.position.x += dx / d * step;
      o.position.z += dz / d * step;
    } else {
      o.position.x = q.x;
      o.position.z = q.z;
      if (++gv.i >= gv.path.length) {
        if (gv.kind === 'vip') gv.i = 1;
        else gv.path = null;
      }
    }
    if (gv.kind === 'vip' && gv.vip.mixer) gv.vip.mixer.update(dt);
  }
  if (gv.kind === 'wallet' && !calm()) o.rotation.y += dt * 0.8;
  o.position.y = gv.kind === 'vip' || calm() ? 0 : Math.abs(Math.sin(now / 260)) * 0.07;
  gv.glow.position.x = o.position.x;
  gv.glow.position.z = o.position.z;
  sparkMat.opacity = calm() ? 0.7 : 0.55 + 0.3 * Math.sin(now / 170);
  gv.glow.scale.setScalar((gv.kind === 'vip' ? 1.5 : 1.1) * (gv.jack ? 1.7 : 1) * (calm() ? 1 : 1 + 0.12 * Math.sin(now / 230)));
  gv.x = o.position.x;
  gv.z = o.position.z;
  toScreen(o.position.x, 1.5, o.position.z, sp);
  // the marker only shows while the gift is on screen
  var seen = !gv.out && sp.z < 1 && sp.x > 16 && sp.x < cw - 16 && sp.y - 30 > IT + 16 && sp.y < ch - IB;
  if (markEl.hidden === seen) markEl.hidden = !seen;
  if (seen) markEl.style.transform = 'translate(' + Math.round(sp.x) + 'px,' + Math.round(sp.y - 30 - (calm() ? 0 : Math.abs(Math.sin(now / 240)) * 10)) + 'px) translate(-50%,-50%)';
}

// where the gift is on screen, or null when it is not there to be tapped
function giftScreen() {
  if (!gv || !gv.on || gv.out) return null;
  toScreen(gv.x, 0.5, gv.z, sp);
  return { x: sp.x, y: sp.y };
}

function giftTaken() {
  var at = giftScreen();
  if (!at) return null;
  gv.out = performance.now();
  markEl.hidden = true;
  return at;
}

function giftLeaves() {
  if (gv && gv.on && !gv.out) {
    gv.out = performance.now();
    markEl.hidden = true;
  }
}

// Rush events: a tour bus that stops in the street and lets its crowd out, or a banner over each entrance for a flash
// sale. The extra shoppers come from the sim; this only dresses the street and the doors
var busC = null;
var busGeos = {};
var carRush = false;
var saleBan = null;
var banGeo;
var banMat;

// one banner over each entrance of the store on screen
function placeBanners() {
  if (!saleBan) return;
  while (saleBan.length < PLAN.entrances.length) {
    var m = new THREE.Mesh(banGeo, banMat);
    m.visible = false;
    root.add(m);
    saleBan.push(m);
  }
  saleBan.forEach(function (m, i) {
    var en = PLAN.entrances[i];
    m.userData.off = !en;
    if (en) m.position.set(en.x, 2.7, SH.front);
    else m.visible = false;
  });
}

function busStopped() {
  return !!busC && !!busC.docked && busC.wait > 0 && cars.indexOf(busC) >= 0;
}

// a coach or a city bus, its body in one colour
function busUp(body) {
  body = body || 0xe8553a;
  if (!busGeos[body]) {
    busGeos[body] = mergeGeometries([
      tinted(new THREE.BoxGeometry(1.05, 0.7, 3.6), body, 0, 0.58, 0, 1, 1, 1),
      tinted(new THREE.BoxGeometry(1.07, 0.24, 3.2), 0x24323f, 0, 0.82, -0.05, 1, 1, 1),
      tinted(new THREE.BoxGeometry(1.1, 0.07, 3.62), 0xf6f0e0, 0, 0.5, 0, 1, 1, 1),
      tinted(new THREE.BoxGeometry(0.96, 0.05, 3.5), 0xf6f0e0, 0, 0.96, 0, 1, 1, 1),
      tinted(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 10).rotateZ(Math.PI / 2), 0x23232b, -0.5, 0.2, 1.15, 1, 1, 1),
      tinted(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 10).rotateZ(Math.PI / 2), 0x23232b, 0.5, 0.2, 1.15, 1, 1, 1),
      tinted(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 10).rotateZ(Math.PI / 2), 0x23232b, -0.5, 0.2, -1.15, 1, 1, 1),
      tinted(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 10).rotateZ(Math.PI / 2), 0x23232b, 0.5, 0.2, -1.15, 1, 1, 1)
    ], false);
  }
  var g = new THREE.Group();
  g.add(new THREE.Mesh(busGeos[body], vcMat));
  return g;
}

// pooled sale tags and the light plane, made on the first sale
var SALE_N = 8;
var SALE_TXT = [['sign.sale', '#e03a2e', '#ffd84a'], ['sign.half_off', '#ffd84a', '#c42a1e'], ['sign.hot_deal', '#e03a2e', '#fff'], ['sign.two_for_one', '#2b7de0', '#ffe14d']];
var saleS = null;
var saleFlash = null;
var saleK = 0;
var saleT = 0;
var mad = false;

function saleUp() {
  var c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  var x = c.getContext('2d');
  x.fillStyle = '#e03a2e';
  x.fillRect(0, 0, 256, 64);
  x.fillStyle = '#ffd84a';
  for (var i = 0; i < 16; i++) x.fillRect(i * 16 + 4, 0, 8, 6);
  x.fillStyle = '#fff';
  var flash = tl('sign.flash_sale');
  x.font = 'bold 33px ' + FONT_PLAIN;
  for (var fz = 33; fz > 16 && x.measureText(flash).width > 236; fz -= 2) x.font = 'bold ' + fz + 'px ' + FONT_PLAIN;
  dir(x);
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(flash, 128, 36, 236);
  banMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) });
  banGeo = new THREE.PlaneGeometry(3.2, 0.8);
  saleBan = [];
  placeBanners();
  var mats = SALE_TXT.map(function (t) {
    var tc = document.createElement('canvas');
    tc.width = 256;
    tc.height = 128;
    var g = tc.getContext('2d');
    rr(g, 6, 6, 244, 116, 26);
    g.fillStyle = t[1];
    g.fill();
    g.lineWidth = 8;
    g.strokeStyle = '#fff';
    g.stroke();
    g.fillStyle = t[2];
    dir(g);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    var offer = tl(t[0]);
    fitFont(g, [offer], 210, 70);
    g.fillText(offer, 128, 68, 210);
    var tex = new THREE.CanvasTexture(tc);
    tex.colorSpace = THREE.SRGBColorSpace;
    return new THREE.SpriteMaterial({ map: tex, depthWrite: false });
  });
  saleS = [];
  for (var k = 0; k < SALE_N; k++) {
    var sp2 = new THREE.Sprite(mats[k % mats.length]);
    sp2.visible = false;
    sp2.renderOrder = 6;
    root.add(sp2);
    saleS.push({ s: sp2, t0: 0, life: 0, x: 0, z: 0, id: '' });
  }
  saleFlash = new THREE.Mesh(wash.geometry, new THREE.MeshBasicMaterial({ color: 0xff2a1a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  saleFlash.position.copy(wash.position);
  saleFlash.position.y = 0.12;
  saleFlash.renderOrder = 3;
  saleFlash.visible = false;
  root.add(saleFlash);
}

function frenzyStep(dt, now) {
  mad = !!rush && rush.kind === 'sale';
  if (!saleS) return;
  saleK = Math.max(0, Math.min(1, saleK + (mad ? 2 : -2) * dt));
  saleFlash.visible = saleK > 0.01;
  if (saleFlash.visible) {
    // slow on purpose: about 1 Hz brightness, and the colour eases between red and yellow
    var w = 0.5 + 0.5 * Math.sin(now * 0.0063);
    saleFlash.material.color.setHex(0xff2a1a).lerp(fxC.setHex(0xffc01a), 0.5 + 0.5 * Math.sin(now * 0.0031));
    saleFlash.material.opacity = calm() ? 0 : 0.2 * saleK * (0.4 + 0.6 * w) * (0.35 + 0.65 * daylight());
  }
  saleBan.forEach(function (m) { m.scale.setScalar(calm() ? 1.06 : 1.06 + Math.sin(now * 0.0063) * 0.07); });
  saleT -= dt;
  var ids = null;
  for (var i = 0; i < saleS.length; i++) {
    var e = saleS[i];
    var u = (now - e.t0) / e.life;
    if (e.s.visible && u >= 1) e.s.visible = false;
    if (e.s.visible) {
      var pop = u < 0.15 ? u / 0.15 * 1.25 : 1.25 - Math.min(0.25, (u - 0.15) * 1.5);
      var out = u > 0.85 ? (1 - u) / 0.15 : 1;
      if (calm()) pop = 1;
      e.s.scale.set(2.2 * pop * out, 1.1 * pop * out, 1);
      e.s.position.set(e.x, 2.6 + (calm() ? 0 : Math.sin(now * 0.006 + i) * 0.08 + u * 0.4), e.z);
    } else if (mad && saleT <= 0) {
      // the ones near what the player is looking at, so the signs are seen
      ids = ids || order.filter(function (id) { return has(id) && Math.hypot(shops[id].cx - focus.x, shops[id].cz - focus.z) < focus.dist * 0.7; });
      if (!ids.length) continue;
      var sh = shops[ids[Math.floor(Math.random() * ids.length)]];
      e.x = sh.cx + (Math.random() - 0.5) * 2;
      e.z = sh.cz + (Math.random() - 0.5) * 2;
      e.t0 = now;
      e.life = 1800 + Math.random() * 1400;
      e.s.visible = true;
      saleT = 0.25 + Math.random() * 0.25;
      if (Math.random() < 0.6) burst(sh.id, 0, 14);
    }
  }
}

function rushStart(kind) {
  if (!ready) return;
  var type = PLAN.type || 'super';
  if (kind === 'bus' && type !== 'diner') {
    // a flyer sale fills the lot at the supercenter, a contractors' crew brings its trucks to the hardware store
    carRush = true;
    if (type === 'super') {
      if (!saleBan) saleUp();
      saleBan.forEach(function (m) { m.visible = !m.userData.off; });
    }
  } else if (kind === 'bus') {
    busC = addCar(busUp([0xe8553a, 0x2e6fd0, 0x3a9a5b][Math.floor(Math.random() * 3)]), [{ x: STREET, z: LANE_W }, { x: SH.busX, z: LANE_W, stop: 20, bus: true, lane: -1 }, { x: -STREET, z: LANE_W, lane: -1 }], 'bus', { lane: -1, bus: true });
    var sh = busC.o.children[busC.o.children.length - 1];
    sh.scale.set(1.4, 2.6, 1);
  } else {
    if (!saleBan) saleUp();
    saleBan.forEach(function (m) { m.visible = !m.userData.off; });
  }
}

// the sale is over, or the store was reset: the banners come down and a bus still on the way drives past without stopping
function rushEnd() {
  carRush = false;
  if (saleBan) saleBan.forEach(function (m) { m.visible = false; });
  if (busC && cars.indexOf(busC) >= 0 && !busC.docked) {
    delete busC.path[1].stop;
    delete busC.path[1].bus;
  }
  busC = null;
}

function tillScreen(i) {
  var t = places.hall.tills[i];
  if (!t) return null;
  toScreen(t.till[0], t.till[1] + 0.3, t.till[2], sp);
  return { x: sp.x, y: sp.y };
}

// an associate walks the area, stopping at a piece now and then to put goods out
function staffStep(s, h, dt) {
  var o = h.f.obj;
  if (h.away && h.away.st === 1) {
    awayStep(h, dt);
    if (h.away) return;
  }
  if (h.f.mixer) h.f.mixer.update(dt);
  if (!h.path) {
    if (!free(o.x, o.z)) {
      var c = nearFree(o.x, o.z);
      if (c >= 0) o.position.set(NX0 + (c % NX + 0.5) * NC, 0, NZ0 + (((c / NX) | 0) + 0.5) * NC);
    }
    // a clerk covering for one on break works that area
    var pcs = lookable(h.cover && h.cover.open ? h.cover : s);
    if (!pcs.length) return;
    var sps = spotsOf(pcs[Math.floor(Math.random() * pcs.length)]);
    if (!sps.length) return;
    var sp = sps[Math.floor(Math.random() * sps.length)];
    var r = route(o.position.x, o.position.z, sp.at[0], sp.at[1]);
    if (!r) return;
    r[r.length - 1].wait = 2.5;
    r[r.length - 1].face = sp.face;
    h.path = [{ x: o.position.x, z: o.position.z }].concat(r);
    h.i = 1;
    act(h.f, 'walk', 0.2);
  }
  if (h.wait > 0) {
    h.wait -= dt;
    if (h.wait <= 0) h.path = null;
    return;
  }
  var q = h.path[h.i];
  var dx = q.x - o.position.x;
  var dz = q.z - o.position.z;
  var d = Math.hypot(dx, dz);
  var step = 0.9 * dt;
  if (d > 0.001) o.rotation.y = Math.atan2(dx, dz);
  if (d > step) {
    o.position.x += dx / d * step;
    o.position.z += dz / d * step;
    return;
  }
  o.position.x = q.x;
  o.position.z = q.z;
  h.i++;
  if (q.exit) {
    // through the stock door: on break, at the end of the shift or gone home for the night
    h.path = null;
    o.visible = false;
    h.away.st = 1;
    return;
  }
  if (q.wait) {
    h.wait = q.wait;
    o.rotation.y = q.face;
    act(h.f, 'pick-up', 0.2);
  } else if (h.i >= h.path.length) h.path = null;
}

// Clerks go on break in turn, one at a time, and the clerk of the next area covers; at 14:00 the shift changes, each one
// leaving by the stock door and the next shift coming in a little later in a different shirt; and when the store shuts
// they go home. All of it is show: the sim neither pays for it nor counts it
var breakT = 30;
var breakAt = 0;
var shiftDone = false;
// the clerks at their posts, looked up twice a second rather than every frame; anything that changes the store drops it
var helpersC = null;
var helpersT = 0;
var shiftTint = 0xe8d8c0;

function helperList() {
  var out = [];
  order.forEach(function (id) {
    var s = shops[id];
    if (!s.open) return;
    s.pcs.forEach(function (pc) { if (pc && pc.on && pc.helper && pc.helper.placed && !pc.rising) out.push({ h: pc.helper, s: s }); });
  });
  return out;
}

// sends a clerk off by the nearest stock door; kind is 'break', 'shift' or 'close', secs how long they are gone
function awayFor(h, s, kind, secs) {
  var o = h.f.obj.position;
  var door = PLAN.doors.reduce(function (a, d) { return Math.abs(d - o.x) < Math.abs(a - o.x) ? d : a; });
  var r = route(o.x, o.z, door, SH.back + 0.6);
  if (!r) return false;
  if (!r.length) r.push({ x: door, z: SH.back + 0.6 });
  r[r.length - 1].exit = true;
  h.path = [{ x: o.x, z: o.z }].concat(r);
  h.i = 1;
  h.wait = 0;
  h.away = { kind: kind, st: 0, t: secs, door: door, s: s };
  act(h.f, 'walk', 0.2);
  return true;
}

function awayStep(h, dt) {
  var a = h.away;
  // gone: counts down, or waits for the morning
  if (a.kind === 'close' ? shut() : (a.t -= dt) > 0) return;
  var o = h.f.obj;
  o.position.set(a.door, 0, SH.back + 0.6);
  o.visible = true;
  tintGroup(o, dayHour() >= 14 && dayHour() < 24 ? shiftTint : null);
  h.path = null;
  h.away = null;
  if (a.kind === 'break') helperList().forEach(function (x) { if (x.h.cover === a.s) x.h.cover = null; });
}

var fohOff = false;
function staffShifts(dt) {
  if (!ready) return;
  // the cashiers and waiters go home once the lights are down, and are back at their posts in the morning
  var off = closedK > 0.8;
  if (off !== fohOff && (off || closedK < 0.3)) fohOff = off;
  // set again for whichever store is on screen, since it may have been left at the other hour
  var hl = places.hall;
  if (hl.fohSet !== fohOff) {
    hl.fohSet = fohOff;
    hl.staff.forEach(function (f) {
      var it = hl.items.find(function (x) { return x.g === f.obj; });
      f.obj.visible = !fohOff && (!it || !!it.want);
    });
  }
  if (speed !== 1) return;
  helpersT -= dt;
  if (!helpersC || helpersT <= 0) {
    helpersC = helperList();
    helpersT = 0.5;
  }
  var list = helpersC;
  var closed = shut();
  var hr = dayHour();
  list.forEach(function (e) {
    if (closed && !e.h.away && e.h.f.obj.visible) awayFor(e.h, e.s, 'close', 0);
  });
  if (closed) return;
  var gone = list.filter(function (e) { return e.h.away; }).length;
  // the shift changes once a day, at 14:00
  if (hr < 14) shiftDone = false;
  if (hr >= 14 && hr < 15 && !shiftDone) {
    shiftDone = true;
    list.forEach(function (e, i) { if (!e.h.away) awayFor(e.h, e.s, 'shift', 14 + i * 2); });
    return;
  }
  // a break for the next clerk in turn, when nobody else is away
  breakT -= dt;
  if (breakT > 0 || gone || list.length < 2) return;
  breakT = 35 + Math.random() * 25;
  breakAt = (breakAt + 1) % list.length;
  var e = list[breakAt];
  if (!awayFor(e.h, e.s, 'break', 22)) return;
  // the nearest other area's clerk covers
  var best = null;
  list.forEach(function (x) {
    if (x === e || x.h.away || x.s === e.s) return;
    var d = Math.hypot(x.s.cx - e.s.cx, x.s.cz - e.s.cz);
    if (!best || d < best.d) best = { x: x, d: d };
  });
  if (best) best.x.h.cover = e.s;
}

// The stockers come out of the stock doors in the back wall from the stockroom behind it. A stocker's place on its
// trip comes from the sim's clock for it, so the walk takes as long as the sim says at any speed
var STAFF = 'shop/character-employee@5,3>4,2';
// where the stockers wait: in the lane in front of the racking, the dolly in front
// stockers walk the lane at the shell's lane; they wait a little further back
function stand(i) {
  return { x: PLAN.idle[i][0], z: PLAN.idle[i][1], face: Math.PI };
}
// where the dolly stands beside a stocker working a shelf, in his own frame, in the order tried
var PARK = [[0.5, 0.02], [-0.5, 0.02], [0, -0.45], [0.45, -0.3], [-0.45, -0.3]];
var LEAF_C = 0xe0823d;
var stockers = [];
var dollies = [];
var stockN = -1;
// the stockers' ground shadows are one instanced mesh, to keep the draw calls down
var shadows;
var blobAt = new THREE.Matrix4();
var sdoors = [];

// a stock door: one leaf, as low as the back wall it stands in, that swings out into the sales floor
function stockDoor(d) {
  var piv = new THREE.Group();
  piv.position.set(d - 0.45, 0, SH.back);
  var leaf = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.15, 0.04), flat(LEAF_C));
  leaf.position.set(0.45, 0.075, 0);
  piv.add(leaf);
  root.add(piv);
  sdoors.push({ x: d, open: 0, leaf: piv });
}

function stockDoorStep(dt, k, near) {
  var d = sdoors[k];
  var want = near ? 1 : 0;
  if (want === d.open) return;
  d.open = want > d.open ? Math.min(1, d.open + dt * 3) : Math.max(0, d.open - dt * 1.2);
  var e = d.open * d.open * (3 - 2 * d.open);
  d.leaf.rotation.y = -e * 1.6;
  // the shadow map is redrawn once the leaf stops, not on every frame of the swing
  if (d.open === 0 || d.open === 1) shadowDirty = true;
}

// a dolly with n boxes stacked on it, drawn as one mesh
function dollyGroup(n) {
  var b = new Batch();
  b.add('shop/hand-truck', 0, 0, 0);
  for (var i = 0; i < n; i++) b.add(PARCEL, 0, 0, 0, 0.07 + i * 0.1);
  return b.group(false);
}

function newStocker(i) {
  var f = figure(STAFF, 'idle');
  var hold = new THREE.Group();
  var rig = dollies.map(function (g) {
    var c = g.clone();
    c.visible = false;
    hold.add(c);
    return c;
  });
  f.obj.add(hold);
  f.obj.visible = false;
  root.add(f.obj);
  return { f: f, hold: hold, rig: rig, n: -1, i: i, id: null, t: 0, park: PARK[0], shown: false };
}

// the way out for one trip: the lane, the nearest door for this stocker and piece, then across the floor to a spot of
// the area. The stocker picks the piece once and keeps it until the trip ends
function plan(k, w) {
  var s = shops[w.id];
  var h = stand(k.i);
  var pcs = lookable(s).filter(function (pc) { return spotsOf(pc).length; });
  var r = null;
  var door = PLAN.doors[0];
  k.face = Math.PI;
  // a piece with room for the dolly beside it, when there is one among the first few picks
  for (var tries = 0; tries < 8 && pcs.length; tries++) {
    var sps = spotsOf(pcs[Math.floor(Math.random() * pcs.length)]);
    var sp = sps[Math.floor(Math.random() * sps.length)];
    var rr = null;
    var d0 = 0;
    var best = 1e9;
    PLAN.doors.forEach(function (d) {
      var q = route(d, SH.back + 0.6, sp.at[0], sp.at[1]);
      if (!q) return;
      var len = Math.abs(h.x - d) + q.reduce(function (t, p) { return { x: p.x, z: p.z, d: t.d + Math.hypot(p.x - t.x, p.z - t.z) }; }, { x: d, z: SH.back + 0.6, d: 0 }).d;
      if (len < best) {
        best = len;
        rr = q;
        d0 = d;
      }
    });
    if (!rr) continue;
    r = rr;
    door = d0;
    k.face = sp.face;
    if (parkAt(k, rr[rr.length - 1])) break;
  }
  if (!r) r = [{ x: door, z: SH.back + 0.6 }];
  var raw = [h, { x: h.x, z: SH.lane }, { x: door, z: SH.lane }, { x: door, z: SH.back + 0.6 }].concat(r);
  var pts = [raw[0]];
  var cum = [0];
  raw.forEach(function (q, j) {
    var a = pts[pts.length - 1];
    var d = Math.hypot(q.x - a.x, q.z - a.z);
    if (j && d > 0.01) {
      pts.push(q);
      cum.push(cum[cum.length - 1] + d);
    }
  });
  k.pts = pts;
  k.cum = cum;
}

// the first of PARK that clears the floor for a stocker standing at `end`; sets k.park, and says whether there was one
function parkAt(k, end) {
  var cs = Math.cos(k.face);
  var sn = Math.sin(k.face);
  k.park = PARK[0];
  return PARK.some(function (q) {
    var clear = free(end.x + q[0] * cs + q[1] * sn, end.z - q[0] * sn + q[1] * cs);
    if (clear) k.park = q;
    return clear;
  });
}

// where on the path, and which way it runs there
function along(k, d) {
  var c = k.cum;
  var i = 1;
  while (i < c.length - 1 && c[i] < d) i++;
  var a = k.pts[i - 1];
  var b = k.pts[i];
  var u = Math.max(0, Math.min(1, (d - c[i - 1]) / ((c[i] - c[i - 1]) || 1)));
  k.x = a.x + (b.x - a.x) * u;
  k.z = a.z + (b.z - a.z) * u;
  k.dx = b.x - a.x;
  k.dz = b.z - a.z;
}

// a box set down on a shelf, heard when that stocker is on screen and the camera is close
var thudAt = 0;
function thud(p) {
  var now = performance.now();
  if (focus.dist > 30 || now - thudAt < 1500 || !window.sfx) return;
  toScreen(p.x, 0.8, p.z, sp);
  if (sp.z > 1 || sp.x < 0 || sp.x > cw || sp.y < IT || sp.y > ch - IB) return;
  thudAt = now;
  sfx('stock');
}

function stockerStep(k, w, dt) {
  var o = k.f.obj;
  if (w.id && (k.id !== w.id || w.t < k.t)) plan(k, w);
  k.id = w.id;
  k.t = w.t;
  var home = stand(k.i);
  var head = home.face;
  var x = home.x;
  var z = home.z;
  var boxes = crewAt()[1];
  var park = 0;
  var clip = 'idle';
  var rate = 1;
  var shelving = false;
  var back = w.T - w.out - shelveT();
  if (w.id) {
    if (w.t < w.out) {
      along(k, k.cum[k.cum.length - 1] * w.t / w.out);
      head = Math.atan2(k.dx, k.dz);
      park = Math.max(0, 1 - (w.out - w.t) / 0.8);
      clip = 'walk';
      rate = k.cum[k.cum.length - 1] / w.out;
    } else if (w.t < w.out + shelveT()) {
      along(k, k.cum[k.cum.length - 1]);
      head = k.face;
      park = 1;
      clip = 'pick-up';
      shelving = true;
      boxes = Math.ceil(boxes * (1 - (w.t - w.out) / shelveT()));
    } else {
      along(k, k.cum[k.cum.length - 1] * (1 - (w.t - w.out - shelveT()) / back));
      head = Math.atan2(-k.dx, -k.dz);
      park = Math.max(0, 1 - (w.t - w.out - shelveT()) / 0.8);
      clip = 'walk';
      boxes = 0;
      rate = k.cum[k.cum.length - 1] / back;
    }
    x = k.x;
    z = k.z;
  }
  o.position.set(x, 0, z);
  k.shelving = shelving;
  if (shelving && !k.sh) thud(o.position);
  k.sh = shelving;
  if (!k.shown) {
    k.shown = true;
    o.rotation.y = head;
  }
  o.rotation.y += Math.atan2(Math.sin(head - o.rotation.y), Math.cos(head - o.rotation.y)) * Math.min(1, dt * 8);
  var e = park * park * (3 - 2 * park);
  k.hold.position.set(k.park[0] * e, 0, 0.42 * (1 - e) + k.park[1] * e);
  if (boxes !== k.n) {
    k.n = boxes;
    k.rig.forEach(function (g, j) { g.visible = j === boxes; });
  }
  act(k.f, clip, 0.2);
  if (k.f.mixer) k.f.mixer.update(dt * (clip === 'walk' ? Math.max(0.6, Math.min(2.8, rate / 1.1)) : 1));
}

function crewStep(dt, now) {
  var live = window.crew;
  var n = live.length;
  if (stockN >= 1 && n > stockN) {
    for (var j = stockN; j < n; j++) {
      var st = stand(j);
      dust(st.x - 0.3, st.x + 0.3, st.z - 0.3, st.z + 0.3, now, 10);
    }
  }
  stockN = n;
  var near = PLAN.doors.map(function () { return false; });
  for (var i = 0; i < Math.max(n, stockers.length); i++) {
    var k = stockers[i];
    if (i >= n) {
      if (k) {
        k.f.obj.visible = false;
        k.shown = false;
        k.id = null;
      }
      continue;
    }
    if (!k) k = stockers[i] = newStocker(i);
    k.f.obj.visible = true;
    stockerStep(k, live[i], dt);
    var p = k.f.obj.position;
    PLAN.doors.forEach(function (d, di) { if (Math.hypot(p.x - d, p.z - SH.back) < 1.1) near[di] = true; });
    blobAt.makeRotationX(-Math.PI / 2).setPosition(p.x, 0.035, p.z);
    shadows.setMatrixAt(i, blobAt);
  }
  shadows.count = n;
  shadows.instanceMatrix.needsUpdate = true;
  janList.concat(busser).forEach(function (j) {
    if (j && j.f.obj.visible) PLAN.doors.forEach(function (d, di) { if (Math.hypot(j.f.obj.position.x - d, j.f.obj.position.z - SH.back) < 1.1) near[di] = true; });
  });
  near.forEach(function (v, di) { stockDoorStep(dt, di, v); });
}

function resetCrowd() {
  helpersC = null;
  stockN = -1;
  allSeats().forEach(function (q) {
    q.who = q.guest = null;
    q.dirty = 0;
    q.plate.visible = false;
  });
  people.forEach(function (p) {
    p.seat = null;
    p.seatWait = false;
    p.car = null;
    p.after = null;
    p.path = null;
    p.lane = null;
    p.hold = false;
    p.cust = null;
    p.f.obj.visible = false;
  });
  carQ = [];
  taxiQ = [];
  carRush = false;
  says.forEach(function (w) { w.el.remove(); });
  says = [];
  cars.forEach(function (c) {
    root.remove(c.o);
    if (c.hand) root.remove(c.hand.m);
  });
  cars = [];
  bays.forEach(function (b) {
    b.car = null;
    b.gap = 0;
  });
  truckDrive = 0;
}

// the tags over what the store on screen has: its areas and its places
function tagIds() {
  return order.concat(kind().places.filter(function (id) { return places[id]; }));
}

function makeTag(id, o) {
  var el = document.createElement('div');
  el.className = 'tag';
  el.innerHTML = '<b></b><i><u></u></i>';
  el.addEventListener('click', function () { onTap({ kind: 'biz', id: id }); });
  tagsEl.appendChild(el);
  el.style.display = 'none';
  o.tag = { el: el, text: '', x: 0, y: 0, line: el.firstChild, bar: el.querySelector('u'), cls: '', shown: false };
}

function makeTags() {
  tagsEl = document.getElementById('tags');
  barsCv = document.createElement('canvas');
  barsCv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none';
  barsX = barsCv.getContext('2d');
  tagsEl.appendChild(barsCv);
  resize();
  arrowEl = document.createElement('div');
  arrowEl.id = 'arrow';
  arrowEl.setAttribute('aria-hidden', 'true');
  arrowEl.innerHTML = '<svg viewBox="0 0 24 30"><path d="M12 29 L2 14 H8 V2 H16 V14 H22 Z"/></svg>';
  arrowEl.hidden = true;
  tagsEl.appendChild(arrowEl);
  markEl = document.createElement('button');
  markEl.type = 'button';
  markEl.id = 'gift-mark';
  markEl.setAttribute('aria-label', tl('tag.bonus.aria'));
  markEl.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.2l7.1-.6z"/></svg>';
  markEl.hidden = true;
  markEl.addEventListener('click', function () { onTap({ kind: 'gift' }); });
  tagsEl.appendChild(markEl);
}

function bstate(id) {
  var p = PL[id];
  if (p) {
    var busy = id === 'hall' ? Math.min(1, inRate() / capacity()) : id === 'dock' ? Math.min(1, served() / stockCap()) : 0;
    var out = id === 'hall' ? linesFull() : id === 'dock' && shelvesOut();
    if (PLAN.wing[id]) busy = S.pl[id] / p.cost.length;
    return { name: p.name, lv: S.pl[id], own: S.pl[id] > 0 || !!p.open, price: placeCost(id), avail: has(p.after), frac: busy, alert: out,
      said: tl(tk(id === 'dock' ? 'tag.shelves_empty' : 'tag.lines_full')) };
  }
  var e = S.b[id];
  var l = e ? e.l : 0;
  var n = starsAt(l);
  var from = n ? STAR_AT[n - 1] : 0;
  return { name: BZ[id].name, lv: l, stars: n, own: !!e, price: cost(id, 1), avail: avail(id), frac: !e ? 0 : n >= STAR_AT.length ? 1 : (l - from) / (STAR_AT[n] - from),
    alert: !!e && window.fill[id] <= 0, said: tl('tag.sold_out') };
}

function toScreen(x, y, z, out) {
  proj.set(x, y, z).project(cam);
  out.x = (proj.x + 1) / 2 * cw;
  out.y = (1 - proj.y) / 2 * ch;
  out.z = proj.z;
  return out;
}

var sp = { x: 0, y: 0, z: 0 };
var anchorXY = {};

function anchor(id) {
  if (SH.tags[id]) return SH.tags[id];
  if (id === 'garden') return [(SH.garden.rect[0] + SH.garden.rect[1]) / 2, 1.0, (SH.garden.rect[2] + SH.garden.rect[3]) / 2];
  if (PLAN.wing[id]) return [(PLAN.wing[id].rect[0] + PLAN.wing[id].rect[1]) / 2, 0.4, PLAN.wing[id].rect[3] - 1.2];
  var s = shops[id];
  // at the front edge, and clear of the sign plate, which would hide under the tag from the game camera
  return [s.cx, 0.2, Math.max(s.a.vacant[3] - 0.2, s.a.sign[1] + 1.1)];
}

function tagText(id, st, mode) {
  if (st.alert) return st.name + '  ' + st.said;
  if (st.own) {
    if (!st.lv) return st.name;
    if (mode) return st.name + ' ' + st.lv;
    return st.name + '  ' + (PL[id] ? tl('tag.lv', { n: st.lv }) : tl('tag.lv_max', { n: st.lv, max: UPS }) + '  ' + '★'.repeat(st.stars));
  }
  return st.name + '  ' + money(st.price, true);
}

function clash(a, b) {
  return a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
}

// Tags read in full close up, short at the start view and as a dot far out. When two would overlap the more urgent one
// stays: the open card's, then an alert, a department ready to buy, an open one, one for sale
function overlay(now) {
  var mode = focus.dist < 36 ? 0 : focus.dist < 66 ? 1 : 2;
  var sc = Math.max(0.6, Math.min(1.1, 30 / focus.dist + 0.12));
  var list = [];
  tagIds().forEach(function (id) {
    var s = shops[id] || places[id];
    var t = s.tag;
    var st = bstate(id);
    var a = anchor(id);
    toScreen(a[0], a[1], a[2], sp);
    var open = PL[id] ? st.own || st.avail : true;
    var vis = open && sp.z < 1 && sp.x > -20 && sp.x < cw + 20 && sp.y > IT + 34 && sp.y < ch - IB;
    if (open && sp.z < 1) anchorXY[id] = { x: sp.x, y: sp.y, top: sp.y };
    else delete anchorXY[id];
    var want = vis && (st.own || st.avail) && !says.some(function (w) { return w.id === id; });
    var ready = !st.own && st.avail && S.cash >= st.price;
    list.push({ id: id, t: t, st: st, x: sp.x, y: sp.y, want: want, ready: ready, below: selId === id,
      pri: selId === id ? 5 : st.alert ? 4 : ready ? 3 : st.own ? 2 : st.avail ? 1 : 0 });
  });
  var taken = [];
  list.sort(function (p, q) { return q.pri - p.pri || q.y - p.y; });
  list.forEach(function (e) {
    var t = e.t;
    var st = e.st;
    var show = e.want;
    var dot = mode === 2;
    var line = tagText(e.id, st, mode);
    var w = dot ? 14 : t.w || Math.max(82, line.length * 6.4 + 18);
    var h = dot ? 14 : t.h || 24;
    var tx = Math.round(Math.max(w * sc / 2 + 4, Math.min(cw - w * sc / 2 - 4, e.x)));
    var ty = Math.round(e.y);
    var oy = dot ? ty + h * sc / 2 : e.below ? ty + 8 + h * sc : ty;
    var box = { x0: tx - w * sc / 2, x1: tx + w * sc / 2, y0: oy - h * sc, y1: oy };
    if (show && e.pri < 5 && taken.some(function (q) { return clash(q, box); })) show = false;
    if (show) taken.push(box);
    if (t.shown !== show) {
      t.shown = show;
      t.el.style.display = show ? '' : 'none';
    }
    if (!show) return;
    if (line !== t.text) {
      t.text = line;
      t.line.textContent = line;
      t.w = 0;
    }
    var cls = 'tag' + (st.own ? ' own' : st.avail ? ' buy' : ' lock') + (e.ready ? ' ready' : '') + (st.alert ? ' alert' : '') + (selId ? (selId === e.id ? ' sel' : ' dim') : '') + (dot ? ' dot' : '');
    if (cls !== t.cls) {
      t.cls = cls;
      t.el.className = cls;
      t.w = 0;
    }
    if (!t.w) {
      t.w = t.el.offsetWidth;
      t.h = t.el.offsetHeight;
    }
    var fw = st.own ? (st.frac * 100).toFixed(1) + '%' : '';
    if (fw !== t.fw) {
      t.fw = fw;
      t.bar.style.width = fw;
    }
    var full = st.frac >= 1 ? 'full' : '';
    if (full !== t.full) {
      t.full = full;
      t.bar.className = full;
    }
    var below = e.below;
    if (tx !== t.x || ty !== t.y || sc !== t.sc || below !== t.below || dot !== t.dot) {
      t.x = tx;
      t.y = ty;
      t.sc = sc;
      t.below = below;
      t.dot = dot;
      // the open card's tag hangs under the outline, clear of the pieces inside it; a dot sits on its spot
      t.el.style.transform = 'translate(' + tx + 'px,' + ty + 'px) translate(-50%,' + (dot ? '-50%' : below ? '8px' : '-100%') + ') scale(' + sc + ')';
    }
    anchorXY[e.id].top = ty - (dot ? 7 : t.h || 24) * sc;
  });
  var a2 = bestId && bestId !== selId && anchorXY[bestId];
  if (!a2) {
    arrowEl.hidden = true;
    return;
  }
  // the arrow points down at the place's tag
  var bob2 = calm() ? 0 : Math.abs(Math.sin(now / 260)) * 9;
  var x = a2.x;
  var y = a2.top - 22 - bob2;
  var cx = Math.max(24, Math.min(cw - 24, x));
  var cy = Math.max(IT + 24, Math.min(ch - IB - 24, y));
  var rot = 0;
  if (cx !== x || cy !== y) rot = Math.atan2(a2.y - cy, a2.x - cx) - Math.PI / 2;
  arrowEl.hidden = false;
  arrowEl.style.transform = 'translate(' + Math.round(cx) + 'px,' + Math.round(cy) + 'px) translate(-50%,-50%) rotate(' + rot.toFixed(3) + 'rad)';
}

function init(canvas, tap) {
  cv = canvas;
  onTap = tap;
  loadingEl = document.getElementById('loading');
  try {
    sceneUp();
  } catch (e) {
    loadFail(tl('scene.no_webgl'));
    return;
  }
  resize();
  window.addEventListener('resize', resize);
  bind();
  var bar = document.getElementById('load-bar');
  var first = typeKey();
  var list = modelList(first);
  list.forEach(function (r) { asked[r] = 1; });
  lib = loadModels(list, function (p) { if (bar) bar.style.width = Math.round(p * 100) + '%'; }, function () {
    setTimeout(function () {
      try {
        typeReady[first] = true;
        // the store on screen may be another type by now, when a cloud copy came in while the models loaded
        fetchType(typeKey(), function () {
          build();
          loadOthers();
        });
      } catch (e) {
        console.error(e);
        loadFail(tl('scene.build_failed'));
      }
    }, 30);
  });
}

// The models of the other store types come once the first screen is up, one type after another. A store of a type whose
// models are not in yet waits on the loading screen for them.
var asked = {};
var typeReady = {};
var waiting = null;

var fetching = false;
var queue = [];

// the models of one type, loaded one type at a time; cb runs once they are in
function fetchType(k, cb) {
  if (typeReady[k]) return cb && cb();
  if (!cb && queue.some(function (e) { return e.k === k; })) return;
  queue.push({ k: k, cb: cb });
  pumpTypes();
}

function pumpTypes() {
  while (queue.length && typeReady[queue[0].k]) {
    var done = queue.shift();
    if (done.cb) done.cb();
  }
  if (fetching || !queue.length) return;
  var q = queue[0];
  fetching = true;
  var extra = modelList(q.k).filter(function (r) { return !asked[r]; });
  extra.forEach(function (r) { asked[r] = 1; });
  loadModels(extra, null, function () {
    typeReady[q.k] = true;
    fetching = false;
    pumpTypes();
  }, lib);
}

// in the background: the types of the stores opened and the type the next store will be; the rest come when asked for
function loadOthers() {
  S.cs.forEach(function (r) { var t = TY[r.t]; fetchType(t.plan || t.id); });
  var n = nextType();
  fetchType(n.plan || n.id);
}

function typeKey() {
  var t = kind();
  return t.plan || t.id;
}

// What a store type is: the building and its site (its shell), and what stands inside it: areas, checkout bank, wing rooms,
// garden and decor. Each type's is built once, the first time a store of that type is shown, into a group of its own that
// is shown while that store is on screen. Only the street, the houses across it and the country are shared.
var ctxs = {};
var ctx = null;

// the parts of a shell that the sim and the camera work with while its store is on screen
function siteState() {
  return { lit: wallsLit, ents: ents, sdoors: sdoors, bays: bays, pylon: pylon, wash: wash, bayWork: bayWork };
}

function useSite(st) {
  wallsLit = st.lit;
  ents = st.ents;
  sdoors = st.sdoors;
  bayWork = st.bayWork;
  bays = st.bays;
  pylon = st.pylon;
  wash = st.wash;
  sheenK = -1;
  if (saleFlash && wash) {
    saleFlash.geometry = wash.geometry;
    saleFlash.position.copy(wash.position);
    saleFlash.position.y = 0.12;
  }
}

// The diner's building and site: a long low rounded shell with an annex behind it, the lot in front with a drive-up lane
// down its east side, the pylon by the street, and the fenced yard behind the annex where the deliveries come. Everything
// is placed from the shell's own numbers, none of the box's literals
// A run of green panel fence on posts from (x0, z0) to (x1, z1): a post every unit and a panel between, ending on posts
function dinerFence(b, x0, z0, x1, z1) {
  var len = Math.hypot(x1 - x0, z1 - z0);
  var n = Math.max(1, Math.round(len));
  var post = flat(0x4a5d50);
  var panel = flat(0x6d9a74);
  for (var i = 0; i <= n; i++) {
    var x = x0 + (x1 - x0) * i / n;
    var z = z0 + (z1 - z0) * i / n;
    b.block(post, x - 0.06, x + 0.06, z - 0.06, z + 0.06, 0, 0.95);
    if (i < n) {
      var mx = x0 + (x1 - x0) * (i + 0.5) / n;
      var mz = z0 + (z1 - z0) * (i + 0.5) / n;
      if (Math.abs(x1 - x0) > Math.abs(z1 - z0)) b.block(panel, mx - 0.46, mx + 0.46, mz - 0.025, mz + 0.025, 0.12, 0.82);
      else b.block(panel, mx - 0.025, mx + 0.025, mz - 0.46, mz + 0.46, 0.12, 0.82);
    }
  }
}

function buildDiner() {
  var F = SH.front;
  var b = new Batch();
  var pave = flat(PAVE);
  var asph = flat(ASPHALT);
  var conc = flat(0xcfc9bd);
  var yard = SH.yardRect;
  var L0 = SH.road - 1.2;
  var L1 = SH.road + 1.2;
  // a sidewalk along the front, the pad at the pass window, and the lane that comes up from the street, runs along the east
  // wall, leaves east behind the building and reaches the yard gate
  b.slab(pave, -SH.edge - 2, L0, F, SH.lot[0], 0, 0.02);
  b.slab(flat(0xe4dccb), SH.edge, L0, SH.window[0], SH.window[1], 0.004, 0.02);
  b.slab(pave, SH.edge, L0, SH.window[1], SH.lot[0], 0.004, 0.02);
  b.slab(asph, L0, L1, SH.yard - 2, 10.5, 0.008, 0.02);
  var vr = SH.vanRoad;
  b.slab(asph, L1, vr.x + 1.2, -9.6, -7.2, 0.008, 0.02);
  b.slab(asph, vr.x - 1.2, vr.x + 1.2, -9.6, 10.5, 0.008, 0.02);
  b.slab(asph, yard[1], L0, SH.yard - 2, SH.yard + 2, 0.008, 0.02);
  // the drive-through lane runs under the canopy beside the wall on asphalt of its own, kerbed off from the road lane
  var dr = SH.garden.drive;
  b.slab(asph, SH.edge + 0.15, dr.curb, -7.2, 10.5, 0.009, 0.02);
  b.slab(flat(0x6b5a45), dr.curb, dr.curb + 0.15, -5.2, 9.8, 0.1, 0.1);
  var paint = flat(PAINT);
  // edge lines on the road lane beside the window
  [L0 + 0.1, L1 - 0.1].forEach(function (x) { b.slab(paint, x - 0.025, x + 0.025, x > SH.road ? -7.2 : -9.0, x > SH.road ? 9.4 : -7.7, 0.02, 0.008); });
  // the yard behind: only the truck apron, fenced all round with a gate on the lane side and a bin pen in the corner
  b.slab(conc, yard[0], yard[1], yard[2], SH.sb, 0.006, 0.02);
  PLAN.docks.slice(0, 1).forEach(function (d) {
    b.slab(flat(0x8b8f99), d - 1.2, d + 1.2, SH.sb - 0.6, SH.sb - 0.3, 0.12, 0.12);
    b.slab(flat(0xb9b4a8), d - 0.9, d + 0.9, SH.sb - 0.3, SH.sb + 0.1, 0.1, 0.1);
  });
  var gate = SH.yardGate;
  b.slab(conc, yard[1], L0, yard[2], SH.sb, 0.006, 0.02);
  dinerFence(b, yard[0], yard[2], yard[1], yard[2]);
  dinerFence(b, yard[0], SH.sb, yard[0], yard[2]);
  dinerFence(b, yard[1], SH.sb, yard[1], gate[1]);
  dinerFence(b, yard[1], gate[0], yard[1], yard[2]);
  dinerFence(b, yard[0], SH.sb, -SH.annex, SH.sb);
  dinerFence(b, SH.annex, SH.sb, yard[1], SH.sb);
  // the gate stands open, its leaves folded back against the fence
  var leaf = flat(0x7ea886);
  b.block(leaf, yard[1] - 0.11, yard[1] - 0.03, gate[0] - 1.3, gate[0] - 0.05, 0.12, 0.8);
  b.block(leaf, yard[1] - 0.11, yard[1] - 0.03, gate[1] + 0.05, gate[1] + 1.3, 0.12, 0.8);
  // the bin pen: three fenced sides and a gate on the yard side
  var pz = yard[2] + 3;
  dinerFence(b, 6.0, yard[2], 6.0, pz);
  dinerFence(b, 6.0, pz, 7.2, pz);
  dinerFence(b, 8.2, pz, yard[1], pz);
  b.block(leaf, 7.2 - 0.02, 7.2 + 0.02, pz - 0.9, pz - 0.05, 0.12, 0.8);
  // the lot's drives and the paved corner east of the lane, with a small gas station on it
  b.slab(asph, SH.exit - 1.2, SH.drive + 1.2, SH.aisle - 1.2, SH.curb + 0.3, 0.008, 0.02);
  b.slab(pave, L1, L1 + 8.6, -9.0, 10.5, 0.004, 0.02);
  // the curb stops at the road that leaves east behind the building
  b.slab(flat(0x6b5a45), L1, L1 + 0.15, -7.2, 9.6, 0.1, 0.1);
  [vr.x - 1.1, vr.x + 1.1].forEach(function (x) { b.slab(paint, x - 0.025, x + 0.025, -7.0, 9.4, 0.02, 0.008); });
  var pr = flat(0xd3302c);
  var pc = flat(0xf3ead6);
  var gs = SH.road - 15.4;
  b.block(pc, gs + 19.2, gs + 22.2, 4.4, 4.46, 0.02, 1.0);
  b.block(pr, gs + 18.6, gs + 22.8, 3.2, 6.0, 1.0, 1.1);
  b.block(pc, gs + 18.6, gs + 22.8, 3.2, 6.0, 1.1, 1.14);
  [[18.7, 3.3], [22.7, 3.3], [18.7, 5.9], [22.7, 5.9]].forEach(function (p) { b.block(pc, gs + p[0] - 0.05, gs + p[0] + 0.05, p[1] - 0.05, p[1] + 0.05, 0, 1.0); });
  [19.6, 21.8].forEach(function (x) {
    x += gs;
    b.block(pr, x - 0.2, x + 0.2, 4.4, 4.9, 0.0, 0.7);
    b.block(flat(0x2f3446), x - 0.14, x + 0.14, 4.88, 4.92, 0.35, 0.6);
    b.block(pc, x - 0.21, x + 0.21, 4.4, 4.9, 0.7, 0.74);
  });
  b.block(pc, gs + 18.6, gs + 21.2, 7.4, 9.0, 0.0, 0.85);
  b.block(pr, gs + 18.5, gs + 21.3, 7.3, 9.1, 0.85, 0.95);
  b.block(flat(0x8cc6e0), gs + 18.9, gs + 20.9, 7.36, 7.42, 0.2, 0.7);
  // paving beside the annex and the building up to the lane, a bed with a hedge on the west side of the annex
  b.slab(pave, SH.annex, L0, SH.sb, SH.back, 0.004, 0.02);
  b.slab(pave, SH.edge, L0, SH.back, SH.window[0], 0.004, 0.02);
  b.slab(pave, SH.lotX[1], L0, SH.lot[0], SH.lot[1] + 0.6, 0.004, 0.02);
  var soil = flat(0x6b5a45);
  b.slab(soil, -SH.annex - 0.9, -SH.annex - 0.3, SH.sb + 0.2, SH.back - 0.1, 0.1, 0.1);
  b.slab(soil, -SH.edge + 1.2, -SH.annex - 0.9, SH.back - 0.7, SH.back - 0.1, 0.1, 0.1);
  for (var bz = SH.sb + 0.6; bz < SH.back - 0.3; bz += 0.8) b.add('nature/plant_bush', -SH.annex - 0.6, bz, bz * 1.7);
  for (var bx = -SH.edge + 1.5; bx < -SH.annex - 0.9; bx += 0.8) b.add('nature/plant_bush', bx, SH.back - 0.4, bx * 1.7);
  decor(SH.decor.out);
  root.add(b.group());
  var grounds = scatterNature(SH.nature.zones, SH.nature.clear, null, NATURE_SEED);
  plantNature(grounds, root);
  siteTrees = grounds.trees;
  wash = new THREE.Mesh(new THREE.PlaneGeometry(SH.edge * 2, F - SH.sb).rotateX(-Math.PI / 2), washMat);
  wash.position.set(0, 0.08, (F + SH.sb) / 2);
  wash.renderOrder = 2;
  root.add(wash);
  buildDinerLot();
  buildDinerDock();
  buildDinerPylon();
  var walls = buildDinerWalls({ root: root, renderer: renderer, hw: SH.edge, front: F, back: SH.back, sb: SH.sb, ax: SH.annex, r: SH.corner,
    lobby: SH.lobby, entrances: PLAN.entrances, doors: PLAN.doors, docks: PLAN.docks.slice(0, 1), westDoor: SH.wcDoor });
  lookG.wall.push.apply(lookG.wall, walls.wall);
  lookG.trim.push.apply(lookG.trim, walls.trim);
  wallsLit = walls;
  PLAN.doors.forEach(function (d) { stockDoor(d); });
  buildDoors();
}

// the lot in front of the diner: bare ground with a few cones, then asphalt, nose-in stalls against the sidewalk and across
// the aisle, lamps, a hedge bed along the street and a bay for the disabled by the door, one level at a time
function buildDinerLot() {
  var lv = levels(4);
  var X0 = SH.lotX[0];
  var X1 = SH.lotX[1];
  var z0 = SH.lot[0];
  var z1 = SH.lot[1];
  // the patio takes the stalls of the front row it stands on
  var onPatio = function (a, b) { return SH.patio && a < SH.patio[1] + 0.2 && b > SH.patio[0] - 0.2; };
  lv[0].slab(flat(GRAVEL), X0, X1, z0, z1, 0.006, 0.02);
  [[X0 + 1.5, z0 + 1.4], [X1 - 1.5, z0 + 1.4], [X0 + 2.5, z1 - 1.2], [X1 - 3, z1 - 1.2], [-4, z0 + 2.7], [4, z0 + 2.7]].forEach(function (c) {
    if (c[1] < 4 && onPatio(c[0], c[0])) return;
    lv[0].add('roads/construction-cone', c[0], c[1], 0);
  });
  for (var l = 1; l <= 4; l++) lv[l].slab(flat(ASPHALT), X0, X1, z0, z1, 0.008, 0.02);
  var paint = flat(PAINT);
  var rows = [[z0 + 0.2, z0 + 1.8, -1], [z1 - 1.6, z1, 1]];
  var lines = {};
  for (var bx = X0 + 0.5; bx < X1; bx++) {
    if (SH.walks.some(function (w) { return Math.abs(bx - w) < 1.5; })) continue;
    for (var r = 0; r < 2; r++) {
      var rz = rows[r];
      if (r === 0 && onPatio(bx - 0.5, bx + 0.5)) continue;
      var unlock = Math.abs(bx) < 6 ? 1 + r : 3 + r;
      bays.push({ x: bx, z: (rz[0] + rz[1]) / 2, nose: rz[2], lv: unlock, car: null });
      [bx - 0.5, bx + 0.5].forEach(function (px) {
        var key = px + ':' + r;
        if (lines[key]) return;
        lines[key] = 1;
        for (var u = unlock; u <= 4; u++) lv[u].slab(paint, px - 0.03, px + 0.03, rz[0] + 0.1, rz[1] - 0.1, 0.02, 0.008);
      });
    }
  }
  for (var hu = 1; hu <= 4; hu++) {
    lv[hu].slab(flat(0x3c63a8), -3.42, -2.58, rows[0][0] + 0.15, rows[0][1] - 0.15, 0.018, 0.008);
    lv[hu].slab(paint, -3.12, -2.88, rows[0][0] + 0.55, rows[0][0] + 0.9, 0.026, 0.008);
  }
  // the walkway from the front to the street, over the stalls it crosses
  for (var wl = 0; wl <= 4; wl++) SH.walks.forEach(function (w) { lv[wl].slab(flat(PAVE), w - 1.2, w + 1.2, z0, z1 + 0.6, 0.012, 0.02); });
  // lamps stand on stall lines
  [[1, -8.6, z0 + 0.1], [1, 8.4, z0 + 0.1], [3, -4.6, z1 - 0.1], [3, 4.4, z1 - 0.1], [4, -6.6, z1 - 0.1], [4, 9.4, z1 - 0.1]].forEach(function (p) {
    if (p[2] < 4 && onPatio(p[1], p[1])) return;
    for (var u = p[0]; u <= 4; u++) lamp(lv[u], 'roads/light-square', p[1], p[2], p[2] < 4 ? Math.PI : 0);
  });
  // a kerbed bed with a hedge along the street edge, open at the walkway and clear of the pylon's posts
  var cuts = [[X0, X1]];
  SH.walks.forEach(function (w) {
    cuts = [[X0, w - 1.2], [w + 1.2, X1]];
  });
  cuts.forEach(function (c) { lv[4].slab(flat(0x6b5a45), c[0], c[1], z1 + 0.15, z1 + 0.6, 0.1, 0.1); });
  for (var hx = X0 + 0.5; hx < X1; hx += 0.9) {
    var inBed = cuts.some(function (c) { return hx > c[0] + 0.2 && hx < c[1] - 0.2; });
    var atPost = SH.pylon && [-1.1, 1.1].some(function (o) { return Math.abs(hx - SH.pylon[0] - o) < 0.4; });
    if (inBed && !atPost) lv[4].add('nature/plant_bush', hx, z1 + 0.38, hx * 1.7);
  }
  var pl = finishPlace('lot', lv);
  pl.pick = addPick('lot', (X0 + X1) / 2, (z0 + z1) / 2, X1 - X0, z1 - z0);
}

// the delivery door of the annex with its stoop and one truck parked side-on in the yard; stock on the dollies each level
function buildDinerDock() {
  decor(SH.decor.stock);
  var docks = PLAN.docks;
  var t = mesh('car/delivery', -2.0, SH.yard - 0.2, Math.PI / 2);
  t.scale.setScalar(1.7);
  root.add(t);
  var lv = levels(10);
  [[3, -1], [6, 0], [9, 1]].forEach(function (p) {
    for (var i = 0; i < 6; i++) lv[p[0]].add(PARCEL, docks[0] + p[1] * 0.4 + (i % 2 - 0.5) * 0.3, SH.sb + 0.6 + (i % 3 - 1) * 0.1, (i % 3 - 1) * 0.15, (i >> 1) * 0.1);
    dockGear(lv, p[0], docks[0] + p[1] * 0.9, SH.sb + 1.4);
  });
  var pl = finishPlace('dock', lv);
  pl.add = true;
  pl.pick = addPick('dock', PLAN.docks[0], (SH.sb + SH.back) / 2, 2.3, SH.back - SH.sb);
}

// the walk-up window and the lane past it: the place that was the patio. Bare, it is a few cones; the levels add the menu
// board and the speaker post, a chrome canopy over the pass window, lane markings with a second post, and lamps along the line
function buildDrive() {
  var lv = levels(4);
  var g = SH.garden;
  var x0 = g.rect[0];
  var x1 = g.rect[1];
  var z0 = g.rect[2];
  var z1 = g.rect[3];
  var lx = SH.road;
  var paint = flat(PAINT);
  // everything beside the lane stands on its kerb or outside it, the lane itself is clear for the cars
  var ex = g.drive.curb + 0.075;
  // the ordering point is on the driver's side, the west strip between the patio fence and the lane
  var wx = 9.98;
  var kx = 10.08;
  [[ex, z1 - 0.3], [ex, z1 + 1.0], [ex, z1 + 2.2]].forEach(function (p) { lv[0].add('roads/construction-cone', p[0], p[1], 0); });
  lv[1].add('pw/SM_Outdoor_Menu_Case_01', wx, z1 + 0.8, Math.PI / 2, 0.35);
  lv[1].block(flat(0x4a4f57), wx - 0.04, wx + 0.04, z1 + 0.76, z1 + 0.84, 0, 0.35);
  lv[1].block(flat(0x4a4f57), kx - 0.03, kx + 0.03, z1 + 0.54, z1 + 0.6, 0, 0.9);
  lv[1].slab(paint, x0, g.drive.curb, z1 + 0.6, z1 + 0.66, 0.02, 0.008);
  var red = flat(0xd3302c);
  var chrome = flat(0xd9dee4);
  // the roof reaches out from the wall on two posts at the kerb, so the car pulls in under it with nothing between it and the window
  [z0 + 0.5, z1 - 0.5].forEach(function (z) {
    lv[2].block(red, x0 - 0.1, x1 + 0.2, z - 0.07, z + 0.07, 0.96, 1.08);
    lv[2].block(chrome, x0 - 0.1, x1 + 0.2, z - 0.08, z + 0.08, 1.08, 1.12);
  });
  lv[2].block(chrome, x1 + 0.15 - 0.04, x1 + 0.15 + 0.04, z0 + 0.5, z1 - 0.5, 1.0, 1.04);
  [[x1 + 0.15, z0 + 0.55], [x1 + 0.15, z1 - 0.55]].forEach(function (p) { lv[2].block(chrome, p[0] - 0.04, p[0] + 0.04, p[1] - 0.04, p[1] + 0.04, 0, 1.0); });
  [z1 + 4, z1 + 6, z1 + 8].forEach(function (z) {
    lv[3].slab(paint, g.drive.x - 0.04, g.drive.x + 0.04, z, z + 0.6, 0.02, 0.008);
    lv[3].slab(paint, g.drive.x - 0.16, g.drive.x + 0.16, z - 0.12, z - 0.04, 0.02, 0.008);
  });
  lv[3].block(flat(0x4a4f57), kx - 0.03, kx + 0.03, z1 + 3.6, z1 + 3.66, 0, 0.9);
  lamp(lv[3], 'roads/light-square', ex, z0 - 0.3, Math.PI);
  // the cars come with the shoppers (driveIn); the level lights the line they stand in
  [4.0, 7.0].forEach(function (z) { lamp(lv[4], 'roads/light-square', ex, z, Math.PI / 2); });
  lv[4].add('pw/Planter_Tall_01', wx, z1 + 5.5, 0);
  var pl = finishPlace('garden', lv);
  pl.add = true;
  var gt = g.till;
  var desk = mesh('arcade/cash-register', gt[0], gt[1], Math.PI / 2);
  var cashier = crew('shop/character-employee', 'idle');
  cashier.obj.position.set(0, 0, -0.5);
  desk.add(cashier.obj);
  desk.visible = false;
  root.add(desk);
  pl.items.push({ g: desk, lv: 1 });
  var qx = gt[0] + 0.55;
  gardenTill = { k: 'garden', till: [gt[0], 0.8, gt[1]], cashier: cashier, head: [gt[0] - 0.5, gt[1]],
    spot: function (n) { return n ? [qx, gt[1] + 0.5 * n, Math.PI] : [qx, gt[1], -Math.PI / 2]; } };
  pl.pick = addPick('garden', (x0 + lx) / 2, (z0 + z1) / 2 + 2, lx - x0 + 1, z1 - z0 + 6);
}

// the pylon at the highway: the board the looks repaint with the store's name, high on two posts, its OPEN sign on the face
function buildDinerPylon() {
  var g = new THREE.Group();
  var posts = [];
  [-1, 1].forEach(function (sd) {
    var post = new THREE.Mesh(new THREE.BoxGeometry(0.2, 4.6, 0.2), flat(0x50566a));
    post.position.set(sd * 1.1, 2.3, -0.16);
    post.castShadow = true;
    g.add(post);
    posts.push(post);
  });
  var c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  var cx = c.getContext('2d');
  cx.fillStyle = '#fff6e4';
  cx.fillRect(0, 0, 512, 256);
  rr(cx, 14, 14, 484, 228, 26);
  cx.fillStyle = '#d3302c';
  cx.fill();
  cx.lineWidth = 6;
  cx.strokeStyle = '#fff6e4';
  cx.stroke();
  dir(cx);
  cx.textAlign = 'center';
  cx.textBaseline = 'middle';
  cx.fillStyle = '#fff6e4';
  cx.font = font(170);
  cx.fillText(tl('sign.diner'), 256, 128, 440);
  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  var mat = new THREE.MeshLambertMaterial({ map: tex, emissiveMap: tex, emissive: 0x000000 });
  var board = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.6, 0.16), [flat(0x3a3d4a), flat(0x3a3d4a), flat(0x3a3d4a), flat(0x3a3d4a), mat, flat(0x3a3d4a)]);
  board.position.y = 4.1;
  board.castShadow = true;
  g.add(board);
  g.position.set(SH.pylon[0], 0, SH.pylon[1]);
  root.add(g);
  pylon = { c: c, tex: tex, mat: mat, big: null, posts: posts, board: board, own: true };
}

// The pet store's building and site: a timber cottage hall with a salon wing on its east side and the stockroom behind, a front patio under
// terracotta awnings with a gabled entrance, the lot in front, the fenced dog run west of the hall, and a back court with its own road
// for the delivery trucks along the east side. Everything is placed from the shell's own numbers
var PC = { stone: 0xbfb4a0, board: 0xd4a76a, batten: 0xb88a52, cap: 0xf4eddc, post: 0x7a4f2a, corr: 0xd9d4c8, rib: 0xaaa497, tile: 0xb3562f };
var tileTex = null;

// the terracotta of the awnings: rows of tiles on a texture, repeated along the slab
function tileMat() {
  if (!tileTex) {
    var c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    var g = c.getContext('2d');
    g.fillStyle = '#b3562f';
    g.fillRect(0, 0, 64, 64);
    g.fillStyle = '#93431f';
    for (var i = 0; i < 4; i++) {
      g.fillRect(0, i * 16, 64, 2);
      g.fillRect(((i % 2) * 16) + 14, i * 16, 2, 16);
      g.fillRect(((i % 2) * 16) + 46, i * 16, 2, 16);
    }
    tileTex = new THREE.CanvasTexture(c);
    tileTex.colorSpace = THREE.SRGBColorSpace;
    tileTex.wrapS = tileTex.wrapT = THREE.RepeatWrapping;
  }
  return new THREE.MeshLambertMaterial({ map: tileTex });
}

// a slab of tiles len along its run and depth across it, as one mesh with its texture repeated
function tileSlab(len, depth) {
  var g = new THREE.BoxGeometry(len, 0.05, depth);
  var uv = g.attributes.uv;
  for (var i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * len / 0.9, uv.getY(i) * depth / 0.9);
  var m = new THREE.Mesh(g, tileMat());
  m.castShadow = true;
  return m;
}

// a pent awning of tiles over the front: its high edge on the wall at y0, its low edge d out at y1, from x0 to x1
function awning(x0, x1, z, d, y0, y1) {
  var g = new THREE.Group();
  var len = Math.hypot(d, y0 - y1);
  var s = tileSlab(x1 - x0, len);
  s.rotation.x = Math.atan2(y0 - y1, d);
  s.position.set((x0 + x1) / 2, (y0 + y1) / 2, z + d / 2);
  g.add(s);
  var b = new Batch();
  b.block(flat(PC.post), x0, x1, z + d - 0.04, z + d + 0.04, y1 - 0.1, y1 + 0.02);
  g.add(b.group());
  return g;
}

// a wall of boards and battens on a stone course along x at z (or along z at x) between a and c, H high, with gaps [middle, width]
function petWall(b, along, at, a, c, H, gaps, corr) {
  whCuts(a, c, gaps).forEach(function (s) {
    var x0 = along === 'x' ? s[0] : at - 0.12;
    var x1 = along === 'x' ? s[1] : at + 0.12;
    var z0 = along === 'x' ? at - 0.12 : s[0];
    var z1 = along === 'x' ? at + 0.12 : s[1];
    b.block(flat(PC.stone), x0 - 0.02, x1 + 0.02, z0 - 0.02, z1 + 0.02, 0, 0.3);
    b.block(flat(corr ? PC.corr : PC.board), x0, x1, z0, z1, 0.3, H - 0.12);
    b.block(flat(PC.cap), x0 - 0.03, x1 + 0.03, z0 - 0.03, z1 + 0.03, H - 0.12, H);
    var step = corr ? 0.5 : 0.8;
    for (var t = Math.ceil(s[0] / step) * step; t < s[1]; t += step) {
      if (along === 'x') {
        b.block(flat(corr ? PC.rib : PC.batten), t - 0.03, t + 0.03, z0 - 0.015, z0, 0.3, H - 0.12);
        b.block(flat(corr ? PC.rib : PC.batten), t - 0.03, t + 0.03, z1, z1 + 0.015, 0.3, H - 0.12);
      } else {
        b.block(flat(corr ? PC.rib : PC.batten), x0 - 0.015, x0, t - 0.03, t + 0.03, 0.3, H - 0.12);
        b.block(flat(corr ? PC.rib : PC.batten), x1, x1 + 0.015, t - 0.03, t + 0.03, 0.3, H - 0.12);
      }
    }
  });
}

// the storefront: a stone course and a sill, timber posts every two units and a pane of glass between them
function petFront(b, x0, x1, z, gaps) {
  whCuts(x0, x1, gaps).forEach(function (s) {
    b.block(flat(PC.stone), s[0] - 0.02, s[1] + 0.02, z - 0.14, z + 0.14, 0, 0.3);
    b.block(flat(PC.cap), s[0], s[1], z - 0.13, z + 0.13, 0.3, 0.38);
    b.block(flat(PC.post), s[0], s[1], z - 0.1, z + 0.1, 1.08, 1.2);
    var n = Math.max(1, Math.round((s[1] - s[0]) / 2));
    var st = (s[1] - s[0]) / n;
    for (var i = 0; i <= n; i++) b.block(flat(PC.post), s[0] + i * st - 0.07, s[0] + i * st + 0.07, z - 0.07, z + 0.07, 0.38, 1.2);
    for (var j = 0; j < n; j++) {
      var pane = new THREE.Mesh(new THREE.BoxGeometry(st - 0.14, 0.7, 0.03), glass);
      pane.position.set(s[0] + (j + 0.5) * st, 0.73, z);
      root.add(pane);
    }
  });
}

// the gabled entrance: a tiled gable on two posts over the walkway, out on the patio so the doors and the sign over them stay in view
// behind it; its board carries the second line of the name
function petPortal(x, zs, hw) {
  var b = new Batch();
  var z = zs - 0.1;
  [-1, 1].forEach(function (sd) {
    b.block(flat(PC.post), x + sd * hw - 0.1, x + sd * hw + 0.1, z - 0.1, z + 0.1, 0, 1.0);
    b.block(flat(PC.stone), x + sd * hw - 0.16, x + sd * hw + 0.16, z - 0.16, z + 0.16, 0, 0.25);
  });
  b.block(flat(PC.post), x - hw - 0.2, x + hw + 0.2, z - 0.09, z + 0.09, 0.9, 1.02);
  b.block(flat(PC.post), x - hw - 0.2, x + hw + 0.2, zs - 0.8, zs - 0.7, 0.9, 1.02);
  root.add(b.group());
  var half = hw + 0.35;
  var rise = 0.34;
  var ang = Math.atan2(rise, half);
  [-1, 1].forEach(function (sd) {
    var s = tileSlab(Math.hypot(half, rise) + 0.1, 1.0);
    s.rotation.z = sd * ang;
    s.position.set(x - sd * half / 2, 1.02 + rise / 2, zs - 0.4);
    root.add(s);
  });
  // the gable end: boards in a triangle facing the street
  var c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  var g = c.getContext('2d');
  g.fillStyle = '#f4eddc';
  g.fillRect(0, 0, 256, 64);
  g.fillStyle = '#d9c9a8';
  for (var i = 0; i < 16; i++) g.fillRect(i * 16 + 7, 0, 2, 64);
  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  var sh = new THREE.Shape();
  sh.moveTo(0, 0);
  sh.lineTo(1, 0);
  sh.lineTo(0.5, 1);
  sh.lineTo(0, 0);
  var face = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide }));
  face.scale.set(2 * half, rise, 1);
  face.position.set(x - half, 1.02, zs + 0.12);
  face.castShadow = true;
  root.add(face);
  // the hanging board under the beam
  var bc = document.createElement('canvas');
  bc.width = 512;
  bc.height = 96;
  var bg = bc.getContext('2d');
  bg.fillStyle = '#1ea896';
  bg.fillRect(0, 0, 512, 96);
  bg.strokeStyle = '#f4eddc';
  bg.lineWidth = 6;
  bg.strokeRect(5, 5, 502, 86);
  dir(bg);
  bg.textAlign = 'center';
  bg.textBaseline = 'middle';
  bg.fillStyle = '#ffffff';
  var t2 = tl('sign.p_gable');
  fitFont(bg, [t2], 440, 56);
  bg.fillText(t2, 256, 52, 440);
  var btex = new THREE.CanvasTexture(bc);
  btex.colorSpace = THREE.SRGBColorSpace;
  var bd = new THREE.Mesh(new THREE.BoxGeometry(2 * hw - 0.3, 0.34, 0.05), [flat(PC.post), flat(PC.post), flat(PC.post), flat(PC.post), new THREE.MeshLambertMaterial({ map: btex }), flat(PC.post)]);
  bd.position.set(x, 0.75, z + 0.04);
  bd.rotation.x = 0.2;
  bd.castShadow = true;
  root.add(bd);
}

function buildPetCottage() {
  var e = SH.edge;
  var F = SH.front;
  var bk = SH.back;
  var sb = SH.sb;
  var wg = SH.wing;
  var b = new Batch();
  var pave = flat(PAVE);
  var asph = flat(ASPHALT);
  var paint = flat(PAINT);
  var L0 = SH.lot[0];
  var X0 = SH.garden.rect[0] - 1.5;
  // the pavement along the front, from the dog run's gate to the wing
  b.slab(pave, X0, wg + 0.6, F, L0, 0, 0.02);
  // the drive in on the east side of the lot, the aisle along it, the way out on the west, and the service road for the trucks
  b.slab(asph, SH.drive - 0.9, SH.drive + 0.9, SH.aisle - 1.2, 10.5, 0.008, 0.02);
  b.slab(asph, SH.exit - 0.9, SH.drive + 0.9, SH.aisle - 1.2, SH.aisle + 1.2, 0.008, 0.02);
  b.slab(asph, SH.exit - 0.9, SH.exit + 0.9, SH.aisle - 1.2, 10.5, 0.008, 0.02);
  b.slab(asph, SH.road - 1.0, SH.road + 1.0, SH.yard - 2.4, 10.5, 0.008, 0.02);
  [SH.road - 0.9, SH.road + 0.9].forEach(function (x) { b.slab(paint, x - 0.025, x + 0.025, SH.yard - 1.5, 9.5, 0.02, 0.008); });
  // the back court: asphalt behind the stockroom, fenced all round with a gap for the truck lane that runs to the road, a trailer parked
  // at its west end and the bin pen east of it
  var cz0 = -23.4;
  b.slab(asph, -4, 4, cz0, sb - 0.3, 0.008, 0.02);
  b.slab(asph, 4, SH.road + 1.0, SH.yard - 1.2, SH.yard + 1.2, 0.008, 0.02);
  PLAN.docks.forEach(function (d) {
    b.slab(paint, d - 1.35, d - 1.29, sb - 4.6, sb - 0.6, 0.014, 0.006);
    b.slab(paint, d + 1.29, d + 1.35, sb - 4.6, sb - 0.6, 0.014, 0.006);
    b.slab(flat(0x8b8f99), d - 1.2, d + 1.2, sb - 0.6, sb - 0.3, 0.12, 0.12);
    b.block(flat(0x1f2229), d - 1.0, d - 0.7, sb - 0.32, sb - 0.1, 0.12, 0.5);
    b.block(flat(0x1f2229), d + 0.7, d + 1.0, sb - 0.32, sb - 0.1, 0.12, 0.5);
  });
  whFence(b, -4, cz0, 4, cz0);
  whFence(b, -4, cz0, -4, sb - 0.3);
  whFence(b, 4, cz0, 4, sb - 0.3, [[SH.yard - 1.4, SH.yard + 1.4]]);
  whFence(b, 11.8, sb - 3.0, 17.0, sb - 3.0);
  whFence(b, 11.8, sb - 3.0, 11.8, sb - 0.3);
  whFence(b, 17.0, sb - 3.0, 17.0, sb - 0.3);
  // a hedge between the pavement and the lot's west end, a bed of bushes along the foundation of the stockroom
  var soil = flat(0x6b5a45);
  b.slab(soil, -e - 0.7, -e - 0.2, sb + 0.2, bk - 0.1, 0.1, 0.1);
  for (var bz = sb + 0.6; bz < bk - 0.3; bz += 0.8) b.add('nature/plant_bush', -e - 0.45, bz, bz * 1.7);
  decor(SH.decor.out);
  root.add(b.group());
  var grounds = scatterNature(SH.nature.zones, SH.nature.clear, null, NATURE_SEED);
  plantNature(grounds, root);
  siteTrees = grounds.trees;
  wash = new THREE.Mesh(new THREE.PlaneGeometry(wg + e, F - sb).rotateX(-Math.PI / 2), washMat);
  wash.position.set((wg - e) / 2, 0.08, (F + sb) / 2);
  wash.renderOrder = 2;
  root.add(wash);
  // the building: the hall's and the wing's walls in boards, the stockroom's in corrugated sheet
  var wb = new Batch();
  var gaps = PLAN.doors.map(function (d) { return [d, 1.0]; });
  petWall(wb, 'z', -e, bk, F, 1.0, [[-3.8, 1.6]]);
  petWall(wb, 'z', e, bk, F, 1.0, [[-3.9, 1.6]]);
  petWall(wb, 'z', wg, bk, F, 1.0, []);
  petWall(wb, 'x', bk, -e, wg, 1.45, gaps);
  petWall(wb, 'z', -e, sb, bk, 1.45, [], true);
  petWall(wb, 'z', 11.6, sb, bk, 1.0, [[-12.6, 1.2]]);
  petWall(wb, 'z', wg, sb, bk, 1.45, [], true);
  petWall(wb, 'x', sb, -e, wg, 1.7, PLAN.docks.map(function (d) { return [d, 2.4]; }), true);
  // the corners are posts; each dock door has a header and a pair of jambs
  [[-e, F], [e, F], [wg, F], [-e, bk], [wg, bk], [-e, sb], [wg, sb]].forEach(function (c) { wb.block(flat(PC.post), c[0] - 0.15, c[0] + 0.15, c[1] - 0.15, c[1] + 0.15, 0, c[1] === F ? 1.3 : 1.7); });
  PLAN.docks.forEach(function (d) {
    wb.block(flat(0xd5dae0), d - 1.2, d + 1.2, sb - 0.06, sb + 0.06, 1.45, 1.7);
    [-1, 1].forEach(function (s) { wb.block(flat(PC.post), d + s * 1.25 - 0.06, d + s * 1.25 + 0.06, sb - 0.12, sb + 0.12, 0, 1.7); });
  });
  root.add(wb.group());
  var fb = new Batch();
  petFront(fb, -e, wg, F, PLAN.entrances.map(function (en) { return [en.x, en.w]; }));
  PLAN.entrances.forEach(function (en) {
    [-1, 1].forEach(function (sd) {
      var px = en.x + sd * (en.w / 2 + 0.12);
      fb.block(flat(PC.post), px - 0.12, px + 0.12, F - 0.12, F + 0.12, 0, 1.9);
      fb.block(flat(PC.stone), px - 0.18, px + 0.18, F - 0.18, F + 0.18, 0, 0.25);
    });
  });
  root.add(fb.group());
  // awnings over the front either side of the entrance and over the salon
  root.add(awning(-e, -3.0, F + 0.1, 0.9, 1.05, 0.8));
  root.add(awning(3.0, e, F + 0.1, 0.9, 1.05, 0.8));
  root.add(awning(e + 0.1, wg + 0.2, F + 0.1, 1.1, 1.05, 0.8));
  PLAN.entrances.forEach(function (en) { petPortal(en.x, F + 1.95, en.w / 2 + 0.55); });
  var hb = new Batch();
  hb.slab(flat(0xe8b923), -e, e, bk - 0.08, bk + 0.08, 0.03, 0.01);
  PLAN.doors.forEach(function (d) { hb.slab(flat(0xd9c9a8), d - 0.5, d + 0.5, bk - 0.2, bk + 0.2, 0.034, 0.008); });
  root.add(hb.group());
  root.add(boardFace({ text: 'board.p_salon', x: (e + wg) / 2, z: F + 1.24, y: 0.95, w: 1.5, h: 0.4, r: 0 }));
  PLAN.doors.forEach(function (d) {
    stockDoor(d);
    sdoors[sdoors.length - 1].leaf.visible = false;
  });
  buildPetLot();
  whDock();
  buildPetPylon();
  buildDoors();
}

// the lot in front: bare ground with a few cones, then asphalt, nose-in stalls against the pavement and across the aisle, lamps, a hedge
// bed along the street and a bay for the disabled by the walkway, one level at a time
function buildPetLot() {
  var lv = levels(4);
  var X0 = SH.lotX[0];
  var X1 = SH.lotX[1];
  var z0 = SH.lot[0];
  var z1 = SH.lot[1];
  lv[0].slab(flat(GRAVEL), X0, X1, z0, z1, 0.006, 0.02);
  [[X0 + 1.5, z0 + 1.4], [X1 - 1.5, z0 + 1.4], [X0 + 2.5, z1 - 1.2], [X1 - 3, z1 - 1.2], [-4, z0 + 2.7], [4, z0 + 2.7]].forEach(function (c) { lv[0].add('roads/construction-cone', c[0], c[1], 0); });
  for (var l = 1; l <= 4; l++) lv[l].slab(flat(ASPHALT), X0, X1, z0, z1, 0.008, 0.02);
  var paint = flat(PAINT);
  var rows = [[z0 + 0.2, z0 + 1.8, -1], [z1 - 1.6, z1, 1]];
  var lines = {};
  for (var bx = X0 + 0.5; bx < X1; bx++) {
    if (SH.walks.some(function (w) { return Math.abs(bx - w) < 1.5; })) continue;
    for (var r = 0; r < 2; r++) {
      var rz = rows[r];
      var unlock = Math.abs(bx) < 6 ? 1 + r : 3 + r;
      bays.push({ x: bx, z: (rz[0] + rz[1]) / 2, nose: rz[2], lv: unlock, car: null });
      [bx - 0.5, bx + 0.5].forEach(function (px) {
        var key = px + ':' + r;
        if (lines[key]) return;
        lines[key] = 1;
        for (var u = unlock; u <= 4; u++) lv[u].slab(paint, px - 0.03, px + 0.03, rz[0] + 0.1, rz[1] - 0.1, 0.02, 0.008);
      });
    }
  }
  for (var hu = 1; hu <= 4; hu++) {
    lv[hu].slab(flat(0x3c63a8), 1.28, 2.12, rows[0][0] + 0.15, rows[0][1] - 0.15, 0.018, 0.008);
    lv[hu].slab(paint, 1.58, 1.82, rows[0][0] + 0.55, rows[0][0] + 0.9, 0.026, 0.008);
  }
  for (var wl = 0; wl <= 4; wl++) SH.walks.forEach(function (w) { lv[wl].slab(flat(PAVE), w - 1.2, w + 1.2, z0, z1 + 0.6, 0.012, 0.02); });
  // lamps stand on stall lines
  [[1, -7.8, z0 + 0.1], [1, 8.2, z0 + 0.1], [3, -4.8, z1 - 0.1], [3, 4.2, z1 - 0.1], [4, 12.2, z0 + 0.1], [4, 12.2, z1 - 0.1]].forEach(function (p) {
    for (var u = p[0]; u <= 4; u++) lamp(lv[u], 'roads/light-square', p[1], p[2], p[2] < 6 ? Math.PI : 0);
  });
  var cuts = [[X0, SH.walks[0] - 1.2], [SH.walks[0] + 1.2, X1]];
  cuts.forEach(function (c) { lv[4].slab(flat(0x6b5a45), c[0], c[1], z1 + 0.15, z1 + 0.6, 0.1, 0.1); });
  for (var hx = X0 + 0.5; hx < X1; hx += 0.9) {
    var inBed = cuts.some(function (c) { return hx > c[0] + 0.2 && hx < c[1] - 0.2; });
    var atPost = SH.pylon && [-1.1, 1.1].some(function (o) { return Math.abs(hx - SH.pylon[0] - o) < 0.4; });
    if (inBed && !atPost) lv[4].add('nature/plant_bush', hx, z1 + 0.38, hx * 1.7);
  }
  var pl = finishPlace('lot', lv);
  pl.pick = addPick('lot', (X0 + X1) / 2, (z0 + z1) / 2, X1 - X0, z1 - z0);
}

// the pylon at the street: the store's name on a board between two posts
function buildPetPylon() {
  var g = new THREE.Group();
  var posts = [];
  [-1, 1].forEach(function (sd) {
    var post = new THREE.Mesh(new THREE.BoxGeometry(0.2, 4.4, 0.2), flat(PC.post));
    post.position.set(sd * 1.1, 2.2, -0.16);
    post.castShadow = true;
    g.add(post);
    posts.push(post);
  });
  var c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  var cx = c.getContext('2d');
  cx.fillStyle = '#f4eddc';
  cx.fillRect(0, 0, 512, 256);
  rr(cx, 14, 14, 484, 228, 26);
  cx.fillStyle = '#1ea896';
  cx.fill();
  cx.lineWidth = 6;
  cx.strokeStyle = '#f4eddc';
  cx.stroke();
  dir(cx);
  cx.textAlign = 'center';
  cx.textBaseline = 'middle';
  cx.fillStyle = '#f4eddc';
  var t1 = tl('sign.p_pet');
  fitFont(cx, [t1], 440, 120);
  cx.fillText(t1, 256, 108, 440);
  cx.fillStyle = '#ffe9a8';
  var t2 = tl('sign.p_gable');
  fitFont(cx, [t2], 400, 56);
  cx.fillText(t2, 256, 184, 400);
  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  var mat = new THREE.MeshLambertMaterial({ map: tex, emissiveMap: tex, emissive: 0x000000 });
  var board = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.6, 0.16), [flat(0x3a3d4a), flat(0x3a3d4a), flat(0x3a3d4a), flat(0x3a3d4a), mat, flat(0x3a3d4a)]);
  board.position.y = 4.0;
  board.castShadow = true;
  g.add(board);
  g.position.set(SH.pylon[0], 0, SH.pylon[1]);
  root.add(g);
  pylon = { c: c, tex: tex, mat: mat, big: null, posts: posts, board: board, own: true };
}

// a run of timber fence on posts from (x0, z0) to (x1, z1): a post every unit and two rails, with gaps [from, to] along the run left open
function petFence(b, x0, z0, x1, z1, gaps) {
  var along = Math.abs(x1 - x0) >= Math.abs(z1 - z0);
  var a0 = along ? Math.min(x0, x1) : Math.min(z0, z1);
  var a1 = along ? Math.max(x0, x1) : Math.max(z0, z1);
  var at = along ? z0 : x0;
  function put(p0, p1, y0, y1, th) {
    if (along) b.block(flat(PC.post), p0, p1, at - th, at + th, y0, y1);
    else b.block(flat(PC.post), at - th, at + th, p0, p1, y0, y1);
  }
  var p = a0;
  var runs = [];
  (gaps || []).slice().sort(function (g, h) { return g[0] - h[0]; }).forEach(function (g) { runs.push([p, g[0]]); p = g[1]; });
  runs.push([p, a1]);
  runs.forEach(function (r) {
    if (r[1] - r[0] < 0.05) return;
    var n = Math.max(1, Math.round((r[1] - r[0]) / 1.1));
    var st = (r[1] - r[0]) / n;
    for (var i = 0; i <= n; i++) put(r[0] + i * st - 0.06, r[0] + i * st + 0.06, 0, 0.8, 0.06);
    put(r[0], r[1], 0.62, 0.7, 0.025);
    put(r[0], r[1], 0.34, 0.42, 0.025);
  });
}

// The dog run: a turf yard behind a timber fence on the lot's west side, bare but for a bench or two until the levels bring the agility
// course, a shade roof, and water bowls, waste stations and lamps
function buildDogRun() {
  var lv = levels(4);
  var x0 = SH.garden.rect[0];
  var x1 = SH.garden.rect[1];
  var z0 = SH.garden.rect[2];
  var z1 = SH.garden.rect[3];
  var gx = SH.garden.gate;
  var step = (x1 - x0) / 5;
  [[0.9, 6.9], [6.2, 1.2], [5.8, 7.0]].forEach(function (p, i) { lv[0].add('furn/bench', x0 + p[0], z0 + p[1], i % 2 ? 0 : -Math.PI / 2); });
  lv[0].add('nature/flower_yellowA', x0 + 3.5, z0 + 6.0, 1);
  // level 1: the turf, the fence all round with the gate on the front, the pavement to the gate and the board over it
  lv[1].slab(flat(0x8fbf6a), x0, x1, z0, z1, 0.006, 0.02);
  lv[1].slab(flat(PAVE), gx - step / 2, gx + step / 2, z1, SH.lot[0], 0.004, 0.02);
  var fb = new Batch();
  petFence(fb, x0, z0, x1, z0);
  petFence(fb, x0, z0, x0, z1);
  petFence(fb, x1, z0, x1, z1);
  petFence(fb, x0, z1, x1, z1, [[gx - step / 2, gx + step / 2]]);
  [-1, 1].forEach(function (o) { fb.block(flat(PC.post), gx + o * step / 2 - 0.08, gx + o * step / 2 + 0.08, z1 - 0.08, z1 + 0.08, 0, 1.1); });
  fb.block(flat(PC.post), gx - step / 2, gx + step / 2, z1 - 0.05, z1 + 0.05, 0.96, 1.1);
  lv[1].take(fb);
  boardAtlas(lv[1], { text: 'board.p_dogrun', x: gx, y: 0.7, z: z1 + 0.07, w: step - 0.2, h: 0.28 });
  var wood = flat(0xc89b5f);
  var white = flat(0xf4eddc);
  var red = flat(0xd9522b);
  var blue = flat(0x3b82c4);
  // level 2: a row of jumps, a weave of poles, a tunnel and a seesaw
  [[1.5, 3.6], [1.5, 5.0], [1.5, 6.4]].forEach(function (p) {
    var jx = x0 + p[0];
    var jz = z0 + p[1];
    lv[2].block(wood, jx - 0.6, jx - 0.54, jz - 0.04, jz + 0.04, 0, 0.5);
    lv[2].block(wood, jx + 0.54, jx + 0.6, jz - 0.04, jz + 0.04, 0, 0.5);
    lv[2].block(red, jx - 0.6, jx + 0.6, jz - 0.03, jz + 0.03, 0.34, 0.4);
    lv[2].block(white, jx - 0.6, jx + 0.6, jz - 0.03, jz + 0.03, 0.44, 0.5);
  });
  for (var wp = 0; wp < 6; wp++) lv[2].block(white, x0 + 5.0 - 0.03, x0 + 5.0 + 0.03, z0 + 0.8 + wp * 0.38 - 0.03, z0 + 0.8 + wp * 0.38 + 0.03, 0, 0.6);
  lv[2].block(blue, x0 + 4.5, x0 + 6.3, z0 + 3.2, z0 + 3.9, 0, 0.5);
  lv[2].block(flat(0x2d5d95), x0 + 4.7, x0 + 6.1, z0 + 3.3, z0 + 3.8, 0.5, 0.6);
  lv[2].block(wood, x0 + 4.6, x0 + 6.4, z0 + 5.3, z0 + 5.9, 0.12, 0.2);
  lv[2].block(red, x0 + 5.4, x0 + 5.7, z0 + 5.2, z0 + 6.0, 0, 0.14);
  // level 3: a timber pergola with a canvas shade on four posts, with benches under it
  var sx0 = x0 + 0.4;
  var sx1 = x0 + 2.9;
  var sz0 = z0 + 0.4;
  var sz1 = z0 + 2.4;
  [[sx0, sz0], [sx1, sz0], [sx0, sz1], [sx1, sz1]].forEach(function (p) { lv[3].block(flat(PC.post), p[0] - 0.08, p[0] + 0.08, p[1] - 0.08, p[1] + 0.08, 0, 1.2); });
  [sz0, sz1].forEach(function (z) { lv[3].block(flat(PC.post), sx0 - 0.2, sx1 + 0.2, z - 0.07, z + 0.07, 1.12, 1.22); });
  for (var sl = 0; sl <= 8; sl++) lv[3].block(flat(PC.post), sx0 - 0.2 + sl * (sx1 - sx0 + 0.4) / 8 - 0.04, sx0 - 0.2 + sl * (sx1 - sx0 + 0.4) / 8 + 0.04, sz0 - 0.2, sz1 + 0.2, 1.22, 1.28);
  for (var cs = 0; cs < 4; cs++) lv[3].block(flat(0x4f8f5a), sx0 - 0.2 + (cs * 2 + 0.2) * (sx1 - sx0 + 0.4) / 8, sx0 - 0.2 + (cs * 2 + 1.8) * (sx1 - sx0 + 0.4) / 8, sz0 - 0.15, sz1 + 0.15, 1.28, 1.3);
  lv[3].add('furn/bench', (sx0 + sx1) / 2, sz0 + 0.8, 0);
  lv[3].add('furn/bench', (sx0 + sx1) / 2, sz1 - 0.6, Math.PI);
  // level 4: water bowls, waste stations, lamps and a few dogs at play
  [[3.0, 0.6], [6.4, 4.6], [0.7, 4.4]].forEach(function (p) { lv[4].add('pw/Bowl_01*3', x0 + p[0], z0 + p[1], 0); });
  [[0.6, 5.4], [6.5, 2.4], [3.0, 7.2]].forEach(function (p) {
    lv[4].block(flat(0x3f6f4a), x0 + p[0] - 0.05, x0 + p[0] + 0.05, z0 + p[1] - 0.05, z0 + p[1] + 0.05, 0, 0.5);
    lv[4].block(flat(0x2f2f35), x0 + p[0] - 0.1, x0 + p[0] + 0.1, z0 + p[1] - 0.08, z0 + p[1] + 0.08, 0.5, 0.62);
  });
  [[x1 - 0.3, z0 + 0.3], [x1 - 0.3, z0 + 6.8], [x0 + 0.3, z1 - 0.8]].forEach(function (p) { lamp(lv[4], 'roads/light-square', p[0], p[1], Math.PI); });
  [['pets/animal-dog*4.4', 2.4, 2.8, 0.8], ['pets/animal-dog*4', 6.0, 4.4, -1.2], ['pets/animal-fox*4', 2.6, 5.6, 2.4], ['pets/animal-dog*4', 5.6, 6.6, 1.2]].forEach(function (a) { lv[4].add(a[0], x0 + a[1], z0 + a[2], a[3]); });
  var pl = finishYard(lv);
  return pl;
}

// The Toy Barn: a colour-blocked big box with a blue entrance tower and four giant cube pets in front, a wide lot of three stall rows
// on two aisles, the gift wing on the east side, a fenced truck court behind and the play yard with its ride-on track beside the lot.
// The walls stay low for good: the camera looks in over them from the front and turns a quarter either way
var TB = { red: 0xd93a30, yellow: 0xf2c230, blue: 0x2f6fd0, green: 0x3fa34d, navy: 0x233f87, white: 0xfbf7ee, cap: 0xf4f0e6, sheet: 0xdfe3e8, rib: 0xb5bcc7, base: 0x8e939c };
var TB_COLS = [TB.red, TB.yellow, TB.blue, TB.green];

// the colour of the three-unit block of wall that holds x; the blocks run red, yellow, blue, green along the building
function tbCol(x) {
  return TB_COLS[(((Math.floor(x / 3 + 0.001)) % 4) + 4) % 4];
}

// the end of the block that starts at lo
function tbNext(lo) {
  return (Math.floor(lo / 3 + 0.001) + 1) * 3;
}

// a wall along x at z, or along z at x, between a and c with gaps [middle, width]: painted blocks, or corrugated sheet for the stockroom
function toyWall(b, along, at, a, c, H, gaps, sheet) {
  function rc(lo, hi, th, y0, y1, col) {
    if (along === 'x') b.block(flat(col), lo, hi, at - th, at + th, y0, y1);
    else b.block(flat(col), at - th, at + th, lo, hi, y0, y1);
  }
  whCuts(a, c, gaps).forEach(function (s) {
    if (sheet) {
      rc(s[0] - 0.02, s[1] + 0.02, 0.14, 0, 0.3, TB.base);
      rc(s[0], s[1], 0.12, 0.3, H - 0.12, TB.sheet);
      for (var t = Math.ceil(s[0] / 0.5) * 0.5; t < s[1]; t += 0.5) {
        if (along === 'x') {
          b.block(flat(TB.rib), t - 0.03, t + 0.03, at - 0.135, at - 0.12, 0.3, H - 0.12);
          b.block(flat(TB.rib), t - 0.03, t + 0.03, at + 0.12, at + 0.135, 0.3, H - 0.12);
        } else {
          b.block(flat(TB.rib), at - 0.135, at - 0.12, t - 0.03, t + 0.03, 0.3, H - 0.12);
          b.block(flat(TB.rib), at + 0.12, at + 0.135, t - 0.03, t + 0.03, 0.3, H - 0.12);
        }
      }
    } else {
      var lo = s[0];
      while (lo < s[1] - 0.01) {
        var hi = Math.min(s[1], tbNext(lo));
        rc(lo, hi, 0.12, 0, H - 0.12, tbCol(lo + 0.01));
        lo = hi;
      }
    }
    rc(s[0] - 0.03, s[1] + 0.03, 0.15, H - 0.12, H, TB.cap);
  });
}

// the storefront: a coloured kerb, glass between white mullions, and a header band in the colour two blocks along
function toyFront(b, x0, x1, z, gaps) {
  whCuts(x0, x1, gaps).forEach(function (s) {
    var lo = s[0];
    while (lo < s[1] - 0.01) {
      var hi = Math.min(s[1], tbNext(lo));
      b.block(flat(tbCol(lo + 0.01)), lo, hi, z - 0.14, z + 0.14, 0, 0.5);
      b.block(flat(TB.white), lo, hi, z - 0.12, z + 0.12, 1.12, 1.17);
      b.block(flat(tbCol(lo + 6.01)), lo, hi, z - 0.14, z + 0.14, 1.17, 1.3);
      var pane = new THREE.Mesh(new THREE.BoxGeometry(hi - lo - 0.1, 0.62, 0.03), glass);
      pane.position.set((lo + hi) / 2, 0.81, z);
      root.add(pane);
      lo = hi;
    }
    for (var t = Math.ceil(s[0] / 1.5) * 1.5; t < s[1] + 0.01; t += 1.5) b.block(flat(TB.white), t - 0.04, t + 0.04, z - 0.1, z + 0.1, 0.5, 1.12);
    b.block(flat(TB.white), s[0] - 0.05, s[0] + 0.05, z - 0.1, z + 0.1, 0.5, 1.12);
    b.block(flat(TB.white), s[1] - 0.05, s[1] + 0.05, z - 0.1, z + 0.1, 0.5, 1.12);
  });
}

var stripeTex = null;
function stripeMat() {
  if (!stripeTex) {
    var c = document.createElement('canvas');
    c.width = 128;
    c.height = 8;
    var g = c.getContext('2d');
    for (var i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? '#fbf7ee' : '#d93a30';
      g.fillRect(i * 16, 0, 16, 8);
    }
    stripeTex = new THREE.CanvasTexture(c);
    stripeTex.colorSpace = THREE.SRGBColorSpace;
    stripeTex.wrapS = stripeTex.wrapT = THREE.RepeatWrapping;
  }
  return new THREE.MeshLambertMaterial({ map: stripeTex });
}

// a pent awning of red and white canvas: high edge on the wall at y0, low edge d out at y1, with a striped valance on the low edge
function stripedAwning(x0, x1, z, d, y0, y1) {
  var g = new THREE.Group();
  var len = Math.hypot(d, y0 - y1);
  var geo = new THREE.BoxGeometry(x1 - x0, 0.04, len);
  var uv = geo.attributes.uv;
  for (var i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (x1 - x0) / 1.6, uv.getY(i));
  var s = new THREE.Mesh(geo, stripeMat());
  s.rotation.x = Math.atan2(y0 - y1, d);
  s.position.set((x0 + x1) / 2, (y0 + y1) / 2, z + d / 2);
  s.castShadow = true;
  g.add(s);
  var b = new Batch();
  var n = Math.round((x1 - x0) / 0.4);
  for (var k = 0; k < n; k++) {
    var xa = x0 + k * (x1 - x0) / n;
    b.block(flat(k % 2 ? TB.white : TB.red), xa, xa + (x1 - x0) / n, z + d - 0.02, z + d + 0.02, y1 - 0.14, y1 + 0.02);
  }
  g.add(b.group());
  return g;
}

// a letter on a cube, drawn on a canvas
function abcCube(letter, col, k) {
  var c = document.createElement('canvas');
  c.width = c.height = 64;
  var g = c.getContext('2d');
  g.fillStyle = col;
  g.fillRect(0, 0, 64, 64);
  g.fillStyle = '#fbf7ee';
  g.fillRect(6, 6, 52, 52);
  g.fillStyle = col;
  g.font = '800 46px "Arial Black", Impact, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(letter, 32, 36);
  var t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  var m = new THREE.Mesh(new THREE.BoxGeometry(k, k, k), new THREE.MeshLambertMaterial({ map: t }));
  m.castShadow = true;
  return m;
}

// the entrance tower: two blue pillars either side of the doors with a beam across carrying the name, a striped cap, and a sculpture of
// stacked bricks and letter cubes on top. The beam's face stays clear of the doors' own sign, and the pillars are slim
function toyTower(x, hw) {
  var F = SH.front;
  var b = new Batch();
  var z0 = F;
  var z1 = F + 0.5;
  [-1, 1].forEach(function (sd) {
    var px0 = sd > 0 ? x + hw : x - hw - 0.6;
    b.block(flat(TB.navy), px0 - 0.04, px0 + 0.64, z0 - 0.04, z1 + 0.04, 0, 0.25);
    b.block(flat(TB.blue), px0, px0 + 0.6, z0, z1, 0.25, 2.6);
    b.block(flat(TB.yellow), px0 - 0.02, px0 + 0.62, z0 - 0.02, z1 + 0.02, 1.3, 1.45);
  });
  var bx0 = x - hw - 0.6;
  var bx1 = x + hw + 0.6;
  b.block(flat(TB.blue), bx0, bx1, z1 - 0.22, z1 - 0.05, 2.05, 2.6);
  var n = Math.round((bx1 - bx0 + 0.4) / 0.4);
  for (var k = 0; k < n; k++) {
    var xa = bx0 - 0.2 + k * (bx1 - bx0 + 0.4) / n;
    b.block(flat(k % 2 ? TB.white : TB.red), xa, xa + (bx1 - bx0 + 0.4) / n, z1 - 0.3, z1 + 0.1, 2.6, 2.68);
  }
  // the sculpture: bricks stacked on the west half, letter cubes on the east
  var BRICK = ['brick/none-hq-brick-2x4%=d93a30*3', 'brick/none-hq-brick-2x4%=f2c230*3', 'brick/none-hq-brick-2x4%=2f6fd0*3', 'brick/none-hq-brick-2x2%=3fa34d*3',
    'brick/none-hq-brick-2x2%=f2c230*3', 'brick/none-hq-brick-slope-2x2%=d93a30*3'];
  var sy = 2.68;
  var sz = F + 0.3;
  b.add(BRICK[0], x - 1.95, sz, 0, sy);
  b.add(BRICK[1], x - 0.9, sz, 0, sy);
  b.add(BRICK[2], x - 1.45, sz, 0, sy + 0.29);
  root.add(b.group());
  var cubes = [['A', '#d93a30', x + 0.5, sy, 0.1], ['B', '#2f6fd0', x + 1.05, sy, -0.12], ['C', '#3fa34d', x + 1.6, sy, 0.2]];
  cubes.forEach(function (q) {
    var m = abcCube(q[0], q[1], 0.45);
    m.position.set(q[2], q[3] + 0.225, sz);
    m.rotation.y = q[4];
    root.add(m);
  });
  // the name on the beam's face
  var c = document.createElement('canvas');
  c.width = 1024;
  c.height = 120;
  var g = c.getContext('2d');
  g.fillStyle = '#233f87';
  g.fillRect(0, 0, 1024, 120);
  rr(g, 8, 8, 1008, 104, 16);
  g.lineWidth = 6;
  g.strokeStyle = '#fbf7ee';
  g.stroke();
  dir(g);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  var t1 = tl('sign.t_toy_big');
  fitFont(g, [t1], 900, 76);
  g.fillStyle = '#d93a30';
  g.fillText(t1, 514, 66, 900);
  g.fillStyle = '#f2c230';
  g.fillText(t1, 512, 62, 900);
  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  var w = bx1 - bx0 - 0.2;
  var edge = flat(TB.blue);
  var bh = w * 120 / 1024;
  var glow = new THREE.MeshLambertMaterial({ map: tex, emissiveMap: tex, emissive: 0x000000 });
  glowMats.push(glow);
  var board = new THREE.Mesh(new THREE.BoxGeometry(w, bh, 0.1), [edge, edge, edge, edge, glow, edge]);
  board.position.set(x, 2.6 - bh / 2 - 0.02, z1);
  board.castShadow = true;
  root.add(board);
}

// the four giant cube pets, each on its own coloured plinth along the front, facing the lot
function toyMascots() {
  var b = new Batch();
  var F = SH.front;
  [['pets/animal-giraffe*8', -10.4, TB.yellow], ['pets/animal-elephant*8', -6.6, TB.blue], ['pets/animal-panda*8', 6.6, TB.red], ['pets/animal-lion*8', 10.4, TB.green]].forEach(function (m) {
    b.block(flat(TB.white), m[1] - 0.8, m[1] + 0.8, F + 1.05, F + 1.95, 0, 0.08);
    b.block(flat(m[2]), m[1] - 0.72, m[1] + 0.72, F + 1.1, F + 1.9, 0.08, 0.34);
    b.add(m[0], m[1], F + 1.55, 0, 0.34);
  });
  root.add(b.group());
}

var TOY_ROWS = [[3.0, 4.4, -1, 5.0], [5.6, 7.0, 1, 5.0], [7.0, 8.4, -1, 9.0]];
var TOY_ISLES = [-6, 6, 14, 20];

// the lot in front: bare gravel with cones, then asphalt with nose-in stalls against the apron and a double row across the first aisle,
// the second aisle along the street, kerbed islands with trees, cart corrals and lamps, a bay for the disabled by the walkway and a
// hedge bed along the street, one level at a time
function buildToyLot() {
  var lv = levels(4);
  var X0 = SH.lotX[0];
  var X1 = SH.lotX[1];
  var z0 = SH.lot[0];
  var z1 = SH.lot[1];
  var paint = flat(PAINT);
  var lane = SH.garden.lane;
  lv[0].slab(flat(GRAVEL), X0, X1, z0, z1, 0.006, 0.02);
  [[X0 + 1.5, z0 + 1.4], [X1 - 1.5, z0 + 1.4], [X0 + 2.5, z1 - 1.2], [X1 - 3, z1 - 1.2], [-4, z0 + 2.7], [4, z0 + 2.7], [10, 6.3], [-14, 6]].forEach(function (c) { lv[0].add('roads/construction-cone', c[0], c[1], 0); });
  for (var l = 1; l <= 4; l++) lv[l].slab(flat(ASPHALT), X0, X1, z0, z1, 0.008, 0.02);
  var lines = {};
  for (var bx = -9.5; bx < 28; bx++) {
    if (SH.walks.some(function (w) { return Math.abs(bx - w) < 2; }) || Math.abs(bx - lane) < 1.8) continue;
    for (var r = 0; r < 3; r++) {
      var row = TOY_ROWS[r];
      if (r && TOY_ISLES.some(function (xi) { return Math.abs(bx - xi) < 1.9; })) continue;
      var unlock = Math.min(4, (Math.abs(bx) < 9 ? 1 : 2) + r);
      bays.push({ x: bx, z: (row[0] + row[1]) / 2, nose: row[2], lv: unlock, car: null, aisle: row[3] });
      var zf = row[2] < 0 ? row[0] : row[1];
      for (var u = unlock; u <= 4; u++) lv[u].slab(paint, bx - 0.5, bx + 0.5, zf - 0.03, zf + 0.03, 0.02, 0.008);
      [bx - 0.5, bx + 0.5].forEach(function (px) {
        var key = px + ':' + r;
        if (lines[key]) return;
        lines[key] = 1;
        for (var u2 = unlock; u2 <= 4; u2++) lv[u2].slab(paint, px - 0.03, px + 0.03, row[0] + 0.03, row[1] - 0.03, 0.02, 0.008);
      });
    }
  }
  // the bay for the disabled at the walkway's east side, the first stall of the apron row
  for (var hu = 1; hu <= 4; hu++) {
    lv[hu].slab(flat(0x3c63a8), 2.1, 2.9, z0 + 0.12, z0 + 1.13, 0.018, 0.008);
    lv[hu].slab(paint, 2.4, 2.6, z0 + 0.4, z0 + 0.8, 0.026, 0.008);
  }
  // the walkway across the lot and the footpath to the play yard, with zebra crossings over both aisles
  [[SH.walks[0], 1.2], [lane, 1.0]].forEach(function (p) {
    for (var wl = 0; wl <= 4; wl++) lv[wl].slab(flat(PAVE), p[0] - p[1], p[0] + p[1], z0, z1 + 0.6, 0.012, 0.02);
    [TOY_ROWS[0][3], TOY_ROWS[2][3]].forEach(function (ai) {
      for (var cl = 1; cl <= 4; cl++) for (var zs = -p[1] + 0.2; zs < p[1]; zs += 0.4) lv[cl].slab(paint, p[0] + zs - 0.12, p[0] + zs + 0.12, ai - 0.6, ai + 0.6, 0.024, 0.008);
    });
  });
  // the islands between the aisles, level 2: a kerb and grass, a cart corral on two of them; level 3: a tree and bushes; level 4: a lamp
  TOY_ISLES.forEach(function (xi, ii) {
    for (var il = 2; il <= 4; il++) {
      lv[il].block(flat(0xcfc9bd), xi - 1.4, xi + 1.4, 5.6, 8.4, 0, 0.1);
      lv[il].slab(flat(0x6fae4a), xi - 1.3, xi + 1.3, 5.7, 8.3, 0.11, 0.02);
    }
    if (ii < 2) {
      for (var cl2 = 2; cl2 <= 4; cl2++) {
        lv[cl2].add('pw/CartCorral_Outdoor_30*1.5', xi, 6.4, 0, 0.1);
        lv[cl2].add('pw/ShoppingCart_Nested_3_01*1.5', xi, 6.4, Math.PI / 2, 0.1);
      }
    } else {
      for (var fl = 2; fl <= 4; fl++) {
        lv[fl].add('nature/flower_redA', xi - 0.8, 6.3, 0, 0.1);
        lv[fl].add('nature/flower_yellowA', xi + 0.2, 6.3, 1, 0.1);
        lv[fl].add('nature/flower_purpleA', xi + 0.9, 6.5, 2, 0.1);
      }
    }
    for (var tl3 = 3; tl3 <= 4; tl3++) {
      lv[tl3].add('flora/sn-stylised-tree-8*0.25', xi - 0.3, 7.5, xi, 0.1);
      lv[tl3].add('nature/plant_bush', xi + 0.9, 7.7, xi * 1.7, 0.1);
      lv[tl3].add('nature/plant_bush', xi - 1.0, 7.2, xi * 0.7, 0.1);
    }
    lamp(lv[4], 'roads/light-square', xi + 0.9, 7.9, Math.PI);
  });
  // the narrow beds either end of the double row, east of the footpath and at the lot's west end
  [[27.2, 28.7, 5.6, 8.4], [-11.7, -10.4, 5.6, 8.4]].forEach(function (r) {
    for (var el = 2; el <= 4; el++) {
      lv[el].block(flat(0xcfc9bd), r[0], r[1], r[2], r[3], 0, 0.1);
      lv[el].slab(flat(0x6fae4a), r[0] + 0.1, r[1] - 0.1, r[2] + 0.1, r[3] - 0.1, 0.11, 0.02);
    }
    for (var bl = 3; bl <= 4; bl++) for (var bz = r[2] + 0.5; bz < r[3]; bz += 0.8) lv[bl].add('nature/plant_bush', (r[0] + r[1]) / 2, bz, bz * 1.7, 0.1);
  });
  // lamps along the apron edge and at the lot's corners
  [[1, -8.8, z0 + 0.1], [1, 8.8, z0 + 0.1], [3, -3.6, z0 + 0.1], [3, 4.4, z0 + 0.1], [4, 16.8, z0 + 0.1], [4, 22.4, z0 + 0.1], [4, -11.0, z0 + 0.1], [4, 27.8, z0 + 0.1]].forEach(function (p) {
    for (var ul = p[0]; ul <= 4; ul++) lamp(lv[ul], 'roads/light-square', p[1], p[2], Math.PI);
  });
  // a hedge bed along the street, open at the walkway, the footpath and the drives
  [[-11.6, -1.5], [1.5, lane - 1.2], [lane + 1.2, 28.6]].forEach(function (c) {
    lv[4].slab(flat(0x6b5a45), c[0], c[1], z1 + 0.15, z1 + 0.6, 0.1, 0.1);
    for (var hx = c[0] + 0.4; hx < c[1] - 0.2; hx += 0.9) {
      var atPost = SH.pylon && [-1.1, 1.1].some(function (o) { return Math.abs(hx - SH.pylon[0] - o) < 0.4; });
      if (!atPost) lv[4].add('nature/plant_bush', hx, z1 + 0.38, hx * 1.7);
    }
  });
  var pl = finishPlace('lot', lv);
  pl.pick = addPick('lot', (X0 + X1) / 2, (z0 + z1) / 2, X1 - X0, z1 - z0);
}

// the pylon by the street: the store's name on a board between two posts
function buildToyPylon() {
  var g = new THREE.Group();
  var posts = [];
  [[-1, TB.red], [1, TB.blue]].forEach(function (p) {
    var post = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.4, 0.2), flat(p[1]));
    post.position.set(p[0] * 1.1, 1.7, -0.16);
    post.castShadow = true;
    g.add(post);
    posts.push(post);
  });
  var c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  var cx = c.getContext('2d');
  cx.fillStyle = '#fbf7ee';
  cx.fillRect(0, 0, 512, 256);
  rr(cx, 14, 14, 484, 228, 26);
  cx.fillStyle = '#233f87';
  cx.fill();
  cx.lineWidth = 6;
  cx.strokeStyle = '#fbf7ee';
  cx.stroke();
  dir(cx);
  cx.textAlign = 'center';
  cx.textBaseline = 'middle';
  var t1 = tl('sign.t_toy');
  fitFont(cx, [t1], 440, 120);
  cx.fillStyle = '#f2c230';
  cx.fillText(t1, 256, 108, 440);
  cx.fillStyle = '#ffffff';
  var t2 = tl('sign.t_gable');
  fitFont(cx, [t2], 400, 56);
  cx.fillText(t2, 256, 184, 400);
  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  var mat = new THREE.MeshLambertMaterial({ map: tex, emissiveMap: tex, emissive: 0x000000 });
  var edge = flat(0x233f87);
  var board = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.4, 0.16), [edge, edge, edge, edge, mat, edge]);
  board.position.y = 2.7;
  board.castShadow = true;
  g.add(board);
  g.position.set(SH.pylon[0], 0, SH.pylon[1]);
  root.add(g);
  pylon = { c: c, tex: tex, mat: mat, big: null, posts: posts, board: board, own: true };
}

// the truck court behind the stockroom, fenced all round with a gap on the east for the truck lane to the service road
function toyCourt(b) {
  var sb = SH.sb;
  var cz0 = -31;
  var cz1 = sb - 0.1;
  var cx0 = -14;
  var cx1 = 20.2;
  var asph = flat(ASPHALT);
  var paint = flat(PAINT);
  var yel = flat(TB.yellow);
  b.slab(asph, cx0, cx1, cz0, cz1, 0.008, 0.02);
  // the lane to the road and the road itself, with a dashed centre line
  b.slab(asph, cx1, SH.road + 1.0, SH.yard - 1.2, SH.yard + 1.2, 0.008, 0.02);
  for (var dx = cx1 + 0.5; dx < SH.road - 0.8; dx += 1.2) b.slab(paint, dx, dx + 0.6, SH.yard - 0.03, SH.yard + 0.03, 0.02, 0.008);
  // each dock: a leveler with a hazard edge, bumpers, bollards, and paint lines either side of the bay
  PLAN.docks.forEach(function (d) {
    b.slab(paint, d - 1.35, d - 1.29, sb - 3.4, sb - 0.6, 0.014, 0.006);
    b.slab(paint, d + 1.29, d + 1.35, sb - 3.4, sb - 0.6, 0.014, 0.006);
    b.slab(flat(0x8b8f99), d - 1.2, d + 1.2, sb - 0.6, sb - 0.3, 0.12, 0.12);
    for (var h = 0; h < 6; h++) b.slab(h % 2 ? flat(0x24262c) : yel, d - 1.2 + h * 0.4, d - 0.8 + h * 0.4, sb - 0.72, sb - 0.6, 0.125, 0.006);
    b.block(flat(0x1f2229), d - 1.0, d - 0.7, sb - 0.32, sb - 0.1, 0.12, 0.5);
    b.block(flat(0x1f2229), d + 0.7, d + 1.0, sb - 0.32, sb - 0.1, 0.12, 0.5);
    [-1.6, 1.6].forEach(function (o) { b.block(yel, d + o - 0.07, d + o + 0.07, sb - 0.55, sb - 0.41, 0, 0.45); });
  });
  // a hazard strip along the foot of the back wall
  for (var hz = -SH.edge; hz < SH.wing - 0.4; hz += 0.5) b.slab(Math.round(hz / 0.5) % 2 ? flat(0x24262c) : yel, hz, hz + 0.5, sb - 0.5, sb - 0.16, 0.016, 0.006);
  // the lane the trucks follow, painted down the middle of the court
  for (var tx = -10; tx < 20; tx += 1.4) b.slab(paint, tx, tx + 0.7, SH.yard - 0.03, SH.yard + 0.03, 0.02, 0.008);
  // the fence all round, open at the building's walls and at the truck gate
  var gate = [SH.yard - 1.4, SH.yard + 1.4];
  whFence(b, cx0, cz0, cx1, cz0);
  whFence(b, cx0, cz0, cx0, cz1);
  whFence(b, cx0, cz1, -SH.edge - 0.12, cz1);
  whFence(b, cx1, cz0, cx1, cz1, [gate]);
  whFence(b, SH.wing + 0.12, cz1, cx1, cz1);
  // employee parking along the back fence: ten marked stalls and a few cars
  var staff = ['car/sedan', 'car/suv', 'car/van', 'car/hatchback-sports'];
  for (var ex = -13.4; ex < -3.3; ex += 1.0) b.slab(paint, ex - 0.03, ex + 0.03, cz0 + 0.1, cz0 + 1.4, 0.02, 0.008);
  [[-12.9, 0], [-11.9, 1], [-9.9, 2], [-8.9, 3], [-6.9, 0], [-4.9, 1]].forEach(function (c) { b.add(staff[c[1]], c[0], cz0 + 0.75, Math.PI); });
  // the pallet store behind the docks' middle: a painted yard with two rows of loaded pallets, roll cages, trolleys and a forklift
  [[-2.8, 5.8, -30.85, -30.8], [-2.8, 5.8, -28.75, -28.7], [-2.8, -2.75, -30.85, -28.7], [5.75, 5.8, -30.85, -28.7]].forEach(function (r) { b.slab(yel, r[0], r[1], r[2], r[3], 0.02, 0.008); });
  var pn = 0;
  for (var px = -2.2; px < 5.5; px += 0.9) {
    [-30.35, -29.35].forEach(function (pz, i) {
      pn++;
      if (i && pn % 5 === 0) return;
      b.add('pw/Pallet_01', px, pz, 0);
      var kind = (pn * 7 + i) % 3;
      if (kind === 2) for (var cr = 0; cr < 3; cr++) b.add('pw/SM_Crate_Plastic_01', px + (cr - 1) * 0.1, pz, cr, 0.06 + cr * 0.17);
      else b.add(kind ? 'pw/PalletLoad_Water_01' : 'pw/PalletLoad_Cases_01', px, pz, 0);
    });
  }
  [6.3, 6.9, 7.5].forEach(function (rx) { b.add('pw/RollCage_Loaded_01', rx, -30.4, 0); });
  [8.5, 9.2].forEach(function (rx) { b.add('pw/DeliveryBoxes_Dolly_01', rx, -30.2, 0); });
  forklift(b, 10.3, -30.7);
  // the bin pen at the east end: a baler, with the dumpsters, bales and pallets of the plan's outside pieces round it
  b.block(flat(0x2f56a8), 14.4, 16.0, -30.7, -29.7, 0.02, 0.95);
  b.block(flat(0x1f2229), 14.6, 15.8, -29.75, -29.65, 0.2, 0.5);
  b.block(flat(0xe8b923), 14.4, 16.0, -30.7, -30.6, 0.95, 1.05);
  [[11.2, 16.8, -30.85, -30.8], [11.2, 16.8, -29.2, -29.15], [11.2, 11.25, -30.85, -29.15], [16.75, 16.8, -30.85, -29.15]].forEach(function (r) { b.slab(yel, r[0], r[1], r[2], r[3], 0.02, 0.008); });
  [[19.6, -22.4], [-13.2, -28.1], [5.0, -21.1], [-5.0, -21.1]].forEach(function (c) { b.add('roads/construction-cone', c[0], c[1], 0); });
  // staging beside the dock apron, kept off the lane and the docks' backing paths: pallets and cages waiting to go in, returns and bales
  for (var sx = -13.3; sx < -10.4; sx += 0.9) {
    b.add('pw/Pallet_01', sx, -22.2, 0);
    b.add(sx > -12 ? 'pw/PalletLoad_Cases_01' : 'pw/PalletLoad_Water_01', sx, -22.2, 0);
    b.add('pw/RollCage_Loaded_01', sx, -23.5, 0);
  }
  for (var ux = 12.6; ux < 19.4; ux += 0.9) {
    b.add('pw/Pallet_01', ux, -22.0, 0);
    b.add(ux < 15 ? 'pw/PalletLoad_Cases_01' : 'pw/SM_Sack_Stack_01', ux, -22.0, 0);
    if (ux < 17) b.add('pw/CardboardBale_01', ux, -23.3, 0);
  }
  b.add('pw/PalletJack_01', 4.4, -21.6, 0.3);
  [-1.5, 1.5].forEach(function (cx) { b.add('pw/RollCage_Loaded_01', cx, -21.8, 0); });
  // planters and a hedge outside the fence
  for (var hx = cx0 + 0.6; hx < cx1; hx += 1.2) b.add('nature/plant_bush', hx, cz0 - 0.5, hx * 1.7);
  for (var hz = cz0 + 0.6; hz < sb - 1; hz += 1.2) b.add('nature/plant_bush', cx0 - 0.5, hz, hz * 1.7);
  [[-7.9, cz0 + 0.3], [2.0, cz0 + 0.3], [12.0, cz0 + 0.3]].forEach(function (p) { lamp(b, 'roads/light-square', p[0], p[1], 0); });
}

// the play yard: a turf yard behind a painted fence beside the lot, bare but for benches until the levels bring the oval ride-on track,
// ramps, cones and a sandpit, a shade sail with benches, then kites, a bubble machine, lamps and a few ride-ons parked
function toyFence(b, x0, z0, x1, z1, gaps) {
  var along = Math.abs(x1 - x0) >= Math.abs(z1 - z0);
  var a0 = along ? Math.min(x0, x1) : Math.min(z0, z1);
  var a1 = along ? Math.max(x0, x1) : Math.max(z0, z1);
  var at = along ? z0 : x0;
  function put(p0, p1, y0, y1, th, col) {
    if (along) b.block(flat(col), p0, p1, at - th, at + th, y0, y1);
    else b.block(flat(col), at - th, at + th, p0, p1, y0, y1);
  }
  var p = a0;
  var runs = [];
  (gaps || []).slice().sort(function (g, h) { return g[0] - h[0]; }).forEach(function (g) { runs.push([p, g[0]]); p = g[1]; });
  runs.push([p, a1]);
  runs.forEach(function (r) {
    if (r[1] - r[0] < 0.05) return;
    var n = Math.max(1, Math.round((r[1] - r[0]) / 0.5));
    var st = (r[1] - r[0]) / n;
    for (var i = 0; i <= n; i++) put(r[0] + i * st - 0.07, r[0] + i * st + 0.07, 0, i % 2 ? 0.7 : 0.8, 0.05, TB_COLS[(i + Math.round(r[0])) & 3]);
    put(r[0], r[1], 0.5, 0.56, 0.03, TB.white);
  });
}

// an oval ring between two ellipses, in colour, for the track and its kerbs
function toyRing(b, cx, cz, ax0, bz0, ax1, bz1, a0, a1, col, y) {
  function p(ax, bz, a) {
    return [cx + ax * Math.cos(a), cz + bz * Math.sin(a)];
  }
  b.geom(patch([p(ax1, bz1, a0), p(ax1, bz1, a1), p(ax0, bz0, a1), p(ax0, bz0, a0)]), flat(col), y);
}

function toyWedge(b, col, x, z, len, wid, h, rot) {
  var sh = new THREE.Shape();
  sh.moveTo(0, 0);
  sh.lineTo(len, 0);
  sh.lineTo(len, h);
  sh.lineTo(0, 0);
  var g = new THREE.ExtrudeGeometry(sh, { depth: wid, bevelEnabled: false });
  g.translate(-len / 2, 0, -wid / 2);
  g.rotateY(rot);
  g.translate(x, 0, z);
  g.deleteAttribute('uv');
  b.geom(g, flat(col), 0);
}

function buildPlayYard() {
  var lv = levels(4);
  var x0 = SH.garden.rect[0];
  var x1 = SH.garden.rect[1];
  var z0 = SH.garden.rect[2];
  var z1 = SH.garden.rect[3];
  var gx = SH.garden.gate;
  var step = (x1 - x0) / 5;
  var cx = (x0 + x1) / 2;
  var cz = -6.2;
  // level 0: the lawn with benches, flowers and a few cones
  [[0.9, 8.0, -Math.PI / 2], [8.6, 2.0, Math.PI / 2], [2.6, 8.6, 0]].forEach(function (p) { lv[0].add('furn/bench', x0 + p[0], z0 + p[1], p[2]); });
  lv[0].add('nature/flower_yellowA', x0 + 3.5, z0 + 6.0, 1);
  lv[0].add('nature/flower_redA', x0 + 6.0, z0 + 3.0, 2);
  lv[0].add('toy/item-cone', x0 + 2.0, z0 + 2.0, 0);
  lv[0].add('toy/item-cone', x0 + 7.6, z0 + 5.2, 0);
  // level 1: turf, the fence with the gate on the lot side, the oval track with painted kerbs, the board over the gate
  lv[1].slab(flat(0x8fbf6a), x0, x1, z0, z1, 0.006, 0.02);
  lv[1].slab(flat(PAVE), gx - step / 2, gx + step / 2, z1, SH.lot[0], 0.004, 0.02);
  var fb = new Batch();
  toyFence(fb, x0, z0, x1, z0);
  toyFence(fb, x0, z0, x0, z1);
  toyFence(fb, x1, z0, x1, z1);
  toyFence(fb, x0, z1, x1, z1, [[gx - step / 2, gx + step / 2]]);
  [-1, 1].forEach(function (o) {
    fb.block(flat(TB.red), gx + o * step / 2 - 0.1, gx + o * step / 2 + 0.1, z1 - 0.1, z1 + 0.1, 0, 1.15);
    fb.block(flat(TB.yellow), gx + o * step / 2 - 0.12, gx + o * step / 2 + 0.12, z1 - 0.12, z1 + 0.12, 1.15, 1.22);
  });
  fb.block(flat(TB.blue), gx - step / 2, gx + step / 2, z1 - 0.05, z1 + 0.05, 0.96, 1.1);
  lv[1].take(fb);
  boardAtlas(lv[1], { text: 'board.t_playyard', x: gx, y: 0.7, z: z1 + 0.07, w: step - 0.2, h: 0.28 });
  var tb = new Batch();
  var N = 40;
  var rx = 4.0;
  var rz = 2.5;
  var tw = 0.9;
  tb.geom(patch(ellipsePts(cx, cz, rx, rz, 48), [ellipsePts(cx, cz, rx - tw, rz - tw, 48)]), flat(0x4a4d55), 0.02);
  for (var i = 0; i < N; i++) {
    var a0 = i * 2 * Math.PI / N;
    var a1 = (i + 1) * 2 * Math.PI / N;
    var col = i % 2 ? TB.white : TB.red;
    toyRing(tb, cx, cz, rx, rz, rx + 0.12, rz + 0.12, a0, a1, col, 0.03);
    toyRing(tb, cx, cz, rx - tw - 0.12, rz - tw - 0.12, rx - tw, rz - tw, a0, a1, col, 0.03);
    if (i % 2) toyRing(tb, cx, cz, rx - tw / 2 - 0.03, rz - tw / 2 - 0.03, rx - tw / 2 + 0.03, rz - tw / 2 + 0.03, a0, a1, TB.yellow, 0.03);
  }
  // the start line on the south straight
  tb.slab(flat(TB.white), cx - 0.1, cx + 0.1, cz + rz - tw, cz + rz, 0.035, 0.01);
  lv[1].take(tb);
  var wood = flat(0xc89b5f);
  // level 2: ramps on the track, cones along it, and a sandpit with a bucket and a spade in the middle
  var rb = new Batch();
  toyWedge(rb, TB.yellow, cx - 2.0, cz - rz + tw / 2, 1.0, 0.7, 0.22, 0);
  toyWedge(rb, TB.blue, cx + 2.0, cz - rz + tw / 2, 1.0, 0.7, 0.22, Math.PI);
  rb.block(flat(0xcfc9bd), cx - 1.2, cx + 1.2, cz - 0.7, cz + 0.7, 0.02, 0.14);
  rb.slab(flat(0xe8d29a), cx - 1.1, cx + 1.1, cz - 0.6, cz + 0.6, 0.15, 0.02);
  rb.block(flat(TB.red), cx - 0.5, cx - 0.3, cz - 0.1, cz + 0.1, 0.15, 0.3);
  rb.block(flat(TB.yellow), cx - 0.52, cx - 0.28, cz - 0.12, cz + 0.12, 0.3, 0.33);
  rb.block(wood, cx + 0.4, cx + 0.46, cz - 0.4, cz + 0.2, 0.15, 0.19);
  rb.block(flat(TB.blue), cx + 0.37, cx + 0.49, cz + 0.2, cz + 0.36, 0.15, 0.2);
  lv[2].take(rb);
  [[cx - 3.7, cz - 1.0], [cx - 3.7, cz + 1.0], [cx + 3.7, cz - 1.0], [cx + 3.7, cz + 1.0], [cx, cz - rz - 0.35], [cx, cz + rz + 0.35]].forEach(function (c) { lv[2].add('toy/item-cone', c[0], c[1], 0); });
  // level 3: a shade sail on four posts, tilted, with benches under it
  var sail = [[x0 + 0.8, z1 - 3.6, 1.35], [x0 + 3.6, z1 - 3.6, 1.0], [x0 + 3.6, z1 - 0.8, 1.35], [x0 + 0.8, z1 - 0.8, 1.0]];
  sail.forEach(function (p) { lv[3].block(flat(0xe9edf1), p[0] - 0.05, p[0] + 0.05, p[1] - 0.05, p[1] + 0.05, 0, p[2]); });
  var sg = new THREE.BufferGeometry();
  var sp = [];
  [0, 1, 2, 0, 2, 3].forEach(function (k) { sp.push(sail[k][0], sail[k][2] + 0.04, sail[k][1]); });
  sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  sg.computeVertexNormals();
  var sm = new THREE.MeshLambertMaterial({ color: 0xf29a3a, side: THREE.DoubleSide });
  lv[3].geom(sg, sm, 0);
  lv[3].add('furn/bench', x0 + 2.2, z1 - 3.0, 0);
  lv[3].add('furn/bench', x0 + 2.2, z1 - 1.4, Math.PI);
  lv[3].add('furn/bench', x1 - 1.0, z1 - 2.0, Math.PI / 2);
  // level 4: kites on poles, a bubble machine, lamps, and a few ride-ons parked in front
  [[x0 + 0.7, z0 + 0.7, 0xd93a30, 0.3], [x1 - 0.7, z0 + 0.7, 0x3fa34d, -0.4]].forEach(function (k) {
    lv[4].block(flat(0xe9edf1), k[0] - 0.025, k[0] + 0.025, k[1] - 0.025, k[1] + 0.025, 0, 2.2);
    var kg = new THREE.BufferGeometry();
    var q = [[0, 0.5], [0.3, 0], [0, -0.35], [-0.3, 0]];
    var kp = [];
    [0, 1, 2, 0, 2, 3].forEach(function (i2) { kp.push(q[i2][0] * Math.cos(k[3]), 2.1 + q[i2][1], q[i2][0] * Math.sin(k[3])); });
    kg.setAttribute('position', new THREE.Float32BufferAttribute(kp, 3));
    kg.computeVertexNormals();
    kg.translate(k[0] + 0.3, 0, k[1]);
    lv[4].geom(kg, new THREE.MeshLambertMaterial({ color: k[2], side: THREE.DoubleSide }), 0);
    for (var t = 0; t < 3; t++) lv[4].block(flat(t % 2 ? TB.yellow : TB.blue), k[0] + 0.28, k[0] + 0.36, k[1] - 0.03, k[1] + 0.03, 1.78 - t * 0.22, 1.9 - t * 0.22);
  });
  var bx = x1 - 1.3;
  var bz = z1 - 4.5;
  lv[4].block(flat(TB.red), bx - 0.18, bx + 0.18, bz - 0.18, bz + 0.18, 0, 0.3);
  lv[4].block(flat(TB.blue), bx - 0.2, bx + 0.2, bz - 0.2, bz + 0.2, 0.3, 0.4);
  var bm = new THREE.MeshLambertMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.55, depthWrite: false });
  [[0.0, 0.62, 0.2], [-0.25, 0.85, 0.5], [0.1, 1.1, 0.75], [-0.1, 0.55, 0.9], [0.2, 0.95, 1.15]].forEach(function (p) {
    var g = new THREE.SphereGeometry(0.09 + p[0] * 0.05, 10, 8);
    g.translate(bx + p[0] - 0.3, p[1], bz + p[2] - 0.2);
    lv[4].geom(g, bm, 0);
  });
  [[x1 - 0.3, z0 + 3.0], [x0 + 0.3, z0 + 3.0], [x0 + 0.3, z1 - 0.8], [x1 - 0.3, z1 - 0.8]].forEach(function (p) { lamp(lv[4], 'roads/light-square', p[0], p[1], p[0] < cx ? Math.PI / 2 : -Math.PI / 2); });
  [['toy/vehicle-racer*0.65', 22.4, z1 - 1.0, 0.5], ['toy/vehicle-suv*0.65', 26.6, z1 - 1.5, -0.4], ['toy/vehicle-speedster*0.65', 21.6, z1 - 2.5, 0.2], ['toy/vehicle-truck*0.65', 27.4, z1 - 3.2, -0.2]].forEach(function (r) {
    lv[4].add(r[0], r[1], r[2], r[3]);
  });
  var pl = finishYard(lv);
  return pl;
}

function ellipsePts(cx, cz, rx, rz, n) {
  var out = [];
  for (var i = 0; i < n; i++) out.push([cx + rx * Math.cos(i * 2 * Math.PI / n), cz + rz * Math.sin(i * 2 * Math.PI / n)]);
  return out;
}

function buildToyBarn() {
  var e = SH.edge;
  var F = SH.front;
  var bk = SH.back;
  var sb = SH.sb;
  var wg = SH.wing;
  var b = new Batch();
  var pave = flat(PAVE);
  var asph = flat(ASPHALT);
  var paint = flat(PAINT);
  var L0 = SH.lot[0];
  // the pavement across the front from the west end to the play yard, with colour bands across the walkway
  b.slab(pave, -e - 0.6, SH.garden.rect[1], F, L0, 0, 0.02);
  TB_COLS.forEach(function (c, i) { b.slab(flat(c), -1.2, 1.2, F + 0.5 + i * 0.45, F + 0.75 + i * 0.45, 0.012, 0.01); });
  // the drive in on the east side, the way out on the west, the service road for the trucks down the east edge
  b.slab(asph, SH.drive - 0.9, SH.drive + 0.9, 3.9, 10.5, 0.008, 0.02);
  b.slab(asph, SH.exit - 0.9, SH.exit + 0.9, 3.9, 10.5, 0.008, 0.02);
  b.slab(asph, SH.road - 1.0, SH.road + 1.0, SH.yard - 1.2, 10.5, 0.008, 0.02);
  toyCourt(b);
  // the east side of the building: a path and a hedge between the wing and the play yard, a bed along the west side
  b.slab(pave, wg + 0.3, wg + 0.9, -9.4, F, 0, 0.02);
  for (var bz = -9.0; bz < F - 0.3; bz += 0.9) b.add('nature/plant_bush', wg + 1.25, bz, bz * 1.7);
  var soil = flat(0x6b5a45);
  b.slab(soil, -e - 0.7, -e - 0.2, sb + 0.2, bk - 0.1, 0.1, 0.1);
  for (var wz = sb + 0.6; wz < bk - 0.3; wz += 0.8) b.add('nature/plant_bush', -e - 0.45, wz, wz * 1.7);
  decor(SH.decor.out);
  root.add(b.group());
  var grounds = scatterNature(SH.nature.zones, SH.nature.clear, null, NATURE_SEED);
  plantNature(grounds, root);
  siteTrees = grounds.trees;
  wash = new THREE.Mesh(new THREE.PlaneGeometry(wg + e, F - sb).rotateX(-Math.PI / 2), washMat);
  wash.position.set((wg - e) / 2, 0.08, (F + sb) / 2);
  wash.renderOrder = 2;
  root.add(wash);
  // the building: painted blocks round the hall and the wing, corrugated sheet round the stockroom
  var wb = new Batch();
  var gaps = PLAN.doors.map(function (d) { return [d, 1.0]; });
  toyWall(wb, 'z', -e, bk, F, 1.0, [[-4.8, 1.6]]);
  toyWall(wb, 'z', e, bk, F, 1.0, [[-3.9, 1.6]]);
  toyWall(wb, 'z', wg, bk, F, 1.0, []);
  toyWall(wb, 'x', bk, -e, wg, 1.45, gaps);
  toyWall(wb, 'z', -e, sb, bk, 1.45, [], true);
  toyWall(wb, 'z', wg, sb, bk, 1.45, [], true);
  toyWall(wb, 'z', e, sb, bk, 1.0, [[-18.3, 1.4]]);
  toyWall(wb, 'x', sb, -e, wg, 1.7, PLAN.docks.map(function (d) { return [d, 2.4]; }), true);
  [[-e, F], [e, F], [wg, F], [-e, bk], [wg, bk], [-e, sb], [wg, sb]].forEach(function (c) { wb.block(flat(TB.white), c[0] - 0.15, c[0] + 0.15, c[1] - 0.15, c[1] + 0.15, 0, c[1] === F ? 1.5 : 1.7); });
  PLAN.docks.forEach(function (d) {
    wb.block(flat(0xd5dae0), d - 1.2, d + 1.2, sb - 0.06, sb + 0.06, 1.45, 1.7);
    [-1, 1].forEach(function (s) { wb.block(flat(TB.yellow), d + s * 1.25 - 0.06, d + s * 1.25 + 0.06, sb - 0.12, sb + 0.12, 0, 1.7); });
  });
  root.add(wb.group());
  var fb = new Batch();
  toyFront(fb, -e, wg, F, PLAN.entrances.map(function (en) { return [en.x, en.w]; }));
  PLAN.entrances.forEach(function (en) {
    [-1, 1].forEach(function (sd) {
      var px = en.x + sd * (en.w / 2 + 0.05);
      fb.block(flat(TB.navy), px - 0.06, px + 0.06, F - 0.12, F + 0.12, 0, 1.5);
    });
  });
  root.add(fb.group());
  // the awnings of red and white canvas over the windows either side of the tower and over the wing
  root.add(stripedAwning(-e + 0.4, -2.7, F + 0.1, 0.9, 1.15, 0.9));
  root.add(stripedAwning(2.7, e - 0.4, F + 0.1, 0.9, 1.15, 0.9));
  root.add(stripedAwning(e + 0.4, wg - 0.2, F + 0.1, 0.9, 1.15, 0.9));
  PLAN.entrances.forEach(function (en) { toyTower(en.x, en.w / 2 + 0.05); });
  toyMascots();
  var hb = new Batch();
  hb.slab(flat(TB.yellow), -e, e, bk - 0.08, bk + 0.08, 0.03, 0.01);
  PLAN.doors.forEach(function (d) { hb.slab(flat(0xd9c9a8), d - 0.5, d + 0.5, bk - 0.2, bk + 0.2, 0.034, 0.008); });
  root.add(hb.group());
  PLAN.doors.forEach(function (d) {
    stockDoor(d);
    sdoors[sdoors.length - 1].leaf.visible = false;
  });
  buildToyLot();
  whDock();
  buildToyPylon();
  buildDoors();
  toyMovers();
}

// What moves in the Toy Barn: a train that runs round the oval on the Model Trains table once the Steam engine is bought, carriages
// behind it as the Freight cars are, and two toy cars that race back and forth on the Test track table. They live in the type's own
// group, so a store switch hides them with the rest, and they run only while this store is on screen
function toyMovers() {
  var t = { time: 0, s: 0 };
  var ups = PLAN.areas.trains.ups;
  t.engine = ups.findIndex(function (u) { return u.mv === 'engine'; });
  t.freight = ups.findIndex(function (u) { return u.mv === 'freight'; });
  // the oval of the track table, as the plan lays it
  var tt = { x0: -1.75, x1: 1.75, z0: -12.05 + 0.62 - 0.38, z1: -12.05 + 0.62 + 0.38, y: 0.42 };
  t.r = (tt.z1 - tt.z0) / 2;
  t.cz = (tt.z0 + tt.z1) / 2;
  t.xw = tt.x0 + t.r;
  t.xe = tt.x1 - t.r;
  t.zn = tt.z0;
  t.zs = tt.z1;
  t.st = t.xe - t.xw;
  t.L = 2 * t.st + 2 * Math.PI * t.r;
  t.y = tt.y;
  function holder(ref) {
    var g = new THREE.Group();
    g.add(mesh(ref, 0, 0, 0));
    g.traverse(function (o) { o.castShadow = false; });
    g.visible = false;
    root.add(g);
    return g;
  }
  t.loco = holder('train/train-locomotive-a*0.17');
  t.cars = [holder('train/train-carriage-box*0.17'), holder('train/train-carriage-tank*0.17')];
  // the test track: lanes read off the plan's table, the outer two raced
  var lanes = [];
  var ci = PLAN.areas.cars.ups.findIndex(function (u) { return u.mv === 'test'; });
  PLAN.areas.cars.ups[ci].piece.forEach(function (p) { if (p.box && p.box[4] === 0.36 && p.box[5] === 0.375) lanes.push(p.box); });
  t.test = ci;
  if (lanes.length >= 3) {
    t.lane = { x0: lanes[0][0] + 0.2, x1: lanes[0][1] - 0.15, z: [(lanes[0][2] + lanes[0][3]) / 2, (lanes[2][2] + lanes[2][3]) / 2], y: 0.375 };
    t.racers = [holder('toy/vehicle-racer*0.25'), holder('toy/vehicle-speedster*0.25')];
  }
  root.userData.toy = t;
}

// the pose along the oval at distance s: x, z and the way the model faces
function toyRail(t, s) {
  s = ((s % t.L) + t.L) % t.L;
  var arc = Math.PI * t.r;
  if (s < t.st) return [t.xw + s, t.zn, Math.PI / 2];
  s -= t.st;
  var a;
  if (s < arc) {
    a = -Math.PI / 2 + s / t.r;
    return [t.xe + t.r * Math.cos(a), t.cz + t.r * Math.sin(a), Math.atan2(-Math.sin(a), Math.cos(a))];
  }
  s -= arc;
  if (s < t.st) return [t.xe - s, t.zs, -Math.PI / 2];
  s -= t.st;
  a = Math.PI / 2 + s / t.r;
  return [t.xw + t.r * Math.cos(a), t.cz + t.r * Math.sin(a), Math.atan2(-Math.sin(a), Math.cos(a))];
}

function toyStep(dt) {
  if (!ctx || PLAN.type !== 'toy') return;
  var t = ctx.group.userData.toy;
  if (!t) return;
  t.time += dt;
  var tr = shops.trains;
  var run = tr && t.engine >= 0 && tr.pcs[t.engine] && tr.pcs[t.engine].on;
  t.loco.visible = !!run;
  if (run) {
    t.s += dt * 0.9;
    var p = toyRail(t, t.s);
    t.loco.position.set(p[0], t.y, p[1]);
    t.loco.rotation.y = p[2];
    var fr = tr.pcs[t.freight] && tr.pcs[t.freight].on;
    t.cars.forEach(function (c, i) {
      c.visible = !!fr;
      if (!fr) return;
      var q = toyRail(t, t.s - 0.5 * (i + 1));
      c.position.set(q[0], t.y, q[1]);
      c.rotation.y = q[2];
    });
  } else t.cars.forEach(function (c) { c.visible = false; });
  var cs = shops.cars;
  var on = t.lane && cs && cs.pcs[t.test] && cs.pcs[t.test].on;
  if (t.racers) t.racers.forEach(function (r, i) {
    r.visible = !!on;
    if (!on) return;
    var u = (t.time * (i ? 0.27 : 0.36) + i * 0.4) % 2;
    var fwd = u < 1;
    var f = fwd ? u : 2 - u;
    r.position.set(t.lane.x0 + f * (t.lane.x1 - t.lane.x0), t.lane.y, t.lane.z[i]);
    r.rotation.y = fwd ? Math.PI / 2 : -Math.PI / 2;
  });
}

// The Trailhead Lodge: a log-and-stone outfitter. A stone base and log walls, low enough for the camera to look in over them, a porch
// of timber posts along the front with a gabled entrance frame carrying the name, green shingle eaves over the windows, a stone chimney,
// a gravel lot with log curbs and beyond the wing a tent yard with a paddling pond. Behind the stockroom a fenced woodyard and truck court.
var LG = { log: [0x9b6a3b, 0xa97a4c], logDark: 0x6e4a28, stone: [0x9c9488, 0x8a8377, 0xaaa294], shingle: 0x4f7a4a, shingleDark: 0x3f6a3d, deck: 0xb58250, deckDark: 0x8f6338, cream: 0xf0e4c8,
  board: 0x7b5634, rib: 0x5d3f22 };

// a wall along x at z, or along z at x, between a and c with gaps [middle, width]: a stone base under courses of logs, or upright boards
// for the stockroom
function lodgeWall(b, along, at, a, c, H, gaps, boards) {
  function rc(lo, hi, th, y0, y1, col) {
    if (along === 'x') b.block(flat(col), lo, hi, at - th, at + th, y0, y1);
    else b.block(flat(col), at - th, at + th, lo, hi, y0, y1);
  }
  whCuts(a, c, gaps).forEach(function (s) {
    var n = 0;
    for (var t = s[0]; t < s[1] - 0.01; t += 0.8) rc(t, Math.min(t + 0.78, s[1]), along === 'x' && !boards && H > 1.4 ? 0.12 : 0.19, 0, 0.4, LG.stone[n++ % 3]);
    if (boards) {
      rc(s[0], s[1], 0.12, 0.4, H - 0.12, LG.board);
      for (var q = Math.ceil(s[0] / 0.5) * 0.5; q < s[1]; q += 0.5) {
        if (along === 'x') {
          b.block(flat(LG.rib), q - 0.03, q + 0.03, at - 0.135, at - 0.12, 0.4, H - 0.12);
          b.block(flat(LG.rib), q - 0.03, q + 0.03, at + 0.12, at + 0.135, 0.4, H - 0.12);
        } else {
          b.block(flat(LG.rib), at - 0.135, at - 0.12, q - 0.03, q + 0.03, 0.4, H - 0.12);
          b.block(flat(LG.rib), at + 0.12, at + 0.135, q - 0.03, q + 0.03, 0.4, H - 0.12);
        }
      }
    } else {
      var i = 0;
      for (var y = 0.4; y < H - 0.11; y += 0.2) rc(s[0] - (i % 2 ? 0.05 : 0), s[1] + (i % 2 ? 0 : 0.05), 0.13, y, Math.min(y + 0.19, H - 0.1), LG.log[i++ % 2]);
    }
    // the top is two half logs with a pale cut face between, so the wall reads as logs from above
    rc(s[0] - 0.03, s[1] + 0.03, 0.16, H - 0.1, H, LG.logDark);
    if (!boards) rc(s[0], s[1], 0.06, H, H + 0.025, 0xc99a5c);
  });
}

// the storefront: a stone base, glass between log posts and a header of two logs
function lodgeFront(b, x0, x1, z, gaps) {
  whCuts(x0, x1, gaps).forEach(function (s) {
    var n = 0;
    for (var t = s[0]; t < s[1] - 0.01; t += 0.8) b.block(flat(LG.stone[n++ % 3]), t, Math.min(t + 0.78, s[1]), z - 0.15, z + 0.15, 0, 0.4);
    b.block(flat(LG.log[0]), s[0], s[1], z - 0.13, z + 0.13, 1.0, 1.19);
    b.block(flat(LG.log[1]), s[0] - 0.05, s[1] + 0.05, z - 0.13, z + 0.13, 1.19, 1.38);
    var pane = new THREE.Mesh(new THREE.BoxGeometry(s[1] - s[0] - 0.1, 0.56, 0.03), glass);
    pane.position.set((s[0] + s[1]) / 2, 0.69, z);
    root.add(pane);
    for (var p = Math.ceil(s[0] / 1.5) * 1.5; p < s[1] + 0.01; p += 1.5) b.block(flat(LG.logDark), p - 0.07, p + 0.07, z - 0.12, z + 0.12, 0.4, 1.0);
    b.block(flat(LG.logDark), s[0] - 0.07, s[0] + 0.07, z - 0.12, z + 0.12, 0.4, 1.0);
    b.block(flat(LG.logDark), s[1] - 0.07, s[1] + 0.07, z - 0.12, z + 0.12, 0.4, 1.0);
  });
}

var shingleTex = null;
function shingleMat() {
  if (!shingleTex) {
    var c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    var g = c.getContext('2d');
    for (var r = 0; r < 8; r++) {
      g.fillStyle = r % 2 ? '#4f7a4a' : '#5a8755';
      g.fillRect(0, r * 8, 64, 8);
      g.fillStyle = 'rgba(0,0,0,0.28)';
      g.fillRect(0, r * 8 + 7, 64, 1);
      for (var q = (r % 2) * 8; q < 64; q += 16) g.fillRect(q, r * 8, 1, 7);
    }
    shingleTex = new THREE.CanvasTexture(c);
    shingleTex.colorSpace = THREE.SRGBColorSpace;
    shingleTex.wrapS = shingleTex.wrapT = THREE.RepeatWrapping;
  }
  return new THREE.MeshLambertMaterial({ map: shingleTex });
}

// a pent eave of green shingles: its high edge on the wall at y0, its low edge d out at y1, with a log fascia on the low edge. On the side
// of a wall that faces away from the shop, so it hides nothing the camera looks for
function shingleEave(x0, x1, z, d, y0, y1, dirz) {
  var g = new THREE.Group();
  var len = Math.hypot(d, y0 - y1);
  var geo = new THREE.BoxGeometry(x1 - x0, 0.05, len);
  var uv = geo.attributes.uv;
  for (var i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (x1 - x0) / 1.0, uv.getY(i) * len / 1.0);
  var s = new THREE.Mesh(geo, shingleMat());
  s.rotation.x = Math.atan2(y0 - y1, d) * (dirz || 1);
  s.position.set((x0 + x1) / 2, (y0 + y1) / 2, z + (dirz || 1) * d / 2);
  s.castShadow = true;
  g.add(s);
  var b = new Batch();
  b.block(flat(LG.logDark), x0, x1, z + (dirz || 1) * d - 0.04, z + (dirz || 1) * d + 0.04, y1 - 0.12, y1 + 0.04);
  g.add(b.group());
  return g;
}

// a straight stick between two points, w thick across and h tall
function lodgeBeam(x0, y0, z0, x1, y1, z1, w, h, mat) {
  var len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
  var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, len), mat);
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  m.lookAt(x1, y1, z1);
  m.castShadow = true;
  root.add(m);
  return m;
}

// a pent eave along z at x, sloping out toward dirx
function shingleEaveX(z0, z1, x, d, y0, y1, dirx) {
  var g = new THREE.Group();
  g.add(dirx > 0 ? shingleEave(-z1, -z0, 0, d, y0, y1, 1) : shingleEave(z0, z1, 0, d, y0, y1, 1));
  g.rotation.y = dirx > 0 ? Math.PI / 2 : -Math.PI / 2;
  g.position.x = x;
  return g;
}

// the porch: a timber deck across the front, a log beam on posts along its edge, and at the doors a gabled frame of logs carrying the
// name on a carved board. The frame is open, so it hides nothing behind it
function lodgePorch(x, hw) {
  var F = SH.front;
  var e = SH.edge;
  var wg = SH.wing;
  var b = new Batch();
  var dk = flat(LG.deck);
  b.slab(dk, -e - 0.2, wg + 0.3, F, F + 1.7, 0.01, 0.03);
  for (var pz = F + 0.3; pz < F + 1.7; pz += 0.3) b.slab(flat(LG.deckDark), -e - 0.2, wg + 0.3, pz - 0.012, pz + 0.012, 0.04, 0.006);
  var posts = [];
  [-10.4, -7.7, -5.0, 5.0, 7.7, 10.4, 13.1, 15.8, 18.4].forEach(function (px) { posts.push(px); });
  posts.push(x - hw - 0.1, x + hw + 0.1);
  posts.forEach(function (px) {
    var tall = Math.abs(px - x) < hw + 0.3;
    b.block(flat(LG.stone[1]), px - 0.14, px + 0.14, F + 1.5, F + 1.8, 0, 0.18);
    b.block(flat(LG.log[0]), px - 0.09, px + 0.09, F + 1.56, F + 1.74, 0.18, tall ? 2.35 : 1.5);
  });
  b.block(flat(LG.logDark), -e - 0.2, x - hw - 0.1, F + 1.54, F + 1.76, 1.5, 1.66);
  b.block(flat(LG.logDark), x + hw + 0.1, wg + 0.3, F + 1.54, F + 1.76, 1.5, 1.66);
  // the gabled frame: a tie beam across the posts, two rafters up to a ridge post, a collar and two braces
  b.block(flat(LG.log[1]), x - hw - 0.25, x + hw + 0.25, F + 1.5, F + 1.8, 2.3, 2.46);
  b.block(flat(LG.logDark), x - 0.07, x + 0.07, F + 1.58, F + 1.72, 2.46, 3.0);
  root.add(b.group());
  [-1, 1].forEach(function (sd) {
    lodgeBeam(x + sd * (hw + 0.25), 2.46, F + 1.65, x, 3.0, F + 1.65, 0.14, 0.14, flat(LG.log[0]));
    // the green shingle fascia along the rafter
    lodgeBeam(x + sd * (hw + 0.35), 2.5, F + 1.65, x, 3.1, F + 1.65, 0.1, 0.5, shingleMat());
  });
  // the name on a carved board hung from the tie beam
  var c = document.createElement('canvas');
  c.width = 1024;
  c.height = 150;
  var g = c.getContext('2d');
  g.fillStyle = '#5a3a1c';
  g.fillRect(0, 0, 1024, 150);
  rr(g, 10, 10, 1004, 130, 18);
  g.lineWidth = 6;
  g.strokeStyle = '#d9b27a';
  g.stroke();
  dir(g);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  var t1 = tl('sign.s_lodge_big');
  fitFont(g, [t1], 920, 92);
  g.fillStyle = '#2f1d0c';
  g.fillText(t1, 514, 80, 920);
  g.fillStyle = '#f4dfae';
  g.fillText(t1, 512, 76, 920);
  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  var w = 2 * hw + 0.5;
  var bh = w * 150 / 1024;
  var edge = flat(LG.logDark);
  var glow = new THREE.MeshLambertMaterial({ map: tex, emissiveMap: tex, emissive: 0x000000 });
  glowMats.push(glow);
  var board = new THREE.Mesh(new THREE.BoxGeometry(w, bh, 0.1), [edge, edge, edge, edge, glow, edge]);
  board.position.set(x, 2.3 - bh / 2 - 0.02, F + 1.86);
  board.castShadow = true;
  root.add(board);
}

// the stone chimney on the west wall, behind the restrooms
function lodgeChimney(x, z) {
  var b = new Batch();
  var n = 0;
  for (var y = 0; y < 4.4; y += 0.34) b.block(flat(LG.stone[n++ % 3]), x - 0.6, x + 0.6, z - 0.6, z + 0.6, y, y + 0.33);
  b.block(flat(LG.stone[0]), x - 0.75, x + 0.75, z - 0.75, z + 0.75, 4.1, 4.3);
  b.block(flat(0x4a4540), x - 0.34, x + 0.34, z - 0.34, z + 0.34, 4.3, 4.5);
  root.add(b.group());
}

var LOT_ROWS = [[3.0, 4.4, -1, 5.0], [5.6, 7.0, 1, 5.0], [7.0, 8.4, -1, 9.0]];
var LOT_ISLES = [-6, 6, 14, 20];

// the lot in front: bare gravel with cones, then gravel with nose-in stalls against the porch and a double row across the first aisle,
// the second aisle along the street, log-edged islands with pines, a log at the head of every stall, lamps, and a hedge bed along the
// street, one level at a time
function buildLodgeLot() {
  var lv = levels(4);
  var X0 = SH.lotX[0];
  var X1 = SH.lotX[1];
  var z0 = SH.lot[0];
  var z1 = SH.lot[1];
  var lane = SH.garden.lane;
  var log = flat(0x8a5a2e);
  var gravel = flat(0xa89a82);
  lv[0].slab(flat(GRAVEL), X0, X1, z0, z1, 0.006, 0.02);
  [[X0 + 1.5, z0 + 1.4], [X1 - 1.5, z0 + 1.4], [X0 + 2.5, z1 - 1.2], [X1 - 3, z1 - 1.2], [-4, z0 + 2.7], [4, z0 + 2.7], [10, 6.3], [-14, 6]].forEach(function (c) { lv[0].add('roads/construction-cone', c[0], c[1], 0); });
  for (var l = 1; l <= 4; l++) lv[l].slab(gravel, X0, X1, z0, z1, 0.008, 0.02);
  var lines = {};
  for (var bx = -9.5; bx < 28; bx++) {
    if (SH.walks.some(function (w) { return Math.abs(bx - w) < 2; }) || Math.abs(bx - lane) < 1.8) continue;
    for (var r = 0; r < 3; r++) {
      var row = LOT_ROWS[r];
      if (r && LOT_ISLES.some(function (xi) { return Math.abs(bx - xi) < 1.9; })) continue;
      var unlock = Math.min(4, (Math.abs(bx) < 9 ? 1 : 2) + r);
      bays.push({ x: bx, z: (row[0] + row[1]) / 2, nose: row[2], lv: unlock, car: null, aisle: row[3] });
      var zf = row[2] < 0 ? row[0] : row[1];
      for (var u = unlock; u <= 4; u++) lv[u].block(log, bx - 0.42, bx + 0.42, zf - 0.07, zf + 0.07, 0.01, 0.15);
      [bx - 0.5, bx + 0.5].forEach(function (px) {
        var key = px + ':' + r;
        if (lines[key]) return;
        lines[key] = 1;
        for (var u2 = unlock; u2 <= 4; u2++) lv[u2].slab(flat(0x8a7c66), px - 0.025, px + 0.025, row[0] + 0.03, row[1] - 0.03, 0.02, 0.008);
      });
    }
  }
  // the bay for the disabled at the walkway's east side, the first stall of the porch row
  for (var hu = 1; hu <= 4; hu++) {
    lv[hu].slab(flat(0x3c63a8), 2.1, 2.9, z0 + 0.12, z0 + 1.13, 0.018, 0.008);
    lv[hu].slab(flat(PAINT), 2.4, 2.6, z0 + 0.4, z0 + 0.8, 0.026, 0.008);
  }
  // the walkway across the lot and the footpath to the tent yard
  [[SH.walks[0], 1.2], [lane, 1.0]].forEach(function (p) {
    for (var wl = 0; wl <= 4; wl++) lv[wl].slab(flat(PAVE), p[0] - p[1], p[0] + p[1], z0, z1 + 0.6, 0.012, 0.02);
  });
  // the islands between the aisles, level 2: a log kerb and grass, a cart corral on two of them; level 3: pines and bushes; level 4: a lamp
  LOT_ISLES.forEach(function (xi, ii) {
    for (var il = 2; il <= 4; il++) {
      lv[il].block(log, xi - 1.4, xi + 1.4, 5.6, 8.4, 0, 0.12);
      lv[il].slab(flat(0x6fae4a), xi - 1.3, xi + 1.3, 5.7, 8.3, 0.13, 0.02);
    }
    if (ii < 2) {
      for (var cl2 = 2; cl2 <= 4; cl2++) {
        lv[cl2].add('pw/CartCorral_Outdoor_30*1.5', xi, 6.4, 0, 0.1);
        lv[cl2].add('pw/ShoppingCart_Nested_3_01*1.5', xi, 6.4, Math.PI / 2, 0.1);
      }
    } else {
      for (var fl = 2; fl <= 4; fl++) {
        lv[fl].add('nature/flower_redA', xi - 0.8, 6.3, 0, 0.1);
        lv[fl].add('nature/flower_yellowA', xi + 0.2, 6.3, 1, 0.1);
        lv[fl].add('nature/flower_purpleA', xi + 0.9, 6.5, 2, 0.1);
      }
    }
    for (var tl3 = 3; tl3 <= 4; tl3++) {
      lv[tl3].add('nature/tree_pineRoundC*0.8', xi - 0.3, 7.5, xi, 0.1);
      lv[tl3].add('nature/plant_bush', xi + 0.9, 7.7, xi * 1.7, 0.1);
      lv[tl3].add('nature/plant_bush', xi - 1.0, 7.2, xi * 0.7, 0.1);
    }
    lamp(lv[4], 'roads/light-square', xi + 0.9, 7.9, Math.PI);
  });
  // the narrow beds either end of the double row
  [[27.2, 28.7, 5.6, 8.4], [-11.7, -10.4, 5.6, 8.4]].forEach(function (r) {
    for (var el = 2; el <= 4; el++) {
      lv[el].block(log, r[0], r[1], r[2], r[3], 0, 0.12);
      lv[el].slab(flat(0x6fae4a), r[0] + 0.1, r[1] - 0.1, r[2] + 0.1, r[3] - 0.1, 0.13, 0.02);
    }
    for (var bl = 3; bl <= 4; bl++) for (var bz = r[2] + 0.5; bz < r[3]; bz += 0.8) lv[bl].add('nature/plant_bush', (r[0] + r[1]) / 2, bz, bz * 1.7, 0.1);
  });
  // lamps on the porch deck between its posts, and on the pavement strip past its east end; none stands in a stall
  [[1, -8.8, 2.2], [1, 8.8, 2.2], [3, -3.6, 2.2], [3, 3.6, 2.2], [4, 16.8, 2.2], [4, 22.4, 2.85], [4, -11.0, 2.2], [4, 27.8, 2.85]].forEach(function (p) {
    for (var ul = p[0]; ul <= 4; ul++) lamp(lv[ul], 'roads/light-square', p[1], p[2], Math.PI);
  });
  // a hedge bed along the street, open at the walkway, the footpath and the drives
  [[-11.6, -1.5], [1.5, lane - 1.2], [lane + 1.2, 28.6]].forEach(function (c) {
    lv[4].slab(flat(0x6b5a45), c[0], c[1], z1 + 0.15, z1 + 0.6, 0.1, 0.1);
    for (var hx = c[0] + 0.4; hx < c[1] - 0.2; hx += 0.9) {
      var atPost = SH.pylon && [-1.1, 1.1].some(function (o) { return Math.abs(hx - SH.pylon[0] - o) < 0.4; });
      if (!atPost) lv[4].add('nature/plant_bush', hx, z1 + 0.38, hx * 1.7);
    }
  });
  var pl = finishPlace('lot', lv);
  pl.pick = addPick('lot', (X0 + X1) / 2, (z0 + z1) / 2, X1 - X0, z1 - z0);
}

// the pylon by the street: the store's name carved on a board between two log posts
function buildLodgePylon() {
  var g = new THREE.Group();
  var posts = [];
  [-1, 1].forEach(function (sd) {
    var post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.4, 0.24), flat(LG.log[0]));
    post.position.set(sd * 1.1, 1.7, -0.16);
    post.castShadow = true;
    g.add(post);
    posts.push(post);
  });
  var c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  var cx = c.getContext('2d');
  cx.fillStyle = '#5a3a1c';
  cx.fillRect(0, 0, 512, 256);
  rr(cx, 14, 14, 484, 228, 22);
  cx.lineWidth = 6;
  cx.strokeStyle = '#d9b27a';
  cx.stroke();
  dir(cx);
  cx.textAlign = 'center';
  cx.textBaseline = 'middle';
  var t1 = tl('sign.s_lodge');
  fitFont(cx, [t1], 440, 90);
  cx.fillStyle = '#f4dfae';
  cx.fillText(t1, 256, 100, 440);
  cx.fillStyle = '#9fd18f';
  var t2 = tl('sign.s_gable');
  fitFont(cx, [t2], 400, 52);
  cx.fillText(t2, 256, 184, 400);
  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  var mat = new THREE.MeshLambertMaterial({ map: tex, emissiveMap: tex, emissive: 0x000000 });
  var edge = flat(LG.logDark);
  var board = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.4, 0.16), [edge, edge, edge, edge, mat, edge]);
  board.position.y = 2.7;
  board.castShadow = true;
  g.add(board);
  g.position.set(SH.pylon[0], 0, SH.pylon[1]);
  root.add(g);
  pylon = { c: c, tex: tex, mat: mat, big: null, posts: posts, board: board, own: true };
}

// a run of split-rail log fence from (x0, z0) to (x1, z1): a post every unit and two rails, gaps [from, to] left open
function lodgeFence(b, x0, z0, x1, z1, gaps) {
  var along = Math.abs(x1 - x0) >= Math.abs(z1 - z0);
  var a0 = along ? Math.min(x0, x1) : Math.min(z0, z1);
  var a1 = along ? Math.max(x0, x1) : Math.max(z0, z1);
  var at = along ? z0 : x0;
  function put(p0, p1, y0, y1, th, col) {
    if (along) b.block(flat(col), p0, p1, at - th, at + th, y0, y1);
    else b.block(flat(col), at - th, at + th, p0, p1, y0, y1);
  }
  var p = a0;
  var runs = [];
  (gaps || []).slice().sort(function (g, h) { return g[0] - h[0]; }).forEach(function (g) { runs.push([p, g[0]]); p = g[1]; });
  runs.push([p, a1]);
  runs.forEach(function (r) {
    if (r[1] - r[0] < 0.05) return;
    var n = Math.max(1, Math.round((r[1] - r[0]) / 1.1));
    var st = (r[1] - r[0]) / n;
    for (var i = 0; i <= n; i++) put(r[0] + i * st - 0.07, r[0] + i * st + 0.07, 0, 0.85, 0.07, LG.log[0]);
    put(r[0], r[1], 0.62, 0.72, 0.03, LG.log[1]);
    put(r[0], r[1], 0.32, 0.42, 0.03, LG.log[1]);
  });
}

// the woodyard and truck court behind the stockroom, fenced all round with a gap on the east for the truck lane to the service road: the
// trucks back in to the docks, log stacks stand in rows with a flatbed loaded with logs, and canoes wait on racks by the dock apron
function lodgeCourt(b) {
  var sb = SH.sb;
  var cz0 = -31;
  var cz1 = sb - 0.1;
  var cx0 = -14;
  var cx1 = 20.2;
  var ground = flat(0xa89a82);
  var paint = flat(PAINT);
  var yel = flat(0xe8b923);
  b.slab(ground, cx0, cx1, cz0, cz1, 0.008, 0.02);
  b.slab(flat(ASPHALT), cx1, SH.road + 1.0, SH.yard - 1.2, SH.yard + 1.2, 0.008, 0.02);
  for (var dx = cx1 + 0.5; dx < SH.road - 0.8; dx += 1.2) b.slab(paint, dx, dx + 0.6, SH.yard - 0.03, SH.yard + 0.03, 0.02, 0.008);
  PLAN.docks.forEach(function (d) {
    b.slab(paint, d - 1.35, d - 1.29, sb - 3.4, sb - 0.6, 0.014, 0.006);
    b.slab(paint, d + 1.29, d + 1.35, sb - 3.4, sb - 0.6, 0.014, 0.006);
    b.slab(flat(0x8b8f99), d - 1.2, d + 1.2, sb - 0.6, sb - 0.3, 0.12, 0.12);
    for (var h = 0; h < 6; h++) b.slab(h % 2 ? flat(0x24262c) : yel, d - 1.2 + h * 0.4, d - 0.8 + h * 0.4, sb - 0.72, sb - 0.6, 0.125, 0.006);
    b.block(flat(0x1f2229), d - 1.0, d - 0.7, sb - 0.32, sb - 0.1, 0.12, 0.5);
    b.block(flat(0x1f2229), d + 0.7, d + 1.0, sb - 0.32, sb - 0.1, 0.12, 0.5);
    [-1.6, 1.6].forEach(function (o) { b.block(flat(LG.log[0]), d + o - 0.09, d + o + 0.09, sb - 0.55, sb - 0.37, 0, 0.45); });
  });
  for (var tx = -10; tx < 20; tx += 1.4) b.slab(paint, tx, tx + 0.7, SH.yard - 0.03, SH.yard + 0.03, 0.02, 0.008);
  // the fence all round, open at the building's walls and at the truck gate
  var gate = [SH.yard - 1.4, SH.yard + 1.4];
  lodgeFence(b, cx0, cz0, cx1, cz0);
  lodgeFence(b, cx0, cz0, cx0, cz1);
  lodgeFence(b, cx0, cz1, -SH.edge - 0.12, cz1);
  lodgeFence(b, cx1, cz0, cx1, cz1, [gate]);
  lodgeFence(b, SH.wing + 0.12, cz1, cx1, cz1);
  // employee parking along the back fence: marked stalls and a few cars
  var staff = ['car/sedan', 'car/suv', 'car/van', 'car/hatchback-sports'];
  for (var ex = -13.4; ex < -3.3; ex += 1.0) b.slab(flat(0x8a7c66), ex - 0.03, ex + 0.03, cz0 + 0.1, cz0 + 1.4, 0.02, 0.008);
  [[-12.9, 0], [-11.9, 1], [-9.9, 2], [-8.9, 3], [-6.9, 0], [-4.9, 1]].forEach(function (c) { b.add(staff[c[1]], c[0], cz0 + 0.75, Math.PI); });
  // the woodyard behind the docks' middle: two rows of log stacks on a timber-edged pad, with a flatbed carrying logs beside it
  b.slab(flat(0x8f7a5a), -2.8, 5.8, -30.85, -28.7, 0.02, 0.01);
  [[-2.8, 5.8, -30.88, -30.8], [-2.8, 5.8, -28.75, -28.67]].forEach(function (r) { b.block(flat(LG.log[0]), r[0], r[1], r[2], r[3], 0, 0.14); });
  var pn = 0;
  for (var px = -2.1; px < 5.4; px += 1.2) {
    [-30.2, -29.3].forEach(function (pz, i) {
      pn++;
      if (i && pn % 4 === 0) return;
      b.add(pn % 2 ? 'nature/log_stackLarge%=9a6a3c*1.1' : 'nature/log_stack%=9a6a3c*1.1', px, pz, 0);
    });
  }
  b.add('car/truck-flat', 8.4, -30.1, Math.PI / 2);
  b.add('nature/log_stackLarge%=9a6a3c*1.1', 8.4, -30.1, Math.PI / 2, 0.3);
  // canoes and rowboats on timber racks beside the dock apron, off the lane and the docks' backing paths
  for (var cx2 = 12.8; cx2 < 18.6; cx2 += 1.9) {
    b.block(flat(LG.logDark), cx2 - 0.55, cx2 + 0.55, -23.4, -23.3, 0, 0.3);
    b.block(flat(LG.logDark), cx2 - 0.55, cx2 + 0.55, -22.5, -22.4, 0, 0.3);
    b.add(cx2 < 15 ? 'nature/canoe%=d9482e*1.1' : 'water/boat-row-small%=c8372d*0.4', cx2, -22.9, cx2 < 15 ? Math.PI / 2 : 0, 0.3);
  }
  [[19.6, -22.4], [-13.2, -28.1], [5.0, -21.1], [-5.0, -21.1]].forEach(function (c) { b.add('roads/construction-cone', c[0], c[1], 0); });
  // staging beside the dock apron: pallets waiting to go in
  for (var sx = -13.3; sx < -10.4; sx += 0.9) {
    b.add('pw/Pallet_01', sx, -22.2, 0);
    b.add(sx > -12 ? 'pw/PalletLoad_Cases_01' : 'pw/PalletLoad_Water_01', sx, -22.2, 0);
    b.add('nature/log_stack%=9a6a3c*0.9', sx, -23.5, 0);
  }
  b.add('pw/PalletJack_01', 4.4, -21.6, 0.3);
  // a hedge outside the fence and lamps
  for (var hx = cx0 + 0.6; hx < cx1; hx += 1.2) b.add('nature/plant_bush', hx, cz0 - 0.5, hx * 1.7);
  for (var hz = cz0 + 0.6; hz < sb - 1; hz += 1.2) b.add('nature/plant_bush', cx0 - 0.5, hz, hz * 1.7);
  [[-7.9, cz0 + 0.3], [-3.8, cz0 + 0.3], [12.0, cz0 + 0.3]].forEach(function (p) { lamp(b, 'roads/light-square', p[0], p[1], 0); });
}

// the tent yard beside the lot: a lawn with benches and stumps until the levels bring the yard's fence, gate and first tents, more tents
// round two campfire pits with log seats, a pond with a dock and a canoe, then rowboats, flags, lamps and lilies
function buildCampYard() {
  var lv = levels(4);
  var x0 = SH.garden.rect[0];
  var x1 = SH.garden.rect[1];
  var z0 = SH.garden.rect[2];
  var z1 = SH.garden.rect[3];
  var gx = SH.garden.gate;
  var step = (x1 - x0) / 5;
  var wood = flat(LG.deck);
  // level 0: the lawn with a bench, stumps and flowers
  [[0.9, 8.0, -Math.PI / 2], [8.6, 2.0, Math.PI / 2], [2.6, 8.6, 0]].forEach(function (p) { lv[0].add('furn/bench', x0 + p[0], z0 + p[1], p[2]); });
  lv[0].add('nature/stump_round%=8a5a2e', x0 + 1.6, z0 + 5.4, 0.4);
  lv[0].add('nature/stump_old%=8a5a2e', x0 + 6.4, z0 + 7.4, 1.4);
  lv[0].add('nature/flower_yellowA', x0 + 3.5, z0 + 6.0, 1);
  lv[0].add('nature/flower_redA', x0 + 6.0, z0 + 3.0, 2);
  // level 1: trampled grass, a log fence all round with the gate on the lot side, the path to the gate, the board over it and two tents
  lv[1].slab(flat(0x9bb86a), x0, x1, z0, z1, 0.006, 0.02);
  lv[1].slab(flat(PAVE), gx - step / 2, gx + step / 2, z1, SH.lot[0], 0.004, 0.02);
  var fb = new Batch();
  lodgeFence(fb, x0, z0, x1, z0);
  lodgeFence(fb, x0, z0, x0, z1);
  lodgeFence(fb, x1, z0, x1, z1);
  lodgeFence(fb, x0, z1, x1, z1, [[gx - step / 2, gx + step / 2]]);
  [-1, 1].forEach(function (o) {
    fb.block(flat(LG.log[0]), gx + o * step / 2 - 0.1, gx + o * step / 2 + 0.1, z1 - 0.1, z1 + 0.1, 0, 1.3);
    fb.block(flat(LG.logDark), gx + o * step / 2 - 0.12, gx + o * step / 2 + 0.12, z1 - 0.12, z1 + 0.12, 1.3, 1.38);
  });
  fb.block(flat(LG.board), gx - step / 2, gx + step / 2, z1 - 0.05, z1 + 0.05, 0.96, 1.12);
  lv[1].take(fb);
  boardAtlas(lv[1], { text: 'board.s_tentyard', x: gx, y: 0.7, z: z1 + 0.07, w: step - 0.2, h: 0.28 });
  var tents = [['nature/tent_detailedOpen%=2f8f5a*1', 21.0, -8.2, Math.PI], ['nature/tent_smallOpen%=e8a21c*1', 23.1, -8.2, Math.PI], ['nature/tent_detailedClosed%=d9482e*1', 25.0, -8.3, Math.PI],
    ['nature/tent_smallClosed%=2f6fd0*1', 21.2, -5.9, Math.PI], ['nature/tent_detailedClosed%=e8a21c*1', 23.2, -5.9, Math.PI], ['nature/tent_smallOpen%=d9482e*1', 20.9, -3.7, Math.PI]];
  [0, 1].forEach(function (i) { lv[1].add(tents[i][0], tents[i][1], tents[i][2], tents[i][3]); });
  // level 2: four more tents, two campfire pits ringed by logs, and a picnic bench
  [2, 3, 4, 5].forEach(function (i) { lv[2].add(tents[i][0], tents[i][1], tents[i][2], tents[i][3]); });
  [[22.4, -3.9], [24.6, -4.7]].forEach(function (p, i) {
    lv[2].add('surv/campfire-pit*1.5', p[0], p[1], 0);
    lv[2].add('nature/log%=9a6a3c*0.6', p[0] - 0.6, p[1] + 0.3, 1.5);
    lv[2].add('nature/log%=9a6a3c*0.6', p[0] + 0.1, p[1] + 0.7, 0.2);
    lv[2].add('furn/bench', p[0], p[1] - 0.85, 0);
  });
  lv[2].add('nature/flower_redA', x0 + 0.8, z0 + 1.0, 1);
  lv[2].add('nature/flower_yellowA', x1 - 0.9, z1 - 2.0, 2);
  // level 3: the pond in the back corner with a stone rim, a dock out over the water and a canoe tied up
  var pcx = 27.2;
  var pcz = -5.6;
  var water = new THREE.MeshLambertMaterial({ color: 0x4aa6c8 });
  lv[3].geom(patch(ellipsePts(pcx, pcz, 1.8, 1.9, 36), []), water, 0.03);
  lv[3].geom(patch(ellipsePts(pcx, pcz, 2.0, 2.1, 36), [ellipsePts(pcx, pcz, 1.8, 1.9, 36)]), flat(0x9c9488), 0.05);
  lv[3].block(wood, pcx - 0.3, pcx + 0.3, pcz - 0.2, pcz + 1.9, 0.07, 0.12);
  [[-0.25, 1.8], [0.25, 1.8], [-0.25, 0.2], [0.25, 0.2]].forEach(function (p) { lv[3].block(flat(LG.logDark), pcx + p[0] - 0.04, pcx + p[0] + 0.04, pcz + p[1] - 0.04, pcz + p[1] + 0.04, 0, 0.3); });
  lv[3].add('nature/canoe%=2f6fd0*1.1', pcx - 0.75, pcz + 0.8, 0.1, 0.05);
  // level 4: rowboats on the water, flags on log poles, lilies, lamps
  lv[4].add('water/boat-row-small%=c8372d*0.4', pcx + 1.0, pcz - 0.4, 0.6, 0.05);
  lv[4].add('water/boat-fishing-small*0.28', pcx - 0.6, pcz - 1.0, -0.4, 0.05);
  lv[4].add('nature/lily_large*1.1', pcx - 1.3, pcz - 0.2, 0, 0.05);
  lv[4].add('nature/lily_small*1.1', pcx + 1.2, pcz + 0.4, 1, 0.05);
  [[x0 + 1.0, z0 + 1.4], [x1 - 1.0, z0 + 0.9], [x0 + 0.9, z1 - 1.6]].forEach(function (p, i) { lv[4].add('nature/tree_pineRoundC*0.8', p[0], p[1], i); });
  [[x1 - 0.7, z0 + 0.7, 0xd9482e], [x0 + 0.7, z0 + 0.7, 0x2f6fd0]].forEach(function (k) {
    lv[4].block(flat(LG.log[0]), k[0] - 0.04, k[0] + 0.04, k[1] - 0.04, k[1] + 0.04, 0, 2.2);
    lv[4].block(flat(k[2]), k[0] + 0.04, k[0] + 0.62, k[1] - 0.015, k[1] + 0.015, 1.7, 2.15);
  });
  [[x1 - 0.3, z0 + 5.4], [x0 + 0.3, z0 + 3.0], [x0 + 0.3, z1 - 0.8], [x1 - 0.3, z1 - 0.8]].forEach(function (p) { lamp(lv[4], 'roads/light-square', p[0], p[1], p[0] < (x0 + x1) / 2 ? Math.PI / 2 : -Math.PI / 2); });
  return finishYard(lv);
}

function buildLodge() {
  var e = SH.edge;
  var F = SH.front;
  var bk = SH.back;
  var sb = SH.sb;
  var wg = SH.wing;
  var b = new Batch();
  var pave = flat(PAVE);
  var asph = flat(ASPHALT);
  var L0 = SH.lot[0];
  // the pavement across the front from the west end to the tent yard
  b.slab(pave, -e - 0.6, SH.garden.rect[1], F + 1.7, L0, 0, 0.02);
  b.slab(pave, wg + 0.3, SH.garden.rect[1], F, F + 1.7, 0, 0.02);
  // the drive in on the east side, the way out on the west, the service road for the trucks down the east edge
  b.slab(asph, SH.drive - 0.9, SH.drive + 0.9, 3.9, 10.5, 0.008, 0.02);
  b.slab(asph, SH.exit - 0.9, SH.exit + 0.9, 3.9, 10.5, 0.008, 0.02);
  b.slab(asph, SH.road - 1.0, SH.road + 1.0, SH.yard - 1.2, 10.5, 0.008, 0.02);
  lodgeCourt(b);
  // the east side of the building: a path and a hedge between the wing and the tent yard, a bed along the west side
  b.slab(pave, wg + 0.3, wg + 0.75, -9.4, F, 0, 0.02);
  for (var bz = -9.0; bz < F - 0.3; bz += 0.9) b.add('nature/plant_bush', wg + 0.95, bz, bz * 1.7);
  var soil = flat(0x6b5a45);
  b.slab(soil, -e - 0.7, -e - 0.2, sb + 0.2, bk - 0.1, 0.1, 0.1);
  for (var wz = sb + 0.6; wz < bk - 0.3; wz += 0.8) b.add('nature/plant_bush', -e - 0.45, wz, wz * 1.7);
  decor(SH.decor.out);
  root.add(b.group());
  var grounds = scatterNature(SH.nature.zones, SH.nature.clear, null, NATURE_SEED);
  plantNature(grounds, root);
  siteTrees = grounds.trees;
  wash = new THREE.Mesh(new THREE.PlaneGeometry(wg + e, F - sb).rotateX(-Math.PI / 2), washMat);
  wash.position.set((wg - e) / 2, 0.08, (F + sb) / 2);
  wash.renderOrder = 2;
  root.add(wash);
  // the building: log walls round the hall and the wing, upright boards round the stockroom, all on a stone base
  var wb = new Batch();
  var gaps = PLAN.doors.map(function (d) { return [d, 1.0]; });
  lodgeWall(wb, 'z', -e, bk, F, 1.0, [[-4.8, 1.6]]);
  lodgeWall(wb, 'z', e, bk, F, 1.0, [[-3.9, 1.6]]);
  lodgeWall(wb, 'z', wg, bk, F, 1.0, []);
  lodgeWall(wb, 'x', bk, -e, wg, 1.45, gaps);
  lodgeWall(wb, 'z', -e, sb, bk, 1.45, [], true);
  lodgeWall(wb, 'z', wg, sb, bk, 1.45, [], true);
  lodgeWall(wb, 'z', e, sb, bk, 1.0, [[-18.3, 1.4]], true);
  lodgeWall(wb, 'x', sb, -e, wg, 1.7, PLAN.docks.map(function (d) { return [d, 2.4]; }), true);
  [[-e, F], [e, F], [wg, F], [-e, bk], [wg, bk], [-e, sb], [wg, sb]].forEach(function (c) { wb.block(flat(LG.logDark), c[0] - 0.17, c[0] + 0.17, c[1] - 0.17, c[1] + 0.17, 0, c[1] === F ? 1.4 : 1.7); });
  // log ends sticking out at the hall's corners, one course across and the next along
  [[-e, F], [e, F], [wg, F], [-e, bk], [e, bk]].forEach(function (c, ci) {
    for (var y = 0.4, k = 0; y < 1.4; y += 0.2, k++) {
      var ex = k % 2 ? 0.34 : 0.17;
      var ez = k % 2 ? 0.17 : 0.34;
      wb.block(flat(LG.log[(k + ci) % 2]), c[0] - ex, c[0] + ex, c[1] - ez, c[1] + ez, y, y + 0.19);
    }
    wb.block(flat(0xc99a5c), c[0] - 0.17, c[0] + 0.17, c[1] - 0.17, c[1] + 0.17, 1.4, 1.43);
  });
  PLAN.docks.forEach(function (d) {
    wb.block(flat(0xd5dae0), d - 1.2, d + 1.2, sb - 0.06, sb + 0.06, 1.45, 1.7);
    [-1, 1].forEach(function (s) { wb.block(flat(LG.logDark), d + s * 1.25 - 0.06, d + s * 1.25 + 0.06, sb - 0.12, sb + 0.12, 0, 1.7); });
  });
  root.add(wb.group());
  var fb = new Batch();
  lodgeFront(fb, -e, wg, F, PLAN.entrances.map(function (en) { return [en.x, en.w]; }));
  PLAN.entrances.forEach(function (en) {
    [-1, 1].forEach(function (sd) {
      var px = en.x + sd * (en.w / 2 + 0.05);
      fb.block(flat(LG.log[0]), px - 0.1, px + 0.1, F - 0.12, F + 0.12, 0, 1.4);
    });
  });
  root.add(fb.group());
  // the long sides carry green shingle eaves too, on the outside of the log walls, skipping the restroom block and the chimney
  [[-13.3, -10.9, 1.05, 0.8], [-9.5, -6.8, 1.05, 0.8], [-2.7, 0.8, 1.05, 0.8], [-20.3, -13.7, 1.5, 1.25]].forEach(function (r) { root.add(shingleEaveX(r[0], r[1], -e - 0.1, 0.9, r[2], r[3], -1)); });
  [[-13.3, 0.8, 1.05, 0.8], [-20.3, -13.7, 1.5, 1.25]].forEach(function (r) { root.add(shingleEaveX(r[0], r[1], wg + 0.1, 0.9, r[2], r[3], 1)); });
  // green shingle eaves over the windows either side of the entrance and over the wing
  root.add(shingleEave(-e + 0.4, -2.7, F + 0.12, 0.9, 1.45, 1.15, 1));
  root.add(shingleEave(2.7, e - 0.4, F + 0.12, 0.9, 1.45, 1.15, 1));
  root.add(shingleEave(e + 0.4, wg - 0.2, F + 0.12, 0.9, 1.45, 1.15, 1));
  PLAN.entrances.forEach(function (en) { lodgePorch(en.x, en.w / 2 + 0.1); });
  lodgeChimney(-e - 0.85, -10.2);
  var hb = new Batch();
  hb.slab(flat(0xe8b923), -e, e, bk - 0.08, bk + 0.08, 0.03, 0.01);
  PLAN.doors.forEach(function (d) { hb.slab(flat(0xd9c9a8), d - 0.5, d + 0.5, bk - 0.2, bk + 0.2, 0.034, 0.008); });
  root.add(hb.group());
  PLAN.doors.forEach(function (d) {
    stockDoor(d);
    sdoors[sdoors.length - 1].leaf.visible = false;
  });
  buildLodgeLot();
  whDock();
  buildLodgePylon();
  buildDoors();
}

// The Alpine Lodge: a log cabin dressed for Christmas. Red-brown log walls on a pale stone base with a cap of snow, candy-striped porch
// posts under a gabled frame that carries the name, snow-roofed eaves over window panes painted with winter scenes, strings of lights, a
// stone chimney, a plowed lot with snow banks and spruces, and beyond the wing a snowy porch yard. Behind the stockroom a fenced truck
// court with the unsold trees.
var CB = { log: [0x8d4a2c, 0x9c5a38], logDark: 0x5e3320, stone: [0xb2aca2, 0x9c968c, 0xc0bbb1], snow: 0xf4f8fb, snowShade: 0xdde7f0, red: 0xb8322a, green: 0x2f6a45, cream: 0xf3e8cc,
  deck: 0xa8764a, deckDark: 0x7f5632, board: 0x6e3f26, rib: 0x4d2a18 };

// a wall along x at z, or along z at x, between a and c with gaps [middle, width]: a stone base under courses of logs with a cap of snow,
// or upright boards for the stockroom
function cabinWall(b, along, at, a, c, H, gaps, boards) {
  function rc(lo, hi, th, y0, y1, col) {
    if (along === 'x') b.block(flat(col), lo, hi, at - th, at + th, y0, y1);
    else b.block(flat(col), at - th, at + th, lo, hi, y0, y1);
  }
  whCuts(a, c, gaps).forEach(function (s) {
    var n = 0;
    for (var t = s[0]; t < s[1] - 0.01; t += 0.8) rc(t, Math.min(t + 0.78, s[1]), along === 'x' && !boards && H > 1.4 ? 0.12 : 0.19, 0, 0.4, CB.stone[n++ % 3]);
    if (boards) {
      rc(s[0], s[1], 0.12, 0.4, H - 0.12, CB.board);
      for (var q = Math.ceil(s[0] / 0.5) * 0.5; q < s[1]; q += 0.5) {
        if (along === 'x') {
          b.block(flat(CB.rib), q - 0.03, q + 0.03, at - 0.135, at - 0.12, 0.4, H - 0.12);
          b.block(flat(CB.rib), q - 0.03, q + 0.03, at + 0.12, at + 0.135, 0.4, H - 0.12);
        } else {
          b.block(flat(CB.rib), at - 0.135, at - 0.12, q - 0.03, q + 0.03, 0.4, H - 0.12);
          b.block(flat(CB.rib), at + 0.12, at + 0.135, q - 0.03, q + 0.03, 0.4, H - 0.12);
        }
      }
    } else {
      var i = 0;
      for (var y = 0.4; y < H - 0.11; y += 0.2) rc(s[0] - (i % 2 ? 0.05 : 0), s[1] + (i % 2 ? 0 : 0.05), 0.13, y, Math.min(y + 0.19, H - 0.1), CB.log[i++ % 2]);
    }
    rc(s[0] - 0.03, s[1] + 0.03, 0.16, H - 0.1, H, CB.logDark);
    // the snow on top, thicker than the wall and heaped a little in the middle
    rc(s[0] - 0.05, s[1] + 0.05, 0.2, H, H + 0.07, CB.snow);
    rc(s[0] + 0.1, s[1] - 0.1, 0.12, H + 0.07, H + 0.11, CB.snow);
  });
}

// what is painted on a window pane: a tree, a snowman, presents, a nutcracker, a reindeer or a sled, in red, green and white
var paneTex = {};
function paneArt(kind) {
  if (paneTex[kind]) return paneTex[kind];
  var c = document.createElement('canvas');
  c.width = 256;
  c.height = 160;
  var g = c.getContext('2d');
  g.lineCap = 'round';
  g.lineJoin = 'round';
  // frost in the corners
  g.strokeStyle = 'rgba(255,255,255,0.9)';
  g.lineWidth = 3;
  [[0, 0, 1, 1], [256, 0, -1, 1]].forEach(function (f) {
    for (var i = 0; i < 4; i++) {
      g.beginPath();
      g.moveTo(f[0], f[1]);
      g.lineTo(f[0] + f[2] * (30 + i * 12), f[1] + f[3] * (8 + i * 20));
      g.stroke();
    }
  });
  function ball(x, y, r, col) {
    g.fillStyle = col;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  function box(x, y, w, h, col, rib) {
    g.fillStyle = col;
    g.fillRect(x, y, w, h);
    g.fillStyle = rib;
    g.fillRect(x + w / 2 - 3, y, 6, h);
    g.fillRect(x, y + h / 2 - 3, w, 6);
  }
  if (kind === 'tree') {
    g.fillStyle = '#2f6a45';
    for (var t = 0; t < 3; t++) {
      g.beginPath();
      g.moveTo(128, 18 + t * 34);
      g.lineTo(128 - 36 - t * 14, 70 + t * 34);
      g.lineTo(128 + 36 + t * 14, 70 + t * 34);
      g.closePath();
      g.fill();
    }
    g.fillStyle = '#6b4a2a';
    g.fillRect(120, 138, 16, 16);
    [[110, 60, '#e8a21c'], [148, 96, '#c8372d'], [96, 112, '#2f6fd0'], [158, 130, '#e8a21c'], [124, 100, '#f2f6fa']].forEach(function (o) { ball(o[0], o[1], 6, o[2]); });
    g.fillStyle = '#e8a21c';
    g.fillRect(124, 8, 8, 12);
  } else if (kind === 'snowman') {
    ball(128, 118, 34, '#f2f6fa');
    ball(128, 70, 25, '#f2f6fa');
    ball(128, 34, 18, '#f2f6fa');
    g.fillStyle = '#24262c';
    g.fillRect(112, 8, 32, 10);
    g.fillRect(118, 0, 20, 10);
    ball(122, 32, 2.5, '#24262c');
    ball(134, 32, 2.5, '#24262c');
    g.fillStyle = '#e8892c';
    g.beginPath();
    g.moveTo(128, 36);
    g.lineTo(150, 40);
    g.lineTo(128, 44);
    g.fill();
    g.fillStyle = '#c8372d';
    g.fillRect(110, 50, 36, 8);
    ball(128, 90, 3, '#24262c');
    ball(128, 108, 3, '#24262c');
  } else if (kind === 'presents') {
    box(40, 96, 56, 56, '#c8372d', '#f2f6fa');
    box(104, 78, 70, 74, '#2f6a45', '#e8a21c');
    box(182, 108, 46, 44, '#2f6fd0', '#f2f6fa');
    g.strokeStyle = '#e8a21c';
    g.lineWidth = 6;
    g.beginPath();
    g.arc(139, 72, 12, 0, Math.PI * 2);
    g.stroke();
  } else if (kind === 'nutcracker') {
    g.fillStyle = '#c8372d';
    g.fillRect(100, 56, 56, 74);
    g.fillRect(94, 6, 68, 30);
    g.fillStyle = '#f3e8cc';
    g.fillRect(108, 36, 40, 24);
    g.fillStyle = '#24262c';
    g.fillRect(100, 110, 20, 40);
    g.fillRect(136, 110, 20, 40);
    g.fillStyle = '#e8a21c';
    g.fillRect(100, 80, 56, 8);
    ball(120, 46, 2.5, '#24262c');
    ball(136, 46, 2.5, '#24262c');
  } else if (kind === 'reindeer') {
    g.fillStyle = '#8d5a32';
    g.fillRect(84, 74, 90, 42);
    g.fillRect(90, 116, 12, 34);
    g.fillRect(156, 116, 12, 34);
    g.fillRect(166, 40, 24, 50);
    ball(188, 42, 16, '#8d5a32');
    g.strokeStyle = '#6b4a2a';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(184, 28);
    g.lineTo(176, 6);
    g.moveTo(192, 28);
    g.lineTo(206, 8);
    g.stroke();
    ball(200, 46, 5, '#c8372d');
  } else {
    g.fillStyle = '#c8372d';
    g.fillRect(70, 96, 120, 20);
    g.strokeStyle = '#8f6a45';
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(56, 136);
    g.lineTo(196, 136);
    g.lineTo(206, 120);
    g.moveTo(88, 116);
    g.lineTo(88, 136);
    g.moveTo(170, 116);
    g.lineTo(170, 136);
    g.stroke();
    box(96, 66, 36, 30, '#2f6a45', '#e8a21c');
    box(136, 74, 28, 22, '#2f6fd0', '#f2f6fa');
  }
  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  paneTex[kind] = tex;
  return tex;
}

// the storefront: a stone base, red painted posts, eight panes with their winter scenes and a header of two logs under a cap of snow
var PANES = ['presents', 'sled', 'snowman', 'presents', 'tree', 'reindeer', 'nutcracker', 'tree'];
var PANE_X = [[-16.9, -13.7], [-13.7, -10.5], [-10.5, -7.67], [-7.67, -4.83], [-4.83, -2], [2, 4.83], [4.83, 7.67], [7.67, 10.5]];
function cabinFront(b, x0, x1, z, gaps) {
  whCuts(x0, x1, gaps).forEach(function (s) {
    var n = 0;
    for (var t = s[0]; t < s[1] - 0.01; t += 0.8) b.block(flat(CB.stone[n++ % 3]), t, Math.min(t + 0.78, s[1]), z - 0.15, z + 0.15, 0, 0.4);
    b.block(flat(CB.log[0]), s[0], s[1], z - 0.13, z + 0.13, 1.18, 1.34);
    b.block(flat(CB.log[1]), s[0] - 0.05, s[1] + 0.05, z - 0.13, z + 0.13, 1.34, 1.5);
    b.block(flat(CB.snow), s[0] - 0.08, s[1] + 0.08, z - 0.17, z + 0.17, 1.5, 1.58);
    b.block(flat(CB.red), s[0] - 0.07, s[0] + 0.07, z - 0.12, z + 0.12, 0.4, 1.18);
    b.block(flat(CB.red), s[1] - 0.07, s[1] + 0.07, z - 0.12, z + 0.12, 0.4, 1.18);
  });
  // the eight panes, each a glass sheet with its scene painted on, lit at night
  PANE_X.forEach(function (px, i) {
    var tex = paneArt(PANES[i]);
    var mat = new THREE.MeshLambertMaterial({ map: tex, emissiveMap: tex, emissive: 0x000000, transparent: true, opacity: 0.96, depthWrite: false, side: THREE.DoubleSide });
    glowMats.push(mat);
    var pane = new THREE.Mesh(new THREE.PlaneGeometry(px[1] - px[0] - 0.2, 0.78), mat);
    pane.position.set((px[0] + px[1]) / 2, 0.79, z + 0.02);
    root.add(pane);
    b.block(flat(CB.red), px[0] + 0.05, px[1] - 0.05, z - 0.1, z + 0.1, 0.4, 0.43);
    b.block(flat(CB.red), px[0] + 0.05, px[1] - 0.05, z - 0.1, z + 0.1, 1.15, 1.18);
  });
}

var snowTex = null;
function snowMat() {
  if (!snowTex) {
    var c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    var g = c.getContext('2d');
    g.fillStyle = '#f4f8fb';
    g.fillRect(0, 0, 64, 64);
    for (var i = 0; i < 40; i++) {
      g.fillStyle = i % 3 ? 'rgba(180,205,228,0.5)' : 'rgba(255,255,255,0.9)';
      g.fillRect((i * 37) % 60, (i * 53) % 60, 5, 3);
    }
    snowTex = new THREE.CanvasTexture(c);
    snowTex.colorSpace = THREE.SRGBColorSpace;
    snowTex.wrapS = snowTex.wrapT = THREE.RepeatWrapping;
  }
  return new THREE.MeshLambertMaterial({ map: snowTex });
}

// a pent eave under snow: its high edge on the wall at y0, its low edge d out at y1, with a red fascia board on the low edge
function snowEave(x0, x1, z, d, y0, y1, dirz) {
  var g = new THREE.Group();
  var len = Math.hypot(d, y0 - y1);
  var geo = new THREE.BoxGeometry(x1 - x0, 0.09, len);
  var uv = geo.attributes.uv;
  for (var i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (x1 - x0) / 1.0, uv.getY(i) * len / 1.0);
  var s = new THREE.Mesh(geo, snowMat());
  s.rotation.x = Math.atan2(y0 - y1, d) * (dirz || 1);
  s.position.set((x0 + x1) / 2, (y0 + y1) / 2, z + (dirz || 1) * d / 2);
  s.castShadow = true;
  g.add(s);
  var b = new Batch();
  b.block(flat(CB.red), x0, x1, z + (dirz || 1) * d - 0.04, z + (dirz || 1) * d + 0.04, y1 - 0.14, y1 + 0.03);
  g.add(b.group());
  return g;
}
function snowEaveX(z0, z1, x, d, y0, y1, dirx) {
  var g = new THREE.Group();
  g.add(dirx > 0 ? snowEave(-z1, -z0, 0, d, y0, y1, 1) : snowEave(z0, z1, 0, d, y0, y1, 1));
  g.rotation.y = dirx > 0 ? Math.PI / 2 : -Math.PI / 2;
  g.position.x = x;
  return g;
}

// a string of lights along a line: bulbs of four colours that glow at night, kept as positions and drawn as one instanced mesh a colour
var CB_BULBS = [[], [], [], []];
function cbBulbString(x0, y0, z0, x1, y1, z1, n, sag) {
  for (var i = 0; i <= n; i++) {
    var t = i / n;
    CB_BULBS[i % 4].push(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - sag * 4 * t * (1 - t), z0 + (z1 - z0) * t);
  }
}
function cbBulbsFlush() {
  var geo = new THREE.BoxGeometry(0.06, 0.07, 0.06);
  var mtx = new THREE.Matrix4();
  [0xe8353a, 0x3fae5a, 0xf2b52c, 0x3f8fe0].forEach(function (c, ci) {
    var list = CB_BULBS[ci];
    if (!list.length) return;
    var m = new THREE.MeshLambertMaterial({ color: c, emissive: 0x000000 });
    glowMats.push(m);
    var mesh = new THREE.InstancedMesh(geo, m, list.length / 3);
    for (var i = 0; i < list.length; i += 3) {
      mtx.makeTranslation(list[i], list[i + 1], list[i + 2]);
      mesh.setMatrixAt(i / 3, mtx);
    }
    root.add(mesh);
  });
  CB_BULBS = [[], [], [], []];
}

// the porch: a timber deck across the front, a rail of candy-striped posts with a beam and a string of lights, and at the doors a gabled
// frame of logs under snow, carrying the name on a carved board. The frame is open, so it hides nothing behind it
function cabinPorch(x, hw) {
  var F = SH.front;
  var e = SH.edge;
  var we = SH.west;
  var b = new Batch();
  b.slab(flat(CB.deck), we - 0.2, e + 0.3, F, F + 1.7, 0.01, 0.03);
  for (var pz = F + 0.3; pz < F + 1.7; pz += 0.3) b.slab(flat(CB.deckDark), we - 0.2, e + 0.3, pz - 0.012, pz + 0.012, 0.04, 0.006);
  var posts = [-16.4, -13.5, -10.6, -7.8, -5.0, 5.0, 7.8, 10.4, x - hw - 0.1, x + hw + 0.1];
  posts.forEach(function (px) {
    var tall = Math.abs(px - x) < hw + 0.3;
    b.block(flat(CB.stone[1]), px - 0.14, px + 0.14, F + 1.5, F + 1.8, 0, 0.18);
    var top = tall ? 2.35 : 1.5;
    for (var y = 0.18, i = 0; y < top - 0.01; y += 0.2, i++) b.block(flat(i % 2 ? 0xf2f6fa : CB.red), px - 0.09, px + 0.09, F + 1.56, F + 1.74, y, Math.min(y + 0.2, top));
  });
  b.block(flat(CB.logDark), we - 0.2, x - hw - 0.1, F + 1.54, F + 1.76, 1.5, 1.66);
  b.block(flat(CB.logDark), x + hw + 0.1, e + 0.3, F + 1.54, F + 1.76, 1.5, 1.66);
  b.block(flat(CB.snow), we - 0.2, x - hw - 0.1, F + 1.5, F + 1.8, 1.66, 1.72);
  b.block(flat(CB.snow), x + hw + 0.1, e + 0.3, F + 1.5, F + 1.8, 1.66, 1.72);
  // the gabled frame: a tie beam across the posts, two rafters up to a ridge post, a collar, with snow along the rafters
  b.block(flat(CB.log[1]), x - hw - 0.25, x + hw + 0.25, F + 1.5, F + 1.8, 2.3, 2.46);
  b.block(flat(CB.logDark), x - 0.07, x + 0.07, F + 1.58, F + 1.72, 2.46, 3.0);
  root.add(b.group());
  [-1, 1].forEach(function (sd) {
    lodgeBeam(x + sd * (hw + 0.25), 2.46, F + 1.65, x, 3.0, F + 1.65, 0.14, 0.14, flat(CB.log[0]));
    lodgeBeam(x + sd * (hw + 0.35), 2.6, F + 1.65, x, 3.2, F + 1.65, 0.1, 0.34, snowMat());
  });
  // a string of lights along the beam, in swags between the posts
  var xs = [we - 0.2].concat(posts.filter(function (p) { return Math.abs(p - x) > hw + 0.3; }).sort(function (a, c) { return a - c; }), [e + 0.3]);
  for (var i = 0; i < xs.length - 1; i++) {
    if (xs[i] < x && xs[i + 1] > x) continue;
    cbBulbString(xs[i] + 0.1, 1.46, F + 1.9, xs[i + 1] - 0.1, 1.46, F + 1.9, Math.max(3, Math.round((xs[i + 1] - xs[i]) / 0.4)), 0.14);
  }
  cbBulbString(x - hw - 0.2, 2.44, F + 1.9, x, 3.0, F + 1.9, 6, 0);
  cbBulbString(x + hw + 0.2, 2.44, F + 1.9, x, 3.0, F + 1.9, 6, 0);
  // the name on a carved board hung from the tie beam
  var c = document.createElement('canvas');
  c.width = 1024;
  c.height = 150;
  var g = c.getContext('2d');
  g.fillStyle = '#5a2418';
  g.fillRect(0, 0, 1024, 150);
  rr(g, 10, 10, 1004, 130, 18);
  g.lineWidth = 6;
  g.strokeStyle = '#f0dca8';
  g.stroke();
  dir(g);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  var t1 = tl('sign.h_gable');
  fitFont(g, [t1], 920, 92);
  g.fillStyle = '#2f1008';
  g.fillText(t1, 514, 80, 920);
  g.fillStyle = '#f7e6b8';
  g.fillText(t1, 512, 76, 920);
  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  var w = 2 * hw + 0.5;
  var bh = w * 150 / 1024;
  var edge = flat(CB.logDark);
  var glow = new THREE.MeshLambertMaterial({ map: tex, emissiveMap: tex, emissive: 0x000000 });
  glowMats.push(glow);
  var board = new THREE.Mesh(new THREE.BoxGeometry(w, bh, 0.1), [edge, edge, edge, edge, glow, edge]);
  board.position.set(x, 2.3 - bh / 2 - 0.02, F + 1.86);
  board.castShadow = true;
  root.add(board);
}

// the stone chimney on the west wall, behind the restrooms, with a cap of snow
function cabinChimney(x, z) {
  var b = new Batch();
  var n = 0;
  for (var y = 0; y < 4.4; y += 0.34) b.block(flat(CB.stone[n++ % 3]), x - 0.6, x + 0.6, z - 0.6, z + 0.6, y, y + 0.33);
  b.block(flat(CB.stone[0]), x - 0.75, x + 0.75, z - 0.75, z + 0.75, 4.1, 4.3);
  b.block(flat(CB.snow), x - 0.78, x + 0.78, z - 0.78, z + 0.78, 4.3, 4.4);
  b.block(flat(0x4a4540), x - 0.34, x + 0.34, z - 0.34, z + 0.34, 4.4, 4.6);
  root.add(b.group());
}

// the plowed lot: dark asphalt with painted stalls, snow banks along the edges and round the islands, spruces under snow and lamps with
// lights on them, one level at a time
function buildCabinLot() {
  var lv = levels(4);
  var isles = [-13, -6, 6, 13];
  var X0 = SH.lotX[0];
  var X1 = SH.lotX[1];
  var z0 = SH.lot[0];
  var z1 = SH.lot[1];
  var lane = SH.garden.lane;
  var bank = flat(CB.snow);
  var asph = flat(0x464a54);
  lv[0].slab(flat(0x6d7078), X0, X1, z0, z1, 0.006, 0.02);
  [[X0 + 1.5, z0 + 1.4], [X1 - 1.5, z0 + 1.4], [X0 + 2.5, z1 - 1.2], [X1 - 3, z1 - 1.2], [-4, z0 + 2.7], [4, z0 + 2.7], [10, 6.3], [-14, 6]].forEach(function (c) { lv[0].add('roads/construction-cone', c[0], c[1], 0); });
  for (var l = 1; l <= 4; l++) lv[l].slab(asph, X0, X1, z0, z1, 0.008, 0.02);
  var lines = {};
  for (var bx = X0 + 2.9; bx < X1 - 2.7; bx++) {
    if (SH.walks.some(function (w) { return Math.abs(bx - w) < 2; }) || Math.abs(bx - lane) < 1.8) continue;
    for (var r = 0; r < 3; r++) {
      var row = LOT_ROWS[r];
      if (r && isles.some(function (xi) { return Math.abs(bx - xi) < 1.9; })) continue;
      var unlock = Math.min(4, (Math.abs(bx) < 9 ? 1 : 2) + r);
      bays.push({ x: bx, z: (row[0] + row[1]) / 2, nose: row[2], lv: unlock, car: null, aisle: row[3] });
      var zf = row[2] < 0 ? row[0] : row[1];
      for (var u = unlock; u <= 4; u++) lv[u].block(bank, bx - 0.42, bx + 0.42, zf - 0.06, zf + 0.06, 0.01, 0.1);
      [bx - 0.5, bx + 0.5].forEach(function (px) {
        var key = px + ':' + r;
        if (lines[key]) return;
        lines[key] = 1;
        for (var u2 = unlock; u2 <= 4; u2++) lv[u2].slab(flat(0xe8ecef), px - 0.025, px + 0.025, row[0] + 0.03, row[1] - 0.03, 0.02, 0.008);
      });
    }
  }
  for (var hu = 1; hu <= 4; hu++) {
    lv[hu].slab(flat(0x3c63a8), 2.1, 2.9, z0 + 0.12, z0 + 1.13, 0.018, 0.008);
    lv[hu].slab(flat(PAINT), 2.4, 2.6, z0 + 0.4, z0 + 0.8, 0.026, 0.008);
  }
  [[SH.walks[0], 1.2], [lane, 1.0]].forEach(function (p) {
    for (var wl = 0; wl <= 4; wl++) lv[wl].slab(flat(0xd6dbe0), p[0] - p[1], p[0] + p[1], z0, z1 + 0.6, 0.012, 0.02);
  });
  // the islands between the aisles: level 2 a snow bank heaped round a mound, a corral on two; level 3 spruces; level 4 a lamp with lights
  isles.forEach(function (xi, ii) {
    for (var il = 2; il <= 4; il++) {
      lv[il].block(bank, xi - 1.4, xi + 1.4, 5.6, 8.4, 0, 0.16);
      lv[il].block(flat(CB.snowShade), xi - 1.1, xi + 1.1, 5.9, 8.1, 0.16, 0.26);
    }
    if (ii < 2) {
      for (var cl2 = 2; cl2 <= 4; cl2++) {
        lv[cl2].add('pw/CartCorral_Outdoor_30*1.5', xi, 6.4, 0, 0.1);
        lv[cl2].add('pw/ShoppingCart_Nested_3_01*1.5', xi, 6.4, Math.PI / 2, 0.1);
      }
    } else {
      for (var fl = 2; fl <= 4; fl++) {
        lv[fl].add('holiday/snow-pile*1.2', xi - 0.6, 6.5, 0.4, 0.2);
        lv[fl].add('holiday/snow-pile*0.8', xi + 0.7, 6.3, 1.4, 0.2);
      }
    }
    for (var tl3 = 3; tl3 <= 4; tl3++) {
      lv[tl3].add(['holiday/tree-snow-a*1.4', 'holiday/tree-snow-b*1.4', 'holiday/tree-snow-c*1.4'][ii % 3], xi - 0.3, 7.4, xi, 0.2);
      lv[tl3].add(['holiday/tree-snow-b*1.0', 'holiday/tree-snow-c*1.0', 'holiday/tree-snow-a*1.0'][ii % 3], xi + 0.9, 7.7, xi * 1.7, 0.2);
    }
    lamp(lv[4], 'roads/light-square', xi + 0.9, 7.9, Math.PI);
  });
  [[X1 - 2.2, X1 - 0.7, 5.6, 8.4], [X0 + 0.7, X0 + 2.0, 5.6, 8.4]].forEach(function (r) {
    for (var el = 2; el <= 4; el++) {
      lv[el].block(bank, r[0], r[1], r[2], r[3], 0, 0.16);
      lv[el].block(flat(CB.snowShade), r[0] + 0.1, r[1] - 0.1, r[2] + 0.1, r[3] - 0.1, 0.16, 0.24);
    }
    for (var bl = 3; bl <= 4; bl++) for (var bz = r[2] + 0.6; bz < r[3]; bz += 1.4) lv[bl].add('holiday/tree-snow-c*1.0', (r[0] + r[1]) / 2, bz, bz * 1.7, 0.2);
  });
  [[3, X0 + 0.5, 4.5], [3, X1 - 0.5, 4.5], [4, X0 + 0.5, 8.5], [4, X1 - 0.5, 8.5]].forEach(function (p) {
    for (var ul = p[0]; ul <= 4; ul++) lamp(lv[ul], 'roads/light-square', p[1], p[2], Math.PI);
  });
  // a snow bank along the street, open at the walkway, the footpath and the drives
  [[X0 + 0.6, -1.5], [1.5, lane - 1.2], [lane + 1.2, X1 - 0.8]].forEach(function (c) {
    lv[4].block(bank, c[0], c[1], z1 + 0.15, z1 + 0.7, 0, 0.3);
    lv[4].block(flat(CB.snowShade), c[0] + 0.15, c[1] - 0.15, z1 + 0.25, z1 + 0.6, 0.3, 0.4);
  });
  var pl = finishPlace('lot', lv);
  pl.pick = addPick('lot', (X0 + X1) / 2, (z0 + z1) / 2, X1 - X0, z1 - z0);
}

// the pylon by the street: the store's name carved on a red board between two log posts, under a cap of snow
function buildCabinPylon() {
  var g = new THREE.Group();
  var posts = [];
  [-1, 1].forEach(function (sd) {
    var post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.4, 0.24), flat(CB.log[0]));
    post.position.set(sd * 1.1, 1.7, -0.16);
    post.castShadow = true;
    g.add(post);
    posts.push(post);
  });
  var c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  var cx = c.getContext('2d');
  cx.fillStyle = '#5a2418';
  cx.fillRect(0, 0, 512, 256);
  rr(cx, 14, 14, 484, 228, 22);
  cx.lineWidth = 6;
  cx.strokeStyle = '#f0dca8';
  cx.stroke();
  dir(cx);
  cx.textAlign = 'center';
  cx.textBaseline = 'middle';
  var t1 = tl('sign.h_lodge');
  fitFont(cx, [t1], 440, 90);
  cx.fillStyle = '#f7e6b8';
  cx.fillText(t1, 256, 100, 440);
  cx.fillStyle = '#9fd18f';
  var t2 = tl('sign.h_gable');
  fitFont(cx, [t2], 400, 52);
  cx.fillText(t2, 256, 184, 400);
  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  var mat = new THREE.MeshLambertMaterial({ map: tex, emissiveMap: tex, emissive: 0x000000 });
  var edge = flat(CB.logDark);
  var board = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.4, 0.16), [edge, edge, edge, edge, mat, edge]);
  board.position.y = 2.7;
  board.castShadow = true;
  g.add(board);
  var cap = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 0.3), flat(CB.snow));
  cap.position.set(0, 3.45, 0);
  g.add(cap);
  g.position.set(SH.pylon[0], 0, SH.pylon[1]);
  root.add(g);
  pylon = { c: c, tex: tex, mat: mat, big: null, posts: posts, board: board, own: true };
}

// the truck court behind the stockroom: compacted snow, fenced all round with a gap on the east for the truck lane to the service road;
// the trucks back in to the docks, unsold trees stand in rows on pallets, dumpsters and staff cars along the back fence
function cabinCourt(b) {
  var sb = SH.sb;
  var ae = SH.annex;
  var cz0 = sb - 11;
  var cz1 = sb - 0.1;
  var cx0 = -14;
  var cx1 = 14.4;
  var paint = flat(PAINT);
  var yel = flat(0xe8b923);
  b.slab(flat(0xd4dce2), cx0, cx1, cz0, cz1, 0.008, 0.02);
  b.slab(flat(ASPHALT), cx1, SH.road + 1.0, SH.yard - 1.2, SH.yard + 1.2, 0.008, 0.02);
  for (var dx = cx1 + 0.5; dx < SH.road - 0.8; dx += 1.2) b.slab(paint, dx, dx + 0.6, SH.yard - 0.03, SH.yard + 0.03, 0.02, 0.008);
  PLAN.docks.forEach(function (d) {
    b.slab(paint, d - 1.35, d - 1.29, sb - 3.4, sb - 0.6, 0.014, 0.006);
    b.slab(paint, d + 1.29, d + 1.35, sb - 3.4, sb - 0.6, 0.014, 0.006);
    b.slab(flat(0x8b8f99), d - 1.2, d + 1.2, sb - 0.6, sb - 0.3, 0.12, 0.12);
    for (var h = 0; h < 6; h++) b.slab(h % 2 ? flat(0x24262c) : yel, d - 1.2 + h * 0.4, d - 0.8 + h * 0.4, sb - 0.72, sb - 0.6, 0.125, 0.006);
    b.block(flat(0x1f2229), d - 1.0, d - 0.7, sb - 0.32, sb - 0.1, 0.12, 0.5);
    b.block(flat(0x1f2229), d + 0.7, d + 1.0, sb - 0.32, sb - 0.1, 0.12, 0.5);
    [-1.6, 1.6].forEach(function (o) { b.block(flat(CB.log[0]), d + o - 0.09, d + o + 0.09, sb - 0.55, sb - 0.37, 0, 0.45); });
  });
  for (var tx = cx0 + 4; tx < cx1 - 0.2; tx += 1.4) b.slab(paint, tx, tx + 0.7, SH.yard - 0.03, SH.yard + 0.03, 0.02, 0.008);
  var gate = [SH.yard - 1.4, SH.yard + 1.4];
  lodgeFence(b, cx0, cz0, cx1, cz0);
  lodgeFence(b, cx0, cz0, cx0, cz1);
  lodgeFence(b, cx0, cz1, -ae - 0.12, cz1);
  lodgeFence(b, cx1, cz0, cx1, cz1, [gate]);
  lodgeFence(b, ae + 0.12, cz1, cx1, cz1);
  var staff = ['car/sedan', 'car/suv', 'car/van', 'car/hatchback-sports'];
  for (var ex = -13.4; ex < -3.3; ex += 1.0) b.slab(flat(0x8a7c66), ex - 0.03, ex + 0.03, cz0 + 0.1, cz0 + 1.4, 0.02, 0.008);
  [[-12.9, 0], [-11.9, 1], [-9.9, 2], [-8.9, 3], [-6.9, 0], [-4.9, 1]].forEach(function (c) { b.add(staff[c[1]], c[0], cz0 + 0.75, Math.PI); });
  // the unsold trees: two rows on timber pallets behind the truck lane, about two apart so they stand free of each other
  b.slab(flat(0xc9d2d9), 0, 12.6, cz0 + 2.4, cz0 + 5.3, 0.02, 0.01);
  var treeRefs = ['holiday/tree*1.0', 'holiday/tree-snow-a*1.0', 'holiday/tree-snow-b*1.0', 'holiday/tree-snow-c*1.0'];
  var pn = 0;
  for (var px = 0.9; px < 12.4; px += 1.9) {
    [cz0 + 3.1, cz0 + 4.6].forEach(function (pz) {
      b.add('pw/Pallet_01', px, pz, 0);
      b.add(treeRefs[pn++ % 4], px, pz, pn, 0.13);
    });
  }
  // pallets wait by the dock apron, off the lane and the docks' backing paths
  for (var sx = -7.4; sx < -5.6; sx += 0.9) {
    b.add('pw/Pallet_01', sx, sb - 1.7, 0);
    b.add(sx > -6.6 ? 'pw/PalletLoad_Cases_01' : 'pw/PalletLoad_Water_01', sx, sb - 1.7, 0);
  }
  [[cx1 - 0.6, sb - 1.4], [cx0 + 0.8, sb - 2.8], [0, sb - 0.9]].forEach(function (c) { b.add('roads/construction-cone', c[0], c[1], 0); });
  b.add('pw/PalletJack_01', 2.2, sb - 1.0, 0.3);
  for (var hx = cx0 + 0.6; hx < cx1; hx += 1.5) b.add(Math.floor(hx) & 1 ? 'holiday/tree-snow-b*1.4' : 'holiday/tree-snow-c*1.4', hx, cz0 - 0.6, hx * 1.7);
  for (var hz = cz0 + 0.6; hz < sb - 1; hz += 1.5) b.add('holiday/tree-snow-a*1.4', cx0 - 0.6, hz, hz * 1.7);
  [[-7.9, cz0 + 0.3], [-3.8, cz0 + 0.3], [12.0, cz0 + 0.3]].forEach(function (p) { lamp(b, 'roads/light-square', p[0], p[1], 0); });
}

// the porch yard beside the lot: snowy ground with a few drifts until the levels bring the timber deck with its candy-striped rail and
// gate, benches and a snowman; then lit trees and lanterns, a snowman family with a sled, reindeer, lamps, spruces and a sleigh
function buildPorchYard() {
  var lv = levels(4);
  var x0 = SH.garden.rect[0];
  var x1 = SH.garden.rect[1];
  var z0 = SH.garden.rect[2];
  var z1 = SH.garden.rect[3];
  var gx = SH.garden.gate;
  var step = (x1 - x0) / 5;
  var dz0 = -3.7;
  var wood = flat(CB.deck);
  var wood2 = flat(CB.deckDark);
  lv[0].slab(flat(0xe9eff4), x0, x1, z0, z1, 0.006, 0.02);
  [[2.2, 5.4], [6.6, 7.4], [8.0, 3.6]].forEach(function (p, i) { lv[0].add(i ? 'holiday/snow-pile*0.8' : 'holiday/snow-pile*1.2', x0 + p[0], z0 + p[1], i * 1.3, 0.1); });
  lv[0].add('holiday/tree-snow-a*1.4', x0 + 1.0, z0 + 1.2, 0.3);
  lv[0].add('holiday/tree-snow-c*1.4', x1 - 1.2, z0 + 1.0, 1.1);
  // level 1: the deck with its rail, the gate, the board over it, two benches and a snowman at the corner
  lv[1].slab(wood, x0, x1, dz0, z1, 0.05, 0.05);
  for (var pz = dz0 + 0.3; pz < z1; pz += 0.32) lv[1].slab(wood2, x0, x1, pz - 0.012, pz + 0.012, 0.075, 0.006);
  var rb = new Batch();
  function rail(xa, za, xb, zb, gaps) {
    var along = Math.abs(xb - xa) >= Math.abs(zb - za);
    var a0 = along ? Math.min(xa, xb) : Math.min(za, zb);
    var a1 = along ? Math.max(xa, xb) : Math.max(za, zb);
    var at = along ? za : xa;
    var runs = [];
    var p = a0;
    (gaps || []).forEach(function (g) { runs.push([p, g[0]]); p = g[1]; });
    runs.push([p, a1]);
    function seg(v0, v1, y0, y1, th, col) {
      if (along) rb.block(flat(col), v0, v1, at - th, at + th, y0, y1);
      else rb.block(flat(col), at - th, at + th, v0, v1, y0, y1);
    }
    runs.forEach(function (r) {
      if (r[1] - r[0] < 0.05) return;
      var n = Math.max(1, Math.round((r[1] - r[0]) / 1.0));
      var st = (r[1] - r[0]) / n;
      for (var i = 0; i <= n; i++) for (var y = 0.1, k = 0; y < 0.9; y += 0.2, k++) seg(r[0] + i * st - 0.06, r[0] + i * st + 0.06, y, Math.min(y + 0.2, 0.9), 0.06, k % 2 ? 0xf2f6fa : CB.red);
      seg(r[0], r[1], 0.84, 0.94, 0.04, CB.logDark);
      seg(r[0], r[1], 0.5, 0.58, 0.03, CB.logDark);
    });
  }
  rail(x0, dz0, x1, dz0);
  rail(x0, dz0, x0, z1);
  rail(x1, dz0, x1, z1);
  rail(x0, z1, x1, z1, [[gx - step / 2, gx + step / 2]]);
  [-1, 1].forEach(function (o) {
    rb.block(flat(CB.red), gx + o * step / 2 - 0.1, gx + o * step / 2 + 0.1, z1 - 0.1, z1 + 0.1, 0.1, 1.35);
    rb.block(flat(CB.snow), gx + o * step / 2 - 0.13, gx + o * step / 2 + 0.13, z1 - 0.13, z1 + 0.13, 1.35, 1.43);
  });
  rb.block(flat(CB.board), gx - step / 2, gx + step / 2, z1 - 0.05, z1 + 0.05, 1.0, 1.16);
  lv[1].take(rb);
  boardAtlas(lv[1], { text: 'board.h_porch', x: gx, y: 1.05, z: z1 + 0.07, w: step - 0.2, h: 0.28 });
  lv[1].add('holiday/bench*1.0', x0 + 1.6, z1 - 1.0, 0);
  lv[1].add('holiday/bench*1.0', x1 - 1.6, z1 - 1.0, 0);
  lv[1].add('holiday/snowman*1.3', x0 + 0.8, dz0 + 0.8, 0.6);
  // level 2: two lit trees at the gate, a lantern post at each corner
  [[gx - 1.6, z1 - 1.2], [gx + 1.6, z1 - 1.2]].forEach(function (p, i) { lv[2].add('holiday/tree-decorated*2.0', p[0], p[1], i * 2.2, 0.1); });
  [[x0 + 0.4, dz0 + 0.4], [x1 - 0.4, dz0 + 0.4]].forEach(function (p) {
    lv[2].block(flat(CB.log[0]), p[0] - 0.05, p[0] + 0.05, p[1] - 0.05, p[1] + 0.05, 0.1, 1.9);
    lv[2].add('holiday/lantern-hanging*1.4', p[0], p[1], 0, 1.35);
  });
  // level 3: a snowman family, a sled on the slope and a drift along the back
  [[x0 + 2.4, z0 + 5.2, 0.3], [x0 + 3.4, z0 + 5.4, -0.2], [x0 + 4.1, z0 + 5.0, 0.5]].forEach(function (p, i) { lv[3].add(i ? 'holiday/snowman*1.3' : 'holiday/snowman*1.8', p[0], p[1], p[2], 0.1); });
  lv[3].add('holiday/snowman-hat*1.3', x0 + 6.4, z0 + 5.8, 3.6, 0.1);
  lv[3].add('holiday/sled*1.2', x1 - 2.0, z0 + 3.0, 0.5, 0.1);
  for (var d = 0; d < 5; d++) lv[3].add(d % 2 ? 'holiday/snow-pile*1.2' : 'holiday/snow-pile*0.8', x0 + 1.4 + d * 1.9, z0 + 0.5, d, 0.1);
  // level 4: reindeer in the back corner, a sleigh with presents, spruces under snow, lamps
  lv[4].add('holiday/reindeer*1.5', x1 - 1.8, z0 + 1.6, 3.9, 0.1);
  lv[4].add('holiday/reindeer*1.5', x1 - 3.1, z0 + 2.2, 4.4, 0.1);
  lv[4].add('holiday/sled-long*1.6', x0 + 3.0, z0 + 2.4, 0.2, 0.1);
  lv[4].add('holiday/present-a-cube*1.4', x0 + 3.0, z0 + 2.4, 0.4, 0.45);
  lv[4].add('holiday/present-b-round*1.4', x0 + 3.5, z0 + 2.5, 0.4, 0.45);
  [[x0 + 0.9, z0 + 3.4, 'holiday/tree-snow-a*1.4'], [x1 - 0.8, z0 + 4.4, 'holiday/tree-snow-b*1.4'], [x0 + 0.9, dz0 - 1.2, 'holiday/tree-snow-c*1.4']].forEach(function (p, i) { lv[4].add(p[2], p[0], p[1], i, 0.1); });
  [[x1 - 0.3, dz0 + 0.1], [x0 + 0.3, dz0 + 0.1], [x0 + 0.3, z1 - 0.8], [x1 - 0.3, z1 - 0.8]].forEach(function (p) { lamp(lv[4], 'roads/light-square', p[0], p[1], p[0] < (x0 + x1) / 2 ? Math.PI / 2 : -Math.PI / 2); });
  return finishYard(lv);
}

// snow spruces over the site, thinned out of the way of the building, the lot, the court and the road, the same every time
function cabinSpruces() {
  var refs = ['holiday/tree-snow-a*1.4', 'holiday/tree-snow-b*1.4', 'holiday/tree-snow-c*1.4', 'holiday/tree-snow-a*1.0', 'holiday/tree-snow-b*1.0', 'holiday/tree-snow-c*1.0'];
  var keep = [[-20.5, 26.5, -28.5, 11], [-15.5, 15.5, -42, -26.5], [14, 26.5, -34.8, -29.2], [23, 27, -34, 11], [-25.5, -19.5, -3, 5]];
  var b = new Batch();
  for (var gx = -29; gx <= 29; gx += 2.7) {
    for (var gz = -42; gz <= 8; gz += 2.7) {
      var h = Math.sin(gx * 12.9898 + gz * 78.233) * 43758.5453;
      h -= Math.floor(h);
      var x = gx + (h - 0.5) * 1.8;
      var z = gz + (Math.cos(gz * 3.1 + gx) * 0.5) * 0.9;
      if (h < 0.4 || keep.some(function (r) { return x > r[0] && x < r[1] && z > r[2] && z < r[3]; })) continue;
      b.add(refs[Math.floor(h * 100) % 6], x, z, h * 6.28);
    }
  }
  root.add(b.group());
}

function buildAlpine() {
  var e = SH.edge;
  var we = SH.west;
  var ae = SH.annex;
  var F = SH.front;
  var bk = SH.back;
  var sb = SH.sb;
  var b = new Batch();
  var pave = flat(0xd6dbe0);
  var asph = flat(0x464a54);
  var L0 = SH.lot[0];
  // snow lies over the whole site, under everything that is laid on it
  b.slab(flat(0xeaf0f5), SH.site[0][0] + 0.5, SH.site[0][1] - 0.5, SH.site[0][2] + 0.5, SH.site[0][3] - 0.2, 0.004, 0.008);
  b.slab(pave, we - 0.6, SH.garden.rect[1], F + 1.7, L0, 0, 0.02);
  b.slab(pave, e + 0.3, SH.garden.rect[1], F, F + 1.7, 0, 0.02);
  b.slab(asph, SH.drive - 0.9, SH.drive + 0.9, 3.9, 10.5, 0.008, 0.02);
  b.slab(asph, SH.exit - 0.9, SH.exit + 0.9, 3.9, 10.5, 0.008, 0.02);
  b.slab(asph, SH.road - 1.0, SH.road + 1.0, SH.yard - 1.2, 10.5, 0.008, 0.02);
  cabinCourt(b);
  // the east side of the building: a path and a row of spruces between the wall and the porch yard, a bed along the west side
  b.slab(pave, e + 0.3, e + 0.75, SH.garden.rect[2], F, 0, 0.02);
  // the shoveled path from the break room's back door to the truck court
  b.slab(flat(0x9a9ca2), -14.3, -13.1, bk - 5.2, bk - 0.2, 0.1, 0.02);
  b.slab(flat(0x9a9ca2), -14.3, -8.5, bk - 5.2, bk - 4.2, 0.1, 0.02);
  for (var bz = SH.garden.rect[2] + 0.4; bz < F - 0.3; bz += 1.3) b.add(Math.floor(bz) & 1 ? 'holiday/tree-snow-a*1.0' : 'holiday/tree-snow-c*1.0', e + 1.1, bz, bz * 1.7);
  b.slab(flat(CB.snowShade), we - 0.7, we - 0.2, bk + 0.5, F - 1.0, 0.1, 0.1);
  for (var wz = bk + 1.2; wz < F - 1.0; wz += 1.2) b.add('holiday/snow-pile*0.8', we - 0.45, wz, wz * 1.7);
  // on the lawn west of the lot: a snowman family, a sled and a reindeer
  b.add('holiday/snowman*1.8', -21.6, 0.6, 0.5);
  b.add('holiday/snowman*1.3', -22.4, 1.0, -0.3);
  b.add('holiday/snowman-hat*1.3', -21.2, 1.6, 2);
  b.add('holiday/sled*1.2', -21.0, 3.2, 0.9);
  b.add('holiday/reindeer*1.5', -23.0, 2.6, 0.7);
  decor(SH.decor.out);
  root.add(b.group());
  var grounds = scatterNature(SH.nature.zones, SH.nature.clear, null, NATURE_SEED);
  plantNature(grounds, root);
  siteTrees = grounds.trees;
  cabinSpruces();
  wash = new THREE.Mesh(new THREE.PlaneGeometry(e - we, F - sb).rotateX(-Math.PI / 2), washMat);
  wash.position.set((e + we) / 2, 0.08, (F + sb) / 2);
  wash.renderOrder = 2;
  root.add(wash);
  // the building: log walls round the hall and the wing, upright boards round the annex, all on a stone base with snow on top
  var wb = new Batch();
  var gaps = PLAN.doors.map(function (d) { return [d, 1.0]; });
  cabinWall(wb, 'z', we, bk, F, 1.0, []);
  cabinWall(wb, 'z', -e, bk, F, 1.0, [[-3.9, 1.6]]);
  cabinWall(wb, 'x', -13.9, we, -e, 1.0, []);
  cabinWall(wb, 'z', e, bk, F, 1.0, [[-10.85, 1.6]]);
  // the break room's own door in the back wall, shut: staff come in from the yard behind the wing
  cabinWall(wb, 'x', bk, we, e, 1.45, gaps.concat([[-13.7, 1.0]]));
  wb.block(flat(0xa8322a), -14.2, -13.2, bk - 0.1, bk + 0.1, 0, 1.3);
  cabinWall(wb, 'z', -ae, sb, bk, 1.45, [], true);
  cabinWall(wb, 'z', ae, sb, bk, 1.45, [], true);
  cabinWall(wb, 'x', sb, -ae, ae, 1.7, PLAN.docks.map(function (d) { return [d, 2.4]; }), true);
  [[we, F], [-e, F], [e, F], [we, bk], [-e, bk], [e, bk], [-ae, sb], [ae, sb]].forEach(function (c) { wb.block(flat(CB.logDark), c[0] - 0.17, c[0] + 0.17, c[1] - 0.17, c[1] + 0.17, 0, c[1] === F ? 1.4 : 1.7); });
  // log ends sticking out at the corners of the hall and wing, one course across and the next along
  [[we, F], [-e, F], [e, F], [we, bk], [e, bk]].forEach(function (c, ci) {
    for (var y = 0.4, k = 0; y < 1.4; y += 0.2, k++) {
      var ex = k % 2 ? 0.34 : 0.17;
      var ez = k % 2 ? 0.17 : 0.34;
      wb.block(flat(CB.log[(k + ci) % 2]), c[0] - ex, c[0] + ex, c[1] - ez, c[1] + ez, y, y + 0.19);
    }
    wb.block(flat(CB.snow), c[0] - 0.2, c[0] + 0.2, c[1] - 0.2, c[1] + 0.2, 1.4, 1.48);
  });
  PLAN.docks.forEach(function (d) {
    wb.block(flat(0xd5dae0), d - 1.2, d + 1.2, sb - 0.06, sb + 0.06, 1.45, 1.7);
    [-1, 1].forEach(function (s) { wb.block(flat(CB.logDark), d + s * 1.25 - 0.06, d + s * 1.25 + 0.06, sb - 0.12, sb + 0.12, 0, 1.7); });
  });
  root.add(wb.group());
  var fb = new Batch();
  cabinFront(fb, we, e, F, PLAN.entrances.map(function (en) { return [en.x, en.w]; }));
  PLAN.entrances.forEach(function (en) {
    [-1, 1].forEach(function (sd) {
      var px = en.x + sd * (en.w / 2 + 0.05);
      fb.block(flat(CB.red), px - 0.1, px + 0.1, F - 0.12, F + 0.12, 0, 1.4);
      fb.block(flat(CB.snow), px - 0.12, px + 0.12, F - 0.14, F + 0.14, 1.4, 1.48);
    });
  });
  root.add(fb.group());
  // snow-covered eaves on the long sides, on the outside of the log walls, skipping the restroom block and the chimney
  [[-21.3, -19.5, 1.5, 1.25], [-17.5, -13.2, 1.5, 1.25], [-8.0, 0.8, 1.05, 0.8]].forEach(function (r) { root.add(snowEaveX(r[0], r[1], e + 0.1, 0.9, r[2], r[3], 1)); });
  root.add(snowEaveX(-21.3, 0.8, we - 0.1, 0.9, 1.05, 0.8, -1));
  PLAN.entrances.forEach(function (en) { cabinPorch(en.x, en.w / 2 + 0.1); });
  cabinChimney(e + 0.85, -18.5);
  var hb = new Batch();
  hb.slab(flat(0xe8b923), we, e, bk - 0.08, bk + 0.08, 0.03, 0.01);
  PLAN.doors.forEach(function (d) { hb.slab(flat(0xd9c9a8), d - 0.5, d + 0.5, bk - 0.2, bk + 0.2, 0.034, 0.008); });
  root.add(hb.group());
  PLAN.doors.forEach(function (d) {
    stockDoor(d);
    sdoors[sdoors.length - 1].leaf.visible = false;
  });
  buildCabinLot();
  whDock();
  buildCabinPylon();
  buildDoors();
  cbBulbsFlush();
}

function buildType(key) {
  typeTexts();
  var c = { key: key, plan: PLANS[key], group: new THREE.Group(), shops: {}, order: [], places: {}, picks: [], fixed: [],
    still: { b: new Batch(), x: new THREE.Group(), spots: [], foot: [], figs: [], still: true } };
  var keep = [root, PLAN, shops, order, places, picks, still, fixed, SH];
  var away = siteState();
  root = c.group;
  PLAN = c.plan;
  SH = c.plan.shell;
  wallsLit = null;
  ents = [];
  sdoors = [];
  bayWork = null;
  bays = [];
  pylon = null;
  wash = null;
  shops = c.shops;
  order = c.order;
  places = c.places;
  picks = c.picks;
  still = c.still;
  fixed = [];
  try {
    SHELLS[SH.kind]();
    buildAreas();
    if (PLAN.loading) buildLoadingYard();
    else if (PLAN.porch) buildPorchYard();
    else if (PLAN.camp) buildCampYard();
    else if (PLAN.play) buildPlayYard();
    else if (PLAN.run) buildDogRun();
    else if (PLAN.patio) buildPatio();
    else if (PLAN.svc) buildService();
    else if (PLAN.yard) buildNursery();
    else if (PLAN.drive) buildDrive();
    else buildGarden();
    buildFront();
    buildWing();
    // the toy barn's name is on its tower, a second board over the doors would overlap it: only its OPEN card goes by the doors
    PLAN.entrances.forEach((PLAN.play || PLAN.porch || PLAN.loading) ? openCard : doorSign);
    decor(PLAN.decor.side || []);
    root.add(still.b.group(), still.x);
    // the lot's, the taxi stand's and the dock's tags first, so they draw under the areas'
    ['lot', 'taxi', 'dock'].forEach(function (id) { if (places[id]) makeTag(id, places[id]); });
    order.forEach(function (id) { makeTag(id, shops[id]); });
    Object.keys(places).forEach(function (id) { if (!places[id].tag) makeTag(id, places[id]); });
    c.fixed = fixed;
    c.site = siteState();
    c.trees = siteTrees;
    c.hidden = Object.keys(shadeSited).reduce(function (a, k) { return shadeSited[k].hide.indexOf(key) >= 0 ? a.concat(shadeSited[k].trees) : a; }, []);
  } finally {
    useSite(away);
    root = keep[0];
    PLAN = keep[1];
    shops = keep[2];
    order = keep[3];
    places = keep[4];
    picks = keep[5];
    still = keep[6];
    fixed = keep[7];
    SH = keep[8];
  }
  root.add(c.group);
  return c;
}

// The store types shown last stay built; a type that falls out of this list is taken down and built again, from the sim's
// state, the next time its store is on screen. Every type kept costs the memory of a built store.
var KEEP = 2;
var shown = [];

// takes a built store type down: its group leaves the scene and what only it used is freed on the GPU, its tags leave the
// page, and nothing the building put in the shared lists is left behind. What the rest of the scene still draws is kept
function dropType(key) {
  var c = ctxs[key];
  if (!c || c === ctx) return;
  delete ctxs[key];
  c.group.parent.remove(c.group);
  var mine = new Set();
  var geos = new Set();
  var mats = new Set();
  function take(o, geoSet, matSet) {
    if (o.geometry) geoSet.add(o.geometry);
    [].concat(o.material || []).forEach(function (m) { matSet.add(m); });
  }
  c.group.traverse(function (o) {
    mine.add(o);
    take(o, geos, mats);
    if (o.isInstancedMesh) o.dispose();
    if (o.skeleton) o.skeleton.dispose();
  });
  var usedG = new Set();
  var usedM = new Set();
  scene.traverse(function (o) { take(o, usedG, usedM); });
  var texs = new Set();
  var usedT = new Set();
  function textures(m, set) {
    Object.keys(m).forEach(function (k) { if (m[k] && m[k].isTexture) set.add(m[k]); });
  }
  mats.forEach(function (m) { textures(m, texs); });
  usedM.forEach(function (m) { textures(m, usedT); });
  geos.forEach(function (g) { if (!usedG.has(g)) g.dispose(); });
  texs.forEach(function (t) { if (!usedT.has(t)) t.dispose(); });
  var gone = {};
  c.group.traverse(function (o) { if (o.userData.m0) gone[o.userData.m0.uuid] = 1; });
  scene.traverse(function (o) { if (o.userData.m0) delete gone[o.userData.m0.uuid]; });
  Object.keys(lookM).forEach(function (k) { if ((mats.has(lookM[k]) && !usedM.has(lookM[k])) || gone[k.slice(0, 36)]) delete lookM[k]; });
  lodQ = lodQ.filter(function (j) { return !mine.has(j.o); });
  doorMats = doorMats.filter(function (m) { return !mats.has(m); });
  glowMats = glowMats.filter(function (m) { return !mats.has(m); });
  figs = figs.filter(function (o) { return !mine.has(o); });
  Object.keys(lookG).forEach(function (k) { lookG[k] = lookG[k].filter(function (g) { return !mine.has(g); }); });
  c.order.concat(Object.keys(c.places)).forEach(function (id) {
    var t = (c.shops[id] || c.places[id]).tag;
    if (t) t.el.remove();
  });
  people.forEach(function (p) {
    var set = p.sets[key];
    if (!set || key === 'super') return;
    delete p.sets[key];
    [set.bag, set.basket, set.plant].forEach(function (m) { m.parent.remove(m); });
  });
}

// puts the content of the store type on screen in place, building it the first time
function useType() {
  var key = typeKey();
  if (ctx && ctx.key === key) {
    stopWaiting();
    return true;
  }
  if (!typeReady[key]) {
    waiting = key;
    loadingEl.classList.remove('done');
    fetchType(key);
    return false;
  }
  loadOthers();
  if (ctx) {
    bayClear(bayWork);
    bays.forEach(function (b) {
      b.car = null;
      b.gap = 0;
    });
    ctx.group.visible = false;
    ctx.order.concat(Object.keys(ctx.places)).forEach(function (id) {
      var t = (ctx.shops[id] || ctx.places[id]).tag;
      t.el.style.display = 'none';
      t.shown = false;
    });
  }
  if (!ctxs[key]) ctxs[key] = buildType(key);
  ctx = ctxs[key];
  ctx.group.visible = true;
  woodSets.forEach(function (w) { w.g.visible = w.hide.indexOf(key) < 0; });
  PLAN = ctx.plan;
  SH = PLAN.shell;
  useSite(ctx.site);
  placeBanners();
  shadeGround(ctx);
  fitShadow();
  shops = ctx.shops;
  order = ctx.order;
  still = ctx.still;
  fixed = ctx.fixed;
  places = ctx.places;
  picks = ctx.picks;
  curLook = null;
  shown = shown.filter(function (k) { return k !== key; }).concat(key);
  while (shown.length > KEEP) dropType(shown.shift());
  navSize(SH.nav.grid);
  nav.dirty = true;
  shadowDirty = true;
  people.forEach(function (p) { carry(p, key); });
  // draw finishes what a waiting store needs: the outline, the arrow and the camera
  if (waiting !== key) stopWaiting();
  return true;
}

// the store on screen is built: the loading card goes, unless it holds a message that must stay
function stopWaiting() {
  waiting = null;
  if (!loadingEl.dataset.hold) loadingEl.classList.add('done');
}

function build() {
  buildOutside();
  buildCrewKit();
  makeTags();
  useType();
  buildConfetti();
  fitShadow();
  sync(false, 0);
  focusNow();
  warmFx();
  ready = true;
  if (!loadingEl.dataset.hold) loadingEl.classList.add('done');
}

var lastT = 0;

function draw(now) {
  if (!ready || !ctx) return;
  if (waiting && typeReady[waiting]) {
    stopWaiting();
    refresh();
    focusNow();
    if (selId) {
      var again = selId;
      var arrow = lastMark;
      select(null);
      select(again, true);
      if (arrow) setMark(arrow.id, arrow.k);
    }
  }
  var dt = Math.min(0.1, (now - lastT) / 1000);
  lastT = now;
  var flying = !!goal;
  stepCam(dt);
  if (flying) {
    clamp();
    place();
  }
  var far = lodFar ? focus.dist > LOD_DIST - 2 : focus.dist >= LOD_DIST + 2;
  if (far !== lodFar) {
    lodFar = far;
    root.traverse(function (o) { if (o.userData.lod) o.visible = (o.userData.lod === 'lo') === far; });
    shadowDirty = true;
  }
  lodStep();
  // the sim's rush only brings in as many extra shoppers as there are figures beyond the reserve
  extraRoom = spare() - 8;
  dayStep(dt);
  frenzyStep(dt, now);
  trafficStep(dt);
  crowdStep(dt);
  doorsStep(dt);
  toyStep(dt);
  popsStep(now);
  openingsStep(now);
  saysStep(now);
  regsStep();
  order.forEach(function (id) {
    var s = shops[id];
    if (!s.open) return;
    shelves(s);
    s.pcs.forEach(function (pc) {
      if (!pc || !pc.on) return;
      if (pc.staff && pc.staff.mixer) pc.staff.mixer.update(dt);
      if (pc.helper && !pc.rising) staffStep(s, pc.helper, dt);
    });
  });
  still.figs.forEach(function (f) { if (f.mixer) f.mixer.update(dt); });
  barStep(dt);
  places.hall.staff.forEach(function (f) { if (f.mixer && f.obj.parent.visible && f.obj.visible) f.mixer.update(dt); });
  wingIds().forEach(function (id) { places[id].staff.forEach(function (w) { if (w.f.mixer && w.g.visible) w.f.mixer.update(dt); }); });
  crewStep(dt, now);
  janitorStep(dt);
  busserStep(dt);
  staffShifts(dt);
  giftStep(dt, now);
  blobsStep();
  puffsStep(now);
  confStep(now);
  riseStep(now);
  selStep(now);
  flashStep(now);
  pop(now);
  if (shadowDirty) {
    renderer.shadowMap.needsUpdate = true;
    shadowDirty = false;
  }
  // a short zoom-punch on a star or a new department
  var pu = (now - punchAt) / 150;
  if (pu < 1 || cam.zoom !== 1) {
    cam.zoom = pu < 1 ? 1 + 0.04 * Math.sin(pu * Math.PI) : 1;
    cam.updateProjectionMatrix();
  }
  renderer.render(scene, cam);
  overlay(now);
  bars();
}

var punchAt = -1e9;

function confetti() {
  if (calm()) return;
  var cols = ['#f0c040', '#e8553a', '#4f9a40', '#3f78b8', '#e85d9a'];
  for (var i = 0; i < 30; i++) {
    var d = document.createElement('i');
    var x = Math.random() * cw;
    d.style.cssText = 'position:absolute;left:0;top:0;width:8px;height:12px;background:' + cols[i % cols.length];
    tagsEl.appendChild(d);
    var dx = (Math.random() - 0.5) * 120;
    var a = d.animate([
      { transform: 'translate(' + x + 'px,-20px) rotate(0deg)' },
      { transform: 'translate(' + (x + dx) + 'px,' + ch + 'px) rotate(' + Math.round(Math.random() * 720) + 'deg)' }
    ], { duration: 1300 + Math.random() * 900, easing: 'ease-in' });
    a.onfinish = (function (el) { return function () { el.remove(); }; })(d);
  }
}

// A burst of confetti thrown up from a spot and falling back. One instanced mesh for all of it, its arrays reused, so a
// burst costs a draw call while it lasts and nothing at all after
var CONF = 90;
var cf = null;
var CONF_COL = [0xf2c230, 0xffffff, 0xe8553a, 0x3f78b8, 0x4f9a40];

function buildConfetti() {
  cf = { m: new THREE.InstancedMesh(new THREE.BoxGeometry(0.26, 0.03, 0.16), new THREE.MeshLambertMaterial({ emissive: 0x555555 }), CONF), next: 0, end: 0,
    t0: new Float64Array(CONF), x: new Float32Array(CONF * 3), v: new Float32Array(CONF * 3), spin: new Float32Array(CONF), life: new Float32Array(CONF) };
  for (var i = 0; i < CONF; i++) {
    cf.m.setColorAt(i, fxC.set(CONF_COL[i % CONF_COL.length]));
    cf.t0[i] = -1e9;
  }
  cf.m.frustumCulled = false;
  cf.m.visible = false;
  root.add(cf.m);
}

// n pieces from a department or place, or from the middle of the view when id is empty, starting delay seconds from now
function burst(id, delay, n) {
  if (calm()) return;
  var p = id ? spot(id) : { x: focus.x, y: focus.z };
  var now = performance.now() + delay * 1000;
  var tint = DEPT[id] ? fxC.set(DEPT[id]).getHex() : 0xf2c230;
  for (var k = 0; k < n; k++) {
    var i = cf.next;
    cf.next = (i + 1) % CONF;
    var a = Math.random() * 6.283;
    var r = 0.6 + Math.random() * 2;
    var j = i * 3;
    cf.x[j] = p.x + Math.cos(a) * 0.3;
    cf.x[j + 1] = 0.8;
    cf.x[j + 2] = p.y + Math.sin(a) * 0.3;
    cf.v[j] = Math.cos(a) * r;
    cf.v[j + 1] = 5 + Math.random() * 2.5;
    cf.v[j + 2] = Math.sin(a) * r;
    cf.t0[i] = now + Math.random() * 150;
    cf.life[i] = 1.7 + Math.random() * 0.8;
    cf.spin[i] = 2 + Math.random() * 5;
    cf.m.setColorAt(i, fxC.set(k % 3 === 0 ? tint : CONF_COL[k % CONF_COL.length]));
  }
  cf.m.instanceColor.needsUpdate = true;
  cf.end = Math.max(cf.end, now + 3000);
  cf.m.visible = true;
}

function confStep(now) {
  if (!cf.m.visible) return;
  if (now > cf.end) {
    cf.m.visible = false;
    return;
  }
  for (var i = 0; i < CONF; i++) {
    var t = (now - cf.t0[i]) / 1000;
    if (t < 0 || t > cf.life[i]) {
      lifeM.makeScale(0, 0, 0);
    } else {
      var j = i * 3;
      lifeP.set(cf.x[j] + cf.v[j] * t + Math.sin(t * 5 + i) * 0.08, Math.max(0.04, cf.x[j + 1] + cf.v[j + 1] * t - 4.2 * t * t), cf.x[j + 2] + cf.v[j + 2] * t);
      lifeE.set(t * cf.spin[i], t * cf.spin[i] * 0.7, 0);
      lifeM.compose(lifeP, lifeQ.setFromEuler(lifeE), fxS.setScalar(Math.min(1, (cf.life[i] - t) * 2.5)));
    }
    cf.m.setMatrixAt(i, lifeM);
  }
  cf.m.instanceMatrix.needsUpdate = true;
}

function spot(id) {
  var s = shops[id];
  if (s) return { x: s.cx, y: s.cz };
  if (SH.spots[id]) return { x: SH.spots[id][0], y: SH.spots[id][1] };
  if (id === 'garden') return { x: (SH.garden.rect[0] + SH.garden.rect[1]) / 2, y: (SH.garden.rect[2] + SH.garden.rect[3]) / 2 };
  if (PLAN.wing[id]) return { x: (PLAN.wing[id].rect[0] + PLAN.wing[id].rect[1]) / 2, y: (PLAN.wing[id].rect[2] + PLAN.wing[id].rect[3]) / 2 };
  return { x: 0, y: 0.5 };
}

// the start view, at the phone's portrait width: each store type's plan says where it looks
function focusNow() {
  goal = null;
  focus.x = PLAN.home.x;
  focus.z = PLAN.home.z;
  focus.dist = homeDist = fit(PLAN.home.w || 19);
  focus.az = VIEW_AZ;
  clamp();
  place();
}

// the middle of a piece on the floor
function pieceAt(pc) {
  if (pc.helper) return [pc.helper.f.obj.position.x, pc.helper.f.obj.position.z];
  if (!pc.foot.length) return [pc.s.cx, pc.s.cz];
  var x0 = 1e9;
  var x1 = -1e9;
  var z0 = 1e9;
  var z1 = -1e9;
  pc.foot.forEach(function (o) {
    x0 = Math.min(x0, o.x - o.hw);
    x1 = Math.max(x1, o.x + o.hw);
    z0 = Math.min(z0, o.z - o.hd);
    z1 = Math.max(z1, o.z + o.hd);
  });
  return [(x0 + x1) / 2, (z0 + z1) / 2];
}

function onScreen(x, z) {
  toScreen(x, 0.6, z, sp);
  return sp.z < 1 && sp.x > 24 && sp.x < cw - 24 && sp.y > IT + 70 && sp.y < ch - IB - 24;
}

// the size of a piece as built, whatever the rise has done to it so far
function pieceSize(pc) {
  if (!pc.gb) return 1;
  var sy = pc.g.scale.y;
  pc.g.scale.y = 1;
  pc.g.updateMatrixWorld(true);
  var box = new THREE.Box3().setFromObject(pc.gb);
  pc.g.scale.y = sy;
  pc.g.updateMatrixWorld(true);
  var v = box.getSize(new THREE.Vector3());
  return box.isEmpty() ? 1 : Math.max(v.x, v.z, v.y * 0.7);
}

// the middle of the geometry of a piece, or of its footprint
function pieceMid(pc) {
  if (!pc.gb || pc.helper) return pieceAt(pc);
  var box = new THREE.Box3().setFromObject(pc.gb);
  if (box.isEmpty()) return pieceAt(pc);
  return [(box.min.x + box.max.x) / 2, (box.min.z + box.max.z) / 2];
}

// The open card's area: a pulsing outline on the floor, and the spot where the selected item's next piece will go
var GOLD = 0xffd34a;
var NAVY = 0x2f3446;
function glowMat(color, op, add) {
  return new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: op, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending });
}
var areaEdge = glowMat(GOLD, 1);
var areaDark = glowMat(NAVY, 0.55);
var areaFill = glowMat(GOLD, 0.1);
var markEdge = glowMat(GOLD, 1);
var markPad = glowMat(GOLD, 0.3);
var arrowMat = new THREE.MeshBasicMaterial({ color: 0xf2c230 });
var hullMat = new THREE.MeshBasicMaterial({ color: NAVY });
// a flat arrow pointing down, its middle on the origin; the marker turns it to face the camera
var arrowGeo = (function () {
  var a = new THREE.Shape();
  [[0, 0], [0.34, 0.38], [0.13, 0.38], [0.13, 0.85], [-0.13, 0.85], [-0.13, 0.38], [-0.34, 0.38]].forEach(function (p, i) {
    if (i) a.lineTo(p[0], p[1]);
    else a.moveTo(p[0], p[1]);
  });
  return new THREE.ExtrudeGeometry(a, { depth: 0.1, bevelEnabled: false }).translate(0, -0.425, -0.05);
})();
var sel = null;
var selId = null;
var mark = null;
var pboxes = {};
var flashes = [];
var flashN = 0;
var ringGeo = new THREE.RingGeometry(0.8, 1, 36).rotateX(-Math.PI / 2);
var diskGeo = new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2);

function rrPath(p, w, d, r) {
  var x = -w / 2;
  var y = -d / 2;
  r = Math.min(r, w / 2 - 0.01, d / 2 - 0.01);
  p.moveTo(x + r, y);
  p.lineTo(x + w - r, y);
  p.quadraticCurveTo(x + w, y, x + w, y + r);
  p.lineTo(x + w, y + d - r);
  p.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  p.lineTo(x + r, y + d);
  p.quadraticCurveTo(x, y + d, x, y + d - r);
  p.lineTo(x, y + r);
  p.quadraticCurveTo(x, y, x + r, y);
  return p;
}

// a rounded rectangle lying on the floor, or just its border when t is given
function rrGeo(w, d, r, t) {
  var s = rrPath(new THREE.Shape(), w, d, r);
  if (t) s.holes.push(rrPath(new THREE.Path(), w - 2 * t, d - 2 * t, Math.max(0.02, r - t)));
  return new THREE.ShapeGeometry(s, 4).rotateX(-Math.PI / 2);
}

function flatMesh(geo, mat, x, y, z, order) {
  var m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.renderOrder = order;
  return m;
}

function dropFlat(g) {
  root.remove(g);
  g.traverse(function (o) { if (o.geometry && o.geometry !== arrowGeo) o.geometry.dispose(); });
}

// an area's floor, as the box its tap target covers: [x0, x1, z0, z1]
function areaRect(id) {
  for (var i = 0; i < picks.length; i++) {
    var p = picks[i];
    if (p.userData.id !== id) continue;
    var g = p.geometry.parameters;
    return [p.position.x - g.width / 2, p.position.x + g.width / 2, p.position.z - g.depth / 2, p.position.z + g.depth / 2];
  }
  return null;
}

// how far back the camera sits to show a whole area in the part of the screen between the meters and the card
function frameDist(r) {
  var pad = PLAN.cardPad === undefined ? 1.6 : PLAN.cardPad;
  var w = r[1] - r[0] + pad;
  var d = r[3] - r[2] + (PLAN.cardPad === undefined ? 3 : pad * 1.9);
  return fit(Math.max(w, d * Math.sin(TILT) * cw / Math.max(80, ch - IT - IB)));
}

// a plan may name the floor a card shows where its tap target is wider or narrower than the pieces: PLAN.cards[id],
// as [x0, x1, z0, z1]
function frame(id) {
  var r = PLAN.cards && PLAN.cards[id] || areaRect(id);
  if (r) flyTo((r[0] + r[1]) / 2, (r[2] + r[3]) / 2, frameDist(r));
}

function select(id, go) {
  if (!sel || sel.id !== id) {
    if (sel) dropFlat(sel.g);
    sel = null;
    selId = id;
    var r = id && areaRect(id);
    if (r) {
      var w = r[1] - r[0] - 0.3;
      var d = r[3] - r[2] - 0.3;
      // the line stays about as wide on screen however far the camera sits
      var t = Math.max(0.18, frameDist(r) * 0.011);
      var g = new THREE.Group();
      g.position.set((r[0] + r[1]) / 2, 0.09, (r[2] + r[3]) / 2);
      g.add(flatMesh(rrGeo(w, d, 0.5), areaFill, 0, 0, 0, 3));
      g.add(flatMesh(rrGeo(w + t * 0.8, d + t * 0.8, 0.55, t * 1.45), areaDark, 0, -0.005, 0, 3));
      g.add(flatMesh(rrGeo(w, d, 0.5, t), areaEdge, 0, 0, 0, 4));
      root.add(g);
      sel = { id: id, g: g };
    }
  }
  if (!id) setMark(null);
  else if (go) frame(id);
}

// the extent of a piece on the floor and how high it stands: { x0, x1, z0, z1, top }
function pieceBox(id, k) {
  var key = (ctx ? ctx.key : '') + ':' + id + ':' + k;
  if (pboxes[key]) return pboxes[key];
  var s = shops[id];
  var pc = s ? pieceOf(s, k) : null;
  var box = new THREE.Box3();
  if (pc) {
    var g = pc.b.group();
    box = boxOf(g);
    g.traverse(function (o) { if (o.geometry) o.geometry.dispose(); });
  } else if (places[id] && places[id].items.some(function (it) { return it.lv === k + 1 && !it.only; })) {
    // a level that is still rising is squashed flat, so measure it at full height
    var its = places[id].items.filter(function (it) { return it.lv === k + 1 && !it.only; });
    var saved = its.map(function (it) { return it.g.scale.y; });
    box = new THREE.Box3();
    its.forEach(function (it) {
      it.g.scale.y = 1;
      box.union(boxOf(it.g));
    });
    its.forEach(function (it, j) {
      it.g.scale.y = saved[j];
      it.g.updateMatrixWorld(true);
    });
  }
  var out;
  if (!box.isEmpty() && box.getSize(new THREE.Vector3()).length() < 10) out = { x0: box.min.x, x1: box.max.x, z0: box.min.z, z1: box.max.z, top: box.max.y };
  else {
    // staff, a sign, floor lights and levels that spread over a whole site have no model of their own to measure
    var at;
    var top = 1;
    if (pc && pc.foot.length) {
      out = { x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9, top: 1 };
      pc.foot.forEach(function (o) {
        out.x0 = Math.min(out.x0, o.x - o.hw);
        out.x1 = Math.max(out.x1, o.x + o.hw);
        out.z0 = Math.min(out.z0, o.z - o.hd);
        out.z1 = Math.max(out.z1, o.z + o.hd);
      });
    } else {
      if (pc && pc.sign && s.a.sign) {
        at = [s.a.sign[0], s.a.sign[1]];
        top = s.a.sign[2];
      } else if (pc) at = pieceAt(pc);
      else {
        var sp0 = spot(id);
        at = [sp0.x, sp0.y];
      }
      out = { x0: at[0] - 0.5, x1: at[0] + 0.5, z0: at[1] - 0.5, z1: at[1] + 0.5, top: top };
    }
  }
  pboxes[key] = out;
  return out;
}

var lastMark = null;

function setMark(id, k) {
  if (mark) dropFlat(mark.g);
  mark = null;
  lastMark = id ? { id: id, k: k } : null;
  if (!id || k < 0 || (!shops[id] && !places[id])) return;
  var b = pieceBox(id, k);
  var w = Math.max(0.9, b.x1 - b.x0 + 0.3);
  var d = Math.max(0.9, b.z1 - b.z0 + 0.3);
  var g = new THREE.Group();
  g.position.set((b.x0 + b.x1) / 2, 0.1, (b.z0 + b.z1) / 2);
  g.add(flatMesh(rrGeo(w, d, 0.2), markPad, 0, 0, 0, 5));
  g.add(flatMesh(rrGeo(w, d, 0.2, 0.09), markEdge, 0, 0.002, 0, 6));
  var ar = new THREE.Mesh(arrowGeo, arrowMat);
  var hull = new THREE.Mesh(arrowGeo, hullMat);
  hull.scale.set(1.3, 1.22, 1);
  hull.position.z = -0.06;
  ar.add(hull);
  ar.rotation.order = 'YXZ';
  ar.scale.setScalar(0.8);
  ar.renderOrder = 7;
  g.add(ar);
  root.add(g);
  mark = { g: g, ar: ar, y: Math.min(b.top, 2.2) + 0.45 + 0.34 };
}

function selStep(now) {
  var u = calm() ? 1 : 0.5 + 0.5 * Math.sin(now / 320);
  if (sel) {
    areaEdge.opacity = 0.6 + 0.4 * u;
    areaFill.opacity = 0.05 + 0.09 * u;
  }
  if (mark) {
    // seen from far off the marker grows, so it stays a spot a thumb could cover
    mark.g.scale.setScalar(Math.max(1, Math.min(2, focus.dist / 28)));
    mark.ar.rotation.set(-TILT, focus.az, 0);
    markEdge.opacity = 0.7 + 0.3 * u;
    markPad.opacity = 0.2 + 0.25 * u;
    mark.ar.position.y = mark.y + (calm() ? 0 : Math.abs(Math.sin(now / 260)) * 0.3);
  }
}

// a bought piece flashes: a ring runs out over the floor from it and a glow blooms and fades
function flash(id, k, now) {
  if (!shops[id] && !places[id]) return;
  var b = pieceBox(id, k);
  if (!flashes.length) {
    for (var i = 0; i < 3; i++) {
      var f = { ring: flatMesh(ringGeo, glowMat(0xfff0a0, 1), 0, 0.12, 0, 8), glow: flatMesh(diskGeo, glowMat(0xffc830, 0.8, true), 0, 0.11, 0, 8), t0: -1e9, r: 1 };
      f.ring.visible = f.glow.visible = false;
      root.add(f.ring, f.glow);
      flashes.push(f);
    }
  }
  var fl = flashes[flashN++ % 3];
  fl.t0 = now;
  fl.r = Math.max(0.6, Math.max(b.x1 - b.x0, b.z1 - b.z0) / 2 + 0.2, focus.dist * 0.04);
  fl.ring.position.set((b.x0 + b.x1) / 2, 0.12, (b.z0 + b.z1) / 2);
  fl.glow.position.set((b.x0 + b.x1) / 2, 0.11, (b.z0 + b.z1) / 2);
  fl.ring.visible = fl.glow.visible = true;
}

function flashStep(now) {
  for (var i = 0; i < flashes.length; i++) {
    var f = flashes[i];
    if (!f.ring.visible) continue;
    var u = (now - f.t0) / 800;
    if (u >= 1) {
      f.ring.visible = f.glow.visible = false;
      continue;
    }
    var e = 1 - Math.pow(1 - u, 3);
    f.ring.scale.setScalar(f.r * (0.5 + 2.4 * e));
    f.ring.material.opacity = 1 - u;
    f.glow.scale.setScalar(f.r * (0.6 + 0.7 * e));
    f.glow.material.opacity = 0.85 * (1 - u) * (1 - u);
  }
}

// where a piece is on the screen once the camera has arrived, or null when that is outside the part the game uses
function pieceScreen(id, k) {
  if (!shops[id] && !places[id]) return null;
  var b = pieceBox(id, k);
  var was = null;
  if (goal) {
    was = { x: focus.x, z: focus.z, dist: focus.dist };
    focus.x = goal.x;
    focus.z = goal.z;
    focus.dist = goal.k;
    clamp();
    place();
  }
  toScreen((b.x0 + b.x1) / 2, Math.min(1.4, b.top * 0.6), (b.z0 + b.z1) / 2, sp);
  if (was) {
    focus.x = was.x;
    focus.z = was.z;
    focus.dist = was.dist;
    place();
  }
  var lo = IT + 90;
  var hi = ch - IB - 30;
  // a little outside the view is pulled in, so the popup still shows
  if (sp.z > 1 || sp.x < -20 || sp.x > cw + 20 || sp.y < lo - 80 || sp.y > hi + 80) return null;
  return { x: Math.max(40, Math.min(cw - 40, sp.x)), y: Math.max(lo, Math.min(hi, sp.y)) };
}

// each upgrade shows: its piece rises, its name pops over it, and the camera goes to it, closer for a small piece
function event(res, now) {
  var s = shops[res.id];
  if (s) bump[res.id] = now;
  sync(true, now);
  var grand = opened;
  opened = false;
  flash(res.id, res.piece, now);
  var out = 0.25;
  // with the area's card open the camera stays on the area
  var framed = !!sel && sel.id === res.id;
  if (s && res.to) {
    var pc = s.pcs[res.piece];
    var at = pc ? pieceMid(pc) : [s.cx, s.cz];
    if (pc) popName(at[0], at[1], pc.name, res.id);
    var size = pc ? pieceSize(pc) : 1;
    var close = fit(size < 0.6 ? 6 : size < 1.5 ? 8 : 11);
    if (!onScreen(at[0], at[1]) || !framed && (res.unlock || focus.dist > close * 1.2)) out = flyTo(at[0], at[1], Math.min(focus.dist, close)) + 0.1;
  } else if (res.place) {
    var pb = pieceBox(res.id, res.piece);
    if (!framed) {
      var p = spot(res.id);
      out = flyTo(p.x, p.y, Math.min(focus.dist, fit(PLAN.wing[res.id] ? 11 : SH.fit))) + 0.1;
    } else if (!onScreen((pb.x0 + pb.x1) / 2, (pb.z0 + pb.z1) / 2)) out = flyTo((pb.x0 + pb.x1) / 2, (pb.z0 + pb.z1) / 2, Math.min(focus.dist, fit(11))) + 0.1;
  }
  if (grand) out = Math.max(out, 1.3);
  return out;
}

function refresh() {
  rising.length = 0;
  helpersC = null;
  order.forEach(function (id) {
    var s = shops[id];
    s.pcs.forEach(function (pc) {
      if (!pc) return;
      pc.rising = false;
      pc.on = false;
      pc.x.visible = false;
      if (pc.g) {
        pc.g.remove(pc.x);
        s.group.remove(pc.g);
        pc.gb.traverse(function (o) { if (o.geometry) o.geometry.dispose(); });
        pc.g = null;
        pc.gb = null;
      }
    });
    s.shown = -1;
    s.key = null;
  });
  PLACES.forEach(function (p) { if (places[p.id]) places[p.id].shown = -1; });
  sync(false, 0);
  nav.dirty = true;
  openingsClear();
  resetCrowd();
  janitorReset();
  seed = 3;
  for (var i = 0; i < 3; i++) come('walk');
  seed = 0;
}

// a small picture of a group of objects, from a three quarter view framed to them, as a data url
var iconRT;
var icons = {};
var ICON = 192;
function boxOf(group) {
  var box = new THREE.Box3();
  var v = new THREE.Vector3();
  group.updateMatrixWorld(true);
  group.traverse(function (o) {
    if (!o.isMesh || (o.material && o.material.blending === THREE.AdditiveBlending)) return;
    if (o.isSkinnedMesh) {
      o.getWorldPosition(v);
      box.expandByPoint(new THREE.Vector3(v.x - 0.3, 0, v.z - 0.3)).expandByPoint(new THREE.Vector3(v.x + 0.3, 1.05, v.z + 0.3));
    } else box.union(new THREE.Box3().setFromObject(o));
  });
  return box;
}

function snap(group, box) {
  var given = !!box;
  if (!box) box = boxOf(group);
  if (box.isEmpty()) return null;
  if (!given && box.getSize(new THREE.Vector3()).length() > 20) {
    // a piece spread over the whole site: the first mesh and what stands round it
    var part = null;
    group.traverse(function (o) {
      if (part || !o.isMesh) return;
      var bb = new THREE.Box3().setFromObject(o);
      if (bb.getSize(new THREE.Vector3()).length() < 8) part = bb;
    });
    var c = part ? part.getCenter(new THREE.Vector3()) : new THREE.Vector3(box.min.x + 0.8, 0, (box.min.z + box.max.z) / 2);
    box = new THREE.Box3(new THREE.Vector3(c.x - 0.8, 0, c.z - 0.8), new THREE.Vector3(c.x + 0.8, Math.max(0.6, Math.min(box.max.y, 1.2)), c.z + 0.8));
  }
  var scn = new THREE.Scene();
  scn.add(new THREE.HemisphereLight(0xffffff, 0xb4bedc, 2.4));
  var sunl = new THREE.DirectionalLight(0xfff3dc, 2);
  sunl.position.set(-3, 6, 4);
  scn.add(sunl);
  scn.add(group);
  var mid = box.getCenter(new THREE.Vector3());
  var cm = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  var dir = new THREE.Vector3(0.55, 0.62, 0.85).normalize();
  cm.position.copy(mid).add(dir);
  cm.lookAt(mid);
  cm.updateMatrixWorld(true);
  // fit the box's corners to the view, not its bounding sphere, which leaves a long thin piece small
  var ax = new THREE.Matrix4().extractRotation(cm.matrixWorld);
  var right = new THREE.Vector3(1, 0, 0).applyMatrix4(ax);
  var upv = new THREE.Vector3(0, 1, 0).applyMatrix4(ax);
  var cs = [];
  for (var ci = 0; ci < 8; ci++) {
    var rel = new THREE.Vector3(ci & 1 ? box.max.x : box.min.x, ci & 2 ? box.max.y : box.min.y, ci & 4 ? box.max.z : box.min.z).sub(mid);
    cs.push([rel.dot(right), rel.dot(upv), rel.dot(dir)]);
  }
  var cx = (Math.min.apply(null, cs.map(function (q) { return q[0]; })) + Math.max.apply(null, cs.map(function (q) { return q[0]; }))) / 2;
  var cy = (Math.min.apply(null, cs.map(function (q) { return q[1]; })) + Math.max.apply(null, cs.map(function (q) { return q[1]; }))) / 2;
  var reach = Math.max.apply(null, cs.map(function (q) { return Math.max(Math.abs(q[0] - cx), Math.abs(q[1] - cy)) / Math.tan(cm.fov * Math.PI / 360) + q[2]; }));
  mid.addScaledVector(right, cx).addScaledVector(upv, cy);
  cm.position.copy(mid).addScaledVector(dir, reach * 1.1);
  cm.lookAt(mid);
  if (!iconRT) {
    iconRT = new THREE.WebGLRenderTarget(ICON, ICON, { samples: 4 });
    iconRT.texture.colorSpace = THREE.SRGBColorSpace;
  }
  var was = renderer.getRenderTarget();
  var col = new THREE.Color();
  renderer.getClearColor(col);
  var alpha = renderer.getClearAlpha();
  renderer.setRenderTarget(iconRT);
  renderer.setClearColor(0x000000, 0);
  renderer.clear();
  renderer.render(scn, cm);
  var px = new Uint8Array(ICON * ICON * 4);
  renderer.readRenderTargetPixels(iconRT, 0, 0, ICON, ICON, px);
  renderer.setRenderTarget(was);
  renderer.setClearColor(col, alpha);
  var c = document.createElement('canvas');
  c.width = c.height = ICON;
  var img = c.getContext('2d').createImageData(ICON, ICON);
  for (var y = 0; y < ICON; y++) img.data.set(px.subarray((ICON - 1 - y) * ICON * 4, (ICON - y) * ICON * 4), y * ICON * 4);
  c.getContext('2d').putImageData(img, 0, 0);
  return c.toDataURL('image/png');
}

// a regular's portrait, head and shoulders, drawn once from the same model and hat that walk the store
function regIcon(i) {
  var key = 'r' + i;
  if (icons[key] !== undefined) return icons[key];
  var r = REGS[i];
  var f = figure(r.ref, 'idle');
  var h = hatOf(r);
  if (h) f.obj.add(h);
  f.obj.rotation.y = 0.4;
  icons[key] = snap(f.obj, new THREE.Box3(new THREE.Vector3(-0.22, 0.32, -0.22), new THREE.Vector3(0.22, 0.84, 0.22)));
  f.obj.traverse(function (o) { if (o.geometry && o !== h) o.geometry.dispose(); });
  return icons[key];
}

// the way a piece's fixtures face on the floor, as the angle that turns them to +z, which the icon camera looks at;
// fixtures count more than loose models, and a piece that faces two ways at once is left as it is
function frontOf(list) {
  var sx = 0;
  var sz = 0;
  list.forEach(function (e) {
    var r = Array.isArray(e) ? faceRot(e[3]) : e.pw ? e.r || 0 : e.m && !e.flat ? (e.r || 0) : undefined;
    if (r === undefined) return;
    var w = e.m && !e.pw ? 0.4 : 1;
    sx += w * Math.sin(r);
    sz += w * Math.cos(r);
  });
  return Math.hypot(sx, sz) < 0.3 ? 0 : -Math.atan2(sx, sz);
}

// piece k of an area (its place in plan.js), rendered once from the real model with its goods. A skinned figure's bounds
// reach back to the origin, so boxOf frames a figure by where it stands, turned toward the icon camera
function upIcon(id, k) {
  var key = id + ':' + k;
  if (icons[key] !== undefined) return icons[key];
  var s = shops[id];
  if (!s || !s.a.ups[k]) return null;
  var seen = figs.length;
  var sm = s.signMat;
  noLow = true;
  var pc = makePiece(s, k);
  noLow = false;
  var made = s.signMat !== sm ? s.signMat : null;
  figs.length = seen;
  s.signMat = sm;
  var g = new THREE.Group();
  pc.x.visible = true;
  var bg = pc.b.group();
  g.add(bg, pc.x);
  bg.traverse(function (o) { if (o.userData.lod) o.visible = o.userData.lod === 'hi'; });
  pc.x.traverse(function (o) { if (o.material && o.material.blending === THREE.AdditiveBlending) o.visible = false; });
  var fig = pc.staff || pc.helper && pc.helper.f;
  var box = null;
  if (fig) {
    fig.obj.rotation.y = 0.57;
    var fp = fig.obj.position;
    box = new THREE.Box3(new THREE.Vector3(fp.x - 0.4, 0, fp.z - 0.4), new THREE.Vector3(fp.x + 0.4, 1.0, fp.z + 0.4));
  } else g.rotation.y = frontOf(s.a.ups[k].piece);
  var url = snap(g, box);
  g.traverse(function (o) { if (o.geometry) o.geometry.dispose(); });
  if (made) {
    made.map.dispose();
    made.dispose();
  }
  icons[key] = url;
  return url;
}

// the biggest cluster of models in a group of a place's pieces, which the icon is framed on, and the group turned so the
// cluster's front faces +z. Returns its box, or null when the group holds no models
function focusOf(g) {
  var pts = [];
  var v = new THREE.Vector3();
  g.traverse(function (o) {
    if (!o.userData.fp) return;
    o.userData.fp.forEach(function (e) {
      var d = new THREE.Vector3(e[5], 0, e[6]);
      var n = d.length();
      d.transformDirection(o.matrixWorld).multiplyScalar(n);
      var cn = e[7] && e[7].map(function (q) { var w = new THREE.Vector3(q[0], 0, q[1]).applyMatrix4(o.matrixWorld); return [w.x, w.z]; });
      v.set(e[0], 0, e[1]).applyMatrix4(o.matrixWorld);
      pts.push({ x: v.x, z: v.z, r: e[2], lo: e[3], hi: e[4], fx: d.x, fz: d.z, a: n, cn: cn });
    });
  });
  if (!pts.length) return null;
  var grp = pts.map(function (p, i) { return i; });
  function root(i) { return grp[i] === i ? i : (grp[i] = root(grp[i])); }
  pts.forEach(function (p, i) {
    for (var j = 0; j < i; j++) if (Math.hypot(p.x - pts[j].x, p.z - pts[j].z) < p.r + pts[j].r + 1) grp[root(i)] = root(j);
  });
  var size = {};
  pts.forEach(function (p, i) { size[root(i)] = (size[root(i)] || 0) + p.r * p.r; });
  var best = Object.keys(size).sort(function (a, b) { return size[b] - size[a]; })[0];
  var cl = pts.filter(function (p, i) { return root(i) === +best; });
  var sx = 0;
  var sz = 0;
  var sa = 0;
  cl.forEach(function (p) { sx += p.fx; sz += p.fz; sa += p.a; });
  var turn = Math.hypot(sx, sz) < 0.3 * sa ? 0 : -Math.atan2(sx, sz);
  g.rotation.y = turn;
  var box = new THREE.Box3();
  cl.forEach(function (p) {
    var q = rotY(p.x, p.z, turn);
    var top = Math.max(p.lo + 0.3, p.hi);
    if (!p.cn) {
      box.expandByPoint(new THREE.Vector3(q[0] - p.r, p.lo, q[1] - p.r)).expandByPoint(new THREE.Vector3(q[0] + p.r, top, q[1] + p.r));
      return;
    }
    p.cn.forEach(function (c) {
      var u = rotY(c[0], c[1], turn);
      box.expandByPoint(new THREE.Vector3(u[0], p.lo, u[1])).expandByPoint(new THREE.Vector3(u[0], top, u[1]));
    });
  });
  g.updateMatrixWorld(true);
  return box;
}

// what level k of a place adds, or null when it only changes the paint
function placeIcon(id, k) {
  var key = ctx.key + ':' + id + '#' + k;
  if (icons[key] !== undefined) return icons[key];
  var pl = places[id];
  var g = new THREE.Group();
  var people = false;
  if (pl) {
    // people stand apart from the piece, so a level with some without them is drawn without them
    var its = pl.items.filter(function (it) { return it.lv === k && k > 0; });
    var bare = its.filter(function (it) { var sk = false; it.g.traverse(function (o) { if (o.isSkinnedMesh) sk = true; }); return !sk; });
    people = bare.length > 0;
    its.forEach(function (it) { g.add(clone(it.g)); });
    // a level that spreads over the whole site is drawn by the first piece and what stands near it
    if (g.children.length > 1 && boxOf(g).getSize(new THREE.Vector3()).length() > 20) {
      var first = boxOf(g.children[0]).getCenter(new THREE.Vector3());
      g.children.slice(1).forEach(function (c) {
        if (boxOf(c).getCenter(new THREE.Vector3()).distanceTo(first) > 4) g.remove(c);
      });
    }
  }
  if (id === 'dock' && k > 0) {
    // a stocker arrives or the dollies carry more: the new stocker with his dolly
    var fig = figure(STAFF, 'idle');
    var dolly = PL.dock.of.charAt(k - 1) === '1';
    var dol = dollyGroup(2 + (dolly ? PL.dock.rk[k - 1] + 1 : 0));
    var at = g.children.length ? boxOf(g).getCenter(new THREE.Vector3()) : new THREE.Vector3();
    dol.position.set(at.x, 0, at.z + 0.6);
    fig.obj.position.set(at.x, 0, at.z + 0.18);
    if (!dolly) g.add(fig.obj);
    g.add(dol);
  }
  g.traverse(function (o) { o.visible = true; });
  g.traverse(function (o) { if (o.userData.lod) o.visible = o.userData.lod === 'hi'; });
  // a level with some pieces that stand alone is drawn without the people who go with the others
  g.traverse(function (o) { if (o.material && o.material.blending === THREE.AdditiveBlending) o.visible = false; });
  if (people && id !== 'dock') g.traverse(function (o) { if (o.isSkinnedMesh) o.visible = false; });
  g.updateMatrixWorld(true);
  // the lot's levels spread paving, bays and lamps over the whole front, so each is shown by the stretch of bays it opens
  var lx = (SH.lotX[0] + SH.lotX[1]) / 2;
  var lw = Math.min(k < 3 ? 6 : 9, (SH.lotX[1] - SH.lotX[0]) / 2);
  var lotBox = new THREE.Box3(new THREE.Vector3(lx - lw, 0, SH.lot[0]), new THREE.Vector3(lx + lw, 0.3, SH.lot[1]));
  icons[key] = snap(g, id === 'dock' ? null : id === 'lot' ? lotBox : focusOf(g));
  return icons[key];
}

var barsCv;
var barsX;
var wp = new THREE.Vector3();

// a trained cashier's uniform takes the colour of their level; the level shows as a star chip over them
var STAFF_TINT = [0xffffff, 0x9be28a, 0x6fd6d0, 0x7fb2ff, 0xffd23a];

function dress(f, n) {
  f.obj.traverse(function (o) {
    if (!o.isSkinnedMesh) return;
    if (!o.userData.mats) o.userData.mats = { 1: o.material };
    var m = o.userData.mats;
    if (!m[n]) m[n] = new THREE.MeshLambertMaterial({ map: m[1].map, color: STAFF_TINT[n - 1] });
    o.material = m[n];
  });
}

// progress bars over the characters' heads, all on one canvas: a cashier's scan, a shopper's trip, a stocker's trip
function bars() {
  var dpr = barsCv.width / cw;
  barsX.setTransform(dpr, 0, 0, dpr, 0, 0);
  barsX.clearRect(0, 0, cw, ch);
  // the uniforms follow the levels whatever the zoom
  places.hall.tills.forEach(function (t, i) {
    if (!t.cashier || !t.staff) return;
    var n = staffLv(i);
    if (t.lvl !== n) {
      t.lvl = n;
      dress(t.cashier, n);
    }
  });
  if (focus.dist >= 56) return;
  function draw(x, y, z, f, col) {
    toScreen(x, y, z, sp);
    if (sp.z > 1 || sp.x < 10 || sp.x > cw - 10 || sp.y < IT || sp.y > ch - IB) return;
    var w = 30;
    var bx = Math.round(sp.x - w / 2);
    var by = Math.round(sp.y - 11);
    barsX.fillStyle = '#14141c';
    barsX.fillRect(bx - 2, by - 2, w + 4, 9);
    barsX.fillStyle = '#4a4d5c';
    barsX.fillRect(bx, by, w, 5);
    barsX.fillStyle = col;
    barsX.fillRect(bx, by, Math.max(1, Math.round(w * Math.max(0, Math.min(1, f)))), 5);
  }
  people.forEach(function (p) {
    if (!p.f.obj.visible) return;
    var o = p.f.obj.position;
    var c = p.cust;
    if (p.lane || p.hold) {
      var t = c && c.at;
      if (t && c.here && t.q[0] === c) draw(o.x, 1.15, o.z, t.t / Math.max(0.01, svc(t.k, t.i)), '#f0c040');
    } else if (p.path && p.trip > 0 && c) {
      var a = p.path[p.i - 1];
      var b = p.path[p.i] || a;
      var seg = Math.hypot(b.x - a.x, b.z - a.z);
      var walked = seg - Math.hypot(b.x - o.x, b.z - o.z);
      if (o.z < SH.front) draw(o.x, 1.15, o.z, (p.cum[p.i - 1] + Math.max(0, walked) - p.in) / Math.max(0.01, p.trip - p.in), '#5fd35a');
    }
  });
  places.hall.tills.forEach(function (t, i) {
    var st = tills[i];
    if (!t.head || !st || !st.q.length || !st.q[0].here) return;
    draw(t.head[0], 1.15, t.head[1], st.t / Math.max(0.01, svc(st.k, st.i)), '#f0c040');
  });
  places.hall.tills.forEach(function (t, i) {
    if (!t.cashier || !t.staff) return;
    var n = staffLv(i);
    if (n < 2 || !t.cashier.obj.parent.visible || !t.cashier.obj.visible) return;
    t.cashier.obj.getWorldPosition(wp);
    toScreen(wp.x, 1.55, wp.z, sp);
    if (sp.z > 1 || sp.x < 14 || sp.x > cw - 14 || sp.y < IT || sp.y > ch - IB) return;
    barsX.fillStyle = '#14141c';
    barsX.fillRect(Math.round(sp.x - 13), Math.round(sp.y - 8), 26, 14);
    barsX.fillStyle = '#' + STAFF_TINT[n - 1].toString(16);
    barsX.font = 'bold 11px sans-serif';
    barsX.textAlign = 'center';
    barsX.textBaseline = 'middle';
    barsX.fillText('★' + n, Math.round(sp.x), Math.round(sp.y - 1));
  });
  var live = window.crew;
  stockers.forEach(function (k, i) {
    var w = live[i];
    if (!w || !w.id || !k.f.obj.visible) return;
    var o = k.f.obj.position;
    draw(o.x, 1.15, o.z, w.t / w.T, k.shelving ? '#4fc3f7' : '#ff9a3c');
  });
}

window.View = {
  init: init,
  draw: draw,
  inset: function (t, b) {
    IT = t;
    IB = b;
    if (cam) resize();
  },
  ready: function () { return ready; },
  pool: function (n) { pool = n; },
  event: event,
  refresh: refresh,
  look: applyLook,
  confetti: confetti,
  burst: burst,
  populate: function () { sync(true, performance.now()); },
  focusNow: focusNow,
  zoom: function () { return homeDist / focus.dist; },
  screenOf: function (id) {
    var a = anchorXY[id];
    return a ? { x: a.x, y: a.y } : null;
  },
  spot: spot,
  select: select,
  frame: frame,
  mark: setMark,
  pieceScreen: pieceScreen,
  setBest: function (id) { bestId = id; },
  staffUp: function (i) {
    var t = places.hall.tills[i];
    if (!t || !t.cashier) return;
    t.cashier.obj.getWorldPosition(wp);
    popName(wp.x, wp.z, tl('staff.lv', { n: staffLv(i) }));
    act(t.cashier, 'pick-up', 0.2);
  },
  shopper: shopperEvent,
  gift: giftStart,
  giftTaken: giftTaken,
  giftLeaves: giftLeaves,
  giftOff: giftHide,
  punch: function () { if (!calm()) punchAt = performance.now(); },
  rush: rushStart,
  rushEnd: rushEnd,
  tillScreen: tillScreen,
  upName: function (id, k) { var u = PLAN.areas[id] && PLAN.areas[id].ups[k]; return u ? u.name : ''; },
  upIcon: upIcon,
  regIcon: regIcon,
  placeIcon: placeIcon
};
