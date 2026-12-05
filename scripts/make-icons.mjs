// Makes the emergency app icons (src/assets/emergency/*.png; the output is committed).
// A red tile with the BetterTabaco logo and a large "SOS", drawn as SVG and rendered by an
// installed Chrome or Edge through the DevTools Protocol (Node 22+, no packages).
// Run after the logo changes: node scripts/make-icons.mjs
import { spawn } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { LOGO_VB, LOGO_D } from '../src/icons.mjs';
const OUT = new URL('../src/assets/emergency/', import.meta.url);
const CHROME = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].filter(Boolean).find(p => fs.existsSync(p));
if (!CHROME) { console.error('No Chrome, Chromium or Edge found. Set CHROME=/path/to/browser.'); process.exit(2); }

// One icon in a 100×100 box. Maskable icons fill the square and keep everything inside the
// central safe zone (a circle 80% wide), so launchers can crop them to any shape.
const [, , lw, lh] = LOGO_VB.split(' ').map(Number);
const svg = maskable => {
  const pad = maskable ? 0 : 4, r = maskable ? 0 : 20, k = maskable ? 0.78 : 1;
  const W = 58 * k, H = W * lh / lw, x = 50 - W / 2, y = 50 - 31 * k;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%">
<rect x="${pad}" y="${pad}" width="${100 - 2 * pad}" height="${100 - 2 * pad}" rx="${r}" fill="#b00020"/>
<svg x="${x}" y="${y}" width="${W}" height="${H}" viewBox="${LOGO_VB}"><path fill="#fff" d="${LOGO_D}"/></svg>
<text x="50" y="${50 + 30 * k}" text-anchor="middle" font-family="Arial Black,Arial,Helvetica,sans-serif" font-weight="900" font-size="${27 * k}" letter-spacing="${1 * k}" fill="#fff">SOS</text></svg>`;
};
const ICONS = [['icon-180', 180], ['icon-192', 192], ['icon-512', 512], ['icon-maskable-512', 512, true]];

const port = 9800 + Math.floor(Math.random() * 100), prof = fs.mkdtempSync(path.join(os.tmpdir(), 'bt-icons-'));
const ch = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let tabs; for (let i = 0; i < 40 && !tabs; i++) { try { tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); } catch { await sleep(250); } }
const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pend = {}; ws.onmessage = m => { const d = JSON.parse(m.data); if (pend[d.id]) { pend[d.id](d.result); delete pend[d.id]; } };
const send = (method, params = {}) => new Promise(r => { pend[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
await send('Page.enable');
await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
for (const [name, size, maskable] of ICONS) {
  await send('Emulation.setDeviceMetricsOverride', { width: size, height: size, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: 'data:text/html;base64,' + Buffer.from(`<!doctype html><style>html,body{margin:0;height:100%;background:transparent}</style>${svg(maskable)}`).toString('base64') });
  await sleep(400);
  const { data } = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: size, height: size, scale: 1 } });
  fs.writeFileSync(new URL(`${name}.png`, OUT), Buffer.from(data, 'base64'));
  console.log(`${name}.png`, size, maskable ? '(maskable)' : '');
}
ws.close(); ch.kill(); process.exit(0);
