// Checks language files against lang/en.js.
//   node scripts/check_lang.mjs de fr-CA     check these languages
//   node scripts/check_lang.mjs --all        check every language file
//   --partial                                a missing key is a warning, not an error (work in progress)
// Errors: a key that English does not have, an empty text, placeholders ({name}) that differ from English, a plural that
// does not give exactly the categories the language needs (Intl.PluralRules), a text where English has a plural (or the
// other way round), different <b> tags or line breaks. Exit status 1 when there is an error.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const partial = args.includes('--partial');
const langs = [...fs.readFileSync(path.join(root, 'i18n.js'), 'utf8').match(/var LANGS = (\[[\s\S]*?\n\]);/)[1].matchAll(/^  \['([\w-]+)', '[^']*', '([\w-]+)'/gm)]
  .map(m => ({ code: m[1], locale: m[2] }));

function load(code) {
  const ctx = { LANG: {} };
  vm.runInNewContext(fs.readFileSync(path.join(root, 'lang', code + '.js'), 'utf8'), ctx);
  return ctx.LANG[code];
}

const holes = s => (s.match(/\{\w+\}/g) || []).sort().join(' ');
const tags = s => (s.match(/<\/?\w+>/g) || []).join('');
const breaks = s => s.split('\n').length;
const en = load('en');
// The chain's store types are worded in English until their text is final (P4.8), so all their keys are pending in every language.
// the piece names the other store types had before the pet emporium are still pending in some languages; every newer one is checked
const OLD_HN = new Set(JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'fixtures', 'piece-keys-before-pet.json'), 'utf8')));
const CHAIN_RE = /^(dept\.(grill|fry|soda|pizza|coffee|salad|takeout|dining|hand|paint|oil|batt|lawn|power|tires|storage|plumb|elec|kbath)$|item\.(grill|fry|soda|pizza|coffee|salad|takeout|dining|hand|paint|oil|batt|lawn|power|tires|storage|plumb|elec|kbath)\.|dplace\.|hplace\.|piece\.dn_|sign\.(diner|d_|hardware|h_)|board\.(patio|d_|h_)|staff\.(waiter|server)\.name|staff\.head\.waiter|tag\.no_seat$|[a-z._]+.waiter$)/;

const CHAIN = { test: k => CHAIN_RE.test(k) || /^piece\.hn_/.test(k) && OLD_HN.has(k) };

function check(code) {
  const l = langs.find(x => x.code === code);
  if (!l) return ['unknown language code ' + code];
  const t = load(code);
  if (!t) return [`lang/${code}.js does not set LANG['${code}']`];
  const errors = [];
  const warns = [];
  // a key written twice in one file keeps only the later text, which hides the earlier one
  const first = {};
  fs.readFileSync(path.join(root, 'lang', code + '.js'), 'utf8').split(/\r?\n/).forEach((line, i) => {
    const m = line.match(/^  '([^']+)':/);
    if (!m) return;
    if (first[m[1]] !== undefined) errors.push(`duplicate key ${m[1]} on lines ${first[m[1]]} and ${i + 1}`);
    else first[m[1]] = i + 1;
  });
  const cats = new Intl.PluralRules(l.locale).resolvedOptions().pluralCategories;
  for (const k of Object.keys(t)) if (!(k in en)) errors.push(`extra key ${k}`);
  for (const k of Object.keys(en)) {
    const e = en[k];
    const v = t[k];
    if (v === undefined) { (partial ? warns : errors).push(`missing ${k}`); continue; }
    if (typeof e === 'object') {
      if (typeof v !== 'object') { errors.push(`${k}: needs a plural { ${cats.join(', ')} }`); continue; }
      const have = Object.keys(v);
      for (const c of cats) if (!have.includes(c)) errors.push(`${k}: plural category ${c} missing (this language needs ${cats.join(', ')})`);
      for (const c of have) if (!cats.includes(c)) errors.push(`${k}: plural category ${c} is not used by this language (${cats.join(', ')})`);
      for (const c of have) {
        const s = v[c];
        if (typeof s !== 'string' || !s.trim()) { errors.push(`${k}.${c}: empty`); continue; }
        const want = holes(e.other);
        // a singular form may leave the number out ("one gem" as "a gem")
        const single = ['one', 'two', 'zero'].includes(c) && holes(s) === want.replace(/\{n\}\s?/, '').trim();
        if (holes(s) !== want && !single) errors.push(`${k}.${c}: placeholders "${holes(s)}" differ from English "${want}"`);
        if (tags(s) !== tags(e.other)) errors.push(`${k}.${c}: tags differ from English`);
      }
      continue;
    }
    if (typeof v !== 'string') { errors.push(`${k}: must be a text, not a plural`); continue; }
    if (!v.trim()) { errors.push(`${k}: empty`); continue; }
    if (holes(v) !== holes(e)) errors.push(`${k}: placeholders "${holes(v)}" differ from English "${holes(e)}"`);
    if (tags(v) !== tags(e)) errors.push(`${k}: tags differ from English`);
    if (breaks(v) !== breaks(e)) errors.push(`${k}: line breaks differ from English (${breaks(e)} expected)`);
  }
  return { errors, warns, done: Object.keys(t).length };
}

