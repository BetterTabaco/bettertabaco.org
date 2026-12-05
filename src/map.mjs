// Barangay map of Tabaco, drawn as inline SVG at build time from src/map/tabaco.topo.json
// (refresh it with scripts/make-map.mjs). No map library, no tiles, no requests: it works offline.
//
// Layers: .zoom holds everything that scales with the map (land, roads, barangays, the danger-zone
// ring); .at items are labels, pins and markers that sit at a map point but keep their size on
// screen (site.js moves them as the map zooms and pans, and sizes them with --u). Without
// JavaScript the map is still complete, just not zoomable.
import { readFileSync } from 'node:fs';
import { esc, num } from './ui.mjs';
import { P as ICON } from './icons.mjs';

const TOPO = JSON.parse(readFileSync(new URL('./map/tabaco.topo.json', import.meta.url), 'utf8'));
const OBJ = Object.values(TOPO.objects)[0];
const norm = s =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-');

// Decode TopoJSON arcs (quantized, delta-encoded) to [lon, lat].
const [sx, sy] = TOPO.transform.scale,
  [tx, ty] = TOPO.transform.translate;
const ARCS = TOPO.arcs.map(arc => {
  let x = 0,
    y = 0;
  return arc.map(([dx, dy]) => {
    x += dx;
    y += dy;
    return [x * sx + tx, y * sy + ty];
  });
});

// Projection: equirectangular around the city's middle latitude (fine over ~35 km).
let minLon = Infinity,
  maxLon = -Infinity,
  minLat = Infinity,
  maxLat = -Infinity;
for (const a of ARCS)
  for (const [lon, lat] of a) {
    minLon = Math.min(minLon, lon);
    maxLon = Math.max(maxLon, lon);
    minLat = Math.min(minLat, lat);
    maxLat = Math.max(maxLat, lat);
  }
// PADT: extra room at the top, so a pin on the island's northern tip (Punta Beach) isn't cut off.
const COS = Math.cos((((minLat + maxLat) / 2) * Math.PI) / 180),
  PAD = 18,
  PADT = 46,
  W = 1000;
const K = (W - 2 * PAD) / ((maxLon - minLon) * COS),
  H = Math.round((maxLat - minLat) * K + PAD + PADT);
const P = ([lon, lat]) => [PAD + (lon - minLon) * COS * K, PADT + (maxLat - lat) * K];
const KM = K / 111.32; // map units per km
const f = v => Math.round(v * 10) / 10;
const line = pts =>
  'M' +
  pts
    .map(P)
    .map(([x, y]) => `${f(x)} ${f(y)}`)
    .join('L');

const ring = idx => {
  const pts = [];
  for (const i of idx) {
    const a = i < 0 ? [...ARCS[~i]].reverse() : ARCS[i];
    pts.push(...(pts.length ? a.slice(1) : a));
  }
  return pts;
};
const polys = g => (g.type === 'Polygon' ? [g.arcs] : g.arcs);
const dOf = g =>
  polys(g)
    .map(p => p.map(r => line(ring(r)) + 'Z').join(''))
    .join('');

// Borders: arcs used by two barangays are inner borders; arcs used once are the city's edge.
const use = new Map();
for (const g of OBJ.geometries)
  for (const p of polys(g))
    for (const r of p)
      for (const i of r) {
        const k = i < 0 ? ~i : i;
        use.set(k, (use.get(k) || 0) + 1);
      }
const INNER = [...use]
  .filter(([, n]) => n > 1)
  .map(([k]) => line(ARCS[k]))
  .join('');
const EDGE = [...use]
  .filter(([, n]) => n === 1)
  .map(([k]) => line(ARCS[k]))
  .join('');

// Neighbouring land (Bicol's provinces, clipped and simplified by make-map.mjs), drawn as one shape,
// with each neighbouring town's name at the roomiest point of its visible part.
const LAND = (TOPO.land || []).map(r => line(r) + 'Z').join('');
export const TOWNS = (TOPO.towns || []).filter(t => t.room_km >= 0.7);
// National roads (OpenStreetMap, highway=primary): one path, plus a route label per road inside Tabaco.
const ROADS = (TOPO.roads || []).map(r => line(r.pts)).join('');
const inRing = ([x, y], r) => {
  let c = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++)
    if (
      r[i][1] > y !== r[j][1] > y &&
      x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]
    )
      c = !c;
  return c;
};
const CITY_RINGS = OBJ.geometries.flatMap(g => polys(g).map(p => ring(p[0])));
const inCity = p => CITY_RINGS.some(r => inRing(p, r));
// Which barangay a [lon, lat] point falls in (outer rings; holes ignored), or null. Used by tests.
export const brgyAt = p =>
  OBJ.geometries.find(g => polys(g).some(q => inRing(p, ring(q[0]))))?.properties.adm4_en ?? null;
