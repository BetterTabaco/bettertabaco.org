// Browser checks of the site's interactive parts, on the built pages, with real clicks, taps and
// typing: map zoom, popups and full screen; the tourism filter; both searches; and layout bugs
// fixed before. `npm run build && npm run check:ui`. Exits 1 if anything fails.
import { openBrowser, sleep } from './lib/browser.mjs';

const b = await openBrowser();
const results = [];
const check = async (name, fn) => {
  b.errors.length = 0;
  try {
    await fn();
    if (b.errors.length) throw new Error('Page error: ' + b.errors[0]);
    results.push([true, name]);
  } catch (e) {
    results.push([false, name, e.message]);
  }
};
const expect = (ok, msg) => {
  if (!ok) throw new Error(msg);
};
// A barangay (or pin) whose middle is really on top at that point, so a click there hits it.
const hittable = sel =>
  b.ev(
    `(() => { for (const a of document.querySelectorAll(${JSON.stringify(sel)})) { const r = a.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2; if (r.width > 20 && document.elementFromPoint(x, y)?.closest('a') === a) return [x, y, a.getAttribute('href')]; } return null; })()`,
  );

// ---------- Barangay map ----------
await check(
  'map: + and − zoom, the scale bar follows, reset returns to the whole city',
  async () => {
    await b.goto('/barangays/');
    const fig = '[data-map]';
    const state = () =>
      b.ev(
        `(() => { const f = document.querySelector('${fig}'); return { s: +(f.querySelector('.zoom').getAttribute('transform') || 'scale(1)').match(/scale\\(([\\d.]+)/)[1], bar: f.querySelector('.sb text').textContent }; })()`,
      );
    const z0 = await state();
    expect(z0.s === 1, `starts zoomed at ${z0.s}`);
    await b.click(await b.centre(`${fig} [data-zoom=in]`));
    const z1 = await state();
    expect(z1.s === 2, `zoom in: scale ${z0.s} → ${z1.s}`);
    expect(z1.bar !== z0.bar, `the scale bar still says ${z1.bar} after zooming in`);
    await b.click(await b.centre(`${fig} [data-zoom=out]`));
    expect((await state()).s === 1, 'zoom out did not return to scale 1');
    await b.click(await b.centre(`${fig} [data-zoom=in]`));
    await b.click(await b.centre(`${fig} [data-zoom=in]`));
    await b.click(await b.centre(`${fig} [data-zoom=reset]`));
    const z2 = await state();
    expect(z2.s === 1 && z2.bar === z0.bar, 'reset did not return to the whole city');
    expect(
      await b.ev(`document.querySelector('${fig} [data-zoom=out]').disabled`),
      'zoom out should be off at the whole-city view',
    );
  },
);

await check(
  'map: clicking a barangay opens its popup with View more; Escape closes it',
  async () => {
    await b.goto('/barangays/');
    await b.centre('[data-map] svg[role=group]');
    const hit = await hittable('[data-map] .brgys a');
    expect(hit, 'no clickable barangay found');
    await b.click(hit);
    const pop = await b.ev(
      `(() => { const p = document.querySelector('[data-map] .map-pop'); return p.hidden ? null : { n: p.querySelector('.map-pop-n').textContent, more: p.querySelector('.map-pop-more').getAttribute('href'), focus: p.contains(document.activeElement) }; })()`,
    );
    expect(pop, 'popup did not open');
    expect(pop.more === hit[2], `View more goes to ${pop.more}, expected ${hit[2]}`);
    expect(pop.n.trim().length > 1, 'popup has no name');
    expect(pop.focus, 'focus did not move into the popup');
    await b.key('Escape');
    expect(
      await b.ev(`document.querySelector('[data-map] .map-pop').hidden`),
      'Escape did not close the popup',
    );
  },
);

await check('map on a phone: a tap opens full screen; Escape leaves it', async () => {
  await b.goto('/barangays/', { width: 390, height: 800, phone: true });
  const [x, y] = await b.centre('[data-map] svg[role=group]');
  await b.tap([x, y]);
  expect(
    await b.ev(`document.querySelector('[data-map]').classList.contains('full')`),
    'tap did not open full screen',
  );
  expect(
    await b.ev(`document.documentElement.classList.contains('map-open')`),
    'page behind the map still scrolls',
  );
  await b.key('Escape');
  expect(
    !(await b.ev(`document.querySelector('[data-map]').classList.contains('full')`)),
    'Escape did not leave full screen',
  );
});

