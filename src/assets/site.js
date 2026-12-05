// BetterTabaco: progressive enhancement only. Every page works without this file.
// No dependencies, no tracking, no cookies. localStorage keys: colour mode (mode), banner hidden (emg).
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const live = $('#live');
  const say = msg => { if (live) { live.textContent = ''; setTimeout(() => { live.textContent = msg; }, 50); } };

  // Reveal on scroll and count-up numbers.
  const fmt = (n, dec) => n.toLocaleString('en-PH', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  // Screen readers get the final value at once; only the visible copy counts up.
  const prep = el => {
    const final = el.textContent;
    el.textContent = '';
    const sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = final;
    const vis = document.createElement('span'); vis.setAttribute('aria-hidden', 'true'); vis.textContent = '0';
    el.append(sr, vis); el._vis = vis;
  };
  const count = el => {
    const to = +el.dataset.count, dec = +(el.dataset.dec || 0), suf = el.dataset.suf || '';
    if (still || !el._vis) return;
    const out = el._vis;
    const t0 = performance.now(), dur = 1100;
    const step = t => {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4);
      out.textContent = fmt(to * e, dec) + suf;
      if (p < 1) requestAnimationFrame(step); else out.textContent = fmt(to, dec) + suf;
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window && !still) {
    const io = new IntersectionObserver(es => {
      for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); if (e.target.dataset.count) count(e.target); io.unobserve(e.target); }
    }, { rootMargin: '0px 0px -5% 0px' });
    for (const box of $$('[data-stagger]')) [...box.children].forEach((c, i) => { c.style.setProperty('--i', Math.min(i, 6)); c.setAttribute('data-reveal', ''); });
    $$('[data-count]').forEach(el => { if (!el.children.length) prep(el); });
    $$('[data-reveal],[data-count],.tbl-wrap').forEach(el => io.observe(el));
    const hero = $('.hero');
    if (hero) new IntersectionObserver(e => hero.classList.toggle('off', !e[0].isIntersecting)).observe(hero);
  } else root.classList.remove('js');

  // Light or dark. Follows the device until you choose; the choice stays in this browser only.
  const mq = matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => root.dataset.mode ? root.dataset.mode === 'dark' : mq.matches;
  const sync = () => { for (const b of $$('.mode')) { b.setAttribute('aria-pressed', isDark()); } };
  document.addEventListener('click', e => {
    if (!e.target.closest('.mode')) return;
    const go = () => { root.dataset.mode = isDark() ? 'light' : 'dark'; try { localStorage.setItem('mode', root.dataset.mode); } catch {} sync(); };
    document.startViewTransition && !still ? document.startViewTransition(go) : go();
  });
  mq.addEventListener('change', sync); sync();

  // Close the phone menu with Escape or when focus leaves it.
  const menu = $('.menu');
  if (menu) {
    menu.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.open) { menu.open = false; $('summary', menu).focus(); } });
    menu.addEventListener('focusout', e => { if (!menu.contains(e.relatedTarget)) menu.open = false; });
  }

  // Copy a number or email.
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-copy]'); if (!b) return;
    try { await navigator.clipboard.writeText(b.dataset.copy); const t = b.textContent; b.textContent = 'Copied'; say(`Copied ${b.dataset.copy}`); setTimeout(() => { b.textContent = t; }, 1600); } catch { say('Copy is not available in this browser'); }
  });

  // Search: the index loads only when you start typing.
  const box = $('#q');
  if (box) {
    const list = $('#q-results');
    let idx = null, sel = -1;
    const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const load = () => idx || (idx = fetch('/search.json').then(r => r.json()).catch(() => []));
    const show = items => {
      sel = -1;
      list.innerHTML = items.length ? items.map((r, i) => `<li role="option" id="qr${i}" aria-selected="false"><a href="${r.u}" tabindex="-1">${r.t}<small>${r.k}</small></a></li>`).join('') : '<li class="none" role="option" aria-disabled="true">Nothing found. Try “permit”, “hospital” or a barangay name.</li>';
      list.hidden = false; box.setAttribute('aria-expanded', 'true');
      // Announce the count once typing pauses, not on every key.
      clearTimeout(show.t); show.t = setTimeout(() => say(items.length ? `${items.length} result${items.length > 1 ? 's' : ''}` : 'No results'), 600);
    };
    const close = () => { list.hidden = true; box.setAttribute('aria-expanded', 'false'); box.removeAttribute('aria-activedescendant'); };
    box.addEventListener('focus', load, { once: true });
    box.addEventListener('input', async () => {
      const q = norm(box.value.trim()); if (q.length < 2) return close();
      const words = q.replace(/[^a-z0-9]+/g, ' ').trim().split(' '), data = await load();
      show(data.filter(r => words.every(w => r.s.includes(' ' + w))).slice(0, 8));
    });
    box.addEventListener('keydown', e => {
      const opts = $$('[role=option]:not([aria-disabled])', list);
      if (e.key === 'Escape') { close(); return; }
      if (list.hidden || !opts.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        sel = (sel + (e.key === 'ArrowDown' ? 1 : opts.length - 1 + (sel < 0 ? 1 : 0))) % opts.length;
        opts.forEach((o, i) => o.setAttribute('aria-selected', i === sel));
        box.setAttribute('aria-activedescendant', opts[sel].id); opts[sel].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter' && sel >= 0) { e.preventDefault(); location.href = $('a', opts[sel]).href; }
    });
    document.addEventListener('click', e => { if (!e.target.closest('.find')) close(); });
  }

  // Sortable tables: buttons in headers, state announced with aria-sort.
  for (const t of $$('table[data-sortable]')) {
    const body = t.tBodies[0];
    $$('thead th', t).forEach((th, col) => {
      const b = $('.sort', th); if (!b) return;
      b.addEventListener('click', () => {
        const dir = th.getAttribute('aria-sort') === 'ascending' ? 'descending' : 'ascending';
        $$('thead th', t).forEach(x => x.removeAttribute('aria-sort')); th.setAttribute('aria-sort', dir);
        const num = th.classList.contains('num'), m = dir === 'ascending' ? 1 : -1;
        const key = tr => { const c = tr.cells[col]; const v = c.dataset.v ?? c.textContent; return num ? +v : v.trim(); };
        [...body.rows].sort((a, b) => m * (num ? key(a) - key(b) : key(a).localeCompare(key(b), 'en'))).forEach(r => body.append(r));
        say(`Sorted by ${b.textContent.trim()}, ${dir}`);
      });
    });
  }

  // Filter a table by typing.
  for (const f of $$('[data-filter]')) {
    const t = $(f.dataset.filter), out = $('output', f.closest('.filter')), input = $('input', f.closest('.filter')) || f;
    const rows = [...t.tBodies[0].rows], fold = x => x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    for (const r of rows) if (!r.dataset.s) r.dataset.s = fold(r.textContent);
    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      let n = 0;
      for (const r of rows) { const hit = !q || r.dataset.s.includes(q); r.hidden = !hit; n += hit; }
      if (out) out.textContent = q ? `${n} of ${rows.length} shown` : `${rows.length} ${f.dataset.noun || 'barangays'}`;
      // Light up matching barangays on the map, if the page has one.
      const shown = new Set(rows.filter(r => !r.hidden).map(r => r.id));
      for (const a of $$('.map [data-b]')) { a.classList.toggle('match', !!q && shown.has(a.dataset.b)); a.classList.toggle('dim', !!q && !shown.has(a.dataset.b)); }
    });
  }

  // Popover notes. The HTML works on its own (native popover, centred); here we place each
  // note beside its button, keep aria-expanded in sync, and add a fallback for old browsers.
  const native = typeof HTMLElement.prototype.showPopover === 'function';
  const opener = p => $(`[popovertarget="${p.id}"]:not(.pop-x)`);
  const place = (p, b) => {
    if (!b || innerWidth < 560) { requestAnimationFrame(() => p.classList.add('in')); return; }
    p.classList.add('placed');
    const r = b.getBoundingClientRect(), w = p.offsetWidth, h = p.offsetHeight;
    const left = Math.min(Math.max(12, r.left + r.width / 2 - w / 2), innerWidth - w - 12);
    const up = r.bottom + 10 + h > innerHeight - 12 && r.top - h - 10 > 12;
    p.style.left = left + 'px'; p.style.top = (up ? r.top - h - 10 : r.bottom + 10) + 'px';
    p.style.setProperty('--ax', (r.left + r.width / 2 - left) + 'px');
    p.classList.toggle('up', up);
    requestAnimationFrame(() => p.classList.add('in'));
  };
  for (const p of $$('.pop')) {
    if (native) p.addEventListener('toggle', e => {
      const b = opener(p), open = e.newState === 'open';
      if (b) b.setAttribute('aria-expanded', open);
      if (open) place(p, b); else p.classList.remove('in', 'placed', 'up');
    });
  }
  if (!native) {
    // Old browsers: toggle a class instead, close on Esc or outside click.
    let cur = null;
    const shut = () => { if (cur) { cur.classList.remove('open', 'in'); opener(cur)?.setAttribute('aria-expanded', 'false'); cur = null; } };
    document.addEventListener('click', e => {
      const b = e.target.closest('[popovertarget]');
      if (!b) { if (cur && !cur.contains(e.target)) shut(); return; }
      const p = document.getElementById(b.getAttribute('popovertarget')), was = cur === p;
      shut(); if (!was && !b.classList.contains('pop-x')) { cur = p; p.classList.add('open', 'in'); b.setAttribute('aria-expanded', 'true'); $('.pop-x', p)?.focus(); }
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && cur) { const b = opener(cur); shut(); b?.focus(); } });
  }
  for (const b of $$('[popovertarget]:not(.pop-x)')) b.setAttribute('aria-expanded', 'false');
  // A placed note would drift on scroll; close it instead (phones use a bottom sheet and keep it).
  addEventListener('scroll', () => { if (native && innerWidth >= 560) for (const p of $$('.pop.placed')) { try { p.hidePopover(); } catch {} } }, { passive: true });

  // Chart tooltip: hover or keyboard focus on any [data-tip] mark. Values are also in text/tables.
  const tip = $('#viz-tip');
  if (tip && matchMedia('(hover: hover)').matches) {
    const [tt, tv] = [tip.firstElementChild, tip.lastElementChild];
    const show = (el, x, y) => {
      tt.textContent = el.dataset.tip; tv.textContent = el.dataset.tipV || '';
      tip.hidden = false;
      const w = tip.offsetWidth, h = tip.offsetHeight;
      tip.style.left = Math.min(innerWidth - w - 8, Math.max(8, x - w / 2)) + 'px';
      tip.style.top = (y - h - 14 < 8 ? y + 18 : y - h - 14) + 'px';
    };
    const hide = () => { tip.hidden = true; };
    document.addEventListener('pointermove', e => {
      const el = e.target.closest('[data-tip]');
      if (!el || e.target.closest('.q,.pop,button') || (e.target.closest('a') && !e.target.closest('.map'))) return hide();
      show(el, e.clientX, e.clientY);
    }, { passive: true });
    document.addEventListener('pointerleave', hide);
    document.addEventListener('focusin', e => {
      const el = e.target.closest('.seg-b,.col,.map [data-tip]');
      if (!el) return hide();
      const r = el.getBoundingClientRect(); show(el, r.left + r.width / 2, r.top);
    });
    document.addEventListener('focusout', hide);
    addEventListener('scroll', hide, { passive: true });
  }

  // Highlight the target when arriving from a search result.
  const hit = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (hit && !still) hit.classList.add('flash');

  // Printing shows collapsed details.
  addEventListener('beforeprint', () => $$('details:not([open])').forEach(d => { d.dataset.shut = ''; d.open = true; }));
  addEventListener('afterprint', () => $$('details[data-shut]').forEach(d => { d.open = false; delete d.dataset.shut; }));
})();

// Offline emergency page: register the service worker (it caches only /emergency/), and let
// people hide the "save emergency numbers" banner. Hidden before paint by the head script.
(() => {
  if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
  const x = document.querySelector('[data-emg-dismiss]');
  if (!x) return;
  x.hidden = false;
  x.addEventListener('click', () => {
    try { localStorage.setItem('emg', '0'); } catch (e) {}
    document.documentElement.dataset.emg = '0';
    // The button disappears with the banner; keep keyboard and screen-reader focus nearby.
    const next = document.querySelector('.bar .logo'); if (next) next.focus();
    const live = document.getElementById('live'); if (live) live.textContent = 'Message hidden. The emergency page is still linked in the red bar at the top.';
  });
})();
