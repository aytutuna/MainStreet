var SND_KEY = 'mainstreet.snd';
var SND = {
  buy: ['triangle', 0.07, 0.16, [523, 784]],
  coin: ['square', 0.05, 0.1, [880, 1175]],
  till: ['sine', 0.05, 0.12, [1568, 2093]],
  done: ['triangle', 0.1, 0.25, [523, 659, 784, 1047]],
  mile: ['triangle', 0.08, 0.22, [523, 659, 784, 1047, 1319, 1568]],
  unlock: ['triangle', 0.09, 0.2, [392, 523, 659, 784]],
  tap: ['sine', 0.04, 0.05, [1000]],
  gift: ['triangle', 0.07, 0.2, [784, 988, 1175, 1568]],
  stock: ['sine', 0.06, 0.1, [196]]
};
var VOL = { till: 0.3, stock: 0.4, tap: 0.5, buy: 0.6, done: 0.6, unlock: 0.6, mile: 0.6, gift: 0.6, coins: 0.35, gems: 0.35,
  card: 0.4, close: 0.4, broke: 0.4, rush: 0.55, amb: 0.5 };
// sounds heard over and over get a slightly different pitch each time
var VARY = { till: 1, stock: 1, tap: 1, coins: 1, gems: 1 };
var hum = null;
var BUZZ_KEY = 'mainstreet.buzz';
var REMIND_KEY = 'mainstreet.remind';
var RATED_KEY = 'mainstreet.rated';
var buf = {};
var out = null;
var ac = null;
var snd = true;
var vib = true;
var remindOn = true;
var REMIND_DENIED_KEY = 'mainstreet.remind_denied';
var REMIND_ASKED_KEY = 'mainstreet.remind_asked';
var remindDenied = false;
var rateWant = false;
var cardId = null;
var cardRow = null;
var cardSel = -1;
var lastTick = 0;
var shown = {};
var insets = [0, 0];
var rows = {};
var bestOpt = null;
var gains = {};
var bestAt = 0;
var sheetOpen = false;
var bq = [];
var bqBusy = false;
var toastTimer = 0;
var testTaps = 0;
var FREE_KEY = 'mainstreet.free';
var free = false;
var chips = [];
var goalHold = -1;
var goalUntil = 0;
var HINT_KEY = 'mainstreet.hints';
var hinted = {};
var dailyAsked = -1;
var OLD_RADIO_KEY = 'mainstreet.radio';
var mus = null;
var cur = null;
var nxt = null;
var order = [];
var skips = 0;
var unsure = false;
var unsureT = 0;
var restT = 0;
var otherOn = false;
var adOpen = false;
var duck = 1;
var MIXER_KEY = 'mainstreet.mixer';
// the three levels as the mixer sliders hold them
var lvl = { mus: 0.5, amb: 1 / 3, fx: 0.8 };
var humG = null;
// the button that closes each panel a tap outside or a swipe can dismiss; the away box is left out since it pays out
var CLOSE = { remind: 'remind-x', intro: 'intro-x', pack: 'pack-x', shop: 'shop-x', daily: 'daily-x', sell: 'sell-x', regs: 'regs-x', boost: 'boost-x', langs: 'langs-x',
  sound: 'sound-x', erase: 'erase-x', stats: 'stats-x', menu: 'm-ok', ach: 'ach-x', look: 'look-x', notices: 'notices-x' };
var dragging = false;
var IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;

function $(id) {
  return document.getElementById(id);
}

var CENTS = null;

// cents show only under 10, cut down for what the player has and up for what a thing costs, so a balance never reads as a price it can't pay
function money(v, up) {
  var c = (up ? Math.ceil(v * 100 - 1e-6) / 100 : Math.floor(v * 100 + 1e-6) / 100) + 0;
  var n;
  if (c > 0 && c < 10 && c !== Math.floor(c)) {
    if (!CENTS) CENTS = new Intl.NumberFormat(I18N.locale + '-u-nu-latn', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    n = CENTS.format(c);
  } else {
    n = short(c < 1000 ? c : v, up ? 1 : -1);
  }
  var m = tl('num.money', { n: n });
  // the symbol stays on the side the language put it, whatever the line's direction is
  return I18N.rtl ? '⁦' + m + '⁩' : m;
}

function wake() {
  if (!snd) return;
  if (navigator.audioSession) navigator.audioSession.type = 'ambient';
  if (!ac && window.AudioContext) {
    ac = new AudioContext();
    out = ac.createGain();
    out.connect(ac.destination);
    mus = ac.createGain();
    mus.gain.value = lvl.mus * duck;
    mus.connect(ac.destination);
    Object.keys(VOL).forEach(loadSound);
  }
  if (ac && ac.state !== 'running' && !unsure) ac.resume();
  ambience();
  musicSync();
}

function loadSound(name) {
  var req = new XMLHttpRequest();
  req.open('GET', 'assets/sounds/' + name + '.wav');
  req.responseType = 'arraybuffer';
  req.onload = function () {
    if (req.status !== 200) return;
    ac.decodeAudioData(req.response, function (b) {
      buf[name] = b;
      if (name === 'amb') ambience();
    }, function () {});
  };
  req.send();
}

// rate shifts the pitch, vol scales the loudness
function sfx(name, rate, vol) {
  if (!ac || !snd || document.hidden) return;
  if (ac.state === 'suspended' && otherOn && !adOpen && !unsure) ac.resume();
  else if (ac.state !== 'running') return;
  rest();
  if (VARY[name]) rate = (rate || 1) * (0.95 + Math.random() * 0.1);
  if (buf[name]) {
    var s = ac.createBufferSource();
    var v = ac.createGain();
    v.gain.value = VOL[name] * (vol || 1) * lvl.fx * (name === 'till' || name === 'stock' ? near() : 1);
    s.playbackRate.value = rate || 1;
    s.buffer = buf[name];
    s.connect(v);
    v.connect(out);
    s.start();
    return;
  }
  var t = ac.currentTime;
  var c = SND[name];
  if (!c) return;
  c[3].forEach(function (f, i) {
    var at = t + i * c[1];
    var o = ac.createOscillator();
    var g = ac.createGain();
    o.type = c[0];
    o.frequency.value = f * (rate || 1);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(0.05 * (vol || 1) * lvl.fx, at + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, at + c[2]);
    o.connect(g);
    g.connect(ac.destination);
    o.start(at);
    o.stop(at + c[2] + 0.02);
  });
}

function tell(msg) {
  var h = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.notify;
  if (h) h.postMessage(msg);
}

// the system asks once, the first time the player has something to be told about, and only after a card says why
var askWant = false;

// per install, not in the save: 'card' once the explanation was shown, '1' once the system prompt was requested
function remindAsked() {
  try { return localStorage.getItem(REMIND_ASKED_KEY) || ''; } catch (e) { return ''; }
}

function askNotify() {
  if (!remindAsked() && remindOn) askWant = true;
}

function autoAsk() {
  if (!askWant || remindAsked() || !remindOn || !started() || veilUp() || cardId || sheetOpen) return;
  askWant = false;
  try { localStorage.setItem(REMIND_ASKED_KEY, 'card'); } catch (e) {}
  $('remind').hidden = false;
}

// the shopping mall murmur, looped under everything while sound is on and no other music plays
function ambience() {
  if (!ac || !buf.amb) return;
  if (!snd || otherOn) {
    if (hum) hum.stop();
    hum = null;
    return;
  }
  if (hum) return;
  hum = ac.createBufferSource();
  humG = ac.createGain();
  ambVol();
  hum.buffer = buf.amb;
  hum.loop = true;
  hum.connect(humG);
  humG.connect(out);
  hum.start();
}

function ambVol() {
  if (humG) humG.gain.setTargetAtTime(VOL.amb * lvl.amb * near(), ac.currentTime, 0.15);
}

// the store's own sounds get louder as the camera closes in and fade as it pulls back
function near() {
  return window.View ? Math.max(0.2, Math.min(1.8, Math.pow(View.zoom(), 0.9))) : 1;
}

function saveMixer() {
  try {
    localStorage.setItem(MIXER_KEY, JSON.stringify(lvl));
  } catch (e) {}
}

var SLIDERS = [
  ['sv-mus', function () { return lvl.mus; }, function (v) { lvl.mus = v; musicVol(); }],
  ['sv-amb', function () { return lvl.amb; }, function (v) { lvl.amb = v; ambVol(); }],
  ['sv-fx', function () { return lvl.fx; }, function (v) { lvl.fx = v; }]
];

function paintSound() {
  SLIDERS.forEach(function (s) {
    var v = Math.round(s[1]() * 100);
    $(s[0]).value = v;
    $(s[0] + '-n').textContent = v + '%';
  });
  $('sound-off').hidden = snd;
}

function openSound() {
  paintSound();
  $('sound').hidden = false;
  sfx('card');
}

function wireSound() {
  SLIDERS.forEach(function (s) {
    var el = $(s[0]);
    el.addEventListener('input', function () {
      s[2](this.value / 100);
      $(s[0] + '-n').textContent = this.value + '%';
    });
    el.addEventListener('change', function () {
      saveMixer();
      if (s[0] === 'sv-fx') sfx('buy');
    });
  });
  $('sound-x').addEventListener('click', function () { $('sound').hidden = true; });
  $('m-mix').addEventListener('click', function () {
    $('menu').hidden = true;
    openSound();
  });
}

function musicVol() {
  if (mus) mus.gain.setTargetAtTime(lvl.mus * duck, ac.currentTime, 0.2);
}

// a rush plays over the music a little quieter
function duckMusic() {
  var d = rush ? 0.6 : 1;
  if (d === duck) return;
  duck = d;
  musicVol();
}

function mixPick() {
  if (!order.length) {
    for (var i = 0; i < MIX.length; i++) order.push(i);
    for (i = order.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = order[i];
      order[i] = order[j];
      order[j] = t;
    }
  }
  return order.pop();
}

// a play() that a pause or a new source cuts short is not an error
function go(el, fail) {
  var p = el.play();
  if (p) p.catch(function (e) { if (fail && e.name === 'NotSupportedError') fail(); });
}

function mixEl() {
  var i = mixPick();
  var a = new Audio('assets/music/' + MIX[i].f + '.m4a');
  a.n = i;
  a.preload = 'auto';
  var src = ac.createMediaElementSource(a);
  src.connect(mus);
  a.addEventListener('playing', function () { skips = 0; });
  a.addEventListener('ended', function () {
    src.disconnect();
    mixNext();
  });
  a.addEventListener('error', function () {
    src.disconnect();
    a.bad = true;
    if (a === cur) mixSkip();
  });
  // the web view pauses its media when another app takes the audio focus
  a.addEventListener('pause', function () {
    if (!a.hold && !a.ended) askOther();
  });
  return a;
}

// the next song is already loading while one plays, so they follow each other without a gap
function mixSkip() {
  if (++skips < MIX.length) mixNext();
}

function mixNext() {
  var a = cur = nxt || mixEl();
  nxt = mixEl();
  if (a.bad) return mixSkip();
  go(a, function () { if (a === cur) mixSkip(); });
}

// the music only plays while the game is in front, sound is on, no ad is open and no other music is playing
function musicSync() {
  var on = snd && !document.hidden && !adOpen && !otherOn && !unsure;
  if (on && ac) {
    if (!cur) mixNext();
    else if (cur.paused) {
      cur.hold = false;
      go(cur);
    }
  } else if (cur && !cur.paused) {
    cur.hold = true;
    cur.pause();
  }
  ambience();
  if (otherOn) rest();
  else if (ac && ac.state === 'suspended' && snd && !unsure && !adOpen && !document.hidden) ac.resume();
}

// While another app plays, the audio context idles between effects so the app can tell that music from the game's own
function rest() {
  clearTimeout(restT);
  if (!otherOn || !native()) return;
  restT = setTimeout(function () {
    if (otherOn && ac && !adOpen && !document.hidden) ac.suspend();
  }, 2500);
}

// Whether another app plays is not known after coming to the front until the app answers, so the music waits for it.
// The web view's own output plays as media too, so the context is held while the app looks; the answer lets it go on
function askOther() {
  if (!native()) return;
  var held = ac && ac.state === 'running' ? ac.suspend() : Promise.resolve();
  unsure = true;
  clearTimeout(unsureT);
  unsureT = setTimeout(function () {
    unsure = false;
    musicSync();
  }, 2500);
  // the stream leaves the system's list a moment after the context has stopped (about 150 ms on the emulator)
  function ask() { setTimeout(function () { post({ cmd: 'music', check: true }); }, 400); }
  held.then(ask, ask);
}

function musicEvent(ev) {
  if (ev.recheck) {
    if (!unsure && !otherOn) askOther();
    return;
  }
  otherOn = !!ev.on;
  unsure = false;
  clearTimeout(unsureT);
  musicSync();
}

function openLangs() {
  var h = '';
  LANGS.forEach(function (l) {
    if (!ready(l[0])) return;
    h += '<button type="button" class="btn' + (l[0] === I18N.code ? '' : ' alt') + '" data-l="' + l[0] + '" lang="' + l[2] + '" dir="auto">' + l[1] + '</button>';
  });
  $('lang-list').innerHTML = h;
  $('menu').hidden = true;
  $('langs').hidden = false;
  sfx('card');
}

function wireLangs() {
  // one language is no choice
  $('m-lang').hidden = LANG_READY.length < 2;
  $('m-lang').textContent = tl('menu.language', { name: langEntry(I18N.code)[1] });
  $('m-lang').addEventListener('click', openLangs);
  $('langs-x').addEventListener('click', function () { $('langs').hidden = true; });
  $('lang-list').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (b) setLang(b.dataset.l);
  });
}

function buzz(kind) {
  if (!vib) return;
  kind = kind || 'light';
  if (navigator.vibrate) navigator.vibrate(kind === 'success' ? [12, 40, 12] : kind === 'medium' ? 20 : 10);
  else if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.buzz) {
    window.webkit.messageHandlers.buzz.postMessage(kind);
  }
}

function clock2(v) {
  if (v >= 3600) return hms(v);
  var m = Math.floor(v / 60);
  var s = Math.floor(v % 60);
  return m + ':' + (s < 10 ? '0' : '') + s;
}

function fitInsets() {
  if (dragging) return;
  var top = $('top').getBoundingClientRect().bottom + 6;
  var bot = innerHeight - (sheetOpen ? $('sheet').getBoundingClientRect().top : $('bottom').getBoundingClientRect().top) + 6;
  if (cardId && !sheetOpen) bot += 25;
  if (top !== insets[0] || bot !== insets[1]) {
    insets = [top, bot];
    View.inset(top, bot);
  }
}

// writes to the page only when a value changed; c is the cache of one element or one group
function set(c, key, el, prop, value) {
  if (c[key] === value) return false;
  c[key] = value;
  el[prop] = value;
  return true;
}

function flag(c, key, el, name, on) {
  on = !!on;
  if (c[key] === on) return;
  c[key] = on;
  el.classList.toggle(name, on);
}

// labels that must stay on one line shrink until they fit, so a long translation loses size instead of letters
var FIT = '#cash b, #rate, .chip span, #tabs button span, #st-grid b, .l1 b, .pr em, .btn, .offer b';
var fitEpoch = 0;
var fitSteps = [1, 0.92, 0.84, 0.76, 0.7, 0.65];
var fitQueue = [];

// one measure, one write: the size is worked out from how far the text overflows and snapped to a few steps, so digits
// changing in a pill do not make it jitter. Once shrunk a label only shrinks more until its box or the language changes.
function fitOne(el) {
  if (!el.offsetParent) return;
  var cs = getComputedStyle(el);
  // layout widths are fractional; clientWidth and scrollWidth round, which left a label up to half a pixel too wide
  var cw = parseFloat(cs.width) - parseFloat(cs.borderLeftWidth) - parseFloat(cs.borderRightWidth);
  if (isNaN(cw)) cw = el.clientWidth;
  var key = fitEpoch + '|' + cw + '|' + el.textContent;
  if (el.fit === key) return;
  var layout = fitEpoch + '|' + cw;
  if (el.fitLayout !== layout) {
    el.fitLayout = layout;
    el.fitBase = 0;
    el.style.fontSize = '';
  }
  el.fit = key;
  var sw = fitNeed(el, cs);
  if (sw <= cw + 0.01) return;
  var cur = parseFloat(cs.fontSize);
  if (!el.fitBase) el.fitBase = cur;
  var base = el.fitBase;
  // a pixel short of the box, since letter spacing does not shrink with the font
  var want = cur * (cw - 1) / sw;
  // the largest step that still fits, the smallest when none does
  var i = 0;
  while (i < fitSteps.length - 1 && base * fitSteps[i] > want) i++;
  var px = base * fitSteps[i];
  if (px < cur - 0.01) el.style.fontSize = px + 'px';
}

// the width the content wants, padding included, undone for a bump animation's scale
function fitNeed(el, cs) {
  var r = document.createRange();
  r.selectNodeContents(el);
  var w = r.getBoundingClientRect().width;
  var outer = el.getBoundingClientRect().width;
  var own = parseFloat(cs.width);
  if (outer && own) w *= own / outer;
  var pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
  return Math.max(w + pad, el.scrollWidth - 0.5);
}

function fitAll(root) {
  var all = root.querySelectorAll(FIT);
  for (var i = 0; i < all.length; i++) fitOne(all[i]);
}

function fitFlush() {
  var q = fitQueue;
  fitQueue = [];
  for (var i = 0; i < q.length; i++) {
    var t = q[i];
    if (q.indexOf(t) !== i || !t.isConnected) continue;
    if (t === document) fitAll(document);
    else {
      var up = t.closest(FIT);
      if (up) fitOne(up);
      fitAll(t);
    }
  }
  overAll();
}

