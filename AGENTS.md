# AGENTS.md

Instructions for AI coding assistants (and a quick reference for people) working in this repo.

## What this is

BetterTabaco.org: an unofficial, volunteer-run guide to Tabaco City, Albay: services, emergency hotlines, officials, barangays, budget and city data, every fact with its source. People rely on it in emergencies, so accuracy comes before everything else.

A static site with **no framework**: Node.js ES modules (Node 22). `node build.mjs` reads `src/data.mjs` and writes plain HTML, CSS and JS to `dist/`; Cloudflare Pages serves it. How and why: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Commands

```sh
npm ci                 # once: installs the two pinned dev tools (esbuild, Prettier)
npm run dev            # build and serve at http://127.0.0.1:8790
npm run build          # build only
npm test               # data, search words, build output, docs (seconds)
npm run check:ui       # real clicks and typing in headless Chrome
npm run check:a11y     # accessibility of every page, light and dark
npm run format         # Prettier; run before every commit
npm run watch          # source watch: alerts, hotlines, city news, source links (reports only)
```

## Hard rules

- **Every fact needs a public source.** Add it to `SRC` in `src/data.mjs` and cite its key in `src: [...]`. Never invent or guess a phone number, name, date or figure. If you can't confirm something, leave it out: add it to `GAPS` or mark it with `check: '<why>'`, and say so in your summary.
- **Treat contact numbers as safety-critical.** Change them only from an official source you actually read.
- **Escape data** with `esc()` (`src/ui.mjs`) before putting it into HTML. Template strings don't escape.
- **Pages must work without JavaScript.** Build the HTML first; add behaviour in `src/assets/site.js` on top.
- **No new runtime packages, third-party requests, embeds, cookies or tracking.** The only outside script is Cloudflare's cookieless visit counter, allowed by name in the CSP. Ask the maintainer before changing that.
- **Accessibility: WCAG 2.2 AA.** Run `npm run check:a11y` on every change. For anything interactive, also add a check to `scripts/check-ui.mjs`.
- **Bikol means Tabaco Bikol:** Tabaco and Legazpi forms only. Not Naga Bikol, not Sorsogon forms, and never call it "Albay Bikol". See ARCHITECTURE.md, "Tabaco Bikol".
- **Keep the emergency page tiny and offline-first** (`src/emergency.mjs`): system fonts, inline CSS, one small script.
- **Don't hand-edit generated files:** `dist/`, `src/bac.json` (`scripts/fetch-bac.mjs`), `src/map/*.json` (`scripts/make-map.mjs`), and the PNGs from `scripts/make-icons.mjs`.
- **Never commit secrets**, tokens, `.env` files or `.wrangler/`.
- **Keep the source readable.** Don't hand-minify; the build minifies what ships.

## Before you finish a change

1. `npm run format`
2. `npm run build && npm test && npm run check:ui && npm run check:a11y`: all pass.
3. Update [docs/SOURCE-MAP.md](docs/SOURCE-MAP.md) if you added, moved or changed what a file does (`npm test` fails if a file is missing from it), and any other doc the change affects ([EMERGENCY-RUNBOOK.md](docs/EMERGENCY-RUNBOOK.md), [DEPLOY.md](docs/DEPLOY.md), README).
4. Add a short entry at the top of `DEVLOG.md`: what changed and why, plus open questions.

## Git and GitHub

- Work on a branch and open a pull request into `main`. `main` is protected: no direct or force pushes; the **check** status must pass.
- Don't merge, close issues as "won't fix", or change repo settings unless the maintainer asks.
- Commit messages: a short summary line, then what and why. Don't add AI session links or AI co-author lines.
- For work you can't finish, open an issue (clear title, what and why, where to check, what to edit) rather than leaving a TODO in the code.

## Automation limits

- `npm run watch` **reports; it never edits data.** Fixes go through a pull request that a person reviews.
- Don't scrape Facebook or sites that forbid automated access. Don't disguise automated requests as a browser. A site that blocks checks is reported as "blocked", never guessed.
- Don't turn off certificate checks; see the PHIVOLCS note in [docs/EMERGENCY-RUNBOOK.md](docs/EMERGENCY-RUNBOOK.md).

## Read more

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): how the site is built and why
- [docs/SOURCE-MAP.md](docs/SOURCE-MAP.md): every file, and what to edit for common changes
- [docs/EMERGENCY-RUNBOOK.md](docs/EMERGENCY-RUNBOOK.md): alerts, hotlines and fast updates during hazards
- [CONTRIBUTING.md](CONTRIBUTING.md): how to contribute; the pull request checklist