// ---------- Tourism ----------
await check(
  'tourism: all places pinned; the type filter hides cards and pins together',
  async () => {
    await b.goto('/tourism/');
    const count = () =>
      b.ev(
        `[document.querySelectorAll('.places li:not(.off)').length, document.querySelectorAll('.map .pin:not(.off)').length]`,
      );
    const [cards, pins] = await count();
    expect(cards > 0 && pins === cards, `${cards} places but ${pins} pins`);
    const cats = await b.ev(
      `[...document.querySelectorAll('[data-cat-filter] button[data-cat]')].map(x => x.dataset.cat).filter(Boolean)`,
    );
    let total = 0;
    for (const c of cats) {
      await b.click(await b.centre(`[data-cat-filter] [data-cat=${c}]`));
      const [n, p] = await count();
      total += n;
      expect(n > 0 && n === p, `${c}: ${n} cards, ${p} pins`);
      expect(
        (await b.ev(
          `document.querySelector('[data-cat-filter] [data-cat=${c}]').getAttribute('aria-pressed')`,
        )) === 'true',
        `${c} button not marked pressed`,
      );
    }
    expect(total === cards, `the types cover ${total} of ${cards} places`);
    await b.click(await b.centre(`[data-cat-filter] [data-cat=""]`));
    expect((await count())[0] === cards, 'All did not bring every place back');
  },
);

await check('tourism: clicking a pin opens its popup, linking to the place', async () => {
  await b.goto('/tourism/');
  await b.centre('#tmap-t');
  const hit = await hittable('.map .pin a');
  expect(hit, 'no clickable pin found');
  await b.click(hit);
  const more = await b.ev(
    `(() => { const p = document.querySelector('.map-pop:not([hidden])'); return p && p.querySelector('.map-pop-more').getAttribute('href'); })()`,
  );
  expect(more === hit[2], `View more goes to ${more}, expected ${hit[2]}`);
  expect(
    await b.ev(`!!document.getElementById(${JSON.stringify(hit[2].slice(1))})`),
    `${hit[2]} is not on the page`,
  );
});

// ---------- Searches ----------
const EMERGENCY = {
  sunog: 'Fire',
  kalayo: 'Fire',
  'hold up': 'Police',
  polis: 'Police',
  linog: 'CDRRMO',
  'wara kuryente': 'ALECO',
  hilang: 'Ziga',
  lunod: 'Coast Guard',
  disgrasya: 'Public Safety',
};
await check(
  'emergency page search: everyday and Tabaco Bikol words find the right number',
  async () => {
    await b.goto('/emergency/', { width: 390, height: 800, phone: true });
    for (const [q, want] of Object.entries(EMERGENCY)) {
      await b.type('#eq', q);
      const shown = await b.ev(
        `[...document.querySelectorAll('[data-item]:not([hidden]):not([data-always])')].map(e => e.textContent).join(' | ')`,
      );
      expect(
        shown.includes(want),
        `"${q}" should show ${want}; shows: ${shown.slice(0, 120) || 'nothing'}`,
      );
      expect(
        /\d+ results?/.test(await b.ev(`document.querySelector('#eq-out').textContent`)),
        `"${q}": no result count shown`,
      );
    }
    await b.type('#eq', 'kawat');
    expect(
      (await b.ev(
        `document.querySelectorAll('[data-item]:not([hidden]):not([data-always])').length`,
      )) === 0,
      '"kawat" (not Tabaco Bikol) should find nothing',
    );
    expect(
      (await b.ev(`document.querySelector('#eq-out').textContent`)).startsWith('No match'),
      'no "No match" message',
    );
    expect(
      await b.ev(`!document.querySelector('[data-always]').hidden`),
      '911 should always stay visible',
    );
  },
);