function fitWire() {
  var queued = false;
  function ask(node) {
    fitQueue.push(node);
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () {
      queued = false;
      fitFlush();
    });
  }
  new MutationObserver(function (recs) {
    for (var i = 0; i < recs.length; i++) {
      var t = recs[i].target;
      if (t.nodeType === 3) t = t.parentNode;
      if (t && t.closest && !t.closest('#fly, .pop')) ask(t);
    }
  }).observe($('app'), { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  function all() {
    fitEpoch++;
    ask(document);
  }
  window.addEventListener('resize', all);
  if (document.fonts) {
    document.fonts.ready.then(all);
    // a face that arrives late (a system fallback) changes every width again
    document.fonts.addEventListener('loadingdone', all);
  }
  ask(document);
}

// writes only when the value changed, for texts repainted every frame
function put(el, prop, v) {
  var k = '_' + prop;
  if (el[k] === v) return;
  el[k] = v;
  el[prop] = v;
}

function popAt(text, x, y, cls) {
  var d = document.createElement('div');
  d.className = 'pop ' + (cls || '');
  d.textContent = text;
  $('fly').appendChild(d);
  // the text grows by about 15% while it pops
  var half = d.offsetWidth * 0.58 + 4;
  d.style.left = Math.max(half, Math.min($('fly').clientWidth - half, x)) + 'px';
  d.style.top = Math.max(70, y) + 'px';
  if (calm()) {
    d.style.transform = 'translate(-50%, -20px)';
    setTimeout(function () { d.remove(); }, cls === 'item' ? 1800 : 1100);
    return;
  }
  var keys = [{ transform: 'translate(-50%, 0) scale(0.6)', opacity: 0 }, { transform: 'translate(-50%, -14px) scale(1.15)', opacity: 1, offset: 0.2 },
    { transform: 'translate(-50%, -52px) scale(1)', opacity: 0 }];
  // a buy's pill stays readable longer and rises less
  if (cls === 'item') keys = [{ transform: 'translate(-50%, 0) scale(0.7)', opacity: 0 }, { transform: 'translate(-50%, -8px) scale(1.08)', opacity: 1, offset: 0.15 },
    { transform: 'translate(-50%, -20px) scale(1)', opacity: 1, offset: 0.75 }, { transform: 'translate(-50%, -30px) scale(1)', opacity: 0 }];
  var a = d.animate(keys, { duration: cls === 'item' ? 1800 : 1100, easing: 'ease-out' });
  a.onfinish = function () { d.remove(); };
}

function flyIcons(src, x, y, n, targetId) {
  if (calm()) {
    land(targetId === 'gems' ? 'gems' : 'coins', 0);
    bumpEl(targetId === 'gems' ? 'gem-n' : 'cash-n');
    return;
  }
  var ar = $('app').getBoundingClientRect();
  var to = $(targetId).getBoundingClientRect();
  var tx = to.left - ar.left + 26;
  var ty = to.top - ar.top + to.height / 2;
  for (var i = 0; i < n; i++) {
    var d = document.createElement('img');
    d.src = src;
    d.alt = '';
    d.className = 'fc';
    d.style.left = x - 10 + 'px';
    d.style.top = y - 10 + 'px';
    $('fly').appendChild(d);
    var sx = (Math.random() - 0.5) * 50;
    var a = d.animate([{ transform: 'translate(0, 0) scale(1)', opacity: 1 }, { transform: 'translate(' + sx + 'px, -24px) scale(1.2)', opacity: 1, offset: 0.25 },
      { transform: 'translate(' + (tx - x + 10) + 'px, ' + (ty - y + 10) + 'px) scale(0.6)', opacity: 0.4 }],
    { duration: 650 + i * 40, delay: i * 45, easing: 'cubic-bezier(.4,0,.7,.7)', fill: 'backwards' });
    a.onfinish = function (e) { e.target.effect.target.remove(); };
    land(targetId === 'gems' ? 'gems' : 'coins', i);
  }
  setTimeout(function () { bumpEl(targetId === 'gems' ? 'gem-n' : 'cash-n'); }, 560);
}

// a ring that swells and fades where something was tapped
function ring(x, y) {
  if (calm()) return;
  var d = document.createElement('i');
  d.className = 'ring';
  d.style.left = x + 'px';
  d.style.top = y + 'px';
  $('fly').appendChild(d);
  var a = d.animate([{ transform: 'translate(-50%, -50%) scale(0.2)', opacity: 0.9 }, { transform: 'translate(-50%, -50%) scale(2.6)', opacity: 0 }],
    { duration: 520, easing: 'ease-out' });
  a.onfinish = function () { d.remove(); };
}

// each flying icon ticks as it reaches the counter, a little higher each time
function land(name, i) {
  setTimeout(function () { sfx(name, 1 + i * 0.04); }, 650 + i * 85);
}

function flyCoins(x, y, n) {
  flyIcons('assets/coin.png', x, y, n, 'cash');
}

function flyGems(x, y, n) {
  flyIcons('assets/ui_gem.png', x, y, n, 'gems');
}

function bumpEl(id) {
  var e = $(id);
  e.classList.remove('bump');
  void e.offsetWidth;
  e.classList.add('bump');
}

function centerOf(el) {
  var r = el.getBoundingClientRect();
  var a = $('app').getBoundingClientRect();
  return { x: r.left - a.left + r.width / 2, y: r.top - a.top + r.height / 2 };
}

// milestone and unlock banners wait for each other and for the camera
// the polite live region: cleared first so the same words twice are still read
var sayTimer = 0;
function say(text) {
  clearTimeout(sayTimer);
  $('live').textContent = '';
  sayTimer = setTimeout(function () { $('live').textContent = text; }, 80);
}

function words(el) {
  return [].map.call(el.children, function (c) { return c.textContent; }).join('. ') || el.textContent;
}

// now is for the answer to a tap inside an open box, which shows at once; every other banner waits until nothing is open
// extra may hold fx, run when the banner shows (the flight that belongs to it), and live, which says whether it is still
// worth showing by then
function banner(html, delay, big, now, extra) {
  // what waits behind an open card is kept, up to a point; the cap is for a stream that can show at once
  // (held ones keep the larger cap while any is left, and go last)
  var held = covered() || bq.some(function (q) { return q.held; });
  if (bq.length > (held ? 8 : 2)) {
    var j = 0;
    while (j < bq.length && (bq[j].now || bq[j].held)) j++;
    if (j === bq.length) {
      j = 0;
      while (j < bq.length && bq[j].now) j++;
    }
    bq.splice(j < bq.length ? j : 0, 1);
  }
  bq.push({ h: html, d: delay || 0, big: big, now: now, held: covered(), fx: extra && extra.fx, live: extra && extra.live });
  if (!bqBusy) nextBanner();
}

function nextBanner() {
  if (!bq.length) {
    bqBusy = false;
    return;
  }
  bqBusy = true;
  var i = 0;
  while (i < bq.length && !bq[i].now && covered()) i++;
  if (i === bq.length) {
    setTimeout(nextBanner, 250);
    return;
  }
  var q = bq.splice(i, 1)[0];
  if (q.live && !q.live()) {
    nextBanner();
    return;
  }
  setTimeout(function () {
    var b = $('banner');
    hideToast();
    b.innerHTML = q.h;
    if (q.fx) q.fx();
    b.hidden = false;
    say(words(b));
    b.style.animation = 'none';
    void b.offsetWidth;
    b.style.animation = '';
    if (q.big) View.confetti();
    setTimeout(function () {
      b.hidden = true;
      nextBanner();
    }, 2000);
  }, q.d * 1000);
}

// a piece's name and picture, k being its place in plan.js; the view draws them from the store's own pieces
function upName(id, k) {
  return View.upName(id, k);
}

function upIcon(id, k) {
  return View.upIcon(id, k) || 'assets/' + BZ[id].ic + '.png';
}

function placeIcon(id, k) {
  return View.placeIcon(id, k) || 'assets/' + PL[id].ic + '.png';
}

// a rate a second as a number a minute, with a decimal under 10 so a small one never reads 0
function perMin(v) {
  v *= 60;
  if (v >= 1000) return short(v);
  if (v >= 10) return fmtn(Math.round(v));
  var r = Math.round(v * 10) / 10;
  return r ? fmtn(r) : v > 0 ? '<' + fmtn(0.1) : '0';
}

// how many of the store's departments are open, which is also the one that opens next
function nextDept() {
  var t = kind().depts;
  for (var i = 0; i < t.length; i++) if (!has(t[i])) return i;
  return t.length;
}

// a department two or more places past the next one to open keeps its price to itself
function far(id) {
  return kind().di[id] - nextDept() >= 2;
}

// a button's price, or why it cannot be bought: locked, or too dear for now
function buyBtn(k, b, label, c, locked) {
  var poor = !locked && S.cash < c;
  set(k, 'up', b, 'innerHTML', locked ? tl('common.locked') : label + '<small>' + money(c, true) + '</small>');
  // too dear stays tappable, so the tap can say there is not enough cash yet
  set(k, 'upd', b, 'disabled', locked);
  flag(k, 'lk', b, 'lk', locked);
  flag(k, 'poor', b, 'poor', poor);
}

// a button that shows only a price is read with the name of what it buys
var nameN = 0;
function named(nm, btn) {
  nameN++;
  nm.id = 'nm' + nameN;
  btn.id = 'bt' + nameN;
  btn.setAttribute('aria-labelledby', nm.id + ' ' + btn.id);
}

function makeRow(id) {
  var b = BZ[id] || PL[id];
  var el = document.createElement('div');
  el.className = 'biz';
  el.innerHTML = '<img class="ic" src="assets/' + b.ic + '.png" alt="">' +
    '<div class="mid"><div class="l1"><b></b><span></span></div><div class="pr"><i></i><em></em></div><div class="l3"><img alt=""><span></span></div></div>' +
    '<div class="btns"><button type="button" class="up"></button></div>';
  var r = { id: id, el: el, k: {}, nm: el.querySelector('b'), lv: el.querySelector('.l1 span'), bar: el.querySelector('.pr'),
    fill: el.querySelector('.pr i'), bt: el.querySelector('.pr em'), ms: el.querySelector('.l3 span'), nx: el.querySelector('.l3 img'),
    up: el.querySelector('.up') };
  r.nm.textContent = b.name;
  named(r.nm, r.up);
  el.querySelector('.ic').addEventListener('click', function () { focusBiz(id); });
  r.up.addEventListener('click', function () {
    if (room(id)) openPlace(id);
    else upgrade(id);
  });
  return r;
}

function starRow(n) {
  var out = '';
  for (var i = 0; i < STAR_AT.length; i++) out += i < n ? '<i class="on">\u2605</i>' : '<i>\u2606</i>';
  return out;
}

// a place is a room once it stands: Checkouts and the Stockroom from the start, the rest when built
function room(id) {
  return BZ[id] ? has(id) : !!PL[id].open || S.pl[id] > 0;
}

// what the pieces of a place with an effect table (data.js FX) do. A piece's share of a channel is its weight over all the
// weights, and a total that is a time left, as for the lanes, spreads as a power of it
var FXTEXT = { s: 'fx.sales_pct', d: 'fx.shoppers_pct', tl: 'fx.lane_pct', ts: 'fx.self_pct', p: 'fx.lounge', k: 'fx.stock_loads' };
var FXTIME = { tl: 1, ts: 1, p: 1 };

// a percent to read: one decimal under 10 when it needs one
function pct(v) {
  v *= 100;
  var r = Math.round(v * 10) / 10;
  return r >= 10 || r === Math.round(r) ? Math.round(r) : r;
}

// the effect of pieces ks of place id as text: each channel they move, once
function fxPieces(id, ks) {
  var f = fxTab(id);
  if (!f) return '';
  var out = [];
  ['s', 'd', 'tl', 'ts', 'p', 'h', 'k'].forEach(function (ch) {
    if (f.tot[ch] === undefined) return;
    var v = FXTIME[ch] ? 1 : 0;
    ks.forEach(function (k) {
      var w = f.at[k] && f.at[k][ch];
      if (!w) return;
      if (FXTIME[ch]) v *= Math.pow(f.tot[ch], w / f.sum[ch]);
      else v += f.tot[ch] * w / f.sum[ch];
    });
    var hr = 0;
    if (ch === 'h') ks.forEach(function (k) { hr += f.tot.hr * (f.at[k] && f.at[k].hr || 0) / f.sum.hr; });
    if (FXTIME[ch] ? v >= 1 : !(v > 0) && !hr) return;
    if (ch === 'h') out.push(tl('fx.head', { n: pct(v), h: numFmt(1).format(hr) }));
    else out.push(tl(tk(id === 'rest' && ch === 'd' ? 'fx.pros_pct' : FXTEXT[ch]), { n: FXTIME[ch] ? pct(1 - v) : ch === 'k' ? Math.round(v) : pct(v) }));
  });
  return out.join(tl('common.list_sep'));
}

// everything the pieces a place has do, and what its next piece in item j does
function placeFx(id) {
  var ks = [];
  PL[id].next.forEach(function (n, k) { if (placeHas(id, k)) ks.push(k); });
  return fxPieces(id, ks);
}

// the effect of a place's next piece on the stockroom and the dock: the dolly boxes and the stockers, doors and room
function dockFx(j) {
  var out = [];
  var up = Math.round(STOCK.hands * 100);
  out.push(tl('fx.stock_loads', { n: STOCK.per }));
  if (j === 0) out.push(tl('fx.unload_pct', { n: up }));
  else out.push(tl('fx.truck_loads', { n: Math.round(STOCK.truck * STOCK.boxes) }));
  if ((S.pl.dock + 1) % 3 === 0) out.push(tl('fx.dock_door'));
  return out.join(tl('common.list_sep'));
}

// what one more level of an item does, as the one thing it changes
function effect(id, x, j) {
  if (BZ[id]) return stat(id, x);
  var k = placePiece(id, j);
  var was = [inRate(), capacity(), stockCap()];
  S.pi[id][j]++;
  S.pl[id]++;
  var now = [inRate(), capacity(), stockCap()];
  S.pi[id][j]--;
  S.pl[id]--;
  // past the shoppers who come there is nothing more for tills or stockers to do
  var want = id === 'hall' ? inRate() : served();
  var up = Math.min(want, id === 'hall' ? now[1] : now[2]) - Math.min(want, id === 'hall' ? was[1] : was[2]);
  if (FX[id] && k >= 0) {
    // a new till takes shoppers too
    var fxt = fxPieces(id, [k]);
    return id === 'hall' && up > 0 ? tl(tk('fx.shoppers_min'), { v: perMin(up) }) + (fxt ? tl('common.list_sep') + fxt : '') : fxt;
  }
  if (id === 'dock') {
    var more = up > 0 ? up : now[2] > was[2] ? now[2] - was[2] : 0;
    return (more > 0 ? tl('fx.restocked_min', { v: perMin(more) }) + tl('common.list_sep') : '') + dockFx(j);
  }
  if (now[0] > was[0]) return tl(tk('fx.shoppers_min'), { v: perMin(now[0] - was[0]) });
  var g = gains[id + ':' + j];
  if (g > 0.005) return tl('fx.money_s', { v: money(g) });
  return '';
}

// the seats the next piece of a Dining Room item adds
function seatsMore(id, x) {
  var j = BZ[id].items.indexOf(x);
  var e = S.b[id];
  var was = seats();
  e.it[j]++;
  var now = seats();
  e.it[j]--;
  return Math.max(0, now - was);
}

// what a department item's level changes for each shopper or stocker
function stat(id, x) {
  if (x.stat === 'sell') return tl(tk('fx.per_shopper'), { v: money(perSell(id) * bmul()) });
  if (x.stat === 'seat') return tl('fx.seats', { n: seatsMore(id, x) });
  if (x.stat === 'draw') {
    var n = DRAW * 60 * (1 + fxAdd('serv', 'd') + fxAdd('rest', 'd'));
    return tl(tk('fx.shoppers_min'), { v: numFmt(n < 1 ? 2 : 1).format(n) });
  }
  return tl('fx.stocking', { n: Math.round((1 - STAFF) * 100) });
}

// an open room's card: a department's stars or a place's load, and a row for each of its items
function makeRoom(id) {
  var b = BZ[id] || PL[id];
  var el = document.createElement('div');
  el.className = 'dept';
  el.innerHTML = '<div class="biz dh"><img class="ic" src="assets/' + b.ic + '.png" alt="">' +
    '<div class="mid"><div class="l1"><b></b><span></span></div><div class="pr"><i></i><em></em></div><div class="l3 hint" hidden></div></div></div><div class="its"></div>';
  var r = { id: id, kind: 'room', el: el, k: {}, nm: el.querySelector('b'), lv: el.querySelector('.l1 span'), bar: el.querySelector('.pr'),
    fill: el.querySelector('.pr i'), bt: el.querySelector('.pr em'), hint: el.querySelector('.hint'), its: [] };
  r.nm.textContent = b.name;
  el.querySelector('.ic').addEventListener('click', function () { focusBiz(id); });
  b.items.forEach(function (x, j) {
    var row = document.createElement('div');
    row.className = 'biz it';
    row.innerHTML = '<div class="pic"><img class="ic" alt=""></div><div class="l1"><b></b></div><div class="segs"></div>' +
      '<div class="l3 fx"><span></span></div><div class="btns"><button type="button" class="up"></button></div>';
    var q = { el: row, k: {}, pic: row.querySelector('.ic'), nm: row.querySelector('b'), n: row.querySelector('.segs'), fx: row.querySelector('.fx span'),
      up: row.querySelector('.up') };
    named(q.nm, q.up);
    for (var s = 0; s < (x.got || 0) + x.at.length; s++) q.n.appendChild(document.createElement('i'));
    q.up.addEventListener('click', function () {
      cardSel = j;
      upgrade(id, j);
    });
    row.addEventListener('click', function () {
      cardSel = j;
      upRoom(r);
    });
    r.its.push(q);
    el.querySelector('.its').appendChild(row);
  });
  if (id === 'hall') makeStaff(r);
  return r;
}

// The Checkouts card also trains the staff: a tile for each staffed till that is hired, with the cashier's level, what
// the next one saves and the price. The first piece of a staffed till hires the cashier, the tile trains them
function makeStaff(r) {
  var sh = document.createElement('div');
  sh.className = 'sh';
  var box = document.createElement('div');
  box.className = 'its staff';
  r.el.appendChild(sh);
  r.el.appendChild(box);
  r.staff = { head: sh, box: box, tiles: [] };
  TILLS.forEach(function (t, i) {
    // a lane has a cashier, and the first of a pair of self checkouts or stools may have a server of its own
    if (t.k !== 'lane' && !(t.k === 'self' && !(i > 0 && TILLS[i - 1].k === 'self' && TILLS[i - 1].lv === t.lv))) return;
    var row = document.createElement('div');
    row.className = 'biz it';
    row.hidden = true;
    row.innerHTML = '<div class="pic"><b class="lvb"></b></div><div class="l1"><b></b></div><div class="segs"></div>' +
      '<div class="l3 fx"><span></span></div><div class="btns"><button type="button" class="up"></button></div>';
    var q = { i: i, el: row, k: {}, lvb: row.querySelector('.lvb'), nm: row.querySelector('.l1 b'), n: row.querySelector('.segs'), fx: row.querySelector('.fx span'), up: row.querySelector('.up') };
    named(q.nm, q.up);
    for (var s = 0; s < TRAIN.max; s++) q.n.appendChild(document.createElement('i'));
    q.up.addEventListener('click', function () { train(i); });
    r.staff.tiles.push(q);
    box.appendChild(row);
  });
}

// the staff tiles of the Checkouts card, in the words of the store's type
function upStaff(r) {
  var role = kind().staff || 'cashier';
  var st = r.staff;
  var any = false;
  st.tiles.forEach(function (q) {
    var i = q.i;
    var open = placeHas('hall', TILLS[i].lv - 1) && staffOf(i) === i;
    var qk = q.k;
    set(qk, 'hid', q.el, 'hidden', !open);
    if (!open) return;
    any = true;
    var n = staffLv(i);
    var c = trainCost(i);
    set(qk, 'nm', q.nm, 'textContent', (TILLS[i].k === 'lane' ? tl('staff.' + role + '.name', { n: TILLS.slice(0, i + 1).filter(function (x, j) { return x.k === 'lane'; }).length }) : tl('staff.server.name', { n: TILLS.slice(0, i + 1).filter(function (x, j) { return staffOf(j) === j && x.k !== 'lane'; }).length })));
    set(qk, 'lv', q.lvb, 'textContent', tl('staff.lv', { n: n }));
    if (set(qk, 'n', q.n, 'title', n + '/' + TRAIN.max)) {
      for (var s = 0; s < q.n.children.length; s++) q.n.children[s].className = s < n ? 'on' : '';
    }
    var sec = svc(TILLS[i].k, i) / pace();
    var next = sec * TRAIN.cut;
    set(qk, 'fx', q.fx, 'textContent', c ? tl('staff.fx', { a: numFmt(1).format(sec), b: numFmt(1).format(next) }) : tl('staff.max'));
    flag(qk, 'done', q.el, 'done', !c);
    var hl = !!c && !!bestOpt && bestOpt.k === 'train' && bestOpt.slot === i;
    flag(qk, 'best', q.el, 'best', hl);
    if (!c) {
      set(qk, 'up', q.up, 'innerHTML', '✓');
      set(qk, 'upd', q.up, 'disabled', true);
      flag(qk, 'lk', q.up, 'lk', false);
      flag(qk, 'poor', q.up, 'poor', false);
    } else buyBtn(qk, q.up, tl('staff.train'), c, false);
  });
  set(st.k || (st.k = {}), 'sh', st.head, 'hidden', !any);
  set(st.k, 'sht', st.head, 'textContent', tl('staff.head.' + role));
  set(st.k, 'bx', st.box, 'hidden', !any);
}

function train(i) {
  wake();
  var res = buyTrain(i);
  if (!res) {
    sfx('broke');
    say(tl('buy.broke'));
    bumpEl('cash-n');
    buzz('light');
    return;
  }
  sfx('mile', 1 + 0.06 * res.level);
  pulse(0.5);
  buzz('medium');
  say(tl('staff.trained', { n: res.level }));
  View.staffUp(i);
  nudge();
}

// what n stars multiply in a department: its sales, or the seats of the Dining Room, which sells nothing itself
function starMul(id, n) {
  return Math.pow(BZ[id].sn ? STAR_MUL : SEAT_STAR, n);
}

// the text of a star for the department id: the seats' own where it has no sales
function starKey(key, id) {
  return BZ[id].sn ? key : key + '.seats';
}

// the header of a department's card: its level and stars, and the way to the next star
function deptHead(r) {
  var id = r.id;
  var k = r.k;
  var e = S.b[id];
  var n = deptStars(id);
  var from = n ? STAR_AT[n - 1] : 0;
  set(k, 'lv', r.lv, 'innerHTML', tl('card.lv', { n: e.l, max: UPS }) + ' ' + starRow(n));
  r.fill.style.width = (n >= STAR_AT.length ? 100 : (e.l - from) / (STAR_AT[n] - from) * 100) + '%';
  set(k, 'bt', r.bt, 'textContent', n >= STAR_AT.length ? tl(starKey('card.sales_x', id), { mul: starMul(id, n) }) :
    tl(starKey('card.next_star', id), { n: STAR_AT[n] - e.l, star: n + 1, mul: starMul(id, n + 1) }));
}

// the Stockroom card's line: loads in the room, and the truck on its way or unloading
function stockLine() {
  var t = tl('card.stock', { n: Math.round(stockLoads), cap: Math.round(roomCap()) });
  if (!truck) return t;
  return t + tl('common.list_sep') + (truck.eta > 0 ? tl('card.stock.truck', { s: Math.ceil(truck.eta) }) : tl('card.stock.unloading'));
}

// the header of a place's card; Checkouts and the Stockroom show how loaded they are
function placeHead(r) {
  var id = r.id;
  var k = r.k;
  var p = PL[id];
  var box = r.el.firstChild;
  set(k, 'lv', r.lv, 'textContent', tl('card.lv', { n: S.pl[id], max: p.cost.length }));
  flag(k, 'nobar', box, 'nobar', id !== 'hall' && id !== 'dock');
  loadBar(r, box, id);
  var hint = FX[id] && id !== 'hall' && S.pl[id] ? tl('card.now', { fx: placeFx(id) }) : '';
  // the stockroom shows what is in it and the truck that is bringing more
  if (id === 'dock') hint = stockLine();
  // what the checkouts cost in shoppers who gave up, and how many have so far
  if (id === 'hall' && (S.st.lost > 0 || lostShare() >= 0.005)) hint = tl(tk('card.walkouts'), { p: Math.round(lostShare() * 100), n: short(S.st.lost) });
  else if (id === 'hall' && kind().seated) hint = tl('card.seats', { n: seatsUsed(), cap: seats() });
  set(k, 'hh', r.hint, 'hidden', !hint);
  set(k, 'ht', r.hint, 'textContent', hint);
}

// the bar of Checkouts and the Stockroom: the shoppers asked of them against what they can take, red when that is
// the limit. Returns what to do about it, or '' when it is not
function loadBar(r, box, id) {
  var k = r.k;
  var hall = id === 'hall';
  if (!hall && id !== 'dock') return '';
  var n = hall ? inRate() : served();
  var cap = hall ? capacity() : stockCap();
  r.fill.style.width = Math.min(100, n / cap * 100) + '%';
  set(k, 'bt', r.bt, 'textContent', tl(tk(hall ? 'card.load.tills' : 'card.load.restock'), { n: perMin(n), cap: perMin(cap) }));
  flag(k, 'rd', box, 'rd', hall && linesFull() || !hall && shelvesOut());
  var lim = cap < n;
  flag(k, 'lim', box, 'lim', lim);
  return lim ? tl(tk(hall ? 'card.fix.lanes' : 'card.fix.stockers')) : '';
}

// the piece an item adds next, or -1 when it is done
function nextOf(id, j) {
  return PL[id] ? placePiece(id, j) : nextPiece(id, j);
}

// the item the game would have bought next, else the first with levels left
function defaultItem(id) {
  var pick = -1;
  (PL[id] || BZ[id]).items.forEach(function (x, j) {
    if (nextOf(id, j) < 0) return;
    if (bestOpt && bestOpt.id === id && bestOpt.item === j || pick < 0) pick = j;
  });
  return pick;
}

// tells the store where the card's next piece goes, when that changed
function markNext(r, piece) {
  var key = r.id + ':' + piece;
  if (r.k.mk === key) return;
  r.k.mk = key;
  View.mark(r.id, piece);
}

function upRoom(r) {
  var id = r.id;
  var p = PL[id];
  if (p) placeHead(r);
  else deptHead(r);
  if (cardSel < 0 || nextOf(id, cardSel) < 0) cardSel = defaultItem(id);
  var at = cardSel < 0 ? -1 : nextOf(id, cardSel);
  markNext(r, at);
  (p || BZ[id]).items.forEach(function (x, j) {
    var q = r.its[j];
    var qk = q.k;
    var lvl = p ? S.pi[id][j] : S.b[id].it[j];
    var done = lvl >= x.at.length;
    var piece = x.at[done ? x.at.length - 1 : lvl];
    var name = p ? p.next[piece] : upName(id, piece);
    var c = done ? 0 : p ? placeCost(id, j) : pieceCost(id, piece);
    set(qk, 'nm', q.nm, 'textContent', done ? x.name : name);
    var hl = !!bestOpt && bestOpt.id === id && bestOpt.item === j;
    flag(qk, 'best', q.el, 'best', hl);
    flag(qk, 'done', q.el, 'done', done);
    flag(qk, 'sel', q.el, 'sel', j === cardSel);
    var got = x.got || 0;
    if (set(qk, 'n', q.n, 'title', got + lvl + '/' + (got + x.at.length))) {
      for (var s = 0; s < q.n.children.length; s++) q.n.children[s].className = s < got + lvl ? 'on' : '';
    }
    set(qk, 'fx', q.fx, 'textContent', done ? '' : effect(id, x, j));
    if (set(qk, 'pc', q.pic, 'title', name)) q.pic.src = p ? placeIcon(id, piece + 1) : upIcon(id, piece);
    if (done || !c) {
      set(qk, 'up', q.up, 'innerHTML', '✓');
      set(qk, 'upd', q.up, 'disabled', true);
      flag(qk, 'lk', q.up, 'lk', false);
      flag(qk, 'poor', q.up, 'poor', false);
    } else buyBtn(qk, q.up, '', c, false);
    flag(qk, 'uphl', q.up, 'hl', hl);
  });
  if (r.staff) upStaff(r);
}

function upRow(r) {
  if (r.kind === 'room') {
    upRoom(r);
    return;
  }
  var id = r.id;
  var k = r.k;
  var hl = bestOpt && bestOpt.id === id;
  flag(k, 'best', r.el, 'best', hl);
  var p = PL[id];
  // a card for an area that is not open yet marks where its first piece goes
  if (r === cardRow) markNext(r, p ? (has(p.after) ? 0 : -1) : (avail(id) ? 0 : -1));
  if (p) {
    var c = placeCost(id);
    var l = S.pl[id];
    var open = has(p.after);
    var built = room(id);
    var hall = id === 'hall';
    var dock = id === 'dock';
    flag(k, 'lock', r.el, 'lock', !open);
    set(k, 'lv', r.lv, 'textContent', l ? tl('card.lv', { n: l, max: p.cost.length }) : '');
    flag(k, 'nobar', r.el, 'nobar', !hall && !dock);
    var hint = loadBar(r, r.el, id);
    set(k, 'ms', r.ms, 'textContent', !open ? tl('card.open_first', { name: BZ[p.after].name }) : !built ? tl('card.next', { name: p.next[0] }) : hint ? hint :
      c ? p.items.map(function (x) { return x.name; }).join(tl('common.list_sep')) : tl('card.all_built'));
    var newLv = set(k, 'nxl', r.nx.dataset, 'lv', open && !built ? 1 : '');
    if (set(k, 'nxk', r.nx, 'title', open && !built ? p.next[0] : '') || newLv) {
      if (open && !built) r.nx.src = placeIcon(id, 1);
      else r.nx.removeAttribute('src');
    }
    if (built) {
      set(k, 'up', r.up, 'innerHTML', tl('card.items'));
      set(k, 'upd', r.up, 'disabled', false);
      flag(k, 'lk', r.up, 'lk', false);
      flag(k, 'poor', r.up, 'poor', false);
    } else buyBtn(k, r.up, tl('card.build'), c, !open);
    flag(k, 'uphl', r.up, 'hl', hl);
    return;
  }
  var e = S.b[id];
  flag(k, 'lock', r.el, 'lock', !e && !avail(id));
  flag(k, 'new', r.el, 'new', !e);
  flag(k, 'nobar', r.el, 'nobar', !e);
  if (!e) {
    var u = cost(id, 1);
    set(k, 'lv', r.lv, 'textContent', '');
    set(k, 'ms', r.ms, 'textContent', avail(id) ? tl('card.in_basket', { name: upName(id, 0) }) : far(id) ? tl('card.opens_later') : tl('card.open_first', { name: BZ[kind().depts[kind().di[id] - 1]].name }));
    if (set(k, 'nxk', r.nx, 'title', avail(id) ? upName(id, 0) : '')) {
      if (avail(id)) r.nx.src = upIcon(id, 0);
      else r.nx.removeAttribute('src');
    }
    buyBtn(k, r.up, tl('card.open'), u, !avail(id));
    flag(k, 'uphl', r.up, 'hl', hl);
    return;
  }
  var n = deptStars(id);
  var from = n ? STAR_AT[n - 1] : 0;
  set(k, 'lv', r.lv, 'innerHTML', tl('card.lv', { n: e.l, max: UPS }) + ' ' + starRow(n));
  set(k, 'ms', r.ms, 'textContent', n >= STAR_AT.length ? tl(starKey('card.stars_all', id), { mul: starMul(id, n) }) :
    tl(starKey('card.star_at', id), { star: n + 1, level: STAR_AT[n], mul: starMul(id, n + 1) }));
  if (set(k, 'nxk', r.nx, 'title', '')) r.nx.removeAttribute('src');
  set(k, 'up', r.up, 'innerHTML', tl('card.items'));
  set(k, 'upd', r.up, 'disabled', false);
  flag(k, 'lk', r.up, 'lk', false);
  flag(k, 'poor', r.up, 'poor', false);
  flag(k, 'uphl', r.up, 'hl', hl);
  r.fill.style.width = (n >= STAR_AT.length ? 100 : (e.l - from) / (STAR_AT[n] - from) * 100) + '%';
  // the dining room sells nothing, it holds the seats
  set(k, 'bt', r.bt, 'textContent', id === 'dining' && kind().seated ? tl('card.seats', { n: seatsUsed(), cap: seats() }) :
    tl(tk('card.per_shopper'), { v: money(spendAt(id) * bmul()) }));
}

function buildList() {
  var list = $('list');
  typeTexts();
  BIZ.forEach(function (b) {
    rows[b.id] = makeRow(b.id);
    list.appendChild(rows[b.id].el);
  });
  orderList();
}

// the list holds the departments of the store on screen in the order they open, each followed by the places that come after
// it, worded as the store's type words them; what the type does not have is hidden
function orderList() {
  var t = kind();
  var list = $('list');
  BIZ.forEach(function (b) { rows[b.id].el.hidden = !built(b.id); });
  PLACES.forEach(function (p) {
    if (rows[p.id]) rows[p.id].el.remove();
    rows[p.id] = makeRow(p.id);
    rows[p.id].el.hidden = !t.pd[p.id];
    list.appendChild(rows[p.id].el);
  });
  t.depts.forEach(function (id) {
    list.appendChild(rows[id].el);
    PLACES.forEach(function (p) { if (t.pd[p.id] && p.after === id) list.appendChild(rows[p.id].el); });
  });
}

function openSheet(id) {
  closeCard(true);
  if (!sheetOpen) sfx('card');
  sheetOpen = true;
  $('app').classList.add('sheet-open');
  $('sheet').hidden = false;
  $('list').scrollTop = 0;
  var o = rows[id] || bestOpt && rows[bestOpt.id];
  if (o) $('list').scrollTop = Math.max(0, o.el.offsetTop - 70);
  fitInsets();
}

// quiet when another panel takes its place or the store reloads
function closeSheet(quiet) {
  if (sheetOpen && quiet !== true) sfx('close');
  sheetOpen = false;
  $('app').classList.remove('sheet-open');
  $('sheet').hidden = true;
  fitInsets();
}

function showCard(id) {
  closeSheet(true);
  if ($('card').hidden) sfx('card');
  var fresh = cardId !== id;
  cardId = id;
  if (fresh) cardSel = -1;
  if (cardRow) cardRow.el.remove();
  cardRow = room(id) ? makeRoom(id) : makeRow(id);
  $('card-row').appendChild(cardRow.el);
  upRow(cardRow);
  $('card').setAttribute('aria-label', (cardRow.el.querySelector('b') || {}).textContent || '');
  $('card').hidden = false;
  $('app').classList.add('card-open');
  fitInsets();
  View.select(id, fresh);
}

function closeCard(quiet) {
  if (!$('card').hidden && quiet !== true) sfx('close');
  cardId = null;
  if (cardRow) cardRow.el.remove();
  cardRow = null;
  $('card').hidden = true;
  $('app').classList.remove('card-open');
  fitInsets();
  View.select(null);
}

function focusBiz(id) {
  View.frame(id);
}

function afterBuy(res) {
  var t = View.event(res, performance.now());
  bumpCombo();
  var name = (BZ[res.id] || PL[res.id]).name;
  if (res.star) {
    sfx('mile');
    View.punch();
    pulse(0.9);
    want('stars');
    banner('<b>' + tl(starKey('banner.star', res.id), { name: name, n: res.star, mul: starMul(res.id, res.star) }) + '</b>' + (res.gems ? '<small>' + tl('common.gems_plus', { n: res.gems }) + '</small>' : ''),
      t + 0.3, res.star === STAR_AT.length, false, { fx: function () { if (res.gems) flyGems(innerWidth / 2, innerHeight * 0.3, Math.min(6, res.gems)); } });
    View.burst(res.id, t, [30, 44, 50][res.star - 1]);
    if (res.star === STAR_AT.length) View.burst(res.id, t + 0.4, 30);
    setTimeout(askNotify, 2500);
  } else if (res.unlock) {
    sfx('unlock');
    View.punch();
    pulse(0.9);
    banner('<b>' + tl('banner.new_dept', { name: name }) + '</b><small>' + tl('banner.new_dept.line', { item: upName(res.id, res.piece) }) + '</small>', t + 0.3, true);
  } else if (res.place) {
    var p = PL[res.id];
    sfx('mile');
    pulse(0.6);
    banner('<b>' + tl('banner.place_level', { name: name, n: S.pl[res.id] }) + '</b><small>' + p.next[res.piece] + '</small>', t + 0.3, S.pl[res.id] === p.cost.length);
  } else {
    sfx('buy', Math.pow(1.0595, Math.min(combo - 1, 8)));
    pulse(0.3);
  }
  buzz(res.star || res.unlock || res.place ? 'medium' : 'light');
  nudge();
}

// after anything that changes the money or what can be bought
function nudge() {
  updateBest();
  View.populate();
  save();
}

function upgrade(id, j) {
  wake();
  var res;
  if (j === undefined) j = PL[id] ? 0 : BZ[id].first;
  // read what the level adds before it is bought, since some of it depends on the level
  var x = (PL[id] || BZ[id]).items[j];
  var gain = PL[id] ? effect(id, x, j) : stat(id, x);
  if (PL[id]) res = buyPlace(id, j);
  else res = buy(id, j);
  // only a button that is short of cash can be tapped and still not buy
  if (!res) {
    sfx('broke');
    say(tl('buy.broke'));
    bumpEl('cash-n');
    buzz('light');
    return;
  }
  afterBuy(res);
  say('+ ' + (PL[id] ? PL[id].next[res.piece] : upName(id, res.piece)));
  var at = View.pieceScreen(res.id, res.piece);
  if (!at) return;
  // above whatever panel is open, so the text is never under it
  var pane = sheetOpen ? $('sheet') : $('card').hidden ? $('bottom') : $('card');
  var top = pane.getBoundingClientRect().top - $('app').getBoundingClientRect().top;
  // above the piece's name bubble; under it when the piece is too high for that
  var hud = $('top').getBoundingClientRect().bottom - $('app').getBoundingClientRect().top;
  var y = at.y - 96;
  // the pill rises 30px as it fades
  if (y - 30 < hud + 6) y = at.y + 24;
  popAt(gain || '+ ' + (PL[id] ? PL[id].next[res.piece] : upName(id, res.piece)), at.x, Math.min(y, top - 40), 'item');
  if (res.star) ring(at.x, at.y);
}

// coins falling from the top of the screen, one tick of the coin sound as each wave lands
function rain(n) {
  if (!calm()) rainFall(n);
  for (var k = 0; k < 5; k++) setTimeout(function (r) { sfx('coins', r); }, 350 + k * 330, 1 + k * 0.05);
}

function rainFall(n) {
  var w = $('fly').clientWidth;
  var h = $('fly').clientHeight;
  for (var i = 0; i < n; i++) {
    var d = document.createElement('img');
    d.src = 'assets/coin.png';
    d.alt = '';
    d.className = 'fc';
    d.style.left = Math.random() * (w - 20) + 'px';
    d.style.top = '-24px';
    $('fly').appendChild(d);
    var a = d.animate([{ transform: 'translateY(0) rotate(0deg)' }, { transform: 'translateY(' + (h + 40) + 'px) rotate(' + Math.round(Math.random() * 540 - 270) + 'deg)' }],
      { duration: 1300 + Math.random() * 900, delay: i * 50, easing: 'cubic-bezier(.4,0,.8,.6)', fill: 'backwards' });
    a.onfinish = function (e) { e.target.effect.target.remove(); };
  }
}

// the new store opens: coins and confetti over the screen, and two banners one after the other
function moveParty(rep) {
  View.punch();
  pulse(1);
  View.burst(null, 0.2, 50);
  View.burst(null, 0.7, 40);
  rain(28);
  banner('<b>' + tl('banner.store_open', { n: nStores() }) + '</b><small>' + (here().t === 'test' ? '' : tl('banner.income_x', { n: storeMul(nStores()) })) + '</small>', 0.2, true);
  banner('<b>' + tl('banner.rep', { n: rep }) + '</b><small>' + tl('banner.rep.line') + '</small>', 0.1);
  var ask = nStores() === 2;
  if (ask) try { if (!localStorage.getItem(RATED_KEY)) localStorage.setItem(RATED_KEY, 'want'); } catch (e) {}
  setTimeout(function () {
    if (!veilUp() && !sheetOpen && !cardId && !document.hidden) openSell();
    if (ask) rateWant = true;
  }, 4500);
}

// the system review prompt, once per install, after the move's banners and cards are gone
function autoRate() {
  if (!rateWant || bqBusy || veilUp() || cardId || sheetOpen || document.hidden || window.TESTER || !native()) return;
  rateWant = false;
  try {
    if (localStorage.getItem(RATED_KEY) === '1') return;
    localStorage.setItem(RATED_KEY, '1');
  } catch (e) {}
  post({ cmd: 'review' });
}

function notifyState(state) {
  if (remindAsked() !== '1') return;
  remindDenied = state === 'denied';
  try { localStorage.setItem(REMIND_DENIED_KEY, remindDenied ? '1' : '0'); } catch (e) {}
  setSound();
}

function claimGoalAt(i, el) {
  var g = claimGoal(i);
  if (!g) return;
  goalHold = -1;
  var c = centerOf(el);
  popAt(tl('common.gems_plus', { n: g.gems }), c.x, c.y + 20, 'gem');
  flyGems(c.x, c.y + 10, Math.min(8, g.gems));
  if (g.x2) banner('<b>' + tl('banner.goal_done') + '</b><small>' + tl('common.income_x2_min', { t: hours(g.x2 * 60) }) + '</small>', 0);
  sfx('done');
  buzz('success');
  nudge();
  updateGoals();
}

// each shopper that pays shows its money over the till, when the till is on screen. A sale well above the recent average,
// as after a star or an upgrade, comes out bigger and hotter
var saleAvg = 0;

function onSale(ev, c, v, t) {
  var at = View.shopper(ev, c, t);
  if (ev === 'in' && c.reg === 'vip') want('vip');
  if (ev !== 'paid') return;
  // graded on the sale without a boost, and plant sales stay out of the average
  var u = v / bmul();
  var r = 1;
  if (!c.garden) {
    r = saleAvg ? u / saleAvg : 1;
    saleAvg = saleAvg ? saleAvg + (u - saleAvg) * 0.05 : u;
  }
  if (at) popAt(plus(money(v)), at.x, at.y, r >= 1.8 ? 'small max' : r >= 1.25 ? 'small hot' : r < 0.6 ? 'small dim' : 'small');
}

// two or more upgrades within two seconds of each other make a combo, and each one's sound goes up a semitone
var combo = 0;
var comboAt = 0;
var comboTimer = 0;

function bumpCombo() {
  var now = performance.now();
  combo = now - comboAt < 2000 ? combo + 1 : 1;
  comboAt = now;
  clearTimeout(comboTimer);
  var el = $('combo');
  if (combo < 2) {
    el.hidden = true;
    return;
  }
  el.textContent = tl('hud.combo', { n: combo });
  el.hidden = false;
  el.style.animation = 'none';
  void el.offsetWidth;
  el.style.animation = '';
  comboTimer = setTimeout(function () { el.hidden = true; }, 1600);
}

// a quick glow round the screen's edge
function pulse(k) {
  if (calm()) return;
  var d = $('flash');
  d.animate([{ opacity: 0 }, { opacity: k, offset: 0.25 }, { opacity: 0 }], { duration: 320, easing: 'ease-out' });
}

function updateHud() {
  // dev only: unlimited money is a test option
  var cash = free ? 'Unlimited' : money(S.cash);
  set(shown, 'cash', $('cash-n'), 'textContent', cash);
  set(shown, 'rate', $('rate'), 'textContent', shut() ? tl('hud.closed') : tl('hud.rate', { v: money(chainRate()) }));
  set(shown, 'clk', $('clk'), 'textContent', shut() ? tl('hud.closed_at', { t: stamp() }) : stamp());
  flag(shown, 'clc', $('clk'), 'shut', shut());
  set(shown, 'gems', $('gem-n'), 'textContent', short(S.gems));
  // the newest store counts toward the next one; an older store shows its own stars out of its total
  var stars = S.cur === nStores() - 1 ? Math.min(rating(), gate()) + '/' + gate() : rating() + '/' + STAR_AT.length * kind().depts.length;
  set(shown, 'stars', $('star-n'), 'textContent', stars);
  set(shown, 'store', $('store-n'), 'textContent', tl('hud.store', { n: S.cur + 1 }));
  if (!$('away').hidden) awayBtn();
  var x = $('x2');
  set(shown, 'x2h', x, 'hidden', !(S.x2 > 0));
  if (S.x2 > 0) set(shown, 'x2t', x, 'textContent', tl('hud.x2', { t: clock2(S.x2) }));
  var cl = $('call');
  set(shown, 'ch', cl, 'hidden', !!rush || !started());
  set(shown, 'ct', $('call-t'), 'textContent', shut() ? tl('hud.closed') : S.call > 0 ? clock2(S.call) : '');
  flag(shown, 'cr', cl, 'ready', S.call <= 0 && !shut());
  set(shown, 'cd', cl, 'disabled', shut());
  var r = $('rush');
  set(shown, 'rh', r, 'hidden', !rush);
  if (rush) {
    set(shown, 'rt', r.firstChild, 'textContent', tl(tk(rush.kind === 'bus' ? 'hud.rush.bus' : 'hud.rush.flash')));
    set(shown, 'rw', r.querySelector('u').style, 'width', Math.round(rush.left / rush.len * 100) + '%');
  }
  duckMusic();
}

// whether an unmaxed item is left that the meter's fix button would send the player to
function drawLeft() {
  var open = BIZ.some(function (z) {
    return has(z.id) && z.items.some(function (x, j) { return x.stat === 'draw' && nextPiece(z.id, j) >= 0; });
  });
  return open || firstLeft('serv') >= 0 || firstLeft('lot') >= 0 || firstLeft('taxi') >= 0;
}

// the three meters live in the Stats sheet; the main screen only warns when one is red
var METERS = [
  { id: 'st-in', h: 'w-in', warn: 'hud.warn.in', left: drawLeft, go: function () { openDraw(); } },
  { id: 'st-tills', h: 'w-tills', warn: 'hud.warn.tills', left: function () { return firstLeft('hall') >= 0 || firstLeft('lounge') >= 0 || seatLimited(); },
    go: function () { if (seatLimited()) openPlace('dining'); else tapMeter('hall', capacity); } },
  { id: 'st-shelf', h: 'w-shelf', warn: 'hud.warn.shelves', left: function () { return firstLeft('dock') >= 0 || firstLeft('lounge') >= 0; },
    go: function () { tapMeter('dock', stockCap); } }
];

// a row shows its rate a minute, why it is where it is, and a button for the fix
function meter(id, v, k, val, why, more) {
  var b = $(id);
  // a sliver stays in the track so an empty meter still reads as red
  var w = Math.max(4, Math.round(Math.max(0, Math.min(1, v)) * 100));
  flag(k, id + 'a', b, 'amber', v < 0.8 && v >= 0.5);
  flag(k, id + 'r', b, 'red', v < 0.5);
  if (k[id] !== w) {
    k[id] = w;
    b.querySelector('u').style.width = w + '%';
  }
  set(k, id + 't', b.querySelector('em'), 'textContent', val);
  set(k, id + 'w', b.querySelector('.why'), 'textContent', why);
  set(k, id + 'm', b.querySelector('.more'), 'textContent', more);
  flag(k, id + 'f', b.querySelector('.fix'), 'alt', v >= 0.8);
  set(k, id + 'h', b.querySelector('.fix').style, 'display', METERS.filter(function (m) { return m.id === id; })[0].left() ? '' : 'none');
}

// the first time a meter runs red, once ever, and not over a box or before the first purchase
function meterHint(i) {
  var h = METERS[i].h;
  if (hinted[h] || !started() || covered() || bqBusy || toastTimer) return;
  hinted[h] = 1;
  try {
    localStorage.setItem(HINT_KEY, JSON.stringify(hinted));
  } catch (e) {}
  var t = $('mtoast');
  var a = $('app').getBoundingClientRect();
  var m = $('warn').getBoundingClientRect();
  t.innerHTML = '<b>' + tl(tk(METERS[i].warn)) + '</b><small>' + tl('hud.warn_tip') + '</small>';
  t.hidden = false;
  say(words(t));
  t.style.left = '0px';
  var w = t.offsetWidth;
  var left = Math.max(8, Math.min(a.width - w - 8, m.left - a.left + m.width / 2 - w / 2));
  t.style.left = left + 'px';
  t.style.top = m.bottom - a.top + 10 + 'px';
  t.style.setProperty('--caret', Math.round(m.left - a.left + m.width / 2 - left) + 'px');
  toastTimer = setTimeout(hideToast, 4000);
}

function hideToast() {
  clearTimeout(toastTimer);
  toastTimer = 0;
  $('mtoast').hidden = true;
}

function veilUp() {
  return !!document.querySelector('.veil:not([hidden])');
}

// something is open over the store: a card, the upgrades sheet or a box
function covered() {
  return veilUp() || !!cardId || sheetOpen;
}

// First-time cards. Each system tells itself once, the first time it matters. They wait for each other, for the banners
// and for any open card, sheet or box, and the ones shown are kept in the save. The title and text are lang keys
var INTRO = {
  stars: ['intro.stars.title', 'intro.stars', function () { return { n: STAR_MUL, a: new Intl.ListFormat(I18N.locale, { type: 'conjunction' }).format(STAR_AT.slice(1).map(function (n) { return fmtn(n); })) }; }],
  gifts: ['intro.gifts.title', 'intro.gifts'],
  rush: ['intro.rush.title', 'intro.rush'],
  vip: ['intro.vip.title', 'intro.vip'],
  regs: ['intro.regs.title', 'intro.regs'],
  night: ['intro.night.title', 'intro.night', function () { return { a: fmtClock(SHUT[0] * 60), b: fmtClock(SHUT[1] * 60), n: NIGHT.gems }; }],
  chain: ['intro.chain.title', 'intro.chain'],
  perks: ['intro.perks.title', 'intro.perks'],
  shop: ['shop.title', 'shop.intro'],
  missions: ['intro.missions.title', 'intro.missions']
};
// the ones that are not a moment but a state, looked at every quarter second
var INTRO_WHEN = {
  chain: function () { return nStores() > 1; },
  perks: function () { return perkDue(); },
  shop: function () { return S.gems >= X2_COST; },
  night: function () { return shut(); }
};
var introQ = [];

// a card for an event is for as long as the event is there: a rush that ended or a gift that left under an open card is
// not explained afterwards, and not used up, so the next one gets it
function introLive(id) {
  if (id === 'night') return shut();
  if (id === 'rush') return !!rush;
  if (id === 'gifts') return !!gift;
  if (id === 'vip') return vipIn();
  return true;
}

function want(id) {
  if (!S.intro[id] && introQ.indexOf(id) < 0) introQ.push(id);
}

function pumpIntro() {
  if (!started()) return;
  for (var k in INTRO_WHEN) if (INTRO_WHEN[k]()) want(k);
  while (introQ.length && (S.intro[introQ[0]] || !introLive(introQ[0]))) introQ.shift();
  if (!introQ.length || covered() || bqBusy || document.hidden) return;
  var id = introQ.shift();
  var d = INTRO[id];
  S.intro[id] = 1;
  $('intro-h').textContent = tl(tk(d[0]));
  $('intro-txt').textContent = tl(tk(d[1]), d[2] ? d[2]() : undefined);
  $('intro-night').hidden = id !== 'night';
  paintNight();
  sfx('card');
  $('intro').hidden = false;
}

// the closing card's two ways to stay open
function paintNight() {
  if ($('intro-night').hidden) return;
  put($('intro-gems'), 'innerHTML', '<img src="assets/ui_gem.png" alt="">' + NIGHT.gems);
  put($('intro-gems'), 'disabled', S.gems < NIGHT.gems || !shut() || nightAd());
  put($('intro-ad'), 'hidden', !canWatch('night'));
  put($('intro-ad'), 'textContent', adLabel());
  put($('intro-ad'), 'disabled', !shut());
}

// the night ad is on its way, so gems cannot pay the same night twice
function nightAd() {
  return !!(watching && watching.k === 'night');
}

// tonight is open: the store's own Open banner follows
function tonightOpen() {
  $('intro').hidden = true;
  if (!$('boost').hidden) paintBoost();
}

// whether a diner's seats are what holds it back, and the Dining Room has seats left to add
function seatLimited() {
  return kind().seated && seatCap() < capacity() && avail('dining') && S.b.dining ? deptItemsLeft('dining') : false;
}

function deptItemsLeft(id) {
  return BZ[id].items.some(function (x, j) { return x.stat === 'seat' && nextPiece(id, j) >= 0; });
}

function updateMeters() {
  var k = shown;
  var cap = capacity();
  // in a diner the seats can be a tighter limit than the waiters
  var bound = kind().seated && seatCap() < cap;
  if (bound) cap = seatCap();
  var inr = inRate();
  var st = stockCap();
  var srv = served();
  var v = [inr / cap, cap / inr, st / srv];
  var bad = -1;
  for (var i = 0; i < 3; i++) if (v[i] < 0.5 && (bad < 0 || v[i] < v[bad]) && METERS[i].left()) bad = i;
  set(k, 'wh', $('warn'), 'hidden', bad < 0);
  if (bad >= 0) {
    set(k, 'wt', $('warn'), 'textContent', tl('hud.warn', { t: tl(bad === 1 && bound ? 'hud.warn.seats' : tk(METERS[bad].warn)) }));
    meterHint(bad);
  }
  if ($('stats').hidden) return;
  var f = flow();
  var more = isFinite(st) ? perMin(st) : '-';
  meter('st-in', v[0], k, tl('stats.per_min', { v: perMin(inr) }), tl(tk(v[0] < 0.8 ? 'stats.in.low' : 'stats.in.ok')),
    kind().pd.taxi ? tl('stats.in.more', { walk: perMin(f.walk), car: perMin(f.car), taxi: perMin(f.taxi) }) : tl('dplace.stats_in_more', { walk: perMin(f.walk), car: perMin(f.car) }));
  meter('st-tills', v[1], k, tl('stats.per_min', { v: perMin(cap) }), tl(tk(v[1] < 0.8 ? 'stats.tills.low' : 'stats.tills.ok')),
    tl(tk('stats.tills.more'), { cap: perMin(cap), come: perMin(inr) }));
  set(k, 'tn', $('st-tills').querySelector('.sl b'), 'textContent', tl(tk('stats.checkouts')));
  set(k, 'ml0', $('st-in').querySelector('.sl b'), 'textContent', tl(tk('stats.shoppers')));
  set(k, 'ml2', $('st-shelf').querySelector('.sl b'), 'textContent', tl(tk('stats.shelves')));
  set(k, 'sf2', $('st-shelf').querySelector('.fix'), 'textContent', tl(tk('stats.fix.shelf')));
  set(k, 'sps', $('stats').querySelector('h3'), 'textContent', tl(tk('stats.spent')));
  set(k, 'tf', $('st-tills').querySelector('.fix'), 'textContent', tl(tk('stats.fix.tills')));
  meter('st-shelf', v[2], k, tl('stats.per_min', { v: more }), tl(tk(v[2] < 0.8 ? 'stats.shelf.low' : 'stats.shelf.ok')),
    tl(tk('stats.shelf.more'), { cap: more, need: perMin(srv) }));
}

// the figures of the Stats sheet, in the order they show
var STATS = [
  ['stats.income_s', function () { return tl('stats.per_sec', { v: money(chainRate()) }); }],
  ['stats.income_m', function () { return tl('stats.per_min', { v: money(chainRate() * 60) }); }],
  ['stats.served_store', function () { return short(S.st.sr); }],
  ['stats.served_all', function () { return short(S.st.srv); }],
  ['stats.lost', function () { return short(S.st.lost); }],
  ['stats.earned_store', function () { return money(S.run); }],
  ['stats.earned_all', function () { return money(S.all); }],
  ['stats.stars', function () { return tl('common.x_of_y', { a: rating(), b: STAR_AT.length * kind().depts.length }); }],
  ['stats.store', function () { return tl('stats.store_val', { n: S.cur + 1, mul: storeMul(S.cur + 1) }); }],
  ['stats.time', function () { return playTime(S.st.t); }],
  ['stats.gems', function () { return short(S.gems); }],
  ['stats.regulars', function () { return tl('common.x_of_y', { a: regOwned(), b: REGS.length }); }],
  ['stats.achievements', function () {
    var n = 0;
    ACHS.forEach(function (a) { if (achDone(a)) n++; });
    return tl('common.x_of_y', { a: n, b: ACHS.length });
  }]
];
var dRows = {};

function playTime(s) {
  if (s < 60) return tl('common.sec', { n: Math.floor(s) });
  var h = Math.floor(s / 3600);
  var m = Math.floor(s % 3600 / 60);
  return h ? tl('common.h_min', { h: h, m: m }) : tl('common.min', { n: m });
}

function buildStats() {
  $('st-grid').innerHTML = STATS.map(function (x) { return '<div><span>' + tl(tk(x[0])) + '</span><b></b></div>'; }).join('');
  BIZ.forEach(function (b) {
    var el = document.createElement('div');
    el.innerHTML = '<span></span><em></em><i class="bar"><u></u></i>';
    el.firstChild.textContent = b.name;
    dRows[b.id] = { el: el, em: el.querySelector('em'), u: el.querySelector('u') };
    $('st-dept').appendChild(el);
  });
  METERS.forEach(function (m) {
    $(m.id).querySelector('.fix').addEventListener('click', function () {
      $('stats').hidden = true;
      hideToast();
      m.go();
    });
  });
}

function paintStats() {
  var k = shown;
  var vals = $('st-grid').querySelectorAll('b');
  var names = $('st-grid').querySelectorAll('span');
  STATS.forEach(function (x, i) {
    set(k, 'sn' + i, names[i], 'textContent', tl(tk(x[0])));
    set(k, 'sg' + i, vals[i], 'textContent', x[1]());
  });
  var open = BIZ.filter(function (b) { return spendAt(b.id) > 0; });
  var spend = {};
  open.forEach(function (b) { spend[b.id] = spendAt(b.id) * bmul(); });
  open.sort(function (a, b) { return spend[b.id] - spend[a.id]; });
  var top = open.length ? spend[open[0].id] : 1;
  var all = basket() * bmul();
  var key = open.map(function (b) { return b.id; }).join();
  if (k.sdo !== key) {
    k.sdo = key;
    BIZ.forEach(function (b) { dRows[b.id].el.hidden = true; });
    open.forEach(function (b) {
      dRows[b.id].el.hidden = false;
      $('st-dept').appendChild(dRows[b.id].el);
    });
  }
  open.forEach(function (b) {
    var r = dRows[b.id];
    set(k, 'sd' + b.id, r.em, 'textContent', tl('stats.dept_share', { v: money(spend[b.id]), pct: Math.round(spend[b.id] / all * 100) }));
    set(k, 'sw' + b.id, r.u.style, 'width', Math.round(spend[b.id] / top * 100) + '%');
  });
  set(k, 'sde', $('st-none'), 'hidden', open.length > 0);
}

function openStats() {
  hideToast();
  $('stats').hidden = false;
  updateMeters();
  paintStats();
  sfx('card');
}

// what brings the most shoppers for the money: Parking, the Taxi Stand or the cheapest draw item in a department
function drawPlace() {
  var pick = null;
  var best = 0;
  var sm = 1 + fxAdd('serv', 'd');
  var sc = placeCost('serv');
  if (sc && firstLeft('serv') >= 0) {
    best = inRate() / sm * fxAdd('serv', 'd') / Math.max(1, S.pl.serv) / sc;
    pick = 'serv';
  }
  [['lot', PER_LOT], ['taxi', PER_TAXI]].forEach(function (p) {
    var c = placeCost(p[0]);
    if (c && p[1] / c > best) {
      best = p[1] / c;
      pick = p[0];
    }
  });
  BIZ.forEach(function (z) {
    if (!has(z.id)) return;
    var c = Infinity;
    z.items.forEach(function (x, j) { if (x.stat === 'draw') c = Math.min(c, pieceCost(z.id, nextPiece(z.id, j))); });
    if (DRAW * sm / c <= best) return;
    best = DRAW * sm / c;
    pick = z.id;
  });
  return pick || (S.pl.lot < PL.lot.cost.length ? 'lot' : 'taxi');
}

function openPlace(id, j) {
  wake();
  showCard(id);
  focusBiz(id);
  if (j === undefined || !cardRow.its) return;
  // the row that gets the ping is the selected one too, so the picture marks the same item
  if (nextOf(id, j) >= 0) {
    cardSel = j;
    upRoom(cardRow);
  }
  var el = cardRow.its[j].el;
  el.scrollIntoView({ block: 'center' });
  el.classList.remove('ping');
  void el.offsetWidth;
  el.classList.add('ping');
}

// the first item of a place that still has levels left, else the one after it
function openItem(id, first, then) {
  var p = PL[id];
  openPlace(id, S.pi[id][first] < p.items[first].at.length ? first : then);
}

// the first item of an open place with levels left, or -1
function firstLeft(id) {
  for (var j = 0; j < PL[id].items.length; j++) if (placePiece(id, j) >= 0 && placeCost(id, j) > 0) return j;
  return -1;
}

// what f() gains for the price from one more level of an item of a place
function perCoin(id, j, f) {
  if (j < 0) return 0;
  var c = placeCost(id, j);
  if (!c || placePiece(id, j) < 0) return 0;
  var was = f();
  S.pi[id][j]++;
  S.pl[id]++;
  var now = f();
  S.pi[id][j]--;
  S.pl[id]--;
  return (now - was) / c;
}

// a meter of tills or shelves: its own place, unless a level of the Break Room does more for the price
function tapMeter(id, f) {
  var j = firstLeft(id);
  var lj = firstLeft('lounge');
  if (perCoin('lounge', lj, f) > perCoin(id, j, f)) openPlace('lounge', lj);
  else openPlace(id, j);
}

function openDraw() {
  var id = drawPlace();
  openPlace(id, drawItem(id));
}

// the draw item to buy in the place drawPlace picked
function drawItem(id) {
  if (PL[id]) return Math.max(0, firstLeft(id));
  var items = BZ[id].items;
  for (var j = 0; j < items.length; j++) {
    if (items[j].stat === 'draw' && nextPiece(id, j) >= 0) return j;
  }
  return 0;
}

function updateBest() {
  var opts = options();
  bestOpt = best(opts);
  gains = {};
  opts.forEach(function (o) { gains[o.id + ':' + o.item] = o.gain; });
  View.setBest(bestOpt ? bestOpt.id : null);
}

function buildGoals() {
  for (var i = 0; i < 3; i++) {
    var c = document.createElement('button');
    c.type = 'button';
    c.className = 'chip';
    c.innerHTML = '<span></span><i><u></u></i><em></em>';
    c.dataset.k = i;
    c.addEventListener('click', function () {
      var g = chips[+this.dataset.k].g;
      if (!g) return;
      if (g.done) claimGoalAt(g.i, this);
      else goalTo(g);
    });
    chips.push({ el: c, k: {}, g: null, t: c.querySelector('span'), bar: c.querySelector('u'), tag: c.querySelector('em') });
    $('goals').insertBefore(c, $('gdots'));
  }
}

// an unfinished goal takes the player to what it is about: the card, or the list while that is still locked
function goalTo(g) {
  var id = g.to;
  if (!id) return;
  sfx('tap');
  // a goal about something this store's type lacks is shown in the store that has it
  if (id !== 'sell' && homeIndex(id) !== S.cur) showStore(homeIndex(id));
  if (id === 'sell') openSell();
  else if (BZ[id] ? !avail(id) : !has(PL[id].after)) openSheet(id);
  else openPlace(id, g.j);
}

// the goal the single chip shows: one that can be claimed, else the closest, unless the dots button picked one lately
function pickGoal(gs) {
  if (goalHold >= 0 && goalHold < gs.length && Date.now() < goalUntil) return goalHold;
  var at = 0;
  var best = -1;
  gs.forEach(function (g, i) {
    // a goal of the store on screen comes before one of another store
    var s = g.done ? 3 : g.v / g.n + (g.far ? 0 : 1);
    if (s > best) {
      best = s;
      at = i;
    }
  });
  return at;
}

function updateGoals() {
  var gs = goals();
  var at = pickGoal(gs);
  var dots = $('gdots');
  set(shown, 'gdh', dots, 'hidden', gs.length < 2);
  chips.forEach(function (c, i) {
    var g = gs[i];
    var d = dots.children[i];
    c.g = g;
    set(c.k, 'h', c.el, 'hidden', !g || i !== at);
    set(c.k, 'dh', d, 'hidden', !g);
    flag(c.k, 'dn', d, 'on', i === at);
    flag(c.k, 'dr', d, 'rdy', g && g.done);
    if (!g) return;
    c.el.dataset.i = g.i;
    set(c.k, 't', c.t, 'textContent', g.far ? tl('goal.at', { store: tl('type.' + g.store), goal: g.t }) : g.t);
    flag(c.k, 'd', c.el, 'done', g.done);
    c.bar.style.width = (g.v / g.n * 100) + '%';
    set(c.k, 'g', c.tag, 'textContent', g.done ? tl('goal.claim', { n: g.gems }) : plus(g.gems));
  });
  if (!$('daily').hidden) {
    if (missSig !== missionSig()) paintMissions();
    else missBars();
  }
  var cd = daily().can || missionDue();
  set(shown, 'dd', $('daily-dot'), 'hidden', !cd);
  set(shown, 'sd', $('sell-dot'), 'hidden', !canMove() && !perkDue());
}

function updateOpen() {
  if (sheetOpen) BIZ.forEach(function (b) { if (built(b.id)) upRow(rows[b.id]); });
  if (sheetOpen) PLACES.forEach(function (p) { if (kind().pd[p.id]) upRow(rows[p.id]); });
  if (cardRow && cardRow.kind !== (room(cardId) ? 'room' : undefined)) showCard(cardId);
  else if (cardRow) upRow(cardRow);
  if (!$('boost').hidden) paintBoost();
}

function hours(secs) {
  var m = Math.round(secs / 60);
  if (m < 60) return tl('common.min', { n: m });
  return m % 60 ? tl('common.h_min', { h: Math.floor(m / 60), m: m % 60 }) : tl('common.h', { n: Math.floor(m / 60) });
}

// the box for what the store took while the player was away, or what is still waiting from before; a is the new
// time away if there is one
function showAway(a) {
  if (S.pend <= 0) return false;
  var txt = tl('away.waiting', { v: money(S.pend) });
  if (a) {
    txt = tl('away.report', { time: hours(a.real), n: a.n, v: money(a.gain) });
    if (S.pend - a.gain > 0.5) txt += ' ' + tl('away.before', { v: money(S.pend - a.gain) });
    if (a.real > maxAway()) txt += ' ' + tl('away.cap', { n: maxAway() / 3600 });
  }
  $('away-txt').innerHTML = txt;
  $('away').hidden = false;
  awayBtn();
  var c = centerOf($('away-amt'));
  countAway(S.pend);
  flyCoins(c.x, c.y, 12);
  sfx('coin');
  return true;
}

// gems can change while the box is open, from the daily reward on top of it
function awayBtn() {
  var c = awayCost();
  set(shown, 'awc', $('away-x2'), 'innerHTML', tl('away.double') + ' <img src="assets/ui_gem.png" alt="">' + c);
  set(shown, 'awd', $('away-x2'), 'disabled', S.gems < c);
  set(shown, 'awn', $('away-need'), 'textContent', gemsLeft(c));
  paintAwayAd();
}

function countAway(v) {
  var t0 = performance.now();
  (function step(now) {
    var f = Math.min(1, (now - t0) / 1200);
    $('away-amt').textContent = money(v * (1 - Math.pow(1 - f, 3)));
    if (f < 1 && !$('away').hidden) requestAnimationFrame(step);
  })(t0);
}

function takeAway(dbl, from, free) {
  var c = centerOf($(from));
  var v = claimAway(dbl, free);
  if (!v) return;
  if (sweep) sweep.redo = true;
  $('away').hidden = true;
  popAt(plus(money(v)), c.x, c.y, 'big');
  flyCoins(c.x, c.y, dbl ? 16 : 10);
  sfx('mile');
  if (dbl) buzz('success');
  askNotify();
  nudge();
}

function dayText(d) {
  var p = [];
  if (d.cash) p.push(tl('daily.cash_min', { t: hours(d.cash * 60) }));
  if (d.gems) p.push(tl('common.gems', { n: d.gems }));
  if (d.x2) p.push(tl('common.x2_min', { t: hours(d.x2 * 60) }));
  return p.join(tl('common.list_sep'));
}

var missSig = '';

// what the open sheet shows, so it is only painted again when that changes
function missionSig() {
  return missions().map(function (m) { return (m.p >= m.n) + ':' + m.c; }).join() + S.mi.b + S.mi.d;
}

function missLine(m) {
  var v = m.k === 'earn' ? short(m.p, -1) + '/' + short(m.n, 1) : Math.floor(m.p) + '/' + m.n;
  return m.k === 'open' || m.k === 'star' ? missionText(m) : tl('daily.progress', { text: missionText(m), v: v });
}

// progress moves in place; rebuilding the rows every pass could eat a tap on a claim button
function missBars() {
  var rs = $('miss').children;
  missions().forEach(function (m, i) {
    if (!rs[i]) return;
    put(rs[i].firstChild, 'textContent', missLine(m));
    put(rs[i].querySelector('u').style, 'width', m.p / m.n * 100 + '%');
  });
}

// the day's missions with a claim for each finished one, and the bonus for all three
function paintMissions() {
  missSig = missionSig();
  var box = $('miss');
  box.innerHTML = '';
  function row(text, bar, tag, on, go) {
    var r = document.createElement('div');
    r.className = 'mrow' + (on ? ' ready' : '');
    r.innerHTML = '<span></span><i><u></u></i>';
    r.firstChild.textContent = text;
    r.querySelector('u').style.width = bar * 100 + '%';
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn';
    b.textContent = tag;
    b.disabled = !on;
    b.addEventListener('click', function () {
      var c = centerOf(b);
      var r = go();
      if (!r) return paintMissions();
      if (r.x2) banner('<b>' + tl('daily.all_done') + '</b><small>' + tl('daily.all_done.line', { gems: r.gems, min: r.x2 }) + '</small>', 0, false, true);
      flyGems(c.x, c.y, Math.min(8, r.gems));
      sfx('done');
      buzz('success');
      nudge();
      updateGoals();
      paintMissions();
    });
    r.appendChild(b);
    box.appendChild(r);
  }
  missions().forEach(function (m, i) {
    var done = m.p >= m.n;
    row(missLine(m), m.p / m.n, m.c ? tl('common.done') : plus(m.g), done && !m.c, function () { return claimMission(i); });
  });
  var all = missions().every(function (m) { return m.c; });
  row(tl('daily.all_three', { gems: MISS_BONUS.gems, min: MISS_BONUS.x2 }), all ? 1 : missions().filter(function (m) { return m.c; }).length / 3, S.mi.b ? tl('common.done') : tl('daily.bonus'), bonusReady(), claimBonus);
}

function openDaily() {
  paintMissions();
  var info = daily();
  var done = info.can ? info.idx : (S.day.n % 7 === 0 && S.day.n > 0 ? 7 : S.day.n % 7);
  var box = $('days');
  box.innerHTML = '';
  DAILY.forEach(function (d, i) {
    var c = document.createElement('div');
    c.className = 'day' + (i < done ? ' done' : '') + (info.can && i === info.idx ? ' today' : '') + (i === 6 ? ' last' : '');
    var ic = d.gems && d.x2 ? 'ui_gift' : d.gems ? 'ui_gem' : d.x2 ? 'ui_bolt' : 'coin';
    c.dataset.ok = tl('daily.done_mark');
    c.innerHTML = '<b>' + tl('daily.day', { n: i + 1 }) + '</b><img src="assets/' + ic + '.png" alt=""><span>' + dayText(d) + '</span>';
    box.appendChild(c);
  });
  $('daily-txt').textContent = info.can ? tl('daily.streak', { n: info.idx + 1 }) : info.gap ? tl('daily.wait') : tl('daily.claimed');
  $('daily-ok').hidden = !info.can;
  $('daily-x').textContent = tl(info.can ? 'common.later' : 'common.close');
  $('daily').hidden = false;
}

// the reward opens by itself once a day, after the first purchase and never over a card, the list or another box
function autoDaily() {
  var day = dayNum(clock());
  if (dailyAsked === day || !started() || !daily().can || veilUp() || cardId || sheetOpen) return;
  dailyAsked = day;
  openDaily();
}

// before the first purchase a line says what to tap
function updateHint() {
  var h = $('hint');
  var on = !started() && !sheetOpen && (!cardId || cardId === 'produce');
  set(shown, 'hh', h, 'hidden', !on);
  if (on) set(shown, 'ht', h, 'textContent', cardId ? tl('hud.hint.buy') : tl('hud.hint.produce', { dept: BZ.produce.name }));
}

function gemsLeft(cost) {
  return S.gems < cost ? tl('common.need_gems', { n: short(cost - S.gems) }) : '';
}

function paintBoost() {
  put($('boost-gems'), 'textContent', tl('boost.have', { n: short(S.gems) }));
  put($('x2-txt'), 'textContent', S.x2 > 0 ? tl('boost.x2.active', { t: clock2(S.x2), m: X2_SECS / 60 }) : tl('boost.x2.idle', { t: hours(X2_SECS) }));
  put($('x2-need'), 'textContent', gemsLeft(X2_COST));
  put($('b-x2'), 'innerHTML', '<img src="assets/ui_gem.png" alt="">' + X2_COST);
  put($('b-x2'), 'disabled', S.gems < X2_COST);
  put($('warp-txt'), 'textContent', tl('boost.warp.hour', { v: money(chainRate() * WARP_SECS) }));
  var warpDay = warpsLeft() > 0;
  put($('warp-need'), 'textContent', warpDay ? gemsLeft(WARP_COST) : tl('ads.tomorrow'));
  put($('b-warp'), 'innerHTML', '<img src="assets/ui_gem.png" alt="">' + WARP_COST);
  put($('b-warp'), 'disabled', S.gems < WARP_COST || !warpDay);
  var morning = fmtClock(SHUT[1] * 60);
  put($('night-txt'), 'textContent', pv('night') ? tl('boost.night.perk') : S.ot ? tl('boost.night.on', { t: morning }) : shut() ? tl('boost.night.shut', { t: morning }) :
    tl('boost.night.day', { a: fmtClock(SHUT[0] * 60), b: morning }));
  put($('night-need'), 'textContent', shut() ? gemsLeft(NIGHT.gems) : '');
  put($('b-night'), 'innerHTML', '<img src="assets/ui_gem.png" alt="">' + NIGHT.gems);
  put($('b-night'), 'disabled', !shut() || S.gems < NIGHT.gems || nightAd());
  put($('call-txt'), 'textContent', S.call > 0 ? tl('boost.call.ready_in', { t: clock2(S.call) }) : tl('boost.call.brings', { n: CALL.cool / 60 }));
  put($('call-need'), 'textContent', rush ? tl('boost.call.rush_on') : shut() ? tl('boost.call.closed') : S.call > 0 ? gemsLeft(CALL.gems) : '');
  put($('b-call'), 'innerHTML', S.call > 0 ? '<img src="assets/ui_gem.png" alt="">' + CALL.gems : tl('boost.call.btn'));
  put($('b-call'), 'disabled', !!rush || shut() || (S.call > 0 && S.gems < CALL.gems) || !!(watching && watching.k === 'rush'));
  put($('reg-txt'), 'textContent', tl('boost.regs', { a: regOwned(), b: REGS.length, pct: Math.round((regMul() - 1) * 100) }));
  paintAds();
}

// the income multiplier of store n of the chain, or of the one that would open next
function storeMul(n) {
  return Math.round((S.cs[n - 1] ? S.cs[n - 1].m : nextType().mul) * 100) / 100;
}

function perkDue() {
  return PERKS.some(function (p) { return perkCost(p.id) && perkCost(p.id) <= S.rep; });
}

// what a perk is worth at level l, in words
function perkFx(id, l) {
  var v = PK[id].val[l];
  switch (id) {
    case 'open': return v[1] ? tl('perk.fx.open2', { a: BZ.produce.name, x: v[0], b: BZ.bakery.name, y: v[1] }) : tl('perk.fx.open1', { dept: BZ.produce.name, n: v[0] });
    case 'cash': return v ? money(v) : tl('perk.fx.base');
    case 'cheap': return v ? tl('perk.fx.off', { n: Math.round(v * 100) }) : tl('perk.fx.full');
    case 'pace': return v < 1 ? tl('perk.fx.quicker', { n: Math.round((1 - v) * 100) }) : tl('perk.fx.normal');
    case 'away': return tl('common.h', { n: MAX_AWAY / 3600 + headTop() + v });
    case 'rush': return tl('common.sec', { n: RUSH.secs + v });
    case 'night': return v ? tl('perk.fx.night_open') : tl('perk.fx.night_closed', { a: fmtClock(SHUT[0] * 60), b: fmtClock(SHUT[1] * 60) });
    case 'sales': return 'x' + v;
  }
  return v ? tl('common.gems_plus', { n: v }) : tl('perk.fx.base');
}

var PERK_IC = {
  open: '<path d="M4 10v10h16V10" fill="#f0c040"/><path d="M2.5 10 5 4h14l2.5 6z" fill="#c4432f"/><path d="M9 20v-6h6v6" fill="#fff"/>',
  cash: '<circle cx="12" cy="12" r="9" fill="#f0c040"/><circle cx="12" cy="12" r="5.5" fill="none" stroke-width="1.4"/><path d="M12 9v6" stroke-width="1.6"/>',
  cheap: '<path d="M3 12V4h8l10 10-8 8z" fill="#4f9a40"/><circle cx="7.5" cy="8.5" r="1.6" fill="#fff"/>',
  pace: '<circle cx="12" cy="13.5" r="8" fill="#fff"/><path d="M12 13.5V8.5M10 3h4M12 3v2.5M12 13.5l3.5 2" fill="none"/>',
  away: '<rect x="4" y="5" width="16" height="15" rx="2" fill="#fff"/><path d="M4 10h16M8 3v4M16 3v4" fill="none"/>',
  night: '<circle cx="12" cy="12" r="9" fill="#2d3a63"/><path d="M12 6.5V12l3.5 2.5" fill="none" stroke="#fff"/>',
  rush: '<path d="M13.5 2 5 13.5h6L9.5 22 19 9.5h-6z" fill="#f0c040"/>',
  sales: '<path d="M12 20.5S3.5 15.5 3.5 9.5a4.5 4.5 0 0 1 8.5-2 4.5 4.5 0 0 1 8.5 2c0 6-8.5 11-8.5 11z" fill="#e0647a"/>',
  gems: '<path d="M6 3h12l4 6-10 12L2 9z" fill="#5fc4ee"/><path d="M2 9h20M9 3l-2 6 5 12 5-12-2-6" fill="none" stroke-width="1.2"/>',
  medal: '<path d="M7 2l3 7M17 2l-3 7" fill="none" stroke="#c4432f" stroke-width="3.2"/><circle cx="12" cy="15" r="6.5" fill="#f0c040"/><path d="M12 11.5l1.1 2.3 2.5.3-1.8 1.7.5 2.5-2.3-1.2-2.3 1.2.5-2.5-1.8-1.7 2.5-.3z" fill="#fff" stroke-width="0.8"/>'
};

function icon(id, cls) {
  return '<svg class="' + (cls || 'pk') + '" viewBox="0 0 24 24" fill="none" stroke="#3b2a1e" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' + PERK_IC[id] + '</svg>';
}

function paintPerks() {
  $('perks').innerHTML = PERKS.map(function (p) {
    var l = S.pk[p.id] || 0;
    var c = perkCost(p.id);
    var pips = '';
    for (var i = 0; i < p.cost.length; i++) pips += '<u' + (i < l ? ' class="on"' : '') + '></u>';
    return '<div class="perk"><div class="ph">' + icon(p.id) + '<div><b>' + p.name + '</b><div class="pips">' + pips + '</div></div></div><span>' + tl(c ? 'perk.line.next' : 'perk.line.max', { what: p.what, now: perkFx(p.id, l), next: c ? perkFx(p.id, l + 1) : '' }) + '</span>' +
      (c ? '<button type="button" class="btn" data-p="' + p.id + '"' + (c > S.rep ? ' disabled' : '') + '>' + tl('perk.cost', { n: c }) + '</button>' : '<em>' + tl('perk.maxed') + '</em>') + '</div>';
  }).join('');
}

// the stores of the chain, each a button that shows it: its income, how much is open and whether it is closed
function paintChain() {
  var html = '';
  S.cs.forEach(function (r, i) {
    var here = i === S.cur;
    var inc = here ? rate() : storeRate(i) * (S.x2 > 0 ? 2 : 1);
    var open = atStore(i, opened);
    var ready = i === S.cs.length - 1 && S.cur !== i && canMove();
    html += '<button type="button" class="crow' + (here ? ' here' : '') + '"' + (here ? ' aria-current="true"' : '') + ' data-i="' + i + '"><b>' +
      (here ? '<span aria-hidden="true">✓</span> ' : '') + tl('hud.store', { n: i + 1 }) + '</b><span>' + (shut() ? tl('hud.closed') : tl('hud.rate', { v: money(inc) })) +
      '</span><small>' + tl('sell.open_depts', { a: open, b: TY[r.t].depts.length }) + (ready ? ' · ' + tl('sell.ready') : '') + '</small></button>';
  });
  put($('chain-list'), 'innerHTML', html);
}

// shows store i without leaving the page
function showStore(i) {
  if (i === S.cur || !S.cs[i]) return;
  view(i);
  afterLoad();
  // the floor was rebuilt: a rush and a gift that go on are shown again in this store
  if (rush) View.rush(rush.kind);
  if (gift) {
    View.giftOff();
    View.gift(gift.kind, gift.jack);
  }
  save();
}

// the sign, the star ring and what the move pays, from the newest store; painted again when a perk takes reputation. They
// show only while the newest store is the one on screen, since that is the store the next one comes from
function paintSell() {
  paintChain();
  var last = S.cur === nStores() - 1;
  ['sell-art', 'sell-txt', 'sell-rep', 'sell-keep', 'sell-ok'].forEach(function (id) { $(id).hidden = !last; });
  if (!last) return;
  var r = rating();
  var g = gate();
  var ok = canMove();
  var got = Math.min(r, g);
  var circ = 2 * Math.PI * 36;
  var stars = '';
  [[34, 28], [262, 22], [22, 66], [276, 62]].forEach(function (q) {
    stars += '<polygon transform="translate(' + q[0] + ' ' + q[1] + ')" points="0,-7 2,-2.4 6.7,-2.2 3.2,1 4.1,5.7 0,3.2 -4.1,5.7 -3.2,1 -6.7,-2.2 -2,-2.4" fill="#f0c040"/>';
  });
  if (!moreTypes()) {
    $('sell-txt').innerHTML = '<div class="srows"><span>' + tl('sell.done') + '</span></div>';
    $('sell-rep').hidden = $('sell-keep').hidden = $('sell-ok').hidden = $('sell-art').hidden = true;
    return;
  }
  $('sell-art').innerHTML = '<svg viewBox="0 0 300 110" aria-hidden="true"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd4ff"/>' +
    '<stop offset="1" stop-color="#f6ecd2"/></linearGradient></defs><rect width="300" height="110" fill="url(#sky)"/><rect y="94" width="300" height="16" fill="#4f9a40"/>' + stars +
    '<rect x="96" y="60" width="9" height="40" fill="#6a5640"/><rect x="195" y="60" width="9" height="40" fill="#6a5640"/>' +
    '<rect x="64" y="12" width="172" height="64" rx="10" fill="#c4432f" stroke="#3b2a1e" stroke-width="3"/><rect x="71" y="19" width="158" height="50" rx="6" fill="none" stroke="#fff" stroke-width="2"/>' +
    '<text x="150" y="37" text-anchor="middle" fill="#fff" font-size="12" font-weight="800" letter-spacing="3">' + tl('sell.sign') + '</text>' +
    '<text x="150" y="64" text-anchor="middle" fill="#fff" font-size="29" font-weight="800">' + (nStores() + 1) + '</text></svg>';
  $('sell-txt').innerHTML = '<div class="sring"><svg viewBox="0 0 88 88" aria-hidden="true"><circle cx="44" cy="44" r="36" fill="none" stroke="#ead9ae" stroke-width="9"/>' +
    '<circle cx="44" cy="44" r="36" fill="none" stroke="' + (ok ? '#4f9a40' : '#f0c040') + '" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + (circ * got / g).toFixed(1) + ' ' + circ.toFixed(1) +
    '" transform="rotate(-90 44 44)"/></svg><div><b>' + got + '/' + g + '</b><span>' + tl('sell.stars') + '</span></div></div><div class="srows">' +
    '<span>' + tl('sell.open_depts', { a: opened(), b: kind().depts.length }) + '</span>' + (nextType().test ? '' : '<span>' + tl('sell.income', { a: storeMul(S.cur + 1), b: storeMul(nStores() + 1) }) + '</span>') +
    '<span class="' + (ok ? 'go' : '') + '">' + (ok ? tl('sell.ready') : tl('sell.reach', { n: g })) + (r > g ? ' ' + tl('sell.extra', { n: r - g }) : '') + '</span></div>';
  $('sell-rep').innerHTML = icon('medal', 'big') + '<div><b>+' + repGain() + '</b><span>' + tl('sell.rep_for_move') + '</span></div><small>' + tl('sell.rep_have', { n: S.rep }) + '</small>';
  $('sell-ok').classList.toggle('ready', ok);
}

function openSell() {
  $('sell-ok').dataset.armed = '';
  var ok = canMove();
  $('sell').querySelector('.box').setAttribute('aria-label', tl('tab.new_store'));
  paintSell();
  paintPerks();
  var keep = [['coin', tl('sell.lose.cash')], ['ui_gem', tl('common.gems', { n: short(S.gems) })], ['ui_star', tl('sell.keep.rep')], ['ui_goal', tl('sell.keep.goals')], ['ui_bolt', tl('sell.keep.boosts')]];
  var lose = [['@open', tl('sell.lose.depts')], ['@cheap', tl('sell.lose.places')], ['ui_star', tl('sell.lose.stars')]];
  var list = function (a) {
    return a.map(function (x) {
      return '<li>' + (x[0][0] === '@' ? icon(x[0].slice(1), 'mini') : '<img src="assets/' + x[0] + '.png" alt="">') + x[1] + '</li>';
    }).join('');
  };
  $('sell-keep').innerHTML = '<div class="keep"><h4>' + tl('sell.you_keep') + '</h4><ul>' + list(keep) + '</ul></div><div class="lose"><h4>' + tl('sell.starts_again') + '</h4><ul>' + list(lose) + '</ul></div>';
  $('sell-ok').textContent = ok ? tl('sell.move', { n: nStores() + 1 }) : tl('sell.see');
  $('sell-ok').classList.toggle('alt', !ok);
  $('sell').hidden = false;
  // the box and the store list are laid out only now, so they are put back to the top after showing
  $('sell').querySelector('.box').scrollTop = 0;
  $('chain-list').scrollTop = 0;
}

// a regular whose feat got done arrives with a card banner; the whole set gets one more
function checkRegs() {
  var got = feats();
  if (!got.length) return;
  want('regs');
  var all = regOwned() === REGS.length;
  sfx('card');
  buzz('success');
  banner(got.length === 1 ? '<b>' + tl('regs.new', { name: got[0].name }) + '</b><small>' + tl('regs.new.line', { n: Math.round(REGC.sales * 100) }) + '</small>' :
    '<b>' + tl('regs.new_many', { n: got.length }) + '</b><small>' + tl(got.length > 2 ? 'regs.names_more' : 'regs.names2', { a: got[0].name, b: got[1].name, n: got.length - 2 }) + '</small>', 0);
  if (all) banner('<b>' + tl('regs.all') + '</b><small>' + tl('regs.all.line', { n: Math.round(REGC.set * 100) }) + '</small>', 0, true);
  if (!$('regs').hidden) paintRegs();
  save();
}

// how far a feat has got: a count for a small goal, else a share
function regProg(r) {
  var v = Math.min(r.n, REGV[r.id]());
  return r.n === 1 ? '' : r.n <= 20 ? Math.floor(v) + '/' + r.n : tl('common.pct', { n: Math.floor(v / r.n * 100) });
}

// the regulars met, with a portrait and the feat for each one still to come
function paintRegs() {
  var n = regOwned();
  $('regs-txt').textContent = tl(tk('regs.intro'), { a: n, b: REGS.length, pct: Math.round((regMul() - 1) * 100), each: Math.round(REGC.sales * 100), set: Math.round(REGC.set * 100) });
  $('reg-list').innerHTML = REGS.map(function (r, i) {
    var met = S.rg.o[r.id];
    return '<div class="offer reg' + (met ? '' : ' lock') + '"><img src="' + View.regIcon(i) + '" alt=""><div><b>' + (met ? r.name : tl('regs.unknown')) + '</b>' +
      '<span>' + (met ? r.line : regProg(r) ? tl('regs.feat_prog', { feat: r.feat, v: regProg(r) }) : r.feat) + '</span></div></div>';
  }).join('');
}

// an achievement reached arrives with a card banner; a first look at an old save gets one summary
function checkAch() {
  var got = achieve();
  if (!got.length) return;
  var gems = 0;
  got.forEach(function (a) { gems += ACH_TIER[a.t].gems; });
  var a = got[0];
  sfx('card');
  buzz('success');
  banner(got.length === 1 ? '<b>' + a.name + '</b><small>' + tl(ACH_TIER[a.t].sales ? 'ach.badge_sales' : 'ach.badge', { tier: ACH_TIER[a.t].name, n: gems, pct: ACH_TIER[a.t].sales * 100 }) + '</small>' :
    '<b>' + tl('ach.many', { n: got.length }) + '</b><small>' + tl('ach.many.line', { n: gems }) + '</small>', 0, got.some(function (g) { return g.t === 2; }));
  if (!$('ach').hidden) paintAch();
  if (!$('look').hidden) paintLook();
  save();
}

function paintAch() {
  var n = 0;
  ACHS.forEach(function (a) { if (achDone(a)) n++; });
  $('ach-txt').textContent = tl('ach.intro', { a: n, b: ACHS.length, now: Math.round((achMul() - 1) * 100), max: Math.round(ACH_CAP * 100) });
  $('ach-list').innerHTML = ACHS.map(function (a) {
    var done = achDone(a);
    var t = ACH_TIER[a.t];
    var v = Math.min(a.n, achVal(a));
    return '<div class="offer ach t' + a.t + (done ? '' : ' lock') + '"><u class="badge"><img src="assets/ui_star.png" alt=""></u><div><b>' + a.name + ' <i>' + t.name + '</i></b>' +
      '<span>' + a.text + '</span><em class="bar"><u style="width:' + v / a.n * 100 + '%"></u></em>' +
      '<span>' + tl(t.sales ? 'ach.reward_sales' : 'ach.reward', { prog: done ? tl('ach.earned') : a.n <= 100 ? tl('common.x_of_y', { a: Math.floor(v), b: a.n }) : tl('common.pct', { n: Math.floor(v / a.n * 100) }), n: t.gems, pct: t.sales * 100 }) + '</span></div></div>';
  }).join('');
}

function paintLook() {
  $('look-txt').textContent = tl('look.intro', { n: short(S.gems) });
  $('look-list').innerHTML = LOOKS.map(function (l) {
    var st = lookState(l.id);
    var need = l.store ? tl('look.need_store', { n: l.store }) : l.ach ? tl('look.need_ach', { name: ACHS.filter(function (a) { return a.id === l.ach; })[0].name }) : '';
    var btn = st === 'on' ? '<button type="button" class="btn" disabled>' + tl('look.in_use') + '</button>' :
      st === 'lock' ? '<button type="button" class="btn" disabled>' + tl('common.locked') + '</button>' :
      '<button type="button" class="btn" data-l="' + l.id + '"' + (st === 'buy' && S.gems < l.gems ? ' disabled' : '') + '>' + (st === 'buy' ? '<img src="assets/ui_gem.png" alt="">' + l.gems : tl('look.use')) + '</button>';
    return '<div class="offer look' + (st === 'lock' ? ' lock' : '') + '"><u class="sw" style="background:linear-gradient(135deg,' + l.sign.bg[0] + ' 50%,' + l.sign.edge + ' 50%)"></u><div><b>' + l.name + '</b><span>' + l.text + '</span>' +
      (st === 'lock' ? '<span class="need">' + need + '</span>' : '') + '</div>' + btn + '</div>';
  }).join('');
}

function setSound() {
  $('m-snd').textContent = tl(snd ? 'menu.sound_on' : 'menu.sound_off');
  $('m-buzz').textContent = tl(vib ? 'menu.vibration_on' : 'menu.vibration_off');
  $('m-remind').textContent = tl(remindOn ? 'menu.remind_on' : 'menu.remind_off');
  $('m-remind-note').hidden = !(remindOn && remindDenied);
}

function afterLoad() {
  saleAvg = 0;
  goalHold = -1;
  goalUntil = 0;
  closeCard(true);
  closeSheet(true);
  typeTexts();
  orderList();
  View.refresh();
  View.focusNow();
  updateBest();
  updateGoals();
}

function wire() {
  $('card-x').addEventListener('click', closeCard);
  $('gdots').addEventListener('click', function () {
    var gs = goals();
    goalHold = (pickGoal(gs) + 1) % gs.length;
    goalUntil = Date.now() + 10000;
    sfx('tap');
    updateGoals();
  });
  $('t-biz').addEventListener('click', function () {
    openSheet();
  });
  $('sheet-x').addEventListener('click', function () {
    closeSheet();
  });
  $('t-boost').addEventListener('click', function () {
    paintBoost();
    $('boost').hidden = false;
  });
  $('boost-x').addEventListener('click', function () { $('boost').hidden = true; });
  $('b-reg').addEventListener('click', function () {
    sfx('card');
    paintRegs();
    $('regs').hidden = false;
  });
  $('regs-x').addEventListener('click', function () { $('regs').hidden = true; });
  $('ach-x').addEventListener('click', function () { $('ach').hidden = true; });
  $('notices-x').addEventListener('click', function () { $('notices').hidden = true; });
  $('m-notices').addEventListener('click', function () {
    $('menu').hidden = true;
    $('notices').hidden = false;
  });
  $('look-x').addEventListener('click', function () { $('look').hidden = true; });
  $('look-list').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    var id = b && b.dataset.l;
    if (!id || !setLook(id)) return;
    View.look();
    sfx('done');
    buzz('success');
    paintLook();
    save();
  });
  $('sell-look').addEventListener('click', function () {
    paintLook();
    $('look').hidden = false;
  });
  $('m-look').addEventListener('click', function () {
    $('menu').hidden = true;
    paintLook();
    $('look').hidden = false;
  });
  $('m-ach').addEventListener('click', function () {
    $('menu').hidden = true;
    paintAch();
    $('ach').hidden = false;
  });
  $('b-x2').addEventListener('click', function () {
    if (!buyX2()) return;
    sfx('done');
    banner('<b>' + tl('banner.double_income') + '</b><small>' + tl('banner.double_income.line', { t: clock2(S.x2) }) + '</small>', 0, false, true);
    nudge();
  });
  $('b-warp').addEventListener('click', function () {
    var v = warp();
    if (!v) return;
    var c = centerOf($('b-warp'));
    popAt(plus(money(v)), c.x, c.y, 'big');
    flyCoins(c.x, c.y, 8);
    sfx('mile');
    nudge();
  });
  function nightGems() {
    if (!openTonight()) return;
    sfx('done');
    buzz('success');
    tonightOpen();
  }
  $('b-night').addEventListener('click', nightGems);
  $('intro-gems').addEventListener('click', nightGems);
  $('intro-ad').addEventListener('click', function () { watch('night', function () { adGive('night'); }); });
  $('intro-x').addEventListener('click', function () { $('intro').hidden = true; });
  $('b-call').addEventListener('click', function () {
    if (!(S.call > 0 ? callRushGems() : callRush())) return;
    $('boost').hidden = true;
    nudge();
  });
  $('call').addEventListener('click', function () {
    if (S.call > 0) {
      paintBoost();
      $('boost').hidden = false;
    } else callRush();
  });
  $('t-daily').addEventListener('click', openDaily);
  $('daily-x').addEventListener('click', function () { $('daily').hidden = true; });
  $('remind-x').addEventListener('click', function () { $('remind').hidden = true; });
  $('remind-ok').addEventListener('click', function () {
    $('remind').hidden = true;
    try { localStorage.setItem(REMIND_ASKED_KEY, '1'); } catch (e) {}
    tell({ cmd: 'ask' });
  });
  $('daily-ok').addEventListener('click', function () {
    var c = centerOf($('daily-ok'));
    var r = claimDaily();
    if (!r) return;
    if (r.cash) {
      popAt(plus(money(r.cash)), c.x, c.y, 'big');
      flyCoins(c.x, c.y, 8);
    }
    if (r.gems) flyGems(c.x, c.y, Math.min(8, r.gems));
    sfx('done');
    buzz('success');
    $('daily').hidden = true;
    nudge();
    updateGoals();
  });
  $('t-sell').addEventListener('click', openSell);
  $('chain-list').addEventListener('click', function (e) {
    var b = e.target.closest('.crow');
    if (!b) return;
    sfx('tap');
    $('sell-ok').dataset.armed = '';
    showStore(+b.dataset.i);
    $('sell').hidden = true;
  });
  $('sell-x').addEventListener('click', function () {
    $('sell').hidden = true;
    $('sell-ok').dataset.armed = '';
    offerStarter();
  });
  $('perks').addEventListener('click', function (e) {
    var id = e.target.dataset && e.target.dataset.p;
    if (!id || !buyPerk(id)) return;
    sfx('done');
    buzz('success');
    paintPerks();
    paintSell();
    nudge();
  });
  $('sell-ok').addEventListener('click', function () {
    var b = $('sell-ok');
    if (!canMove()) {
      $('sell').hidden = true;
      openSheet();
      return;
    }
    if (!b.dataset.armed) {
      b.dataset.armed = '1';
      b.textContent = tl('sell.tap_again');
      setTimeout(function () {
        b.dataset.armed = '';
        if (!$('sell').hidden) openSell();
      }, 3000);
      return;
    }
    b.dataset.armed = '';
    var rep = repGain();
    var moved = move();
    $('sell').hidden = true;
    if (!moved) return;
    afterLoad();
    sfx('mile');
    buzz('success');
    moveParty(rep);
    nudge();
  });
  $('gear').addEventListener('click', function () {
    setSound();
    if (window.APPVER) {
      $('m-ver').textContent = tl('menu.version', { v: APPVER.v, b: APPVER.b });
      $('m-ver').hidden = false;
    }
    $('menu').hidden = false;
  });
  $('m-ok').addEventListener('click', function () {
    sfx('tap');
    $('menu').hidden = true;
  });
  $('m-snd').addEventListener('click', function () {
    snd = !snd;
    try {
      localStorage.setItem(SND_KEY, snd ? '1' : '0');
    } catch (e) {}
    wake();
    ambience();
    musicSync();
    setSound();
  });
  $('m-buzz').addEventListener('click', function () {
    vib = !vib;
    try {
      localStorage.setItem(BUZZ_KEY, vib ? '1' : '0');
    } catch (e) {}
    setSound();
    buzz();
  });
  $('m-remind').addEventListener('click', function () {
    remindOn = !remindOn;
    try {
      localStorage.setItem(REMIND_KEY, remindOn ? '1' : '0');
    } catch (e) {}
    if (!remindOn) tell({ cmd: 'set', list: [] });
    setSound();
  });
  $('m-reset').addEventListener('click', function () {
    $('menu').hidden = true;
    $('erase').hidden = false;
  });
  $('erase-x').addEventListener('click', function () {
    $('erase').hidden = true;
    $('menu').hidden = false;
  });
  $('erase-yes').addEventListener('click', function () {
    reset();
    speed = 1;
    dailyAsked = -1;
    afterLoad();
    cloudPut(true);
    $('erase').hidden = true;
    $('menu').hidden = true;
  });
  if (window.TESTER) wireTest();
  $('away-ok').addEventListener('click', function () { takeAway(false, 'away-ok'); });
  $('away-x2').addEventListener('click', function () { takeAway(true, 'away-x2'); });
  // WebKit only lets audio start from some events, so listen to all of them
  document.addEventListener('pointerup', wake);
  document.addEventListener('touchend', wake);
  document.addEventListener('click', wake);
  window.addEventListener('resize', fitInsets);
  var hiddenAt = 0;
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      if (ac) ac.suspend();
      if (sweep) sweep.redo = true;
      musicSync();
      save();
      cloudPut();
      tell({ cmd: 'set', list: remindOn ? reminders() : [] });
      if (!hiddenAt) hiddenAt = clock();
      cloudTook = false;
      return;
    }
    askOther();
    musicSync();
    if (claimNeeded) cloudMaybeClaim();
    if (!hiddenAt) return;
    // the game waits for the server time, so the time away comes from two server answers
    cloudBack();
    timeWait(function () {
      cloudAfter(function () {
        // left again before the cloud answered: the next return does it all
        if (document.hidden) return;
        cloudApply();
        var sec = (clock() - hiddenAt) / 1000;
        hiddenAt = 0;
        lastTick = performance.now();
        // a copy taken meanwhile already paid the time since it was saved
        if (sec > 60 && !cloudTook) {
          var a = away(sec);
          if (showAway(a)) updateBest();
        }
      });
    });
  });
}

