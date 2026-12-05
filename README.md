# BetterTabaco

A volunteer-run, open-source guide to **Tabaco City, Albay**: city services, emergency hotlines, elected officials and their salaries, the 47 barangays, the city budget and city statistics, all from public records.

Domain: [bettertabaco.org](https://bettertabaco.org)

> **Not an official government website.** BetterTabaco is not run by, affiliated with or endorsed by the City Government of Tabaco. Official site: [tabacocity.com.ph](https://tabacocity.com.ph/).

Part of the [BetterGov.ph](https://bettergov.ph/) volunteer movement; follows the [Better LGU guide](https://lgu.bettergov.ph/guide).

## Pages

| Path | What it holds |
|---|---|
| `/` | Welcome hero with Find a Service, Popular Services, Tabaco at a Glance, Map/Weather/Mayon, Latest Updates (official channels), City Leadership, Contact Information |
| `/services/` | City services by category, with office, phone and online link |
| `/contact/` | Emergency, health, utilities, national hotlines; City Hall office directory |
| `/government/` | Mayor, Vice Mayor, City Council 2025–2028, district and province; salaries by salary grade (EO 64) |
| `/barangays/` | All 47 barangays, 2020 population, sortable and searchable |
| `/budget/` | FY 2024 income and spending (DBM/BLGF), COA findings, what is not yet published |
| `/statistics/` | Population, households, area, voters, poverty, CMCI ranking, profile |
| `/hazards/` | Mayon alert levels (PHIVOLCS), typhoon wind signals (PAGASA), evacuation centers, live-update links |
| `/procurement/` | Searchable table of every Bids & Awards post (748), approved budgets from titles, most frequent awardees |
| `/legislative/` | Sangguniang Panlungsod, executive orders by year, where to find ordinances |
| `/faq/`, `/terms/`, `/sitemap/` | Help, terms of use, page list |
| `/fil/`, `/bcl/` | Home page in Filipino and Central Bikol (draft translations, strings in `src/i18n.mjs`) |
| `/about/` | Disclaimer, gaps to fill, sources, privacy, accessibility, funding, license |

## Layout

The home page and site chrome follow the format most Better LGU portals share (the BetterSolano template, also used by BetterLegazpi, BetterMarikina and BetterLasPiñas): red hotline bar, sticky header (Home · Services · Government · Barangays · Statistics · Transparency · Contact), blue “Welcome to BetterTabaco.org” hero with a Find a Service box, and a dark footer with Quick Links, Resources and Get Involved. We keep a visible “Unofficial” utility bar because the template has none.

## How it works

- **No framework, no dependencies.** `node build.mjs` renders every page from `src/data.mjs` into plain HTML in `dist/`. Node 18 or newer.
- **Citations:** every figure shows a source line. Clarifications go in popover notes (ⓘ), and unconfirmed items carry a tag that explains why. Helpers are in `src/ui.mjs`: `cite()`, `note()`, `term()` and `unconfirmed()`. Plain-language terms with sources live in `TERMS` in `src/data.mjs`.
- **Charts** (`src/ui.mjs`): segmented bars, ranked-bar tables, a date-spaced line chart and rank meters. They use plain HTML/SVG with no library, show their values in text with a table view, have hover and focus tooltips, and use a palette validated for colour blindness in light and dark mode.
- **All data lives in `src/data.mjs`.** Every figure has a source. Anything unconfirmed has `check: "<why>"`, which shows as an "Unconfirmed" tag that explains the reason. Never fill a gap with a guess: add it to `GAPS` instead.
- **Design:** token names and colours follow BetterGov.ph's Tailwind v4 `@theme` and the [Kapwa](https://github.com/bettergovph/kapwa) design system (CC0), so they can move into Tailwind unchanged. Figtree is self-hosted (SIL OFL).
- **Motion** (`src/assets/site.js`): reveal on scroll, count-up numbers, bar growth, page cross-fades (View Transitions). It is small and stops entirely under `prefers-reduced-motion`. The hero glow pauses when off screen.
- **Performance:** home page is about 33 KB gzipped including the font. No images, no third-party requests. The search index (`/search.json`) loads only when you focus the search box. Assets are content-hashed and cached for a year.
- **Accessibility (WCAG 2.2 AA):** skip link, landmarks, labelled tables with sortable headers announced via `aria-sort`, combobox search with keyboard support, 44 px targets, visible focus, contrast checked in light and dark mode, works without JavaScript, prints cleanly, no sideways scrolling at 320 px.
- **Privacy:** no cookies, analytics or forms. One `localStorage` key (`mode`) for the colour mode you pick.

## Refreshing procurement data

`node scripts/fetch-bac.mjs` pulls the city's Bids & Awards posts from its WordPress API into `src/bac.json` (commit the result). The build itself never fetches. Award amounts aren't included because the notice-of-award PDFs are scanned images.

## Develop

```sh
npm run build      # writes dist/
npm run dev        # build, then serve dist/ on http://127.0.0.1:8790
```

## Deploy

Cloudflare Pages or Netlify: build command `node build.mjs`, output directory `dist`. Security headers (strict CSP with the one inline script allowed by hash) and cache rules are generated into `dist/_headers`.

## Contributing

Corrections need a public source. Open an issue with the link, or edit `src/data.mjs` and open a pull request. Open questions are in [DEVLOG.md](DEVLOG.md).

## License

Code: [MIT](LICENSE). Data belongs to its public sources, listed on `/about/#sources`. Figtree font: SIL Open Font License (`src/assets/fonts/OFL.txt`).
