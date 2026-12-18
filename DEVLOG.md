# DEVLOG

## 2026-12-18 — Mayon's alert level updates itself

- `watch-sources.yml` now publishes a change of Mayon's level by itself, only when it is certain: two checks an hour apart, each with PHIVOLCS's ticker and its daily bulletin agreeing (`scripts/update-mayon.mjs`, `scripts/lib/mayon.mjs`, `test/mayon.test.mjs`). It goes through a pull request and the normal check. The maintainer asked for updates only when something definitely changed, so there is no daily refresh of the "checked" date. Typhoon signals and city advisories still only open an issue. See the runbook, section 6.

## 2026-12-18 — Backup alert-check runs no longer show as cancelled

- The scheduled backup runs of `watch-sources.yml` waited behind the running chain, and GitHub cancelled them when the chain queued its next run (3 in a day; no checks were lost). A backup run now only looks whether the chain is running, restarts it if not, and ends. Backup and pull request runs have their own concurrency groups, so they can't replace the chain's next run. Same fix in BetterTabaco/tabaco-archive's Wayback job.

## 2026-12-17 — The hourly alert check really runs hourly

- GitHub ran only 5 of the 72 hourly scheduled checks between 14 and 17 December (it skips scheduled runs when busy). `watch-sources.yml` now checks once an hour inside a run of about 5 hours, then starts the next run itself (allowed with the built-in token); the schedule (every 6 hours) only restarts the chain if it stops. Each check compares with the latest `main`, so a fix merged mid-run doesn't raise a false alarm. The same fix went into BetterTabaco/tabaco-archive's Wayback job.

## 2026-12-14 — The city-site archive moves to its own repository