// the test menu exists only in tester builds: five taps on the menu title show it
var SWEEP = [64, 128, 256, 400];
var SWEEP_SECS = 600;
var sweep = null;

function wireTest() {
  var box = document.createElement('div');
  box.id = 'test';
  box.hidden = true;
  box.innerHTML =
    '<div class="row" id="t-speed"><button type="button" data-s="1" class="btn alt">x1</button><button type="button" data-s="10" class="btn alt">x10</button><button type="button" data-s="100" class="btn alt">x100</button></div>' +
    '<div class="row"><button type="button" id="t-hour" class="btn alt">+1 h income</button><button type="button" id="t-gems" class="btn alt">+100 gems</button></div>' +
    '<button type="button" id="t-free" class="btn alt"></button>' +
    '<button type="button" id="t-goals" class="btn alt">Finish goals</button>' +
    '<button type="button" id="t-fill" class="btn alt">Fill store</button>' +
    '<button type="button" id="t-sweep" class="btn alt">Figure pool sweep</button>' +
    '<button type="button" id="t-adid" class="btn alt">Ad test id</button>' +
    '<pre id="t-out" class="small" hidden></pre>';
  $('m-reset').parentNode.insertBefore(box, $('m-reset'));
  $('m-title').addEventListener('click', function () {
    if (++testTaps >= 5) box.hidden = false;
  });
  [].forEach.call(box.querySelectorAll('#t-speed button'), function (b) {
    b.addEventListener('click', function () {
      speed = +b.dataset.s;
      paintSpeed();
    });
  });
  $('t-hour').addEventListener('click', function () {
    testIncome(1);
    nudge();
  });
  $('t-gems').addEventListener('click', function () {
    S.gems += 100;
    nudge();
  });
  $('t-free').addEventListener('click', function () {
    free = !free;
    setFree(free);
    try {
      localStorage.setItem(FREE_KEY, free ? '1' : '0');
    } catch (e) {}
    paintFree();
    nudge();
  });
  $('t-goals').addEventListener('click', function () {
    finishGoals();
    updateGoals();
  });
  $('t-fill').addEventListener('click', function () {
    fillStore();
    View.refresh();
    nudge();
  });
  $('t-sweep').addEventListener('click', startSweep);
  $('t-adid').addEventListener('click', function () {
    if (native()) post({ cmd: 'adId' });
    else testAdId('');
  });
  paintFree();
  paintSpeed();
}

