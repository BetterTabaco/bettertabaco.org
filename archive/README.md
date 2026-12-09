# Archive of the city website

Copies of tabacocity.com.ph pages and documents in the Internet Archive's Wayback Machine, so our
citations still open if the city site goes down. Issue #38.

| File | What |
|---|---|
| `urls-1-pages-docs.txt` | All 159 city pages, plus 346 documents that are not procurement (executive orders, Citizen's Charter, permit forms and checklists, office documents) |
| `urls-2-procurement-linked.txt` | 715 procurement PDFs linked from our procurement index (`src/bac.json`) |
| `urls-3-procurement-other.txt` | 1,046 other procurement PDFs (purchase requests and orders, contracts, bidding documents). Sworn statements left out: they hold bidders' personal details |
| `ARCHIVED.tsv` | **What has been archived**: list, URL, date saved, Wayback snapshot link. Rewritten by `--report` |
| `state.tsv`, `.lock` | The running log and lock; not in Git |

Lists made on 9 Dec 2026 from the city site's WordPress API (pages and media).

## Running it

```
node scripts/archive-wayback.mjs            # work through the lists in order; stops and resumes safely
node scripts/archive-wayback.mjs --report   # update ARCHIVED.tsv and print progress
```

On the maintainer's laptop a Windows scheduled task, **"BetterTabaco - Wayback archive (idle only)"**,
runs it only when the laptop has been idle for 10 minutes and is plugged in, and stops it as soon as
the laptop is used. Each save takes about a minute, so the full set takes roughly 40 hours of idle time.
Remove the task when everything is archived:

```
Unregister-ScheduledTask -TaskName 'BetterTabaco - Wayback archive (idle only)'
```

To keep a record, run `--report` and commit `ARCHIVED.tsv` in a pull request now and then.
