// Source watch: checks the outside sources behind key facts and reports what needs a person's
// attention. It never changes the site; fixes go through a normal pull request.
//
//   node scripts/watch-sources.mjs            full check (alerts, contacts, city news, source links)
//   node scripts/watch-sources.mjs --alerts   alerts only: Mayon level, typhoon signals, city advisories
//   node scripts/watch-sources.mjs --json     the same report as JSON (for a scheduled agent)
//   node scripts/watch-sources.mjs --save=f  also save the JSON report to file f (update-mayon.mjs)
//   node scripts/watch-sources.mjs --days=14  how far back to list city news (default 7)
//
// Exit codes: 0 nothing urgent; 2 something urgent (the site's alert level or a hotline may be
// out of date); 1 the script itself failed. A source that blocks automated visits is reported
// as "blocked", never guessed. Node 18+, no packages.
// During emergencies and active hazards, see docs/EMERGENCY-RUNBOOK.md: how often to run this,
// what to edit, and what it can't check (the typhoon parsing is untested on a live storm).
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { readBulletin, readList } from './lib/mayon.mjs';

// PHIVOLCS servers don't send their intermediate certificate, so Node can't verify them. Rather
// than turn verification off, add that public certificate (scripts/certs/) and run again.
const CA = fileURLToPath(new URL('./certs/globalsign-gcc-r46-ov-tls-ca-2025.pem', import.meta.url));
if (!process.env.NODE_EXTRA_CA_CERTS) {
  const r = spawnSync(process.execPath, process.argv.slice(1), {
    stdio: 'inherit',
    env: { ...process.env, NODE_EXTRA_CA_CERTS: CA },
  });
  process.exit(r.status ?? 1);
}
const D = await import('../src/data.mjs');

const args = process.argv.slice(2);
const ALERTS_ONLY = args.includes('--alerts');
const JSON_OUT = args.includes('--json');
const SAVE = args.find(a => a.startsWith('--save='))?.slice(7);
const DAYS = Number(args.find(a => a.startsWith('--days='))?.split('=')[1] ?? 7);
const UA =
  'Mozilla/5.0 (compatible; BetterTabacoWatch/1.0; +https://github.com/BetterTabaco/bettertabaco.org)';

const CITY = 'https://tabacocity.com.ph';
const WOVODAT = 'https://wovodat.phivolcs.dost.gov.ph/bulletin/list-of-bulletin';
const PAGASA = 'https://www.pagasa.dost.gov.ph/tropical-cyclone/severe-weather-bulletin';
// City pages that list hotline numbers. Numbers we cite to the city must appear on one of them.
const CONTACT_PAGES = [`${CITY}/`, `${CITY}/cdrrmo-cdu/`];

const report = { checked: new Date().toISOString(), urgent: [], attention: [], info: [] };
const urgent = (what, detail) => report.urgent.push({ what, detail });
const attention = (what, detail) => report.attention.push({ what, detail });
const info = (what, detail) => report.info.push({ what, detail });

const get = async (url, { json = false, timeout = 25000 } = {}) => {
  const res = await fetch(url, {
    headers: { 'user-agent': UA, accept: json ? 'application/json' : 'text/html,*/*' },
    redirect: 'follow',
    signal: AbortSignal.timeout(timeout),
  });
  if (!res.ok) throw Object.assign(new Error(`HTTP ${res.status}`), { status: res.status });
  return json ? res.json() : res.text();
};
const text = html =>
  html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(n))
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ');
const why = e => (e.status === 401 || e.status === 403 || e.status === 429 ? 'blocked' : e.message);
const day = iso => iso.slice(0, 10);

// ---------- Alerts ----------

