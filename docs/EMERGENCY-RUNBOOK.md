# Emergency runbook: keeping the site right during hazards

When Mayon's alert level changes, a typhoon heads for Albay, or the city posts an emergency advisory, people open the emergency page. This is how to keep it accurate, fast, without publishing anything unconfirmed.

**The rule doesn't change in an emergency:** publish only what an official source says, and link to that source. If you can't confirm something, don't post it; point people to CDRRMO, PHIVOLCS and PAGASA instead.

## 1. Check: the source watch

```sh
npm run watch -- --alerts   # about 10 seconds: Mayon level, typhoon signals, city advisories
npm run watch               # full check: also hotline numbers, city news, every source link
```

`scripts/watch-sources.mjs` only reports; it never edits the site. On GitHub Actions, a certain change of Mayon's level is then published automatically (section 6).

| Exit code | Meaning |
|---|---|
| `0` | Nothing urgent |
| `2` | **Urgent:** the site's Mayon level differs from PHIVOLCS, Albay is under a wind signal, a new city advisory isn't on the site, or a city hotline number disappeared from the city's pages |
| `1` | The script itself failed (often no internet). Check the sources by hand (section 5). |

"Needs a look" items (a broken source link, a new number on a city page) aren't urgent, but should become an issue.

### How often to run it

| Situation | Alerts check (`--alerts`) | Full check |
|---|---|---|
| Normal | Daily | Weekly |
| Mayon at Alert Level 2 or higher, or a tropical cyclone inside PAR | Every few hours while someone is maintaining | Daily |
| Mayon at Level 3+, or Albay under a wind signal | As often as you can: levels and signals can change within hours | Daily |

The alerts check needs no AI and costs nothing, so it is the one to repeat. It now runs every hour on GitHub Actions (see section 6).

### What it can't tell you

- **Typhoon parsing hasn't been tested on a live storm yet.** It reliably detects "no active tropical cyclone". When a storm is active, it reports Albay if the bulletin names it, but the signal number it reads could be wrong if PAGASA's wording differs. Always open the bulletin and read Albay's signal yourself. Next time there's a storm, check the script's output against the bulletin and fix the parsing if needed.
- **It doesn't read Facebook.** The mayor's and CDRRMO's Facebook pages can't be checked automatically (Facebook blocks it and its terms forbid it). Check them by hand during an emergency.
- **Blocked sites** are reported as blocked, never guessed. Open them in a browser.
- **PHIVOLCS's servers** leave out part of their security certificate. The script adds the missing public GlobalSign certificate (`scripts/certs/`). If PHIVOLCS changes certificates and the Mayon check starts failing with a certificate error, download the new intermediate from the address in their certificate and replace that file. Don't switch certificate checks off.

## 2. Update: what to edit

| What changed | Edit | Shows on |
|---|---|---|
| Mayon alert level, or a new city advisory | `ADVISORY` in `src/data.mjs`: `title`, `date`, `level`, `url` (the advisory link), `by` (`'city'`, or `'PHIVOLCS'` when PHIVOLCS changes the level before the city posts), `checked` (the day you confirmed it) | Home page (all languages), Contact, Hazards (highlighted level), Emergency page (note and highlighted level) |
| A hotline number | `HOTLINES` in `src/data.mjs`, with its source | Hotline bar on every page, Contact, Emergency page, wallet card |
| Evacuation centers | `EVAC` in `src/data.mjs` | Contact, Hazards, Emergency page |
| You re-checked the facts | `CHECKED` in `src/data.mjs` | "checked" dates across the site |

Then:

```sh
npm run format && npm run build && npm test && npm run watch -- --alerts
```

The watch should now exit `0`. Run `npm run check:ui` and `npm run check:a11y` too if you changed anything beyond data.

## 3. Publish: fast and safe