function testOut(text) {
  var o = $('t-out');
  if (!o) return;
  o.hidden = false;
  o.textContent = text;
}

function testAdId(id) {
  testOut('Ad test id: ' + (id || 'none'));
}

// each pool size runs for a set time at normal speed; the table shows frames per second, the income rate the HUD shows,
// what the store really earned per minute, earned over shown, and shoppers served per minute. A step that was in the
// background starts over, since the away income and the frame gap would skew it
function startSweep() {
  if (sweep) return;
  speed = 1;
  paintSpeed();
  sweep = { i: 0, rows: [] };
  sweepStart(performance.now());
}

function sweepStart(t) {
  View.pool(SWEEP[sweep.i]);
  sweep.t = t;
  sweep.frames = 0;
  sweep.open = 0;
  sweep.srv = S.st.srv - offServedN;
  sweep.all = S.all - offEarned;
  sweep.earned = 0;
  sweep.served = 0;
  sweep.shown = 0;
  sweep.last = t;
  sweep.said = -1;
  sweep.redo = false;
}

function sweepFrame(t) {
  if (sweep.redo) return sweepStart(t);
  // closed time is left out of every figure, so each pool size is measured over open time only
  if (!shut()) {
    sweep.frames++;
    sweep.open += (t - sweep.last) / 1000;
    sweep.shown += rate() * (t - sweep.last) / 1000;
    sweep.earned += S.all - offEarned - sweep.all;
    sweep.served += S.st.srv - offServedN - sweep.srv;
  }
  sweep.all = S.all - offEarned;
  sweep.srv = S.st.srv - offServedN;
  sweep.last = t;
  var secs = sweep.open;
  if (secs < SWEEP_SECS) {
    var left = Math.ceil(SWEEP_SECS - secs);
    if (left !== sweep.said) {
      sweep.said = left;
      testOut('Pool ' + SWEEP[sweep.i] + ': ' + left + ' s left\n' + sweep.rows.join('\n'));
    }
    return;
  }
  var earned = sweep.earned;
  sweep.rows.push(SWEEP[sweep.i] + ' figures: ' + (sweep.frames / secs).toFixed(1) + ' fps, ' +
    short(sweep.shown * 60 / secs) + ' shown/min, ' + short(earned * 60 / secs) + ' earned/min, ' +
    (sweep.shown > 0 ? (earned / sweep.shown).toFixed(2) : '-') + ' earned/shown, ' +
    (sweep.served * 60 / secs).toFixed(1) + ' served/min');
  if (++sweep.i < SWEEP.length) return sweepStart(t);
  testOut(sweep.rows.join('\n'));
  View.pool(64);
  sweep = null;
}

