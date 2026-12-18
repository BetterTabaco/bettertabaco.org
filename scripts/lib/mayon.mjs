// Reads Mayon's alert level from PHIVOLCS pages, decides whether a change is certain, and edits
// ADVISORY in src/data.mjs. No network or file access here, so test/mayon.test.mjs can cover it.
const MONTHS =
  'January February March April May June July August September October November December'.split(
    ' ',
  );
const strip = html =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ');

// The list page: the level in the ticker, and the id of the newest Mayon bulletin.
export function readList(html) {
  const level = strip(html).match(/Mayon\s*-\s*([0-5])\b/)?.[1];
  const bids = [...html.matchAll(/activity-mvo\?bid=(\d+)/g)].map(m => Number(m[1]));
  return { level: level ? Number(level) : null, bid: bids.length ? Math.max(...bids) : null };
}

// A daily bulletin (English): its date, level and status, e.g. "Decreased Unrest". Null when any
// part is missing, or when the page states two different levels (a notice of a change has another
// layout, so it is never used: the next daily bulletin confirms the level).
export function readBulletin(html) {
  const t = strip(html);
  const levels = new Set([...t.matchAll(/ALERT LEVEL (?:\([^)]*\) )?([0-5])\b/g)].map(m => m[1]));
  const d = t.match(/Date: (\d{1,2}) ([A-Z][a-z]+) (\d{4}) \(([A-Za-z][A-Za-z ,/-]{2,60})\)/);
  const month = d ? MONTHS.indexOf(d[2]) + 1 : 0;
  if (!/MAYON VOLCANO/.test(t) || levels.size !== 1 || !month) return null;
  return {
    date: `${d[3]}-${String(month).padStart(2, '0')}-${d[1].padStart(2, '0')}`,
    level: Number([...levels][0]),
    status: d[4].trim(),
  };
}

// The calendar day in Tabaco (UTC+8).
export const tabacoDay = iso => new Date(Date.parse(iso) + 8 * 36e5).toISOString().slice(0, 10);

// Two reports from watch-sources.mjs (--save). Returns the change to publish, or { no: reason }.
// A change is certain only when, in both checks at least 50 minutes apart, the ticker and a daily
// bulletin from today or yesterday give the same level, and that level is not the site's.
export function decide(before, now, site) {
  if (!before) return { no: 'needs a second check an hour later' };
  const gap = Date.parse(now.checked) - Date.parse(before.checked);
  if (!(gap >= 50 * 6e4)) return { no: 'the two checks are too close together' };
  for (const r of [before, now]) {
    const m = r.mayon;
    if (m?.level == null || !m.bulletin) return { no: 'the level or the bulletin was unreadable' };
    if (m.level !== m.bulletin.level) return { no: 'the ticker and the bulletin disagree' };
    const age = (Date.parse(tabacoDay(r.checked)) - Date.parse(m.bulletin.date)) / 864e5;
    if (!(age >= 0 && age <= 1)) return { no: `the bulletin is dated ${m.bulletin.date}` };
  }
  const { level, url, bulletin } = now.mayon;
  if (before.mayon.level !== level) return { no: 'the two checks disagree' };
  if (site.level == null) return { no: 'the site shows no Mayon level (edit by hand)' };
  if (level === site.level) return { no: 'the site already shows this level' };
  if (bulletin.date < site.date) return { no: 'the bulletin is older than the site’s advisory' };
  return {
    from: site.level,
    level,
    title: `Mayon Volcano, Alert Level ${level} (${bulletin.status}), ${level > site.level ? 'raised' : 'lowered'} from Level ${site.level}`,
    date: bulletin.date,
    checked: tabacoDay(now.checked),
    url,
  };
}

export function editData(source, c) {
  const eol = source.includes('\r\n') ? '\r\n' : '\n';
  const block = /export const ADVISORY = \{[\s\S]*?\r?\n\};/;
  if (!block.test(source)) throw new Error('ADVISORY not found in src/data.mjs');
  const lines = [
    'export const ADVISORY = {',
    `  title: '${c.title}',`,
    `  by: 'PHIVOLCS',`,
    `  date: '${c.date}',`,
    `  checked: '${c.checked}',`,
    `  level: ${c.level},`,
    `  url: '${c.url}',`,
    '};',
  ];
  return source.replace(block, () => lines.join(eol));
}
