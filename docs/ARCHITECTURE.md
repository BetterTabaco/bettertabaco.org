# How BetterTabaco is built

For contributors and maintainers who want to understand the code before changing it. It explains how the pieces fit and **why** they were built this way. For a file-by-file list see [SOURCE-MAP.md](SOURCE-MAP.md); for the short rules AI assistants follow see [AGENTS.md](../AGENTS.md); for hosting see [DEPLOY.md](DEPLOY.md); for emergencies see [EMERGENCY-RUNBOOK.md](EMERGENCY-RUNBOOK.md).

## In one paragraph

BetterTabaco is a **static site with no framework**. A single Node.js script, `build.mjs`, reads the facts in `src/data.mjs` and writes finished HTML, CSS and JavaScript into `dist/`. Cloudflare Pages runs that build on every merge to `main` and serves the files as they are. There is no server code, no database and no client-side framework; every page works without JavaScript.

## Tech stack

| Part | What we use | What we don't |
|---|---|---|
| Language | Plain JavaScript, Node.js ES modules (Node 22) | TypeScript, JSX |
| Pages | Functions that return HTML in template strings | React, Vue, Astro, Next.js, a templating engine |
| Styles | One hand-written CSS file, using BetterGov.ph's Kapwa design tokens | Tailwind, Sass, CSS-in-JS |
| Browser code | One small script that adds features on top of working HTML | A client framework, jQuery |
| Map | SVG drawn at build time from TopoJSON boundaries | Leaflet, Google Maps, map tiles |
| Icons | Inline SVG (Lucide-style) | Icon fonts, image sprites |
| Packages | Two dev tools, pinned: **esbuild** (minifies) and **Prettier** (formats) | Any package shipped to visitors |
| Tests | Node's built-in test runner; Chrome driven directly through the DevTools Protocol | Jest, Puppeteer, Playwright |
| Hosting | Cloudflare Pages (static files, `_headers` for security and caching) | A server, serverless functions |

Getting started needs only `npm ci` and `npm run dev`. See the [README](../README.md).

## How a build works

```
src/data.mjs ──┐                         ┌─ dist/<page>/index.html  (every page, plus /fil/ and /bcl/)
src/i18n.mjs ──┤                         ├─ dist/emergency/          (offline page, manifest, icons)
src/ui.mjs ────┼──►  build.mjs  ───────► ├─ dist/assets/             (site.<hash>.css / .js, minified)
src/map.mjs ───┤   (node build.mjs)      ├─ dist/search.json         (site search index)
src/icons.mjs ─┤                         ├─ dist/sw.js               (offline cache, emergency page only)
src/emergency.mjs ┘                      └─ dist/_headers, sitemap.xml, robots.txt, 404.html, social.png, brand/
src/assets/site.css, site.js ──(minified with esbuild, content-hashed)──►
```

The build takes under a second. `PAGES` in `build.mjs` is the list of pages; it also drives the sitemap, the `/sitemap/` page and the search index, so a new page appears everywhere once it's in that list.

## The layers

### 1. Data: `src/data.mjs`

Every fact on the site lives here as plain JavaScript objects: officials, hotlines, barangays, budgets, services, tourism, hazards, sources.

- **Every fact cites its sources** with `src: ['key', ...]`, pointing into one `SRC` table (name and URL). The build stops on an unknown key.
- **`info`** holds a clarification, shown in an ⓘ popover.
- **`check`** marks a fact we couldn't confirm, with the reason; it shows as an *Unconfirmed* tag.
- **`GAPS`** lists what we couldn't find. It's shown on the site, and each gap has a GitHub issue.
- **`ADVISORY`** and **`CHECKED`** hold the latest city advisory and the last date the facts were checked. `ADVISORY.checked` is the last date the alert facts alone were confirmed (it can be newer than `CHECKED`).

Data is code rather than a CMS on purpose: every change is reviewed in a pull request and recorded in Git history.

### 2. Building blocks: `src/ui.mjs`, `icons.mjs`, `map.mjs`, `i18n.mjs`

Small functions that return HTML strings:

- `ui.mjs`: `esc()` (HTML escaping), number and date formatting, `cite()` (source links), `note()` (popovers), `unconfirmed()`, and charts drawn in HTML/CSS or SVG with their numbers in text.
- `icons.mjs`: inline icons, the logo (from `src/assets/brand/logo.svg`), the favicon and the menu (`NAV`).
- `map.mjs`: the barangay map as inline SVG, tourism pins, and `brgyAt()` (which barangay a point is in).
- `i18n.mjs`: Filipino and Tabaco Bikol text, keyed by the English string. `L('English text')` in `build.mjs` returns the translation for the page being built.

### 3. Pages: `build.mjs`

- `layout()`: the shared frame (head, hotline bar, header and menu, footer).
- One function per page, under `// ---------- Name ----------` banners.
- `socialMeta()` and `siteJsonLd()`: link previews and structured data.
- The end of the file writes everything into `dist/`, including `_headers` (Content Security Policy, security headers, caching).

### 4. The emergency page: `src/emergency.mjs`

Deliberately separate from the rest. It has its own tiny layout, system fonts, inline CSS and one small script, so it opens fast on a weak signal and its offline copy stays around 20 KB. The service worker caches **only** this page. When online, it shows an Online label and a *Check for updates* button.

### 5. In the browser: `src/assets/site.js` and `site.css`

**Progressive enhancement:** the HTML works on its own, and `site.js` adds features on top: search, colour mode, map zoom and pan, sortable and filterable tables, popover placement, chart tooltips, the tourism filter. If the script fails to load, nothing is hidden or broken.

