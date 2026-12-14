// Emergency page: one self-contained page that works offline once saved.
// Own minimal layout (system fonts, inline CSS, one small script) so the service worker
// only needs to cache a handful of small files. Every number comes from src/data.mjs.
import { esc, tel, dateLong } from './ui.mjs';

export const EMG_PATH = '/emergency/';

// Everyday words (English, Filipino, Tabaco Bikol) people may type when searching.
// Bikol words were checked against Wiktionary's Central Bikol entries (the language Tabaco Bikol belongs to), keeping only general or
// Tabaco–Legazpi forms (wara, not Naga "mayo"; lunod/butod for drowned; hilang, sick). Words used
// only in Sorsogon or Naga are left out.
// Not added: kawat (in Bikol it means a play or game), lunop and nalumos (no source found). Matched against
// office names; used by the emergency page's own search and by the site search index.
export const EMG_KW = {
  911: 'emergency saklolo tulong tabang tabangi help police fire medical ambulance ambulansya ambulansiya disgrasya',
  CDRRMO:
    'rescue sagip saklolo tabang disaster kalamidad calamidad flood baha bagyo typhoon earthquake lindol linog landslide guho pagguho evacuation lumikas likas bakwit ambulance ambulansya nalunod lunod butod',
  PNP: 'police pulis polis crime krimen holdap holdup hold-up snatcher snatch nakaw nakawan magnanakaw kidnap away riot gulo patay pinatay',
  BFP: 'fire sunog nasusunog bumbero bombero kalayo sulo nasulo',
  'Coast Guard': 'sea dagat boat bangka barko drowning nalunod lunod butod ferry port pantalan',
  'Public Safety': 'traffic trapiko safety accident aksidente disgrasya bangga nabangga banggaan',
  'Red Cross': 'blood dugo first aid ambulance ambulansya ambulansiya',
  Ziga: 'hospital ospital doctor doktor sick sakit maysakit hilang may hilang faint fainted unconscious himatay nahimatay dismayo nadismayo emergency room ambulance ambulansya nanganganak manganak buntis injured nasugatan sugat',
  'City Health': 'health kalusugan clinic sanitation bakuna vaccine kagat bite',
  Water: 'water tubig leak wara tubig walang tubig',
  ALECO: 'power electricity kuryente koryente brownout blackout wara kuryente walang kuryente',
  'City Hall': 'city hall munisipyo munisipyo mayor office',
};
export const EMG_SECTIONS = {
  calls: 'call help emergency hotline tawag saklolo tulong tabang',
  health: 'hospital health ospital kalusugan doctor doktor sakit hilang',
  mayon:
    'mayon volcano bulkan lava ash abo ashfall phivolcs alert level eruption pagputok bulkan danger zone lahar',
  typhoon: 'typhoon bagyo signal wind hangin pagasa storm unos',
  evac: 'evacuation center evacuate lumikas likas paglikas bakwit shelter',
  utilities: 'power water city hall kuryente tubig brownout',
};

// Loose spelling for search: Bikol and Filipino spellings vary (polis/pulis, linog/lenog,
// calamidad/kalamidad, ambulansiya/ambulansya). Apply to both the query and the text.
export const loose = t =>
  t
    .replace(/iy/g, 'y')
    .replace(/c([aou])/g, 'k$1')
    .replace(/u/g, 'o')
    .replace(/i/g, 'e');
const kw = name =>
  Object.entries(EMG_KW)
    .filter(([k]) => name.includes(k))
    .map(([, v]) => v)
    .join(' ');

