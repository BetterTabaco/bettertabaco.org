// BetterTabaco: progressive enhancement only. Every page works without this file.
// No dependencies, no tracking, no cookies. localStorage keys: colour mode (mode), banner hidden (emg).
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, el = document) => el.querySelector(s),
    $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const live = $('#live');
  const say = msg => {
    if (live) {
      live.textContent = '';
      setTimeout(() => {
        live.textContent = msg;
      }, 50);
    }
  };

  // Reveal on scroll and count-up numbers.
  const fmt = (n, dec) =>
    n.toLocaleString('en-PH', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  // Screen readers get the final value at once; only the visible copy counts up.
  const prep = el => {
    const final = el.textContent;
    el.textContent = '';
    const sr = document.createElement('span');
    sr.className = 'sr';
    sr.textContent = final;
    const vis = document.createElement('span');
    vis.setAttribute('aria-hidden', 'true');
    vis.textContent = '0';
    el.append(sr, vis);
    el._vis = vis;
  };
  const count = el => {
    const to = +el.dataset.count,
      dec = +(el.dataset.dec || 0),
      suf = el.dataset.suf || '';
    if (still || !el._vis) return;
    const out = el._vis;
    const t0 = performance.now(),
      dur = 1100;
    const step = t => {
      const p = Math.min(1, (t - t0) / dur),
        e = 1 - Math.pow(1 - p, 4);
      out.textContent = fmt(to * e, dec) + suf;
      if (p < 1) requestAnimationFrame(step);
      else out.textContent = fmt(to, dec) + suf;
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window && !still) {
    const io = new IntersectionObserver(
      es => {
        for (const e of es)
          if (e.isIntersecting) {
            e.target.classList.add('in');
            if (e.target.dataset.count) count(e.target);
            io.unobserve(e.target);
          }
      },
      { rootMargin: '0px 0px -5% 0px' },
    );
    for (const box of $$('[data-stagger]'))
      [...box.children].forEach((c, i) => {
        c.style.setProperty('--i', Math.min(i, 6));
        c.setAttribute('data-reveal', '');
      });
    $$('[data-count]').forEach(el => {
      if (!el.children.length) prep(el);
    });
    $$('[data-reveal],[data-count],.tbl-wrap').forEach(el => io.observe(el));
    const hero = $('.hero');
    if (hero)
      new IntersectionObserver(e => hero.classList.toggle('off', !e[0].isIntersecting)).observe(
        hero,
      );
  } else root.classList.remove('js');

  // Light or dark. Follows the device until you choose; the choice stays in this browser only.
  const mq = matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => (root.dataset.mode ? root.dataset.mode === 'dark' : mq.matches);
  const sync = () => {
    for (const b of $$('.mode')) {
      b.setAttribute('aria-pressed', isDark());
    }
  };
  document.addEventListener('click', e => {
    if (!e.target.closest('.mode')) return;
    const go = () => {
      root.dataset.mode = isDark() ? 'light' : 'dark';
      try {
        localStorage.setItem('mode', root.dataset.mode);
      } catch {}
      sync();
    };
    document.startViewTransition && !still ? document.startViewTransition(go) : go();
  });
  mq.addEventListener('change', sync);
  sync();

  // Phone menu: close with Escape, a tap outside, or when keyboard focus leaves it.
  const menu = $('.menu');
  if (menu) {
    menu.addEventListener('keydown', e => {
      if (e.key === 'Escape' && menu.open) {
        menu.open = false;
        $('summary', menu).focus();
      }
    });
    // Fit the open menu between the header and the bottom of the screen; it scrolls inside.
    const list = $('ul', menu);
    const fit = () => {
      if (menu.open)
        list.style.maxHeight = innerHeight - list.getBoundingClientRect().top - 12 + 'px';
    };
    menu.addEventListener('toggle', fit);
    addEventListener('resize', fit);
    // Close when keyboard focus moves to something outside the menu. A tap that moves focus
    // nowhere (Safari doesn't focus tapped links) must not close it, or the link never opens.
    menu.addEventListener('focusout', e => {
      if (e.relatedTarget && !menu.contains(e.relatedTarget)) menu.open = false;
    });
    // Close on a tap or click outside the menu.
    document.addEventListener('pointerdown', e => {
      if (menu.open && !menu.contains(e.target)) menu.open = false;
    });
  }

  // Copy a number or email.
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-copy]');
    if (!b) return;
    try {
      await navigator.clipboard.writeText(b.dataset.copy);
      const t = b.textContent;
      b.textContent = 'Copied';
      say(`Copied ${b.dataset.copy}`);
      setTimeout(() => {
        b.textContent = t;
      }, 1600);
    } catch {
      say('Copy is not available in this browser');
    }
  });

  // Search: the index loads only when you start typing.
  const box = $('#q');
  if (box) {
    const list = $('#q-results');
    let idx = null,
      sel = -1;
    const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const load = () =>
      idx ||
      (idx = fetch('/search.json')
        .then(r => r.json())
        .catch(() => []));
    const show = items => {
      sel = -1;
      list.innerHTML = items.length
        ? items
            .map(
              (r, i) =>
                `<li role="option" id="qr${i}" aria-selected="false"><a href="${r.u}" tabindex="-1">${r.t}<small>${r.k}</small></a></li>`,
            )
            .join('')
        : '<li class="none" role="option" aria-disabled="true">Nothing found. Try “permit”, “hospital” or a barangay name.</li>';
      list.hidden = false;
      box.setAttribute('aria-expanded', 'true');
      // Announce the count once typing pauses, not on every key.
      clearTimeout(show.t);
      show.t = setTimeout(
        () =>
          say(items.length ? `${items.length} result${items.length > 1 ? 's' : ''}` : 'No results'),
        600,
      );
    };
    const close = () => {
      list.hidden = true;
      box.setAttribute('aria-expanded', 'false');
      box.removeAttribute('aria-activedescendant');
    };
    box.addEventListener('focus', load, { once: true });
    box.addEventListener('input', async () => {
      const q = norm(box.value.trim());
      if (q.length < 2) return close();
      // Loose spelling (o/u, e/i, ca/ka), as in the index: Bikol and Filipino spellings vary.
      const loose = t =>
        t
          .replace(/iy/g, 'y')
          .replace(/c([aou])/g, 'k$1')
          .replace(/u/g, 'o')
          .replace(/i/g, 'e');
      const words = loose(
          q
            .replace(/-/g, '')
            .replace(/[^a-z0-9]+/g, ' ')
            .trim(),
        ).split(' '),
        data = await load();
      const join = words.length > 1 ? [words.join('')] : null; // "hold up" also finds "holdup"
      show(
        data
          .filter(
            r => words.every(w => r.s.includes(' ' + w)) || (join && r.s.includes(' ' + join[0])),
          )
          .slice(0, 8),
      );
    });
    box.addEventListener('keydown', e => {
      const opts = $$('[role=option]:not([aria-disabled])', list);
      if (e.key === 'Escape') {
        close();
        return;
      }
      if (list.hidden || !opts.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        sel =
          (sel + (e.key === 'ArrowDown' ? 1 : opts.length - 1 + (sel < 0 ? 1 : 0))) % opts.length;
        opts.forEach((o, i) => o.setAttribute('aria-selected', i === sel));
        box.setAttribute('aria-activedescendant', opts[sel].id);
        opts[sel].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter' && sel >= 0) {
        e.preventDefault();
        location.href = $('a', opts[sel]).href;
      }
    });
    document.addEventListener('click', e => {
      if (!e.target.closest('.find')) close();
    });
  }

  // Sortable tables: buttons in headers, state announced with aria-sort.
  for (const t of $$('table[data-sortable]')) {
    const body = t.tBodies[0];
    $$('thead th', t).forEach((th, col) => {
      const b = $('.sort', th);
      if (!b) return;
      b.addEventListener('click', () => {
        const dir = th.getAttribute('aria-sort') === 'ascending' ? 'descending' : 'ascending';
        $$('thead th', t).forEach(x => x.removeAttribute('aria-sort'));
        th.setAttribute('aria-sort', dir);
        const num = th.classList.contains('num'),
          m = dir === 'ascending' ? 1 : -1;
        const key = tr => {
          const c = tr.cells[col];
          const v = c.dataset.v ?? c.textContent;
          return num ? +v : v.trim();
        };
        [...body.rows]
          .sort((a, b) => m * (num ? key(a) - key(b) : key(a).localeCompare(key(b), 'en')))
          .forEach(r => body.append(r));
        say(`Sorted by ${b.textContent.trim()}, ${dir}`);
      });
    });
  }

  // Filter a table by typing.
  for (const f of $$('[data-filter]')) {
    const t = $(f.dataset.filter),
      out = $('output', f.closest('.filter')),
      input = $('input', f.closest('.filter')) || f;
    const rows = [...t.tBodies[0].rows],
      fold = x => x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    for (const r of rows) if (!r.dataset.s) r.dataset.s = fold(r.textContent);
    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      let n = 0;
      for (const r of rows) {
        const hit = !q || r.dataset.s.includes(q);
        r.hidden = !hit;
        n += hit;
      }
      if (out)
        out.textContent = q
          ? `${n} of ${rows.length} shown`
          : `${rows.length} ${f.dataset.noun || 'barangays'}`;
      // Light up matching barangays on the map, if the page has one.
      const shown = new Set(rows.filter(r => !r.hidden).map(r => r.id));
      for (const a of $$('.map [data-b]')) {
        a.classList.toggle('match', !!q && shown.has(a.dataset.b));
        a.classList.toggle('dim', !!q && !shown.has(a.dataset.b));
      }
    });
  }

  // Popover notes. The HTML works on its own (native popover, centred); here we place each
  // note beside its button, keep aria-expanded in sync, and add a fallback for old browsers.
  const native = typeof HTMLElement.prototype.showPopover === 'function';
  const opener = p => $(`[popovertarget="${p.id}"]:not(.pop-x)`);
  const place = (p, b) => {
    if (!b || innerWidth < 560) {
      requestAnimationFrame(() => p.classList.add('in'));
      return;
    }
    p.classList.add('placed');
    const r = b.getBoundingClientRect(),
      w = p.offsetWidth,
      h = p.offsetHeight;
    const left = Math.min(Math.max(12, r.left + r.width / 2 - w / 2), innerWidth - w - 12);
    const up = r.bottom + 10 + h > innerHeight - 12 && r.top - h - 10 > 12;
    p.style.left = left + 'px';
    p.style.top = (up ? r.top - h - 10 : r.bottom + 10) + 'px';
    p.style.setProperty('--ax', r.left + r.width / 2 - left + 'px');
    p.classList.toggle('up', up);
    requestAnimationFrame(() => p.classList.add('in'));
  };
  for (const p of $$('.pop')) {
    if (native)
      p.addEventListener('toggle', e => {
        const b = opener(p),
          open = e.newState === 'open';
        if (b) b.setAttribute('aria-expanded', open);
        if (open) place(p, b);
        else p.classList.remove('in', 'placed', 'up');
      });
  }
  if (!native) {
    // Old browsers: toggle a class instead, close on Esc or outside click.
    let cur = null;
    const shut = () => {
      if (cur) {
        cur.classList.remove('open', 'in');
        opener(cur)?.setAttribute('aria-expanded', 'false');
        cur = null;
      }
    };
    document.addEventListener('click', e => {
      const b = e.target.closest('[popovertarget]');
      if (!b) {
        if (cur && !cur.contains(e.target)) shut();
        return;
      }
      const p = document.getElementById(b.getAttribute('popovertarget')),
        was = cur === p;
      shut();
      if (!was && !b.classList.contains('pop-x')) {
        cur = p;
        p.classList.add('open', 'in');
        b.setAttribute('aria-expanded', 'true');
        $('.pop-x', p)?.focus();
      }
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && cur) {
        const b = opener(cur);
        shut();
        b?.focus();
      }
    });
  }
  for (const b of $$('[popovertarget]:not(.pop-x)')) b.setAttribute('aria-expanded', 'false');
  // A placed note would drift on scroll; close it instead (phones use a bottom sheet and keep it).
  addEventListener(
    'scroll',
    () => {
      if (native && innerWidth >= 560)
        for (const p of $$('.pop.placed')) {
          try {
            p.hidePopover();
          } catch {}
        }
    },
    { passive: true },
  );

  // Chart tooltip: hover or keyboard focus on any [data-tip] mark. Values are also in text/tables.
  const tip = $('#viz-tip');
  if (tip && matchMedia('(hover: hover)').matches) {
    const [tt, tv] = [tip.firstElementChild, tip.lastElementChild];
    const show = (el, x, y) => {
      tt.textContent = el.dataset.tip;
      tv.textContent = el.dataset.tipV || '';
      tip.hidden = false;
      const w = tip.offsetWidth,
        h = tip.offsetHeight;
      tip.style.left = Math.min(innerWidth - w - 8, Math.max(8, x - w / 2)) + 'px';
      tip.style.top = (y - h - 14 < 8 ? y + 18 : y - h - 14) + 'px';
    };
    const hide = () => {
      tip.hidden = true;
    };
    document.addEventListener(
      'pointermove',
      e => {
        if (e.pointerType !== 'mouse') return hide();
        const el = e.target.closest('[data-tip]');
        if (
          !el ||
          e.target.closest('.q,.pop,button') ||
          (e.target.closest('a') && !e.target.closest('.map'))
        )
          return hide();
        show(el, e.clientX, e.clientY);
      },
      { passive: true },
    );
    document.addEventListener('pointerleave', hide);
    document.addEventListener('focusin', e => {
      const el = e.target.closest('.seg-b,.col,.map [data-tip]');
      if (!el) return hide();
      const r = el.getBoundingClientRect();
      show(el, r.left + r.width / 2, r.top);
    });
    document.addEventListener('focusout', hide);
    addEventListener('scroll', hide, { passive: true });
  }

  // Highlight the target when arriving from a search result.
  const hit = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (hit && !still) hit.classList.add('flash');

  // Printing shows collapsed details.
  addEventListener('beforeprint', () =>
    $$('details:not([open])').forEach(d => {
      d.dataset.shut = '';
      d.open = true;
    }),
  );
  addEventListener('afterprint', () =>
    $$('details[data-shut]').forEach(d => {
      d.open = false;
      delete d.dataset.shut;
    }),
  );
})();

