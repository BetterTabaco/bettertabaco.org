// BetterTabaco UI helpers: citations, popover notes and charts, rendered to plain HTML.
// Everything here must work without JavaScript: notes use the native Popover API,
// charts are HTML/CSS (or SVG) with their numbers in text, and every chart has a table.
import * as D from './data.mjs';

export const esc = s =>
  String(s ?? '').replace(
    /[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
export const num = (n, d = 0) =>
  n.toLocaleString('en-PH', { minimumFractionDigits: d, maximumFractionDigits: d });
export const peso = m => `₱${num(m, 2)}M`;
export const pct = (a, b, d = 1) => `${((a / b) * 100).toFixed(d)}%`;
export const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
export const slug = s =>
  norm(s)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
export const tel = p => {
  const d = p.replace(/\D/g, '');
  return d.length <= 4 ? d : '+63' + d.replace(/^0/, '');
};
export const dateLong = iso =>
  new Date(iso + 'T00:00:00').toLocaleDateString('en-PH', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

// ---------- Sources ----------
const asList = k => (k == null ? [] : Array.isArray(k) ? k : [k]);
// An unknown source key is a typo that would silently drop a citation, so it stops the build.
export const srcObjs = keys =>
  asList(keys)
    .filter(Boolean)
    .map(k => {
      if (typeof k !== 'string') return k;
      if (!D.SRC[k]) throw new Error(`Unknown source key "${k}" (add it to SRC in src/data.mjs)`);
      return D.SRC[k];
    });
const link = s => `<a href="${s.url}" rel="noopener">${esc(s.name)}</a>`;
// A visible citation line. Every figure on the site sits under one of these or carries a note with sources.
export const cite = (keys, lead = 'Source') => {
  const s = srcObjs(keys);
  if (!s.length) return '';
  return `<p class="src">${s.length > 1 ? lead + 's' : lead}: ${s.map(link).join('; ')}</p>`;
};

// ---------- Popover notes ----------
// <button popovertarget> + [popover] works with no JavaScript in current browsers
// (opens centred, closes on Esc or outside click); site.js places it beside its button.
let NID = 0;
export const resetIds = () => {
  NID = 0;
};
const popover = (id, title, body, keys, kind) => {
  const s = srcObjs(keys);
  return (
    `<span id="${id}" popover class="pop${kind === 'warn' ? ' warn' : ''}" role="dialog" aria-labelledby="${id}-t">` +
    `<span class="pop-k">${kind === 'warn' ? 'Needs confirming' : 'More information'}</span>` +
    `<span class="pop-t" id="${id}-t">${esc(title)}</span><span class="pop-d">${body}</span>` +
    (s.length
      ? `<span class="pop-s"><span>${s.length > 1 ? 'Sources' : 'Source'}</span>${s.map(link).join('')}<small>Checked ${dateLong(D.CHECKED)}</small></span>`
      : '') +
    (kind === 'warn'
      ? `<a class="pop-help" href="https://github.com/BetterTabaco/bettertabaco.org/issues/new?title=${encodeURIComponent('Source for: ' + title)}" rel="noopener">Have a public source? Help confirm this →</a>`
      : '') +
    `<button type="button" class="pop-x" popovertarget="${id}" popovertargetaction="hide" aria-label="Close">×</button></span>`
  );
};
// A small ⓘ button beside a label.
// A drawn "i", centred in the circle (font glyphs sit off-centre).
export const QI =
  '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><circle cx="8.6" cy="3.4" r="1.45"/><path d="M5.9 7.1h3.8v5.6a.9.9 0 0 1-.9.9h-.6a.9.9 0 0 1-.9-.9V8.6h-.7a.75.75 0 0 1 0-1.5z"/></svg>';
export const note = (title, text, keys = []) => {
  const id = 'n' + ++NID;
  return (
    `⁠<button type="button" class="q" popovertarget="${id}" aria-label="More about ${esc(title)}">${QI}</button>` +
    popover(id, title, esc(text), keys)
  );
};
// A glossary term from data.mjs.
export const term = k => {
  const t = D.TERMS[k];
  return t ? note(t.t, t.d, t.s) : '';
};
// The "Unconfirmed" tag is itself the button that explains why.
export const unconfirmed = (why, keys = [], title = 'Why this is unconfirmed') => {
  const id = 'n' + ++NID;
  return (
    `<button type="button" class="tag warn tagbtn" popovertarget="${id}" aria-label="Unconfirmed: why?">Unconfirmed <span aria-hidden="true">?</span></button>` +
    popover(id, title, esc(why), keys, 'warn')
  );
};
// Shorthand: an item's own info / check / sources as notes.
export const notesFor = (title, item) =>
  (item.info
    ? note(title, item.info, item.src)
    : item.src && !item.check
      ? note(title, 'Where this comes from:', item.src)
      : '') + (item.check ? unconfirmed(item.check, item.src, title) : '');

// ---------- Charts ----------
// Palette: BetterGov blue first, then the validated categorical order (see DEVLOG).
// Colours live in CSS (--c1..--c5) so dark mode has its own selected steps.
const sum = a => a.reduce((x, y) => x + y, 0);

// Tall segmented bar: one whole split into ≤ 6 parts, share printed where it fits, legend below.
export const segBar = ({
  id,
  title,
  sub,
  parts,
  fmt = v => v,
  total = sum(parts.map(p => p.v)),
  extra = '',
}) => {
  const blocks = parts
    .map((p, i) => {
      const share = (p.v / total) * 100;
      const label = `${p.name}: ${fmt(p.v)}, ${share.toFixed(1)}%`;
      return `<span class="seg-b" style="--w:${share.toFixed(3)};--c:var(--c${i + 1})" role="listitem" tabindex="0" aria-label="${esc(label)}" data-tip="${esc(p.name)}" data-tip-v="${esc(fmt(p.v))} · ${share.toFixed(1)}%">${share >= 9 ? `<span aria-hidden="true">${share.toFixed(0)}%</span>` : ''}</span>`;
    })
    .join('');
  const legend = parts
    .map(
      (p, i) =>
        `<li><i style="--c:var(--c${i + 1})" aria-hidden="true"></i>${esc(p.name)} <b>${fmt(p.v)}</b>${p.term ? term(p.term) : ''}</li>`,
    )
    .join('');
  return `<figure class="viz" aria-labelledby="${id}-t">
<figcaption><span class="viz-t" id="${id}-t">${esc(title)}${extra}</span>${sub ? `<span class="viz-sub">${esc(sub)}</span>` : ''}</figcaption>
<div class="seg" role="list" aria-label="${esc(title)}">${blocks}</div>
<ul class="legend">${legend}</ul></figure>`;
};

// Ranked horizontal bars as a real table: name, bar with value at its tip, share. Sortable optional.
export const rankTable = ({
  id,
  title,
  sub,
  rows,
  fmt = v => v,
  total,
  totalLabel = 'Total',
  shareLabel = 'Share',
  valueLabel = 'Amount',
  rowTitle = 'Item',
  sortable = false,
  rowAttrs = () => '',
}) => {
  const max = Math.max(...rows.map(r => r.v)),
    T = total ?? sum(rows.map(r => r.v));
  const th = (t, num) =>
    `<th scope="col"${num ? ' class="num"' : ''}>${sortable ? `<button class="sort" type="button">${t}</button>` : t}</th>`;
  return `<div class="tbl-wrap" role="region" aria-labelledby="${id}-cap" tabindex="0"><table class="rank"${sortable ? ' data-sortable' : ''} id="${id}">
<caption id="${id}-cap">${esc(title)}${sub ? `<small>${esc(sub)}</small>` : ''}</caption>
<thead><tr>${th(rowTitle).replace('<th scope="col">', sortable ? '<th scope="col" aria-sort="ascending">' : '<th scope="col">')}${th(valueLabel, true)}${th(shareLabel, true)}</tr></thead>
<tbody>${rows.map(r => `<tr${rowAttrs(r)} data-tip="${esc(r.label)}" data-tip-v="${esc(fmt(r.v))} · ${pct(r.v, T)}"><th scope="row">${esc(r.label)}${r.extra || ''}${r.sub ? `<small>${esc(r.sub)}</small>` : ''}</th><td class="num" data-v="${r.v}"><span class="barcell"><span class="bar-i" style="--w:${((r.v / max) * 100).toFixed(2)}" aria-hidden="true"></span><span class="bar-v">${fmt(r.v)}</span></span></td><td class="num" data-v="${r.v}">${pct(r.v, T)}</td></tr>`).join('')}</tbody>
<tfoot><tr><th scope="row">${totalLabel}</th><td class="num">${fmt(T)}</td><td class="num">100%</td></tr></tfoot>
</table></div>`;
};

// Column chart for a short time series (≤ 8 points). Starts at zero; value on each cap; change labels between points.
export const columns = ({
  id,
  title,
  sub,
  points,
  fmt = v => num(v),
  unit = '',
  deltas: showDeltas = true,
}) => {
  const W = 560,
    H = 240,
    padX = 24,
    top = 34,
    base = H - 34,
    max = Math.max(...points.map(p => p.v)) * 1.08;
  const slot = (W - padX * 2) / points.length,
    bw = Math.min(56, slot * 0.5);
  const y = v => base - (v / max) * (base - top);
  const bars = points
    .map((p, i) => {
      const cx = padX + slot * (i + 0.5),
        x = cx - bw / 2,
        yy = y(p.v),
        r = 4;
      const path = `M${x} ${base}V${yy + r}Q${x} ${yy} ${x + r} ${yy}H${x + bw - r}Q${x + bw} ${yy} ${x + bw} ${yy + r}V${base}Z`;
      return `<g class="col" tabindex="0" role="listitem" aria-label="${esc(`${p.x}: ${fmt(p.v)}${unit}`)}" data-tip="${esc(p.x)}" data-tip-v="${esc(fmt(p.v) + unit)}"><rect x="${cx - slot / 2}" y="${top - 10}" width="${slot}" height="${base - top + 10}" fill="transparent"/><path d="${path}"/><text x="${cx}" y="${yy - 8}" class="cap">${esc(fmt(p.v))}</text><text x="${cx}" y="${base + 20}" class="xl">${esc(p.x)}</text></g>`;
    })
    .join('');
  const deltas = !showDeltas
    ? ''
    : points
        .slice(1)
        .map((p, i) => {
          const a = points[i],
            d = ((p.v - a.v) / a.v) * 100,
            cx = padX + slot * (i + 1);
          return `<text x="${cx}" y="${top - 16}" class="delta">${d >= 0 ? '+' : '−'}${Math.abs(d).toFixed(1)}%</text>`;
        })
        .join('');
  return `<figure class="viz" aria-labelledby="${id}-t">
<figcaption><span class="viz-t" id="${id}-t">${esc(title)}</span>${sub ? `<span class="viz-sub">${esc(sub)}</span>` : ''}</figcaption>
<svg class="cols" viewBox="0 0 ${W} ${H}" role="list" aria-label="${esc(title)}"><line x1="${padX}" x2="${W - padX}" y1="${base}" y2="${base}" class="axis"/>${deltas}${bars}</svg>
<details class="viz-tbl"><summary>Show as table</summary><div class="tbl-wrap" role="region" tabindex="0" aria-label="${esc(title)}, table"><table><caption class="sr">${esc(title)}</caption><thead><tr><th scope="col">Year</th><th scope="col" class="num">${esc(title)}</th></tr></thead><tbody>${points.map(p => `<tr><th scope="row">${esc(p.x)}</th><td class="num">${fmt(p.v)}${unit}</td></tr>`).join('')}</tbody></table></div></details>
</figure>`;
};

// Line chart for a time series with uneven dates: x is spaced by real time, y starts at zero.
// 2px line, ~10% area wash, 8px markers with a 2px surface ring, hairline grid, selective labels.
// Optional second series (same x values) as a second line with its own colour and a legend;
// xTick picks which year labels to print when there are too many to fit.
export const lineChart = ({
  id,
  title,
  sub,
  extra = '',
  points,
  fmt = v => num(v),
  label = i => true,
  yTicks = 4,
  xLabel = 'Year',
  yLabel = 'Value',
  name = '',
  second = null,
  xTick = () => true,
}) => {
  const W = 600,
    H = 260,
    L = 56,
    R = 24,
    T = 28,
    B = 32;
  const t = p => new Date(p.date).getTime(),
    t0 = t(points[0]),
    t1 = t(points.at(-1));
  const max = Math.max(...points.map(p => p.v), ...(second ? second.points.map(p => p.v) : [])),
    step = niceStep(max / yTicks),
    top = Math.ceil(max / step) * step;
  const x = p => L + ((t(p) - t0) / (t1 - t0)) * (W - L - R),
    y = v => H - B - (v / top) * (H - T - B);
  const grid = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step)
    .map(
      v =>
        `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="${v ? 'grid' : 'axis'}"/><text x="${L - 8}" y="${y(v) + 4}" class="yl">${v >= 1000 ? num(v / 1000) + 'K' : num(v)}</text>`,
    )
    .join('');
  const path = ps =>
    ps.map((p, i) => `${i ? 'L' : 'M'}${x(p).toFixed(1)} ${y(p.v).toFixed(1)}`).join('');
  const line = path(points);
  const area = `${line}L${x(points.at(-1)).toFixed(1)} ${y(0)}L${x(points[0]).toFixed(1)} ${y(0)}Z`;
  const dots = points
    .map(
      (p, i) =>
        `<g class="pt" tabindex="0" role="listitem" aria-label="${esc(`${p.x}: ${second ? `${name} ${fmt(p.v)}, ${second.name} ${fmt(second.points[i].v)}` : fmt(p.v)}`)}" data-tip="${esc(p.label || p.x)}" data-tip-v="${esc(second ? `${name} ${fmt(p.v)} · ${second.name} ${fmt(second.points[i].v)}` : fmt(p.v))}">${second ? `<circle cx="${x(p)}" cy="${y(second.points[i].v)}" r="4" class="dot s2"/>` : ''}<circle cx="${x(p)}" cy="${y(p.v)}" r="14" fill="transparent"/><circle cx="${x(p)}" cy="${y(p.v)}" r="5" class="dot"/>${label(i) ? `<text x="${x(p)}" y="${y(p.v) - 12}" class="cap"${i === 0 ? ' style="text-anchor:start"' : i === points.length - 1 ? ' style="text-anchor:end"' : ''}>${esc(fmt(p.v))}</text>` : ''}${xTick(i) ? `<text x="${x(p)}" y="${H - B + 20}" class="xl">${esc(p.x)}</text>` : ''}</g>`,
    )
    .join('');
  return `<figure class="viz" aria-labelledby="${id}-t">
<figcaption><span class="viz-t" id="${id}-t">${esc(title)}${extra}</span>${sub ? `<span class="viz-sub">${esc(sub)}</span>` : ''}</figcaption>
<svg class="cols line" viewBox="0 0 ${W} ${H}" role="list" aria-label="${esc(title)}">${grid}<path d="${area}" class="area"/>${second ? `<path d="${path(second.points)}" class="ln s2" pathLength="1"/>` : ''}<path d="${line}" class="ln" pathLength="1"/>${dots}</svg>${second ? `<ul class="legend"><li><i style="--c:var(--c1)" aria-hidden="true"></i>${esc(name)}</li><li><i style="--c:var(--c2)" aria-hidden="true"></i>${esc(second.name)}</li></ul>` : ''}
<details class="viz-tbl"><summary>Show as table</summary><div class="tbl-wrap" role="region" tabindex="0" aria-label="${esc(title)}, table"><table><caption class="sr">${esc(title)}</caption><thead><tr><th scope="col">${esc(xLabel)}</th><th scope="col" class="num">${esc(yLabel)}</th>${second ? `<th scope="col" class="num">${esc(second.name)}</th>` : ''}<th scope="col" class="num">${second ? `Change in ${esc(name.toLowerCase())}` : 'Change'}</th></tr></thead><tbody>${points.map((p, i) => `<tr><th scope="row">${esc(p.label || p.x)}</th><td class="num">${fmt(p.v)}</td>${second ? `<td class="num">${fmt(second.points[i].v)}</td>` : ''}<td class="num">${i ? `${p.v >= points[i - 1].v ? '+' : '−'}${Math.abs(((p.v - points[i - 1].v) / points[i - 1].v) * 100).toFixed(1)}%` : '—'}</td></tr>`).join('')}</tbody></table></div></details>
</figure>`;
};
const niceStep = raw => {
  const p = 10 ** Math.floor(Math.log10(raw)),
    f = raw / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p;
};

// Rank meters: where a rank sits on a 1…N track (lower is better).
export const rankMeters = ({
  id,
  title,
  sub,
  rows,
  of,
}) => `<figure class="viz" aria-labelledby="${id}-t">
<figcaption><span class="viz-t" id="${id}-t">${esc(title)}</span>${sub ? `<span class="viz-sub">${esc(sub)}</span>` : ''}</figcaption>
<ul class="meters">${rows.map(r => `<li><span class="m-name">${esc(r.label)}</span><span class="m-track" aria-hidden="true"><i style="--p:${(((r.rank - 1) / (of - 1)) * 100).toFixed(2)}"></i></span><span class="m-val"><b>${r.rank}</b> of ${of}${r.score != null ? `<small>score ${r.score.toFixed(2)}</small>` : ''}</span></li>`).join('')}</ul>
<p class="m-scale" aria-hidden="true"><span>1st (best)</span><span>${of}th</span></p></figure>`;

// Stacked columns over years: series stacked bottom-up with a 2px surface gap, 4px rounded top on the
// top segment only, total on the cap. Points may be { x, missing: true } (gap with "no data") or
// { x, proj: true } (drawn hatched/lighter and labelled "projected").
export const stackCols = ({ id, title, sub, series, points, fmt = v => num(v), share }) => {
  const W = 860,
    H = 300,
    padX = 16,
    top = 36,
    base = H - 40;
  const tot = p => series.reduce((s, k) => s + (p[k.key] || 0), 0);
  const max = Math.max(...points.filter(p => !p.missing).map(tot)) * 1.06;
  const slot = (W - padX * 2) / points.length,
    bw = Math.min(48, slot * 0.56);
  const h = v => (v / max) * (base - top);
  const cols = points
    .map((p, i) => {
      const cx = padX + slot * (i + 0.5),
        x = cx - bw / 2;
      if (p.missing)
        return `<g><text x="${cx}" y="${base - 10}" class="na">no data</text><text x="${cx}" y="${base + 20}" class="xl">${esc(p.x)}</text></g>`;
      let y0 = base;
      const segs = [];
      series.forEach((s, k) => {
        const v = p[s.key] || 0,
          hh = h(v),
          last = k === series.length - 1,
          y1 = y0 - hh + (k ? 2 : 0),
          r = last ? 4 : 0;
        const yTop = y0 - hh;
        const d = r
          ? `M${x} ${y0 - (k ? 2 : 0)}V${yTop + r}Q${x} ${yTop} ${x + r} ${yTop}H${x + bw - r}Q${x + bw} ${yTop} ${x + bw} ${yTop + r}V${y0 - (k ? 2 : 0)}Z`
          : `M${x} ${y0 - (k ? 2 : 0)}V${yTop}H${x + bw}V${y0 - (k ? 2 : 0)}Z`;
        segs.push(`<path d="${d}" style="fill:var(--c${k + 1})"/>`);
        y0 = yTop;
      });
      const t = tot(p),
        lab = `${p.x}${p.proj ? ' (projected)' : ''}`;
      const tip =
        series.map(s => `${s.name} ${fmt(p[s.key])}`).join(' · ') +
        (share ? ` · ${share.label} ${share.f(p).toFixed(1)}%` : '');
      return `<g class="col${p.proj ? ' proj' : ''}" tabindex="0" role="listitem" aria-label="${esc(`${lab}: total ${fmt(t)}; ${tip}`)}" data-tip="${esc(lab)}" data-tip-v="${esc(`${fmt(t)} — ${tip}`)}"><rect x="${cx - slot / 2}" y="${top - 12}" width="${slot}" height="${base - top + 12}" fill="transparent"/>${segs.join('')}<text x="${cx}" y="${y0 - 8}" class="cap">${esc(fmt(t))}</text><text x="${cx}" y="${base + 20}" class="xl">${esc(p.x)}</text>${p.proj ? `<text x="${cx}" y="${base + 35}" class="pl">projected</text>` : ''}</g>`;
    })
    .join('');
  const legend =
    series
      .map(
        (s, k) =>
          `<li><i style="--c:var(--c${k + 1})" aria-hidden="true"></i>${esc(s.name)}${s.extra || ''}</li>`,
      )
      .join('') +
    (points.some(p => p.proj)
      ? '<li><i class="sw-proj" aria-hidden="true"></i>Projected (DBM)</li>'
      : '');
  return `<figure class="viz" aria-labelledby="${id}-t">
<figcaption><span class="viz-t" id="${id}-t">${esc(title)}</span>${sub ? `<span class="viz-sub">${esc(sub)}</span>` : ''}</figcaption>
<ul class="legend">${legend}</ul>
<svg class="cols stk" viewBox="0 0 ${W} ${H}" role="list" aria-label="${esc(title)}"><line x1="${padX}" x2="${W - padX}" y1="${base}" y2="${base}" class="axis"/>${cols}</svg>
<details class="viz-tbl"><summary>Show as table</summary><div class="tbl-wrap" role="region" tabindex="0" aria-label="${esc(title)}, table"><table><caption class="sr">${esc(title)}</caption><thead><tr><th scope="col">Year</th>${series.map(s => `<th scope="col" class="num">${esc(s.name)}</th>`).join('')}<th scope="col" class="num">Total</th>${share ? `<th scope="col" class="num">${esc(share.label)}</th>` : ''}</tr></thead><tbody>${points.map(p => (p.missing ? `<tr><th scope="row">${esc(p.x)}</th><td colspan="${series.length + 1 + (share ? 1 : 0)}">No data published</td></tr>` : `<tr><th scope="row">${esc(p.x)}${p.proj ? ' (projected)' : ''}</th>${series.map(s => `<td class="num">${fmt(p[s.key])}</td>`).join('')}<td class="num">${fmt(tot(p))}</td>${share ? `<td class="num">${share.f(p).toFixed(1)}%</td>` : ''}</tr>`)).join('')}</tbody></table></div></details>
</figure>`;
};