const codes = args.includes('--all') ? langs.map(l => l.code).filter(c => c !== 'en') : args.filter(a => !a.startsWith('--'));
if (!codes.length) {
  console.log('usage: node scripts/check_lang.mjs <code>... | --all [--partial]');
  process.exit(2);
}
let bad = 0;
for (const code of codes) {
  const r = check(code);
  if (Array.isArray(r)) { console.log(code + ': ' + r.join('; ')); bad++; continue; }
  console.log(`${code}: ${r.done} of ${Object.keys(en).length} keys, ${r.errors.length} errors${r.warns.length ? ', ' + r.warns.length + ' missing' : ''}`);
  for (const e of r.errors.slice(0, 40)) console.log('  ' + e);
  if (r.errors.length > 40) console.log(`  ... ${r.errors.length - 40} more`);
  if (r.errors.length) bad++;
}
// A text that is still English in every language was added without being translated; the per-language check only sees missing keys.
if (args.includes('--all')) {
  const all = codes.map(load);
  const same = Object.keys(en).filter(k => !CHAIN.test(k) && /\p{L}{3}/u.test(JSON.stringify(en[k]).replace(/\{\w+\}/g, ''))
    && !/^(native\.|intro\.|sell\.soon$|boost\.night\.|ads\.night|app\.title$|sign\.p_pet$|reg\.vip\.name$|cloud\.(sign_in|taken_title|taken_line|play_here)$|menu\.remind_(on|off|denied)$)/.test(k) && all.every(t => t && JSON.stringify(t[k]) === JSON.stringify(en[k])));
  for (const k of same) console.log(`untranslated in every language: ${k}`);
  if (same.length) bad++;
}
// A key identical to English in a non-English file is flagged unless it is a proper name, a number, a word that is the
// same in that language (SAME: key -> language codes, * for all) or a known gap (PENDING).
const SAME = new Set(['OK', 'Wi-Fi', 'RevenueCat', 'Google', 'Pixabay', 'Main Street', 'Main Street Idle']);
const NAMES = /^reg\.\w+\.name$/;
const SAME_WORD = {
  'sign.main_street': '*', 'sign.p_pet': '*', 'sign.t_toy': '*', 'sign.t_toy_big': '*', 'dept.groom': 'id ms', 'piece.hn_groomer': 'id ms pl', 'common.min': '*', 'stats.per_min': '*', 'common.h_min': '*',
  // the Trailhead Lodge: words that read the same in these languages
  'dept.golf': 'ca cs da de es-ES es-MX fi fr-FR fr-CA hr hu id it ms nl no pl ro sk sl sv tr vi',
  'dept.skate': 'ca da es-ES es-MX fr-FR fr-CA id it ms no pt-BR pt-PT ro sk sl sv',
  'piece.hn_half_pipe': 'ca el es-ES es-MX fi hr hu id it ms pt-BR pt-PT ro sk sl tr',
  'item.golf.1': 'cs da sk',
  'piece.hn_putting_green': 'cs da hu sk',
  'piece.hn_grind_box': 'cs it',
  'piece.hn_grind_rail': 'cs',
  'fx.per_shopper.sports': 'da no sv',
  'card.per_shopper.sports': 'no sv',
  'sign.s_lodge': '*',
  'sign.s_lodge_big': '*',
  'item.skate.1': 'sl',
  // the home warehouse: words that read the same
  'piece.hn_sofa': 'da de hr id ms no pl vi', 'piece.hn_sideboard': 'de', 'item.sofa.1': 'de',
  'wplace.rest': 'ca da de fr-FR fr-CA nl no ro',
  'place.taxi.it.0': '*', 'ach.tier.bronze': '*', 'ach.tier.gold': '*', 'ach.tier.silver': '*',
  'piece.monitor': '*', 'piece.monster_truck': '*', 'piece.sofa': '*', 'piece.blender': '*', 'piece.sideboard': '*',
  'piece.toaster': '*', 'piece.batteries': '*', 'piece.home_theater': '*', 'piece.recycling': '*',
  'piece.bestsellers': '*', 'piece.canoe': '*',
  'boost.shop': '*', 'shop.title': '*', 'tab.boosts': '*', 'boost.title': '*', 'sell.keep.boosts': '*',
  'menu.support': '*', 'menu.version': '*', 'menu.title': '*', 'hud.menu.aria': '*',
  'tab.stats': '*', 'stats.title': '*', 'tab.upgrades': '*',
  'sell.extra': '*', 'shop.badge_bonus': '*', 'perk.line.max': '*',
  'sign.market': 'cs hr pl sk tr', 'sign.sale': 'de', 'sign.open': 'nl', 'sign.half_off': 'pt-BR',
  'dept.auto': 'de fr-CA fr-FR it nl pt-PT ro', 'dept.pets': 'pt-BR', 'look.rustic.name': 'ro',
  'stats.checkouts.diner': 'da de fr-FR fr-CA sv', 'type.diner': 'da de id ms nl no sv', 'type.super': 'de', 'ach.all2.name': 'de',
  'place.lot': 'fr-FR pl', 'banner.open': 'nl', 'card.open': 'nl', 'goal.open': 'nl'
};
// Texts still in English in these languages, to be translated (key: language codes).
const PENDING = {
  'intro.ok': '*', 'sell.soon': '*',
  'intro.stars.title': '*',
  'intro.stars': '*',
  'intro.gifts.title': '*',
  'intro.gifts': '*',
  'intro.rush.title': '*',
  'intro.rush': '*',
  'intro.vip.title': '*',
  'intro.vip': '*',
  'intro.regs.title': '*',
  'intro.regs': '*',
  'intro.night.title': '*',
  'intro.night': '*',
  'intro.chain.title': '*',
  'intro.chain': '*',
  'intro.perks.title': '*',
  'intro.perks': '*',
  'intro.missions.title': '*',
  'intro.missions': '*',
  'boost.night.title': '*',
  'boost.night.perk': '*',
  'boost.night.on': '*',
  'boost.night.shut': '*',
  'boost.night.day': '*',
  'ads.night': '*',
  'ads.night_note': '*',
  'banner.flash': 'id vi',
  'banner.jackpot': 'cs da de fi hr id it ms nl no pl pt-PT ro sk sl sv tr vi',
  'banner.place_level': 'id',
  'card.items': 'nl',
  'common.claim': 'nl',
  'common.later': 'nl',
  'daily.bonus': 'ca cs da de fi fr-FR fr-CA hr id it ms nl no pl ro sk sl sv tr',
  'dept.auto': 'ms',
  'goal.claim': 'nl',
  'hud.combo': 'nl',
  'hud.rush.flash': 'id vi',
  'perk.cost': 'es-MX id it ms nl pt-BR',
  'perk.fx.base': 'ca es-ES es-MX it pt-BR pt-PT',
  'perk.fx.normal': 'ca da de es-ES es-MX fr-FR fr-CA id no pt-BR pt-PT ro tr',
  'piece.microwave': 'id',
  'product.x2.name': 'da sv',
  'hud.new_store.aria': '*',
  'tab.new_store': '*',
  'sell.lose.cash': '*',
  'sell.lose.depts': '*',
  'sell.lose.places': '*',
  'sell.lose.stars': '*',
  'sell.starts_again': '*',
  'shop.chip_rep': 'es-MX id it ms nl pt-BR',
  'sign.flash_sale': 'id vi',
  'sign.market': 'fi sl',
  'sign.supercenter': 'da el pt-BR',
  'sign.two_for_one': 'da no'
};
const listed = (m, k, code) => m[k] && (m[k] === '*' || m[k].split(' ').includes(code));
let held = 0;
for (const code of codes.filter(c => !Array.isArray(check(c)))) {
  const t = load(code);
  for (const k of Object.keys(en)) {
    const v = JSON.stringify(t[k]);
    if (v !== JSON.stringify(en[k]) || !/\p{L}{3}/u.test(v.replace(/\{\w+\}/g, '')) || SAME.has(en[k]) || NAMES.test(k) || /^(native\.|app\.title$|reg\.vip\.name$|cloud\.sign_in$)/.test(k)) continue;
    if (listed(SAME_WORD, k, code)) continue;
    if (listed(PENDING, k, code) || CHAIN.test(k)) { held++; continue; }
    console.log(`same as English in ${code}: ${k}`);
    bad++;
  }
}
if (held) console.log(`${held} untranslated texts held in PENDING`);
process.exit(bad ? 1 : 0);