function paintFree() {
  $('t-free').textContent = 'Unlimited money: ' + (free ? 'on' : 'off');
}

function paintSpeed() {
  [].forEach.call(document.querySelectorAll('#t-speed button'), function (b) { b.classList.toggle('on', +b.dataset.s === speed); });
}

// a tapped gift pays cash, now and then gems or a minute of x2
function collectGift() {
  var r = takeGift();
  if (!r) return;
  var at = View.giftTaken() || { x: innerWidth / 2, y: innerHeight / 2 };
  ring(at.x, at.y);
  if (r.x2) {
    popAt(r.x2 < 60 ? tl('common.x2_s', { n: r.x2 }) : tl('common.x2_min', { t: hours(r.x2) }), at.x, at.y - 20, 'big');
    bumpEl('x2');
  } else if (r.gems) {
    popAt(tl('common.gems_plus', { n: r.gems }), at.x, at.y - 20, 'big gem');
    flyGems(at.x, at.y, r.gems);
  } else {
    popAt(plus(money(r.cash)), at.x, at.y - 20, 'big');
    flyCoins(at.x, at.y, r.jack ? 16 : 8);
  }
  sfx('gift');
  if (r.jack) {
    sfx('gems');
    banner('<b>' + tl('banner.jackpot') + '</b><small>' + (r.x2 ? tl('common.income_x2_min', { t: hours(r.x2) }) : plus(money(r.cash))) + '</small>', 0, true);
  }
  buzz('success');
  nudge();
}

