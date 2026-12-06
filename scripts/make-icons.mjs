// Makes the emergency app icons (src/assets/emergency/*.png; the output is committed).
// A red tile with the BetterTabaco logo and a large "SOS", drawn as SVG and rendered by an
// installed Chrome or Edge through the DevTools Protocol (Node 22+, no packages).
// Also makes the profile picture (src/assets/brand/profile.svg, profile-1024.png, profile-400.png),
// the site's home-screen icon (apple-touch-icon.png) and the social card for shared links (social.png).
// Run after the logo changes: node scripts/make-icons.mjs
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { LOGO_VB, LOGO_D } from '../src/icons.mjs';
const OUT = new URL('../src/assets/emergency/', import.meta.url);
const CHROME = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
]
  .filter(Boolean)
  .find(p => fs.existsSync(p));
if (!CHROME) {
  console.error('No Chrome, Chromium or Edge found. Set CHROME=/path/to/browser.');
  process.exit(2);
}

// One icon in a 100×100 box. Maskable icons fill the square and keep everything inside the
// central safe zone (a circle 80% wide), so launchers can crop them to any shape.
const [, , lw, lh] = LOGO_VB.split(' ').map(Number);
const svg = maskable => {
  const pad = maskable ? 0 : 4,
    r = maskable ? 0 : 20,
    k = maskable ? 0.78 : 1;
  const W = 58 * k,
    H = (W * lh) / lw,
    x = 50 - W / 2,
    y = 50 - 31 * k;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%">
<rect x="${pad}" y="${pad}" width="${100 - 2 * pad}" height="${100 - 2 * pad}" rx="${r}" fill="#b00020"/>
<svg x="${x}" y="${y}" width="${W}" height="${H}" viewBox="${LOGO_VB}"><path fill="#fff" d="${LOGO_D}"/></svg>
<text x="50" y="${50 + 30 * k}" text-anchor="middle" font-family="Arial Black,Arial,Helvetica,sans-serif" font-weight="900" font-size="${27 * k}" letter-spacing="${1 * k}" fill="#fff">SOS</text></svg>`;
};
const ICONS = [
  ['icon-180', 180],
  ['icon-192', 192],
  ['icon-512', 512],
  ['icon-maskable-512', 512, true],
];

// Profile picture (GitHub organization, social media): the white logo on the site's blue
// gradient, kept inside the central circle because most sites crop avatars to a circle.
const BRAND = new URL('../src/assets/brand/', import.meta.url);
export const profileSvg = () => {
  const W = 74,
    H = (W * lh) / lw,
    x = 50 - W / 2,
    y = 50 - H / 2 - 1;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0032a0"/><stop offset=".55" stop-color="#003d82"/><stop offset="1" stop-color="#0b4fd9"/></linearGradient></defs>
<rect width="100" height="100" fill="url(#g)"/>
<svg x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${W}" height="${H.toFixed(2)}" viewBox="${LOGO_VB}"><path fill="#fff" d="${LOGO_D}"/></svg></svg>`;
};

// Social card (Open Graph image, 1200×630): shown when a page is shared on Facebook, Messenger,
// X and the like. Same blue as the hero; the Figtree font is embedded so the text renders here.
const FONT = fs
  .readFileSync(new URL('../src/assets/fonts/figtree.woff2', import.meta.url))
  .toString('base64');
export const socialHtml = () => {
  const H = 150,
    W = (H * lw) / lh;
  return `<style>@font-face{font-family:F;src:url(data:font/woff2;base64,${FONT}) format('woff2');font-weight:300 900}
.c{box-sizing:border-box;width:1200px;height:630px;padding:84px 96px;display:flex;flex-direction:column;justify-content:center;gap:28px;color:#fff;font-family:F,sans-serif;
background:linear-gradient(135deg,#0032a0 0%,#003d82 55%,#0b4fd9 100%)}
.t{display:flex;align-items:center;gap:36px;font-size:104px;font-weight:800;letter-spacing:-.02em;line-height:1}
.d{font-size:44px;font-weight:600;line-height:1.25;max-width:960px}
.u{font-size:30px;font-weight:600;color:#cfe0ff}</style>
<div class="c"><div class="t"><svg width="${W.toFixed(1)}" height="${H}" viewBox="${LOGO_VB}"><path fill="#fff" d="${LOGO_D}"/></svg>BetterTabaco</div>
<div class="d">Tabaco City, Albay: services, emergency hotlines, officials and public data, with sources.</div>
<div class="u">bettertabaco.org · Unofficial, volunteer-run</div></div>`;
};

const port = 9800 + Math.floor(Math.random() * 100),
  prof = fs.mkdtempSync(path.join(os.tmpdir(), 'bt-icons-'));
const ch = spawn(
  CHROME,
  [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${prof}`,
    '--no-first-run',
    '--hide-scrollbars',
    'about:blank',
  ],
  { stdio: 'ignore' },
);
const sleep = ms => new Promise(r => setTimeout(r, ms));
let tabs;
for (let i = 0; i < 40 && !tabs; i++) {
  try {
    tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
  } catch {
    await sleep(250);
  }
}
const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise(r => (ws.onopen = r));
let id = 0;
const pend = {};
ws.onmessage = m => {
  const d = JSON.parse(m.data);
  if (pend[d.id]) {
    pend[d.id](d.result);
    delete pend[d.id];
  }
};
const send = (method, params = {}) =>
  new Promise(r => {
    pend[++id] = r;
    ws.send(JSON.stringify({ id, method, params }));
  });
await send('Page.enable');
await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
fs.writeFileSync(new URL('profile.svg', BRAND), profileSvg() + '\n');
const JOBS = [
  ...ICONS.map(([n, size, m]) => [new URL(`${n}.png`, OUT), size, svg(m)]),
  [new URL('profile-1024.png', BRAND), 1024, profileSvg()],
  [new URL('profile-400.png', BRAND), 400, profileSvg()],
  [new URL('apple-touch-icon.png', BRAND), 180, profileSvg()],
  [new URL('social.png', BRAND), [1200, 630], socialHtml()],
];
for (const [file, sz, art] of JOBS) {
  const [w, h] = [sz].flat().length === 2 ? sz : [sz, sz];
  await send('Emulation.setDeviceMetricsOverride', {
    width: w,
    height: h,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await send('Page.navigate', {
    url:
      'data:text/html;base64,' +
      Buffer.from(
        `<!doctype html><meta charset="utf-8"><style>html,body{margin:0;height:100%;background:transparent}</style>${art}`,
      ).toString('base64'),
  });
  await sleep(600);
  const { data } = await send('Page.captureScreenshot', {
    format: 'png',
    clip: { x: 0, y: 0, width: w, height: h, scale: 1 },
  });
  fs.writeFileSync(file, Buffer.from(data, 'base64'));
  console.log(file.pathname.split('/').slice(-2).join('/'), w, h);
}
ws.close();
ch.kill();
process.exit(0);
