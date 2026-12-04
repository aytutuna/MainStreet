// Loads the game with each store type built first (a save whose store on screen is that type, then a reload), lets it draw for a few
// seconds and fails on any page error, the way a player coming back to a later store would meet it. Needs Chrome and playwright-core:
//   node scripts/check_boot.mjs [type...]      (PLAYWRIGHT_CORE and CHROME override the default places; skips when they are missing)
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const core = process.env.PLAYWRIGHT_CORE || 'C:/Users/aytu_/Desktop/gitlib/Judge/node_modules/playwright-core';
const chrome = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
if (!fs.existsSync(core) || !fs.existsSync(chrome)) {
  console.log('boot check skipped: no playwright-core or Chrome here');
  process.exit(0);
}
const { chromium } = createRequire(import.meta.url)(core);
const types = process.argv.length > 2 ? process.argv.slice(2) : ['super', 'diner', 'hardware', 'auto', 'pet', 'toy', 'sports', 'holiday', 'home'];
const MIME = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.woff2': 'font/woff2', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg' };
const server = http.createServer((q, r) => {
  const p = decodeURIComponent(q.url.split('?')[0]) === '/' ? '/index.html' : decodeURIComponent(q.url.split('?')[0]);
  fs.readFile(path.join(root, p), (e, d) => {
    if (e) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' });
    r.end(d);
  });
}).listen(0, '127.0.0.1');
await new Promise(r => server.on('listening', r));
const url = 'http://127.0.0.1:' + server.address().port + '/?rig';
const browser = await chromium.launch({ executablePath: chrome, headless: true, args: ['--enable-gpu', '--ignore-gpu-blocklist'] });
let failed = false;
for (const type of types) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errs = [];
  page.on('pageerror', e => errs.push(e.message.slice(0, 200)));
  await page.goto(url);
  await page.waitForFunction(() => window.View && View.ready(), null, { timeout: 120000 });
  await page.evaluate(t => { S.cash = 1e30; if (t !== 'super') openStore(TY[t]); S.cash = 1e12; save(); }, type);
  await page.reload();
  await page.waitForFunction(() => window.View && View.ready(), null, { timeout: 120000 });
  await page.waitForTimeout(4000);
  const cur = await page.evaluate(() => S.cs[S.cur].t);
  if (cur !== type) { console.error('FAIL: ' + type + ': came back as ' + cur); failed = true; }
  if (errs.length) { console.error('FAIL: ' + type + ' built first: ' + errs.length + ' page errors, first: ' + errs[0]); failed = true; }
  await page.close();
}
await browser.close();
server.close();
if (failed) process.exit(1);
console.log('boot ok: ' + types.join(', '));
