// Refresh the barangay map data: `node scripts/make-map.mjs` (Node 18+, no packages).
//
// Downloads the TopoJSON "hires" bundle of faeldon/philippines-json-maps (MIT; boundaries by NAMRIA
// and PSA via OCHA COD-AB, CC BY-IGO), checks it against the release's SHA256SUMS, and keeps only
// Tabaco City's file (PSGC 0500517000) plus the surrounding land from Bicol's province file, clipped
// and simplified: src/map/tabaco.topo.json, about 45 KB. build.mjs draws the
// map from that file, so this only needs running when PSA changes barangay boundaries.
//
// Also adds neighbouring towns' names (same bundle) and the national roads from OpenStreetMap
// (Overpass API, ODbL). The bundle is ~23 MB and is not saved; pass a release tag to pin one: node scripts/make-map.mjs v1.1.1
import { createHash } from 'node:crypto';
import { inflateRawSync } from 'node:zlib';
import { writeFile, mkdir } from 'node:fs/promises';

const TAG = process.argv[2] || 'latest';
const BASE =
  TAG === 'latest'
    ? 'https://github.com/faeldon/philippines-json-maps/releases/latest/download'
    : `https://github.com/faeldon/philippines-json-maps/releases/download/${TAG}`;
const ZIP = 'topojson-hires.zip',
  CODE = '500517000';
const OUT = new URL('../src/map/tabaco.topo.json', import.meta.url);

const get = async url => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  return Buffer.from(await r.arrayBuffer());
};

console.log(`Downloading ${ZIP} (${TAG})…`);
const [zip, sums] = await Promise.all([get(`${BASE}/${ZIP}`), get(`${BASE}/SHA256SUMS`)]);
const want = sums
  .toString()
  .split('\n')
  .find(l => l.includes(ZIP))
  ?.split(/\s+/)[0];
const got = createHash('sha256').update(zip).digest('hex');
if (!want || want !== got)
  throw new Error(`Checksum mismatch for ${ZIP}: expected ${want}, got ${got}`);
console.log('Checksum OK.');

// Minimal ZIP reader: find the central directory, then return one entry's bytes.
const eocd = zip.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
const count = zip.readUInt16LE(eocd + 10),
  cdStart = zip.readUInt32LE(eocd + 16);
const readEntry = match => {
  let p = cdStart;
  for (let i = 0; i < count; i++) {
    const method = zip.readUInt16LE(p + 10),
      csize = zip.readUInt32LE(p + 20);
    const nlen = zip.readUInt16LE(p + 28),
      xlen = zip.readUInt16LE(p + 30),
      clen = zip.readUInt16LE(p + 32);
    const off = zip.readUInt32LE(p + 42),
      name = zip.toString('utf8', p + 46, p + 46 + nlen);
    if (name.includes(match)) {
      const data = off + 30 + zip.readUInt16LE(off + 26) + zip.readUInt16LE(off + 28);
      const raw = zip.subarray(data, data + csize);
      return { name, file: method === 8 ? inflateRawSync(raw) : raw };
    }
    p += 46 + nlen + xlen + clen;
  }
  throw new Error(`No file matching ${match} in ${ZIP}`);
};
const entry = readEntry(`municities/hires/bgysubmuns-municity-${CODE}.`),
  file = entry.file;

// Sanity checks before writing.
const topo = JSON.parse(file.toString('utf8'));
const geoms = Object.values(topo.objects)[0].geometries;
if (geoms.length !== 47)
  console.warn(
    `Warning: expected 47 barangays, found ${geoms.length}. Check PSA changes before committing.`,
  );
topo.source = {
  repo: 'faeldon/philippines-json-maps',
  release: TAG,
  file: entry.name,
  sha256_bundle: got,
  fetched: new Date().toISOString().slice(0, 10),
  license: 'Boundaries: NAMRIA and PSA via OCHA COD-AB (CC BY-IGO). Conversion: MIT.',
};
// Land around Tabaco, for context: Bicol's provinces (region V), clipped to a box a little larger
// than the city and simplified to map resolution. Drawn as one plain shape under the barangays.
const decode = t => {
  const [sx, sy] = t.transform.scale,
    [tx, ty] = t.transform.translate;
  return t.arcs.map(a => {
    let x = 0,
      y = 0;
    return a.map(([dx, dy]) => {
      x += dx;
      y += dy;
      return [x * sx + tx, y * sy + ty];
    });
  });
};
const ringOf = (arcs, idx) => {
  const pts = [];
  for (const i of idx) {
    const a = i < 0 ? [...arcs[~i]].reverse() : arcs[i];
    pts.push(...(pts.length ? a.slice(1) : a));
  }
  return pts;
};
const tArcs = decode(topo);
let x0 = Infinity,
  x1 = -Infinity,
  y0 = Infinity,
  y1 = -Infinity;
for (const a of tArcs)
  for (const [x, y] of a) {
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
    y0 = Math.min(y0, y);
    y1 = Math.max(y1, y);
  }
