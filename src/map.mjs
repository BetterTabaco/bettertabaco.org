// Barangay map of Tabaco, drawn as inline SVG at build time from src/map/tabaco.topo.json
// (refresh it with scripts/make-map.mjs). No map library, no tiles, no requests: it works offline.
// Each barangay is a link to its row on /barangays/. The same function draws the hazard version.
import { readFileSync } from 'node:fs';
import { esc, num } from './ui.mjs';

const TOPO = JSON.parse(readFileSync(new URL('./map/tabaco.topo.json', import.meta.url), 'utf8'));
const OBJ = Object.values(TOPO.objects)[0];
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-');

// Decode TopoJSON arcs (quantized, delta-encoded) to [lon, lat].
const [sx, sy] = TOPO.transform.scale, [tx, ty] = TOPO.transform.translate;
const ARCS = TOPO.arcs.map(arc => { let x = 0, y = 0; return arc.map(([dx, dy]) => { x += dx; y += dy; return [x * sx + tx, y * sy + ty]; }); });

// Projection: equirectangular around the city's middle latitude (fine over ~35 km).
let minLon = Infinity, maxLon = -Infinity, minLat = Infinity, maxLat = -Infinity;
for (const a of ARCS) for (const [lon, lat] of a) { minLon = Math.min(minLon, lon); maxLon = Math.max(maxLon, lon); minLat = Math.min(minLat, lat); maxLat = Math.max(maxLat, lat); }
const COS = Math.cos(((minLat + maxLat) / 2) * Math.PI / 180), PAD = 18, W = 1000;
const K = (W - 2 * PAD) / ((maxLon - minLon) * COS), H = Math.round((maxLat - minLat) * K + 2 * PAD);
const P = ([lon, lat]) => [PAD + (lon - minLon) * COS * K, PAD + (maxLat - lat) * K];
const KM = K / 111.32; // pixels per km (north–south; east–west is the same after the COS factor)
const f = v => Math.round(v * 10) / 10;

const ring = idx => {
  const pts = [];
  for (const i of idx) { const a = i < 0 ? [...ARCS[~i]].reverse() : ARCS[i]; pts.push(...(pts.length ? a.slice(1) : a)); }
  return pts;
};
const polys = g => g.type === 'Polygon' ? [g.arcs] : g.arcs;
const dOf = g => polys(g).map(p => p.map(r => 'M' + ring(r).map(P).map(([x, y]) => `${f(x)} ${f(y)}`).join('L') + 'Z').join('')).join('');

// Label point: centroid of the largest ring.
const centroid = g => {
  let best = null, bestA = 0;
  for (const p of polys(g)) {
    const pts = ring(p[0]).map(P); let a = 0, cx = 0, cy = 0;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const c = pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1]; a += c; cx += (pts[j][0] + pts[i][0]) * c; cy += (pts[j][1] + pts[i][1]) * c; }
    if (Math.abs(a) > bestA) { bestA = Math.abs(a); best = [cx / (3 * a), cy / (3 * a)]; }
  }
  return best;
};

// Borders: arcs used by two barangays are inner borders; arcs used once are the city's edge.
const use = new Map();
for (const g of OBJ.geometries) for (const p of polys(g)) for (const r of p) for (const i of r) { const k = i < 0 ? ~i : i; use.set(k, (use.get(k) || 0) + 1); }
const arcD = k => 'M' + ARCS[k].map(P).map(([x, y]) => `${f(x)} ${f(y)}`).join('L');
const INNER = [...use].filter(([, n]) => n > 1).map(([k]) => arcD(k)).join('');
const EDGE = [...use].filter(([, n]) => n === 1).map(([k]) => arcD(k)).join('');

// Neighbouring land (Bicol's provinces, clipped and simplified by make-map.mjs), drawn as one shape.
const LAND = (TOPO.land || []).map(r => 'M' + r.map(P).map(([x, y]) => `${f(x)} ${f(y)}`).join('L') + 'Z').join('');

export const MAP_SOURCE = TOPO.source;
export const MAP_NAMES = OBJ.geometries.map(g => g.properties.adm4_en);

