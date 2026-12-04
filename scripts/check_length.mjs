// The names of pieces, departments and items are drawn on pills and signs that cut off long text. This lists the texts of the
// pet emporium that run past the limit in each language (node scripts/check_length.mjs [code...], exit 1 when any does).
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const LIMIT = { piece: 26, dept: 22, item: 24, sign: 30, board: 16 };
const load = code => {
  const ctx = { LANG: {} };
  vm.runInNewContext(fs.readFileSync(path.join(root, 'lang', code + '.js'), 'utf8'), ctx);
  return ctx.LANG[code];
};
const en = load('en');
const mine = k => /^piece\.hn_/.test(k) && !base.has(k) || /^(dept|item)\.(petfood|ptoys|fish|small|cats|dogs|beds|groom)/.test(k) || /^(sign\.p_|board\.p_)/.test(k)
  || /^piece\.hn_/.test(k) && !baseToy.has(k) || /^(dept|item)\.(plush|bricks|figures|games|cars|trains|marble|party)/.test(k) || /^(sign\.t_|board\.t_)/.test(k)
  || /^piece\.hn_/.test(k) && !baseSports.has(k) || /^(dept|item)\.(camp|angler|golf|skate|trail|paddle|cooler|winter)/.test(k) || /^(sign\.s_|board\.s_)/.test(k)
  || /^piece\.hn_/.test(k) && !baseHome.has(k) || /^(dept|item)\.(sofa|bed|dine|desk|nurs|mtex|mware|wh)(\.|$)/.test(k) || /^(sign\.w_|board\.w_)/.test(k);
const base = new Set(JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'fixtures', 'piece-keys-before-pet.json'), 'utf8')));
const baseToy = new Set(JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'fixtures', 'piece-keys-before-toy.json'), 'utf8')));
const baseSports = new Set(JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'fixtures', 'piece-keys-before-sports.json'), 'utf8')));
const baseHome = new Set(JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'fixtures', 'piece-keys-before-home.json'), 'utf8')));
const codes = process.argv.length > 2 ? process.argv.slice(2) : fs.readdirSync(path.join(root, 'lang')).map(f => f.replace('.js', '')).filter(c => c !== 'en');
// the signs cut text by what is drawn, so a letter with its marks counts once (Thai, Devanagari and the other Indic scripts)
const seg = new Intl.Segmenter();
const size = s => [...seg.segment(s)].length;
let bad = 0;
for (const code of codes) {
  const t = load(code);
  for (const k of Object.keys(en)) {
    if (!mine(k) || typeof t[k] !== 'string') continue;
    const kind = k.split('.')[0].replace(/^piece$/, 'piece');
    const lines = t[k].split('\n');
    const lim = LIMIT[kind] || 26;
    const per = kind === 'board' || kind === 'sign' ? lines.some(l => size(l) > lim) : size(t[k]) > lim;
    if (per) {
      bad++;
      console.log(code + ' ' + k + ' (' + size(t[k]) + '): ' + t[k]);
    }
  }
}
console.log(bad ? bad + ' texts too long' : 'lengths ok');
process.exit(bad ? 1 : 0);