await check(
  'emergency page: small save tip at the top, full save box after the numbers',
  async () => {
    await b.goto('/emergency/', { width: 390, height: 844, phone: true });
    await b.ev(`localStorage.removeItem('emg-tip')`);
    await b.goto('/emergency/', { width: 390, height: 844, phone: true });
    const tip = () => b.ev(`!document.querySelector('[data-tip]').hidden`);
    expect(await tip(), 'the save tip should show at the top');
    const h = await b.ev(`document.querySelector('[data-tip]').getBoundingClientRect().height`);
    expect(h <= 120, `the save tip is ${Math.round(h)}px tall; keep it small`);
    expect(
      (await b.ev(`document.querySelector('.calls').getBoundingClientRect().top`)) < 844,
      'the call numbers should start on the first screen',
    );
    expect(
      await b.ev(`(s => s.parentElement.lastElementChild === s)(document.querySelector('#save'))`),
      'the save box should come after all the numbers',
    );
    await b.type('#eq', 'baha');
    expect(!(await tip()), 'searching should hide the tip');
    await b.ev(
      `(q => { q.value = ''; q.dispatchEvent(new Event('input')) })(document.querySelector('#eq'))`,
    );
    expect(await tip(), 'clearing the search should bring the tip back');
    await b.tap(await b.centre('[data-tip-close]'));
    expect(!(await tip()), 'tapping × should hide the tip');
    await b.goto('/emergency/', { width: 390, height: 844, phone: true });
    expect(!(await tip()), 'a closed tip should stay closed');
    await b.ev(`localStorage.removeItem('emg-tip')`);
  },
);

await check(
  'phone menu: every link reachable on a short screen, and tapping one opens it',
  async () => {
    for (const page of ['/', '/fil/']) {
      await b.goto(page, { width: 375, height: 560, phone: true });
      await b.tap(await b.centre('.menu summary'));
      // Safari keeps focus on the summary and doesn't focus a tapped link; that must not close the menu.
      await b.ev(`document.querySelector('.menu summary').focus()`);
      const fits = await b.ev(
        `(u => u.getBoundingClientRect().bottom <= innerHeight && u.scrollHeight > u.clientHeight)(document.querySelector('.menu ul'))`,
      );
      expect(fits, `${page}: the open menu should fit on screen and scroll inside`);
      await b.ev(`document.querySelector('.menu ul').scrollTop = 1e4`);
      const last = await b.ev(
        `(r => [r.x + r.width / 2, r.y + r.height / 2, r.bottom])([...document.querySelectorAll('.menu nav a')].pop().getBoundingClientRect())`,
      );
      expect(last[2] <= 560, `${page}: the last menu link should be reachable`);
      await b.tap([last[0], last[1]]);
      await sleep(800);
      expect(
        (await b.ev('location.pathname')) === '/contact/',
        `${page}: tapping the last menu link should open /contact/`,
      );
    }
  },
);

await check(
  'emergency page: shows Online or Offline, and the update button only when online',
  async () => {
    await b.goto('/emergency/', { width: 390, height: 800, phone: true });
    await sleep(1500);
    const st = () =>
      b.ev(
        `({ net: document.querySelector('[data-net]').textContent, btn: !document.querySelector('[data-update]').hidden, msg: document.querySelector('[data-update-msg]').textContent })`,
      );
    let s = await st();
    expect(
      s.net === 'Online' && s.btn,
      `online: expected "Online" and the button, got ${JSON.stringify(s)}`,
    );
    await b.tap(await b.centre('[data-refresh]'));
    await sleep(1500);
    s = await st();
    expect(
      /latest version/.test(s.msg),
      `"Check for updates" should report the version; got "${s.msg}"`,
    );
    await b.send('Network.enable');
    await b.send('Network.emulateNetworkConditions', {
      offline: true,
      latency: 0,
      downloadThroughput: -1,
      uploadThroughput: -1,
    });
    await sleep(800);
    s = await st();
    expect(
      s.net.startsWith('Offline') && !s.btn,
      `offline: expected "Offline" and no button, got ${JSON.stringify(s)}`,
    );
    await b.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 0,
      downloadThroughput: -1,
      uploadThroughput: -1,
    });
  },
);

await check(
  'home hero: centred when stacked (phones, tablets), left-aligned in two columns',
  async () => {
    const mid = sel =>
      b.ev(
        `(r => Math.round(r.left + r.width / 2))(document.querySelector('${sel}').getBoundingClientRect())`,
      );
    for (const w of [320, 375, 768]) {
      await b.goto('/', { width: w, height: 900, phone: w < 500 });
      const centre = await mid('.hero-text');
      for (const sel of ['.hero-mark', '.hero h1', '.hero-actions'])
        expect(Math.abs((await mid(sel)) - centre) <= 2, `${w}px: ${sel} should be centred`);
    }
    await b.goto('/', { width: 1280, height: 900 });
    expect(
      (await b.ev(`getComputedStyle(document.querySelector('.hero h1')).textAlign`)) !== 'center',
      'wide screens keep the hero left-aligned',
    );
  },
);

