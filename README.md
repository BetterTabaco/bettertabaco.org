# BetterTabaco

A volunteer-run, open-source guide to **Tabaco City, Albay, Philippines**. It puts the city's public information in one easy, sourced place: services, emergency hotlines, officials and their salaries, the 47 barangays, the budget, procurement, local laws, Mayon Volcano and typhoon warnings, and city statistics.

- **Website:** [bettertabaco.org](https://bettertabaco.org)
- **Want to help?** Read [CONTRIBUTING.md](CONTRIBUTING.md). You don't need to code: a link to a public source is often enough.
- **Open questions and history of decisions:** [DEVLOG.md](DEVLOG.md)

> **Not an official government website.** BetterTabaco is not run by, affiliated with or endorsed by the City Government of Tabaco. For official notices and transactions, use [tabacocity.com.ph](https://tabacocity.com.ph/).

BetterTabaco is part of the [BetterGov.ph](https://bettergov.ph/) volunteer movement and follows the [Better LGU guide](https://lgu.bettergov.ph/guide).

---

## Contents

- [Principles](#principles)
- [What's on the site](#whats-on-the-site)
- [Quick start](#quick-start)
- [How the project is organised](#how-the-project-is-organised)
- [How data works](#how-data-works)
- [Common tasks](#common-tasks)
- [Design and layout](#design-and-layout)
- [Quality standards](#quality-standards)
- [Tests](#tests)
- [Deploy](#deploy)
- [Known gaps](#known-gaps)
- [License](#license)

## Principles

These rules decide what goes on the site. Every change is reviewed against them.

1. **Every fact cites a public source.** Each figure shows a source line with a working link. The build fails if a source has no URL.
2. **No guessing.** If we can't find something in a public record, we leave it out and list it as a gap so readers can help. Items found in only one place, or where sources disagree, are tagged **Unconfirmed** with the reason.
3. **Clarifications go in notes, not in the main text.** Caveats, conflicting figures and how a number was calculated go in a popover note (the ⓘ button).
4. **Always say it's unofficial.** The "Unofficial" bar and the footer disclaimer stay on every page.
5. **Point to the source of truth.** For anything live or binding (alert levels, typhoon signals, permits, payments), link to the official office or agency.
6. **Simple to run, light to load.** No framework, no runtime dependencies, no cookies and no third-party requests except cookieless visit counts (Cloudflare Web Analytics), which help us improve the site.
7. **Usable by everyone.** WCAG 2.2 AA, works on a basic phone, works without JavaScript.

## What's on the site

| Path | What it holds |
|---|---|
| `/` | "Welcome to BetterTabaco.org" hero with Find a Service, Popular Services, Tabaco at a Glance, Map/Weather/Mayon, Latest Updates (links to official channels), Brief History, Follow the Public Money, City Leadership, Contact Information |
| `/services/` | City services by category, with office, phone and online link |
| `/contact/` | Emergency, health, utility and national hotlines; City Hall office directory |
| `/government/` | Mayor, Vice Mayor, City Council 2025–2028, department heads; salaries by salary grade (EO 64) |
| `/legislative/` | Sangguniang Panlungsod, executive orders by year, where to find ordinances |
| `/barangays/` | All 47 barangays with 2020 population and PSGC code, sortable and searchable |
| `/statistics/` | Population, households, area, voters, poverty, competitiveness (CMCI), profile, brief history |
| `/budget/` | Income and spending 2019–2027 (DBM/BLGF), audit (COA) findings, what is not yet published |
| `/procurement/` | Searchable table of every Bids & Awards post on the city's website, approved budgets, most frequent awardees |
| `/hazards/` | Mayon alert levels (PHIVOLCS), typhoon wind signals (PAGASA), evacuation centers, live-update links |
| `/tourism/` | Visiting Tabaco: the 10 places the city lists (with barangay and sourced details), festivals, getting here by air, land and sea, Mayon and boat safety, tourism office. No business listings or ratings |
| `/emergency/` | **Works offline.** Emergency numbers as big tap-to-call buttons, an offline search box that understands English, Filipino and Bikol words (e.g. *sunog*, *baha*, *bulkan*; 911 always stays visible), Mayon alert levels, typhoon signals, evacuation centers. Can be added to the home screen as "Tabaco SOS" and printed. Every page shows a banner offering to save it |
| `/about/` | Disclaimer, gaps to fill, all sources, privacy, accessibility, funding, license |
| `/faq/`, `/terms/`, `/sitemap/` | Help, terms of use, list of pages |
| `/fil/`, `/bcl/` | Home page in Filipino and Tabaco Bikol (draft translations) |

## Quick start

You need [Node.js](https://nodejs.org/) 18 or newer. Python 3 is used only by `npm run dev` to serve the files locally. Run `npm ci` once: it installs two pinned tools, esbuild (minifies the shipped CSS and JavaScript) and Prettier (formats the source). The site itself loads no packages.

```sh
git clone https://github.com/BetterTabaco/bettertabaco.org.git
cd BetterTabaco
npm run dev        # builds into dist/ and serves it at http://127.0.0.1:8790
```

Other commands:

```sh
npm run build                 # build only (writes dist/)
npm test                      # data, search-word and build checks (Node 18+, a few seconds)
npm run check:ui              # browser checks: map, tourism filter, searches, layout (Chrome or Edge; Node 22+)
npm run check:a11y            # accessibility check of every built page (Chrome or Edge; Node 22+)
npm run check                 # formatting plus all three (run npm run build first)
npm run format                # format the source with Prettier (do this before committing)
npm run watch                 # source watch: Mayon level, typhoon signals, city advisories, hotlines, source links
node scripts/fetch-bac.mjs    # refresh procurement data from the city's website (see below)
node scripts/make-map.mjs     # refresh map data: boundaries, neighbouring towns, national roads (OpenStreetMap)
```

After you edit anything in `src/` or `build.mjs`, run `npm run build` again and reload the page.

## How the project is organised

**During an emergency** (Mayon alert change, typhoon, city advisory), follow **[docs/EMERGENCY-RUNBOOK.md](docs/EMERGENCY-RUNBOOK.md)**.

To understand how the site is built and why, read **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)**. For a file-by-file guide (what each file holds, and what to edit for common changes), see **[docs/SOURCE-MAP.md](docs/SOURCE-MAP.md)**.

```
build.mjs              Renders every page to plain HTML in dist/. Page templates live here.
src/data.mjs           ALL facts and their sources. Most contributions only touch this file.
src/bac.json           Procurement posts, generated by scripts/fetch-bac.mjs. Don't edit by hand.
src/emergency.mjs      The offline emergency page, its script and the service worker (sw.js).
src/assets/emergency/  Home-screen icons: logo + SOS (made by scripts/make-icons.mjs with Chrome).
src/assets/brand/      logo.svg: the BetterTabaco logo (made by juuerlrsr), the one source for the header, footer,
                       profile picture (profile.svg, profile-1024.png, profile-400.png),
                       favicon and icons (clean an Inkscape export with scripts/clean-logo.py).
src/map.mjs            Barangay map (inline SVG, no library; zoom/pan in site.js) on /barangays/, /hazards/ and /tourism/.
src/map/tabaco.topo.json  Tabaco's 47 barangay boundaries (NAMRIA/PSA via OCHA COD-AB, CC BY-IGO).
src/i18n.mjs           Filipino (fil) and Tabaco Bikol (bcl) strings for the home page and menus.
src/ui.mjs             Helpers: cite(), note(), term(), unconfirmed(), charts and tables.
src/icons.mjs          Inline SVG icons, the logo (MARK, FAVICON, read from brand/logo.svg) and the main menu (NAV).
src/assets/site.css    All styles (design tokens at the top).
src/assets/site.js     Small progressive enhancements: search, table filter and sort, popovers, motion.
src/assets/fonts/      Figtree font (self-hosted) and its license.
scripts/fetch-bac.mjs  Pulls Bids & Awards posts from tabacocity.com.ph into src/bac.json.
dist/                  Build output. Not committed; generated by `npm run build`.
DEVLOG.md              Dated log of changes, decisions and open questions.
CONTRIBUTING.md        How to report, fix and propose changes.
```

## How data works

Every fact lives in `src/data.mjs`, the single source of truth. Pages never hard-code a figure that isn't backed by a source there.

**1. Sources (`SRC`).** Each source has a short key, a name and a URL:

```js
export const SRC = {
  philatlas: { name: 'PhilAtlas — Tabaco (from PSA census data)', url: 'https://www.philatlas.com/luzon/r05/albay/tabaco.html' },
  // ...
};
```

**2. Facts point to sources by key.** Optional fields add context:

```js
{ label: 'Land area', n: 117.14, suf: ' km²', dec: 2,
  src: ['dbmIra14', 'philatlas'],                 // required: one or more SRC keys
  info: 'DBM and PhilAtlas both give 117.14 km²…', // optional: popover note
  check: 'Only one source found…' }               // optional: marks it Unconfirmed, with the reason
```

**3. Gaps (`GAPS`).** These are things we looked for and could not find. They appear on the home and About pages so readers can help fill them.

**4. Latest advisory (`ADVISORY`).** The last city hazard advisory we saw, shown on Home, Contact and Hazards. It is not live, and the pages say so.

**5. Last checked (`CHECKED`).** This is the date facts were last verified. It shows in the footer and in notes, so update it when you re-check.

**6. Generated data.** `src/bac.json` comes from the city's WordPress API via `scripts/fetch-bac.mjs`. The build itself never downloads anything, so builds are repeatable and work offline.

## Common tasks

| I want to… | Do this |
|---|---|
| Fix a wrong number, name or phone | Edit it in `src/data.mjs`, add or update the source in `SRC`, run `npm run build`, open a pull request |
| Add a missing official | Add them to `OFFICIALS` or `HEADS` with a `src`; remove the matching line from `GAPS` |
| Add a service | Add an entry to `SERVICES` (`cat`, `icon`, `title`, `office`, plus `url` or `phone`). The Services page cites the city site and e-Citizen's Charter once for all entries; add `src` if your source is different |
| Explain a term in plain language | Add it to `TERMS`, then use `term('key')` in `build.mjs` |
| Refresh procurement data | `node scripts/fetch-bac.mjs`, check the counts it prints, commit `src/bac.json` |
| Update the Mayon advisory | Edit `ADVISORY` in `src/data.mjs` (title, date, level, url). Home, Contact and Hazards all update |
| Change the emergency page | Numbers come from `HOTLINES` in `src/data.mjs`; search words are in `EMG_KW` and `EMG_SECTIONS` in `src/emergency.mjs` (they also feed the site search); layout and offline logic are in `src/emergency.mjs`. The service worker's cache name changes automatically when the page changes, so phones pick up the new version the next time they're online |
| Improve a translation | Edit `src/i18n.mjs`; keys are the English text, values the translation |
| Add a page | Write a function in `build.mjs`, add it to `PAGES`, and add it to `NAV` in `src/icons.mjs` if it belongs in the menu |
| Change styles | Edit `src/assets/site.css`; reuse the tokens at the top instead of new colours |

The step-by-step version, with how to open issues and pull requests, is in [CONTRIBUTING.md](CONTRIBUTING.md).

## Design and layout

- **Better LGU format.** The site chrome and home page follow the layout most Better LGU portals share: the BetterSolano template, also used by BetterLegazpi, BetterMarikina and BetterLasPiñas.
  - A red hotline bar, a sticky header, and a blue "Welcome to BetterTabaco.org" hero with a Find a Service box.
  - The same order of home sections.
  - A dark footer with Quick Links, Resources and Get Involved.
- **What we kept from our own design:** a visible "Unofficial" bar, citations and notes everywhere, and no embeds. We link to PAGASA, PHIVOLCS and maps instead, so pages load nothing from other sites (apart from the visit counter, see Deploy).
- **Tokens:** names and colours follow BetterGov.ph's Tailwind v4 `@theme` and the [Kapwa](https://github.com/bettergovph/kapwa) design system (CC0), so they can move into Tailwind unchanged. The Figtree font is self-hosted (SIL OFL).
- **Charts** are plain HTML/SVG with no library. They show values as text, can switch to a table, have tooltips on hover and keyboard focus, and use a palette checked for colour blindness in light and dark mode.
- **Languages:** EN · FIL · BCL switch in the top bar. Only the home page and menus are translated so far, and the translations are drafts that still need review by native speakers.

## Quality standards

Check these before you open a pull request. The [pull request template](.github/pull_request_template.md) has the same list as a checklist.

- **Sources:** every new or changed fact has a `src` with a working public link.
- **Accessibility (WCAG 2.2 AA):**
  - landmarks, a skip link, one `h1` per page and headings in order
  - every link, button and field has a name a screen reader can say; icons are hidden from screen readers
  - labelled tables (with captions) and sortable headers that announce the sort order
  - a search box that works as a screen-reader combobox (arrow keys, Enter, Esc) and announces the number of results
  - notes open as popovers that close with Esc and return focus to their button
  - charts have text labels, keyboard focus and a "Show as table" version
  - counters animate only on screen; screen readers get the final number at once
  - touch targets of at least 24 px (44 px for main controls) and a visible focus ring
  - contrast checked in light and dark mode
  - everything works without JavaScript and prints cleanly
  - `npm run check:a11y` tests all of the above that a script can, on every page. Still try changes with a keyboard and a screen reader (TalkBack, VoiceOver or NVDA).
- **Mobile:** no sideways scrolling at 320–360 px wide.
- **Performance:** the home page is about 42 KB gzipped including the font, with no images and no third-party requests besides the small visit counter. Assets are content-hashed and cached for a year.
- **Privacy:** no cookies, analytics or forms. The browser stores only your colour mode and whether you hid the emergency banner (`localStorage` keys `mode` and `emg`), plus a ~20 KB offline copy of `/emergency/` (service worker cache).
- **Motion:** small, and fully off under `prefers-reduced-motion`.
- **Offline:** `/sw.js` caches only the emergency page and its files. When any page can't load offline, the saved emergency page is shown instead. Online visitors always get fresh pages (network first).

## Tests

GitHub Actions (`.github/workflows/check.yml`) runs all of these on every pull request and every push to `main`. Nothing is deployed from there.

- **`npm test`** (`test/`, Node's built-in test runner, no packages):
  - **data:** every source has a name and an https link; 47 barangays with unique names and codes; hotline numbers are dialable; every tourism place has a type, an icon and real sources; every exact pin is inside Tabaco and inside the barangay its text names; places in the danger zone are flagged.
  - **search words:** the loose spelling (o/u, e/i, ca/ka) and a table of everyday and Tabaco–Legazpi Bikol words with the number each must find. Words that aren't Tabaco Bikol must find nothing. `site.js` and `emergency.mjs` must share the same spelling rule.
  - **build:** every page exists; nothing shows "undefined" or "NaN"; each page has one h1 and no duplicate ids; every internal link, asset and `#anchor` resolves, including the search index; the Content Security Policy allows the inline script; the offline files exist.
- **`npm run check:ui`** (`scripts/check-ui.mjs`): real clicks, taps and typing in headless Chrome:
  - map zoom and its scale bar, barangay and pin popups, and full screen on a phone;
  - the tourism filter;
  - both searches;
  - layout bugs fixed before (footer buttons, the full-width Unofficial bar, the logo).
- **`npm run check:a11y`**: see [Quality standards](#quality-standards).
- The build itself stops on a citation to a source key that doesn't exist.

When you fix a bug, add a check that would have caught it.

## Deploy

The site is hosted on **Cloudflare Pages**, connected to this repo. **Step-by-step setup, checks, rollback and troubleshooting: [docs/DEPLOY.md](docs/DEPLOY.md).** Every push to `main` deploys the live site. Other branches and pull requests get their own preview address.

| Setting | Value |
|---|---|
| Production branch | `main` |
| Framework preset | None |
| Build command | `node build.mjs` |
| Build output directory | `dist` |
| Node version | 22 (from `.node-version`) |

- The build writes `dist/_headers`, which Pages applies: a strict Content Security Policy (the one inline script is allowed by its hash), security headers and cache rules. `dist/404.html` is the not-found page.
- **Cloudflare Web Analytics is on** (cookieless visit counts, to improve the site). The CSP allows exactly its script (`static.cloudflareinsights.com`) and where it reports (`cloudflareinsights.com`). Don't turn on other features that inject scripts (Rocket Loader, Zaraz, email obfuscation): the CSP blocks them.
- Another static host works the same way (same build command and output folder), but it must send the headers from `dist/_headers`.

## Known gaps

These are the main things that are missing. Each is either an issue or listed in `GAPS` in `src/data.mjs`:

- 2020 income and spending (the DBM table is a scanned image)
- the approved 2025–2027 city budgets
- names of the 47 Punong Barangays and the SK Federation President
- award amounts on the procurement page (the notice-of-award PDFs are scanned images)
- an official go-bag checklist on the Hazards page
- native-speaker review of the Filipino and Bikol pages

See the [open issues](https://github.com/BetterTabaco/bettertabaco.org/issues) and [DEVLOG.md](DEVLOG.md).

## License

- **Code:** [MIT](LICENSE).
- **Data:** belongs to its public sources, which are cited on every page and listed at `/about/#sources`. When you reuse a fact, credit its original source.
- **Figtree font:** SIL Open Font License (`src/assets/fonts/OFL.txt`).

## Logo

The BetterTabaco logo was made by [juuerlrsr](https://github.com/juuerlrsr), based on the [BetterGov.ph](https://bettergov.ph/) logo. Clean SVG files are published with the site: [blue](https://bettertabaco.org/brand/logo.svg), [white](https://bettertabaco.org/brand/logo-white.svg) and [black](https://bettertabaco.org/brand/logo-black.svg). The source is `src/assets/brand/logo.svg`; the build makes the coloured copies.
