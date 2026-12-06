// Shared helper for the browser checks: serves dist/ on a free port and drives an installed
// Chrome, Chromium or Edge through the DevTools Protocol. Node 22+ (global WebSocket), no packages.
import { spawn } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

export const DIST = fileURLToPath(new URL('../../dist', import.meta.url));
const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
};
const CANDIDATES = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean);
export const sleep = ms => new Promise(r => setTimeout(r, ms));

export async function openBrowser() {
  if (!fs.existsSync(path.join(DIST, 'index.html'))) throw new Error('Run `npm run build` first.');
  const CHROME = CANDIDATES.find(p => fs.existsSync(p));
  if (!CHROME) throw new Error('No Chrome, Chromium or Edge found. Set CHROME=/path/to/browser.');
  const srv = http
    .createServer((q, r) => {
      let f = path.join(DIST, decodeURIComponent(q.url.split('?')[0]));
      if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
      if (!fs.existsSync(f)) {
        r.writeHead(404);
        return r.end('not found');
      }
      r.writeHead(200, {
        'content-type': TYPES[path.extname(f)] || 'application/octet-stream',
        'cache-control': 'no-store',
      });
      r.end(fs.readFileSync(f));
    })
    .listen(0, '127.0.0.1');
  await new Promise(r => srv.on('listening', r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  const port = 9300 + Math.floor(Math.random() * 600),
    prof = fs.mkdtempSync(path.join(os.tmpdir(), 'bt-ui-'));
  const ch = spawn(
    CHROME,
    [
      '--headless=new',
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${prof}`,
      '--no-first-run',
      '--hide-scrollbars',
      '--force-prefers-reduced-motion',
      'about:blank',
    ],
    { stdio: 'ignore' },
  );
  // Up to 40 s: a busy CI machine can take more than 15 s to start Chrome.
  let tabs;
  for (let i = 0; i < 160 && !tabs; i++) {
    try {
      tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
    } catch {
      await sleep(250);
    }
  }
  if (!tabs) throw new Error('The browser did not start.');
  const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl);
  await new Promise(r => (ws.onopen = r));
  let id = 0;
  const pend = {};
  ws.onmessage = m => {
    const d = JSON.parse(m.data);
    if (pend[d.id]) {
      pend[d.id](d);
      delete pend[d.id];
    }
  };
  const send = (method, params = {}) =>
    new Promise((ok, no) => {
      pend[++id] = d => (d.error ? no(new Error(`${method}: ${d.error.message}`)) : ok(d.result));
      ws.send(JSON.stringify({ id, method, params }));
    });
  // Runs an expression in the page and returns its value; throws the page's error, if any.
  const ev = async expr => {
    const r = await send('Runtime.evaluate', {
      expression: expr,
      awaitPromise: true,
      returnByValue: true,
    });
    if (r.exceptionDetails)
      throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  await send('Page.enable');
  const errors = [];
  await send('Runtime.enable');
  ws.addEventListener('message', m => {
    const d = JSON.parse(m.data);
    if (d.method === 'Runtime.exceptionThrown')
      errors.push(
        d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text,
      );
  });
  const b = {
    base,
    send,
    ev,
    errors,
    // Opens a page at a given screen size (phone: touch, small screen).
    async goto(p, { width = 1280, height = 900, phone = false } = {}) {
      await send('Emulation.setDeviceMetricsOverride', {
        width,
        height,
        deviceScaleFactor: 1,
        mobile: phone,
      });
      await send('Emulation.setTouchEmulationEnabled', {
        enabled: phone,
        maxTouchPoints: phone ? 5 : 1,
      });
      await send('Page.navigate', { url: base + p });
      for (let i = 0; i < 40; i++) {
        await sleep(100);
        if ((await ev('document.readyState')) === 'complete') break;
      }
      await sleep(250);
      await ev("document.documentElement.style.scrollBehavior = 'auto'");
    },
    // Scrolls an element into the middle of the screen and returns its centre point.
    async centre(sel) {
      return ev(
        `(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) throw new Error('No element ' + ${JSON.stringify(sel)}); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`,
      );
    },
    // A real mouse click or finger tap at a point, as a person would.
    async click([x, y]) {
      for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased'])
        await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
      await sleep(150);
    },
    async tap([x, y]) {
      await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await sleep(250);
    },
    async key(key, code = key) {
      await send('Input.dispatchKeyEvent', {
        type: 'keyDown',
        key,
        code,
        windowsVirtualKeyCode: key === 'Escape' ? 27 : 0,
      });
      await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code });
      await sleep(150);
    },
    async type(sel, text) {
      await ev(
        `(() => { const i = document.querySelector(${JSON.stringify(sel)}); i.focus(); i.value = ''; })()`,
      );
      await send('Input.insertText', { text });
      await sleep(200);
    },
    close() {
      ws.close();
      ch.kill();
      srv.close();
      try {
        fs.rmSync(prof, { recursive: true, force: true });
      } catch {}
    },
  };
  return b;
}