await check('site search: Bikol spellings reach the emergency numbers', async () => {
  await b.goto('/');
  for (const [q, want] of [
    ['polis', 'Police'],
    ['hold up', 'Police'],
    ['koryente', 'ALECO'],
  ]) {
    await b.type('#q', q);
    await sleep(400);
    const got = await b.ev(
      `[...document.querySelectorAll('#q-results li')].map(l => l.textContent).join(' | ')`,
    );
    expect(
      got.includes(want),
      `"${q}" should list ${want}; lists: ${got.slice(0, 120) || 'nothing'}`,
    );
  }
});

// ---------- Layout bugs fixed before ----------
await check(
  'layout: footer buttons keep their padding; Unofficial bar is full width; logo shows',
  async () => {
    await b.goto('/', { width: 1700, height: 900 });
    const pad = await b.ev(
      `parseFloat(getComputedStyle(document.querySelector('.foot .btn-foot')).paddingLeft)`,
    );
    expect(pad >= 12, `footer button padding is ${pad}px (a footer link rule overrides it)`);
    const w = await b.ev(`document.querySelector('.util-bar .wrap').getBoundingClientRect().width`);
    expect(w > 1600, `Unofficial bar content is ${w}px wide at a 1700px screen`);
    const logo = await b.ev(
      `[...document.querySelectorAll('.logo svg.mark')].map(s => Math.round(s.getBoundingClientRect().width))`,
    );
    expect(logo.length === 2 && logo.every(x => x > 40), `logo widths ${logo}`);
  },
);

await check(
  'layout: the header fits: name never cut off or under the menu (1240–1700 px), phones down to 320 px',
  async () => {
    for (const p of ['/', '/fil/', '/bcl/'])
      for (const w of [1240, 1300, 1380, 1440, 1540, 1700]) {
        await b.goto(p, { width: w, height: 700 });
        const r = await b.ev(
          `(() => { const l = document.querySelector('.bar .logo'), n = document.querySelector('.bar .nav'), t = l.querySelector('span'); return { shown: getComputedStyle(n).display !== 'none', gap: n.getBoundingClientRect().left - l.getBoundingClientRect().right, cut: t.scrollWidth > t.clientWidth + 1 }; })()`,
        );
        expect(
          !r.shown || (r.gap >= 8 && !r.cut),
          `${p} at ${w}px: name ${r.cut ? 'cut off' : 'fits'}, ${Math.round(r.gap)}px from the menu`,
        );
      }
    for (const w of [320, 360, 390]) {
      await b.goto('/', { width: w, height: 700, phone: true });
      const r = await b.ev(
        `(() => { const t = document.querySelector('.bar .logo span'); return { btn: document.querySelector('.bar .iconbtn').getBoundingClientRect().width, cut: t.scrollWidth > t.clientWidth + 1, wide: document.documentElement.scrollWidth > innerWidth }; })()`,
      );
      expect(
        r.btn >= 44 && !r.cut && !r.wide,
        `phone ${w}px: theme button ${Math.round(r.btn)}px wide, name ${r.cut ? 'cut off' : 'fits'}${r.wide ? ', page scrolls sideways' : ''}`,
      );
    }
    await b.goto('/');
    await b.click(await b.centre('.hero h1')); // move away, then hover the logo
    const [x, y] = await b.centre('.bar .logo svg');
    await b.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
    expect(
      (await b.ev(`getComputedStyle(document.querySelector('.bar .logo svg')).transform`)) ===
        'none',
      'the header logo moves on hover; it should stay still',
    );
    expect(
      await b.ev(`!!document.querySelector('.hero .hero-mark')`),
      'the home banner has no logo',
    );
  },
);

b.close();
for (const [ok, name, why] of results)
  console.log(`${ok ? '✔' : '✖'} ${name}${ok ? '' : `\n    ${why}`}`);
const failed = results.filter(r => !r[0]).length;
console.log(
  failed
    ? `\n${failed} of ${results.length} checks failed.`
    : `\nAll ${results.length} checks passed.`,
);
process.exit(failed ? 1 : 0);
