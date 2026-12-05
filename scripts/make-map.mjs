// Refresh the barangay map data: `node scripts/make-map.mjs` (Node 18+, no packages).
//
// Downloads the TopoJSON "hires" bundle of faeldon/philippines-json-maps (MIT; boundaries by NAMRIA
// and PSA via OCHA COD-AB, CC BY-IGO), checks it against the release's SHA256SUMS, and keeps only
// Tabaco City's file (PSGC 0500517000): src/map/tabaco.topo.json, about 30 KB. build.mjs draws the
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

// Minimal ZIP reader: find the central directory, then the one entry we need.
const eocd = zip.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
const count = zip.readUInt16LE(eocd + 10);
let p = zip.readUInt32LE(eocd + 16), entry = null;
for (let i = 0; i < count; i++) {
  const method = zip.readUInt16LE(p + 10), csize = zip.readUInt32LE(p + 20);
  const nlen = zip.readUInt16LE(p + 28), xlen = zip.readUInt16LE(p + 30), clen = zip.readUInt16LE(p + 32);
  const off = zip.readUInt32LE(p + 42), name = zip.toString('utf8', p + 46, p + 46 + nlen);
  if (name.includes(`municities/hires/bgysubmuns-municity-${CODE}.`)) { entry = { name, method, csize, off }; break; }
  p += 46 + nlen + xlen + clen;
}
if (!entry) throw new Error(`No file for PSGC ${CODE} in ${ZIP}`);
const lh = entry.off, data = lh + 30 + zip.readUInt16LE(lh + 26) + zip.readUInt16LE(lh + 28);
const raw = zip.subarray(data, data + entry.csize);
const file = entry.method === 8 ? inflateRawSync(raw) : raw;

// Sanity checks before writing.
const topo = JSON.parse(file.toString('utf8'));
const geoms = Object.values(topo.objects)[0].geometries;
if (geoms.length !== 47) console.warn(`Warning: expected 47 barangays, found ${geoms.length}. Check PSA changes before committing.`);
topo.source = { repo: 'faeldon/philippines-json-maps', release: TAG, file: entry.name, sha256_bundle: got, fetched: new Date().toISOString().slice(0, 10), license: 'Boundaries: NAMRIA and PSA via OCHA COD-AB (CC BY-IGO). Conversion: MIT.' };
await mkdir(new URL('.', OUT), { recursive: true });
await writeFile(OUT, JSON.stringify(topo));
console.log(`Wrote src/map/tabaco.topo.json: ${geoms.length} barangays, ${topo.arcs.reduce((a, b) => a + b.length, 0)} points.`);