// a tap on a till in a rush serves its front shopper a little sooner. Taps less than a second apart build a combo that
// shows over the till, sounds a little higher with each tap and adds to the head start
var rc = 0;
var rcAt = 0;
var rcTimer = 0;

function tapTill(i) {
  var now = performance.now();
  var n = now - rcAt < 1000 ? rc + 1 : 1;
  if (!rushTap(i, n)) return;
  rc = n;
  rcAt = now;
  var at = View.tillScreen(i);
  var el = $('rcombo');
  clearTimeout(rcTimer);
  if (at) ring(at.x, at.y);
  if (n < 2) {
    el.hidden = true;
    if (at) popAt(tl('hud.faster'), at.x, at.y - 24, 'small');
  } else if (at) {
    el.textContent = 'x' + n;
    el.style.left = at.x + 'px';
    el.style.top = at.y - 44 + 'px';
    el.style.fontSize = Math.min(40, 20 + n * 2) + 'px';
    el.hidden = false;
    el.style.animation = 'none';
    void el.offsetWidth;
    el.style.animation = '';
    rcTimer = setTimeout(function () { el.hidden = true; }, 1000);
  }
  if (at && n % 5 === 0) flyCoins(at.x, at.y, 3);
  sfx('tap', 1.5 * Math.pow(1.0595, Math.min(n - 1, 12)));
  buzz(n % 5 === 0 ? 'medium' : 'light');
}

