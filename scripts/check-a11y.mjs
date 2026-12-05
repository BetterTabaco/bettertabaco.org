// Accessibility check for every built page: `npm run build && npm run check:a11y`.
// Uses an installed Chrome or Edge through the DevTools Protocol (Node 22+, no packages).
// Checks, in light and dark mode: lang and title, one h1, heading order, one main landmark,
// duplicate ids, broken ARIA references, table captions and headers, form labels, unnamed SVGs,
// positive tabindex, focusable content inside aria-hidden, colour contrast (WCAG AA), target size
// (24 px, WCAG 2.5.8), names of links/buttons/fields from Chrome's accessibility tree, and
// sideways overflow at 320 px (WCAG 1.4.10). Exits 1 if anything is found.
// It can't judge everything: also try the site with a keyboard and a screen reader.
import { spawn } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
const DIST = fileURLToPath(new URL('../dist', import.meta.url));
if (!fs.existsSync(path.join(DIST, 'index.html'))) {
  console.error('Run `npm run build` first.');
  process.exit(2);
}
const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
};
const srv = http
  .createServer((q, r) => {
    let f = path.join(DIST, decodeURIComponent(q.url.split('?')[0]));
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (!fs.existsSync(f)) {
      r.writeHead(404);
      return r.end('nf');
    }
    r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' });
    r.end(fs.readFileSync(f));
  })
  .listen(0, '127.0.0.1');