// The part of the map that is visible: the city's extent plus src/map.mjs's 18-unit padding (of 1000).
const COS = Math.cos((((y0 + y1) / 2) * Math.PI) / 180),
  K = 964 / ((x1 - x0) * COS);
const FRAME = [x0 - 18 / (K * COS), y0 - 18 / K, x1 + 18 / (K * COS), y1 + 18 / K];
// Wide enough to fill a full-screen map on a portrait phone (about ±39 km north–south, ±22 km east–west).
const BOX = [x0 - 0.2, y0 - 0.35, x1 + 0.2, y1 + 0.35];
const clip = (pts, [bx0, by0, bx1, by1]) => {
  // Sutherland–Hodgman against the box
  const edges = [
    [p => p[0] >= bx0, (a, b) => [bx0, a[1] + ((b[1] - a[1]) * (bx0 - a[0])) / (b[0] - a[0])]],
    [p => p[0] <= bx1, (a, b) => [bx1, a[1] + ((b[1] - a[1]) * (bx1 - a[0])) / (b[0] - a[0])]],
    [p => p[1] >= by0, (a, b) => [a[0] + ((b[0] - a[0]) * (by0 - a[1])) / (b[1] - a[1]), by0]],
    [p => p[1] <= by1, (a, b) => [a[0] + ((b[0] - a[0]) * (by1 - a[1])) / (b[1] - a[1]), by1]],
  ];
  let out = pts;
  for (const [inside, cut] of edges) {
    const src = out;
    out = [];
    for (let i = 0; i < src.length; i++) {
      const a = src[(i + src.length - 1) % src.length],
        b = src[i];
      if (inside(b)) {
        if (!inside(a)) out.push(cut(a, b));
        out.push(b);
      } else if (inside(a)) out.push(cut(a, b));
    }
    if (!out.length) break;
  }
  return out;
};
const dp = (pts, eps) => {
  // Douglas–Peucker
  if (pts.length < 4) return pts;
  const [fx, fy] = pts[0],
    [lx, ly] = pts[pts.length - 1];
  if (fx === lx && fy === ly) {
    // closed ring: split at the point farthest from the start, simplify each half
    let m = 1,
      md = -1;
    for (let k = 1; k < pts.length - 1; k++) {
      const d = Math.hypot(pts[k][0] - fx, pts[k][1] - fy);
      if (d > md) {
        md = d;
        m = k;
      }
    }
    return [...dp(pts.slice(0, m + 1), eps).slice(0, -1), ...dp(pts.slice(m), eps)];
  }
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const st = [[0, pts.length - 1]];
  while (st.length) {
    const [i, j] = st.pop();
    let md = 0,
      mi = -1;
    const [ax, ay] = pts[i],
      [bx, by] = pts[j],
      dx = bx - ax,
      dy = by - ay,
      L = Math.hypot(dx, dy) || 1e-12;
    for (let k = i + 1; k < j; k++) {
      const d = Math.abs(dy * pts[k][0] - dx * pts[k][1] + bx * ay - by * ax) / L;
      if (d > md) {
        md = d;
        mi = k;
      }
    }
    if (md > eps) {
      keep[mi] = 1;
      st.push([i, mi], [mi, j]);
    }
  }
  return pts.filter((_, k) => keep[k]);
};
const region = JSON.parse(
  readEntry('regions/hires/provdists-region-500000000.').file.toString('utf8'),
);
const rArcs = decode(region),
  land = [];
// Two copies: a coarse one over the whole box (seen only in full-screen view) and a detailed one near
// the city, drawn on top. Islets under 0.2 km² are left out.
const NEAR = [x0 - 0.04, y0 - 0.04, x1 + 0.04, y1 + 0.04];
const ringArea = r => {
  let a = 0;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++)
    a += (r[j][0] - r[i][0]) * (r[j][1] + r[i][1]);
  return Math.abs(a / 2) * COS * 111.32 ** 2;
};
for (const [box, eps] of [
  [BOX, 0.001],
  [NEAR, 0.00025],
])
  for (const g of Object.values(region.objects)[0].geometries)
    for (const poly of g.type === 'Polygon' ? [g.arcs] : g.arcs) {
      const r = clip(ringOf(rArcs, poly[0]), box);
      if (r.length < 3 || ringArea(r) < 0.2) continue;
      const s2 = dp(r, eps);
      if (s2.length >= 3) land.push(s2.map(([x, y]) => [+x.toFixed(5), +y.toFixed(5)]));
    }
topo.land = land;

const area = r => {
  let a = 0;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++)
    a += (r[j][0] - r[i][0]) * (r[j][1] + r[i][1]);
  return a / 2;
};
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
const segDist = ([px, py], [ax, ay], [bx, by]) => {
  const dx = bx - ax,
    dy = by - ay,
    t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1e-12)));
  return Math.hypot((px - ax - t * dx) * COS, py - ay - t * dy);
};