const css = `
:root{color-scheme:light dark;--bg:#fff;--fg:#0c1b33;--mut:#3d4b63;--line:#c4cfdf;--card:#f4f7fc;--red:#b00020;--red-ink:#fff;--blue:#0032a0;--ok:#00703c;--warn-bg:#fff6df;--warn:#5c4100}
@media(prefers-color-scheme:dark){:root{--bg:#0e131a;--fg:#f2f5f9;--mut:#c3ccd8;--line:#3a475a;--card:#161e29;--red:#ff5c6c;--red-ink:#1a0005;--blue:#8fb8ff;--ok:#5fe0a0;--warn-bg:#2a2108;--warn:#ffd98a}}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--fg);font:18px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans",sans-serif}
a{color:var(--blue)}
:focus-visible{outline:4px solid #f77f00;outline-offset:2px}
.skip{position:absolute;left:8px;top:-80px;background:var(--bg);color:var(--fg);padding:10px 14px;font-weight:700;z-index:9}
.skip:focus{top:8px}
.wrap{max-width:720px;margin:0 auto;padding:0 16px}
header{background:var(--red);color:var(--red-ink)}
header .wrap{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:60px}
header b{font-size:20px;letter-spacing:.02em;white-space:nowrap}
@media(max-width:360px){header b{font-size:17px}}
header a{color:var(--red-ink);font-weight:700;font-size:16px;min-height:44px;display:inline-flex;align-items:center}
.status{font-size:16px;padding:10px 0;border-bottom:1px solid var(--line);display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px}
.status p{margin:0}
.status .on::before{content:'';display:inline-block;width:10px;height:10px;margin-right:6px;border-radius:50%;background:currentColor;vertical-align:1px}
.update{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px}
.update button{min-height:44px;font-size:16px;padding:0 14px}
.status [data-net]{font-weight:700}
.status .off{color:var(--red)}
.status .on{color:var(--ok)}
h1{font-size:28px;line-height:1.2;margin:20px 0 4px}
h2{font-size:22px;margin:32px 0 12px;padding-top:4px;border-top:3px solid var(--fg)}
p{margin:0 0 12px}
.save{margin:16px 0;padding:16px;border:2px solid var(--blue);border-radius:12px;background:var(--card)}
.save h2{border:0;margin:0 0 6px;font-size:20px}
.save .saved{color:var(--ok);font-weight:700}
.save h3{font-size:18px;margin:16px 0 4px}
.save .note{margin-top:12px}
.tip{display:grid;grid-template-columns:1fr auto;align-items:center;gap:4px 8px;margin:12px 0;padding:6px 4px 6px 14px;border-left:4px solid var(--blue);border-radius:8px;background:var(--card);font-size:16px;line-height:1.4}
.tip p{margin:0}
.tip [data-install]{grid-column:1/-1;grid-row:2;justify-self:start;min-height:44px;font-size:16px;padding:0 14px;margin-bottom:6px}
.tip .x{grid-column:2;grid-row:1;width:44px;min-height:44px;padding:0;justify-content:center;border-color:transparent;background:transparent;color:var(--fg);font-size:26px;line-height:1}
@media(min-width:560px){.tip{grid-template-columns:1fr auto auto}.tip [data-install]{grid-column:2;grid-row:1;margin:0}.tip .x{grid-column:3}}
.btns{display:flex;flex-wrap:wrap;gap:10px;margin:12px 0 4px}
button,.btn{font:inherit;font-weight:700;min-height:52px;padding:0 18px;border-radius:10px;border:2px solid var(--blue);background:var(--blue);color:var(--bg);cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}
button.alt{background:transparent;color:var(--blue)}
details{margin-top:8px}
summary{cursor:pointer;font-weight:700;min-height:44px;display:flex;align-items:center}
.calls{list-style:none;margin:0;padding:0;display:grid;gap:10px}
.call{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 12px;min-height:64px;padding:10px 16px;border:2px solid var(--line);border-radius:12px;background:var(--card);color:var(--fg);text-decoration:none}
.call:hover{border-color:var(--fg)}
.call span{display:block}
.call .who{font-weight:700;line-height:1.25}
.call .sub{font-size:15px;color:var(--mut)}
.call>span:first-child{flex:1 1 150px;min-width:0}
.call .num{margin-left:auto;font-size:22px;font-weight:800;font-variant-numeric:tabular-nums;white-space:nowrap}
.call.big{background:var(--red);border-color:var(--red);color:var(--red-ink);min-height:84px}
.call.big .num{font-size:40px}
.call.big .sub{color:var(--red-ink)}
.multi{padding:12px 16px;border:2px solid var(--line);border-radius:12px;background:var(--card)}
.multi>.who{display:block;font-weight:700;line-height:1.25}
.multi>.sub{display:block;font-size:15px;color:var(--mut)}
.nums{display:grid;gap:8px;margin-top:10px;grid-template-columns:repeat(auto-fill,minmax(190px,1fr))}
.nums a{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:56px;padding:0 14px;border-radius:10px;background:var(--bg);border:2px solid var(--line);color:var(--fg);font-size:22px;font-weight:800;font-variant-numeric:tabular-nums;text-decoration:none;white-space:nowrap}
.nums a:hover{border-color:var(--fg)}
.nums small{font-size:13px;font-weight:700;color:var(--mut)}
.find{position:sticky;top:0;z-index:5;background:var(--bg);padding:12px 0 8px;margin:8px 0 0;border-bottom:1px solid var(--line)}
.find label{display:block;font-weight:700;margin-bottom:6px}
.find input{width:100%;font:inherit;font-size:19px;min-height:56px;padding:0 14px;border:2px solid var(--fg);border-radius:10px;background:var(--bg);color:var(--fg)}
.find-out{margin:6px 0 0;font-size:16px;min-height:1.2em}
.find-out a{font-weight:800}
.tag{display:inline-block;font-size:13px;font-weight:700;padding:1px 8px;border-radius:99px;background:var(--warn-bg);color:var(--warn);margin-left:6px}
.note{padding:12px 14px;border-radius:10px;background:var(--warn-bg);color:var(--warn);font-size:16px}
ol.levels{list-style:none;margin:0;padding:0;display:grid;gap:8px}
ol.levels li{padding:10px 14px;border:2px solid var(--line);border-radius:10px}
ol.levels li.now{border-color:var(--red);background:var(--warn-bg);color:var(--warn)}
ol.levels b{display:block}
ul.plain{margin:0;padding-left:22px}
ul.plain li{margin-bottom:4px}
footer{margin:40px 0 0;padding:20px 0 32px;border-top:1px solid var(--line);font-size:15px;color:var(--mut)}
footer .src a{word-break:break-word}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
[hidden]{display:none!important}
.pc{display:none}
@media print{
@page{size:auto;margin:12mm}
body>*:not(.pc){display:none!important}
body{background:#fff;color:#000;font:9pt/1.3 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}
.pc{display:block}
.pc-card{position:relative;width:128mm;padding:4mm 5mm 3mm;border:1.2pt dashed #555;border-radius:3mm;break-inside:avoid}
.pc-card::before{content:"✂";position:absolute;top:-3.2mm;left:6mm;background:#fff;padding:0 1mm;font-size:10pt;color:#555}
.pc-h{display:flex;justify-content:space-between;align-items:baseline;gap:3mm;border-bottom:2pt solid #b00020;padding-bottom:1.5mm;margin-bottom:2mm}
.pc-h b{font-size:12pt;letter-spacing:.06em;color:#b00020}
.pc-h span{font-size:8pt;color:#333}
.pc-911{display:flex;justify-content:space-between;align-items:center;border:1.5pt solid #b00020;border-radius:2mm;padding:1mm 3mm;margin-bottom:2mm}
.pc-911 span{font-weight:700;font-size:9.5pt}
.pc-911 b{font-size:20pt;line-height:1;color:#b00020}
.pc-rescue{margin-bottom:2mm}
.pc-rescue>span{display:block;font-weight:700;font-size:8.5pt;text-transform:uppercase;letter-spacing:.03em}
.pc-rescue b{font-size:11pt}
.pc-grid{display:grid;grid-template-columns:1fr 1fr;gap:0 5mm;border-top:.6pt solid #999;padding-top:1mm}
.pc-r{display:flex;justify-content:space-between;align-items:baseline;gap:2mm;padding:.8mm 0;border-bottom:.4pt dotted #aaa}
.pc-r span:first-child{font-size:8.5pt;white-space:nowrap}
.pc-r span:last-child{text-align:right}
.pc-r span:last-child b{display:block}
.pc b{font-variant-numeric:tabular-nums;white-space:nowrap}
.pc i{font-style:normal;color:#777}
.pc-r b{font-size:9.5pt}
.pc-tip{margin:2mm 0 1.5mm;font-size:8pt}
.pc-f{display:flex;justify-content:space-between;margin:0;font-size:7pt;color:#555;border-top:.6pt solid #999;padding-top:1mm}
}
`;

