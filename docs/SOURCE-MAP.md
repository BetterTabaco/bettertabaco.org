# Source code map

A guide to where things live and what to edit for common changes. For how and why the site is built see [ARCHITECTURE.md](ARCHITECTURE.md). For setup and commands see the [README](../README.md); for hosting see [DEPLOY.md](DEPLOY.md); during emergencies and active hazards see [EMERGENCY-RUNBOOK.md](EMERGENCY-RUNBOOK.md).

## How the site is made

```
src/data.mjs ──┐                        ┌─ dist/*/index.html   (16 pages, plus /fil/ and /bcl/)
src/i18n.mjs ──┤                        ├─ dist/emergency/     (offline page, sw.js, manifest)
src/ui.mjs ────┼──►  build.mjs  ──────► ├─ dist/assets/        (site.<hash>.css/js, minified by esbuild)
src/map.mjs ───┤    (node build.mjs)    ├─ dist/search.json    (site search index)
src/icons.mjs ─┤                        └─ dist/_headers, sitemap.xml, robots.txt, favicon.svg, 404.html
src/emergency.mjs ┘
src/assets/site.css, site.js ──(minified, hashed)──►
```

- **Every page is plain HTML** made at build time. The site works without JavaScript; `site.js` only adds things on top (search, map zoom, filters, popovers).
- **No server, no database, no third-party requests** apart from cookieless visit counts (Cloudflare Web Analytics). Cloudflare Pages runs `node build.mjs` on each push and serves `dist/`.
- **Every fact has a source.** Data entries carry `src: [keys]` that point at `SRC` in `data.mjs`; the build fails on an unknown key.
- **The source is readable, the output is minified.** Edit the formatted source, run `npm run format`, and let the build minify. Never hand-minify.

## Files

### `build.mjs`: the build (about 1,300 lines)

| Lines (approx.) | Part |
|---|---|
| top | Imports, `SITE`, `REPO`, the `L()` translation helper |
| `layout()` | The shared page frame: `<head>`, hotline bar, header and menu, footer, language links |
| `pageHead()` | The blue title band at the top of inner pages |
| `// ---------- Home ----------` and the other `// ----------` banners | One function per page: Home, Services, Hotlines, Government, Barangays, Budget, City data, Tourism, About, Hazards, Procurement, Legislative, FAQ / Terms / Sitemap |
| `PAGES` | The list of pages: path, title, description, function. **Add a page here.** |
| `searchIndex()` | What the site search can find |
| `minify()` | esbuild minification of CSS and JS |
| `socialMeta()`, `siteJsonLd()` | Link-preview tags (Open Graph, X card) and the home page's structured data |
| end of file | Writes every file in `dist/`: pages, translated home pages, emergency files, `_headers` (security headers and CSP), `sitemap.xml` and robots (made from `PAGES`, so new pages are added automatically), 404, `social.png`, `brand/` logo files |

Search for the `// ----------` banners to jump between pages.

### `src/`: content and building blocks