async function mayon() {
  try {
    const { level, bid } = readList(await get(WOVODAT));
    if (level === null)
      return attention('Mayon alert level', `Couldn't read the level from ${WOVODAT}`);
    const site = D.ADVISORY.level;
    if (level !== site)
      urgent(
        `Mayon is at Alert Level ${level}, the site says ${site}`,
        `PHIVOLCS: ${WOVODAT}. Update ADVISORY in src/data.mjs and check the emergency page.`,
      );
    else info(`Mayon Alert Level ${level}`, 'Matches the site.');
    report.mayonLevel = level;
    // The newest daily bulletin, to confirm a change before the site is updated automatically.
    const url = `${WOVODAT.replace('list-of-bulletin', 'activity-mvo')}?bid=${bid}&lang=en`;
    const bulletin = bid ? await get(url).then(readBulletin, () => null) : null;
    report.mayon = { level, url, bulletin };
  } catch (e) {
    attention('Mayon alert level', `${WOVODAT}: ${why(e)}`);
  }
}

async function typhoon() {
  try {
    const t = text(await get(PAGASA));
    if (/No Active Tropical Cyclone/i.test(t)) {
      report.cyclone = false;
      return info('No tropical cyclone in the Philippine Area of Responsibility', PAGASA);
    }
    report.cyclone = true;
    // Bulletins list areas under each wind signal; find the signal heading closest before "Albay".
    const i = t.search(/\bAlbay\b/);
    if (i < 0)
      return info('A tropical cyclone is active; Albay is not named in the bulletin', PAGASA);
    const before = t.slice(Math.max(0, i - 3000), i);
    const sig = [...before.matchAll(/(?:Wind Signal|TCWS|Signal)\s*(?:No\.?|#)\s*(\d)/gi)].pop();
    urgent(
      sig
        ? `Albay is under Tropical Cyclone Wind Signal No. ${sig[1]}`
        : 'Albay is named in a PAGASA tropical cyclone bulletin',
      `Read the bulletin: ${PAGASA}. Check the emergency page and the hotline bar.`,
    );
  } catch (e) {
    attention('Typhoon signals', `${PAGASA}: ${why(e)}`);
  }
}

async function cityAdvisories() {
  try {
    const list = await get(
      `${CITY}/wp-json/wp/v2/tabaco_advisory?per_page=5&_fields=date,title,link`,
      { json: true },
    );
    const latest = list[0];
    if (!latest) return;
    const title = text(latest.title.rendered).trim();
    report.latestAdvisory = { date: day(latest.date), title, url: latest.link };
    // Daily monitoring posts come every day; flag anything else that is newer than the site's advisory.
    const newer = list.filter(a => day(a.date) > D.ADVISORY.date);
    const notable = newer.filter(a => !/^Daily Monitoring/i.test(text(a.title.rendered).trim()));
    for (const a of notable)
      urgent(
        `New city advisory: ${text(a.title.rendered).trim()} (${day(a.date)})`,
        `${a.link}. The site shows "${D.ADVISORY.title}" (${D.ADVISORY.date}).`,
      );
    if (newer.length && !notable.length)
      info(
        `Latest city advisory: ${title} (${day(latest.date)})`,
        'Routine daily monitoring; no new alert.',
      );
  } catch (e) {
    attention('City advisories', `${CITY}/wp-json: ${why(e)}`);
  }
}

// ---------- Contacts ----------

const digits = s => {
  let d = String(s).replace(/\D/g, '');
  if (d.startsWith('63')) d = '0' + d.slice(2);
  return d;
};
// Numbers on the city's pages that the site leaves out on purpose, so they aren't reported each run.
const SKIP = {
  '09776121237': 'Coast Guard District Bicol (regional)',
  '09319502903': 'Marine Environmental Protection Group Bicol (regional)',
};
const PHONE_RE = /(?:\+63|\b0)\s*9\d{2}[\s.-]*\d{3}[\s.-]*\d{4}\b/g;

async function contacts() {
  const pages = [];
  for (const url of CONTACT_PAGES) {
    try {
      pages.push({ url, text: text(await get(url)) });
    } catch (e) {
      attention('Contact page', `${url}: ${why(e)}`);
    }
  }
  if (!pages.length) return;
  const onPages = pages.map(p => p.text.replace(/\+63/g, '0').replace(/\D/g, '')).join(' ');
  const entries = [...Object.values(D.HOTLINES).flat(), ...D.OFFICES];
  // Every number the site shows: phone fields, plus numbers written in notes.
  const ours = new Set([
    ...entries
      .flatMap(h => h.phones || [h.phone])
      .filter(Boolean)
      .map(digits),
    ...[...JSON.stringify(D).matchAll(PHONE_RE)].map(m => digits(m[0])),
  ]);
  let checked = 0;
  for (const h of entries.filter(h => [h.src].flat().includes('city')))
    for (const p of h.phones || [h.phone]) {
      const n = digits(p);
      if (n.length < 7) continue;
      checked++;
      if (!onPages.includes(n))
        urgent(
          `${h.name}: ${p} is no longer on the city's pages`,
          `Checked ${CONTACT_PAGES.join(' and ')}. The number may have changed; confirm before editing.`,
        );
    }
  info(`Checked ${checked} hotline numbers against the city's pages`, CONTACT_PAGES.join(', '));
  for (const p of pages) {
    const found = new Set([...p.text.matchAll(PHONE_RE)].map(m => digits(m[0])));
    const fresh = [...found].filter(n => !ours.has(n) && !SKIP[n]);
    if (fresh.length)
      attention(
        `Numbers on ${p.url} that the site doesn't list`,
        fresh.map(n => n.replace(/^(\d{4})(\d{3})(\d{4})$/, '$1 $2 $3')).join(', '),
      );
  }
}

// ---------- City news ----------

async function cityNews() {
  const since = new Date(Date.now() - DAYS * 864e5).toISOString().slice(0, 19);
  try {
    const posts = await get(
      `${CITY}/wp-json/wp/v2/posts?per_page=20&after=${since}&_fields=date,title,link`,
      { json: true },
    );
    report.cityNews = posts.map(p => ({
      date: day(p.date),
      title: text(p.title.rendered).normalize('NFKC').trim(),
      url: p.link,
    }));
    info(`${posts.length} city news posts in the last ${DAYS} days`, `${CITY}/`);
  } catch (e) {
    attention('City news', `${CITY}/wp-json: ${why(e)}`);
  }
}

// ---------- Source links ----------

async function sourceLinks() {
  const list = Object.entries(D.SRC);
  const bad = [];
  let blocked = 0;
  const one = async ([key, s]) => {
    try {
      const res = await fetch(s.url, {
        headers: { 'user-agent': UA },
        redirect: 'follow',
        signal: AbortSignal.timeout(25000),
      });
      res.body?.cancel();
      if ([401, 403, 429].includes(res.status)) blocked++;
      else if (!res.ok) bad.push(`${key}: HTTP ${res.status} ${s.url}`);
    } catch (e) {
      bad.push(`${key}: ${e.cause?.code || e.name} ${s.url}`);
    }
  };
  for (let i = 0; i < list.length; i += 8) await Promise.all(list.slice(i, i + 8).map(one));
  if (bad.length) attention(`${bad.length} source links don't open`, bad.join('\n'));
  info(
    `Checked ${list.length} source links`,
    `${list.length - bad.length - blocked} open, ${blocked} block automated checks (open them by hand), ${bad.length} broken`,
  );
}

// ---------- Run ----------

await Promise.all([mayon(), typhoon(), cityAdvisories()]);
if (!ALERTS_ONLY) await Promise.all([contacts(), cityNews(), sourceLinks()]);

if (SAVE) fs.writeFileSync(SAVE, JSON.stringify(report));
if (JSON_OUT) console.log(JSON.stringify(report, null, 2));
else {
  const show = (title, items) => {
    if (!items.length) return;
    console.log(`\n${title}`);
    for (const { what, detail } of items)
      console.log(`- ${what}${detail ? '\n  ' + detail.replace(/\n/g, '\n  ') : ''}`);
  };
  console.log(`Source watch, ${report.checked.slice(0, 16).replace('T', ' ')} UTC`);
  show('URGENT', report.urgent);
  show('Needs a look', report.attention);
  show('OK', report.info);
  if (report.cityNews?.length) {
    console.log(`\nCity news (last ${DAYS} days)`);
    for (const p of report.cityNews) console.log(`- ${p.date} ${p.title}\n  ${p.url}`);
  }
}
process.exit(report.urgent.length ? 2 : 0);