export const emergencyPage = ({ D, SRC_LIST, BUILT, JS_URL, META = () => '' }) => {
  const H = D.HOTLINES,
    A = D.ADVISORY;
  const call = (who, p, sub = '', cls = '', tag = '') =>
    `<li data-item${cls.includes('big') ? ' data-always' : ''} data-k="${esc(kw(who))}"><a class="call${cls}" href="tel:${tel(p)}" aria-label="Call ${esc(who)}: ${esc(p)}"><span><span class="who">${esc(who)}${tag}</span>${sub ? `<span class="sub">${esc(sub)}</span>` : ''}</span><span class="num" aria-hidden="true">${esc(p)}</span></a></li>`;
  // One card per office; several numbers become stacked number buttons inside it.
  const multi = (who, phones, sub = '', tag = '') =>
    phones.length === 1
      ? call(who, phones[0], sub, '', tag)
      : `<li class="multi" data-item data-k="${esc(kw(who))}"><span class="who">${esc(who)}${tag}</span>${sub ? `<span class="sub">${esc(sub)}</span>` : ''}<span class="nums">${phones.map((p, i) => `<a href="tel:${tel(p)}" aria-label="Call ${esc(who)}, ${i ? 'alternate number' : 'main number'}: ${esc(p)}">${esc(p)}${i ? '' : '<small>main</small>'}</a>`).join('')}</span></li>`;
  const group = list =>
    list
      .map(h =>
        multi(
          h.name,
          h.phones,
          h.note || h.where || '',
          h.check ? `<span class="tag">Unconfirmed</span>` : '',
        ),
      )
      .join('');
  const em = H.emergency,
    cdrrmo = em.find(h => h.name.startsWith('CDRRMO'));
  const trunk = D.OFFICES.find(o => o.name === 'City Hall trunk line');
  // Print-only wallet card: every number, short labels, no sources or disclaimers.
  const find = (list, key) => list.find(h => h.name.includes(key));
  const nums = h => (h ? h.phones.map(p => `<b>${esc(p)}</b>`).join('<i> · </i>') : '');
  const row = (label, h) =>
    h
      ? `<div class="pc-r"><span>${label}</span><span>${h.phones.map(p => `<b>${esc(p)}</b>`).join('')}</span></div>`
      : '';
  // The same card as an SVG drawing, for "Save as image" (turned into a PNG on the device).
  // Units are tenths of a millimetre-ish: 1280 wide, like the 128 mm printed card.
  const cardSvg = (() => {
    const W = 1280,
      X0 = 50,
      X1 = 1230,
      RED = '#b00020';
    const FONT = `system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif`;
    const t = (x, y, txt, a = '') => `<text x="${x}" y="${y}" ${a}>${esc(txt)}</text>`;
    const out = [];
    out.push(
      t(X0, 95, 'TABACO CITY', `font-size="44" font-weight="800" fill="${RED}" letter-spacing="3"`),
    );
    out.push(
      t(
        X1,
        93,
        'Emergency numbers · keep this by the phone',
        'font-size="25" fill="#333" text-anchor="end"',
      ),
    );
    out.push(`<rect x="${X0}" y="112" width="${X1 - X0}" height="6" fill="${RED}"/>`);
    out.push(
      `<rect x="${X0 + 2.5}" y="142.5" width="${X1 - X0 - 5}" height="105" rx="18" fill="none" stroke="${RED}" stroke-width="5"/>`,
    );
    out.push(t(X0 + 34, 207, 'Police · Fire · Medical', 'font-size="34" font-weight="700"'));
    out.push(
      t(X1 - 34, 226, '911', `font-size="84" font-weight="800" fill="${RED}" text-anchor="end"`),
    );
    out.push(
      t(
        X0,
        298,
        'RESCUE & DISASTERS (CDRRMO)',
        'font-size="26" font-weight="700" letter-spacing="1"',
      ),
    );
    cdrrmo.phones.forEach((p, i) =>
      out.push(
        t(
          i % 2 ? 640 : X0,
          348 + Math.floor(i / 2) * 48,
          p,
          'font-size="38" font-weight="800" class="n"',
        ),
      ),
    );
    let y = 348 + Math.ceil(cdrrmo.phones.length / 2) * 48 - 10;
    out.push(`<rect x="${X0}" y="${y}" width="${X1 - X0}" height="2" fill="#999"/>`);
    const col = (x0, x1, rows) => {
      let yy = y + 12;
      for (const [label, phones] of rows) {
        out.push(t(x0, yy + 40, label, 'font-size="28"'));
        phones.forEach((p, i) =>
          out.push(
            t(
              x1,
              yy + 40 + i * 38,
              p,
              'font-size="32" font-weight="800" text-anchor="end" class="n"',
            ),
          ),
        );
        yy += 58 + (phones.length - 1) * 38;
        out.push(
          `<line x1="${x0}" x2="${x1}" y1="${yy - 4}" y2="${yy - 4}" stroke="#aaa" stroke-width="1.5" stroke-dasharray="2 5"/>`,
        );
      }
      return yy;
    };
    const L1 = [
      ['Police (PNP)', find(em, 'PNP')],
      ['Fire (BFP)', find(em, 'BFP')],
      ['Coast Guard', find(em, 'Coast Guard')],
      ['Public Safety', find(em, 'Public Safety')],
      ['Red Cross', { phones: ['143'] }],
    ];
    const L2 = [
      ['Hospital (Ziga)', find(H.health, 'Ziga')],
      ['City Health', find(H.health, 'City Health')],
      ['Power (ALECO)', find(H.utilities, 'ALECO')],
      ['Water District', find(H.utilities, 'Water')],
      ['City Hall', { phones: [trunk.phone] }],
    ];
    const rows = l => l.filter(([, h]) => h).map(([k, h]) => [k, h.phones]);
    y = Math.max(col(X0, 610, rows(L1)), col(670, X1, rows(L2)));
    out.push(
      `<text x="${X0}" y="${y + 40}" font-size="25"><tspan font-weight="700">Mayon:</tspan> the 6-km danger zone is closed at every alert level.</text>`,
    );
    out.push(
      `<text x="${X0}" y="${y + 76}" font-size="25"><tspan font-weight="700">Evacuating?</tspan> Go where CDRRMO or your barangay tells you.</text>`,
    );
    y += 100;
    out.push(`<rect x="${X0}" y="${y}" width="${X1 - X0}" height="2" fill="#999"/>`);
    out.push(t(X0, y + 34, 'bettertabaco.org/emergency', 'font-size="22" fill="#555"'));
    out.push(
      t(
        X1,
        y + 34,
        `Checked ${dateLong(D.CHECKED)}`,
        'font-size="22" fill="#555" text-anchor="end"',
      ),
    );
    const H2 = y + 62;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H2}" width="${W}" height="${H2}" font-family="${FONT}" fill="#000"><style>.n{font-variant-numeric:tabular-nums}</style><rect width="${W}" height="${H2}" fill="#fff"/><rect x="6" y="6" width="${W - 12}" height="${H2 - 12}" rx="30" fill="none" stroke="#555" stroke-width="3" stroke-dasharray="14 9"/>${out.join('')}</svg>`;
  })();
  const printCard = `<section class="pc" aria-hidden="true">
<div class="pc-card">
<div class="pc-h"><b>TABACO CITY</b><span>Emergency numbers · keep this by the phone</span></div>
<div class="pc-911"><span>Police · Fire · Medical</span><b>911</b></div>
<div class="pc-rescue"><span>Rescue &amp; disasters (CDRRMO)</span><div>${nums(cdrrmo)}</div></div>
<div class="pc-grid">
<div>${row('Police (PNP)', find(em, 'PNP'))}${row('Fire (BFP)', find(em, 'BFP'))}${row('Coast Guard', find(em, 'Coast Guard'))}${row('Public Safety', find(em, 'Public Safety'))}${row('Red Cross', { phones: ['143'] })}</div>
<div>${row('Hospital (Ziga)', find(H.health, 'Ziga'))}${row('City Health', find(H.health, 'City Health'))}${row('Power (ALECO)', find(H.utilities, 'ALECO'))}${row('Water District', find(H.utilities, 'Water'))}${row('City Hall', { phones: [trunk.phone] })}</div>
</div>
<p class="pc-tip"><b>Mayon:</b> the 6-km danger zone is closed at every alert level. <b>Evacuating?</b> Go where CDRRMO or your barangay tells you.</p>
<p class="pc-f"><span>bettertabaco.org/emergency</span><span>Checked ${dateLong(D.CHECKED)}</span></p>
</div>
</section>`;
  const desc =
    'Tabaco City emergency numbers, Mayon alert levels, typhoon signals and evacuation centers. Works offline once saved.';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Emergency numbers — Tabaco City (works offline) — BetterTabaco</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="https://bettertabaco.org${EMG_PATH}">
