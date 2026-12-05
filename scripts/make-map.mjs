// Refresh the barangay map data: `node scripts/make-map.mjs` (Node 18+, no packages).
//
// Downloads the TopoJSON "hires" bundle of faeldon/philippines-json-maps (MIT; boundaries by NAMRIA
// and PSA via OCHA COD-AB, CC BY-IGO), checks it against the release's SHA256SUMS, and keeps only
// Tabaco City's file (PSGC 0500517000) plus the surrounding land from Bicol's province file, clipped
// and simplified: src/map/tabaco.topo.json, about 45 KB. build.mjs draws the
// map from that file, so this only needs running when PSA changes barangay boundaries.
//
// The bundle is ~23 MB and is not saved; pass a release tag to pin one: node scripts/make-map.mjs v1.1.1
import { createHash } from 'node:crypto';
import { inflateRawSync } from 'node:zlib';
import { writeFile, mkdir } from 'node:fs/promises';

const TAG = process.argv[2] || 'latest';
const BASE = TAG === 'latest'
  ? 'https://github.com/faeldon/philippines-json-maps/releases/latest/download'
  : `https://github.com/faeldon/philippines-json-maps/releases/download/${TAG}`;
const ZIP = 'topojson-hires.zip', CODE = '500517000';
const OUT = new URL('../src/map/tabaco.topo.json', import.meta.url);

const get = async url => { const r = await fetch(url); if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`); return Buffer.from(await r.arrayBuffer()); };

console.log(`Downloading ${ZIP} (${TAG})…`);
const [zip, sums] = await Promise.all([get(`${BASE}/${ZIP}`), get(`${BASE}/SHA256SUMS`)]);
const want = sums.toString().split('\n').find(l => l.includes(ZIP))?.split(/\s+/)[0];
const got = createHash('sha256').update(zip).digest('hex');
if (!want || want !== got) throw new Error(`Checksum mismatch for ${ZIP}: expected ${want}, got ${got}`);
console.log('Checksum OK.');

// Minimal ZIP reader: find the central directory, then return one entry's bytes.
const eocd = zip.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
const count = zip.readUInt16LE(eocd + 10), cdStart = zip.readUInt32LE(eocd + 16);
const readEntry = match => {
  let p = cdStart;
  for (let i = 0; i < count; i++) {
    const method = zip.readUInt16LE(p + 10), csize = zip.readUInt32LE(p + 20);
    const nlen = zip.readUInt16LE(p + 28), xlen = zip.readUInt16LE(p + 30), clen = zip.readUInt16LE(p + 32);
    const off = zip.readUInt32LE(p + 42), name = zip.toString('utf8', p + 46, p + 46 + nlen);
    if (name.includes(match)) {
      const data = off + 30 + zip.readUInt16LE(off + 26) + zip.readUInt16LE(off + 28);
      const raw = zip.subarray(data, data + csize);
      return { name, file: method === 8 ? inflateRawSync(raw) : raw };
    }
    p += 46 + nlen + xlen + clen;
  }
  throw new Error(`No file matching ${match} in ${ZIP}`);
};
const entry = readEntry(`municities/hires/bgysubmuns-municity-${CODE}.`), file = entry.file;

// Sanity checks before writing.
const topo = JSON.parse(file.toString('utf8'));
const geoms = Object.values(topo.objects)[0].geometries;
if (geoms.length !== 47) console.warn(`Warning: expected 47 barangays, found ${geoms.length}. Check PSA changes before committing.`);
topo.source = { repo: 'faeldon/philippines-json-maps', release: TAG, file: entry.name, sha256_bundle: got, fetched: new Date().toISOString().slice(0, 10), license: 'Boundaries: NAMRIA and PSA via OCHA COD-AB (CC BY-IGO). Conversion: MIT.' };
// Land around Tabaco, for context: Bicol's provinces (region V), clipped to a box a little larger
// than the city and simplified to map resolution. Drawn as one plain shape under the barangays.
const decode = t => { const [sx, sy] = t.transform.scale, [tx, ty] = t.transform.translate; return t.arcs.map(a => { let x = 0, y = 0; return a.map(([dx, dy]) => { x += dx; y += dy; return [x * sx + tx, y * sy + ty]; }); }); };
const ringOf = (arcs, idx) => { const pts = []; for (const i of idx) { const a = i < 0 ? [...arcs[~i]].reverse() : arcs[i]; pts.push(...(pts.length ? a.slice(1) : a)); } return pts; };
const tArcs = decode(topo); let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
for (const a of tArcs) for (const [x, y] of a) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
const M = 0.04, BOX = [x0 - M, y0 - M, x1 + M, y1 + M];
const clip = (pts, [bx0, by0, bx1, by1]) => { // Sutherland–Hodgman against the box
  const edges = [[p => p[0] >= bx0, (a, b) => [bx0, a[1] + (b[1] - a[1]) * (bx0 - a[0]) / (b[0] - a[0])]], [p => p[0] <= bx1, (a, b) => [bx1, a[1] + (b[1] - a[1]) * (bx1 - a[0]) / (b[0] - a[0])]],
    [p => p[1] >= by0, (a, b) => [a[0] + (b[0] - a[0]) * (by0 - a[1]) / (b[1] - a[1]), by0]], [p => p[1] <= by1, (a, b) => [a[0] + (b[0] - a[0]) * (by1 - a[1]) / (b[1] - a[1]), by1]]];
  let out = pts;
  for (const [inside, cut] of edges) { const src = out; out = []; for (let i = 0; i < src.length; i++) { const a = src[(i + src.length - 1) % src.length], b = src[i]; if (inside(b)) { if (!inside(a)) out.push(cut(a, b)); out.push(b); } else if (inside(a)) out.push(cut(a, b)); } if (!out.length) break; }
  return out;
};
const dp = (pts, eps) => { // Douglas–Peucker
  if (pts.length < 4) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const st = [[0, pts.length - 1]];
  while (st.length) { const [i, j] = st.pop(); let md = 0, mi = -1; const [ax, ay] = pts[i], [bx, by] = pts[j], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1e-12;
    for (let k = i + 1; k < j; k++) { const d = Math.abs(dy * pts[k][0] - dx * pts[k][1] + bx * ay - by * ax) / L; if (d > md) { md = d; mi = k; } }
    if (md > eps) { keep[mi] = 1; st.push([i, mi], [mi, j]); } }
  return pts.filter((_, k) => keep[k]);
};
const region = JSON.parse(readEntry('regions/hires/provdists-region-500000000.').file.toString('utf8'));
const rArcs = decode(region), land = [];
for (const g of Object.values(region.objects)[0].geometries) for (const poly of (g.type === 'Polygon' ? [g.arcs] : g.arcs)) {
  const r = clip(ringOf(rArcs, poly[0]), BOX); if (r.length < 3) continue;
  const s2 = dp(r, 0.00025); if (s2.length >= 3) land.push(s2.map(([x, y]) => [+x.toFixed(5), +y.toFixed(5)]));
}
topo.land = land;
console.log(`Land around Tabaco: ${land.length} shapes, ${land.reduce((a, r) => a + r.length, 0)} points.`);

await mkdir(new URL('.', OUT), { recursive: true });
await writeFile(OUT, JSON.stringify(topo));
console.log(`Wrote src/map/tabaco.topo.json: ${geoms.length} barangays, ${topo.arcs.reduce((a, b) => a + b.length, 0)} points.`);