const SHIELDS = (() => {
  const out = [];
  for (const ref of ['N630', 'N636']) {
    const pts = (TOPO.roads || [])
      .filter(r => r.ref === ref)
      .flatMap(r => r.pts)
      .filter(p => inCity(p) && (ref === 'N630' ? p[1] < 13.345 : p[0] < 123.7))
      .sort((a, b) => a[1] - b[1]);
    if (pts.length) out.push([ref, pts[Math.floor(pts.length * (ref === 'N630' ? 0.5 : 0.35))]]);
  }
  return out;
})();

export const MAP_SOURCE = TOPO.source;
export const MAP_NAMES = OBJ.geometries.map(g => g.properties.adm4_en);

// Mayon's summit (Wikipedia, "Mayon"), for the 6-km Permanent Danger Zone ring.
const MAYON = [123.685, 13.25666667];
const ISLAND = ['Agnas', 'Hacienda', 'Rawis', 'Sagurong', 'Visita'];
// Middle of one or more barangays, for approximate pins: for one barangay, the point of its largest
// ring farthest from the edge; for several (San Miguel Island), the middle of their combined extent.
const areaPoint = names => {
  const gs = OBJ.geometries.filter(g => names.includes(g.properties.adm4_en));
  const rings = gs.flatMap(g => polys(g).map(p => ring(p[0]).map(P)));
  if (!rings.length) throw new Error(`No barangay named ${names.join(', ')}`);
  const xs = rings.flat().map(p => p[0]),
    ys = rings.flat().map(p => p[1]);
  if (names.length > 1)
    return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
  const big = rings.sort((a, b) => b.length - a.length)[0];
  const inR = ([x, y]) => inRing([x, y], big),
    seg = ([px, py], [ax, ay], [bx, by]) => {
      const dx = bx - ax,
        dy = by - ay,
        t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
      return Math.hypot(px - ax - t * dx, py - ay - t * dy);
    };
  let best = null,
    bd = -1;
  for (let i = 1; i < 40; i++)
    for (let j = 1; j < 40; j++) {
      const q = [
        Math.min(...xs) + ((Math.max(...xs) - Math.min(...xs)) * i) / 40,
        Math.min(...ys) + ((Math.max(...ys) - Math.min(...ys)) * j) / 40,
      ];
      if (!inR(q)) continue;
      let d = Infinity;
      for (let k = 0, m = big.length - 1; k < big.length; m = k++)
        d = Math.min(d, seg(q, big[m], big[k]));
      if (d > bd) {
        bd = d;
        best = q;
      }
    }
  return [best[0], best[1] + 10]; // the pin's tip sits a little below the middle, so the head is centred
};
const islandTop = (() => {
  const pts = OBJ.geometries
    .filter(g => ISLAND.includes(g.properties.adm4_en))
    .flatMap(g => polys(g).flatMap(p => ring(p[0])))
    .map(P);
  const xs = pts.map(p => p[0]),
    ys = pts.map(p => p[1]);
  return [(Math.min(...xs) + Math.max(...xs)) / 2 - 30, Math.max(...ys) + 4]; // below the island, over the sea
})();

// A label or marker fixed to a map point. `body` is drawn around (0, 0).
const at = ([x, y], body, cls = '', extra = '') =>
  `<g class="at ${cls}" data-x="${f(x)}" data-y="${f(y)}" transform="translate(${f(x)} ${f(y)})"${extra}><g class="u">${body}</g></g>`;
// Pin: a teardrop whose head (centre 0,-20, radius 13) holds the place's icon.
const PIN =
  '<path class="pin-s" d="M0 0C-3.5-6.5-13-11-13-20a13 13 0 0 1 26 0c0 9-9.5 13.5-13 20z"/>';
const ordinal = n =>
  n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
// First sentence (or ~170 characters) of a description, for the popup.
const short = t => {
  const m = t.match(/^.{40,170}?(?<!\b(?:Fr|St|Sto|Sta|Sr|Dr|Mr|Mrs|Jr|Co|No|J|B))[.!?](?=\s|$)/);
  return m ? m[0] : t.length > 170 ? t.slice(0, 167).replace(/\s+\S*$/, '') + '…' : t;
};
// Popup content (site.js): data-pop-n is the title, data-pop-l the lines (one per newline); href is "View more".
const popAttrs = (name, lines) =>
  `data-pop-n="${esc(name)}" data-pop-l="${esc(lines.filter(Boolean).join('\n')).replace(/\n/g, '&#10;')}"`;