${META('Emergency numbers — Tabaco City (works offline)', desc)}
<meta name="theme-color" content="#b00020">
<link rel="manifest" href="${EMG_PATH}manifest.webmanifest">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${EMG_PATH}icon-180.png">
<meta name="apple-mobile-web-app-title" content="Tabaco SOS">
<style>${css.replace(/\s*\n\s*/g, '')}</style>
<script src="${JS_URL}" defer></script>
</head>
<body>
<a class="skip" href="#calls">Skip to emergency numbers</a>
<header><div class="wrap"><b>EMERGENCY · Tabaco</b><a href="/">Full site →</a></div></header>
<main class="wrap">
<div class="status"><p role="status"><span data-net></span> <span data-saved></span></p>
<p class="update" data-update hidden><button type="button" class="alt" data-refresh>Check for updates</button> <span data-update-msg role="status"></span></p></div>
<h1>Tabaco City emergency numbers</h1>
<p>Tap a number to call. Unofficial: from public records, checked ${dateLong(D.CHECKED)}.</p>

<div class="tip" data-tip hidden>
<p><strong>Save this page:</strong> it works without signal. <a href="#save">How to save it</a></p>
<button type="button" data-install hidden>Add to Home screen</button>
<button type="button" class="x" data-tip-close aria-label="Hide this tip">×</button>
</div>

