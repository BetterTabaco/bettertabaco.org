# Contributing to BetterTabaco

Thank you for helping. BetterTabaco is a volunteer-run guide to Tabaco City, Albay, and anyone can contribute: residents, students, developers, translators and researchers. **You don't need to code.** Most of the help we need is finding public sources.

This guide explains:

1. [The one rule: show a public source](#the-one-rule-show-a-public-source)
2. [Ways to help (no code needed)](#ways-to-help-no-code-needed)
3. [What needs doing right now](#what-needs-doing-right-now)
4. [How to use issues](#how-to-use-issues)
5. [How to make a pull request](#how-to-make-a-pull-request)
6. [Reviewing and merging](#reviewing-and-merging)
7. [Maintainer guide](#maintainer-guide)
8. [Conduct](#conduct)

For how the code and data are organised, see the [README](README.md).

---

## The one rule: show a public source

Every fact on the site must link to a **public** source that anyone can open.

| ✅ Good sources | ❌ Not accepted on their own |
|---|---|
| Laws and issuances (Lawphil, Official Gazette) | "I know this personally" |
| National agencies: PSA, DBM, BLGF, COA, COMELEC, DTI, DILG, PHIVOLCS, PAGASA | A private message, screenshot or rumour |
| The City Government's own website and official pages | Unverified social media posts |
| Reputable news outlets | AI-generated text |
| Wikipedia, *only if* it cites a source (better: cite that source directly) | A page that needs a login to read |

When sources disagree, add both and explain the difference in an `info` note. If something exists in only one place, mark it `check: '<why>'` so it shows as **Unconfirmed**. If you can't find a source at all, leave it out and add it to `GAPS`. **Never guess.**

Please don't send personal information about private individuals (home addresses, personal phone numbers, ID numbers). Officials' **official** contact details are fine.

## Ways to help (no code needed)

- **Report a mistake.** Open a [Data correction](#how-to-use-issues) issue with the right information and a link to the source.
- **Fill a gap.** The site lists what's missing (see `/about/#help`). If you find any of it in a public record, send the link.
- **Check a fact.** Pick anything tagged **Unconfirmed**, find a second source, and report it.
- **Translate.** Review or improve the Filipino (`/fil/`) and Tabaco Bikol (`/bcl/`) pages, or offer to translate more pages.
- **Test it.** Use the site on your phone or with a screen reader and report anything hard to use.
- **Spread the word.** Tell people in Tabaco it exists, and remind them it's unofficial.

## What needs doing right now

These are the most useful contributions. Each should have a matching issue; if it doesn't, open one before you start.

| Task | Who can do it | Labels |
|---|---|---|
| Names of the 47 Punong Barangays (2023 BSKE) and the SK Federation President | Anyone with a public source | `help wanted` |
| Approved 2025–2027 city budgets (appropriation ordinances) | Anyone; ask the City Budget Office or the SP, then share the public link | `help wanted` |
| 2020 income and spending from BLGF (the DBM table is a scanned image) | Anyone who can download the BLGF spreadsheet | `help wanted`, `good first issue` |
| Official go-bag / emergency kit checklist (OCD, NDRRMC or DILG) for the Hazards page | Anyone | `help wanted`, `good first issue` |
| Award amounts on the procurement page (the PDFs are scans; needs OCR plus manual checking) | Developers | `enhancement`, `help wanted` |
| Native-speaker review of the Filipino and Bikol home pages | Filipino or Bikol speakers | `help wanted`, `good first issue` |
| Translate more pages (start with Services, Contact and Hazards) | Translators and developers | `enhancement` |
| Re-check facts against sources and update `CHECKED` | Anyone, every few months | `documentation` |

Always check the [open issues](https://github.com/BetterTabaco/bettertabaco.org/issues) first: someone may already be working on it. Open questions and past decisions are in [DEVLOG.md](DEVLOG.md).

## How to use issues

Issues are the project's to-do list and memory. **Every change starts with an issue**, except tiny fixes like typos, so the work is visible, isn't done twice, and is never lost.

### Open an issue

1. Go to **[Issues → New issue](https://github.com/BetterTabaco/bettertabaco.org/issues/new/choose)**. You need a free GitHub account.
2. **Search first.** If a similar issue exists, comment there instead of opening a new one.
3. Pick a template:

   | Template | Use it when |
   |---|---|
   | **Data correction** | Something on the site is wrong or outdated |
   | **Missing information** | You found a source for something the site doesn't have |
   | **Bug or usability problem** | Something is broken, hard to read or hard to use |
   | **Translation** | You want to fix or add Filipino or Bikol text |
   | **Idea or new feature** | You want to suggest a page, tool or improvement |

4. Fill in every field. The most important ones are **the page link** and **the source link**.
5. Use a clear title, e.g. *"Wrong phone number for BFP Tabaco on /contact/"*, not *"Error"*.

### Labels

Maintainers add labels to sort issues. You can use them to find work:

| Label | Meaning |
|---|---|
| `good first issue` | Small and well explained; a good place to start |
| `help wanted` | We'd love someone to pick this up |
| `bug` | Something on the site is broken or wrong |
| `enhancement` | A new feature or improvement |
| `documentation` | README, CONTRIBUTING, DEVLOG or notes on the site |
| `accessibility` | Screen readers, keyboard use, contrast, mobile |
| `question` | Needs a discussion or a decision |
| `duplicate`, `invalid`, `wontfix` | Closed for that reason. A maintainer explains why in a comment. |

Labels starting with `home:` are reserved for the maintainer's own automation. Please don't add, remove or reuse them.

### Working on an issue

1. Comment *"I'd like to work on this"* so nobody duplicates your work. A maintainer will assign you.
2. If you stop, say so in a comment so someone else can take over.
3. If an issue is assigned but quiet for 14 days, you can politely ask to take it over.

### Writing a good issue

- **One problem per issue.** Three wrong numbers on three pages can be one issue; a wrong number and a new feature are two.
- **Link the exact page** on bettertabaco.org, and the exact source page (not just the agency's home page).
- **Quote what's wrong and what's right.** For a PDF, give the page number.
- **For bugs:** say which device and browser, and the steps to reproduce. Add a screenshot if you can.

## How to make a pull request

New to the code? Read [how the site is built](docs/ARCHITECTURE.md), then the [source code map](docs/SOURCE-MAP.md). Using an AI coding assistant? It should follow [AGENTS.md](AGENTS.md). Updating alerts or hotlines during an emergency? Follow the [emergency runbook](docs/EMERGENCY-RUNBOOK.md).

A pull request (PR) proposes a change to the code or data. Small, focused PRs are reviewed fastest.

### First time: set up

1. Install [Git](https://git-scm.com/) and [Node.js](https://nodejs.org/) 18 or newer. Python 3 is needed only to preview with `npm run dev`.
2. **Fork** the repository: the *Fork* button at the top right of the GitHub page.
3. Clone your fork and add the main repository as `upstream`:

   ```sh
   git clone https://github.com/<your-username>/BetterTabaco.git
   cd BetterTabaco
   git remote add upstream https://github.com/BetterTabaco/bettertabaco.org.git
   ```

### Every time: make a change

1. **Start from the latest `main`:**

   ```sh
   git checkout main
   git pull upstream main
   git checkout -b fix/bfp-phone-number      # one branch per change
   ```

   Branch name ideas: `fix/…` (corrections and bugs), `data/…` (new facts), `feat/…` (features), `i18n/…` (translations), `docs/…` (documentation).

2. **Make the change.** Usually in `src/data.mjs`; see [Common tasks](README.md#common-tasks) in the README.
3. **Build and check it:**

   ```sh
   npm run dev     # open http://127.0.0.1:8790 and look at the page you changed
   ```

   The build stops with an error if a source has no URL. Fix any error before continuing.

4. **Commit** with a clear message saying what changed and why:

   ```sh
   git add src/data.mjs
   git commit -m "Fix BFP Tabaco phone number (source: city CDRRMO page)"
   ```

   Don't commit `dist/`: it's generated and ignored.

5. **Push** and open the PR:

   ```sh
   git push origin fix/bfp-phone-number
   ```

   GitHub shows a **Compare & pull request** button. Click it, fill in the template, and write `Closes #<issue number>` in the description so the issue closes automatically when the PR is merged.

**Editing on github.com without installing anything:** open a file such as `src/data.mjs`, click the pencil ✏️ icon, make your edit, and choose **"Create a new branch and start a pull request"**. Fine for small data fixes; a maintainer will build it to check.

### What makes a PR easy to accept

- It fixes **one** thing and links its issue (`Closes #12`).
- Every new or changed fact has a `src` with a working link.
- `npm run build` runs without errors.
- You looked at the changed page on a phone-sized screen, around 360 px wide.
- If you added, moved or changed what a file does, you updated [docs/SOURCE-MAP.md](docs/SOURCE-MAP.md) (`npm test` fails when a file is missing from it). New pages go in `PAGES` in `build.mjs`, which updates `sitemap.xml` and the `/sitemap/` page by itself.
- You ran `npm run format` (Prettier), so the source stays readable. The build minifies what ships; never hand-minify the source.
- `npm test`, `npm run check:ui` and `npm run check:a11y` pass (or run all three with `npm run check`; the last two need Chrome or Edge). GitHub runs them on your pull request too. For new buttons, menus or other interactive parts, also try them with only a keyboard and, if you can, a screen reader.
- New text is short, plain and clear. Write for a busy resident on a phone.
- New features keep the [principles](README.md#principles): no cookies or personal tracking, no new third-party requests, accessible, and they work without JavaScript.
- For a visible change, attach a before-and-after screenshot.
- You added a line to [DEVLOG.md](DEVLOG.md) if the change involves a decision, a new source or an open question.

### Updating procurement data

```sh
node scripts/fetch-bac.mjs     # writes src/bac.json
npm run build
```

Check the post count it prints against the city's Bids & Awards page, then commit `src/bac.json` on its own, with a message like `Refresh procurement data (781 posts, 2027-01-15)`.

## Reviewing and merging

- A maintainer reviews every PR, checking the source first, then the page.
- Reviews may ask for changes. That's normal. Push more commits to the same branch and the PR updates itself.
- **Every source in the PR is opened and checked before merging.**
- PRs are squash-merged into `main`. Once hosting is connected (see README → Deploy), merging deploys the site.
- If a PR sits for 14 days with no reply to review comments, it may be closed. It can always be reopened.

## Maintainer guide

This section lets anyone take over the project.

- **Triage new issues weekly:**
  - Label them.
  - Ask for a missing source.
  - Close duplicates with a link to the original.
  - Mark small, well-defined tasks `good first issue`.
- **Never close an issue as `wontfix` without a comment** explaining why.
- **Data refresh, at least every 3 months:**
  - Re-check the facts in `src/data.mjs` against their sources.
  - Run `node scripts/fetch-bac.mjs`.
  - Update `ADVISORY` if the city posted a new hazard advisory. If only the alerts were re-checked (Mayon level, cyclone, city advisory), update just `ADVISORY.checked`.
  - Update `CHECKED`.
  - Note what changed in DEVLOG.md.
- **After elections** (next national and local: May 2028; barangay and SK: November 2028), update `OFFICIALS`, `HEADS` and salaries, and the term dates in `build.mjs`.
- **Keep DEVLOG.md current:** dated entries for decisions, new sources, conflicts between sources, and open questions.
- **Deploying:** merging to `main` deploys automatically once hosting is set up (see README → Deploy). If a deploy fails, check the build log first: a source with no URL stops the build on purpose.
- **Handing over:** add the new maintainer as a collaborator, update the Maintainer column in the [Better LGU directory](https://github.com/jmacj/better-lgu-directory), and note it in DEVLOG.md.

## Conduct

Be kind, assume good faith and stay on topic. This is a non-partisan project: keep campaigning, praise and attacks on officials or parties out of issues, PRs and the site. Stick to what public records say. Harassment of any kind isn't tolerated, and maintainers may remove comments or block accounts that break this.

Questions? Open an issue using the **Idea or new feature** template, or comment on any open issue.
