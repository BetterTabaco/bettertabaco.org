// Fetch Bids & Awards Committee posts from tabacocity.com.ph (WordPress REST API, category "bac")
// and write src/bac.json. Run by hand: `node scripts/fetch-bac.mjs`. The build never fetches.
// Award amounts are not included: the city's NOA PDFs are scanned images without a text layer.
import { writeFile } from 'node:fs/promises';

const API = 'https://tabacocity.com.ph/wp-json/wp/v2/posts';
const CAT = 6; // "bac" category id on tabacocity.com.ph
const UA = {
  'User-Agent': 'BetterTabaco data refresh (+https://github.com/BetterTabaco/bettertabaco.org)',
};
const sleep = ms => new Promise(r => setTimeout(r, ms));
const text = h =>
  h
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#8211;|&ndash;/g, '–')
    .replace(/&#8217;|&rsquo;/g, '’')
    .replace(/&#038;|&amp;/g, '&')
    .replace(/&#8220;|&#8221;|&quot;/g, '"')
    .replace(/&nbsp;|&#160;/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
    .replace(/\s+/g, ' ')
    .trim();

const TYPES = [
  [/^NOTICE OF AWARD/i, 'Notice of award'],
  [/^NOTICE TO PROCEED/i, 'Notice to proceed'],
  [/^(REQUEST FOR QUOTATION|RFQ)/i, 'Request for quotation'],
  [/^INVITATION TO BID/i, 'Invitation to bid'],
];

// Supplier: the leading ALL-CAPS name after "NOTICE OF AWARD/TO PROCEED ... to". Titles are free text,
// so this is best effort; the page labels it "as written in the post title".
const supplierOf = rest => {
  const caps = rest.match(
    /^([A-Z0-9][A-Z0-9 .,&'’()\-\/]*?[A-Z0-9.)])(?=\s+(?:[A-Z][a-z]|for\b|FOR\b|–)|\s*,|\s*$)/,
  );
  let s = caps ? caps[1] : rest.split(/,|\s+for\s+(?:the\s+)?/i)[0] || '';
  s = s
    .replace(/[\s,.–-]+$/, '')
    .replace(/\s+(FOR THE|FOR)$/i, '')
    .trim();
  return s.length >= 3 && s.length <= 90 ? s : null;
};
const parse = p => {
  const title = text(p.title.rendered);
  const type = (TYPES.find(([re]) => re.test(title)) || [
    ,
    /notice of award/i.test(title) ? 'Notice of award' : 'Other',
  ])[1];
  const pr = (title.match(/\bPR\s*(?:No\.?)?\s*([\d-]{3,12})/i) || [])[1] || null;
  const philgeps = (title.match(/PhilGEPS\s*Ref\.?,?\s*No\.?\s*(\d{5,9})/i) || [])[1] || null;
  const abcM = title.match(/\(\s*(?:Php|PHP|₱)\s*([\d,]+(?:\.\d{1,2})?)\s*\)/);
  const abc = abcM ? +abcM[1].replace(/,/g, '') : null;
  let supplier = null,
    item;
  const pre = title.match(
    /^NOTICE (?:OF AWARD(?: OF CONTRACT)?|TO PROCEED)\s*(?:\((?:NOA|NTP)\))?\s*[-–:]?\s*(?:to\s+)?/i,
  );
  if (
    pre &&
    /^NOTICE (OF AWARD \(NOA\)|OF AWARD OF CONTRACT|TO PROCEED)/i.test(title) &&
    !/^NOTICE OF AWARD\s*:/i.test(title)
  )
    supplier = supplierOf(title.slice(pre[0].length));
  const q = title.match(/[“"]([^”"]{8,})[”"]/);
  if (q) item = q[1];
  else {
    item = title.replace(/^[^:]*:\s*/, m =>
      /^(NOTICE|INVITATION|REQUEST|RFQ|BID)/i.test(m) ? '' : m,
    );
    if (pre && supplier)
      item = title.slice(
        pre[0].length + title.slice(pre[0].length).indexOf(supplier) + supplier.length,
      );
    item = item
      .replace(/^[\s,.–-]*(for the|for)?\s*/i, '')
      .replace(
        /^[A-Z][A-Za-z ,&]{3,45}?,\s*(?=(Supply|JO|Job|Rental|Meals|Repair|Construction|Rehab|Procurement|Publication|Catering|Purchase|Hiring))/,
        '',
      );
  }
  item = item
    .replace(/\s*\((?:PR|PhilGEPS)[^)]*\)\s*\.?$/i, '')
    .replace(/,?\s*PR No\.?\s*[\d-]+\s*$/i, '')
    .replace(/,\s*Contract ID[^,]*/i, '')
    .replace(/,\s*\d+,\s*(Lot|Unit|Cartridge|Set)s?\s*$/i, '')
    .replace(/\s+with an Approved Budget[\s\S]*$/i, '')
    .replace(/[\s.,]+$/, '')
    .trim();
  const pdf = (p.content.rendered.match(/href="([^"]+\.pdf)"/i) || [])[1] || null;
  return { d: p.date.slice(0, 10), type, supplier, item, abc, pr, philgeps, url: p.link, pdf };
};

const out = [];
for (let page = 1; ; page++) {
  const res = await fetch(
    `${API}?categories=${CAT}&per_page=100&page=${page}&_fields=date,link,title,content`,
    { headers: UA },
  );
  if (res.status === 400) break; // past the last page
  if (!res.ok) throw new Error(`HTTP ${res.status} on page ${page}`);
  const rows = await res.json();
  out.push(...rows.map(parse));
  const pages = +res.headers.get('x-wp-totalpages');
  console.log(`page ${page}/${pages}: ${rows.length}`);
  if (page >= pages) break;
  await sleep(1500); // be gentle with the city's server
}
await writeFile(
  'src/bac.json',
  JSON.stringify(
    {
      fetched: new Date().toISOString().slice(0, 10),
      source: `${API}?categories=${CAT}`,
      posts: out,
    },
    null,
    0,
  ) + '\n',
);
console.log(`Wrote ${out.length} posts to src/bac.json`);