## Design decisions, and why

| Decision | Why |
|---|---|
| **No framework, no runtime packages** | Nothing to upgrade or break, nothing to learn beyond HTML, CSS and JavaScript, and nothing heavy for visitors to download. |
| **Works without JavaScript; native HTML first** (the menu is a `<details>`, notes use the browser's popover, charts are HTML with a table version) | Robust on old phones and weak signal, fast, and easier for screen readers. |
| **Sources over completeness** | An empty field with an open issue beats a guessed number. People act on this information. |
| **A separate, minimal emergency page** | It must open offline, instantly, on any phone. |
| **Map drawn at build time** | No map service, no tracking, no tiles to load; it works offline and without JavaScript. |
| **Strict Content Security Policy, no cookies, no embeds or third-party fonts** | Privacy and security. The only outside script is Cloudflare's cookieless visit counter, allowed by name. |
| **Search that understands Bikol spelling** (o/u, i/e, k/c, joined words) | People type the way they speak. Keywords are Tabaco–Legazpi Bikol only. |
| **BetterGov.ph look** (Kapwa tokens, red hotline bar, blue hero, Unofficial bar, and a logo based on the BetterGov.ph logo) | Part of the Better LGU family, so it feels familiar and is clearly unofficial. |
| **Readable source, minified output** | Prettier keeps the source easy to maintain; esbuild minifies only what ships. |

## What loads, and when

| Loads | When |
|---|---|
| The page's HTML, one CSS file, one deferred script, the Figtree font (preloaded) | On every page. CSS and JS have content hashes, so they are cached for a year and fetched once. |
| The search index (`search.json`, about 6 KB compressed) | **Only when someone starts typing** in a search box. |
| The emergency page's offline copy | In the background after any page loads (every page registers the service worker), so it is ready offline before anyone needs it. |
| Images | There are none in the pages: the logo, icons, map and charts are inline SVG or HTML. |

There is no `loading="lazy"` because there are no images to defer. The heavier pages are the ones with the full map (Barangays, Tourism, Hazards: about 52 KB compressed each) and Procurement (every posting in one table: about 64 KB compressed). See "Trade-offs" below.

## Tabaco Bikol

The site's Bikol is **Tabaco Bikol**: the Bikol spoken in Tabaco City, part of the Tabaco–Legazpi–Sorsogon (TLS) variety of Central Bikol. For translations and search words, use **Tabaco and Legazpi forms only**:

- not Naga Bikol (the usual written standard);
- not Sorsogon forms, which differ a lot;
- not the "Albay Bikol" languages (Buhinon, Libon, Oasnon, Miraya) of western Albay. Despite the name, they aren't what Tabaco speaks, so don't call our Bikol "Albay Bikol".

In code the language stays `bcl` (the ISO 639-3 code for Central Bikol; there's no separate code for the TLS variety). Browsers, screen readers and search engines read the code; people see "Bikol" or "Tabaco Bikol".

## Rules every change follows

- **Cite a public source** for every fact; never fill a gap with a guess.
- **Escape data** with `esc()` before putting it into HTML. Template strings don't escape anything on their own.
- **Keep it working without JavaScript.** Add behaviour in `site.js` on top of HTML that already works.
- **Accessibility:** WCAG 2.2 AA. Run `npm run check:a11y` on every change; add a `check:ui` check for anything interactive.
- **Format** with `npm run format` before committing.
- **Keep the docs current:** update [SOURCE-MAP.md](SOURCE-MAP.md) (a test fails if a file is missing from it), this file if the design changes, and the DEVLOG.

## Testing and CI

| Command | Checks |
|---|---|
| `npm test` | Data (sources, barangays, hotlines, pins), search words, the build (pages, links, anchors, metadata, CSP), and that the source map lists every file |
| `npm run check:ui` | Real clicks, taps and typing in headless Chrome: map, filter, both searches, phone menu, emergency page, layout |
| `npm run check:a11y` | Accessibility of every built page, light and dark, plus 320 px reflow |
| `npm run format:check` | Prettier formatting |

GitHub Actions runs all of them on every pull request, and the "Protect main" branch rules block merging until they pass.

## Trade-offs and where it could go next

- **`build.mjs` is large** (about 1,300 lines), because every page's HTML lives in it. If the site grows, the natural next step is one file per page (for example `src/pages/tourism.mjs`), with `build.mjs` keeping only the layout and the writing of files.
- **Escaping is a convention, not a guarantee.** Template strings don't escape automatically, so every `${...}` that holds data must go through `esc()`. Review this carefully in pull requests.
- **Editing data needs Git.** That's deliberate (review and history), but it's a hurdle for non-technical volunteers; the issue forms are their way in.
- **Translations cover the menus, header and home page.** Other pages are English only.
- **The map is repeated inline** on three pages, and Procurement lists every posting at once. Both are fine on today's connections, but could be split out if pages grow: for example, paging the procurement table, or rendering the map only when it scrolls into view (keeping a no-JavaScript fallback).

## Where to start studying the code

1. Read `src/data.mjs` for a few minutes: the shape of the facts and how sources work.
2. Read `layout()` and one small page function in `build.mjs` (Contact or Hazards).
3. Run `npm run dev`, change a fact in `data.mjs`, rebuild, and see it on the page.
4. Read the matching part of `site.js` for anything interactive.
5. Run `npm test` and `npm run check:ui`, and read one test of each kind.