// Neighbouring towns: one label each, at the point of its visible area farthest from its edges.
const towns = [];
for (const prov of ['500500000', '501700000']) {
  // Albay, Camarines Sur
  const t = JSON.parse(
      readEntry(`provdists/hires/municities-provdist-${prov}.`).file.toString('utf8'),
    ),
    ta = decode(t);
  for (const g of Object.values(t.objects)[0].geometries) {
    if (String(g.properties.adm3_psgc) === CODE) continue;
    const rings = (g.type === 'Polygon' ? [g.arcs] : g.arcs)
      .map(p => clip(ringOf(ta, p[0]), FRAME))
      .filter(r => r.length > 2);
    const big = rings.sort((a, b) => Math.abs(area(b)) - Math.abs(area(a)))[0];
    if (!big || Math.abs(area(big)) * COS * 111.32 ** 2 < 4) continue; // under 4 km² visible: no room for a label
    let best = null,
      bd = -1;
    const bx = big.map(p => p[0]),
      by = big.map(p => p[1]);
    const [ax0, ax1, ay0, ay1] = [
      Math.min(...bx),
      Math.max(...bx),
      Math.min(...by),
      Math.max(...by),
    ];
    for (let i = 1; i < 60; i++)
      for (let j = 1; j < 60; j++) {
        const q = [ax0 + ((ax1 - ax0) * i) / 60, ay0 + ((ay1 - ay0) * j) / 60];
        if (!inRing(q, big)) continue;
        let d = Infinity;
        for (let k = 0, m = big.length - 1; k < big.length; m = k++)
          d = Math.min(d, segDist(q, big[m], big[k]));
        if (d > bd) {
          bd = d;
          best = q;
        }
      }
    const name = g.properties.adm3_en.replace(/^City of (.+)$/, '$1 City');
    towns.push({
      name,
      psgc: g.properties.adm3_psgc,
      at: best.map(v => +v.toFixed(5)),
      room_km: +(bd * 111.32).toFixed(2),
    });
  }
}
topo.towns = towns;
console.log(`Neighbouring towns: ${towns.map(t => t.name).join(', ')}.`);

// National roads from OpenStreetMap (© OpenStreetMap contributors, ODbL): highway=primary ways,
// which in Tabaco are N630 (Legazpi–Tabaco–Tiwi) and N636 (Ligao–Tabaco). Simplified to map resolution.
const OVERPASS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];
const q = `[out:json][timeout:90];way["highway"~"^(trunk|primary)$"](${BOX[1]},${BOX[0]},${BOX[3]},${BOX[2]});out tags geom;`;
let osm = null;
for (let attempt = 0; attempt < 6 && !osm; attempt++) {
  const url = OVERPASS[attempt % OVERPASS.length];
  try {
    const r = await fetch(url, {
      method: 'POST',
      body: new URLSearchParams({ data: q }),
      headers: { 'User-Agent': 'BetterTabaco-build/1.0' },
    });
    const j = r.ok && (await r.json().catch(() => null));
    if (j?.elements) osm = j;
  } catch {}
  if (!osm) {
    console.log(`Overpass busy (${url}); retrying in 20 s…`);
    await new Promise(r => setTimeout(r, 20000));
  }
}
if (!osm) throw new Error('Could not reach Overpass for the roads; try again later.');
const inF = ([x, y]) => x >= BOX[0] && x <= BOX[2] && y >= BOX[1] && y <= BOX[3];
topo.roads = osm.elements
  .map(w => {
    const pts = w.geometry
      .map(p => [p.lon, p.lat])
      .filter((p, i, a) => inF(p) || (a[i - 1] && inF(a[i - 1])) || (a[i + 1] && inF(a[i + 1])));
    const near = pts.some(
      ([x, y]) => x >= FRAME[0] && x <= FRAME[2] && y >= FRAME[1] && y <= FRAME[3],
    );
    return {
      ref: w.tags.ref ? `N${w.tags.ref}` : '',
      pts: dp(pts, near ? 0.00008 : 0.0009).map(([x, y]) => [+x.toFixed(5), +y.toFixed(5)]),
    };
  })
  .filter(r => r.pts.length > 1);
topo.roadsSource = {
  from: 'OpenStreetMap (© OpenStreetMap contributors, ODbL)',
  query: q,
  fetched: new Date().toISOString().slice(0, 10),
};
console.log(
  `Roads: ${topo.roads.length} pieces, ${topo.roads.reduce((a, r) => a + r.pts.length, 0)} points.`,
);
console.log(
  `Land around Tabaco: ${land.length} shapes, ${land.reduce((a, r) => a + r.length, 0)} points.`,
);

await mkdir(new URL('.', OUT), { recursive: true });
await writeFile(OUT, JSON.stringify(topo));
console.log(
  `Wrote src/map/tabaco.topo.json: ${geoms.length} barangays, ${topo.arcs.reduce((a, b) => a + b.length, 0)} points.`,
);
