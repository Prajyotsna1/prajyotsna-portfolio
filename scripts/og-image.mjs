// Draws the link-preview image (public/og.png, 1200×630) that WhatsApp, LinkedIn, Slack and
// others show when someone shares the site. Usage: node scripts/og-image.mjs
// Needs Microsoft Edge or Google Chrome installed, and internet for the Google Fonts.
import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath, pathToFileURL } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'public', 'og.png');

// The pixel character, same as src/lib/dc.ts.
const ROWS = [
  '....OOOOOOOO....', '...OHHHHHHHHO...', '..OHHHHHHHCCHO..', '..OHHHHHHHHHHO..', '.OHHHHSSSSHHHHO.', '.OHHSSSSSSSSHHO.',
  '.OHSSESSSSESSHO.', '.OHSSESSSSESSHO.', '.OHSBSSSSSSBSHO.', '.OHHSSSMMSSSHHO.', '.OHHHSSSSSSHHHO.', '.OHHOOSSSSOOHHO.',
  'OHHOTTTTTTTTOHHO', 'OHHTTTTTTTTTTHHO', '.HOTTTTLLTTTTOH.', '.HOTTTLLLLTTTOH.', '..OSTTTTTTTTSO..', '..OSDDDDDDDDSO..',
  '...OPPPPPPPPO...', '...OPPPOOPPPO...', '...OPPPOOPPPO...', '...OPPO..OPPO...', '...OKKO..OKKO...', '..OKKKO..OKKKO..',
];
const MAP = {
  O: '#1b1452', H: '#2b1b2e', S: '#c98b63', B: '#f08aa8', M: '#8a3b4a', T: '#ff6fb5',
  D: '#c2408a', L: '#fff6ee', C: '#ffe48a', P: '#3b2a9a', K: '#fff6ee', E: '#1b1452',
};
const sprite = ROWS.flatMap((r, y) =>
  [...r].map((k, x) => (MAP[k] ? `<rect x="${x}" y="${y}" width="1.04" height="1.04" fill="${MAP[k]}"/>` : '')),
).join('');

const sky = pathToFileURL(path.join(root, 'public', 'sky', 'sky-night.webp')).href;

const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@700&family=Inter+Tight:wght@500&family=IBM+Plex+Mono:wght@500&display=block" rel="stylesheet">
<style>
*{margin:0;box-sizing:border-box}
html,body{width:1200px;height:630px;overflow:hidden}
body{position:relative;background:
  linear-gradient(rgba(106,79,214,.13) 4px,transparent 4px) 0 0/56px 56px,
  linear-gradient(90deg,rgba(106,79,214,.13) 4px,transparent 4px) 0 0/56px 56px,
  linear-gradient(#2a1e5c,#211763 40%,#1b1452);color:#fff6ee;font-family:'Inter Tight',sans-serif}
.txt{position:absolute;left:80px;top:0;bottom:0;width:620px;display:flex;flex-direction:column;justify-content:center}
.lbl{font:500 21px 'IBM Plex Mono',monospace;letter-spacing:.14em;color:#ffb3d9;text-transform:uppercase}
h1{margin-top:30px;font:700 92px/1.02 'Pixelify Sans',sans-serif;letter-spacing:-.01em;text-shadow:5px 5px 0 #6a4fd6}
h1 em{font-style:normal;color:#ffe48a}
.sub{margin-top:34px;font-size:27px;color:#e7defe}
.card{position:absolute;right:80px;top:65px;width:400px;height:500px;border:4px solid #fff6ee;box-shadow:10px 10px 0 #6a4fd6;overflow:hidden;
  background:url(${sky}) center 30%/cover;image-rendering:pixelated}
.card .ground{position:absolute;left:0;right:0;bottom:0;height:96px;background:#2a1e5c;border-top:6px solid #ffb3d9}
.card .ground::after{content:'';position:absolute;left:0;right:0;top:18px;height:5px;background:#3b2a7a}
.card svg{position:absolute;left:104px;bottom:96px;width:192px;height:288px}
.coin{position:absolute;width:28px;height:28px;background:#ffe48a;box-shadow:0 0 0 4px #1b1452,inset -6px -6px 0 #e8b84a}
.tag{position:absolute;left:50%;bottom:26px;translate:-50% 0;padding:9px 18px;background:#ffe48a;color:#2a1e7a;
  border:4px solid #1b1452;box-shadow:5px 5px 0 #1b1452;font:700 24px 'Pixelify Sans',sans-serif;white-space:nowrap}
.star{position:absolute;color:#ffe48a;font:700 26px 'Pixelify Sans',sans-serif}
</style></head><body>
<div class="txt">
  <p class="lbl">Prajyotsna / Portfolio</p>
  <h1>Websites you<br>can <em>play.</em></h1>
  <p class="sub">Frontend development · UI &amp; UX · Testing</p>
</div>
<div class="card">
  <span class="star" style="left:34px;top:30px">✦</span><span class="star" style="right:40px;top:70px;color:#ffb3d9">✦</span>
  <span class="coin" style="left:60px;top:170px"></span><span class="coin" style="right:64px;top:130px"></span>
  <div class="ground"></div>
  <svg viewBox="0 0 16 24" shape-rendering="crispEdges">${sprite}</svg>
  <span class="tag">▶ PRESS START</span>
</div>
</body></html>`;

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'og-'));
const page = path.join(tmp, 'og.html');
fs.writeFileSync(page, html);

const browsers = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
];
const browser = browsers.find((b) => fs.existsSync(b));
if (!browser) throw new Error('Install Microsoft Edge or Google Chrome to draw the image.');

execFileSync(browser, [
  '--headless=new',
  '--disable-gpu',
  '--hide-scrollbars',
  '--allow-file-access-from-files',
  `--user-data-dir=${path.join(tmp, 'profile')}`,
  '--force-device-scale-factor=1',
  '--window-size=1200,630',
  '--virtual-time-budget=8000',
  `--screenshot=${out}`,
  pathToFileURL(page).href,
]);
fs.rmSync(tmp, { recursive: true, force: true });
console.log('wrote', path.relative(root, out), fs.statSync(out).size, 'bytes');