/**
 * mapSvg({ id, brgys, mode, highlight, pins, title })
 *  brgys: D.BARANGAYS (name, slug, pop) for links and tooltips
 *  mode: 'barangays' (each barangay links to its row), 'hazard' (danger-zone ring, highlighted
 *        barangays, also linked) or 'places' (barangays not interactive; icon pins link to `href`)
 *  Every barangay and pin opens a popup (site.js) with a View more link to `href`.
 *  highlight: barangay names to mark (hazard mode)
 *  pins: [{ name, at: [lon, lat], href, icon, where, text }] (places mode)
 */
export const mapSvg = ({ id, brgys, mode = 'barangays', highlight = [], pins = [], title }) => {
  const by = new Map(brgys.map(b => [norm(b.name), b]));
  const hl = new Set(highlight.map(norm));
  const rank = new Map([...brgys].sort((a, b) => b.pop - a.pop).map((b, i) => [b.slug, i + 1]));
  const shapes = OBJ.geometries
    .map(g => {
      const name = g.properties.adm4_en,
        b = by.get(norm(name)) || { name, slug: norm(name) };
      if (mode === 'places') return `<path d="${dOf(g)}"/>`;
      const pop = b.pop ? `population ${num(b.pop)} (2020)` : '';
      const mark = hl.has(norm(name));
      const label = `${b.name}${mark ? ', has land in the 6-km danger zone' : ''}${pop ? `, ${pop}` : ''}`;
      const lines = [
        b.pop &&
          `Population ${num(b.pop)} (2020), ${ordinal(rank.get(b.slug))} largest of ${brgys.length}`,
        b.pob && 'Poblacion: part of the town proper',
        mark &&
          'Has land inside Mayon’s 6-km Permanent Danger Zone (only part of the barangay is inside)',
      ];
      return `<a href="/barangays/#${b.slug}" class="${mark ? 'hl' : ''}" data-b="${b.slug}" aria-label="${esc(label)}" aria-haspopup="dialog" ${popAttrs(b.name, lines)} data-tip="${esc(b.name)}" data-tip-v="${esc(mark ? 'Land in the 6-km danger zone' : pop ? `Population ${num(b.pop)} (2020)` : '')}"><path d="${dOf(g)}"/></a>`;
    })
    .join('');
  const [mx, my] = P(MAYON),
    r6 = 6 * KM,
    a = -0.4;
  const ringD =
    mode === 'hazard' ? `<circle class="pdz-ring" cx="${f(mx)}" cy="${f(my)}" r="${f(r6)}"/>` : '';
  const hazardAt =
    mode === 'hazard'
      ? at(
          [mx, my],
          '<path class="cone" d="M-11 8L0-11L11 8Z"/><text x="16" y="5" class="pdz-t">Mayon summit</text>',
          'pdz',
          ' aria-hidden="true"',
        ) +
        at(
          [mx + r6 * Math.cos(a), my + r6 * Math.sin(a)],
          '<text x="8" y="0" class="pdz-t">6-km danger zone</text>',
          'pdz',
          ' aria-hidden="true"',
        )
      : '';
  // Drawn last-first so the first pin sits on top where two overlap.
  // Exact pins (`at`) are solid; approximate ones (`area`: barangays) are hollow, in the middle of the area.
  const pinsAt = pins
    .filter(p => p.at || p.area)
    .map(p => {
      const approx = !p.at,
        xy = approx ? areaPoint(p.area) : P(p.at);
      const where = approx
        ? `Approximate location: somewhere in ${p.area.length > 1 ? 'San Miguel Island' : `Barangay ${p.area[0]}`}`
        : p.where;
      return at(
        xy,
        `<a href="${p.href}" aria-label="${esc(p.name + (approx ? ' (approximate location)' : ''))}" aria-haspopup="dialog" ${popAttrs(p.name, [where, approx && p.where !== p.area[0] ? p.where : '', p.text && short(p.text)])} data-tip="${esc(p.name)}" data-tip-v="${esc(approx ? 'Approximate location' : p.where || '')}">${PIN}<g class="pin-i" transform="translate(-8 -28) scale(.667)">${ICON[p.icon] || ICON.pin}</g></a>`,
        approx ? 'pin approx' : 'pin',
        p.cat ? ` data-cat="${p.cat}"` : '',
      );
    })
    .reverse()
    .join('');
  const towns = TOWNS.map(t =>
    at(
      P(t.at),
      `<text text-anchor="middle" y="5">${esc(t.name)}</text>`,
      t.room_km < 1.5 ? 'town minor' : 'town',
      ' aria-hidden="true"',
    ),
  ).join('');
  const shields = SHIELDS.map(([ref, pt]) =>
    at(
      P(pt),
      `<rect x="-21" y="-10" width="42" height="20" rx="4"/><text text-anchor="middle" y="5">${ref}</text>`,
      'shield',
      ' aria-hidden="true"',
    ),
  ).join('');
  const bar = 5 * KM;
  return `<figure class="map map-${mode}" data-map data-w="${W}" data-h="${H}" data-km="${f(KM * 100) / 100}" aria-labelledby="${id}-t">
<figcaption><span class="viz-t" id="${id}-t">${esc(title)}</span></figcaption>
<a class="skip-map" href="#${id}-after">Skip the map</a>
<div class="map-box">
<div class="map-tools" role="group" aria-label="Map controls" hidden><button type="button" data-zoom="full" aria-label="Full-screen map"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path class="i-open" d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/><path class="i-close" d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg></button><button type="button" data-zoom="in" aria-label="Zoom in">+</button><button type="button" data-zoom="out" aria-label="Zoom out" disabled>−</button><button type="button" data-zoom="reset" aria-label="Reset the map" disabled><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4"/></svg></button><span class="sr" aria-live="polite"></span></div>
<div class="map-pop" role="dialog" aria-labelledby="${id}-pn" tabindex="-1" hidden><button type="button" class="map-pop-x" aria-label="Close">×</button><p class="map-pop-n" id="${id}-pn"></p><ul class="map-pop-l"></ul><a class="map-pop-more" href="#">View more</a></div>
<svg viewBox="0 0 ${W} ${H}" role="group" aria-labelledby="${id}-t">
<g class="zoom">
<path class="land" d="${LAND}" aria-hidden="true"/>
<g class="brgys${mode === 'places' ? ' plain' : ''}"${mode === 'places' ? ' aria-hidden="true"' : ''}>${shapes}</g>
<path class="inner" d="${INNER}" aria-hidden="true"/>
<path class="road-c" d="${ROADS}" aria-hidden="true"/><path class="road" d="${ROADS}" aria-hidden="true"/>
<path class="edge" d="${EDGE}" aria-hidden="true"/>
${ringD}
</g>
${towns}${shields}${at(islandTop, '<text text-anchor="middle" y="16" class="isl">San Miguel Island</text>', 'deco', ' aria-hidden="true"')}${hazardAt}${pinsAt}
<g class="deco" aria-hidden="true">
<g class="north" transform="translate(${W - 50} ${H - PAD - 60})"><g class="u"><path d="M-10 0L0-26L10 0L0-6Z"/><text y="18" text-anchor="middle">N</text></g></g>
<g class="sb" transform="translate(${PAD + 6} ${H - PAD - 4})"><path d="M0 0H${f(bar)}M0-6V0M${f(bar)}-6V0"/><text x="${f(bar / 2)}" y="-10" text-anchor="middle">5 km</text></g>
</g>
</svg>
</div>
<ul class="map-legend">
<li><i class="k-brgy"></i>${mode === 'places' ? 'Tabaco City' : 'Tabaco’s barangays'}</li>
${mode === 'hazard' ? '<li><i class="k-hl"></i>Barangays with land in the danger zone</li><li><i class="k-pdz"></i>6 km from Mayon’s summit</li>' : ''}
${mode === 'places' ? '<li><i class="k-pin"></i>Place to visit, exact location</li><li><i class="k-pin k-approx"></i>Approximate: somewhere in that barangay</li>' : ''}
<li><i class="k-land"></i>Neighbouring towns, not part of Tabaco: ${esc(
    TOWNS.map(t => t.name)
      .sort()
      .join(', '),
  )}</li>
<li><i class="k-road"></i>National road${SHIELDS.length ? ` (${SHIELDS.map(s => s[0]).join(', ')})` : ''}</li>
<li><i class="k-sea"></i>Sea</li>
</ul>
<p class="map-hint" hidden>Drag to move the map. Use + and −, or pinch, to zoom.</p>
<span id="${id}-after" tabindex="-1"></span>
</figure>`;
};
