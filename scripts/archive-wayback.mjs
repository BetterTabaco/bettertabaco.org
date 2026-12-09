// Submits the city website's public pages and documents to the Internet Archive's Wayback Machine
// (Save Page Now), so our citations still open if tabacocity.com.ph goes down. See archive/README.md.
//
//   node scripts/archive-wayback.mjs            work through archive/urls-*.txt in order, resuming
//   node scripts/archive-wayback.mjs --report   rewrite archive/ARCHIVED.tsv and print a summary
//   node scripts/archive-wayback.mjs --import <tsv>   add results logged by an earlier run (code, url, snapshot)
//
// Progress lives in archive/state.tsv (not in Git), one line per URL tried, so a run can stop at any
// time (the idle task ends it when the laptop is in use again) and the next run carries on. Only one
// run at a time (archive/.lock). Requests are spaced out; on "too many requests" it waits and retries.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = fileURLToPath(new URL('../archive/', import.meta.url));
const STATE = path.join(DIR, 'state.tsv'),
  LOCK = path.join(DIR, '.lock'),
  REPORT = path.join(DIR, 'ARCHIVED.tsv');
const GAP_MS = 8000;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const now = () => new Date().toISOString().slice(0, 19) + 'Z';

const readState = () => {
  const m = new Map();
  if (fs.existsSync(STATE))
    for (const l of fs.readFileSync(STATE, 'utf8').split('\n')) {
      const [when, code, url, snap] = l.split('\t');
      if (url) m.set(url, { when, code, url, snap: snap || '' });
    }
  return m;
};
const ok = r => r && (r.code === '200' || r.code === '302') && r.snap;
const lists = () =>
  fs
    .readdirSync(DIR)
    .filter(f => /^urls-.*\.txt$/.test(f))
    .sort()
    .map(f => ({
      name: f.replace(/^urls-|\.txt$/g, ''),
      urls: fs
        .readFileSync(path.join(DIR, f), 'utf8')
        .split('\n')
        .map(s => s.trim())
        .filter(Boolean),
    }));

function report() {
  const st = readState(),
    rows = [];
  const lines = ['list\turl\tsaved\tsnapshot'];
  for (const L of lists()) {
    let n = 0,
      fail = 0;
    for (const u of L.urls) {
      const r = st.get(u);
      if (ok(r)) n++;
      else if (r) fail++;
      lines.push(`${L.name}\t${u}\t${ok(r) ? r.when.slice(0, 10) : ''}\t${ok(r) ? r.snap : ''}`);
    }
    rows.push(
      `${L.name}: ${n} of ${L.urls.length} archived, ${fail} failed, ${L.urls.length - n - fail} not tried`,
    );
  }
  fs.writeFileSync(REPORT, lines.join('\n') + '\n');
  console.log(rows.join('\n'));
}

async function save(u) {
  for (let t = 1; t <= 4; t++) {
    let r;
    try {
      r = await fetch('https://web.archive.org/save/' + u, {
        redirect: 'manual',
        headers: { 'user-agent': 'Mozilla/5.0 (compatible; archive-submit)' },
        signal: AbortSignal.timeout(180000),
      });
    } catch {
      await sleep(60000 * t);
      continue;
    }
    const code = String(r.status),
      snap = r.headers.get('location') || r.headers.get('content-location') || '';
    if (code === '429' || r.status >= 500) {
      await sleep(60000 * t);
      continue;
    }
    return { code, snap: snap.startsWith('/') ? 'https://web.archive.org' + snap : snap };
  }
  return { code: 'gave-up', snap: '' };
}

const arg = process.argv[2];
if (arg === '--report') report();
else if (arg === '--import') {
  const add = fs
    .readFileSync(process.argv[3], 'utf8')
    .split('\n')
    .map(l => l.split('\t'))
    .filter(([c, u]) => u)
    .map(([c, u, s]) => [now(), c, u, (s || '').trim()].join('\t'));
  fs.appendFileSync(STATE, add.join('\n') + '\n');
  console.log(`Imported ${add.length} results.`);
} else {
  if (fs.existsSync(LOCK)) {
    const pid = Number(fs.readFileSync(LOCK, 'utf8'));
    try {
      process.kill(pid, 0);
      console.log(`Another run (pid ${pid}) is going; exiting.`);
      process.exit(0);
    } catch {}
  }
  fs.writeFileSync(LOCK, String(process.pid));
  const clean = () => fs.existsSync(LOCK) && fs.unlinkSync(LOCK);
  process.on('exit', clean);
  for (const s of ['SIGINT', 'SIGTERM', 'SIGBREAK']) process.on(s, () => process.exit(0));
  const st = readState();
  for (const L of lists())
    for (const u of L.urls) {
      if (ok(st.get(u))) continue;
      const r = await save(u);
      fs.appendFileSync(STATE, [now(), r.code, u, r.snap].join('\t') + '\n');
      console.log(r.code, u);
      await sleep(GAP_MS);
    }
  report();
}
