# Deploying BetterTabaco to Cloudflare Pages

**Live at https://bettertabaco.org** (custom domain, active since 5 Dec 2026), also https://bettertabaco-org.pages.dev. Pages project `bettertabaco-org`. `www.bettertabaco.org` isn't set up yet (section 2, step 2).

The site is plain static files: `node build.mjs` writes everything to `dist/`. Cloudflare Pages runs that build on every push and serves the result. There's no server, database or secret to manage.

- **Repo:** [BetterTabaco/bettertabaco.org](https://github.com/BetterTabaco/bettertabaco.org)
- **Live branch:** `main`. Every merge to `main` goes live in about a minute.
- **Checks:** GitHub Actions (`.github/workflows/check.yml`) builds and tests every pull request. Merge only when the **check** status is green. Cloudflare deploys whatever lands on `main`, whether checked or not.

## 1. One-time setup

You need a Cloudflare account and admin rights on the BetterTabaco GitHub organization.

1. In the [Cloudflare dashboard](https://dash.cloudflare.com/), open **Workers & Pages** and click **Create**.
2. Choose **Pages**, then **Connect to Git** (Cloudflare sometimes words this "Import an existing Git repository").
3. Click **GitHub** and install the Cloudflare app for the **BetterTabaco** organization. Under *Repository access*, choose **Only select repositories** and pick `bettertabaco.org`.
4. Select `bettertabaco.org` and click **Begin setup**. Enter:

   | Setting | Value |
   |---|---|
   | Project name | `bettertabaco-org` (the site's free address is `bettertabaco-org.pages.dev`) |
   | Production branch | `main` |
   | Framework preset | **None** |
   | Build command | `node build.mjs` |
   | Build output directory | `dist` |
   | Root directory | *(leave empty)* |
   | Environment variables | none needed. Node 22 comes from `.node-version`; if a build ever uses the wrong Node, add `NODE_VERSION` = `22`. |

5. Check that **Build command** and **Build output directory** really are filled in before saving: when they're empty, the project saves but the build never starts ("unable to submit build job"). Fix them later under **Settings → Builds & deployments**.
6. Click **Save and Deploy**. When the build log ends with "Success", open the `*.pages.dev` address it shows.

## 2. Custom domain (bettertabaco.org)

The site's links, sitemap and canonical address already use `https://bettertabaco.org`.

1. In the Pages project, open **Custom domains → Set up a custom domain** and enter `bettertabaco.org`.
   - **Domain on Cloudflare** (its nameservers point to Cloudflare): Cloudflare adds the DNS record for you.
   - **Domain elsewhere:** move the domain's nameservers to Cloudflare first (**Add a site** in the dashboard). A bare domain like `bettertabaco.org` can't point at Pages from another DNS provider.
2. Add `www.bettertabaco.org` the same way. Then, under the domain's **Rules → Redirect Rules**, redirect `www.bettertabaco.org/*` to `https://bettertabaco.org/${1}` (301), so there's one address.
3. Wait until the domain shows **Active** with a certificate (usually minutes, up to a day).

## 3. Cloudflare settings: what's on and what to leave off

The site's Content Security Policy (in `dist/_headers`) blocks every script that isn't the site's own, with one exception:

- **Web Analytics: ON.** Cookieless visit counts that help improve the site; the About page's Privacy section says so. Cloudflare adds `static.cloudflareinsights.com/beacon.min.js` to each page, and it reports to `cloudflareinsights.com`. The CSP allows exactly those two. See the numbers under **Analytics & Logs → Web Analytics → bettertabaco.org**. If you ever turn it off, also remove both hosts from the CSP in `build.mjs` and update the Privacy section.

Keep these off. They inject other scripts, which the CSP blocks:

- **Rocket Loader** (**Speed → Optimization**).
- **Email Address Obfuscation** (**Scrape Shield**).
- **Zaraz**, and any other "automatic" script or app injection.

These are fine to turn on: **Always Use HTTPS**, **Automatic HTTPS Rewrites**, HTTP/3 and Brotli.

## 4. Check the live site after the first deploy

Open the live address and check:

- [ ] Home page loads, with the blue logo in the header and the white logo on the banner.
- [ ] A missing page (e.g. `/nope`) shows the site's own "not found" page.
- [ ] `/emergency/`: open it, turn on airplane mode and reload. It should still show.
- [ ] Barangays map: zoom, tap a barangay, View more.
- [ ] Search: type `polis` and see the police station.
- [ ] The browser console (F12) shows no "Content Security Policy" errors, and the Network tab shows a request to `cloudflareinsights.com` (the visit counter).

Check that the security headers from `dist/_headers` are applied:

```sh
curl -sI https://bettertabaco.org/ | grep -iE "content-security-policy|strict-transport|x-content-type"
css=$(curl -s https://bettertabaco.org/ | grep -o '/assets/site\.[a-z0-9]*\.css' | head -1)
curl -sI "https://bettertabaco.org$css" | grep -i cache-control   # should say max-age=31536000, immutable
```

All three header names should appear. If none do, the build output directory isn't `dist`.

## 5. Everyday use

- **Deploying a change:** open a pull request into `main`, wait for the green **check**, and merge it with GitHub's Merge button (or `gh pr merge --merge`). Cloudflare deploys within a minute or two.
- **`main` is protected** (ruleset "Protect main"): no direct pushes, force-pushes or deletion; every change needs a pull request with a passing **check**. Admins can override the check on a pull request in an emergency, but can't push straight to `main`.
- **Previews:** every other branch and pull request gets its own preview address (`<branch>.bettertabaco-org.pages.dev`), shown in the Pages project under **Deployments**. Previews are public, so don't push anything there you wouldn't publish.
- **Rolling back:** in the Pages project, open **Deployments**, find the last good one, then **⋯ → Rollback to this deployment**. It's live at once. Then fix `main` with a normal pull request, because the next merge deploys again.
- **A failed build** leaves the previous version live; nothing breaks for visitors. Open the failed deployment's build log. Usually `npm run build` fails the same way on your computer, and it stops on mistakes like a citation to a source that doesn't exist.

## Emergencies

To update alert levels, advisories or hotlines quickly during a hazard, follow [EMERGENCY-RUNBOOK.md](EMERGENCY-RUNBOOK.md).

## 6. Troubleshooting

| Problem | Likely cause |
|---|---|
| Build log says `node: not found` or a syntax error in `build.mjs` | Old Node. Add the variable `NODE_VERSION` = `22` and retry. |
| Pages show but look unstyled | Build output directory isn't `dist`, or an old deployment is cached. Redeploy and hard-refresh. |
| Console shows "Refused to execute" or "Refused to load" a script | A Cloudflare feature from section 3 is injecting a script (or Web Analytics changed its address), or `HEAD_JS` in `build.mjs` changed without rebuilding. `npm test` checks the CSP hash. |
| Emergency page doesn't update on a phone that saved it | It updates on the next visit with signal; the offline copy is replaced once the new one downloads. |
| Custom domain stuck on "Pending" | DNS not on Cloudflare yet, or the nameserver change hasn't spread. Check **DNS → Records**. |