- New public repo **BetterTabaco/tabaco-archive** (#38). Two free GitHub Actions: a daily text snapshot of tabacocity.com.ph from its WordPress API (159 pages, 1,006 posts, 17 advisories, offices, programs, and the list of 2,863 uploaded files), so Git history shows every change the city makes; and Wayback Machine submissions every 2 hours (about 3,340 links, including the 22 budget and audit documents this site cites), recorded in `wayback/ARCHIVED.tsv`.
- Moved there from this repo: `scripts/archive-wayback.mjs`, the URL lists and `ARCHIVED.tsv` (13 snapshots). `archive/README.md` now points to the new repo. The home agent no longer needs to run the archiving (juuerlrsr/home#4). A separate repo keeps bot commits out of this one and off Cloudflare's build quota.

## 2026-12-14 — Hourly alert check on GitHub Actions (#28)

- New `.github/workflows/watch-sources.yml` runs the source watch every hour (alerts: Mayon level, typhoon signals, city advisories) and the full check on Sundays. When the site is out of date it opens an issue, or comments on the open one only when the report changed. It never edits the site. Based on the home agent's draft (juuerlrsr/home#5); changed from daily to hourly after the Mayon change went unnoticed on the site for three days.

## 2026-12-14 — Mayon lowered to Alert Level 2

- **Mayon is at Alert Level 2 (Decreased Unrest)**, down from Level 3. PHIVOLCS's daily Mayon bulletins read Level 3 up to 10 December and Level 2 from 11 December; PHIVOLCS also posted a bulletin announcing the lowering (its page shows the date as 5 August 2026, which conflicts with the daily bulletins, so we cite the 14 December daily bulletin instead). The city has posted nothing about the change yet (newest advisory 9 December).
- `ADVISORY` now points to the PHIVOLCS bulletin, with a new `by` field (`'PHIVOLCS'` or `'city'`) so the advisory lines say whose advisory it is. The Level 2 row is highlighted on Hazards and the emergency page. When the city posts its own advisory, switch `by` back to `'city'`.
- Found by the home agent's source watch (urgent from 12 December, `bettertabaco-last-check.md` in `juuerlrsr/home`); the site lagged three days because the daily check ran only in an open Claude session. An hourly GitHub Action for the alerts check is being added (#28).

## 2026-12-10 — Alert check date shown separately

- **`ADVISORY.checked`:** the advisory lines on Home, Contact, Hazards and the offline emergency page now say when the alert facts were last confirmed (10 December 2026), separate from `CHECKED` (all facts, still 5 December). Mayon is still Alert Level 3 (PHIVOLCS), there is no cyclone in the Philippine area, and the city's latest advisory (9 December) is routine daily monitoring. Prompted by the home agent's daily source watch (`bettertabaco-last-check.md` in `juuerlrsr/home`); confirmed on PHIVOLCS and the city site before editing.

## 2026-12-09 — Archiving the city website; San Miguel Island pin

- **Archive (#38):** the city site is about 2.2 GB (159 pages; ~2,100 PDFs, mostly procurement; images; videos). Instead of copying it, we submit its pages and documents to the Wayback Machine. New `scripts/archive-wayback.mjs` works through three lists in `archive/` (pages and non-procurement documents; procurement PDFs we link; other procurement PDFs), resumes where it stopped, and records every snapshot in `archive/ARCHIVED.tsv`. Bidders' sworn statements are left out (personal details). The home agent runs it on its scheduled runs (the maintainer's laptop is not used); it keeps its progress in `juuerlrsr/home`.
- **San Miguel Island pin (#32, by Hydr0xyTR):** an approximate centre pin from Wikipedia's coordinates; the note says it is not a boat landing. Part of #22.

## 2026-12-09 — COA audit opinions and balance sheet on the budget page

- **Audit opinions, 2017–2025:** a table under “What the auditors found”: COA’s opinion on Tabaco was **Qualified** every year, how many problems COA listed, and the gap between property in the books and the physical count. Each row links to the COA PDF page. Issue #34.
- **New cards:** the 2025 and 2024 findings (property records; real property tax receivables). The 2023 “88 lots” card now also cites COA’s 2023 report for the 76 unrecorded lots, and its ⓘ note now shows (card notes were never rendered before).
- **Chart:** “What the city owns and owes, 2002–2025”, assets and liabilities in billions. `lineChart` takes an optional second line.
- **How we got the figures:** BetterGov.ph’s Philippine Public Audits (audits.bettergov.ph, MIT) extracts COA’s Annual Financial Reports on LGUs. We downloaded the COA PDFs from its mirror, matched their SHA-256 checksums, and checked each opinion row (2017–2025) and four balance-sheet years (2010, 2020, 2024, 2025) against **images** of the pages, because the PDF text layer misaligns columns. All matched, except: the dataset’s third 2017 finding belongs to Bacacay (the next row), so we use COA’s text, not the dataset’s. The errors are written up in #36, to forward to BetterGov.ph. 2009 comes from the 2010 report’s comparison column.
- **Not used:** the dataset’s income class for Tabaco (4th; outdated, the city is 3rd class from 2025), and COA revenue figures (accrual basis; they differ from the DBM cash figures on the same page).

## 2026-12-09 — Bikol wording fixes from the maintainer

- Five Tabaco Bikol strings corrected by the maintainer: *sundan* (not *sunda*) for “follow” in two places, *daeng* (not *mayong*) for “without”, *Gabay* (not *Giya*) for “guide”, and *pirming* (not *parating*) for “frequently”. Home page and footer only; Filipino unchanged. “Dark mode” is still untranslated in both languages.

## 2026-12-07 — Governor Rosal no longer "Unconfirmed"

- The maintainer decided to show Noel E. Rosal as Governor of Albay without the *Unconfirmed* tag: he won and was proclaimed in May 2025, and news through November 2026 still calls him governor. The COC cancellation, appeal and DILG review stay in an ⓘ note with the same sources. If a final ruling removes him, update `OFFICIALS.higher`. Closes #11.

## 2026-12-07 — Budget breakdown updated to 2025

- **"A closer look" now shows 2025** (was 2024): income by source, spending by sector, and cash (₱1,341.48M → ₱1,380.16M), from DBM BESF 2027 Table F.13, Tabaco's row. The yearly totals for 2025 were already on the site; the lines now add up to them (₱1,143.12M in, ₱830.87M out).
- **New lines in 2025:** DBM's 2025 table lists Special Education Fund spending (₱23.81M) in its own column, which the 2024 table didn't; "other non-operating spending" (₱15.99M) and grants and donations (₱0.28M) are shown so the lines add up. Notes explain each.
- **How the row was read:** the PDF's text puts the spending columns on a continuation page without city names; rows were paired by order and confirmed by the totals (receipts ₱1,143.12M and spending ₱830.87M match FIN_HISTORY, and opening cash + receipts − spending = cash available, ₱1,653.73M). Column order (general, SEF, economic, social, debt) taken from the 2025 header.
- **Gaps fix:** the gaps list no longer says the 2025–2027 NTA is missing (it's on the budget page). Still missing: the city's approved budgets for 2025–2027 (issue #17, corrected).
- **Test:** `npm test` checks the breakdown adds up to its totals and matches the latest actual year in FIN_HISTORY.

## 2026-12-07 — Centred hero on small screens

- Below 900px, where the home hero stacks into one column, the logo, label, heading, text and buttons are centred (the maintainer's request). The Find a Service card stays left-aligned for easier reading and typing. Two-column layouts are unchanged. New `check:ui` check at 320, 375 and 768px.

## 2026-12-07 — "Tabaco Bikol"; logo credit

- **Name:** the site's Bikol is now called **Tabaco Bikol** (or "Bikol (Tabaco–Legazpi variety)") instead of "Central Bikol", in the docs, the translation issue form and the city facts. Linguists class it as the Tabaco–Legazpi–Sorsogon variety of Central Bikol; we use Tabaco and Legazpi forms only. Not "Albay Bikol", which names the different languages of western Albay. Defined in `docs/ARCHITECTURE.md`. The language code stays `bcl`.
- **City facts:** "Languages" now reads "Bikol (Tabaco–Legazpi variety), Filipino, English", with a note explaining the name (source: Wikipedia, Central Bikol dialects).
- **`AGENTS.md`:** rules and commands for AI coding assistants contributors may use: sources first (never guess numbers), `esc()`, works without JavaScript, no new third-party requests, accessibility checks, Tabaco Bikol only, generated files, Git rules (branch and pull request, no merging without the maintainer, no AI session links in commits), and the source watch's limits. Points to the docs instead of repeating them. Private agent rules stay out of the repo.
- **Logo credit:** the logo was made by juuerlrsr, **based on the BetterGov.ph logo**. Said on the About page, in the README, in the published SVGs and in the code.

## 2026-12-07 — Issues for every gap; emergency page update button; "maintainer"

- **Issues #9–#23:** one per unconfirmed fact (#9 Ziga hospital numbers, #10 2023 poverty incidence, #11 Governor Rosal), per gap (#12–#21), plus exact pins for four tourist spots (#22) and a native-speaker translation review (#23). Each says what the site shows, why, where to check and what to edit. Issue #1 updated (deploy and public done; FY2020 moved to #16).
- **GAPS deduplicated:** the barangay and budget gaps were listed twice; PSGC codes were already on the site.
- **Emergency page:** a green **Online** label when connected (Offline shows as before) and a **Check for updates** button, shown only online. It compares the saved copy's version (the service worker cache name) with the site's `sw.js`; if they differ, it downloads the new page first, then reloads, so a failed update never loses the saved numbers. New `check:ui` check.
- **`docs/ARCHITECTURE.md`:** how the site is built and why, for contributors and maintainers: stack (no framework), layers, design decisions, what loads when (the search index is fetched only on first keystroke; there are no images to lazy-load), rules, testing, trade-offs and a study path. Linked from README, CONTRIBUTING and SOURCE-MAP.
- **Wording:** the project's lead is "the maintainer", not "the owner", throughout the repo.

## 2026-12-07 — Source watch script

- **`scripts/watch-sources.mjs`** (`npm run watch`): a check to run by hand now and on a schedule later (planned: a separate Claude Code cloud agent, like the home agent). It reports; it never edits the site.
  - **Alerts** (`--alerts`, about 10 s): Mayon's level from PHIVOLCS (WOVODAT) compared with `ADVISORY` in data.mjs; PAGASA's tropical cyclone bulletin, flagging Albay under a wind signal; new city advisories (the city's `tabaco_advisory` feed) other than the routine daily monitoring.
  - **Contacts:** the 13 hotline numbers cited to the city must still appear on its home page or CDRRMO page; numbers there that the site doesn't list are reported (two regional Coast Guard numbers are skipped on purpose).
  - **City news** from the last 7 days, and **every source link** (blocked sites are counted, not guessed).
  - Exit code 2 when something is urgent; `--json` for an agent.
- PHIVOLCS servers don't send their intermediate certificate; the script adds GlobalSign's public one (`scripts/certs/`) instead of switching verification off.
- First run: all clear. Mayon Level 3 matches the site; no cyclone; all 13 city numbers found; 112 of 122 source links open, 9 block automated checks, 1 times out (DOH Bicol bike-lanes page).
- **`docs/EMERGENCY-RUNBOOK.md`:** how to keep the site right during hazards: how often to run the watch, what to edit and where it shows, publishing fast (admin override of the check), confirming it's live, manual checks when tools are down, and the planned schedule. Linked from README, SOURCE-MAP, DEPLOY, CONTRIBUTING and the script.
- **Docs stay current:** `test/docs.test.mjs` fails when a source file, script, test or doc is missing from `docs/SOURCE-MAP.md`. The map now lists `docs/`, the link-preview code and the social card. `sitemap.xml` and `/sitemap/` were already generated from `PAGES`.
- **Not yet tested against a live typhoon bulletin** (none active); the Albay signal parsing should be checked during the next storm.

## 2026-12-07 — Link previews and metadata; PhilSys confirmed

- **Link previews:** every page has Open Graph and X (Twitter) tags: site name, title, description, URL, language (`en_PH`, `fil_PH`) and a 1200×630 social card (`social.png`, made by `scripts/make-icons.mjs` with the Figtree font). Shared links on Facebook, Messenger and Viber now show the card.
- **Home-screen icon** for the whole site (`apple-touch-icon.png`, white logo on blue). The emergency page keeps its red SOS icon.
- **Structured data** (JSON-LD `WebSite`) on the home page, saying plainly that it's unofficial and volunteer-run.
- **Descriptions:** every page has its own, 50–200 characters; the Filipino and Bikol home pages are translated (drafts). Fixed short ones on Terms, Sitemap and 404.
- **Tests:** `build.test.mjs` checks descriptions, preview tags, canonical and `og:url`, the image files and the structured data.
- **PhilSys:** the maintainer confirmed the link (psa.gov.ph/philsys); the "Unconfirmed" tag is removed. Automated checks couldn't open it because the site blocks them.
- **Accessibility on every change:** CI runs `check:a11y` on every pull request, and the "Protect main" ruleset blocks merging unless it passes.

## 2026-12-07 — Phone menu fix

- **Bug (reported by the maintainer on a phone):** menu links didn't open pages.
  - The header is sticky, so the open menu can't scroll with the page; on a phone with browser toolbars, the last links (Transparency, Tourism, Hazards, Contact) sat below the screen edge, out of reach.
  - The menu closed whenever focus left it. Safari doesn't give a tapped link focus, so the menu could close just before the tap landed.
- **Fix:** the open menu fits between the header and the screen bottom and scrolls inside itself (`overscroll-behavior: contain`). It closes on Escape, a tap outside, or keyboard focus moving elsewhere, but not on a tap that moves focus nowhere.
- `check:ui`: new check on a 560 px tall phone, in English and Filipino.

## 2026-12-07 — Keep Cloudflare Web Analytics

- **Maintainer's decision:** keep Cloudflare Web Analytics (already on for the zone) to improve the site. It uses no cookies and collects no personal data. About a third of Better LGU sites use analytics, most often Google Analytics.
- The CSP now allows `static.cloudflareinsights.com` (script) and `cloudflareinsights.com` (reports). Before, it blocked the beacon, so nothing was counted and every visit logged a console error.
- The About page's Privacy section, README, CONTRIBUTING, SOURCE-MAP and DEPLOY say so. Other script-injecting Cloudflare features stay off.
- `main` is protected by the ruleset "Protect main": pull requests with a passing check only.

## 2026-12-07 — Search words, logo files and credit; cleanup

- **Emergency search:** `sulo` (burn) finds the fire station; `dismayo` and `himatay` (faint) find the hospital. Meanings from the maintainer.
- **Logo:** clean SVGs published at `/brand/logo.svg` (blue), `logo-white.svg` and `logo-black.svg`, made by the build from `src/assets/brand/logo.svg`. The logo is credited to its maker, juuerlrsr, on the About page, in the README and inside each SVG.
- `www.bettertabaco.org` now works (maintainer set it up). It serves the same pages; the canonical link points search engines to the bare domain.
- Local backup branches from the history rewrites deleted and old objects purged. GitHub still serves commit `2036e88` by its ID until GitHub Support purges it (maintainer to request).

## 2026-12-05 — Emergency page: save reminder moved

- The "Save this page" box sat between "Call for help" and the hospitals, about two phone screens down, and split the numbers. Now:
  - **Top:** a small tip under the title: "Save this page: it works without signal. How to save it", with a one-tap **Add to Home screen** button where the browser offers it. Hidden while searching, after installing, when opened from the home screen, or once closed with × (remembered in this browser, `emg-tip`). Hidden without JavaScript, since offline saving needs it.
  - **Bottom:** the full box after all the numbers: Add to Home screen, **Share with family** (new, where the phone can share), print or save the wallet card, the phone steps shown openly (no longer folded away), and a note that a saved copy only updates when opened online.
- `check:ui` has a new check for this (tip size, numbers on the first screen, box last, search, ×).

## 2026-12-05 — Readable source, minified output, source code map

- **Prettier** (pinned 3.10.2) formats all code; `npm run format`, and CI fails on unformatted code. Formatting changed no output: the built pages were identical.
- **esbuild** (pinned 0.28.2) minifies the shipped CSS and JavaScript in `build.mjs` (site JS 32 KB → 18 KB). Contributors now run `npm ci` once.
- **`docs/SOURCE-MAP.md`:** a file-by-file map and a "what to edit for common changes" table, linked from the README and CONTRIBUTING.

## 2026-12-05 — bettertabaco.org is live

- **https://bettertabaco.org** is live: custom domain active with its certificate; `http://` redirects to `https://`. PR #3 merged, and production built from `8737902`.
- **The build command was reset to empty** a second time (probably the dashboard settings form saved with a blank command), so builds failed with "Output directory dist not found". Set back to `node build.mjs`. If builds fail again, check **Settings → Builds & deployments** first.
- **(Superseded 2026-12-07: analytics kept and allowed.)** Turn off Web Analytics for the `bettertabaco.org` zone. Cloudflare injects its beacon on the custom domain (not on pages.dev). The CSP blocks it, so nothing is sent, but every page view logs a CSP error. Also optional: `www.bettertabaco.org` plus a redirect to the bare domain.
- **Mistake, fixed:** the `.wrangler/` cache (Cloudflare account ID, and an account name containing the maintainer's email) was committed to `site-v1` in `2036e88` and pushed. It was removed from the branch within a minute and is now ignored. The old commit stays viewable on GitHub by its ID until GitHub Support purges it.

## 2026-12-05 — Live on Cloudflare Pages

- **https://bettertabaco-org.pages.dev** is live. Pages project `bettertabaco-org`, Git-connected to BetterTabaco/bettertabaco.org; `main` is production, other branches get previews.
- **First build failed:** the project was created with an empty build command and output folder ("unable to submit build job"). Set to `node build.mjs` and `dist` through the Pages API, then rebuilt `main` (`83b8552`).
- **Checked live:**
  - all main pages, the search index, the service worker, manifest, sitemap and robots return 200; `/nope` gets the site's 404 page;
  - the `_headers` rules are applied (CSP, HSTS, nosniff, referrer and permissions policy; immutable caching for assets; no-cache for sw.js);
  - in headless Chrome: no script errors, no third-party requests, search, map tools and emergency search work, and the offline worker installs.
- **Next:** the custom domain bettertabaco.org (needs its DNS on Cloudflare), and keep Web Analytics off (it's off).

## 2026-12-05 — Deployment guide; loose ends

- **`docs/DEPLOY.md`:** step-by-step Cloudflare Pages setup, the custom domain, the Cloudflare features to keep off (they inject scripts the CSP blocks), live-site checks, previews, rollback and troubleshooting. The README's Deploy section points to it.
- **Open questions for the maintainer:**
  - Is `bettertabaco.org` registered, and on Cloudflare DNS?
  - Branch rules for `main`: possible now that the repo is public (free plan). Proposed: block deletion and force pushes, require a PR with the **check** status, admin bypass.
  - The old personal repo `juuerlrsr/BetterTabaco` still has issue #1 open, and PR pages with the old author email. Archive or delete it?
  - What "sulo" and "dismayo" should find in the emergency search.
  - A simpler favicon for 16 px tabs, if the maintainer wants to draw one.

## 2026-12-05 — Moved to the BetterTabaco organization

- The project now lives at **BetterTabaco/bettertabaco.org** (private at the move; since made public by the maintainer). `main` and `site-v1` were pushed there with full history, into the empty repo the maintainer had created.
- The maintainer's personal repo `juuerlrsr/BetterTabaco` stays as their own copy, with PRs #2 and #3. The launch follow-ups issue was recreated as issue #1 in the new repo.
- **Before the move:**
  - all commits were rewritten to the maintainer's GitHub no-reply address (from their personal email);
  - every mention of the local assistant-notes file was removed from history (its ignore rule now lives in `.git/info/exclude`).
- **Links:** every link to the repo now points to the new address, including the footer buttons, "Tell us" and "Have a public source?". They work for visitors now that the repo is public.

## 2026-12-05 — Header fixed; blue logo; logo on the home banner

- **Header:** the wider logo pushed "BetterTabaco" under the menu between 1240 and about 1500 px (cut to "BetterTabac"). The logo and name no longer shrink, and the header logo is 30 px tall (22–24 px on small phones).
  - On screens 360 px and narrower, padding and gaps are tighter so the theme and Menu buttons keep their size at 320 px.
  - `check:ui` now measures the header at 1240–1700 px (en, fil, bcl) and on 320–390 px phones.
- **No animation:** the header logo no longer tilts on hover, as the maintainer asked.
- **Blue logo,** as on the other Better LGU sites (maintainer's note): brand blue in the header, the footer's light blue in the footer. It matches "Tabaco" in the name.
- **Home banner:** a large white logo above the "Tabaco City, Albay" pill, not animated and hidden from screen readers.

## 2026-12-05 — Tests and CI; three bugs they found

- **`npm test`** (`test/`, Node's test runner): data, search words and the built output. That covers sources, barangays, hotlines, places and pins inside their barangays, the loose spelling, Bikol words, links and anchors, the search index, the CSP hash and the offline files. 45 tests.
- **`npm run check:ui`** (`scripts/check-ui.mjs`, with a shared helper in `scripts/lib/browser.mjs`): real clicks, taps and typing in headless Chrome. It covers map zoom and the scale bar, popups, full screen on a phone, the tourism filter, both searches and past layout bugs. 8 checks.
- **The build** now stops on an unknown source key; before, the citation was silently dropped.
- **GitHub Actions** (`.github/workflows/check.yml`): build, tests, UI and accessibility checks on every pull request and every push to `main`. No deploy.
- **Bugs the new checks found** (all fixed):
  - **Emergency search** (from the Bikol search change, already on `main`): a scoping slip threw an error after filtering, so the result count, the "No match" message and hiding the save card stopped working.
  - **Tourism:** the invisible "Skip the map" link sat over the "All" filter button and could take its clicks.
  - **Header logo:** squeezed by the menu to about two-thirds of its size.
- **Still open:** where to deploy is the maintainer's choice (Cloudflare Pages, Netlify or GitHub Pages).

## 2026-12-05 — The maintainer's logo

- **New logo, by the maintainer:** a sun with rays over Mayon, with clouds and a tabak (bolo knife).
  - Cleaned from the Inkscape export with `scripts/clean-logo.py`: metadata removed, one path, absolute coordinates rounded to 0.01 and written back as short relative commands. 7.3 KB → 3.6 KB, and it looks identical to the original at 600 px.
  - Kept as `src/assets/brand/logo.svg`, the one source.
- **Where it's used:**
  - Header and footer: the logo in the text colour (navy, white in the footer and in dark mode), 36 px tall.
  - Favicon: the white logo on a blue tile.
  - Emergency home-screen icons: the white logo above a bold "SOS" on red. The maskable icon is kept within the safe zone.
- `scripts/make-icons.mjs` (headless Chrome, no packages) replaces `make-icons.py` (Pillow).
- **Note for the maintainer:** at 16 px (browser tabs) the logo is very small because it's wide and detailed. A simpler favicon (say, the sun and tabak only) would read better if you want to draw one.

## 2026-12-05 — Search keywords: only Tabaco–Legazpi Bikol

- The maintainer noted that some Bikol keywords weren't Tabaco Bikol. Tabaco speaks Central Bikol, Tabaco–Legazpi dialect (eastern Albay). References file it under "Tabaco–Legazpi–Sorsogon". The maintainer says Sorsogon speech is quite different, so words used only in Sorsogon or Naga are left out. Western Albay towns (Oas, Ligao, Guinobatan) speak Miraya Bikol, so their words aren't used.
- Each Bikol keyword was checked against Wiktionary's Central Bikol entries:
  - Kept: tabang, kalayo, linog, baha, bagyo, abo, aksidente.
  - Corrected: hilang (sick; "helang" is a misspelling) and wara (Tabaco–Legazpi for none/absent; "mayo" is the Naga form).
  - Added: lunod (Tabaco–Legazpi) and butod (Legazpi), both meaning drowned.
  - Removed: kawat (in Bikol it means a play or game; it's Cebuano for steal), lunop and nalumos (no source found).
- Filipino and English keywords are unchanged. The maintainer can add Tabaco words a dictionary doesn't have.

## 2026-12-05 — Search: Bikol spellings and everyday words

- **Loose spelling** in the emergency page's search and the site search, applied to both the query and the text: o=u, e=i, ca/co/cu=ka/ko/ku, iya=ya, hyphens ignored. Spaced words also match joined.
  - So polis/pulis, linog/lenog, koryente/kuryente, calamidad/kalamidad, ambulansiya/ambulansya and hold up/holdup/hold-up/holdap all find the same number.
  - The function is `loose` in `src/emergency.mjs`, reused by the build's search index. `site.js` has the same one-liner; keep the two in step.
- **More everyday words** (Bikol, Filipino, English) on each number:
  - tabang, lunop, linog, bakwit, nalumos, helang/may helang, kalayo, disgrasya, bangga, mayong kuryente/tubig, holdap, kawat, snatcher, buntis/manganak, sugat, lahar and others.
  - The search box example now reads "sunog, baha, linog, holdap, ospital".
- **Tighter results:** a section's own words (e.g. "bagyo" for the typhoon signals) show the whole section only when none of its numbers match by themselves. So "kuryente" shows ALECO, not the water district too.
- **Open question for the maintainer:** "sulo" and "dismayo" (from the maintainer's request) find nothing yet. Their meanings weren't confirmed, so they aren't mapped to any number. Tell us which number each should find.

## 2026-12-05 — Footer buttons fixed

- "Report a data issue" and "Contribute code" lost their side padding and icon gap: the general footer-link rule (`.foot a`: inline-block, `padding:4px 0`) out-ranked `.btn-foot`. The rule is now `.foot .btn-foot` (44px tall, 16px padding).

## 2026-12-05 — Punta Beach and Beauyon pinned exactly

- **Punta Beach:** from its Google Maps listing (plus code CQ48+C23, i.e. 7Q55CQ48+C23), at the northwest tip of San Miguel Island, in Barangay Rawis. Google lists it as a resort; the popover says so.
- **Beauyon:** from its Google Maps listing "BeauYon-Mayon" (7MR9+QGV, Mt Mayon Park Rd), in Buang just north of the Planetarium.
- Both plus codes were decoded against Tabaco and checked to fall inside those barangays. Both are cited as `gmPunta` and `gmBeauyon`.
- **The maintainer chose barangay-level pins for Oras Falls (Oras), Sagurong Marine Sanctuary (Sagurong) and Tabak making (Cobo).** They stay hollow "approximate" pins, as does San Miguel Island.
- All 11 places are now on the map: 7 exact, 4 approximate.
- The map gets 46 units of top padding so a pin on the island's northern tip isn't cut off.

## 2026-12-05 — Tourism: every place on the map (approximate pins), type filter

- **Approximate pins:** places without an exact location but with a known barangay get a hollow, dashed pin in the middle of that barangay (or of San Miguel Island). The popup and screen-reader label say "Approximate location: somewhere in Barangay X".
  - Oras Falls (Oras), Sagurong Marine Sanctuary (Sagurong), Beauyon (Buang), Tabak making (Cobo), San Miguel Island.
  - Exact pins stay solid, from OpenStreetMap.
  - Set with `area` in `TOURISM`; replace it with `at` once a source gives the spot.
- **Still off the map:** Punta Beach. "Punta" isn't a barangay and no source says where it is. The caption says so.
- **Filter:** All, Heritage & culture, Nature & views, Sea & islands (`cat` in `TOURISM`, `TOURISM_CATS`). It hides cards and map pins together, shows counts, and announces "N places shown".
  - The buttons appear only with JavaScript, and an open popup closes if its pin is filtered out.

## 2026-12-05 — Full-screen map; boulevard research (open question)

- **Full screen:** a button beside + / − on every map, and on small maps (under 560 px) the first tap opens full screen instead of selecting. That's where shapes are big enough to pick.
  - It's not the Fullscreen API, because iPhones don't support it for elements. The map is fixed over the page, the rest of the page is made `inert`, and page scroll is locked.
  - The view box takes the screen's shape, so a portrait phone shows real land and sea above and below Tabaco. It refits on rotation.
  - Exit with the button, Escape, or the phone's Back. Full screen adds a history entry, and the scroll position is kept.
  - In full screen on phones, the popup is a sheet at the bottom.
  - Tested with emulated touch: tap to open, tap a barangay, pinch, pan, rotate, Back.
- **Map data widened** for full screen: land is now about ±39 km N–S and ±22 km E–W around the city. There are two levels of detail, coarse far away and detailed near Tabaco. Roads now include `trunk` (Maharlika Highway) so the network doesn't break up.
  - Fixed a bug in `make-map.mjs`: Douglas–Peucker dropped closed rings, so whole islands vanished.
  - Map pages are now about 50 KB gzipped, up from about 25 KB.
- **San Vicente "New Road" added to /tourism/** (the "new boulevard"; the maintainer found it via a Google search).
  - It is the Tabaco City Bypass Road, which OpenStreetMap maps from the Ligao–Tabaco Road at San Vicente south into Matagbac. The pin is at the San Vicente end.
  - Sources: DOH Bicol release (bike lanes and walk paths launched 14 Feb 2025, ribbon-cutting with the mayor, a 205-cyclist fun ride); a Bicol Travel Guides TikTok (locals call it "New Road", open Mayon view); a Lakwatserong Irigenyo Facebook post (food trip there).
  - The popover adds the planned San Vicente–San Lorenzo link via Matagbac and Pinagbobong, still under construction (Drawing is Real Facebook post), and says the food stalls are informal.
  - Social posts are cited only for what they show (name, view, food stalls), not for official facts.
  - Bonto Boulevard (coastal, Quinale) also has no source on whether it is still busy.

## 2026-12-05 — Map popups, icon pins, touch

- **Popups:** selecting a barangay or pin (tap, click or Enter) opens a small card instead of jumping to the table. The card's **View more** button goes to the row or place card and flashes it.
  - Barangay card: name, 2020 population and its rank of 47, "Poblacion" where it applies, and on the Hazards map whether it has land in the 6-km zone.
  - Pin card: name, where it is, and the first sentence of its description.
  - On wide maps the card floats beside the shape and follows it while you zoom or pan. On maps narrower than 560 px it sits under the map so it never covers it or runs off-screen.
  - The selected shape stays highlighted.
  - It closes with ×, Escape or a tap elsewhere, and focus moves into the card and back to the shape.
  - Without JavaScript, barangays and pins are still plain links to the row or card.
- **Icon pins:** the tourism pins show what each place is instead of a number: church (St. John the Baptist), heritage building (Bahay na Bato), tree (Hiraya Manawari), planet (Mayon Planetarium). The place cards use the same icons. New icons are in `src/icons.mjs`: `church`, `landmark`, `tree`, `planet`.
- **Touch, tested with emulated touch on a 390 px phone:**
  - Tap opens the card and View more works.
  - A one-finger swipe over the map at full view scrolls the page.
  - Pinch zooms, and one finger pans once zoomed.
  - The hover tooltip is mouse-only.
  - Neighbouring tiny barangays (e.g. Magapo beside Comon) are hard to tell apart at full view on a phone; zooming in separates them.
- **Fix:** the map script crashed on small screens (a missing reduced-motion variable), which stopped focus moving into the popup there.

## 2026-12-05 — Map: zoom, highway, neighbouring towns, tourism pins

- **Zoom and pan** on every map: + / − / reset buttons, drag, pinch, and Ctrl/⌘ + wheel. A plain mouse wheel still scrolls the page.
  - Zoom runs from 1× to 8×, and the view can't leave the map's own area.
  - The scale bar is redrawn at each zoom (5 km down to 500 m).
  - Labels, pins and the north arrow stay the same size on screen.
  - A drag never opens the barangay under it. When a keyboard user tabs to a barangay that's out of view, the map moves to show it.
  - Zoom changes are announced to screen readers.
  - On phones the buttons sit in a row above the map.
  - Without JavaScript the map is complete, just fixed.
- **National roads:** OpenStreetMap `highway=primary` ways, which here are N630 (Legazpi–Tabaco–Tiwi) and N636 (Ligao–Tabaco). They are fetched by `make-map.mjs` through the Overpass API and credited "© OpenStreetMap contributors, ODbL" on every map. Route labels are placed inside Tabaco.
- **Neighbouring towns:** Bacacay, Guinobatan, Ligao City, Malilipot, Malinao, Oas, Santo Domingo and Tiwi, from the same PSA/NAMRIA bundle. Each name sits at the roomiest point of its visible area, with no borders or leader lines (the land stays one piece).
  - The legend says they are not part of Tabaco and lists them for screen readers.
  - On phones the four smallest labels (Oas, Tiwi, Guinobatan, Santo Domingo) show only once you zoom in.
- **Tourism pins (/tourism/):** only places that OpenStreetMap maps under a matching name, each checked to fall inside its barangay.
  - Pinned: St. John the Baptist Parish Church (San Juan, a poblacion barangay), Bahay na Bato (OSM "Manalang Ancestral House", in Cormidal), Hiraya Manawari Nature Park (San Vicente), Mayon Planetarium (Buang).
  - **Not pinned, location unconfirmed:** Tabak making in Cobo (no single spot), San Miguel Island (already on the map), Sagurong Marine Sanctuary, Punta Beach, Oras Falls, Beauyon. Add `at: [lon, lat]` in `TOURISM` when a source confirms one.
  - Pins 1 and 2 are 280 m apart and overlap until you zoom in.

## 2026-12-05 — Barangay map

- **Where:** a map of the 47 barangays at the top of /barangays/, and a danger-zone version under "Mayon alert levels" on /hazards/. Tourism pins are planned next, for places whose location can be confirmed.
- **How it works:** inline SVG drawn at build time by `src/map.mjs`, with no library, map tiles or outside requests, so it works offline and keeps the privacy rules.
  - Each barangay is a link to its table row.
  - Typing in the table's search box lights up the matches on the map.
  - Labels show on hover and keyboard focus.
  - A "Skip the map" link lets keyboard users jump past it.
  - Labels are drawn bigger on phones.
- **Data:** `src/map/tabaco.topo.json` (30 KB, 1,768 points), Tabaco's file from faeldon/philippines-json-maps v1.1.1 (PSGC 3Q 2026). That project converts OCHA's COD-AB boundaries by NAMRIA and PSA (CC BY-IGO), and the credit is shown under each map.
  - `scripts/make-map.mjs` downloads the 23 MB bundle, checks its SHA-256 against the release's SHA256SUMS, and keeps only Tabaco's file.
  - All 47 names match `BARANGAYS`.
- **Data not used:**
  - OpenStreetMap has no barangay boundaries for Tabaco, only the city's outline, which runs through the sea.
  - OCHA's own download is 360 MB–1 GB, and its query service was unreachable.
- **Hazard version:**
  - Shades Oson, Mariroc, Comon, Magapo and Buang (PHIVOLCS, June 2023).
  - Draws a dashed 6-km ring around the summit (13.2567° N, 123.685° E, from Wikipedia; it matches where Tabaco's official boundary meets the crater).
  - The caption says only part of each barangay is inside and the map is approximate.
- **Surrounding land:** neighbouring towns are drawn as one plain landmass (Bicol's provinces from the same release, clipped to the map frame and simplified, about 8 KB), so the sea can be blue and the coast reads naturally. Only Tabaco's barangays are clickable.
- **Accessibility:**
  - The smallest poblacion shapes are under 24 px. WCAG 2.5.8 exempts map shapes because their size is essential, and every barangay is also a full-size row in the table. `check:a11y` skips them on that basis.
  - Possible later: a zoomed inset of the town proper.
- **Note button:** the "i" is redrawn as a clearer lowercase i (smaller dot set higher, a wider gap, a flag on the stem). The old one blurred into a capital I at text size.

## 2026-12-05 — Tourism page

- **New `/tourism/`** (maintainer request), in the menu as "Tourism". Data in `TOURISM` (`src/data.mjs`).
  - **Places:** the city's 10 listed attractions, each with its barangay and only what sources say. The city's own pages give just a tagline, so some cards are short.
  - **Festivals:** Tabak Festival and Tagati Festival.
  - **Getting here:** air, land and sea, including Catanduanes ferries.
  - **Stay safe:** Mayon danger zone barangays, and Coast Guard suspensions of boat trips.
  - **Tourism office:** City Hall, 8–5 weekdays, Facebook.
- **Policy:** no hotels, restaurants or tour operators; listing businesses is hard to keep neutral and current.
- **Fixed a wrong fact:** the Tabak Festival was listed as "third week of March, ending on Charter Day", from Wikipedia. The Tourism Promotions Board and Proclamation No. 1286 (2026) put it at 15–24 June, ending on the feast of St. John the Baptist. Updated on /statistics/.
- **Buang:** the planetarium and Beauyon are in Buang, which PHIVOLCS lists among barangays with land in the 6-km Permanent Danger Zone. The cards say so; we did not claim the sites themselves are inside it.
- **Not used:**
  - The 15-minute Oras Falls trek (BusinessMirror page blocked our check).
  - "Planetarium inside the danger zone" (not in the cited page).
  - The Tabaco Presidencia marker.
  - The Agi-Fiesta (no date found).
  - Ferry fares and the San Miguel boat schedule (not published).
- **Open:** hours and fees for attractions, a tourism office phone or email, and whether the Hiraya rest area is finished.
- Statistics' "Places to visit" list is now a link to the new page.

## 2026-12-05 — Hotline bar, one more name story

- **Hotline bar:** full width and always one line (maintainer: the second line wasted space at the top).
  - Lower-priority items drop out as the screen narrows: City Hall, then Coast Guard, Fire, Police, All hotlines.
  - Phones get short labels: "Call 911 · Rescue 0995 290 5288 · Offline page →".
  - Priorities are in `HOTBAR` in `build.mjs`; breakpoints are `.hotlines .p*` in `site.css`, with wider ones for Filipino and Bikol.
  - Tested at 15 widths in all three languages.
- **Folk stories:** added the oldest written explanation found: Juan Álvarez Guerra, *Viajes por Filipinas* (1887), says the name comes from tobacco plants. The passage was read in the Project Gutenberg text. The note says he cites no source and his crop list for Tabaco has no tobacco.
- **Researched but not used** (sources too weak):
  - "Ata bako ako" ("it's not me"), from anonymous blog comments.
  - Pagkamoot as a woman healer, from a 2008 travel-agency blog. The city's Local Tourism Plan 2020–2025 reportedly has this version; if someone finds a public copy, it can be added.
  - The "tobacco" claim on blogs and Wikivoyage, which have nothing cited.
  - No local historian, academic or news source on the name was found.

## 2026-12-05 — Printable wallet card

- Printing /emergency/ (maintainer request) now gives one compact cut-out card, about 128 × 97 mm, on a single page.
  - Contents: 911, the four CDRRMO numbers, then every other number in two columns with short labels. A one-line Mayon and evacuation tip, and a small footer with "bettertabaco.org/emergency" and the date the numbers were checked.
  - No sources or disclaimers, to save paper; the screen version still has them.
  - Red accents are borders and text, not backgrounds, so it stays readable on black-and-white printers and when browsers skip backgrounds.
  - **Save card as image** (maintainer request): the same card is drawn as an SVG at build time (`cardSvg` in `src/emergency.mjs`, kept in a `<template>`). The page turns it into a 2560 px PNG on the device, so it works offline with no outside service. On phones it opens the share sheet ("Save image"); elsewhere it downloads `tabaco-emergency-numbers.png`. The button appears only once the image is ready. If you change the print card's layout, change `cardSvg` too.
  - The button is now "Print a wallet card". Print-only (`.pc` in `src/emergency.mjs`); built from `HOTLINES`, so it updates with the data.

## 2026-12-05 — Note button, Mayon icon, folk stories

- **Note (ⓘ) button** redrawn (maintainer: the old one was ugly and dropped below the text).
  - The "i" is now a drawn shape centred in the circle, not an italic font glyph.
  - The circle is 0.85 em, smaller than the text height.
  - The build wraps the last word plus the button in a no-break span (`glueNotes` in `build.mjs`), so the button never starts a new line on its own.
  - It keeps a 30 px tap area. Tested: 355 buttons on 11 pages at 5 widths, all on the same line as their text.
- **Mayon icon** is now a single cone with a flat crater, not a mountain range.
- **Logo:** the maintainer will design a new one. The current mark is `MARK` in `src/icons.mjs`; `favicon.svg` and the emergency icons (`scripts/make-icons.py`) need updating at the same time.
- **Folk stories** about the name: a new section on /statistics/#lore (`LORE` in `src/data.mjs`).
  - Two stories come from the city's Open Information page: the angry father and the wedding at Pagkamoot. A third comes from Wikipedia: the lost traveller, which Wikipedia doesn't source, so a note says so.
  - All are labelled as legends, not history.
  - Not included: the "named after tobacco" claim and the 1966 seal resolution. No reliable source found; both added to `GAPS`.

## 2026-12-05 — Accessibility pass (screen readers)

Maintainer request: make the whole site fully accessible, especially for screen readers. Audited all 18 pages in light and dark mode, then fixed:
- **Dark-mode contrast:** white text on the light-blue language pill and small buttons was 2.7:1; now dark text.
- **Duplicate id** `live` on /hazards/ broke the screen-reader announcement area there; the section is now `#updates`.
- **Heading skip** on /procurement/ (h1 → h3): added a hidden "Procurement at a glance" h2.
- **Tables:** the chart "Show as table" tables had no caption, and wide ones were clipped on phones. They now have captions and sit in keyboard-scrollable boxes.
- **Dark-mode button** announced two different states at once ("Dark mode on. Switch to light mode, pressed"). It now has one fixed name, "Dark mode", and an on/off state.
- **Search:** the arrow-key-selected result had no visible highlight (CSS selector bug). Fixed, and added a left bar. The result count is now announced once typing pauses, not on every key.
- **Banner "×":** hiding it left keyboard focus on nothing. Focus now moves to the logo and the screen reader says where the emergency link still is.
- **Small tap targets:** breadcrumb, footer, util-bar and card links are now at least 24 px tall.
- **Hotline bar on phones** was a sideways strip with a hidden scrollbar, so "Offline emergency page" was off-screen. Below 1200 px it now wraps and shows 911, CDRRMO and the two links; the other numbers are one tap away.
- **Tested:** skip link, search (arrows, Enter, Esc, announcements), popovers (open, Esc, focus returns), dark-mode toggle and banner with keyboard events in headless Chrome. No sideways scrolling at 320 px on any page.
- **New `npm run check:a11y`** (`scripts/check-a11y.mjs`) repeats the audit on every page; it's in the PR checklist.

**Open question:** the /fil/ and /bcl/ pages are marked `lang="fil"`/`lang="bcl"`, but names, data and some labels on them are still English, so a screen reader may read those parts with a Filipino accent. Marking each English part with `lang="en"` would fix it; worth doing when more pages are translated. Not yet tested with a real screen reader (TalkBack, VoiceOver, NVDA): the checks above use Chrome's accessibility tree.

## 2026-12-05 — Offline emergency page

- **Search added** (maintainer request):
  - **Emergency page search box:** works offline, filters cards and sections as you type. It matches names, numbers and everyday words in English, Filipino and Bikol (`EMG_KW`, `EMG_SECTIONS` in `src/emergency.mjs`), e.g. sunog → fire station, baha → CDRRMO, bulkan → Mayon, lumikas → evacuation centers, kuryente → ALECO.
  - 911 always stays visible during a search.
  - "Save this page" moved below the numbers, so numbers come first in an emergency.
  - **Site search:** the emergency page and each of its sections are now at the top of the index for those words. Hotline entries also carry the everyday words.
  - Tested in headless Chrome with 11 queries.

- **`/emergency/`** (maintainer request: a page that can be saved offline and added to the home screen):
  - Standalone page with system fonts, inline CSS and one small script, about 20 KB in total.
  - Big tap-to-call cards. An office with several numbers gets one card with stacked number buttons.
  - Sections: 911, CDRRMO (4 numbers), police, fire, coast guard, PSO, Red Cross; hospital (marked unconfirmed); Mayon levels with the last advisory highlighted; wind signals; evacuation centers; utilities and City Hall.
  - Large text, 56–84 px targets, high contrast in light and dark mode, prints cleanly.
- **Offline:** `dist/sw.js` (generated) precaches the page, its script, the manifest and an icon, and is registered on every page. If any page can't load offline, the cached emergency page is shown with a note.
  - **Tested** in headless Chrome with the server shut down: `/emergency/` loads from cache, and `/budget/` falls back to it.
- **Home screen:** the manifest is scoped to `/emergency/` ("Tabaco SOS", red theme, 192/512 and maskable icons), plus an Apple touch icon.
  - An "Add to Home screen" button appears when the browser offers installation.
  - Step-by-step instructions for Android and iPhone otherwise.
- **Banner:** on every page, "Save Tabaco's emergency numbers on your phone…" with *Open and save* and a dismiss button. The dismissal is remembered in `localStorage` (`emg`) and hidden before paint. Translated for /fil/ and /bcl/.
- **Hotline bar** now links to "Offline emergency page →". The page is also in the footer, sitemap and search.
- **Privacy text** on /about/ updated to mention the offline cache and the `emg` key.
- **Headers:** `/sw.js` and `/emergency/*` are served with `no-cache`, so updates reach phones quickly.

## 2026-12-05 — Contributor docs

- **README** rewritten for newcomers: principles, page list, quick start, project map, how data works, a common-tasks table, quality standards, deploy, known gaps.
- **CONTRIBUTING.md:**
  - the source rule (what counts as a source)
  - no-code ways to help
  - a "what needs doing" table
  - how to use issues (templates, labels, claiming work)
  - pull requests step by step, including editing on github.com
  - review rules, a maintainer guide (triage, data refresh every 3 months, post-election updates, handover) and conduct
- **GitHub templates:** issue forms (Data correction, Missing information, Bug or usability, Translation, Idea) and a PR checklist. They use only the repo's existing labels. `home:*` labels are documented as reserved.
- **Single place for the hazard advisory:** `ADVISORY` in `src/data.mjs` now drives Home, Contact and Hazards, including the highlighted alert-level row.
- **Fixed:** the procurement chart on `/government/` used stale hand-typed counts (140 RFQs, 88 ITBs). It is now computed from `src/bac.json` (139, 80). Removed `BAC_POSTS` and a duplicate line in `GAPS`.

## 2026-12-05 — Hazards, procurement, legislative, history, FAQ/terms/sitemap, Filipino & Bikol

- **Hazards (`/hazards/`):** Mayon alert levels 0–5 paraphrased from PHIVOLCS (revised 14 Jan 2018); PAGASA wind signals 1–5 (wind and lead time); 12 evacuation centers; links to live sources. Level 3 is highlighted as “last advisory we saw”, not a live reading.
  - **Not done:** an official go-bag checklist. OCD, NDRRMC, the Official Gazette and PIA blocked automated access (HTTP 403), and nothing is listed without a source. Needs a manual source check.
- **Procurement (`/procurement/`):** `scripts/fetch-bac.mjs` reads category `bac` (id 6) from the city's WordPress API. 748 posts (3 Oct 2025 – 3 Dec 2026): 429 notices of award, 139 RFQs, 80 ITBs, 56 NTPs, 44 other. 208 titles state an Approved Budget for the Contract, totalling ₱353.3M; this can double-count, because RFQ/ITB/NOA posts for one project may repeat it.
  - Supplier names are parsed from 166 of 429 award titles; older titles put the supplier only in the PDF.
  - **Open:** the NOA PDFs are scanned images (no text layer), so award amounts need OCR, which is not installed here.
- **Legislative (`/legislative/`):** executive orders by year, links to the official repository (still 0 ordinances), and how to request a copy.
- **History:** 8 dated events on `/statistics/#history` and 4 on the home page. Each cites the city's History page and/or Wikipedia/RA 9020, with disagreements in notes: 1587 Cagsawa vs Tabaco; RA 9020 dated 5 Feb on Wikipedia vs 5 Mar on Lawphil. Wikipedia-only items with no visible citation (1731, 1952, 1966 seal) are left out.
- **FAQ, Terms of use, Sitemap** pages, linked from the footer as on the template.
- **Filipino and Central Bikol:** home page and site chrome at `/fil/` and `/bcl/`, with an EN · FIL · BCL switch in the top bar and hreflang links. **Draft translations, not reviewed by native speakers:** the pages say so and link to issues. Inner pages are still English.
- **Multi-year budget:** the 2019–2027 chart already existed on `/budget/`; the home page now links to it under “Follow the Public Money”.
- **Nav** is now Home · Services · Government · Legislative · Barangays · Statistics · Transparency · Hazards · Contact. The full menu shows at ≥1240 px; below that, a Menu button.

## 2026-12-05 — Better LGU layout

- **Survey (maintainer request: look like the other Better LGU sites):** read betterlaspinas, bettersolano, bettermarikina, bettersanfernando, betterbaguio, betterbacolod, bettercalapan and lgu.bettergov.ph/guide. The guide sets no required layout. The most common format is the BetterSolano template: Solano, Marikina and Las Piñas use it, and betterlegazpi's repo was created from it. betterlegazpi.org itself did not resolve on 5 Dec 2026. Betteririga and betternaic returned HTTP 402; betterlb and bettersanpedro render only with JavaScript.
- **Adopted:** red hotline bar; nav Home · Services · Government · Barangays · Statistics · Transparency · Contact; hero “Welcome to BetterTabaco.org” with the template's subheadline and Browse Services / Contact Us buttons; Find a Service card with Popular tags; Popular Services cards; Tabaco at a Glance (4 tiles + View Statistics); Map, Weather and Mayon (links to OSM, PAGASA, PHIVOLCS instead of embeds, so there are still no third-party requests); Latest Updates (official channels, no reposted news); City Leadership; Contact Information; volunteer band; dark footer with Quick Links / Resources / Get Involved and “Cost to the people of Tabaco: ₱0”.
- **Kept on purpose:** the visible “Unofficial” notice, citations and popovers, and the income chart on the home page.
- **Routes renamed** to match the template: `/hotlines/` → `/contact/`, `/city/` → `/statistics/`. The site was not deployed yet, so no redirects are needed.
- **Mayon advisory** now says when we last checked and points to PHIVOLCS for the current level.

## 2026-12-05 — Citations, notes and charts

- **Maintainer rule:** always cite sources; put clarifications and extra notes in a tooltip or popover. Now built in:
  - Every figure has a visible source line.
  - ⓘ buttons open a note with its sources and the date checked, using the native Popover API. Notes work without JavaScript and close with Esc.
  - "Unconfirmed" tags are buttons that explain why, with a "Help confirm this" link to a new GitHub issue.
  - The build fails if any source has no URL.
- **Data fixes from source checks:**
  - RA 9020 was approved 5 March 2001, not 5 February.
  - LGC Sec. 457(a) does not use the term "ex officio", so the wording now follows the law.
  - Office and service descriptions are trimmed to what the city site actually lists.
  - Removed claims that had no source.
- **Charts** (hand-written HTML/SVG, no library), following the dataviz method:
  - Segmented bars for income and spending share.
  - Ranked bars inside real tables.
  - Population line, 1990–2024, spaced by census date, with a table toggle.
  - CMCI rank meters.
  - Tooltips on hover and keyboard focus.
  - Palette: BetterGov blue `#0066eb`, then orange, aqua, yellow and pink. Validated with the dataviz script: light CVD ΔE 11.8, dark ΔE 11.1. Light-mode slots are below 3:1, so legends, labels and tables carry the values.
- **Survey of Better LGU portals** (89 are 🟢 Active):
  - None of the portals checked had accessible charts: Legazpi and Iriga use bare `<canvas>`, and BetterLB uses Recharts with only aria regions.
  - Worth adopting later: Iriga's citation badge and "open gap" notice (done in our own way), Legazpi's multi-year SRE finance page and Flood Control Watch, BetterLB's legislative tracker, San Fernando's per-page data readiness matrix, and a Filipino/Bikol toggle.
  - Closest neighbours: betterlegazpi.org (static HTML, Albay) and the Albay transparency portal (github.com/Pseudoman21/albay-transparency-portal), which lists Tabaco.
- **Salary grades corrected (official cross-check):** DBM's Index of Occupational Services puts component-city positions at Mayor SG 30, Vice Mayor I SG 26, SP Member I SG 25 and Department Head I SG 25. The SG 28/27/26 used before apply to highly urbanized cities. The table now shows EO 64 national step-1 rates for 2025–2027 (checked against the lawphil text) and our calculation of the 90%/85% rates under EO 64 Section 4.
- **Officials cross-check:** Bongao was Albay *Vice Governor* (acting governor Oct 2024, governor Apr–Jun 2025), not vice mayor at that time; fixed. Liga president Rogelio Burce III (city post 30 Sep 2026). 11 department heads added from city pages; City Treasurer page is still a placeholder. Rosal note now cites the COMELEC 2nd Division COC cancellation (21 Oct 2025); no en banc/SC ruling found. Council vote chart from Rappler (unofficial, 100% precincts). SK Federation president and the 47 Punong Barangays remain unpublished.
- **Home banner:** centered "Welcome to BetterTabaco.org" hero in the style of other Better LGU portals.
- **Multi-year finance — done via DBM BESF:** Tables F.13/F.14/F.15 (BLGF SRE data) list Tabaco by name. Rows read by coordinates and spot-checked: 2019, 2021–2025 actuals; 2026–2027 projections. FY2024 matches. 2020 (BESF2022 F.13) is a scanned image — still missing. FY2025 actual: income ₱1,143.12M, local ₱186.63M, NTA ₱953.32M, spending ₱830.87M.
- **Cross-check results (5 Dec 2026):** income class 3rd since 2025 (DOF DO 074-2024); voters 89,304 confirmed by COMELEC (turnout 79,590, 89.12%); land area 117.14 km² (DBM IRA 2014); households 31,415 (2020, PSA via Wikidata); poverty 22.3% still flagged (PSA blocks automated access); COA 88-lots finding is from the CY2023 audit; PSGC codes added for all 47 barangays; PhilSys link now psa.gov.ph/philsys; Ziga hospital numbers remain third-party only.
- **From tabacocity.com.ph (WordPress API crawl):** City Hall trunk line (052) 732-7527 (Citizen’s Charter portal); 12 evacuation centers; Mayon Alert Level 3 advisory (1 Dec 2026); EOs posted by year; 748 BAC posts by type; 10 attractions; office Facebook pages. Still not online: appropriation ordinances 2025–2027, CDP/CLUP/AIP, ordinances (repository shows 0), punong barangays, SK Federation president. Procurement award amounts sit inside PDFs (possible future work: parse notices of award).
- **Multi-year finance — remaining:**
  - BLGF SRE spreadsheets still block automated downloads; a manual download would fill 2020.
  - The BetterGov Budget API (budget.bettergov.ph) has GAA lines that mention "Tabaco", but name matching catches multi-town roads and NEA lines. They are not charted as city money.

## 2026-12-04 — First version

Built the first version: a static site with no dependencies, rendered from `src/data.mjs` by `build.mjs`. It follows BetterGov.ph / Kapwa tokens and the Kusa approach (progressive enhancement, subtle motion, reduced-motion safe). All data was checked on 4 Dec 2026 against the sources linked on `/about/#sources`.

### Open questions (need a public source or a maintainer decision)

- **Ex-officio council members:** the Liga ng mga Barangay (ABC) President and the SK Federation President are not published.
- **Punong Barangays:** the 47 Punong Barangays elected in the 2023 BSKE are not listed. RA 12326 moved the next BSKE to November 2028; confirm the signing date in the Official Gazette.
- **Department heads:** names are not published on tabacocity.com.ph.
- **City Hall:** no trunk line found, and no official city-government Facebook page found (only the Mayor's page and the Tourism page).
- **Barangay data:** PSGC codes, urban/rural classification and 2024 POPCEN counts per barangay. psa.gov.ph blocked automated fetches.
- **Income class:** was Tabaco reclassified from 4th to 3rd class in 2025 (DOF DO 074-2024)? This decides which salary column applies. Also unknown: which SSL VI schedule the Sangguniang Panlungsod adopted.
- **Budget:** the 2025 and 2026 appropriation ordinances and the per-city NTA for 2025–2027 are not online. The 2027 budget is under SP deliberation (city news, 4 Dec 2026).
- **Governor:** Noel Rosal is marked unconfirmed while eligibility questions remain open.
- **Unconfirmed figures:** poverty incidence 22.3% (2023) is from Wikipedia only and should be confirmed on PSA OpenStat. The hospital phone number is from a third-party directory.
- **Conflicting figures:**
  - Registered voters: 89,304 (Rappler, used on the site) vs 80,465 (Wikipedia).
  - Land area: 117.14 km² (PhilAtlas, used on the site) vs 117.45 km² (PSA 2015 via Wikipedia).
- **Directory listing:** add BetterTabaco to the BetterLGU directory (PR to `jmacj/better-lgu-directory`, status 🔵 Planned or 🟡 Work in Progress). This is public, so it is left for the maintainer to decide.

### Ideas, not started

- Filipino and Central Bikol versions.
- Recently passed ordinances, once the city publishes them (its counter currently shows 0).
- A barangay map using a self-hosted, lazy-loaded SVG (no tile server).