| File | What it holds | Edit it to… |
|---|---|---|
| `data.mjs` | **Every fact on the site**: `SRC` (sources), `CITY`, `STATS`, `FINANCE`, `FIN_HISTORY`, `AUDIT` (audit cards), `AUDIT_OPINIONS` (COA opinion by year), `BALANCE` (assets and liabilities by year), `OFFICIALS`, `BARANGAYS`, `HOTLINES`, `OFFICES`, `SERVICES`, `EVAC`, `TOURISM` and `TOURISM_CATS`, `PDZ_BRGYS`, `ALERT_LEVELS`, `GAPS` (things we couldn't confirm), `CHECKED` (last-checked date) | Fix a number, add an official, a hotline, a place or a source |
| `ui.mjs` | HTML helpers: `esc`, `num`, `peso`, `tel`, `cite()` (source links), `note()` (ⓘ popovers), `unconfirmed()`, charts (`segBar`, `lineChart` (one or two lines), `columns`, `rankMeters`, `stackCols`, `rankTable`) | Change how citations, notes or charts look |
| `map.mjs` | The barangay map as inline SVG from `map/tabaco.topo.json`: `mapSvg()`, tourism pins, `brgyAt()` (which barangay a point is in) | Change the map, pins or legend |
| `emergency.mjs` | The offline emergency page (its own small layout and CSS), its search words `EMG_KW` and `EMG_SECTIONS`, `loose()` (Bikol spelling folding), the Online/Offline status and **Check for updates** button, the service worker | Add emergency search words, change the offline page |
| `i18n.mjs` | Filipino and Tabaco Bikol strings for the site chrome and home page. Keys are the English text. | Fix or add a translation |
| `icons.mjs` | Line icons (`P`, `ico()`), the logo (`LOGO_D`, `MARK`), the favicon, the menu (`NAV`) | Add an icon or a menu item |
| `bac.json` | Procurement posts, fetched by `scripts/fetch-bac.mjs` (generated; don't edit by hand) | — |
| `map/tabaco.topo.json` | Barangay boundaries, made by `scripts/make-map.mjs` (generated) | — |
| `assets/site.css` | All site styles. Sections start with `/* Name */` comments: hotline bar, masthead, hero, cards, tables, popover notes, charts, footer, motion, print, tourism, barangay map, map popup, full-screen map | Change the look |
| `assets/site.js` | Enhancements, one block each: reveal on scroll, light/dark mode, menu, copy buttons, site search, sortable and filterable tables, popover placement, chart tooltips, emergency-banner and service worker, map zoom and pan, tourism filter | Change interactive behaviour |
| `assets/brand/` | `logo.svg` (the source logo), profile pictures | Replace the logo, then run `scripts/make-icons.mjs` |
| `assets/emergency/` | Emergency app icons (generated by `make-icons.mjs`) | — |
| `assets/fonts/` | Figtree (OFL) | — |

### `scripts/`: run by hand or by the checks

| File | Purpose |
|---|---|
| `check-ui.mjs` | Browser checks with real clicks and typing: map, filter, both searches, layout regressions (`npm run check:ui`) |
| `check-a11y.mjs` | Accessibility check of every page, light and dark (`npm run check:a11y`) |
| `lib/browser.mjs` | Shared helper: serves `dist/` and drives headless Chrome or Edge |
| `watch-sources.mjs` | Source watch (`npm run watch`): Mayon alert level (PHIVOLCS), typhoon signals for Albay (PAGASA), city advisories and news, hotline numbers still on the city's pages, and every source link. Reports only; never changes the site. `--alerts` for the quick alert check, `--json` for a scheduled agent, `--save=file` to also save the JSON |
| `update-mayon.mjs` | Updates `ADVISORY` and the DEVLOG when two saved reports show Mayon's level has certainly changed; run by `watch-sources.yml` |
| `lib/mayon.mjs` | Reads the level from PHIVOLCS pages and decides whether a change is certain (tested in `test/mayon.test.mjs`) |
| `certs/` | A public GlobalSign certificate that PHIVOLCS servers leave out, so their pages can be verified |
| `fetch-bac.mjs` | Refreshes `src/bac.json` from the city's procurement posts |
| `make-map.mjs` | Refreshes `src/map/tabaco.topo.json` |
| `make-icons.mjs` | Makes emergency icons, profile pictures, the home-screen icon and the social card (`social.png`) from the logo |
| `clean-logo.py` | Cleans an Inkscape logo export into `src/assets/brand/logo.svg` |

### `test/`: `npm test`

| File | Checks |
|---|---|
| `docs.test.mjs` | This source map lists every source file, script, test and doc |
| `data.test.mjs` | Sources, barangays, hotlines, tourism places, pins inside the right barangay, danger-zone flags |
| `search.test.mjs` | Emergency search words (Bikol spellings), and that `site.js` and `emergency.mjs` fold spelling the same way |
| `build.test.mjs` | Builds the site; every page, link, anchor and search entry resolves; the CSP matches the inline script; offline files exist |

### `docs/`: guides for maintainers

| File | Purpose |
|---|---|
| `SOURCE-MAP.md` | This file. **Keep it current:** `npm test` fails when a source file, script, test or doc isn't listed here. |
| `ARCHITECTURE.md` | How the site is built and why: stack, layers, design decisions, what loads when, rules, trade-offs, where to start |
| `DEPLOY.md` | Cloudflare Pages setup, checks after deploying, previews, rollback, troubleshooting |
| `EMERGENCY-RUNBOOK.md` | Keeping the site right during hazards: the source watch, what to edit, publishing fast |

### Repo setup

| File | Purpose |
|---|---|
| `AGENTS.md` | Rules and commands for AI coding assistants (and a quick reference for people) |
| `package.json` | Commands (`build`, `dev`, `test`, `check:*`, `format`) and two pinned dev tools: esbuild and Prettier |
| `.prettierrc.json`, `.prettierignore` | Formatting rules; generated data, `dist/` and Markdown are skipped |
| `.github/workflows/check.yml` | CI on every pull request: install, formatting, build, tests, browser and accessibility checks |
| `.github/workflows/watch-sources.yml` | Runs `watch-sources.mjs`: alerts every hour (each run loops ~5 hours, then starts the next), full check on Sundays; opens or updates an issue when the site is out of date, and updates Mayon's alert level through a pull request once a change is certain. See docs/EMERGENCY-RUNBOOK.md §6 |
| `.github/ISSUE_TEMPLATE/` | Issue forms: data correction, missing info, bug, translation, idea |
| `.node-version` | Node 22, for Cloudflare Pages |
| `DEVLOG.md` | What changed and why, plus open questions |
| `CONTRIBUTING.md` | How to contribute, and the pull request checklist |

## Common changes

| To… | Edit | Then |
|---|---|---|
| Fix a fact or a phone number | `src/data.mjs` (and its `SRC` entry) | `npm test` |
| Add a source | `SRC` in `src/data.mjs`, then cite its key in `src: [...]` | — |
| Add a tourist spot | `TOURISM.places` in `data.mjs`: `cat`, `icon`, `src`, and `at: [lon, lat]` or `area: ['Barangay']` | `npm test` checks the pin is in that barangay |
| Add a page | A page function in `build.mjs`, a row in `PAGES`, a menu item in `NAV` (`icons.mjs`) | `npm test` checks its links |
| Add an emergency search word | `EMG_KW` or `EMG_SECTIONS` in `src/emergency.mjs`, and a case in `test/search.test.mjs` | Tabaco–Legazpi Bikol only |
| Change a translation | `src/i18n.mjs` | — |
| Change styles | `src/assets/site.css` (find the `/* Section */` comment) | `npm run check:ui` |
| Change the inline head script (`HEAD_JS` in `build.mjs`) | — | The CSP hash updates itself; `npm test` checks it |
| Refresh procurement posts | `node scripts/fetch-bac.mjs` | Commit `src/bac.json` |
| Check sources and alerts | `npm run watch` (or `npm run watch -- --alerts`) | Fix what it reports in a pull request; exit code 2 means urgent. In an emergency, follow [EMERGENCY-RUNBOOK.md](EMERGENCY-RUNBOOK.md) |

Before every commit: `npm run format`, then `npm run check` (see the README).
