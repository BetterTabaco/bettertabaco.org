import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { readList, readBulletin, decide, editData } from '../scripts/lib/mayon.mjs';

const page = (level, status = 'Increased Unrest', day = '20 December 2026') =>
  `<h1>MAYON VOLCANO</h1><p class="txt-date">Date: ${day}</p><p class="txt-status">(${status})</p>
   <p>ALERT LEVEL</p><div class="circle">${level}</div>
   <p>Date: ${day}</p><p>ALERT LEVEL</p><p>(${status})</p><div class="circle">${level}</div>`;
const URL_ = 'https://wovodat.phivolcs.dost.gov.ph/bulletin/activity-mvo?bid=15313&lang=en';
const report = (time, level, bulletin = level, date = '2026-12-20') => ({
  checked: `2026-12-20T${time}:00.000Z`,
  mayon: { level, url: URL_, bulletin: { level: bulletin, date, status: 'Increased Unrest' } },
});
const site = { level: 2, date: '2026-12-14' };

test('reads the ticker and the newest Mayon bulletin, not another volcano’s', () => {
  const html = `<span>Kanlaon - 4</span> <span>Mayon - 2</span>
    <a href="/bulletin/activity-bvo?bid=15306"></a><a href="/bulletin/activity-mvo?bid=15305"></a>`;
  assert.deepEqual(readList(html), { level: 2, bid: 15305 });
  assert.deepEqual(readList('<p>maintenance</p>'), { level: null, bid: null });
});

test('reads a daily bulletin, and refuses anything unclear', () => {
  assert.deepEqual(readBulletin(page(3)), {
    date: '2026-12-20',
    level: 3,
    status: 'Increased Unrest',
  });
  assert.equal(readBulletin(page(3) + page(2)), null, 'two levels');
  assert.equal(readBulletin(page(3, "x'); evil(")), null, 'unexpected characters');
  const notice = 'MAYON VOLCANO BULLETIN 5 August 2026 from Alert Level 3 to Alert Level 2';
  assert.equal(readBulletin(notice), null, 'change notice');
});

test('updates only when a change is certain', () => {
  const ok = decide(report('01:00', 3), report('02:00', 3), site);
  assert.equal(ok.title, 'Mayon Volcano, Alert Level 3 (Increased Unrest), raised from Level 2');
  assert.equal(ok.checked, '2026-12-20');
  const no = (a, b, s = site) => assert.ok(decide(a, b, s).no);
  no(null, report('02:00', 3)); // only one check
  no(report('01:50', 3), report('02:00', 3)); // too close together
  no(report('01:00', 2), report('02:00', 3)); // seen once
  no(report('01:00', 3, 2), report('02:00', 3, 2)); // ticker and bulletin disagree
  no(report('01:00', 3, 3, '2026-12-17'), report('02:00', 3, 3, '2026-12-17')); // old bulletin
  no(report('01:00', 2), report('02:00', 2)); // the site is right
  no({ ...report('01:00', 3), mayon: undefined }, report('02:00', 3)); // unreadable
});

test('the edit changes ADVISORY and nothing else', async () => {
  const src = fs.readFileSync(new URL('../src/data.mjs', import.meta.url), 'utf8');
  const c = decide(report('01:00', 3), report('02:00', 3), site);
  const out = editData(src, c);
  const cut = s => s.replace(/export const ADVISORY = \{[\s\S]*?\n\};/, '');
  assert.equal(cut(out), cut(src));
  const { ADVISORY } = await import('data:text/javascript,' + encodeURIComponent(out));
  assert.equal(ADVISORY.level, 3);
  assert.equal(ADVISORY.title, c.title);
  assert.equal(ADVISORY.url, URL_);
});