await new Promise(r => srv.on('listening', r));
const CANDIDATES = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean);
const CHROME = CANDIDATES.find(p => fs.existsSync(p));
if (!CHROME) {
  console.error('No Chrome, Chromium or Edge found. Set CHROME=/path/to/browser.');
  process.exit(2);
}
const port = 9300 + Math.floor(Math.random() * 500),
  base = `http://127.0.0.1:${srv.address().port}`;
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'bt-a11y-'));
const ch = spawn(
  CHROME,
  [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${prof}`,
    '--no-first-run',
    '--window-size=1366,900',
    'about:blank',
  ],
  { stdio: 'ignore' },
);
const sleep = ms => new Promise(r => setTimeout(r, ms));
let tabs;
for (let i = 0; i < 40; i++) {
  try {
    tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
    break;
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
  if (d.id && pend[d.id]) {
    pend[d.id](d);
    delete pend[d.id];
  }
};
const send = (method, params = {}) =>
  new Promise(r => {
    const i = ++id;
    pend[i] = r;
    ws.send(JSON.stringify({ id: i, method, params }));
  });
const ev = async expr => {
  const r = await send('Runtime.evaluate', {
    expression: expr,
    awaitPromise: true,
    returnByValue: true,
  });
  if (r.result?.exceptionDetails)
    return { error: r.result.exceptionDetails.exception?.description };
  return r.result?.result?.value;
};
await send('Page.enable');
await send('Accessibility.enable');

// Every built page: each folder with an index.html, plus 404.html.
const PAGES = ['/404.html'];
(function walk(dir, url) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    if (f.isDirectory() && f.name !== 'assets') walk(path.join(dir, f.name), url + f.name + '/');
    else if (f.name === 'index.html') PAGES.unshift(url);
  }
})(DIST, '/');

const DOM_CHECKS = `(() => {
  const out = [];
  const add = (rule, el, msg) => out.push({ rule, el: el ? (el.outerHTML || '').slice(0, 140) : '', msg });
  const vis = el => { const s = getComputedStyle(el); const r = el.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && (r.width > 0 || r.height > 0) && !el.closest('[hidden]'); };
  if (!document.documentElement.lang) add('lang', null, 'html has no lang');
  if (!document.title.trim()) add('title', null, 'no title');
  const h1 = [...document.querySelectorAll('h1')]; if (h1.length !== 1) add('h1', null, h1.length + ' h1 elements');
  let last = 0; for (const h of document.querySelectorAll('h1,h2,h3,h4,h5,h6')) { if (!vis(h) && !h.closest('[popover]')) continue; const n = +h.tagName[1]; if (last && n > last + 1) add('heading-skip', h, 'h' + last + ' → h' + n); last = n; }
  if (document.querySelectorAll('main').length !== 1) add('landmark', null, document.querySelectorAll('main').length + ' main');
  const ids = {}; for (const el of document.querySelectorAll('[id]')) { ids[el.id] = (ids[el.id] || 0) + 1; } for (const [k, v] of Object.entries(ids)) if (v > 1) add('dup-id', null, k + ' x' + v);
  for (const el of document.querySelectorAll('[aria-labelledby],[aria-describedby],[aria-controls],[popovertarget],label[for],output[for],[aria-activedescendant]')) {
    for (const a of ['aria-labelledby', 'aria-describedby', 'aria-controls', 'popovertarget', 'for']) { const v = el.getAttribute(a); if (!v) continue; for (const ref of v.split(/\\s+/)) if (!document.getElementById(ref)) add('bad-ref', el, a + '=' + ref); }
  }
  for (const t of document.querySelectorAll('table')) { if (!t.querySelector('caption') && !t.getAttribute('aria-label') && !t.getAttribute('aria-labelledby')) add('table-name', t, 'table without caption'); if (!t.querySelector('th')) add('table-th', t, 'table without th'); }
  for (const i of document.querySelectorAll('input,select,textarea')) { if (i.type === 'hidden') continue; const named = i.labels?.length || i.getAttribute('aria-label') || i.getAttribute('aria-labelledby') || i.title; if (!named) add('input-label', i, 'input without label'); }
  for (const s of document.querySelectorAll('svg')) { if (s.getAttribute('aria-hidden') === 'true' || s.closest('[aria-hidden=true]')) continue; const role = s.getAttribute('role'); const name = s.getAttribute('aria-label') || s.getAttribute('aria-labelledby') || s.querySelector('title'); if (!role && !name) add('svg', s, 'svg not hidden and unnamed'); }
  for (const el of document.querySelectorAll('[tabindex]')) if (+el.getAttribute('tabindex') > 0) add('tabindex', el, 'positive tabindex');
  for (const el of document.querySelectorAll('[aria-hidden=true]')) if (el.querySelector('a[href],button,input,[tabindex]:not([tabindex="-1"])')) add('hidden-focusable', el, 'focusable inside aria-hidden');
  // target size (WCAG 2.5.8): buttons/inputs/standalone links at least 24x24
  for (const el of document.querySelectorAll('button,input,select,summary,a[href]')) {
    if (!vis(el)) continue; const r = el.getBoundingClientRect();
    // Note buttons (.q) sit inside a sentence (WCAG 2.5.8 inline exception) and have a 30 px hit area via ::after.
    if (el.classList.contains('q')) continue;
    // Barangay shapes on the map: their size is essential (WCAG 2.5.8 exception), and every one is also a full-size row in the table.
    if (el.closest('.map .brgys')) continue;
    const inline = el.tagName === 'A' && getComputedStyle(el).display === 'inline' && el.closest('p,li,td,dd,small,figcaption,span.src,.src');
    if (!inline && (r.width < 24 || r.height < 24)) add('target-size', el, Math.round(r.width) + 'x' + Math.round(r.height));
  }
  // contrast
  const lum = c => { const m = c.match(/[\\d.]+/g); if (!m) return null; const [r, g, b, a = 1] = m.map(Number); const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return { L: .2126 * f(r) + .7152 * f(g) + .0722 * f(b), a }; };
  const parse = c => { const m = c.match(/[\\d.]+/g); if (!m) return null; const v = m.map(Number); if (c.startsWith('color(')) { v[0] *= 255; v[1] *= 255; v[2] *= 255; } return v; };
  const bgOf = el => { let stack = []; for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.backgroundImage !== 'none' && !s.backgroundImage.startsWith('url')) return { grad: true }; const p = parse(s.backgroundColor); if (p && (p[3] === undefined || p[3] > 0)) { stack.push(p); if (p[3] === undefined || p[3] >= 1) break; } } let base = [255, 255, 255]; const root = getComputedStyle(document.documentElement).colorScheme; for (let i = stack.length - 1; i >= 0; i--) { const [r, g, b, a = 1] = stack[i]; base = [r * a + base[0] * (1 - a), g * a + base[1] * (1 - a), b * a + base[2] * (1 - a)]; } return { c: base }; };
  const seen = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const t = walker.currentNode; if (!t.textContent.trim()) continue; const el = t.parentElement; if (!el || seen.has(el) || !vis(el)) continue; seen.add(el);
    if (el.closest('.sr,[aria-hidden=true],svg,[popover]:not(:popover-open),option')) continue;
    const s = getComputedStyle(el); const fg = parse(s.color); const bg = bgOf(el); if (!fg || bg.grad) continue;
    const a = fg[3] ?? 1; const f = [fg[0] * a + bg.c[0] * (1 - a), fg[1] * a + bg.c[1] * (1 - a), fg[2] * a + bg.c[2] * (1 - a)];
    const L1 = lum('rgb(' + f.join(',') + ')').L, L2 = lum('rgb(' + bg.c.join(',') + ')').L; const ratio = (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05);
    const size = parseFloat(s.fontSize), bold = +s.fontWeight >= 700; const large = size >= 24 || (bold && size >= 18.66);
    if (ratio < (large ? 3 : 4.5)) add('contrast', el, ratio.toFixed(2) + ':1 ' + s.color + ' on rgb(' + bg.c.map(Math.round).join(',') + ') ' + size + 'px');
  }
  return out;
})()`;

const REFLOW = `(() => { const W = document.documentElement.clientWidth; if (document.documentElement.scrollWidth > W + 1) return 'page scrolls sideways'; const e = [...document.querySelectorAll('body *')].find(e => { const r = e.getBoundingClientRect(); return r.width && !e.closest('.tbl-wrap,pre,[hidden],.sr,svg,details:not([open])') && r.right > W + 1; }); return e ? 'clipped: ' + e.tagName.toLowerCase() + (e.className ? '.' + String(e.className).split(' ')[0] : '') : ''; })()`;
const summary = {};
for (const mode of ['light', 'dark']) {
  await send('Emulation.setEmulatedMedia', {
    features: [
      { name: 'prefers-color-scheme', value: mode },
      { name: 'prefers-reduced-motion', value: 'reduce' },
    ],
  });
  for (const p of PAGES) {
    await send('Page.navigate', { url: base + p });
    await sleep(900);
    const dom = await ev(DOM_CHECKS);
    let ax = [];
    if (mode === 'light') {
      const tree = (await send('Accessibility.getFullAXTree')).result?.nodes || [];
      for (const n of tree) {
        const role = n.role?.value,
          name = (n.name?.value || '').trim();
        if (n.ignored) continue;
        if (
          [
            'link',
            'button',
            'textbox',
            'searchbox',
            'combobox',
            'checkbox',
            'img',
            'listbox',
            'navigation',
            'region',
            'complementary',
            'dialog',
          ].includes(role) &&
          !name
        )
          ax.push({ rule: 'ax-no-name', msg: role });
      }
    }
    const items = [
      ...(Array.isArray(dom) ? dom : [{ rule: 'script-error', msg: JSON.stringify(dom) }]),
      ...ax,
    ];
    for (const it of items) {
      const k = `${it.rule} | ${it.msg}`;
      (summary[k] ||= { n: 0, pages: new Set(), mode: new Set(), el: it.el }).n++;
      summary[k].pages.add(p);
      summary[k].mode.add(mode);
    }
  }
}
await send('Emulation.setDeviceMetricsOverride', {
  width: 320,
  height: 800,
  deviceScaleFactor: 1,
  mobile: true,
});
for (const p of PAGES) {
  await send('Page.navigate', { url: base + p });
  await sleep(700);
  const r = await ev(REFLOW);
  if (r) {
    const k = `reflow-320 | ${r}`;
    (summary[k] ||= { n: 0, pages: new Set(), mode: new Set(['light']), el: '' }).n++;
    summary[k].pages.add(p);
  }
}
const rows = Object.entries(summary).sort((a, b) => a[0].localeCompare(b[0]));
for (const [k, v] of rows)
  console.log(
    `${k}  [x${v.n}; ${[...v.mode].join('/')}; ${[...v.pages].slice(0, 4).join(' ')}${v.pages.size > 4 ? ' …' : ''}]\n    ${v.el || ''}`,
  );
console.log(
  rows.length
    ? `
${rows.length} distinct findings on ${PAGES.length} pages`
    : `No findings on ${PAGES.length} pages (light and dark, plus 320 px reflow).`,
);
ws.close();
ch.kill();
srv.close();
setTimeout(() => {
  try {
    fs.rmSync(prof, { recursive: true, force: true });
  } catch {}
  process.exit(rows.length ? 1 : 0);
}, 500);