<div class="find" data-find hidden>
<label for="eq">Search numbers and topics</label>
<input id="eq" type="search" autocomplete="off" enterkeyhint="search" placeholder="e.g. sunog, baha, linog, holdap, ospital">
<p id="eq-out" class="find-out" aria-live="polite"></p>
</div>

<section data-sec="calls" data-k="${EMG_SECTIONS.calls}" aria-labelledby="calls">
<h2 id="calls">Call for help</h2>
<ul class="calls">
${call('National Emergency Hotline', '911', 'Police, fire and medical, nationwide', ' big')}
${multi('CDRRMO Tabaco — Rescue & Disaster', cdrrmo.phones, 'If one number is busy, try the next.')}
${group(em.filter(h => h !== cdrrmo && h.phones[0] !== '911'))}
${call('Philippine Red Cross', '143', 'Emergency hotline')}
</ul>
</section>

<section data-sec="health" data-k="${EMG_SECTIONS.health}" aria-labelledby="health">
<h2 id="health">Hospital &amp; health</h2>
<ul class="calls">${group(H.health)}</ul>
<p class="note" style="margin-top:10px">The hospital numbers come from a third-party directory and haven’t been confirmed by the city. If you can’t get through, call 911 or CDRRMO.</p>
</section>

<section data-sec="mayon" data-k="${EMG_SECTIONS.mayon}" aria-labelledby="mayon">
<h2 id="mayon">Mayon Volcano</h2>
<p class="note"><strong>Latest ${esc(A.by)} advisory we saw:</strong> ${esc(A.title)} (${dateLong(A.date)}; checked ${dateLong(A.checked)}). This saved page does <strong>not</strong> update itself: confirm the current level on the radio, with your barangay, or at phivolcs.dost.gov.ph.</p>
<p>The <strong>6-km Permanent Danger Zone</strong> is closed at every level. What each level means:</p>
<ol class="levels">${D.ALERT_LEVELS.map(a => `<li data-item${a.n === A.level ? ' class="now"' : ''}><b>Level ${a.n}: ${esc(a.name)}${a.n === A.level ? ' (last advisory)' : ''}</b>${esc(a.act)}</li>`).join('')}</ol>
</section>

