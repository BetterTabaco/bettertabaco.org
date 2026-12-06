// Builds the site, then checks the output: every page and link works, nothing printed as
// "undefined", the security headers match the inline script, and the offline files exist.
import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url)),
  DIST = join(ROOT, 'dist');
const walk = d =>
  readdirSync(d).flatMap(f =>
    statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)],
  );
const url = f =>
  '/' +
  relative(DIST, f)
    .split(sep)
    .join('/')
    .replace(/index\.html$/, '');
let pages; // { url: html }
before(() => {
  execFileSync(process.execPath, ['build.mjs'], { cwd: ROOT, stdio: 'pipe' });
  pages = Object.fromEntries(
    walk(DIST)
      .filter(f => f.endsWith('.html'))
      .map(f => [url(f), readFileSync(f, 'utf8')]),
  );
});
const fileFor = u => {
  const f = join(DIST, decodeURIComponent(u));
  return existsSync(f) && statSync(f).isDirectory() ? join(f, 'index.html') : f;
};
const ids = html => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));

test('every main page is built', () => {
  for (const u of [
    '/',
    '/services/',
    '/government/',
    '/legislative/',
    '/barangays/',
    '/statistics/',
    '/budget/',
    '/procurement/',
    '/tourism/',
    '/hazards/',
    '/contact/',
    '/about/',
    '/faq/',
    '/terms/',
    '/emergency/',
    '/fil/',
    '/bcl/',
    '/404.html',
  ])
    assert.ok(pages[u], `missing ${u}`);
});

test('no page shows undefined, NaN or [object Object]', () => {
  for (const [u, html] of Object.entries(pages)) {
    const text = html.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ');
    for (const bad of ['undefined', 'NaN', '[object Object]', '${'])
      assert.ok(!text.includes(bad), `${u} shows "${bad}"`);
    assert.ok(
      !/="(undefined|null|NaN)"/.test(html),
      `${u} has an attribute set to undefined/null/NaN`,
    );
  }
});

test('every page has a title, one h1, a lang and no duplicate ids', () => {
  for (const [u, html] of Object.entries(pages)) {
    assert.match(html, /<html lang="[a-z-]+"/i, `${u} lang`);
    assert.match(html, /<title>[^<]+<\/title>/, `${u} title`);
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `${u} should have one h1`);
    const all = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
    assert.deepEqual(
      all.filter((x, i) => all.indexOf(x) !== i),
      [],
      `${u} duplicate ids`,
    );
  }
});

test('every internal link and asset resolves, including #anchors', () => {
  const broken = [];
  for (const [u, html] of Object.entries(pages)) {
    for (const [, attr, raw] of html.matchAll(/\s(href|src)="([^"]+)"/g)) {
      if (/^(https?:|mailto:|tel:|data:|sms:|javascript:)/.test(raw)) continue;
      const [path, hash] = raw.split('#');
      const target = path
        ? path.startsWith('/')
          ? path
          : new URL(path, 'http://x' + u).pathname
        : u;
      const f = fileFor(target);
      if (!existsSync(f)) {
        broken.push(`${u}: ${attr} ${raw}`);
        continue;
      }
      if (
        hash &&
        f.endsWith('.html') &&
        !ids(readFileSync(f, 'utf8')).has(decodeURIComponent(hash))
      )
        broken.push(`${u}: ${raw} (no such id)`);
    }
  }
  assert.deepEqual(broken, []);
});

test('search index entries point at real pages and anchors', () => {
  const idx = JSON.parse(readFileSync(join(DIST, 'search.json'), 'utf8'));
  assert.ok(idx.length > 100, 'search index looks too small');
  for (const r of idx) {
    assert.ok(r.t && r.u && r.s, `bad entry ${JSON.stringify(r)}`);
    const [path, hash] = r.u.split('#'),
      f = fileFor(path);
    assert.ok(existsSync(f), `search: ${r.u}`);
    if (hash) assert.ok(ids(readFileSync(f, 'utf8')).has(hash), `search: ${r.u} (no such id)`);
  }
});

test('the Content Security Policy allows exactly the inline script', () => {
  const headers = readFileSync(join(DIST, '_headers'), 'utf8');
  const allowed = [...headers.matchAll(/'sha256-([^']+)'/g)].map(m => m[1]);
  for (const [u, html] of Object.entries(pages))
    for (const [, js] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))
      assert.ok(
        allowed.includes(createHash('sha256').update(js).digest('base64')),
        `${u}: an inline script isn't allowed by the CSP, so browsers will block it`,
      );
});

test('the offline emergency files exist', () => {
  const sw = readFileSync(join(DIST, 'sw.js'), 'utf8');
  const files = JSON.parse(sw.match(/const FILES = (\[[^\]]*\])/)[1]);
  for (const f of files)
    assert.ok(existsSync(fileFor(f)), `sw.js caches ${f}, which doesn't exist`);
  const man = JSON.parse(readFileSync(join(DIST, 'emergency/manifest.webmanifest'), 'utf8'));
  for (const i of man.icons) assert.ok(existsSync(fileFor(i.src)), `manifest icon ${i.src}`);
});

test('every page has a description and link-preview tags', () => {
  const descs = new Map();
  for (const [u, html] of Object.entries(pages)) {
    const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
    assert.ok(desc, `${u}: no meta description`);
    assert.ok(
      desc.length >= 50 && desc.length <= 200,
      `${u}: description is ${desc.length} characters; aim for 50–200`,
    );
    if (u !== '/404.html') {
      assert.ok(!descs.has(desc), `${u} has the same description as ${descs.get(desc)}`);
      descs.set(desc, u);
    }
    for (const p of ['og:title', 'og:description', 'og:image', 'og:image:alt', 'og:site_name'])
      assert.match(html, new RegExp(`<meta property="${p}" content="[^"]+"`), `${u}: no ${p}`);
    assert.match(
      html,
      /<meta name="twitter:card" content="summary_large_image">/,
      `${u}: twitter:card`,
    );
    if (u.endsWith('/')) {
      const canon = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
      assert.equal(canon, `https://bettertabaco.org${u}`, `${u}: canonical`);
      assert.match(html, new RegExp(`<meta property="og:url" content="${canon}"`), `${u}: og:url`);
    }
  }
  for (const f of ['social.png', 'apple-touch-icon.png'])
    assert.ok(existsSync(join(DIST, f)), `${f} is missing`);
});

test('the home page has valid structured data that says it is unofficial', () => {
  const json = pages['/'].match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
  assert.ok(json, 'no JSON-LD on the home page');
  const ld = JSON.parse(json);
  assert.equal(ld['@type'], 'WebSite');
  assert.match(ld.description, /unofficial/i);
});