function onPerkEvent(ev, o) {
  if (ev === 'gift') {
    View.gift(o.kind, o.jack);
    want('gifts');
  }
  else if (ev === 'giftgone') View.giftLeaves();
  else if (ev === 'rush') {
    View.rush(o.kind);
    want('rush');
    banner('<b>' + tl(tk(o.kind === 'bus' ? 'banner.bus' : 'banner.flash')) + '</b><small>' + tl(tk(o.kind === 'bus' ? 'banner.bus.line' : 'banner.flash.line')) + '</small>', 0, false, false, { live: function () { return !!rush; } });
    sfx(buf.rush ? 'rush' : 'done');
    buzz('medium');
  } else if (ev === 'rushend') {
    View.rushEnd();
    banner('<b>' + tl('banner.rush_over', { v: money(o.extra) }) + '</b>', 0.3);
    sfx('done');
  } else if (ev === 'close') {
    want('night');
    banner('<b>' + tl('banner.close') + '</b><small>' + tl(tk('banner.close.line'), { t: fmtClock(SHUT[1] * 60) }) + '</small>', 0);
    sfx('done');
  } else if (ev === 'open') {
    banner('<b>' + tl('banner.open') + '</b><small>' + tl(tk('banner.open.line')) + '</small>', 0);
    sfx('done');
  } else {
    View.giftOff();
    View.rushEnd();
  }
}