<section data-sec="typhoon" data-k="${EMG_SECTIONS.typhoon}" aria-labelledby="typhoon">
<h2 id="typhoon">Typhoon wind signals</h2>
<ol class="levels">${D.WIND_SIGNALS.map(w => `<li data-item><b>Signal No. ${w.n}: ${w.wind}</b>Winds expected within ${w.lead}</li>`).join('')}</ol>
</section>

<section data-sec="evac" data-k="${EMG_SECTIONS.evac}" aria-labelledby="evac">
<h2 id="evac">Evacuation centers</h2>
<p>City-owned centers listed by CDRRMO. Go where CDRRMO or your barangay tells you.</p>
<ul class="plain">${D.EVAC.map(e => `<li data-item>${esc(e)}</li>`).join('')}</ul>
</section>

<section data-sec="utilities" data-k="${EMG_SECTIONS.utilities}" aria-labelledby="utilities">
<h2 id="utilities">Power, water &amp; City Hall</h2>
<ul class="calls">${group(H.utilities)}${call('City Hall trunk line', trunk.phone, 'Mon–Fri, 8 AM–5 PM')}</ul>
</section>

<section class="save" id="save" data-save aria-labelledby="save-h">
<h2 id="save-h">Save this page for emergencies</h2>
<p>Do this now, while you have signal. Once it’s saved, this page opens with <strong>no internet or signal</strong>, and putting it on your home screen makes it one tap away.</p>
<div class="btns"><button type="button" data-install hidden>Add to Home screen</button><button type="button" class="alt" data-share hidden>Share with family</button><button type="button" class="alt" data-print>Print a wallet card</button><button type="button" class="alt" data-save-img hidden>Save card as image</button></div>
<h3>Add it to your home screen</h3>
<ul class="plain">
<li><strong>Android (Chrome):</strong> tap the ⋮ menu, then <em>Add to Home screen</em> or <em>Install app</em>.</li>
<li><strong>iPhone (Safari):</strong> tap the Share button, then <em>Add to Home Screen</em>.</li>
<li><strong>Any phone:</strong> bookmark this page. Opening it once with internet saves it on your device.</li>
</ul>
<p class="note">A saved page shows the numbers from the day you saved it. Open it with internet now and then to get updates.</p>
</section>
</main>
<footer><div class="wrap">
<p><strong>Not official.</strong> BetterTabaco.org is volunteer-run and not part of the City Government of Tabaco. Numbers checked ${dateLong(D.CHECKED)}; this page was built ${dateLong(BUILT)}. Official site: <a href="https://tabacocity.com.ph/">tabacocity.com.ph</a>.</p>
<p class="src">Sources: ${SRC_LIST.map(s => `<a href="${s.url}">${esc(s.name)}</a>`).join('; ')}; <a href="https://tabacocity.com.ph/cdrrmo-cdu/">tabacocity.com.ph — CDRRMO</a>.</p>
<p>Wrong number? <a href="https://github.com/BetterTabaco/bettertabaco.org/issues/new">Tell us</a>.</p>
</div></footer>
${printCard}
<template id="card-svg">${cardSvg}</template>
</body>
</html>`;
};

// Offline: precache the emergency page and its files; when any page can't load offline,
// show the saved emergency page instead. Network first, so online visitors always get fresh pages.
export const serviceWorker = (
  version,
  files,
) => `// BetterTabaco service worker. Caches only the emergency page and its files.
const CACHE = 'bt-emergency-${version}';
const FILES = ${JSON.stringify(files)};
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('bt-emergency-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const path = new URL(r.url).pathname;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(res => {
      if (path === '${EMG_PATH}' && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put('${EMG_PATH}', copy)); }
      return res;
    }).catch(() => caches.match('${EMG_PATH}')));
  } else if (FILES.includes(path)) {
    e.respondWith(caches.match(path).then(hit => hit || fetch(r)));
  }
});
`;

// Small script for the emergency page: connection status, "saved" status, install prompt, print.
export const emergencyJs = `(() => {
  // fallback: the service worker served this page in place of one that isn't cached
  const $ = s => document.querySelector(s);
  const net = $('[data-net]'), saved = $('[data-saved]'), inst = [...document.querySelectorAll('[data-install]')];
  const fallback = location.pathname !== '${EMG_PATH}';
  const upd = $('[data-update]'), refresh = $('[data-refresh]'), msg = $('[data-update-msg]');
  // "Check for updates": compare this device's saved copy with the site's current one, and if they
  // differ, load the new page. The saved copy is only replaced once the new one has downloaded, so
  // a failed update never leaves the phone without the numbers.
  const say = t => { msg.textContent = t; };
  try { if (sessionStorage.getItem('emg-updated')) { sessionStorage.removeItem('emg-updated'); say('✓ Updated to the latest version.'); } } catch (e) {}
  refresh.addEventListener('click', async () => {
    refresh.disabled = true; say('Checking…');
    try {
      const sw = await fetch('/sw.js', { cache: 'no-store' }).then(r => { if (!r.ok) throw 0; return r.text(); });
      const latest = (sw.match(/bt-emergency-[0-9a-f]+/) || [])[0];
      const have = 'caches' in window ? await caches.keys() : [];
      if (latest && have.includes(latest) && !fallback) { say('✓ You have the latest version.'); refresh.disabled = false; return; }
      const reg = 'serviceWorker' in navigator && (await navigator.serviceWorker.getRegistration());
      if (reg) await reg.update();
      // Make sure the new page itself downloads before reloading.
      const page = await fetch('${EMG_PATH}', { cache: 'reload' });
      if (!page.ok) throw 0;
      try { sessionStorage.setItem('emg-updated', '1'); } catch (e) {}
      location.replace('${EMG_PATH}');
    } catch (e) {
      say('Couldn’t reach the site. Your saved copy still works.');
      refresh.disabled = false;
    }
  });
  const showNet = () => {
    const on = navigator.onLine;
    net.textContent = fallback ? 'That page isn’t saved on this device, so here are the emergency numbers instead.' : on ? 'Online' : 'Offline: showing the saved copy.';
    net.className = on && !fallback ? 'on' : 'off';
    // The update button only makes sense with a connection.
    upd.hidden = !on;
  };
  addEventListener('online', showNet); addEventListener('offline', showNet); showNet();
  const markSaved = () => { saved.textContent = '✓ Saved on this device: works without internet.'; saved.className = 'saved'; };
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').then(() => navigator.serviceWorker.ready).then(markSaved)
      .catch(() => { saved.textContent = 'Couldn’t save for offline use in this browser. Bookmark or print it instead.'; });
  } else saved.textContent = 'This browser can’t save pages for offline use. Print or bookmark it instead.';
  // The tip at the top: shown unless the page was opened from the home screen or the tip was
  // closed. Hidden without JavaScript, since saving for offline use needs it.
  const tip = $('[data-tip]');
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  let closed = false;
  try { closed = localStorage.getItem('emg-tip') === '0'; } catch (e) {}
  const showTip = on => { if (tip) tip.hidden = !on || standalone || closed; };
  showTip(true);
  $('[data-tip-close]').addEventListener('click', () => {
    closed = true; showTip(false);
    try { localStorage.setItem('emg-tip', '0'); } catch (e) {}
  });
  let prompt = null;
  const showInst = on => inst.forEach(b => (b.hidden = !on));
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; showInst(true); });
  inst.forEach(b => b.addEventListener('click', async () => { if (!prompt) return; prompt.prompt(); await prompt.userChoice; prompt = null; showInst(false); }));
  addEventListener('appinstalled', () => { showInst(false); closed = true; showTip(false); saved.textContent = '✓ Added to your home screen and saved for offline use.'; });
  const share = $('[data-share]');
  if (navigator.share) {
    share.hidden = false;
    share.addEventListener('click', () => navigator.share({ title: 'Tabaco City emergency numbers', text: 'Save this: it works without signal.', url: location.origin + '${EMG_PATH}' }).catch(() => {}));
  }
  $('[data-print]').addEventListener('click', () => print());

  // Save the wallet card as a PNG, made on this device from the SVG in <template id="card-svg">.
  // Ready before the tap, so phones can open the share sheet ("Save image") right away.
  const saveBtn = $('[data-save-img]'), tpl = document.getElementById('card-svg');
  if (saveBtn && tpl && window.HTMLCanvasElement) {
    let png = null;
    const svg = tpl.innerHTML;
    const img = new Image();
    img.onload = () => {
      const k = 2, c = document.createElement('canvas');
      c.width = img.width * k; c.height = img.height * k;
      const g = c.getContext('2d'); g.scale(k, k); g.drawImage(img, 0, 0);
      c.toBlob(b => { if (b) { png = new File([b], 'tabaco-emergency-numbers.png', { type: 'image/png' }); saveBtn.hidden = false; } }, 'image/png');
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    saveBtn.addEventListener('click', async () => {
      if (!png) return;
      const phone = matchMedia('(pointer: coarse)').matches;
      if (phone && navigator.canShare && navigator.canShare({ files: [png] })) {
        try { await navigator.share({ files: [png], title: 'Tabaco emergency numbers' }); return; } catch (e) { if (e.name === 'AbortError') return; }
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(png); a.download = png.name;
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    });
  }

  // Search: filters cards and sections as you type. Words are matched against each item's text
  // and keywords (English, Filipino, Bikol); every typed word must match. Works offline.
  const box = $('[data-find]'), q = $('#eq'), out = $('#eq-out');
  const loose = ${loose};
  const fold = t => loose(t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/-/g, ''));
  const secs = [...document.querySelectorAll('[data-sec]')].map(el => {
    const head = fold(el.dataset.k + ' ' + el.querySelector('h2').textContent);
    const items = [...el.querySelectorAll('[data-item]')].map(it => { const t = fold((it.dataset.k || '') + ' ' + it.textContent); return { it, t: t + ' ' + t.replace(/[^0-9]/g, '') }; });
    return { el, head, items };
  });
  const save = $('[data-save]');
  box.hidden = false;
  q.addEventListener('input', () => {
    const words = fold(q.value).split(' ').filter(Boolean);
    // "hold up" also matches "holdup": try the words joined when they don't all match on their own.
    const join = words.length > 1 ? [words.join('')] : null;
    let n = 0;
    for (const s of secs) {
      const has = (t, ws) => ws.every(w => t.includes(w));
      const secHit = words.length && (has(s.head, words) || (join && has(s.head, join)));
      let shown = 0;
      for (const { it, t } of s.items) {
        if (it.hasAttribute('data-always')) { it.hidden = false; continue; } // 911 stays visible
        const hit = !words.length || has(t, words) || (join && has(t, join)); it.hidden = !hit; shown += hit;
      }
      // The section's own words (e.g. "bagyo" for typhoon signals) show all of it, but only when
      // none of its items match by themselves, so "kuryente" shows ALECO, not the water district.
      if (secHit && !shown) for (const { it } of s.items) { it.hidden = false; shown++; }
      s.el.hidden = words.length > 0 && !shown && !secHit && !s.el.querySelector('[data-always]');
      if (words.length) n += shown;
    }
    if (save) save.hidden = words.length > 0;
    showTip(!words.length);
    out.innerHTML = !words.length ? '' : n ? n + ' result' + (n > 1 ? 's' : '') : 'No match. 911 is always shown above.';
  });
})();
`;