1. Open a pull request into `main` (`main` is protected: no direct pushes).
2. Wait for the **check** (about 2 minutes), then merge. Cloudflare Pages deploys in about a minute more.
3. **If the check itself is broken** (for example GitHub's browser fails to start) and the fix can't wait, an organization admin can merge the pull request anyway: the "Protect main" ruleset lets admins override the check on a pull request. Use this only for data changes you've verified, and fix the check afterwards.
4. **If a deploy breaks the site:** in Cloudflare Pages → **Deployments**, roll back to the last good one (instant), then fix `main`. See [DEPLOY.md](DEPLOY.md).

## 4. Confirm it's live

- Open https://bettertabaco.org/emergency/ and check the advisory note and the highlighted alert level.
- Check the home page's advisory line and `/hazards/`.
- **Phones that saved the emergency page** keep their copy until they open it with internet; then the new version replaces it (the offline cache is renamed whenever the emergency page changes). When online, the page shows a green **Online** label and a **Check for updates** button: it compares the saved copy with the site and loads the new one if they differ, replacing the saved copy only after the new one has downloaded. After an urgent update, tell people (for example in a post) to open the page and tap **Check for updates**.

## 5. If the tools are down

Check these by hand, in this order:

1. **Mayon:** PHIVOLCS bulletins, https://wovodat.phivolcs.dost.gov.ph/bulletin/list-of-bulletin (current level for every volcano at the top).
2. **Typhoons:** PAGASA, https://www.pagasa.dost.gov.ph/tropical-cyclone/severe-weather-bulletin (find Albay under the wind signals).
3. **City advisories:** https://tabacocity.com.ph/ (the advisories section) and the city's and CDRRMO's Facebook pages.
4. **Hotlines:** the city's home page and https://tabacocity.com.ph/cdrrmo-cdu/.

## 6. Scheduled checks

`.github/workflows/watch-sources.yml` runs the source watch on GitHub Actions (free on this public repo, no AI):

- **Every hour:** the alerts check. GitHub skips many scheduled runs, so each run checks once an hour for about 5 hours, then starts the next run itself; a scheduled backup run every 6 hours restarts the chain if it stopped, and otherwise ends in a few seconds. To stop the checks, disable the workflow (Actions → watch-sources → ⋯ → *Disable workflow*); if you only cancel the running run, the backup restarts the chain within hours.
- **Sunday morning UTC+8:** the full check (hotlines and every source link too), once.
- **By hand:** Actions → watch-sources → *Run workflow* (tick *Full check first* for everything). Starting one by hand also restarts the chain.

When the site is out of date (exit code `2`), it opens an issue titled **“Source watch: the site may be out of date”** with the report, or comments on the open one when the report has changed (the same unfixed problem doesn't add a comment every hour). GitHub notifies the repo's watchers. Confirm with the official source, fix through a pull request (sections 2–3), then close the issue. A failed run (exit `1`, often a source blocking GitHub's servers) only adds a warning to the run summary.

### Mayon's level updates itself

The same workflow changes Mayon's level on the site without a person, but only when the change is certain: in **two checks an hour apart**, PHIVOLCS's alert ticker and its newest **daily bulletin** (dated today or yesterday) must both show the same new level. It then opens a pull request, waits for the **check** to pass, merges it, and comments on the issue. If nothing changed, it publishes nothing, so the "checked" date stays as it was.

- **It can be up to about a day behind a sudden change**, because the ticker can change before the next daily bulletin. The issue opens at the first sign, so if you see it, don't wait: update by hand (sections 2–3).
- **If a step fails,** `main` is untouched and the issue says which branch (`auto/mayon-…`) to merge by hand. Delete that branch to let it try again.
- **It needs** the repo setting *Settings → Actions → General → Allow GitHub Actions to create and approve pull requests*.
- **Never automatic:** typhoon signals, city advisories, hotlines. Those only open the issue.

The home agent (`juuerlrsr/home`) also runs a nightly check and writes `bettertabaco-last-check.md` there; it plans to stop once this workflow has worked for about a week.