// a tapped regular tips a few seconds of income
function tapReg(h) {
  var v = tipReg(h.c);
  if (!v) return;
  ring(h.x, h.y);
  var vip = h.c.reg === 'vip';
  popAt(vip ? tl(tk('hud.vip_tip')) : RG[h.c.reg].name, h.x, h.y - 46, 'small');
  popAt(plus(money(v)), h.x, h.y - 20, 'big');
  flyCoins(h.x, h.y, vip ? 14 : 5);
  if (h.c.gems) flyGems(h.x, h.y, h.c.gems);
  sfx('gift', 1.25, 0.7);
  if (vip) sfx('coins');
  buzz('medium');
  nudge();
}

function onTap(h) {
  wake();
  if (h.kind === 'gift') collectGift();
  else if (h.kind === 'reg') tapReg(h);
  else if (h.kind === 'till') tapTill(h.i);
  else if (h.kind === 'biz') showCard(h.id);
  else if (sheetOpen) closeSheet();
  else closeCard();
}

function loop(t) {
  requestAnimationFrame(loop);
  if (timeHeld || cloudHeld()) {
    lastTick = t;
    return;
  }
  var dt = Math.min(1, (t - lastTick) / 1000);
  if (sweep) sweepFrame(t);
  tick(dt);
  S.st.t += dt;
  topUp();
  lastTick = t;
  if (t - bestAt > 250) {
    bestAt = t;
    updateBest();
    updateGoals();
    updateDeals();
    checkRegs();
    checkAch();
    pumpIntro();
    paintNight();
    autoDaily();
    autoAsk();
    autoRate();
    updateMeters();
    if (!$('stats').hidden) paintStats();
    updateHint();
    ambVol();
    fitInsets();
    hold = !started() || !!cardId || sheetOpen || veilUp();
  }
  View.draw(t);
  updateHud();
  updateOpen();
}

function closeVeil(v) {
  var x = $(CLOSE[v.id]);
  if (x) x.click();
  else v.hidden = true;
}

// the panel on top: the last open veil, else the upgrades sheet, else a card. False when nothing can close.
// The away box only answers true: it has to be collected, and closing it would drop the double offer.
// The needs-internet, cloud lookup and taken-over cards go away by themselves, so Back must not quit under them
function closeTop() {
  // they sit on top by z-index, not by order in the page, so they are checked before the last veil
  if (!$('net').hidden || !$('find').hidden || !$('taken').hidden) return true;
  var v = document.querySelectorAll('.veil:not([hidden])');
  if (v.length) {
    v = v[v.length - 1];
    if (v.id === 'away') return true;
    if (!CLOSE[v.id]) return false;
    closeVeil(v);
    return true;
  }
  if (sheetOpen) closeSheet();
  else if (cardId) closeCard();
  else return false;
  return true;
}

// true when something between the touch and the panel is scrolled down, so a pull down belongs to it
function scrolled(t, root) {
  for (var n = t; n && n !== document; n = n.parentNode) {
    if (n.scrollTop > 0) return true;
    if (n === root) break;
  }
  return false;
}

function panelOf(t) {
  if (!t.closest || t.closest('input[type=range]')) return null;
  var box = t.closest('.veil .box');
  if (box) {
    var v = box.parentNode;
    return CLOSE[v.id] ? { el: box, done: function () { closeVeil(v); } } : null;
  }
  if (t.closest('#sheet')) return { el: $('sheet'), done: closeSheet };
  if (t.closest('#card')) return { el: $('card'), done: closeCard };
  return null;
}

function dragPanel(d, y) {
  d.el.style.transition = 'none';
  d.el.style.transform = 'translateY(' + Math.max(0, y) + 'px)';
}

function dragEnd(d, dy, ms) {
  var el = d.el;
  var go = dy > 110 || dy > 40 && dy / ms > 0.6;
  el.style.transition = 'transform 0.18s ease-out';
  el.style.transform = go ? 'translateY(' + innerHeight + 'px)' : '';
  setTimeout(function () {
    el.style.transition = '';
    el.style.transform = '';
    dragging = false;
    if (go) d.done();
    fitInsets();
  }, 190);
}

// panels are dialogs named by their heading: focus moves in when one opens and back to what opened it when it closes,
// and while a veil is up the screen behind it is out of reach
function overFlow(box) {
  var more = box.scrollHeight - box.clientHeight;
  var last = box.lastElementChild;
  box.classList.toggle('over', more > 1);
  // the closing button floats only when the panel runs well past it, else it would sit on the last rows
  box.classList.toggle('float', !!last && last.classList.contains('btn') && more > last.offsetHeight + 23);
}

function overAll() {
  [].forEach.call(document.querySelectorAll('.veil:not([hidden]) > .box'), overFlow);
}

function wireDialogs() {
  var behind = ['top', 'bottom', 'sheet', 'tags'].map($);
  var ids = 0;
  var opener = {};
  // buttons that show only a price or a count are read with the heading of the tile they sit in
  function nameBtns(p) {
    [].forEach.call(p.querySelectorAll('.offer .btn, .feat .btn, .hero .btn, .tile .btn, .perk .btn, .mrow .btn'), function (b) {
      if (b.hasAttribute('aria-labelledby') || b.hasAttribute('aria-label')) return;
      var c = b.closest('.offer, .feat, .hero, .tile, .perk, .mrow');
      var h = c.querySelector(c.classList.contains('mrow') ? 'span' : 'h3, b');
      if (!h) return;
      h.id = h.id || 'hd' + ++ids;
      b.id = b.id || 'hb' + ++ids;
      b.setAttribute('aria-labelledby', h.id + ' ' + b.id);
    });
  }
  function dialog(p, box, label) {
    box.setAttribute('role', 'dialog');
    if (label) {
      label.id = label.id || p.id + '-t';
      box.setAttribute('aria-labelledby', label.id);
    }
    var open = !p.hidden;
    var from = null;
    new MutationObserver(function () {
      nameBtns(p);
      if (p.classList.contains('veil')) overFlow(box);
      if (p.hidden === !open) return;
      open = !p.hidden;
      behind.forEach(function (e) { e.inert = veilUp(); });
      if (open) {
        var at = document.activeElement;
        var hp = at.closest('.veil, #sheet');
        // coming back from a panel that was opened from this one keeps this one's own opener
        if (hp && hp.hidden && opener[hp.id] && p.contains(opener[hp.id]) && opener[p.id]) at = opener[p.id];
        from = at;
        opener[p.id] = from;
        box.tabIndex = -1;
        box.focus({ preventScroll: true });
      } else {
        // a panel opened from another one that has since closed hands focus back to that one's opener
        var to = from;
        for (var n = 0; to && to.closest('[hidden]') && n < 4; n++) {
          var up = to.closest('.veil, #sheet');
          to = up && up !== p ? opener[up.id] : null;
        }
        // inert and the hidden tab bar clear after this task
        setTimeout(function () {
          var now = document.activeElement;
          if (now !== document.body && !now.closest('[hidden]')) return;
          if (to && to !== document.body && to.isConnected && !to.closest('[hidden], [inert]')) to.focus({ preventScroll: true });
        }, 0);
      }
    }).observe(p, { attributes: true, attributeFilter: ['hidden'], childList: p.classList.contains('veil'), subtree: p.classList.contains('veil') });
  }
  [].forEach.call(document.querySelectorAll('.veil'), function (v) {
    var box = v.querySelector('.box');
    box.setAttribute('aria-modal', 'true');
    dialog(v, box, v.id === 'sell' ? null : box.querySelector('h2, p'));
    nameBtns(v);
  });
  dialog($('sheet'), $('sheet'), $('sheet-head').querySelector('b'));
  dialog($('card'), $('card'), null);
  behind.forEach(function (e) { e.inert = veilUp(); });
  window.addEventListener('resize', overAll);
  window.addEventListener('orientationchange', overAll);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && closeTop()) e.preventDefault();
  });
}

function wireClose() {
  // a tap on the dark backdrop, outside the box; a box that just opened ignores the tap that may be meant for the game
  var shownAt = {};
  [].forEach.call(document.querySelectorAll('.veil'), function (v) {
    new MutationObserver(function () {
      if (!v.hidden) shownAt[v.id] = Date.now();
    }).observe(v, { attributes: true, attributeFilter: ['hidden'] });
  });
  // a box that opens by itself can open under a finger that is already on its way down: those taps are dropped
  var SELF = ['intro', 'daily', 'away', 'pack', 'remind'];
  document.addEventListener('click', function (e) {
    var v = e.target.closest && e.target.closest('.veil');
    if (v && SELF.indexOf(v.id) >= 0 && Date.now() - (shownAt[v.id] || 0) < 400) {
      e.stopPropagation();
      e.preventDefault();
    }
  }, true);
  document.addEventListener('click', function (e) {
    var v = e.target;
    if (v.classList && v.classList.contains('veil') && CLOSE[v.id] && Date.now() - (shownAt[v.id] || 0) > 400) closeVeil(v);
  });
  var d = null;
  var edge = null;
  document.addEventListener('touchstart', function (e) {
    var t = e.touches[0];
    d = null;
    edge = null;
    if (e.touches.length !== 1) return;
    // a swipe that starts on the 3D view pans the camera
    var rtl = I18N.rtl;
    if (IOS && (rtl ? t.clientX >= innerWidth - 24 : t.clientX <= 24) && !e.target.closest('#view, #tags')) edge = { x: t.clientX, y: t.clientY };
    var p = panelOf(e.target);
    if (p && !scrolled(e.target, p.el)) d = { el: p.el, done: p.done, x: t.clientX, y: t.clientY, at: Date.now(), on: false, dy: 0 };
  }, { passive: true });
  document.addEventListener('touchmove', function (e) {
    if (!edge) return;
    var t = e.touches[0];
    var ex = I18N.rtl ? edge.x - t.clientX : t.clientX - edge.x;
    if (Math.abs(t.clientY - edge.y) > ex) edge = null;
    else if (ex > 70) {
      edge = null;
      d = null;
      closeTop();
    }
  }, { passive: true });
  // not passive, so the page does not scroll under a drag; only the panels listen
  var move = function (e) {
    if (!d) return;
    var t = e.touches[0];
    var dx = t.clientX - d.x;
    var dy = t.clientY - d.y;
    if (!d.on) {
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) || dy < -8) {
        d = null;
        return;
      }
      if (dy <= 8) return;
      d.on = true;
      dragging = true;
    }
    d.dy = dy;
    if (e.cancelable) e.preventDefault();
    dragPanel(d, dy - 8);
  };
  ['sheet', 'card'].forEach(function (id) { $(id).addEventListener('touchmove', move, { passive: false }); });
  [].forEach.call(document.querySelectorAll('.veil'), function (v) { v.addEventListener('touchmove', move, { passive: false }); });
  var drop = function () {
    edge = null;
    if (d && d.on) dragEnd(d, d.dy - 8, Math.max(1, Date.now() - d.at));
    d = null;
  };
  document.addEventListener('touchend', drop);
  document.addEventListener('touchcancel', drop);
}

function start() {
  applyText();
  try {
    snd = localStorage.getItem(SND_KEY) !== '0';
    vib = localStorage.getItem(BUZZ_KEY) !== '0';
    remindOn = localStorage.getItem(REMIND_KEY) !== '0';
    remindDenied = localStorage.getItem(REMIND_DENIED_KEY) === '1';
    rateWant = localStorage.getItem(RATED_KEY) === 'want';
    if (window.TESTER) free = localStorage.getItem(FREE_KEY) === '1';
    else localStorage.removeItem(FREE_KEY);
    hinted = JSON.parse(localStorage.getItem(HINT_KEY)) || {};
    localStorage.removeItem(OLD_RADIO_KEY);
    var mx = JSON.parse(localStorage.getItem(MIXER_KEY)) || {};
    if (+mx.mus >= 0 && +mx.mus <= 1) lvl.mus = +mx.mus;
    if (+mx.amb >= 0 && +mx.amb <= 1) lvl.amb = +mx.amb;
    if (+mx.fx >= 0 && +mx.fx <= 1) lvl.fx = +mx.fx;
  } catch (e) {}
  timeWait(launch);
}

// runs on the first server time answer: no save is made or read before it
function launch() {
  cloudLook(begin);
}

function begin(fromCloud) {
  var gone = load();
  if (blocked) {
    loadFail(tl('save.newer'));
    return;
  }
  onSaveFail = function () { banner('<b>' + tl('save.failed') + '</b>', 0); };
  zoneCheck();
  View.init($('view'), onTap);
  buildList();
  buildGoals();
  paintSpeed();
  wire();
  wireShop();
  wireLangs();
  fitWire();
  wireSound();
  wireClose();
  wireDialogs();
  buildStats();
  shopStart();
  setFree(free);
  $('stars').addEventListener('click', openSell);
  $('mtoast').addEventListener('click', hideToast);
  $('warn').addEventListener('click', openStats);
  $('t-stats').addEventListener('click', openStats);
  $('stats-x').addEventListener('click', function () { $('stats').hidden = true; });
  onShopper = onSale;
  onPerk = onPerkEvent;
  onYesterday = function (g, x) {
    banner('<b>' + tl('banner.yesterday', { n: g }) + '</b>' + (x ? '<small>' + tl('common.income_x2_min', { t: hours(x) }) + '</small>' : ''), 0);
  };
  onMission = function (m) {
    want('missions');
    banner('<b>' + tl('banner.mission_done') + '</b><small>' + missionText(m) + '</small>', 0);
    sfx('done');
  };
  var wait = setInterval(function () {
    if (!View.ready()) return;
    clearInterval(wait);
    typeTexts();
    orderList();
    View.refresh();
    if (rush) View.rush(rush.kind);
    updateBest();
    View.focusNow();
    updateGoals();
    if (cloudTaken) {
      showAway(cloudAway);
      banner('<b>' + tl('cloud.loaded') + '</b><small>' + tl('cloud.loaded_note') + '</small>', 0);
    } else if (!cloudShown) {
      showAway(gone);
      if (fromCloud) banner('<b>' + tl('cloud.loaded') + '</b><small>' + tl('cloud.back_note') + '</small>', 0);
    }
    lastTick = performance.now();
    requestAnimationFrame(loop);
    setInterval(function () { if (!timeHeld && !cloudHeld() && !document.hidden) save(); }, 5000);
  }, 50);
}

start();
