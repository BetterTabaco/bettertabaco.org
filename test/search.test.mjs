// Search words: loose spelling and the everyday words on each emergency number.
// The same checks run in a real browser on the built page in scripts/check-ui.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loose, EMG_KW } from '../src/emergency.mjs';

const fold = t => loose(t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/-/g, ''));
// Which numbers (EMG_KW keys) a query finds, the way the emergency page matches: every word,
// or all the words joined ("hold up" → "holdup").
const find = q => {
  const words = fold(q).split(' ').filter(Boolean),
    join = words.join('');
  return Object.entries(EMG_KW)
    .filter(([k, v]) => {
      const t = fold(`${k} ${v}`);
      return words.every(w => t.includes(w)) || t.includes(join);
    })
    .map(([k]) => k);
};

test('loose spelling treats Bikol and Filipino variants alike', () => {
  for (const [a, b] of [
    ['pulis', 'polis'],
    ['linog', 'lenog'],
    ['kuryente', 'koryente'],
    ['calamidad', 'kalamidad'],
    ['ambulansiya', 'ambulansya'],
    ['hilang', 'helang'],
  ])
    assert.equal(fold(a), fold(b), `${a} / ${b}`);
});

test('site search uses the same loose spelling as the emergency page', () => {
  const js = readFileSync(new URL('../src/assets/site.js', import.meta.url), 'utf8');
  const m = js.match(/const loose = (t =>\s[^;]+);/);
  assert.ok(m, 'no loose() in site.js');
  assert.equal(
    m[1].replace(/\s/g, ''),
    String(loose).replace(/\s/g, ''),
    'site.js and emergency.mjs loose() differ: keep them in step',
  );
});

const CASES = {
  sunog: 'BFP',
  kalayo: 'BFP',
  bombero: 'BFP',
  baha: 'CDRRMO',
  linog: 'CDRRMO',
  lindol: 'CDRRMO',
  bagyo: 'CDRRMO',
  bakwit: 'CDRRMO',
  tabang: 'CDRRMO',
  holdap: 'PNP',
  'hold up': 'PNP',
  'hold-up': 'PNP',
  holdup: 'PNP',
  polis: 'PNP',
  pulis: 'PNP',
  disgrasya: 'Public Safety',
  aksidente: 'Public Safety',
  ospital: 'Ziga',
  hospital: 'Ziga',
  hilang: 'Ziga',
  // Tabaco Bikol, from the maintainer: sulo = burn, dismayo = faint (himatay).
  sulo: 'BFP',
  dismayo: 'Ziga',
  himatay: 'Ziga',
  helang: 'Ziga',
  'wara kuryente': 'ALECO',
  koryente: 'ALECO',
  brownout: 'ALECO',
  'wara tubig': 'Water',
  lunod: 'Coast Guard',
  butod: 'Coast Guard',
  nalunod: 'Coast Guard',
};
for (const [q, want] of Object.entries(CASES))
  test(`"${q}" finds ${want}`, () =>
    assert.ok(find(q).includes(want), `got ${find(q).join(', ') || 'nothing'}`));

test('words that are not Tabaco Bikol find nothing', () => {
  // kawat means a play or game in Bikol; mayo is Naga Bikol (Tabaco says wara); lunop and nalumos are unsourced.
  for (const q of ['kawat', 'lunop', 'nalumos', 'mayong kuryente'])
    assert.deepEqual(find(q), [], q);
});