// Offline emergency page: register the service worker (it caches only /emergency/), and let
// people hide the "save emergency numbers" banner. Hidden before paint by the head script.
(() => {
  if ('serviceWorker' in navigator)
    addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
  const x = document.querySelector('[data-emg-dismiss]');
  if (!x) return;
  x.hidden = false;
  x.addEventListener('click', () => {
    try {
      localStorage.setItem('emg', '0');
    } catch (e) {}
    document.documentElement.dataset.emg = '0';
    // The button disappears with the banner; keep keyboard and screen-reader focus nearby.
    const next = document.querySelector('.bar .logo');
    if (next) next.focus();
    const live = document.getElementById('live');
    if (live)
      live.textContent =
        'Message hidden. The emergency page is still linked in the red bar at the top.';
  });
})();

// Map zoom and pan (src/map.mjs). Buttons, drag, pinch, Ctrl/⌘ + wheel. The view never leaves the
// map's own area, zoom is 1×–8×, and the scale bar is redrawn for the current zoom. Full screen
// (button, or a tap on a small map) fills the viewport; the view box then takes the screen's shape.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (const fig of document.querySelectorAll('[data-map]')) {
    const svg = fig.querySelector('svg[role=group]'),
      z = svg.querySelector('.zoom'),
      tools = fig.querySelector('.map-tools');
    const fixed = [...svg.querySelectorAll('.at')],
      sb = svg.querySelector('.sb'),
      sbPath = sb.querySelector('path'),
      sbText = sb.querySelector('text');
    const W = +fig.dataset.w,
      H = +fig.dataset.h,
      KM = +fig.dataset.km,
      MAX = 8;
    const btn = k => tools.querySelector(`[data-zoom="${k}"]`),
      status = tools.querySelector('[aria-live]');
    let s = 1,
      tx = 0,
      ty = 0,
      u = 1,
      place = null,
      full = false,
      vb = { x: 0, y: 0, w: W, h: H };
    const hint = fig.querySelector('.map-hint'),
      north = svg.querySelector('.north');
    tools.hidden = false;
    fig.querySelector('.map-hint').hidden = false;

    // Keep the map covering the view where it is bigger than the view, centred where it is smaller.
    const fit = (t, size, v0, len) =>
      size >= len ? Math.min(v0, Math.max(v0 + len - size, t)) : v0 + (len - size) / 2;
    const clamp = () => {
      s = Math.min(MAX, Math.max(1, s));
      tx = fit(tx, W * s, vb.x, vb.w);
      ty = fit(ty, H * s, vb.y, vb.h);
    };
    const scaleBar = () => {
      const per = KM * s,
        max = 120 * u; // map units per km; longest bar we want
      const km = [10, 5, 2, 1, 0.5, 0.2, 0.1].find(k => k * per <= max) || 0.1,
        L = Math.round(km * per * 10) / 10;
      sbPath.setAttribute('d', `M0 0H${L}M0 ${-6 * u}V0M${L} ${-6 * u}V0`);
      sbText.setAttribute('x', L / 2);
      sbText.setAttribute('y', -10 * u);
      sbText.textContent = km >= 1 ? `${km} km` : `${km * 1000} m`;
    };
    const apply = announce => {
      clamp();
      z.setAttribute('transform', `translate(${tx} ${ty}) scale(${s})`);
      for (const e of fixed)
        e.setAttribute('transform', `translate(${tx + e.dataset.x * s} ${ty + e.dataset.y * s})`);
      scaleBar();
      sb.setAttribute('transform', `translate(${vb.x + 24 * u} ${vb.y + vb.h - 22 * u})`);
      north.setAttribute('transform', `translate(${vb.x + vb.w - 50 * u} ${vb.y + vb.h - 60 * u})`);
      btn('in').disabled = s >= MAX;
      btn('out').disabled = s <= 1;
      btn('reset').disabled = s <= 1;
      fig.classList.toggle('zoomed', s > 1);
      if (place) place();
      if (announce)
        status.textContent =
          s <= 1 ? 'Whole map shown' : `Zoomed to ${Math.round(s * 10) / 10} times`;
    };
    const size = () => {
      if (full) fitView();
      const w = svg.getBoundingClientRect().width;
      if (!w) return;
      u = Math.max(1, vb.w / w);
      fig.style.setProperty('--u', u.toFixed(3));
      const small = w < 560;
      fig.classList.toggle('small', small);
      hint.textContent =
        small && !full
          ? 'Tap the map to open it full screen. Pinch to zoom.'
          : 'Drag to move the map. Use + and −, or pinch, to zoom.';
      apply();
    };
    // Full screen: the view box widens (or heightens) around the map to match the screen's shape.
    const fitView = () => {
      const r = svg.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const a = r.width / r.height;
      vb =
        a > W / H
          ? { x: (W - H * a) / 2, y: 0, w: H * a, h: H }
          : { x: 0, y: (H - W / a) / 2, w: W, h: W / a };
      svg.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
    };
    new ResizeObserver(size).observe(svg);

    const toMap = (cx, cy) => {
      const r = svg.getBoundingClientRect();
      return [vb.x + ((cx - r.left) * vb.w) / r.width, vb.y + ((cy - r.top) * vb.h) / r.height];
    };
    const zoomAt = (factor, px, py, announce) => {
      const ns = Math.min(MAX, Math.max(1, s * factor));
      tx = px - ((px - tx) * ns) / s;
      ty = py - ((py - ty) * ns) / s;
      s = ns;
      apply(announce);
    };
    btn('in').addEventListener('click', () => zoomAt(2, vb.x + vb.w / 2, vb.y + vb.h / 2, true));
    btn('out').addEventListener('click', () => zoomAt(0.5, vb.x + vb.w / 2, vb.y + vb.h / 2, true));
    btn('reset').addEventListener('click', () => {
      s = 1;
      tx = ty = 0;
      apply(true);
    });
    svg.addEventListener(
      'wheel',
      e => {
        if (!e.ctrlKey && !e.metaKey) return; // plain wheel scrolls the page
        e.preventDefault();
        const [px, py] = toMap(e.clientX, e.clientY);
        zoomAt(Math.exp(-e.deltaY * 0.0025), px, py);
      },
      { passive: false },
    );

    // Drag to pan (when zoomed), two fingers to pinch. A drag never follows the link under it.
    const pts = new Map();
    let moved = false,
      start = null;
    svg.addEventListener('pointerdown', e => {
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      moved = false;
      start = { s, tx, ty, pts: new Map(pts) };
    });
    svg.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      const r = svg.getBoundingClientRect(),
        k = vb.w / r.width;
      if (pts.size === 1 && start.pts.size === 1) {
        const [x0, y0] = start.pts.get(e.pointerId) || [e.clientX, e.clientY];
        const dx = (e.clientX - x0) * k,
          dy = (e.clientY - y0) * k;
        if (!moved && Math.hypot(dx, dy) < 6 * k) return;
        if (s <= 1 && !full) return; // nothing to pan at full view; let the page scroll
        if (!moved) {
          moved = true;
          svg.setPointerCapture(e.pointerId);
          fig.classList.add('dragging');
        }
        tx = start.tx + dx;
        ty = start.ty + dy;
        apply();
      } else if (pts.size === 2) {
        const [a, b] = [...pts.values()],
          [a0, b0] = [...start.pts.values()];
        if (!a0 || !b0 || start.pts.size !== 2) {
          start = { s, tx, ty, pts: new Map(pts) };
          return;
        }
        e.preventDefault();
        moved = true;
        const d0 = Math.hypot(a0[0] - b0[0], a0[1] - b0[1]) || 1,
          d1 = Math.hypot(a[0] - b[0], a[1] - b[1]);
        const [cx0, cy0] = toMap((a0[0] + b0[0]) / 2, (a0[1] + b0[1]) / 2),
          [cx1, cy1] = toMap((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
        const ns = Math.min(MAX, Math.max(1, (start.s * d1) / d0));
        tx = cx1 - ((cx0 - start.tx) * ns) / start.s;
        ty = cy1 - ((cy0 - start.ty) * ns) / start.s;
        s = ns;
        apply();
      }
    });
    const end = e => {
      pts.delete(e.pointerId);
      fig.classList.remove('dragging');
      start = { s, tx, ty, pts: new Map(pts) };
    };
    svg.addEventListener('dragstart', e => e.preventDefault()); // links would otherwise start a native drag
    svg.addEventListener('pointerup', end);
    svg.addEventListener('pointercancel', end);
    svg.addEventListener(
      'click',
      e => {
        if (moved) {
          e.preventDefault();
          e.stopPropagation();
          moved = false;
        }
      },
      true,
    );

    // Keyboard: if a focused barangay or pin is out of view, move the map to show it.
    svg.addEventListener('focusin', e => {
      if (s <= 1) return;
      const r = e.target.getBoundingClientRect(),
        v = svg.getBoundingClientRect();
      if (r.left >= v.left && r.right <= v.right && r.top >= v.top && r.bottom <= v.bottom) return;
      const [px, py] = toMap((r.left + r.right) / 2, (r.top + r.bottom) / 2);
      tx += vb.x + vb.w / 2 - px;
      ty += vb.y + vb.h / 2 - py;
      apply();
    });
    // Popup: selecting a barangay or pin shows its details and a "View more" link instead of
    // jumping straight to the row. Floats by the shape on wide maps; sits under the map on small ones.
    const pop = fig.querySelector('.map-pop'),
      popN = pop.querySelector('.map-pop-n'),
      popL = pop.querySelector('.map-pop-l'),
      more = pop.querySelector('.map-pop-more'),
      box = fig.querySelector('.map-box');
    let cur = null,
      at = null;
    const close = back => {
      if (!cur) return;
      pop.hidden = true;
      cur.classList.remove('sel');
      place = null;
      if (back) cur.focus({ preventScroll: true });
      cur = null;
    };
    const position = () => {
      if (!cur || fig.classList.contains('small')) {
        pop.style.left = pop.style.top = '';
        return;
      }
      const b = box.getBoundingClientRect(),
        r = (cur.querySelector('.pin-s') || cur).getBoundingClientRect(),
        v = svg.getBoundingClientRect();
      // Anchor: where it was tapped (kept relative to the shape), else the shape's centre.
      const x = at ? r.left + at[0] * r.width : r.left + r.width / 2,
        y = at ? r.top + at[1] * r.height : r.top + r.height / 2;
      if (x < v.left || x > v.right || y < v.top || y > v.bottom) return close();
      const w = pop.offsetWidth,
        h = pop.offsetHeight;
      let left = x - b.left + 14,
        top = y - b.top - h / 2;
      if (left + w > b.width - 8) left = x - b.left - w - 14;
      pop.style.left = Math.max(8, Math.min(b.width - w - 8, left)) + 'px';
      pop.style.top = Math.max(8, Math.min(b.height - h - 8, top)) + 'px';
    };
    const open = (el, cx, cy) => {
      if (cur) cur.classList.remove('sel');
      cur = el;
      el.classList.add('sel');
      popN.textContent = el.dataset.popN;
      popL.replaceChildren(
        ...(el.dataset.popL || '')
          .split('\n')
          .filter(Boolean)
          .map(t => {
            const li = document.createElement('li');
            li.textContent = t;
            return li;
          }),
      );
      more.href = el.getAttribute('href');
      more.setAttribute('aria-label', `View more about ${el.dataset.popN}`);
      const r = (el.querySelector('.pin-s') || el).getBoundingClientRect();
      at = cx && r.width ? [(cx - r.left) / r.width, (cy - r.top) / r.height] : null;
      pop.hidden = false;
      place = position;
      position();
      if (fig.classList.contains('small') && !full)
        pop.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' });
      setTimeout(() => pop.focus({ preventScroll: true }), 0); // after the browser's own focus on tap
      const t = document.getElementById('viz-tip');
      if (t) t.hidden = true;
    };
    svg.addEventListener('click', e => {
      if (e.defaultPrevented) return;
      // On a small map, the first tap opens full screen (where shapes are big enough to pick).
      if (!full && fig.classList.contains('small') && e.detail) {
        e.preventDefault();
        enter();
        return;
      }
      const el = e.target.closest('[data-pop-n]');
      if (!el) return;
      e.preventDefault();
      open(el, e.detail ? e.clientX : 0, e.detail ? e.clientY : 0); // e.detail is 0 for keyboard Enter
    });
    // Don't let a press focus the shape: focus goes to the popup instead (and returns to the shape on close).
    svg.addEventListener('mousedown', e => {
      if (e.target.closest('[data-pop-n]')) e.preventDefault();
    });
    pop.querySelector('.map-pop-x').addEventListener('click', () => close(true));
    pop.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        close(true);
      }
    });
    svg.addEventListener('keydown', e => {
      if (e.key === 'Escape' && cur) close(true);
    });
    document.addEventListener('pointerdown', e => {
      if (cur && !pop.contains(e.target) && !svg.contains(e.target) && !tools.contains(e.target))
        close();
    });
    svg.addEventListener('pointerdown', e => {
      if (cur && !e.target.closest('[data-pop-n]')) svg.dataset.bg = '1';
      else delete svg.dataset.bg;
    });
    svg.addEventListener('click', e => {
      if (svg.dataset.bg && !moved && !e.target.closest('[data-pop-n]')) close();
    });
    // "View more" on the same page: scroll to the row/card and flash it.
    more.addEventListener('click', () => {
      const id = more.getAttribute('href').split('#')[1],
        t = id && document.getElementById(id);
      if (t && more.pathname === location.pathname) {
        t.classList.remove('flash');
        void t.offsetWidth;
        t.classList.add('flash');
        setTimeout(() => close(), 0);
      }
    });
    // Full-screen mode. Not the Fullscreen API (iPhones don't support it for elements): the figure is
    // fixed over the page, the rest of the page is made inert, and Back, Escape or the button exit.
    const fsBtn = btn('full'),
      inerted = [];
    const setInert = on => {
      if (!on) {
        for (const el of inerted.splice(0)) el.inert = false;
        return;
      }
      for (let n = fig; n && n !== document.body; n = n.parentElement)
        for (const sib of n.parentElement.children)
          if (sib !== n && !sib.inert && sib.tagName !== 'SCRIPT') {
            sib.inert = true;
            inerted.push(sib);
          }
    };
    const enter = () => {
      if (full) return;
      close();
      full = true;
      fig.classList.add('full');
      document.documentElement.classList.add('map-open');
      fig.setAttribute('role', 'dialog');
      fig.setAttribute('aria-modal', 'true');
      setInert(true);
      fsBtn.setAttribute('aria-label', 'Exit full screen');
      history.pushState({ mapFull: true }, '');
      s = 1;
      tx = ty = 0;
      size();
      fsBtn.focus({ preventScroll: true });
      status.textContent = 'Full-screen map. Press Escape or Back to exit.';
    };
    const exit = fromHistory => {
      if (!full) return;
      close();
      full = false;
      fig.classList.remove('full');
      document.documentElement.classList.remove('map-open');
      fig.removeAttribute('role');
      fig.removeAttribute('aria-modal');
      setInert(false);
      fsBtn.setAttribute('aria-label', 'Full-screen map');
      vb = { x: 0, y: 0, w: W, h: H };
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      s = 1;
      tx = ty = 0;
      size();
      fsBtn.focus({ preventScroll: true });
      if (!fromHistory && history.state && history.state.mapFull) history.back();
    };
    fsBtn.addEventListener('click', () => (full ? exit() : enter()));
    addEventListener('popstate', () => {
      if (full) exit(true);
    });
    fig.addEventListener('keydown', e => {
      if (e.key === 'Escape' && full && !cur) exit();
    });
    size();
  }
})();

// Tourism filter: one type at a time (or All). Hides the matching cards and map pins together.
(() => {
  for (const bar of document.querySelectorAll('[data-cat-filter]')) {
    bar.hidden = false;
    const out = bar.querySelector('output'),
      sec = bar.closest('section') || document;
    bar.addEventListener('click', e => {
      const b = e.target.closest('button[data-cat]');
      if (!b) return;
      const c = b.dataset.cat;
      for (const x of bar.querySelectorAll('button'))
        x.setAttribute('aria-pressed', String(x === b));
      let n = 0;
      for (const el of sec.querySelectorAll('.places li[data-cat], .map .pin[data-cat]')) {
        const off = !!c && el.dataset.cat !== c;
        el.classList.toggle('off', off);
        if (!off && el.matches('li')) n++;
        if (off) {
          const a = el.querySelector('a.sel');
          if (a) a.closest('[data-map]').querySelector('.map-pop-x').click();
        }
      }
      out.textContent = `${n} place${n === 1 ? '' : 's'} shown${c ? `: ${b.firstChild.textContent.trim()}` : ''}`;
    });
  }
})();