// Mayon's summit (Wikipedia, "Mayon"), for the 6-km Permanent Danger Zone ring.
const MAYON = [123.685, 13.25666667];
const ISLAND = ['Agnas', 'Hacienda', 'Rawis', 'Sagurong', 'Visita'];

/**
 * mapSvg({ id, brgys, mode, highlight, title })
 *  brgys: D.BARANGAYS (name, slug, pop) for links and tooltips
 *  mode: 'barangays' (links to rows) or 'hazard' (danger-zone ring, highlighted barangays)
 *  highlight: barangay names to mark (hazard mode)
 */
export const mapSvg = ({ id, brgys, mode = 'barangays', highlight = [], title }) => {
  const by = new Map(brgys.map(b => [norm(b.name), b]));
  const hl = new Set(highlight.map(norm));
  const shapes = OBJ.geometries.map(g => {
    const name = g.properties.adm4_en, b = by.get(norm(name)) || { name, slug: norm(name) };
    const pop = b.pop ? `population ${num(b.pop)} (2020)` : '';
    const mark = hl.has(norm(name));
    const label = `${b.name}${mark ? ', has land in the 6-km danger zone' : ''}${pop ? `, ${pop}` : ''}`;
    return `<a href="/barangays/#${b.slug}" class="${mark ? 'hl' : ''}" data-b="${b.slug}" aria-label="${esc(label)}" data-tip="${esc(b.name)}" data-tip-v="${esc(mark ? 'Land in the 6-km danger zone' : pop ? `Population ${num(b.pop)} (2020)` : '')}"><path d="${dOf(g)}"/></a>`;
  }).join('');
  // San Miguel Island label, beside its five barangays
  const isl = OBJ.geometries.filter(g => ISLAND.includes(g.properties.adm4_en)).map(centroid);
  const ix = Math.max(...isl.map(p => p[0])), iy = Math.min(...isl.map(p => p[1]));
  const [mx, my] = P(MAYON), r6 = 6 * KM;
  const bar = 5 * KM; // 5 km scale bar
  const hazard = mode === 'hazard' ? `<g class="pdz" aria-hidden="true"><circle cx="${f(mx)}" cy="${f(my)}" r="${f(r6)}"/><path class="cone" d="M${f(mx - 11)} ${f(my + 8)}L${f(mx)} ${f(my - 11)}L${f(mx + 11)} ${f(my + 8)}Z"/><text x="${f(mx + 16)}" y="${f(my + 4)}">Mayon summit</text><text x="${f(mx + r6 * 0.62)}" y="${f(my - r6 * 0.8)}" class="pdz-l">6-km danger zone</text></g>` : '';
  return `<figure class="map map-${mode}" aria-labelledby="${id}-t">
<figcaption><span class="viz-t" id="${id}-t">${esc(title)}</span></figcaption>
<a class="skip-map" href="#${id}-after">Skip the map</a>
<svg viewBox="0 0 ${W} ${H}" role="group" aria-labelledby="${id}-t">
<path class="land" d="${LAND}" aria-hidden="true"/>
<g class="brgys">${shapes}</g>
<path class="inner" d="${INNER}" aria-hidden="true"/><path class="edge" d="${EDGE}" aria-hidden="true"/>
${hazard}
<g class="deco" aria-hidden="true"><text x="${f(W - 30)}" y="${f(iy - 22 > 40 ? iy - 22 : 44)}" class="isl" text-anchor="end">San Miguel Island</text>
<g transform="translate(${W - 60} ${H - PAD - 76})"><path d="M0 26L10 0L20 26L10 20Z"/><text x="10" y="44" text-anchor="middle">N</text></g>
<g transform="translate(${PAD + 4} ${H - PAD - 6})"><path d="M0 0H${f(bar)}M0 -6V0M${f(bar)} -6V0" class="sbar"/><text x="${f(bar / 2)}" y="-10" text-anchor="middle">5 km</text></g></g>
</svg>
<span id="${id}-after" tabindex="-1"></span>
</figure>`;
};
