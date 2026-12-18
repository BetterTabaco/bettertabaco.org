// Updates Mayon's alert level on the site, only when the change is certain (see decide() in
// scripts/lib/mayon.mjs). Run by .github/workflows/watch-sources.yml, which opens the pull request.
//
//   node scripts/update-mayon.mjs before.json now.json   (reports from watch-sources.mjs --save=)
//
// Exit codes: 0 edited src/data.mjs and DEVLOG.md (prints the new title); 3 nothing to change.
import fs from 'node:fs';
import { ADVISORY } from '../src/data.mjs';
import { decide, editData } from './lib/mayon.mjs';

const read = f => (f && fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null);
const [before, now] = process.argv.slice(2).map(read);
const c = now ? decide(before, now, ADVISORY) : { no: 'no report' };
if (c.no) {
  console.log(`No update: ${c.no}.`);
  process.exit(3);
}
const DATA = new URL('../src/data.mjs', import.meta.url);
const LOG = new URL('../DEVLOG.md', import.meta.url);
fs.writeFileSync(DATA, editData(fs.readFileSync(DATA, 'utf8'), c));
const entry = `## ${c.checked} — Mayon ${c.level > c.from ? 'raised' : 'lowered'} to Alert Level ${c.level} (automatic)

- \`watch-sources.yml\` updated \`ADVISORY\` after two checks an hour apart, each with PHIVOLCS's ticker and [daily bulletin](${c.url}) agreeing.

`;
const log = fs.readFileSync(LOG, 'utf8');
const eol = log.includes('\r\n') ? '\r\n' : '\n';
fs.writeFileSync(
  LOG,
  log.replace(/^## /m, () => entry.replace(/\n/g, eol) + '## '),
);
console.log(c.title);
