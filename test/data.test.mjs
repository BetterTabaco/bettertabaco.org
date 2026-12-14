// Checks on src/data.mjs: sources exist and look right, places and pins are where they say,
// and numbers are well formed. Run with `npm test`.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../src/data.mjs';
import { brgyAt } from '../src/map.mjs';
import { P as ICONS } from '../src/icons.mjs';

const BRGY = new Set(D.BARANGAYS.map(b => b.name));

test('every source has a name and an https link', () => {
  for (const [k, s] of Object.entries(D.SRC)) {
    assert.ok(s.name?.trim(), `SRC.${k} has no name`);
    assert.match(s.url ?? '', /^https:\/\/\S+$/, `SRC.${k} url`);
  }
});

test('47 barangays with unique names, slugs and PSGC codes', () => {
  assert.equal(D.BARANGAYS.length, 47);
  for (const f of ['name', 'slug', 'code'])
    assert.equal(new Set(D.BARANGAYS.map(b => b[f])).size, 47, `duplicate ${f}`);
  for (const b of D.BARANGAYS) {
    assert.ok(Number.isInteger(b.pop) && b.pop > 0, `${b.name} population`);
    assert.match(b.code, /^05005170\d{2}$/, `${b.name} PSGC code`);
  }
});

test('every hotline has a source and a dialable number', () => {
  for (const h of Object.values(D.HOTLINES).flat()) {
    assert.ok(h.phones?.length, `${h.name} has no phone`);
    for (const p of h.phones)
      assert.match(p.replace(/[\s()-]/g, ''), /^(\d{3}|\d{4,5}|0\d{9,10})$/, `${h.name}: ${p}`);
    for (const k of [h.src].flat().filter(Boolean))
      assert.ok(D.SRC[k], `${h.name}: unknown source ${k}`);
  }
});

test('tourism places: type, icon and sources exist', () => {
  const cats = new Set(D.TOURISM_CATS.map(([c]) => c));
  for (const p of D.TOURISM.places) {
    assert.ok(cats.has(p.cat), `${p.name}: type "${p.cat}" not in TOURISM_CATS`);
    assert.ok(ICONS[p.icon], `${p.name}: no icon "${p.icon}"`);
    assert.ok(p.src?.length, `${p.name}: no source`);
    for (const k of [...p.src, ...(p.infoSrc || [])])
      assert.ok(D.SRC[k], `${p.name}: unknown source ${k}`);
  }
});

test('every place is on the map, exactly or by barangay', () => {
  for (const p of D.TOURISM.places) {
    assert.ok(p.at || p.area, `${p.name}: neither an exact spot (at) nor a barangay (area)`);
    for (const b of p.area || []) assert.ok(BRGY.has(b), `${p.name}: no barangay "${b}"`);
  }
});

test('exact pins fall inside Tabaco, and inside the barangay their text names', () => {
  for (const p of D.TOURISM.places.filter(p => p.at)) {
    const [lon, lat] = p.at;
    assert.ok(
      lon > 123.5 && lon < 124 && lat > 13.2 && lat < 13.5,
      `${p.name}: [lon, lat] looks swapped or wrong`,
    );
    const got = brgyAt(p.at);
    assert.ok(got, `${p.name}: pin is outside Tabaco`);
    const named = [...BRGY].filter(b => new RegExp(`\\b${b}\\b`).test(p.where));
    if (named.length)
      assert.ok(
        named.includes(got),
        `${p.name}: pin is in ${got}, but its text says ${named.join(' or ')}`,
      );
  }
});

test('places in the Permanent Danger Zone are flagged', () => {
  for (const p of D.TOURISM.places) {
    const b = p.at ? brgyAt(p.at) : p.area?.length === 1 ? p.area[0] : null;
    if (b && D.PDZ_BRGYS.includes(b))
      assert.ok(p.pdz, `${p.name} is in ${b} (danger zone) but has no pdz flag`);
  }
});

test('the budget breakdown adds up and matches the yearly history', () => {
  const F = D.FINANCE;
  const sum = rows => Math.round(rows.reduce((a, r) => a + r.v, 0) * 100) / 100;
  assert.equal(sum(F.income), F.incomeTotal, 'income lines should add up to incomeTotal');
  assert.equal(sum(F.spend), F.spendTotal, 'spending lines should add up to spendTotal');
  const h = D.FIN_HISTORY.find(r => r.x === String(F.year));
  assert.ok(h, `FIN_HISTORY should have ${F.year}`);
  assert.equal(h.total, F.incomeTotal);
  assert.equal(h.spend, F.spendTotal);
  assert.equal(h.local, F.localTotal);
  assert.equal(h.nta, F.income.find(r => r.term === 'nta').v);
  const latest = D.FIN_HISTORY.filter(r => !r.missing && !r.proj).at(-1);
  assert.equal(latest.x, String(F.year), 'FINANCE should show the latest actual year');
});

test('audit opinions and balance sheet: one row per year, in order, well formed', () => {
  const ys = D.AUDIT_OPINIONS.map(o => o.y);
  ys.forEach((y, i) => i && assert.equal(y, ys[i - 1] + 1, `AUDIT_OPINIONS: gap before ${y}`));
  for (const o of D.AUDIT_OPINIONS) {
    assert.ok(
      ['Unmodified', 'Qualified', 'Adverse', 'Disclaimer'].includes(o.op),
      `${o.y}: opinion`,
    );
    assert.ok(Number.isInteger(o.reasons) && Number.isInteger(o.page), `${o.y}: reasons/page`);
  }
  const bs = D.BALANCE.map(r => r[0]);
  bs.forEach((y, i) => i && assert.equal(y, bs[i - 1] + 1, `BALANCE: gap before ${y}`));
  for (const [y, a, l] of D.BALANCE) assert.ok(a > 0 && l > 0 && l < a, `${y}: assets/liabilities`);
});

test('the advisory has dates in order: posted, then checked, not before the full check', () => {
  const iso = /^\d{4}-\d{2}-\d{2}$/;
  assert.match(D.ADVISORY.date, iso);
  assert.match(D.ADVISORY.checked, iso);
  assert.ok(['city', 'PHIVOLCS'].includes(D.ADVISORY.by), 'ADVISORY.by must be city or PHIVOLCS');
  assert.ok([null, 0, 1, 2, 3, 4, 5].includes(D.ADVISORY.level));
  assert.ok(D.ADVISORY.checked >= D.ADVISORY.date, 'checked before the advisory was posted');
  assert.ok(D.ADVISORY.checked >= D.CHECKED, 'alert check older than the full check');
});
