// BetterTabaco static build: `node build.mjs` writes dist/. Needs `npm ci` once (esbuild, to minify).
// Pages are plain HTML rendered from src/data.mjs, so they work without JavaScript.
// Rule: every figure shows a source; clarifications live in popover notes (src/ui.mjs).
import { transform } from 'esbuild';
import { mkdir, rm, writeFile, readFile, copyFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import * as D from './src/data.mjs';
import { ico, MARK, FAVICON, NAV, LOGO_VB, LOGO_D } from './src/icons.mjs';
import { I18N, LANGS } from './src/i18n.mjs';
import { mapSvg } from './src/map.mjs';
import {
  emergencyPage,
  serviceWorker,
  emergencyJs,
  EMG_PATH,
  EMG_KW,
  EMG_SECTIONS,
  loose,
} from './src/emergency.mjs';
import {
  esc,
  num,
  peso,
  pct,
  norm,
  slug,
  tel,
  dateLong,
  cite,
  note,
  term,
  unconfirmed,
  notesFor,
  resetIds,
  QI,
  segBar,
  rankTable,
  lineChart,
  rankMeters,
  columns,
  stackCols,
} from './src/ui.mjs';

const BAC = JSON.parse(await readFile('src/bac.json', 'utf8'));
const OUT = 'dist',
  SITE = 'https://bettertabaco.org',
  REPO = 'https://github.com/BetterTabaco/bettertabaco.org';
const hash = s => createHash('sha256').update(s).digest('hex').slice(0, 10);
const initials = n =>
  n
    .replace(/“.*?”/g, '')
    .split(/\s+/)
    .filter(w => /^[A-Z]/.test(w) && !/^[A-Z]\.$/.test(w) && !/^(Jr|Sr)\.?$/.test(w))
    .map(w => w[0])
    .filter((_, i, a) => i === 0 || i === a.length - 1)
    .join('');
const ul = 'style="list-style:none;margin:0;padding:0"';

let CSS_URL, JS_URL, HEAD_JS;
let LANG = 'en';
const L = t => (LANG !== 'en' && I18N[LANG][t]) || t;

// Top hotline strip, as on other Better LGU portals. Numbers come from D.HOTLINES / D.OFFICES (sourced there).
const em = n => D.HOTLINES.emergency.find(h => h.name.startsWith(n)).phones[0];
// [icon, label, number, short label on phones, priority]. Priority: the bar stays on one line by
// hiding higher numbers first as the screen narrows (see .hotlines .p* in site.css).
const HOTBAR = [
  ['phone', 'Emergency', '911', 'Call', 0],
  ['alert', 'CDRRMO Rescue', em('CDRRMO'), 'Rescue', 0],
  ['shield', 'Police', em('PNP'), '', 3],
  ['fire', 'Fire', em('BFP'), '', 4],
  ['anchor', 'Coast Guard', em('Philippine Coast Guard'), '', 5],
  ['build', 'City Hall', D.OFFICES.find(o => o.name === 'City Hall trunk line').phone, '', 6],
];
const FOOT_RES = [
  ['Official Tabaco City website', 'https://tabacocity.com.ph/'],
  ['e-Citizen’s Charter', 'https://citcha.tabacocity.com.ph/'],
  ['Open Data Philippines', 'https://data.gov.ph/'],
  ['Freedom of Information', 'https://www.foi.gov.ph/'],
  ['BLGF Portal', 'https://blgf.gov.ph/'],
  ['DTI CMCI: Tabaco', 'https://cmci.dti.gov.ph/lgu-profile.php?lgu=Tabaco'],
];

// Link previews (Facebook, Messenger, Viber, X, search engines): title, description, the social
// card image and the page's language. Shared by the emergency page (src/emergency.mjs).
const OG_LOCALE = { en: 'en_PH', fil: 'fil_PH' };
const socialMeta = ({ path, title, desc, lang = LANG }) => {
  const url = path.endsWith('/') ? `${SITE}${path}` : null;
  const alt = Object.entries(OG_LOCALE).filter(([l]) => l !== lang);
  return [
    `<meta property="og:site_name" content="BetterTabaco">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(desc)}">`,
    `<meta property="og:type" content="website">`,
    url && `<meta property="og:url" content="${url}">`,
    OG_LOCALE[lang] && `<meta property="og:locale" content="${OG_LOCALE[lang]}">`,
    ...alt.map(([, l]) => `<meta property="og:locale:alternate" content="${l}">`),
    `<meta property="og:image" content="${SITE}/social.png">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="BetterTabaco logo and the words: Tabaco City, Albay: services, emergency hotlines, officials and public data, with sources. Unofficial, volunteer-run.">`,
    `<meta name="twitter:card" content="summary_large_image">`,
  ]
    .filter(Boolean)
    .join('\n');
};
// Structured data for search engines, on the home page only. Says plainly that this is a
// volunteer site, not the city government. A data block, not a script: the CSP doesn't apply.
const siteJsonLd = () =>
  `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'BetterTabaco',
    url: `${SITE}/`,
    description:
      'Unofficial, volunteer-run guide to Tabaco City, Albay: services, emergency hotlines, officials, barangays, budget and city data, with sources.',
    inLanguage: ['en', 'fil', 'bcl'],
    publisher: {
      '@type': 'Organization',
      name: 'BetterTabaco',
      url: `${SITE}/`,
      logo: `${SITE}/apple-touch-icon.png`,
      sameAs: [REPO],
      description: 'Volunteer civic-tech project. Not part of the City Government of Tabaco.',
    },
  })}</script>`;

const layout = ({ path, title, desc, body }) => {
  const cur = h => (h === path ? ' aria-current="page"' : '');
  const links = NAV.map(([h, t]) => `<li><a href="${h}"${cur(h)}>${L(t)}</a></li>`).join('');
  const full =
    path === '/'
      ? 'BetterTabaco — Tabaco City services, hotlines, officials and public data'
      : `${title} — BetterTabaco`;
  return `<!doctype html>
<html lang="${LANG}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(desc)}">
${path.endsWith('/') ? `<link rel="canonical" href="${SITE}${path}">` : '<meta name="robots" content="noindex">'}
<meta name="theme-color" content="#08286e">
${socialMeta({ path, title: full, desc })}
${['/', '/fil/', '/bcl/'].includes(path) ? LANGS.map(([c, , , h]) => `<link rel="alternate" hreflang="${c}" href="${SITE}${h}">`).join('') : ''}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
${path === '/' ? siteJsonLd() : ''}
<link rel="preload" href="/assets/fonts/figtree.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${CSS_URL}">
<script>${HEAD_JS}</script>
<script src="${JS_URL}" defer></script>
</head>
<body>
<a class="skip" href="#main">${L(`Skip to main content`)}</a>
<div class="hotline-bar" role="region" aria-label="Emergency hotlines"><div class="wrap">
<ul class="hotlines">${HOTBAR.map(([icon, label, p, short, pr]) => `<li class="p${pr}"><a href="tel:${tel(p)}" aria-label="${esc(L(label))}: ${esc(p)}">${ico(icon)}<span><span class="hl-l">${esc(L(label))}: </span>${short ? `<span class="hl-s">${esc(L(short))} </span>` : ''}${esc(p)}</span></a></li>`).join('')}<li class="p0"><a class="all" href="/emergency/"><span class="hl-l">${L(`Offline emergency page →`)}</span><span class="hl-s">${L(`Offline page →`)}</span></a></li><li class="p2"><a class="all" href="/contact/">${L(`All hotlines →`)}</a></li></ul>
</div></div>
<div class="util-bar"><div class="wrap"><span><b>${L(`Unofficial`)}</b> ${L(`A community-run portal, not the City Government’s website.`)}</span><span class="util-links"><span class="lang" aria-label="Language">${LANGS.map(([c, ab, name, h]) => `<a href="${h}" lang="${c}" title="${name}"${c === LANG ? ' aria-current="true"' : ''}>${ab}</a>`).join('')}</span><a href="/about/">${L(`About BetterTabaco.org`)}</a><a href="https://tabacocity.com.ph/" rel="noopener">${L(`Official Tabaco City website`)} ${ico('ext')}</a></span></div></div>
<aside class="emg-banner" aria-label="${L(`Offline emergency page`)}"><div class="wrap">
<span class="emg-ico" aria-hidden="true">${ico('phone')}</span>
<p><strong>${L(`Save Tabaco’s emergency numbers on your phone.`)}</strong> ${L(`The emergency page works even without internet or signal.`)}</p>
<a class="emg-go" href="/emergency/">${L(`Open and save`)}</a>
<button type="button" class="emg-x" data-emg-dismiss hidden aria-label="${L(`Hide this message`)}">×</button>
</div></aside>
<header class="bar"><div class="wrap">
<a class="logo" href="/" aria-label="BetterTabaco.org home">${MARK}<span aria-hidden="true">Better<span>Tabaco</span></span></a>
<nav class="nav" aria-label="Main"><ul>${links}</ul></nav>
<button class="iconbtn mode" type="button" aria-pressed="false" aria-label="${L(`Dark mode`)}">${ico('moon', 'ico sun')}${ico('sun', 'ico moon')}</button>
<details class="menu"><summary aria-label="Menu"><i aria-hidden="true"></i>Menu</summary><nav aria-label="Main"><ul>${links}</ul></nav></details>
</div></header>
<main id="main" tabindex="-1">
${body}
</main>
<footer class="foot"><div class="wrap">
<div class="foot-grid">
<div class="about"><a class="logo" href="/">${MARK}<span>Better<span>Tabaco</span></span></a>
<p>${L(`Empowering the people of Tabaco with transparent access to the services, programs and public funds of the City Government of Tabaco.`)}</p>
<p class="disclaim">BetterTabaco.org is independent and volunteer-run. It is <strong>not</strong> an official City Government website and is not affiliated with or endorsed by it. For official notices and transactions, use <a href="https://tabacocity.com.ph/" rel="noopener">tabacocity.com.ph</a>. Every figure cites its public source; last checked ${dateLong(D.CHECKED)}.</p>
<p class="foot-cta"><a class="btn-foot" href="${REPO}/issues/new" rel="noopener">${ico('chat')}${L(`Report a data issue`)}</a><a class="btn-foot" href="${REPO}" rel="noopener">${ico('code')}${L(`Contribute code`)}</a></p></div>
<div><h2>${L(`Quick links`)}</h2><ul><li><a href="/services/">${L(`Services`)}</a></li><li><a href="/contact/">Hotlines &amp; offices</a></li><li><a href="/government/#salaries">${L(`Salaries of officials`)}</a></li><li><a href="/emergency/">Offline emergency page</a></li><li><a href="/hazards/">Mayon &amp; hazards</a></li><li><a href="/procurement/">${L(`Procurement tracker`)}</a></li><li><a href="/faq/">FAQ</a></li><li><a href="/terms/">Terms of use</a></li><li><a href="/about/#privacy">Privacy</a></li><li><a href="/about/#accessibility">Accessibility</a></li><li><a href="/sitemap/">Sitemap</a></li></ul></div>
<div><h2>${L(`Resources`)}</h2><ul>${FOOT_RES.map(([t, u]) => `<li><a href="${u}" rel="noopener">${t}</a></li>`).join('')}</ul></div>
<div><h2>${L(`Get involved`)}</h2><ul><li><a href="/about/#help">What we still need</a></li><li><a href="${REPO}/issues" rel="noopener">Volunteer with us</a></li><li><a href="${REPO}" rel="noopener">Source code (GitHub)</a></li><li><a href="https://lgu.bettergov.ph/" rel="noopener">Better LGU directory</a></li><li><a href="https://bettergov.ph/" rel="noopener">BetterGov.ph</a></li></ul></div>
</div>
<div class="foot-base">
<span>© ${D.CHECKED.slice(0, 4)} BetterTabaco.org · Code: <a href="/about/#license">MIT</a> · Data from official and public sources, cited on every page.</span>
<span>A <a href="https://bettergov.ph/" rel="noopener">BetterGov.ph</a> community project · ${L(`Cost to the people of Tabaco: ₱0`)}</span>
</div>
</div></footer>
<div id="viz-tip" class="viz-tip" hidden aria-hidden="true"><b></b><span></span></div>
<p id="live" class="sr" aria-live="polite"></p>
</body>
</html>`;
};

const pageHead = (kicker, title, lede) => `<div class="page-h"><div class="wrap">
<nav class="crumbs" aria-label="Breadcrumb"><a href="/">${L(`Home`)}</a> / <span aria-current="page">${esc(title)}</span></nav>
<span class="kicker">${kicker}</span><h1>${esc(title)}</h1><p>${lede}</p></div></div>`;

const callBtn = (p, label, show = true) =>
  `<a class="call" href="tel:${tel(p)}" aria-label="Call ${esc(label)}, ${esc(p)}">${ico('phone')}<span><b>${esc(p)}</b>${show ? `<small>${esc(label)}</small>` : ''}</span></a>`;
const statTile = x =>
  `<div><dt>${esc(x.label)}${notesFor(x.label, x)}</dt><dd data-count="${x.n}"${x.dec ? ` data-dec="${x.dec}"` : ''}${x.suf ? ` data-suf="${x.suf}"` : ''}>${num(x.n, x.dec || 0)}${x.suf || ''}</dd></div>`;

// Income and spending, grouped for the at-a-glance bars.
const F = D.FINANCE,
  fin = k => F.income.find(r => r.item.startsWith(k)).v;
const INCOME_PARTS = [
  { name: 'National Tax Allotment', v: fin('National Tax'), term: 'nta' },
  {
    name: 'Local taxes',
    v:
      fin('Business tax') +
      fin('Real property tax — Special') +
      fin('Real property tax — basic') +
      fin('Other taxes'),
  },
  {
    name: 'Fees, charges & enterprises',
    v: fin('Economic') + fin('Service') + fin('Regulatory') + fin('Other non-tax'),
  },
  { name: 'Other receipts', v: fin('Share from GOCCs') + fin('Non-income') + fin('Grants') },
];
const SPEND_PARTS = F.spend.map(r => ({ name: r.item, v: r.v, term: r.term }));
const pesoM = v => `₱${num(v, 1)}M`;

// ---------- Home ----------
// Section order follows the common Better LGU home page (BetterSolano template, also used by
// BetterLegazpi, BetterMarikina, BetterLasPiñas): hero + Find a Service, Popular Services,
// At a Glance, Map & Weather, Latest Updates, Leadership, Contact Information, then a volunteer band.
const svcCats = () => {
  const desc = {
    Business: 'New permits, renewals and fire safety',
    Property: 'Amilyar, tax declarations, building permits',
    'Civil registry': 'Birth, marriage and death certificates',
    'Health & welfare': 'Health, social welfare, seniors and PWD',
    'Records & help': 'Citizen’s Charter, forms and complaints',
  };
  const icon = {
    Business: 'store',
    Property: 'home',
    'Civil registry': 'id',
    'Health & welfare': 'heart',
    'Records & help': 'book',
  };
  return [...new Set(D.SERVICES.map(s => s.cat))].map(c => ({
    c,
    id: slug(c).replace(/-.*/, ''),
    d: desc[c] || '',
    icon: icon[c] || 'doc',
    n: D.SERVICES.filter(s => s.cat === c).length,
  }));
};
const home = () => {
  const s = D.STATS,
    ex = D.OFFICIALS.executive,
    trunk = D.OFFICES.find(o => o.name === 'City Hall trunk line');
  const tile = (icon, value, label, extra = '') =>
    `<div class="glance-card"><span class="ico-box">${ico(icon)}</span><dl><dt>${label}${extra}</dt><dd>${value}</dd></dl></div>`;
  return `${LANG !== 'en' ? `<div class="util-bar"><div class="wrap"><span>${L(`This page is a draft translation. Other pages are in English for now.`)} <a href="${REPO}/issues/new" rel="noopener">${L(`Help improve it`)}</a></span></div></div>` : ''}<section class="hero" aria-labelledby="hero-h"><div class="wrap hero-grid">
<div class="hero-text">
${MARK.replace('class="mark"', 'class="hero-mark"')}
<p class="eyebrow">${L(`Tabaco City, Albay · community-run, unofficial`)}</p>
<h1 id="hero-h">${L(`Welcome to`)} <span class="brand">BetterTabaco<span>.org</span></span></h1>
<p class="lede">${L(`Access government services, information, and resources for the people of Tabaco City, Albay.`)}</p>
<div class="hero-actions"><a class="btn primary" href="/services/">${ico('arrow')}${L(`Browse Services`)}</a><a class="btn ghost" href="/contact/">${L(`Contact Us`)}</a></div>
</div>
<div class="find-card">
<h2>${ico('search')}${L(`Find a Service`)}</h2>
<div class="find" role="search">
<label for="q" class="sr">Search services, offices, hotlines and barangays</label>
<input id="q" type="search" autocomplete="off" placeholder="e.g. business permit, amilyar, San Lorenzo" role="combobox" aria-expanded="false" aria-controls="q-results" aria-autocomplete="list">
<ul id="q-results" class="results" role="listbox" aria-label="Search results" hidden></ul>
</div>
<p class="tags"><span>${L(`Popular:`)}</span><a href="/services/#business-permit">${L(`Business Permit`)}</a><a href="/services/#pay-real-property-tax-amilyar">${L(`Real Property Tax`)}</a><a href="/services/#birth-marriage-death-certificates-psa-copy">${L(`Birth Certificate`)}</a><a href="/contact/">${L(`Hotlines`)}</a></p>
</div>
</div></section>

<section class="sec" aria-labelledby="svc-h"><div class="wrap">
<div class="sec-h center"><h2 id="svc-h">${L(`Popular Services`)}</h2><p>${L(`Quick access to frequently requested city services`)}</p></div>
<ul class="svc-grid" data-stagger>
${svcCats()
  .map(
    x =>
      `<li><a class="svc-card" href="/services/#${x.id}"><span class="ico-box">${ico(x.icon)}</span><span><b>${esc(L(x.c))}</b><small>${esc(L(x.d))}</small></span></a></li>`,
  )
  .join('')}
<li><a class="svc-card all" href="/services/"><span class="ico-box">${ico('folder')}</span><span><b>${L(`View All Services`)}</b><small>${L(`Browse all services, offices and online links`)} (${D.SERVICES.length})</small></span></a></li>
</ul></div></section>

<section class="sec alt" aria-labelledby="glance-h"><div class="wrap">
<div class="sec-h"><h2 id="glance-h">${L(`Tabaco at a Glance`)}</h2><a class="btn small" href="/statistics/">${ico('arrow')}${L(`View Statistics`)}</a></div>
<div class="glance" data-stagger>
${tile('users', `<span data-count="${s[0].n}">${num(s[0].n)}</span>`, L('Population (2024 Census)'), notesFor(s[0].label, s[0]))}
${tile('pin', '47', L('Barangays'), notesFor('Barangays', s[2]))}
${tile('coins', L('3rd Class'), L('Income classification'), term('incomeClass'))}
${tile('map', `${num(s[5].n, 2)} km²`, L('Land area'), notesFor(s[5].label, s[5]))}
</div>
${cite(['proc973', 'philatlas', 'do074', 'dbmIra14'])}
<div class="viz-card" data-reveal>${segBar({ id: 'home-inc', title: `Where the city’s ${F.year} income came from`, sub: `Total ${peso(F.incomeTotal)}`, parts: INCOME_PARTS, fmt: pesoM })}
<p class="viz-more"><a href="/budget/">See income and spending in detail →</a></p>${cite(F.src)}</div>
</div></section>

<section class="sec" aria-labelledby="map-h"><div class="wrap">
<div class="sec-h"><h2 id="map-h">${L(`Map, Weather and Mayon`)}</h2><p>${L(`Tabaco sits on the northeast foot of Mayon Volcano. Check the official agencies for live conditions.`)}</p></div>
<ul class="svc-grid">
<li><a class="svc-card" href="https://www.openstreetmap.org/search?query=Tabaco%20City%20Hall%2C%20Albay" rel="noopener"><span class="ico-box">${ico('map')}</span><span><b>${L(`Map of Tabaco`)}</b><small>City Hall: ${esc(D.CITY.hall)}</small></span></a></li>
<li><a class="svc-card" href="https://www.pagasa.dost.gov.ph/" rel="noopener"><span class="ico-box">${ico('cloud')}</span><span><b>${L(`Weather & typhoons`)}</b><small>PAGASA forecasts and tropical cyclone bulletins</small></span></a></li>
<li><a class="svc-card" href="/hazards/#mayon"><span class="ico-box">${ico('mountain')}</span><span><b>${L(`Mayon alert levels`)}</b><small>What each PHIVOLCS level means and what to do</small></span></a></li>
<li><a class="svc-card" href="/hazards/#evac"><span class="ico-box">${ico('alert')}</span><span><b>${L(`Evacuation centers`)}</b><small>${D.EVAC.length} city evacuation centers listed by CDRRMO</small></span></a></li>
</ul>
<p class="advisory">${ico('info')}<span>Latest ${D.ADVISORY.by} advisory we saw (checked ${dateLong(D.ADVISORY.checked)}): <a href="${D.ADVISORY.url}" rel="noopener">${esc(D.ADVISORY.title)}, posted ${dateLong(D.ADVISORY.date)}</a>. Alert levels change. Always confirm the current level with <a href="https://www.phivolcs.dost.gov.ph/" rel="noopener">PHIVOLCS</a>.</span></p>
</div></section>

<section class="sec alt" aria-labelledby="upd-h"><div class="wrap">
<div class="sec-h"><h2 id="upd-h">${L(`Latest Updates`)}</h2><a class="btn small" href="https://tabacocity.com.ph/" rel="noopener">${ico('arrow')}${L(`Official news`)}</a></div>
<p>${L(`We don’t repost news. For announcements, advisories and anything official, follow the city’s own channels:`)}</p>
<ul class="chips">${D.CHANNELS.filter(c => !/Filipizen|Charter/.test(c.name))
    .map(c => `<li><a href="${c.url}" rel="noopener">${esc(c.name)}</a></li>`)
    .join('')}</ul>
</div></section>

<section class="sec" aria-labelledby="hist-h"><div class="wrap">
<div class="sec-h"><h2 id="hist-h">${L(`Brief History of Tabaco`)}</h2><a class="btn small" href="/statistics/#history">${ico('arrow')}${L(`Full timeline`)}</a></div>
<ol class="timeline compact">${D.HISTORY.filter(h => ['1616', '1814', '1900', '2001'].includes(h.y))
    .map(h => `<li><b>${h.y}</b><p>${esc(h.t)}</p></li>`)
    .join('')}</ol>
${cite(['openInfo', 'wiki', 'ra9020'])}</div></section>

<section class="sec alt" aria-labelledby="tr-h"><div class="wrap">
<div class="sec-h"><h2 id="tr-h">${L(`Follow the Public Money`)}</h2><p>${L(`Budgets, contracts, salaries and local laws, from official records.`)}</p></div>
<ul class="svc-grid">
<li><a class="svc-card" href="/budget/"><span class="ico-box">${ico('coins')}</span><span><b>${L(`Budget & spending`)}</b><small>Income and spending ${D.FIN_HISTORY[0].x}–${D.FIN_HISTORY.filter(r => !r.proj).at(-1).x}, with projections</small></span></a></li>
<li><a class="svc-card" href="/procurement/"><span class="ico-box">${ico('doc')}</span><span><b>${L(`Procurement tracker`)}</b><small>${num(BAC.posts.length)} bids, quotations and awards, searchable</small></span></a></li>
<li><a class="svc-card" href="/government/#salaries"><span class="ico-box">${ico('users')}</span><span><b>${L(`Salaries of officials`)}</b><small>Salary grades and pay rates under EO 64</small></span></a></li>
<li><a class="svc-card" href="/legislative/"><span class="ico-box">${ico('book')}</span><span><b>${L(`Ordinances & orders`)}</b><small>Executive orders by year and where to find local laws</small></span></a></li>
</ul></div></section>

<section class="sec" aria-labelledby="gov-h"><div class="wrap">
<div class="sec-h"><h2 id="gov-h">${L(`City Leadership`)}</h2><a class="btn small" href="/government/">${ico('arrow')}${L(`View All Officials`)}</a></div>
<ul class="leaders" data-stagger>
${ex.map(p => `<li class="leader"><span class="badge">${esc(p.role)}</span><h3>Hon. ${esc(p.name)}</h3><p>${esc(p.party)} · term 2025–2028</p>${p.contact ? `<p class="leader-c">${p.contact.email ? `<a href="mailto:${p.contact.email}">${ico('mail')}${esc(p.contact.email)}</a>` : ''}${p.contact.phone ? `<a href="tel:${tel(p.contact.phone)}">${ico('phone')}${esc(p.contact.phone)}</a>` : ''}</p>` : ''}</li>`).join('')}
<li class="leader"><span class="badge">Sangguniang Panlungsod</span><h3>${D.OFFICIALS.council.length} City Councilors</h3><p>Elected 12 May 2025, presided over by the Vice Mayor</p><p class="leader-c"><a href="/government/#council">${ico('users')}See all members and salaries</a></p></li>
</ul>${cite(['leaders', 'rappler', 'city'])}</div></section>

<section class="sec alt" aria-labelledby="ct-h"><div class="wrap">
<div class="sec-h"><h2 id="ct-h">${L(`Contact Information`)}</h2><a class="btn small" href="/contact/">${ico('arrow')}${L(`View All`)}</a></div>
<ul class="svc-grid contact">
<li><a class="svc-card" href="tel:${tel(trunk.phone)}"><span class="ico-box">${ico('phone')}</span><span><b>${L(`Phone`)}</b><span class="val">${esc(trunk.phone)}</span><small>City Hall trunk line · ${esc(D.CITY.hours)}</small></span></a></li>
<li><a class="svc-card" href="mailto:${ex[0].contact.email}"><span class="ico-box">${ico('mail')}</span><span><b>${L(`Email`)}</b><span class="val">${esc(ex[0].contact.email)}</span><small>City Mayor’s Office, as published by the city</small></span></a></li>
<li><div class="svc-card"><span class="ico-box">${ico('pin')}</span><span><b>${L(`Address`)}</b><span class="val">${esc(D.CITY.hall)}</span><small>Public Assistance &amp; Complaint Desk in the lobby</small></span></div></li>
</ul>${cite(['citcha', 'city'])}</div></section>

<section class="sec join" aria-labelledby="join-h"><div class="wrap two">
<div><h2 id="join-h">${L(`Help make BetterTabaco better`)}</h2>
<p>${L(`BetterTabaco is built by volunteers and only publishes what it can source. These are still missing:`)}</p>
<ul class="gaps">${D.GAPS.slice(0, 3)
    .map(g => `<li>${esc(g)}</li>`)
    .join('')}</ul></div>
<div class="join-actions"><a class="btn primary" href="${REPO}/issues/new" rel="noopener">${ico('chat')}${L(`Send a correction or source`)}</a><a class="btn ghost" href="/about/#help">${L(`See the full list`)}</a><a class="btn ghost" href="${REPO}" rel="noopener">${ico('code')}${L(`Contribute code`)}</a></div>
</div></section>`;
};

// ---------- Services ----------
const services = () => {
  const cats = [...new Set(D.SERVICES.map(s => s.cat))],
    id = c => slug(c).replace(/-.*/, '');
  return (
    pageHead(
      'Services',
      'City services',
      `What you need, where to go and who to call. Requirements and fees change, so check the city’s <a href="https://citcha.tabacocity.com.ph/" rel="noopener">e-Citizen’s Charter</a>${term('charter')} or call the office before you go.`,
    ) +
    `<div class="sec"><div class="wrap">
<nav aria-label="Service categories"><ul class="chips">${cats.map(c => `<li><a href="#${id(c)}">${esc(c)}</a></li>`).join('')}</ul></nav>
<div class="note info" style="margin-bottom:32px">${ico('info')}<p><strong>City Hall</strong> is at ${esc(D.CITY.hall)}. Open ${esc(D.CITY.hours)}. Business permits go through the <strong>Business One-Stop Shop (BOSS)</strong>${term('boss')} at City Hall.</p></div>
${cats
  .map(
    c => `<section aria-labelledby="${id(c)}" style="margin-bottom:40px"><h2 id="${id(c)}">${esc(c)}</h2>
<ul class="grid" data-stagger ${ul}>${D.SERVICES.filter(s => s.cat === c)
      .map(
        s =>
          `<li class="card" id="${slug(s.title)}"><span class="ico-box">${ico(s.icon)}</span><h3>${esc(s.title)}${s.term ? term(s.term) : ''}${s.info ? note(s.title, s.info, s.src) : ''}${s.check ? unconfirmed(s.check, s.src, s.title) : ''}</h3><p>${esc(s.office)}</p>${s.bring ? `<p><strong>Bring:</strong> ${esc(s.bring)}</p>` : ''}<span class="meta">${s.url ? `<a href="${s.url}" rel="noopener">${esc(s.online)}<span class="sr"> for ${esc(s.title)}</span></a>` : ''}${s.phone ? `<a href="tel:${tel(s.phone)}">${esc(s.phone)}<span class="sr"> — call about ${esc(s.title)}</span></a>` : ''}</span></li>`,
      )
      .join('')}</ul></section>`,
  )
  .join('')}
${cite(['city', 'rpt', 'charter', 'psaserbilis'])}
<p class="src">Offices, numbers and links as listed on the city website, checked ${dateLong(D.CHECKED)}. National services link to the agency that runs them.</p>
</div></div>`
  );
};

// ---------- Hotlines ----------
const hotlines = () => {
  const group = (
    title,
    list,
    idh,
  ) => `<section aria-labelledby="${idh}" style="margin-bottom:40px"><h2 id="${idh}">${title}</h2>
<ul class="grid" data-stagger ${ul}>${list
    .map(
      h => `<li class="card" id="${slug(h.name)}"><h3>${esc(h.name)}${h.info ? note(h.name, h.info, h.src) : ''}${h.check ? unconfirmed(h.check, h.src, h.name) : ''}</h3>${h.where ? `<p class="where">${ico('pin')}${esc(h.where)}</p>` : ''}${h.note ? `<p>${esc(h.note)}</p>` : ''}
<div class="calls">${h.phones.map(p => callBtn(p, h.name, false)).join('')}</div>
${h.email ? `<span class="meta"><a href="mailto:${h.email}">${esc(h.email)}</a></span>` : ''}${h.url ? `<span class="meta"><a href="${h.url}" rel="noopener">Website</a></span>` : ''}${cite(h.src)}</li>`,
    )
    .join('')}</ul></section>`;
  return (
    pageHead(
      'Contact',
      'Contact & hotlines',
      'Emergency hotlines and City Hall offices. Tap a number to call it on your phone. Save the emergency ones now, before you need them.',
    ) +
    `<div class="sec"><div class="wrap">
<nav aria-label="Hotline groups"><ul class="chips"><li><a href="#emergency">Emergency</a></li><li><a href="#hazard">Mayon &amp; weather</a></li><li><a href="#health">Health</a></li><li><a href="#utilities">Water &amp; power</a></li><li><a href="#national">National</a></li><li><a href="#offices">City offices</a></li></ul></nav>
${group('Emergency &amp; rescue', D.HOTLINES.emergency, 'emergency')}
<section aria-labelledby="hazard" class="note info" style="margin:-8px 0 40px;display:block"><h2 id="hazard" style="font-size:1.15rem;margin-bottom:6px">Mayon Volcano, typhoons and floods</h2>
<p>For volcano, weather and typhoon alerts, go straight to the official sources:</p>
<ul class="chips" style="margin:10px 0 0"><li><a href="https://www.phivolcs.dost.gov.ph/" rel="noopener">PHIVOLCS volcano bulletins</a></li><li><a href="https://www.pagasa.dost.gov.ph/" rel="noopener">PAGASA weather &amp; typhoons</a></li><li><a href="https://tabacocity.com.ph/advisories/" rel="noopener">City advisories</a></li></ul>
<p style="margin-top:14px"><strong>Latest ${D.ADVISORY.by} advisory we saw:</strong> <a href="${D.ADVISORY.url}" rel="noopener">${esc(D.ADVISORY.title)}, posted ${dateLong(D.ADVISORY.date)}</a> (checked ${dateLong(D.ADVISORY.checked)}). Alert levels change; always check PHIVOLCS for the current one.</p>
<h3 id="evacuation" style="font-size:1rem;margin:16px 0 6px">City-owned evacuation centers (${D.EVAC.length})</h3>
<ul class="evac">${D.EVAC.map(e => `<li>${esc(e)}</li>`).join('')}</ul>
<p class="src" style="margin-top:10px">For rescue or evacuation, call CDRRMO Tabaco above. Source: <a href="https://tabacocity.com.ph/cdrrmo-cdu/" rel="noopener">tabacocity.com.ph — CDRRMO</a>; <a href="${D.ADVISORY.url}" rel="noopener">${D.ADVISORY.by} advisory, ${dateLong(D.ADVISORY.date)}</a>. Advisory checked ${dateLong(D.ADVISORY.checked)}; numbers checked ${dateLong(D.CHECKED)}.</p></section>
${group('Health', D.HOTLINES.health, 'health')}
${group('Water &amp; power', D.HOTLINES.utilities, 'utilities')}
${group('National hotlines', D.HOTLINES.national, 'national')}
<section aria-labelledby="offices"><h2 id="offices">City Hall offices</h2>
<div class="tbl-wrap" role="region" aria-labelledby="offices-cap" tabindex="0"><table>
<caption id="offices-cap">City offices and how to reach them<small>As listed in the office directory on tabacocity.com.ph</small></caption>
<thead><tr><th scope="col">Office</th><th scope="col">Handles</th><th scope="col">Phone</th><th scope="col">Email</th></tr></thead>
<tbody>${D.OFFICES.map(o => `<tr><th scope="row">${esc(o.name)}${o.where ? `<small>${esc(o.where)}</small>` : ''}</th><td>${esc(o.does)}</td><td style="white-space:nowrap"><a href="tel:${tel(o.phone)}">${esc(o.phone)}</a></td><td>${o.email ? `<a href="mailto:${o.email}">${esc(o.email)}</a> <button class="copy" type="button" data-copy="${o.email}" aria-label="Copy email of ${esc(o.name)}">Copy</button>` : '—'}</td></tr>`).join('')}</tbody>
</table></div>${cite(['city', 'citcha'])}</section>
<p class="src">Numbers marked “Unconfirmed” come from third-party directories; tap the tag to see why. Last checked ${dateLong(D.CHECKED)}.</p>
</div></div>`
  );
};

// ---------- Government ----------
const person = (p, cls = '') =>
  `<li class="person ${cls}"><span class="avatar" aria-hidden="true">${p.name ? initials(p.name) : '?'}</span><span><span class="role">${esc(p.role)}</span><span class="name">${p.name ? esc(p.name) : 'Not yet published'}${p.name ? notesFor(p.name, p) : ''}</span>${p.party ? `<span class="sub">${esc(p.party)}</span>` : ''}${p.note ? `<span class="sub">${esc(p.note)}</span>` : ''}${p.contact ? `<span class="sub"><a href="tel:${tel(p.contact.phone)}">${esc(p.contact.phone)}</a> · <a href="${p.contact.fb}" rel="noopener">Facebook</a></span>` : ''}</span></li>`;
const government = () => {
  const O = D.OFFICIALS,
    S = D.SALARY;
  const mayor = S.rows[0];
  return (
    pageHead(
      'Government',
      'Officials of Tabaco City',
      'Elected on 12 May 2025 for the term 30 June 2025 to 30 June 2028.',
    ) +
    `<div class="sec"><div class="wrap">
<nav aria-label="On this page"><ul class="chips"><li><a href="#executive">Executive</a></li><li><a href="#council">City Council</a></li><li><a href="#higher">District &amp; province</a></li><li><a href="#salaries">Salaries</a></li><li><a href="#records-h">Records</a></li><li><a href="#offices">Offices</a></li></ul></nav>
<section aria-labelledby="executive" style="margin-bottom:40px"><h2 id="executive">Executive</h2>
<ul class="people" data-stagger>${O.executive.map(p => person(p, 'lead')).join('')}</ul>${cite(['leaders', 'rappler'])}</section>

<section aria-labelledby="council" style="margin-bottom:40px"><h2 id="council">Sangguniang Panlungsod (City Council)</h2>
<p>The Vice Mayor presides over ten elected councilors and the members who sit by law${term('exOfficio')}.</p>
<ul class="people" data-stagger>${O.council.map(([n], i) => person({ role: `Councilor ${i + 1}`, name: n })).join('')}${O.exOfficio.map(p => person(p, p.name ? '' : 'empty')).join('')}</ul>
${cite(['leaders', 'rappler', 'lgc', 'liga'])}<p class="src">Order follows the city’s listing, which matches the vote ranking.</p>
<div class="viz-card" data-reveal style="margin-top:24px">${rankTable({ id: 'votes', title: 'Votes for the ten elected councilors, May 2025', sub: 'Each voter could pick up to ten. Bars compare with the top vote-getter.', rows: O.council.map(([n, v]) => ({ label: n, v })), fmt: v => num(v), valueLabel: 'Votes', shareLabel: 'vs top', rowTitle: 'Councilor', total: O.council[0][1], totalLabel: 'Top = 100%' }).replace(/<tfoot>.*<\/tfoot>/s, '')}
<p class="src" style="margin-top:12px">Mayor: ${O.votes.mayor.map(([n, v]) => `${esc(n)} ${num(v)}`).join(' · ')} (margin ${num(O.votes.mayor[0][1] - O.votes.mayor[1][1])}). Vice Mayor: ${O.votes.viceMayor.map(([n, v]) => `${esc(n)} ${num(v)}`).join(' · ')}.${note('About these counts', 'Rappler’s partial, unofficial count with 100% of precincts reporting (15 May 2025). The COMELEC certificate of canvass is not online; official totals may differ slightly.', ['rappler'])}</p>${cite(['rappler'])}</div></section>

<section aria-labelledby="higher" style="margin-bottom:48px"><h2 id="higher">District &amp; province</h2>
<ul class="people" data-stagger>${O.higher.map(p => person(p)).join('')}</ul>${cite(['bicol2025', 'mbLagman', 'pcijCo', 'inqRosal'])}</section>

<section aria-labelledby="salaries" style="margin-bottom:48px"><h2 id="salaries">What officials are paid</h2>
<p class="prose">Government salaries are public. Each position has a salary grade${term('sg')}, and cities pay a share of the national rate set by their income class${term('lguPay')}. Tabaco has been a 3rd-class city since January 2025${term('incomeClass')}, so its ceiling is 90% of the national rate, unless the city chose to adopt the full schedule${unconfirmed('EO 64 Section 4 lets a city adopt the full national schedule if it fits its personnel-spending limit. Whether Tabaco did is not published, so we show both the 100% and the 90% rates. The 85% column is the 4th-class rate that applied before 2025.', ['eo64', 'do074', 'do074copy'], 'Which pay rate applies')}.</p>
<div class="viz-card" data-reveal>${rankTable({ id: 'sal-chart', title: 'Monthly basic salary in 2026 at the full national rate', sub: 'Step 1, before allowances and deductions. Bars compare positions.', rows: S.rows.map(r => ({ label: r.pos, v: r.nat[1], sub: `Salary grade ${r.sg}${r.title ? ' · ' + r.title : ''}` })), fmt: v => `₱${num(v)}`, valueLabel: 'Per month', shareLabel: 'vs Mayor', rowTitle: 'Position', total: S.rows[0].nat[1], totalLabel: 'Mayor = 100%' }).replace(/<tfoot>.*<\/tfoot>/s, '')}</div>
<div class="tbl-wrap" role="region" aria-labelledby="sal-cap" tabindex="0" style="margin-top:20px"><table>
<caption id="sal-cap">Monthly basic salary by year and pay rate, in pesos<small>Step 1. 100% is the national rate in EO 64; the 90% (3rd class, Tabaco’s class since 2025) and 85% (4th class, before 2025) columns are our calculation under its Section 4.</small></caption>
<thead><tr><th scope="col" rowspan="2">Position</th><th scope="col" rowspan="2" class="num">SG</th>${S.years.map(y => `<th scope="colgroup" colspan="3" class="num">${y}</th>`).join('')}</tr>
<tr>${S.years.map(() => '<th scope="col" class="num">100%</th><th scope="col" class="num">90%</th><th scope="col" class="num">85%</th>').join('')}</tr></thead>
<tbody>${S.rows.map(r => `<tr><th scope="row">${esc(r.pos)}</th><td class="num">${r.sg}</td>${r.nat.map(v => [1, 0.9, 0.85].map(k => `<td class="num">₱${num(Math.round(v * k))}</td>`).join('')).join('')}</tr>`).join('')}</tbody>
</table></div>
${cite(S.src)}</section>

<section aria-labelledby="records-h" style="margin-bottom:48px"><h2 id="records-h">What the city publishes online</h2>
<p><a class="btn small" href="/procurement/">${ico('arrow')}Open the procurement tracker</a> <a class="btn small" href="/legislative/">${ico('arrow')}Ordinances &amp; executive orders</a></p>
<p class="prose">Counts from the city’s own website, checked ${dateLong(D.CHECKED)}. The ordinance and resolution repository shows 0 documents so far.</p>
<div class="two viz-pair">
<div class="viz-card" data-reveal>${columns({ id: 'eo', title: 'Executive orders posted, by year', sub: 'Orders the Mayor issued that appear on tabacocity.com.ph', points: D.EO_BY_YEAR.map(([x, v]) => ({ x, v })), deltas: false })}${cite(['eoList'])}</div>
<div class="viz-card" data-reveal>${segBar({
      id: 'bac',
      title: 'Bids & Awards posts by type',
      extra: note(
        'About these posts',
        'Counted from the city website’s posts feed. October 2025 includes a bulk upload of older notices. Award amounts are mostly inside the PDF notices, so they are not totalled here.',
        ['bacPosts'],
      ),
      sub: `${num(BAC.posts.length)} posts, ${dateLong(BAC.posts.map(p => p.d).sort()[0])} to ${dateLong(
        BAC.posts
          .map(p => p.d)
          .sort()
          .at(-1),
      )}`,
      parts: [
        'Notice of award',
        'Request for quotation',
        'Invitation to bid',
        'Notice to proceed',
        'Other',
      ].map(name => ({ name, v: BAC.posts.filter(p => p.type === name).length })),
      fmt: v => num(v),
    })}${cite(['bacPosts'])}</div>
</div></section>

<section aria-labelledby="offices"><h2 id="offices">City offices</h2>
<p>Department heads named on the city’s own pages. The City Treasurer and some other offices still show placeholder pages. To reach an office, see the <a href="/contact/#offices">City Hall office directory</a>.</p>
<ul class="people" data-stagger>${D.HEADS.map(h => person({ role: h.office, name: h.name, note: h.role, src: h.src, info: h.info })).join('')}</ul>${cite([...new Set(D.HEADS.flatMap(h => h.src))])}</section>
</div></div>`
  );
};

// ---------- Barangays ----------
const barangays = () => {
  const B = D.BARANGAYS,
    total = B.reduce((a, b) => a + b.pop, 0);
  const top = [...B].sort((a, b) => b.pop - a.pop);
  const median = top[Math.floor(top.length / 2)].pop;
  return (
    pageHead(
      'Barangays',
      'The 47 barangays of Tabaco',
      `Population by barangay from the 2020 Census of Population and Housing${term('popcen')}. Type to find yours, or sort any column.`,
    ) +
    `<div class="sec"><div class="wrap">
<dl class="stats" style="margin-bottom:12px">
<div><dt>Barangays</dt><dd data-count="${B.length}">${B.length}</dd></div>
<div><dt>Most populous (2020)</dt><dd>${esc(top[0].name)}<small>${num(top[0].pop)} people · ${pct(top[0].pop, total)} of the city</small></dd></div>
<div><dt>Least populous (2020)</dt><dd>${esc(top.at(-1).name)}<small>${num(top.at(-1).pop)} people</small></dd></div>
<div><dt>Typical (median) barangay</dt><dd data-count="${median}">${num(median)}</dd></div>
</dl>
${cite('philatlas')}
<div class="viz-card" data-reveal>${segBar({
      id: 'brgy-top',
      title: 'How the population is spread',
      sub: `The 5 largest barangays hold ${pct(
        top.slice(0, 5).reduce((a, b) => a + b.pop, 0),
        total,
        0,
      )} of residents`,
      parts: [
        ...top.slice(0, 5).map(b => ({ name: b.name, v: b.pop })),
        { name: `Other ${B.length - 5} barangays`, v: top.slice(5).reduce((a, b) => a + b.pop, 0) },
      ],
      fmt: v => num(v),
    })}</div>
<div class="note info" style="margin:28px 0 24px">${ico('info')}<p><strong>Barangay officials:</strong> the Punong Barangays and Kagawads elected in October 2023 stay in office until the next Barangay and SK elections in <strong>November 2028</strong>${term('bske')}. A public list of Tabaco’s Punong Barangays is not yet available; <a href="/about/#help">help us add it</a>.</p></div>
<section aria-labelledby="map-h" style="margin:8px 0 32px"><h2 id="map-h" class="sr">Map of the barangays</h2>
${mapSvg({ id: 'bmap', brgys: B, title: 'Map of the 47 barangays (select one to see its row)' })}
<p class="src">Approximate boundaries, not for legal use. The table below lists every barangay on the map.</p>${cite(['brgyMap', 'osm'])}</section>
<div class="filter" data-filter="#brgy"><label for="bf">Find a barangay<input id="bf" type="search" autocomplete="off" placeholder="e.g. Tayhi"></label><output for="bf" aria-live="polite">${B.length} barangays</output></div>
${rankTable({ id: 'brgy', title: 'Barangays of Tabaco City and their population', sub: 'Select a column heading to sort. Bars compare each barangay with the largest.', rows: B.map(b => ({ label: b.name + (b.pob ? ' (Pob.)' : ''), v: b.pop, slug: b.slug, sub: `PSGC ${b.code}` })), fmt: v => num(v), valueLabel: 'Population 2020', shareLabel: 'Share of city', rowTitle: 'Barangay', sortable: true, rowAttrs: r => ` id="${r.slug}" data-s="${norm(r.label)}"` })}
${cite(['philatlas', 'citypop', 'psgcApi'])}<p class="src">“Pob.” marks a poblacion barangay, part of the town proper. The 2024 POPCEN city total is 140,779; per-barangay 2024 counts are not yet published online.</p>
</div></div>`
  );
};

const slugOf = n =>
  'place-' +
  n
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

// ---------- Budget ----------
// COA audit opinions by year, then what the city owns and owes (from COA's Annual Financial Reports).
const auditBlock = () => {
  const O = D.AUDIT_OPINIONS,
    first = O[0].y,
    last = O.at(-1).y,
    allQ = O.every(o => o.op === 'Qualified'),
    B = D.BALANCE,
    bn = v => v / 1e6,
    fmtB = v => `₱${num(v, 2)}B`,
    pdf = o => `https://audits-assets.bettergov.ph/pdfs/lgu/${o.y}_Volume_II.pdf#page=${o.page}`;
  return `<p class="prose">Every year the Commission on Audit (COA) checks the city’s financial statements and gives an opinion${term('qualified')}. ${allQ ? `From ${first} to ${last} its opinion on Tabaco was <b>Qualified</b> every year: the statements are fair except for the problems COA lists.` : ''} The problem COA raised every year was the same: the property in the city’s books does not match a physical count.</p>
<div class="tbl-wrap" role="region" aria-labelledby="aud-cap" tabindex="0" style="margin-top:16px"><table>
<caption id="aud-cap">COA audit opinion on Tabaco City, ${first}–${last}<small>From COA’s Annual Financial Report on Local Government Units, Volume II. “Reasons” is how many problems COA listed. “Property gap” is the difference between property in the books and the physical count (2017: no count was submitted). Pages are of the PDF.</small></caption>
<thead><tr><th scope="col">Year</th><th scope="col">Opinion</th><th scope="col" class="num">Reasons</th><th scope="col" class="num">Property gap</th><th scope="col">COA page</th></tr></thead>
<tbody>${[...O]
    .reverse()
    .map(
      o =>
        `<tr><th scope="row">${o.y}</th><td>${esc(o.op)}</td><td class="num">${o.reasons}</td><td class="num">${o.ppe == null ? '—' : pesoM(o.ppe)}</td><td><a href="${pdf(o)}" rel="noopener" aria-label="COA ${o.y} report, Volume II, PDF page ${o.page}">p.&nbsp;${o.page}</a></td></tr>`,
    )
    .join('')}</tbody></table></div>
${cite(['coaAfr', 'auditsBg'])}
<div class="viz-card" data-reveal style="margin-top:24px">${lineChart({
    id: 'bal',
    title: `What the city owns and owes, ${B[0][0]}–${B.at(-1)[0]}`,
    sub: 'Billions of pesos at year end, from the city’s audited financial statements',
    points: B.map(([y, a]) => ({ x: String(y), date: `${y}-12-31`, v: bn(a) })),
    second: {
      name: 'Liabilities (owes)',
      points: B.map(([y, , l]) => ({ x: String(y), date: `${y}-12-31`, v: bn(l) })),
    },
    name: 'Assets (owns)',
    fmt: fmtB,
    label: i => i === 0 || i === B.length - 1,
    xTick: i => i % 4 === 0 || i === B.length - 1,
    yLabel: 'Assets (owns)',
    extra: note(
      'About these figures',
      `Assets and liabilities from COA’s Annual Financial Reports on LGUs (Volume I), as extracted by BetterGov.ph’s Philippine Public Audits. We checked 2010, 2020, 2024 and 2025 against the COA pages; all match. 2009 comes from the comparison column of the 2010 report. Most of the assets are land, buildings and roads, whose recorded values COA could not fully confirm (see the table above). These are accounting figures, so they differ from the cash-based income and spending above.`,
      ['coaAfr', 'auditsBg'],
    ),
  })}</div>
${cite(['coaAfr', 'auditsBg'])}`;
};

const budget = () => {
  const maxI = F.income.map(r => ({
    label: r.item,
    v: r.v,
    extra: r.term ? term(r.term) : r.info ? note(r.item, r.info, F.src) : '',
    sub: r.note,
  }));
  const maxS = F.spend.map(r => ({
    label: r.item,
    v: r.v,
    extra: r.term ? term(r.term) : r.info ? note(r.item, r.info, F.src) : '',
    sub: r.note,
  }));
  const nta = (F.income[0].v / F.incomeTotal) * 100;
  return (
    pageHead(
      'Transparency',
      'Budget & spending',
      `Where Tabaco’s money came from and where it went in ${F.year}, the latest year in national government records.`,
    ) +
    `<div class="sec"><div class="wrap">
<dl class="stats">
<div><dt>Total income, ${F.year}</dt><dd>${peso(F.incomeTotal)}</dd></div>
<div><dt>Total spending, ${F.year}</dt><dd>${peso(F.spendTotal)}</dd></div>
<div><dt>From national taxes (NTA)${term('nta')}</dt><dd data-count="${nta.toFixed(1)}" data-dec="1" data-suf="%">${nta.toFixed(1)}%</dd></div>
<div><dt>Raised locally</dt><dd>${peso(F.localTotal)}<small>${pct(F.localTotal, F.incomeTotal)} of income</small></dd></div>
<div><dt>Cash at end of ${F.year}${term('cash')}</dt><dd>${peso(F.cashEnd)}<small>from ${peso(F.cashStart)} at the start</small></dd></div>
</dl>
${cite(F.src)}
<section aria-labelledby="trend-h" style="margin:40px 0 8px"><h2 id="trend-h">Income over the years</h2>
<p class="prose">Most of Tabaco’s income comes from its share of national taxes (NTA)${term('nta')}. Locally raised income rose every year from 2022 to 2025, but it is still less than a fifth of the total. In 2025, the latest actual year, the city took in ${peso(D.FIN_HISTORY.find(r => r.x === '2025').total)} and spent ${peso(D.FIN_HISTORY.find(r => r.x === '2025').spend)}.</p>
<div class="viz-card" data-reveal>${stackCols({
      id: 'fin-trend',
      title: 'Regular income by source, 2019–2027',
      sub: 'Millions of pesos. Local sources at the bottom, NTA on top. 2026 and 2027 are DBM projections.',
      series: [
        { key: 'local', name: 'Raised locally (taxes, fees, enterprises)' },
        { key: 'nta', name: 'National Tax Allotment (NTA)' },
      ],
      points: D.FIN_HISTORY,
      fmt: pesoM,
      share: { label: 'NTA share', f: p => (p.nta / (p.local + p.nta)) * 100 },
    })}
<p class="src" style="margin-top:8px">The NTA share was ${((D.FIN_HISTORY.find(r => r.x === '2019').nta / (D.FIN_HISTORY.find(r => r.x === '2019').nta + D.FIN_HISTORY.find(r => r.x === '2019').local)) * 100).toFixed(1)}% in 2019 and ${((D.FIN_HISTORY.find(r => r.x === '2025').nta / (D.FIN_HISTORY.find(r => r.x === '2025').nta + D.FIN_HISTORY.find(r => r.x === '2025').local)) * 100).toFixed(1)}% in 2025${note('How we read these figures', 'Each year is the Tabaco row of DBM’s Budget of Expenditures and Sources of Financing (BESF), Table F.13, which reproduces BLGF’s Statement of Receipts and Expenditures. “Regular income” here is local sources plus the NTA; totals in the table also include small shares from GOCCs and non-income receipts such as loans. 2020 is missing because that year’s table is a scanned image. The FY 2026 NTA was later adjusted for the 2024 census; we show DBM’s latest figure.', ['besf21', 'besf23', 'besf24', 'besf25', 'besf', 'besf27', 'besf27p', 'besf27q'])}.</p>
</div>
${cite(['besf21', 'besf23', 'besf24', 'besf25', 'besf', 'besf27', 'besf27p', 'besf27q'])}
<div class="tbl-wrap" role="region" aria-labelledby="fin-cap" tabindex="0" style="margin-top:20px"><table>
<caption id="fin-cap">Actual income and spending by year, in millions of pesos<small>From BLGF data in DBM’s BESF Table F.13. Spending includes capital outlay.</small></caption>
<thead><tr><th scope="col">Year</th><th scope="col" class="num">Total income</th><th scope="col" class="num">Raised locally</th><th scope="col" class="num">NTA</th><th scope="col" class="num">Spending</th></tr></thead>
<tbody>${D.FIN_HISTORY.filter(r => !r.missing && !r.proj)
      .map(
        r =>
          `<tr><th scope="row">${r.x}</th><td class="num">${pesoM(r.total)}</td><td class="num">${pesoM(r.local)}</td><td class="num">${pesoM(r.nta)}</td><td class="num">${pesoM(r.spend)}</td></tr>`,
      )
      .join('')}</tbody></table></div>
</section>
<h2 style="margin-top:40px">A closer look at ${F.year}</h2>
<div class="two viz-pair">
<div class="viz-card" data-reveal>${segBar({ id: 'inc', title: 'Income by source', sub: `Total ${peso(F.incomeTotal)}`, parts: INCOME_PARTS, fmt: pesoM })}</div>
<div class="viz-card" data-reveal>${segBar({ id: 'out', title: 'Spending by sector', sub: `Total ${peso(F.spendTotal)}`, parts: SPEND_PARTS, fmt: pesoM })}</div>
</div>
<div class="two" style="margin-top:32px">
<section aria-labelledby="in-h"><h2 id="in-h">Where the money came from</h2>${rankTable({ id: 'in', title: 'Receipts by source', sub: `Fiscal year ${F.year}, in millions of pesos, largest first`, rows: maxI, fmt: v => num(v, 2), total: F.incomeTotal, valueLabel: '₱ million' })}</section>
<section aria-labelledby="out-h"><h2 id="out-h">Where it went</h2>${rankTable({ id: 'spend', title: 'Expenditures by sector', sub: `Fiscal year ${F.year}, in millions of pesos, largest first`, rows: maxS, fmt: v => num(v, 2), total: F.spendTotal, valueLabel: '₱ million' })}
<p style="margin-top:16px">Income was ${peso(F.incomeTotal - F.spendTotal)} more than spending${note('Income minus spending', 'The cash balance also moves with transactions not shown in this table, like loan principal and fund transfers, so it does not change by exactly this amount.', F.src)}.</p></section>
</div>
${cite(F.src)}

<section aria-labelledby="audit-h" style="margin-top:48px"><h2 id="audit-h">What the auditors found</h2>
${auditBlock()}
<ul class="grid" data-stagger ${ul} style="margin-top:24px">${D.AUDIT.map(a => `<li class="card"><h3>${esc(a.title)}${a.check ? unconfirmed(a.check, a.src, a.title) : a.info ? note(a.title, a.info, a.src) : ''}</h3><p>${esc(a.text)}</p>${cite(a.src)}</li>`).join('')}</ul></section>

<section aria-labelledby="miss-h" style="margin-top:48px"><h2 id="miss-h">Not yet published</h2>
<div class="note">${ico('alert')}<p>We could not find Tabaco’s 2025, 2026 or 2027 approved budget (appropriation ordinance) online. The City Council is deliberating the 2027 budget as of December 2026. The city’s <a href="https://tabacocity.com.ph/transparency-coming-soon/" rel="noopener">transparency page</a> says “coming soon”. If you have a public copy, <a href="/about/#help">send it our way</a>.</p></div>
${cite(['transp', 'lbm'])}
<section aria-labelledby="news-h" style="margin-top:40px"><h2 id="news-h">What the city reports</h2>
<ul class="grid" data-stagger ${ul}><li class="card"><h3>106.86% business tax collection, FY 2025</h3><p>The city reports collecting more business tax than it targeted for 2025.</p>${cite(['btaxEff'])}</li><li class="card"><h3>Top LGU in Bicol for timely BLGF reporting</h3><p>Recognised for submitting its financial reports to the Bureau of Local Government Finance on time (November 2026).</p>${cite(['blgfTop'])}</li></ul>
<p class="src">These are the city’s own announcements.</p></section>
<p style="margin-top:16px">Also see: <a href="/government/#salaries">salaries of officials</a> · <a href="https://tabacocity.com.ph/bac-legal/" rel="noopener">Bids &amp; Awards Committee notices</a></p></section>
</div></div>`
  );
};

// ---------- City data ----------
const city = () => {
  const C = D.CITY,
    K = D.CMCI,
    S = D.STATS;
  return (
    pageHead(
      'Statistics',
      'Tabaco City statistics',
      'Population, land, the economy and how Tabaco compares with other cities.',
    ) +
    `<div class="sec"><div class="wrap">
<dl class="stats">${S.map(statTile).join('')}</dl>
${cite(['proc973', 'philatlas', 'citypop', 'rappler'])}

<div class="two viz-pair" style="margin-top:40px">
<div class="viz-card" data-reveal>${lineChart({ id: 'pop', title: 'Population by census, 1990–2024', sub: 'Up 64% since 1990; flat between 2020 and 2024', points: D.POP_HISTORY.map(p => ({ x: p.date.slice(0, 4), date: p.date, v: p.n, label: p.label })), label: i => i === 0 || i >= D.POP_HISTORY.length - 2, xLabel: 'Census', yLabel: 'Population', extra: note('Census dates', 'Points are spaced by the actual census dates, so the line shows the real pace of growth. The 2024 count is a mid-decade POPCEN; all others are full censuses.', ['citypop', 'proc973']) })}${cite(['citypop', 'proc973'])}</div>
<div class="viz-card" data-reveal>${rankMeters({ id: 'cmci', title: `Competitiveness ranking, ${K.year}`, sub: `Overall: ${K.rank} of ${K.of} component cities`, rows: K.pillars.map(([label, score, rank]) => ({ label, score, rank })), of: K.of })}
<p class="viz-more">What is this?${term('cmci')}</p>${cite(['cmci', 'cmciAbout'])}</div>
</div>

<section aria-labelledby="prof-h" style="margin-top:48px"><h2 id="prof-h">Profile</h2>
<dl class="facts">
<dt>Province</dt><dd>${C.province}, ${C.region}</dd>
<dt>District</dt><dd>${C.district}</dd>
<dt>Cityhood</dt><dd>${esc(C.cityhood)}${note('Cityhood', 'Republic Act No. 9020 converted the Municipality of Tabaco into a component city. The Senate’s record shows RA 9020 was approved on 5 March 2001. 24 March 2001 is observed as Charter Day; we found no official record of the plebiscite date.', ['ra9020', 'wiki'])}</dd>
<dt>ZIP code</dt><dd>${C.zip}</dd>
<dt>Area code</dt><dd>${C.dial}</dd>
<dt>PSGC</dt><dd>${C.psgc}${term('psgc')}</dd>
<dt>Coordinates</dt><dd>${C.coords}</dd>
<dt>Languages</dt><dd>${esc(C.languages)}${note('Languages', C.languagesNote, ['centralBikol'])}</dd>
<dt>Patron saint</dt><dd>${esc(C.patron)}</dd>
<dt>Festival</dt><dd>${esc(C.festival)}</dd>
<dt>City Hall</dt><dd>${esc(C.hall)}</dd>
</dl>
${cite(['ra9020', 'wiki', 'philatlas', 'city'])}</section>
<section aria-labelledby="hist-h" style="margin-top:48px" id="history"><h2 id="hist-h">Brief history of Tabaco</h2>
<ol class="timeline">${D.HISTORY.map(h => `<li><b>${h.y}</b><p>${esc(h.t)}${h.info ? note(`History, ${h.y}`, h.info, h.src) : ''}</p>${cite(h.src)}</li>`).join('')}</ol>
</section>
<section aria-labelledby="lore-h" style="margin-top:48px" id="lore"><h2 id="lore-h">How Tabaco got its name: the folk stories</h2>
<p class="prose">Nobody knows for sure where the name comes from. People in Tabaco tell several <i>osipon</i> (folk stories), and most of them turn on the cry <i lang="bcl">“Tabak ko!”</i>, “My bolo!”. The oldest written explanation we found says something else: tobacco. Knives and bolos still appear on the city seal as a symbol of Tabaco’s metalcraft. These are legends, not history.</p>${cite(['openInfo'])}
<ul class="lore">${D.LORE.map(l => `<li><span class="lore-k">${esc(l.by)}</span><h3>${esc(l.t)}${l.info ? note(l.t, l.info, l.src) : ''}</h3><p>${esc(l.text)}</p>${cite(l.src)}</li>`).join('')}</ul>
</section>
<section aria-labelledby="visit-h" style="margin-top:48px"><h2 id="visit-h">Places to visit</h2>
<p class="prose">Churches, the bolo-makers of Cobo, San Miguel Island, waterfalls and parks with views of Mayon: see the <a href="/tourism/">tourism page</a> for places, festivals and how to get here.</p></section>
</div></div>`
  );
};

// ---------- Tourism ----------
const tourism = () => {
  const T = D.TOURISM,
    cg = em('Philippine Coast Guard');
  return (
    pageHead(
      'Tourism',
      'Visiting Tabaco',
      'Places to see, yearly festivals and how to get here, from the city’s tourism pages and other public sources. We don’t list or rate hotels, restaurants or tours.',
    ) +
    `<div class="sec"><div class="wrap">
<nav aria-label="On this page"><ul class="chips"><li><a href="#places">Places to see</a></li><li><a href="#events">Festivals</a></li><li><a href="#getting">Getting here</a></li><li><a href="#safety">Stay safe</a></li><li><a href="#office">Tourism office</a></li></ul></nav>

<section aria-labelledby="places" style="margin:32px 0 48px"><h2 id="places">Places to see</h2>
<p class="prose">The ten places the city lists on its tourism pages, plus the San Vicente “New Road”, a local favourite. Hours and entrance fees aren’t published, so ask the <a href="#office">tourism office</a> before you go.</p>
${(() => {
  const exact = T.places.filter(p => p.at),
    approx = T.places.filter(p => !p.at && p.area),
    un = T.places.filter(p => !p.at && !p.area);
  const link = p => `<a href="#${slugOf(p.name)}">${esc(p.name)}</a>`;
  const count = c => T.places.filter(p => !c || p.cat === c).length;
  return `<div class="cat-filter" role="group" aria-label="Show places by type" data-cat-filter hidden>${[['', 'All'], ...D.TOURISM_CATS].map(([c, l]) => `<button type="button" data-cat="${c}" aria-pressed="${c ? 'false' : 'true'}">${esc(l)} <span>${count(c)}</span></button>`).join('')}<output class="sr" aria-live="polite"></output></div>
<div style="margin:12px 0 28px">${mapSvg({ id: 'tmap', brgys: D.BARANGAYS, mode: 'places', pins: T.places.map(p => ({ name: p.name, at: p.at, area: p.area, cat: p.cat, icon: p.icon, where: p.where, text: p.text, href: `#${slugOf(p.name)}` })), title: 'Where the places are' })}
<p class="src">Solid pins: exact locations from OpenStreetMap or the place’s Google Maps listing (${exact.map(link).join(', ')}). Hollow pins: we only know the barangay, so the pin sits in its middle (${approx.map(link).join(', ')}).${un.length ? ` Not on the map: ${un.map(link).join(', ')}, because we couldn’t find where it is.` : ''}</p>${cite(['osm', 'gmPunta', 'gmBeauyon', 'brgyMap'])}</div>`;
})()}
<ul class="places" data-stagger>${T.places.map(p => `<li id="${slugOf(p.name)}" data-cat="${p.cat}"><span class="ico-box">${ico(p.icon)}</span><div><h3>${esc(p.name)}${p.info ? note(p.name, p.info, p.infoSrc ? [...p.src, ...p.infoSrc] : p.src) : ''}</h3><p class="where">${ico('pin')}<span>${esc(p.where)}</span></p><p>${esc(p.text)}</p>${p.pdz ? `<p class="pdz">${ico('alert')}<span>Buang is one of the barangays with land inside Mayon’s 6-km Permanent Danger Zone. Check the <a href="/hazards/#mayon">alert level</a> before going.</span></p>` : ''}${cite(p.pdz ? [...p.src, 'phivolcsPdz'] : p.src)}</div></li>`).join('')}</ul>
</section>

<section aria-labelledby="events" style="margin-bottom:48px"><h2 id="events">Festivals</h2>
<ul class="events">${T.events.map(e => `<li><b class="when">${esc(e.when)}</b><div><h3>${esc(e.name)}</h3><p>${esc(e.text)}</p>${cite(e.src)}</div></li>`).join('')}</ul>
<p class="prose" style="margin-top:16px">Curious why the festival is named after a bolo? Read <a href="/statistics/#lore">how Tabaco got its name</a>.</p>
</section>

<section aria-labelledby="getting" style="margin-bottom:48px"><h2 id="getting">Getting here and around</h2>
<div class="two">
<div><h3>By air and land</h3><ul class="plain">
<li>The nearest airport is <strong>Bicol International Airport</strong>, about 45 to 60 minutes away by van, bus or car.</li>
<li><strong>Buses and vans</strong> run to Tabaco from Legazpi City and other cities in Luzon.</li>
<li><strong>In the city:</strong> tricycles, jeepneys, vans and padjaks.</li>
<li><strong>Best time to visit:</strong> November to May, when the weather is better for going out.</li>
</ul>${cite(['travelInfo'])}</div>
<div><h3>By sea</h3><ul class="plain">
<li><strong>Tabaco Port</strong> has regular boat trips to nearby islands, especially San Miguel Island.</li>
<li><strong>To Catanduanes:</strong> ferries to San Andres (about 3 hours, four trips a day) and to Virac. Check times and fares with the shipping lines.</li>
</ul>${cite(['travelInfo', 'ports'])}</div>
</div>
<p class="prose">Try the local food while you’re here: the city suggests Bicol Express, laing and pinangat.</p>${cite(['travelInfo'])}
</section>

<section aria-labelledby="safety" style="margin-bottom:48px"><h2 id="safety">Stay safe</h2>
<div class="note warn">${ico('alert')}<div><p><strong>Mayon Volcano:</strong> the 6-km Permanent Danger Zone is closed at every alert level. In Tabaco it includes parts of Oson, Mariroc, Comon, Magapo and Buang. See the <a href="/hazards/#mayon">alert levels</a>.</p>
<p><strong>Boats:</strong> the Coast Guard stops sea trips when there are gale warnings or storms, as it did across Albay in October 2026. Before an island trip, check the weather and ask the Coast Guard (<a href="tel:${tel(cg)}">${esc(cg)}</a>).</p>
<p><strong>In an emergency</strong> call 911 or CDRRMO at <a href="tel:${tel(em('CDRRMO'))}">${esc(em('CDRRMO'))}</a>. Save the <a href="/emergency/">offline emergency page</a> on your phone before you travel.</p></div></div>
${cite(['phivolcsPdz', 'seaSuspend'])}
</section>

<section aria-labelledby="office"><h2 id="office">Tabaco City Tourism office</h2>
<dl class="facts">
<dt>Where</dt><dd>Tabaco City Hall, Llorente St., Brgy. Quinale-Cabasan (Poblacion)</dd>
<dt>Open</dt><dd>8 AM–5 PM, Monday to Friday</dd>
<dt>Online</dt><dd><a href="https://www.facebook.com/tourismtabaco/" rel="noopener">Tabaco City Tourism on Facebook</a></dd>
</dl>
${cite(['bizTourism', 'tourismFb'])}<p class="src">The city site doesn’t publish a phone number or email for the tourism office yet; the City Hall trunk line is <a href="tel:${tel(D.OFFICES.find(o => o.name === 'City Hall trunk line').phone)}">${esc(D.OFFICES.find(o => o.name === 'City Hall trunk line').phone)}</a>.</p>
</section>
</div></div>`
  );
};

// ---------- About ----------
const about = () =>
  pageHead(
    'About',
    'About BetterTabaco',
    'A volunteer-run, open-source site that puts Tabaco City’s public information in one easy place.',
  ) +
  `<div class="sec"><div class="wrap prose">
<h2 id="disclaimer">This is not an official government website</h2>
<p>BetterTabaco is run by volunteers. It is <strong>not</strong> operated, funded, affiliated with or endorsed by the City Government of Tabaco, the Province of Albay or any national agency. Nothing here is an official notice. For official announcements and transactions, use <a href="https://tabacocity.com.ph/" rel="noopener">tabacocity.com.ph</a> or go to City Hall.</p>
<h2 id="how">How we cite</h2>
<p>Every figure has a source line under it. Where something needs explaining, there is an <span class="q-demo" aria-hidden="true">${QI}</span> button with a short note and its sources. Items we could not confirm carry an <span class="tag warn">Unconfirmed</span> tag; select it to see why. When sources disagree, the note says so and names which one we show. Information can go out of date: when it matters, call the office first.</p>

<h2 id="help">Help us fill the gaps</h2>
<p>These are public facts we could not find online yet:</p>
<ul class="gaps">${D.GAPS.map(g => `<li>${esc(g)}</li>`).join('')}</ul>
<p>If you have a public source for any of them, or spot a mistake, <a href="${REPO}/issues" rel="noopener">open an issue on GitHub</a>. Corrections need a source.</p>

<h2 id="sources">All sources</h2>
<ul>${Object.values(D.SRC)
    .map(s => `<li><a href="${s.url}" rel="noopener">${esc(s.name)}</a></li>`)
    .join('')}</ul>
<p>Last checked ${dateLong(D.CHECKED)}.</p>

<h2 id="privacy">Privacy</h2>
<p>No accounts, no forms, no cookies, no ads and no third-party fonts or embeds.</p>
<p><strong>Visit counts:</strong> to see which pages help people and improve the site, we count visits with <a href="https://www.cloudflare.com/web-analytics/" rel="noopener">Cloudflare Web Analytics</a>. It is the only outside script on the site. It uses no cookies, doesn’t follow you across other sites and doesn’t collect personal information: we see totals such as page views, the kind of device and how fast pages load. Our host, Cloudflare, adds it to each page.</p>
<p>If you choose light or dark mode, or hide the “save emergency numbers” message, that choice is saved in your own browser (<code>localStorage</code> entries called <code>mode</code> and <code>emg</code>) and never sent anywhere. So that the <a href="/emergency/">emergency page</a> opens without internet, your browser keeps a small offline copy of it (about 20 KB, using a service worker). You can remove it by clearing this site’s data in your browser settings. Our web host keeps standard server logs, such as IP addresses, for security; we do not use them to track you.</p>

<h2 id="accessibility">Accessibility</h2>
<p>We aim for <strong>WCAG 2.2 Level AA</strong>. The site works with a keyboard and screen readers, has visible focus, enough contrast in light and dark mode, large tap targets, and never relies on colour alone. Every chart has its numbers in text and a table version. Notes open with a keyboard and close with Esc. Animations are small and stop entirely if your device asks for reduced motion. Everything works without JavaScript, and pages print cleanly. If something is hard to use, <a href="${REPO}/issues" rel="noopener">tell us</a>.</p>

<h2 id="funding">Funding</h2>
<p>BetterTabaco has <strong>no funders</strong> and runs on volunteer time. We do not accept money from candidates, political parties, campaigns, or sitting elected officials of Tabaco City or their families. If that ever changes, funders will be named here.</p>

<h2 id="license">License</h2>
<p>The source code is released under the <a href="${REPO}/blob/main/LICENSE" rel="noopener">MIT License</a>. Public data belongs to its sources, listed above. The design follows the <a href="https://github.com/bettergovph/bettergov" rel="noopener">BetterGov.ph</a> design system and its <a href="https://github.com/bettergovph/kapwa" rel="noopener">Kapwa</a> tokens (CC0). The Figtree font is under the SIL Open Font License.</p>
<p>The BetterTabaco logo was made by <a href="https://github.com/juuerlrsr" rel="noopener">juuerlrsr</a>, based on the <a href="https://bettergov.ph/" rel="noopener">BetterGov.ph</a> logo. Clean SVG files: <a href="/brand/logo.svg">blue</a>, <a href="/brand/logo-white.svg">white</a> and <a href="/brand/logo-black.svg">black</a>.</p>

<h2 id="bettergov">Part of the BetterGov.ph movement</h2>
<p><a href="https://bettergov.ph/" rel="noopener">BetterGov.ph</a> is a civic-tech, open-source movement of volunteers building better government websites for Filipinos. BetterTabaco follows its <a href="https://lgu.bettergov.ph/guide" rel="noopener">Better LGU guide</a> for local portals.</p>
</div></div>`;

// ---------- Hazards ----------
const hazards = () =>
  pageHead(
    'Hazards',
    'Mayon, typhoons and evacuation',
    'Tabaco sits at the foot of Mayon Volcano and faces the Pacific typhoon belt. This page explains the official warning levels. For the <strong>current</strong> level, always check PHIVOLCS, PAGASA and CDRRMO Tabaco.',
  ) +
  `<div class="sec"><div class="wrap">
<div class="note warn" style="margin-bottom:28px">${ico('alert')}<p><strong>In an emergency, call CDRRMO Tabaco at <a href="tel:${tel(em('CDRRMO'))}">${esc(em('CDRRMO'))}</a> or 911.</strong> Latest ${D.ADVISORY.by} advisory we saw (checked ${dateLong(D.ADVISORY.checked)}): <a href="${D.ADVISORY.url}" rel="noopener">${esc(D.ADVISORY.title)}, posted ${dateLong(D.ADVISORY.date)}</a>. Levels change; this page does not update itself.</p></div>
<nav aria-label="On this page"><ul class="chips"><li><a href="#mayon">Mayon alert levels</a></li><li><a href="#typhoon">Typhoon wind signals</a></li><li><a href="#evac">Evacuation centers</a></li><li><a href="#updates">Live updates</a></li></ul></nav>

<section aria-labelledby="mayon" style="margin-bottom:48px"><h2 id="mayon">Mayon Volcano alert levels</h2>
<p class="prose">PHIVOLCS raises or lowers the alert level as the volcano changes. The <strong>6-km Permanent Danger Zone</strong> around the crater is closed to the public at every level.</p>
<div class="tbl-wrap"><table class="tbl alert-tbl"><caption class="sr">PHIVOLCS alert levels for Mayon Volcano</caption>
<thead><tr><th scope="col">Level</th><th scope="col">What it means</th><th scope="col">What to do</th></tr></thead>
<tbody>${D.ALERT_LEVELS.map(a => `<tr${a.n === D.ADVISORY.level ? ' class="now"' : ''}><th scope="row"><span class="lvl lvl-${a.n}">${a.n}</span> ${esc(a.name)}</th><td>${esc(a.means)}</td><td>${esc(a.act)}</td></tr>`).join('')}</tbody></table></div>
${cite(['phivolcsAlert'])}<p class="src">Paraphrased from PHIVOLCS. The highlighted row is the level in the last city advisory we saw, not a live reading.</p>
<div style="margin-top:28px">${mapSvg({ id: 'hmap', brgys: D.BARANGAYS, mode: 'hazard', highlight: D.PDZ_BRGYS, title: 'Tabaco barangays near Mayon’s 6-km Permanent Danger Zone' })}
<p class="src">Shaded: ${D.PDZ_BRGYS.join(', ')}, the Tabaco barangays PHIVOLCS lists with land inside the zone. Only part of each is inside. The ring is drawn 6 km from the summit and is approximate; follow CDRRMO and your barangay, not this map.</p>${cite(['phivolcsPdz', 'brgyMap', 'mayonWiki', 'osm'])}</div></section>

<section aria-labelledby="typhoon" style="margin-bottom:48px"><h2 id="typhoon">Typhoon wind signals</h2>
<p class="prose">PAGASA raises a Tropical Cyclone Wind Signal (TCWS) for an area when strong winds are expected. A higher number means stronger winds and less time to prepare. Signals can skip levels.</p>
<div class="tbl-wrap"><table class="tbl"><caption class="sr">PAGASA Tropical Cyclone Wind Signals</caption>
<thead><tr><th scope="col">Signal</th><th scope="col">Expected wind</th><th scope="col">Warning lead time</th></tr></thead>
<tbody>${D.WIND_SIGNALS.map(w => `<tr><th scope="row">Signal No. ${w.n}</th><td>${w.wind}</td><td>Up to ${w.lead} before the winds arrive</td></tr>`).join('')}</tbody></table></div>
${cite(['pagasaTcws'])}</section>

<section aria-labelledby="evac" style="margin-bottom:48px"><h2 id="evac">Evacuation centers</h2>
<p class="prose">City-owned evacuation centers listed by CDRRMO Tabaco. Where you should go depends on your barangay and the hazard, so follow CDRRMO and your barangay officials.</p>
<ul class="evac">${D.EVAC.map(e => `<li>${esc(e)}</li>`).join('')}</ul>
<p class="src" style="margin-top:10px">Source: <a href="https://tabacocity.com.ph/cdrrmo-cdu/" rel="noopener">tabacocity.com.ph — CDRRMO</a>. Checked ${dateLong(D.CHECKED)}.</p></section>

<section aria-labelledby="updates"><h2 id="updates">Live updates</h2>
<ul class="svc-grid">
<li><a class="svc-card" href="https://www.phivolcs.dost.gov.ph/" rel="noopener"><span class="ico-box">${ico('mountain')}</span><span><b>PHIVOLCS</b><small>Mayon bulletins and the current alert level</small></span></a></li>
<li><a class="svc-card" href="https://www.pagasa.dost.gov.ph/" rel="noopener"><span class="ico-box">${ico('cloud')}</span><span><b>PAGASA</b><small>Weather, typhoon bulletins and wind signals</small></span></a></li>
<li><a class="svc-card" href="${D.CHANNELS.find(c => c.name.startsWith('CDRRMO')).url}" rel="noopener"><span class="ico-box">${ico('alert')}</span><span><b>CDRRMO Tabaco</b><small>Local evacuation orders and advisories (Facebook)</small></span></a></li>
<li><a class="svc-card" href="https://tabacocity.com.ph/advisories/" rel="noopener"><span class="ico-box">${ico('info')}</span><span><b>City advisories</b><small>Class and work suspensions, Mayon advisories</small></span></a></li>
</ul></section>
</div></div>`;

// ---------- Procurement ----------
const procurement = () => {
  const P = BAC.posts,
    cnt = t => P.filter(p => p.type === t).length;
  const withAbc = P.filter(p => p.abc),
    abcSum = withAbc.reduce((a, p) => a + p.abc, 0);
  const sup = {};
  P.filter(p => p.type === 'Notice of award' && p.supplier).forEach(p => {
    const k = p.supplier
      .toUpperCase()
      .replace(/[.,]/g, '')
      .replace(/\s+/g, ' ')
      .replace(/ CORPORATION$/, ' CORP');
    sup[k] = (sup[k] || 0) + 1;
  });
  const topSup = Object.entries(sup)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 10);
  const named = P.filter(p => p.type === 'Notice of award' && p.supplier).length;
  const first = P.map(p => p.d).sort()[0],
    last = P.map(p => p.d)
      .sort()
      .at(-1);
  const types = [
    'Notice of award',
    'Request for quotation',
    'Invitation to bid',
    'Notice to proceed',
    'Other',
  ];
  return (
    pageHead(
      'Transparency',
      'Procurement tracker',
      `Every Bids &amp; Awards Committee post on the city’s website, ${dateLong(first)} to ${dateLong(last)}, in one searchable table. Data refreshed ${dateLong(BAC.fetched)}.`,
    ) +
    `<div class="sec"><div class="wrap">
<dl class="stats">
<div><dt>Posts</dt><dd>${num(P.length)}</dd></div>
<div><dt>Notices of award</dt><dd>${num(cnt('Notice of award'))}</dd></div>
<div><dt>Requests for quotation</dt><dd>${num(cnt('Request for quotation'))}</dd></div>
<div><dt>Approved budgets stated in titles${note('Approved budget', 'The Approved Budget for the Contract (ABC) is the most the city may pay. It appears in the titles of ' + withAbc.length + ' posts, mostly requests for quotation and invitations to bid. It is not the final contract price, and the same project can appear in more than one post, so this total can double-count.', ['bacApi'])}</dt><dd>₱${num(abcSum / 1e6, 1)}M</dd></div>
</dl>${cite(['bacApi', 'bacPage'])}

<div class="note info" style="margin:28px 0">${ico('info')}<p><strong>What this can and can’t tell you.</strong> Titles are typed by city staff, so we read the supplier, item and budget from them as written. Award amounts are inside the notice-of-award PDFs, which are scanned images, so they are not here yet. Supplier names appear in ${named} of ${cnt('Notice of award')} award titles; older posts name the supplier only in the PDF.</p></div>

<h2 class="sr">Procurement at a glance</h2>
<div class="two viz-pair">
<div class="viz-card" data-reveal>${segBar({ id: 'bac2', title: 'Posts by type', sub: `${num(P.length)} posts`, parts: types.map(t => ({ name: t, v: cnt(t) })), fmt: v => num(v) })}${cite(['bacApi'])}</div>
<div class="viz-card" data-reveal><h3 class="viz-t">Most frequent awardees</h3><p class="viz-s">Count of notices of award naming the supplier in the title (${named} awards)</p>
<ol class="top-sup">${topSup.map(([n, c]) => `<li><span>${esc(n)}</span><b>${c}</b></li>`).join('')}</ol>${cite(['bacApi'])}</div>
</div>

<section aria-labelledby="all-h" style="margin-top:40px"><h2 id="all-h">All posts</h2>
<div class="filter" data-filter="#bac-t" data-noun="posts"><label for="bacf">Search by item, supplier, office, PR or PhilGEPS number<input id="bacf" type="search" autocomplete="off" placeholder="e.g. medicines, laptop, Cobo, 2232"></label><output for="bacf" aria-live="polite">${num(P.length)} posts</output></div>
<div class="tbl-wrap"><table class="tbl bac" id="bac-t"><caption class="sr">Bids and Awards Committee posts</caption>
<thead><tr><th scope="col">Date</th><th scope="col">Type</th><th scope="col">Item</th><th scope="col">Supplier (as in title)</th><th scope="col" class="num">Approved budget</th><th scope="col">Links</th></tr></thead>
<tbody>${P.map(p => `<tr><td class="nowrap">${p.d}</td><td>${esc(p.type)}</td><td>${esc(p.item)}${p.pr ? `<small class="sub">PR ${esc(p.pr)}${p.philgeps ? ` · PhilGEPS ${esc(p.philgeps)}` : ''}</small>` : ''}</td><td>${p.supplier ? esc(p.supplier) : '<span class="muted">—</span>'}</td><td class="num nowrap">${p.abc ? `₱${num(p.abc, p.abc % 1 ? 2 : 0)}` : ''}</td><td class="nowrap"><a href="${esc(p.url)}" rel="noopener">Post</a>${p.pdf ? ` · <a href="${esc(p.pdf)}" rel="noopener">PDF</a>` : ''}</td></tr>`).join('')}</tbody></table></div>
${cite(['bacApi'])}<p class="src">Refreshed with <code>node scripts/fetch-bac.mjs</code>. See something wrong? <a href="${REPO}/issues/new" rel="noopener">Tell us</a>.</p></section>
</div></div>`
  );
};

// ---------- Legislative ----------
const legislative = () =>
  pageHead(
    'Legislative',
    'Ordinances, resolutions and orders',
    'Local laws are passed by the Sangguniang Panlungsod (City Council) and signed by the Mayor. Executive orders come from the Mayor alone.',
  ) +
  `<div class="sec"><div class="wrap">
<div class="two">
<div><h2>Sangguniang Panlungsod</h2><p>The City Council is presided over by the Vice Mayor and has ${D.OFFICIALS.council.length} elected councilors plus ex officio members. See <a href="/government/#council">who sits on the council</a>.</p>
<p><a class="btn small" href="https://tabacocity.com.ph/ordinances-and-resolutions/" rel="noopener">${ico('arrow')}Official ordinance &amp; resolution repository</a></p>
<p class="src">When we checked on ${dateLong(D.CHECKED)}, the city’s repository showed <strong>0</strong> published ordinances and resolutions, and no appropriation (budget) ordinance for 2025–2027 was online.</p>${cite(['city'])}</div>
<div><h2>Executive orders</h2><p>Orders issued by the City Mayor and posted on the city’s website.</p>
<p><a class="btn small" href="https://tabacocity.com.ph/executive-orders/" rel="noopener">${ico('arrow')}Official executive orders</a></p></div>
</div>
<div class="viz-card" data-reveal style="margin-top:32px;max-width:760px">${columns({ id: 'eo2', title: 'Executive orders posted, by year', sub: 'Orders that appear on tabacocity.com.ph; years with 1 or 0 likely mean the orders were not posted', points: D.EO_BY_YEAR.map(([x, v]) => ({ x, v })), deltas: false })}${cite(['eoList'])}</div>
<section style="margin-top:40px" aria-labelledby="ask-h"><h2 id="ask-h">Can’t find an ordinance?</h2>
<p class="prose">You can request a copy from the Office of the Sangguniang Panlungsod at City Hall (${esc(D.CITY.hall)}). Bring a valid ID and say which ordinance or topic you need. Send us the link if you find one online, and we’ll add it here.</p></section>
</div></div>`;

// ---------- FAQ, Terms, Sitemap ----------
const FAQ = [
  [
    'Is this the official Tabaco City website?',
    'No. BetterTabaco.org is run by volunteers and is not affiliated with the City Government. The official site is <a href="https://tabacocity.com.ph/" rel="noopener">tabacocity.com.ph</a>.',
  ],
  [
    'Can I apply for a permit or pay taxes here?',
    'No. We only point you to the right office or online service. Real property tax and business permits can be paid through the city’s <a href="https://www.filipizen.com/partners/albay_tabaco" rel="noopener">Filipizen</a> partner page.',
  ],
  [
    'Where does the information come from?',
    'From public records: the city’s website, national agencies (PSA, DBM, BLGF, COMELEC, DTI, PHIVOLCS, PAGASA) and the laws themselves. Every figure shows its source, and the full list is on the <a href="/about/#sources">About page</a>.',
  ],
  [
    'How current is it?',
    `Everything was last checked on ${dateLong(D.CHECKED)}. Live conditions such as Mayon’s alert level or a typhoon signal must always be checked with PHIVOLCS and PAGASA.`,
  ],
  [
    'What does “Unconfirmed” mean?',
    'We found the item in only one place, or the sources disagree. Tap the tag to see why and how to help confirm it.',
  ],
  [
    'I found a mistake. What do I do?',
    `Open an issue on <a href="${REPO}/issues/new" rel="noopener">GitHub</a> with a link to a public source. We correct errors as soon as we can.`,
  ],
  [
    'Do you collect my data?',
    'No. There are no cookies, analytics or forms. Your colour-mode choice is saved only in your own browser.',
  ],
  [
    'How can I help?',
    `Send sources for the <a href="/about/#help">missing items</a>, help translate into Filipino or Bikol, or contribute code on <a href="${REPO}" rel="noopener">GitHub</a>.`,
  ],
];
const faq = () =>
  pageHead(
    'Help',
    'Frequently asked questions',
    'Short answers about what BetterTabaco is and how to use it.',
  ) +
  `<div class="sec"><div class="wrap prose faq">${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${a}</p></details>`).join('')}</div></div>`;

const terms = () =>
  pageHead(
    'Legal',
    'Terms of use',
    `Plain-language terms for using BetterTabaco.org. Last updated ${dateLong(D.CHECKED)}.`,
  ) +
  `<div class="sec"><div class="wrap prose">
<h2>Not official</h2><p>BetterTabaco.org is an independent, volunteer-run guide. It is not operated by, affiliated with or endorsed by the City Government of Tabaco or any government agency. Nothing here is an official notice, decision or record.</p>
<h2>No guarantee</h2><p>We work to keep information accurate and cite a public source for every figure, but things change. Before you act on anything, especially fees, requirements, deadlines and emergency information, confirm it with the office concerned. The site is provided “as is”, without warranty.</p>
<h2>Using our content</h2><p>The site’s code is under the <a href="/about/#license">MIT License</a>. Facts and documents belong to their public sources; when you reuse them, credit the original source shown on the page.</p>
<h2>Links to other sites</h2><p>We link to government and other websites. We don’t control them and aren’t responsible for their content or privacy practices.</p>
<h2>Privacy</h2><p>No cookies, analytics or forms. See <a href="/about/#privacy">Privacy</a>.</p>
<h2>Contact</h2><p>Questions or corrections: <a href="${REPO}/issues" rel="noopener">GitHub issues</a>.</p>
</div></div>`;

const sitemap = () =>
  pageHead('Help', 'Sitemap', 'Every page on BetterTabaco.org.') +
  `<div class="sec"><div class="wrap"><ul class="svc-grid">${PAGES.filter(
    ([p]) => p !== '/sitemap/',
  )
    .map(
      ([p, t, d]) =>
        `<li><a class="svc-card" href="${p}"><span><b>${esc(t)}</b><small>${esc(d)}</small></span></a></li>`,
    )
    .join('')}
<li><a class="svc-card" href="/emergency/"><span><b>Emergency numbers (offline)</b><small>Save on your phone; works without internet</small></span></a></li><li><a class="svc-card" href="/fil/"><span><b>Filipino</b><small>Home page in Filipino</small></span></a></li><li><a class="svc-card" href="/bcl/"><span><b>Bikol</b><small>Home page in Tabaco Bikol</small></span></a></li></ul></div></div>`;

const notFound = () =>
  `<div class="sec"><div class="wrap prose"><span class="kicker">Error 404</span><h1>Page not found</h1><p>The page you’re looking for isn’t here. Try one of these:</p><ul class="chips">${NAV.map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join('')}</ul></div></div>`;

const PAGES = [
  [
    '/',
    'Home',
    'Unofficial, community-run guide to Tabaco City, Albay: services, emergency hotlines, officials, barangays, budget and city data.',
    home,
  ],
  [
    '/services/',
    'City services',
    'How to get permits, pay real property tax, request certificates and get help from Tabaco City offices.',
    services,
  ],
  [
    '/contact/',
    'Contact & hotlines',
    'Emergency hotlines, rescue, police, fire, hospital, water, power and City Hall office numbers for Tabaco City.',
    hotlines,
  ],
  [
    '/government/',
    'Government',
    'Mayor, Vice Mayor and City Council of Tabaco City for 2025–2028, plus salary grades and pay.',
    government,
  ],
  [
    '/barangays/',
    'Barangays',
    'All 47 barangays of Tabaco City with 2020 census population.',
    barangays,
  ],
  [
    '/budget/',
    'Transparency: budget & spending',
    'Tabaco City income, spending, national tax allotment and audit findings from public records.',
    budget,
  ],
  [
    '/statistics/',
    'Statistics',
    'Population, land area, households, competitiveness and profile of Tabaco City, Albay.',
    city,
  ],
  [
    '/tourism/',
    'Visiting Tabaco',
    'Places to see in Tabaco City, Albay, the Tabak Festival, how to get here by air, land and sea, and visitor safety near Mayon.',
    tourism,
  ],
  [
    '/hazards/',
    'Hazards & evacuation',
    'Mayon Volcano alert levels, typhoon wind signals and evacuation centers for Tabaco City, from PHIVOLCS, PAGASA and CDRRMO.',
    hazards,
  ],
  [
    '/procurement/',
    'Procurement tracker',
    'Searchable list of every Bids & Awards Committee post by the City Government of Tabaco: awards, quotations, bids and approved budgets.',
    procurement,
  ],
  [
    '/legislative/',
    'Legislative',
    'Ordinances, resolutions and executive orders of Tabaco City, and where to find them.',
    legislative,
  ],
  ['/faq/', 'FAQ', 'Frequently asked questions about BetterTabaco.org.', faq],
  [
    '/terms/',
    'Terms of use',
    'Terms of use for BetterTabaco.org: an unofficial, volunteer-run site; how to reuse its content and report mistakes.',
    terms,
  ],
  [
    '/sitemap/',
    'Sitemap',
    'Every page on BetterTabaco.org: city services, hotlines, government, barangays, budget, tourism and hazards.',
    sitemap,
  ],
  [
    '/about/',
    'About',
    'About BetterTabaco: disclaimer, how we cite, privacy, accessibility, funding, sources and license.',
    about,
  ],
];

// Search index: short records, normalized for word-start matching.
const searchIndex = () => {
  const r = [];
  const add = (t, k, u, extra = '') =>
    r.push({ t, k, u, s: ' ' + loose(norm(`${t} ${k} ${extra}`).replace(/[^a-z0-9]+/g, ' ')) });
  // Emergency entries first, so they top the results for emergency words.
  add(
    'Emergency numbers (works offline)',
    'Page · save on your phone',
    '/emergency/',
    'emergency sos offline save phone hotline rescue 911 cdrrmo saklolo tulong ' +
      Object.values(EMG_KW).join(' '),
  );
  const EMG_T = {
    calls: 'Call for help',
    health: 'Hospital & health',
    mayon: 'Mayon Volcano alert levels',
    typhoon: 'Typhoon wind signals',
    evac: 'Evacuation centers',
    utilities: 'Power, water & City Hall',
  };
  for (const [k, words] of Object.entries(EMG_SECTIONS))
    add(`Emergency: ${EMG_T[k]}`, 'Emergency page · works offline', `/emergency/#${k}`, words);
  for (const [u, t, d] of PAGES) add(t, 'Page', u, d);
  for (const s of D.SERVICES)
    add(s.title, `Service · ${s.office}`, `/services/#${slug(s.title)}`, s.cat);
  for (const g of Object.values(D.HOTLINES))
    for (const h of g)
      add(
        h.name,
        `Hotline · ${h.phones[0]}`,
        `/contact/#${slug(h.name)}`,
        'phone number contact call emergency ' +
          Object.entries(EMG_KW)
            .filter(([k]) => h.name.includes(k))
            .map(([, v]) => v)
            .join(' '),
      );
  for (const o of D.OFFICES)
    add(o.name, `Office · ${o.phone}`, '/contact/#offices', o.does + ' phone contact');
  for (const b of D.BARANGAYS)
    add(`Barangay ${b.name}`, `Population ${num(b.pop)} (2020)`, `/barangays/#${b.slug}`, 'brgy');
  for (const p of D.OFFICIALS.executive) add(p.name, p.role, '/government/#executive', 'official');
  D.OFFICIALS.council.forEach(([n]) =>
    add(n, 'City Councilor', '/government/#council', 'sangguniang panlungsod konsehal official'),
  );
  add('Salaries of officials', 'Transparency', '/government/#salaries', 'salary pay sweldo');
  add(`Income & spending ${F.year}`, 'Budget', '/budget/', 'budget nta tax money');
  return r;
};

// Minify what ships with esbuild. The source stays readable (Prettier); only dist/ is minified.
// No target is set, so modern syntax and CSS (light-dark(), nesting) pass through unchanged.
const minify = async (code, loader) =>
  (await transform(code, { loader, minify: true, legalComments: 'none', charset: 'utf8' })).code;

// Keep each note button on the same line as the word before it: browsers ignore the
// word joiner next to a button, so wrap "word + button" in a span that can't break.
const glueNotes = s =>
  s.replace(
    /([^\s<>]+)⁠(<button type="button" class="q"[^>]*>[\s\S]*?<\/button>)/g,
    '<span class="nb">$1$2</span>',
  );
const write = async (p, s) => {
  await mkdir(dirname(p), { recursive: true });
  await writeFile(p, p.endsWith('.html') ? glueNotes(s) : s);
};

await rm(OUT, { recursive: true, force: true });
const css = await minify(await readFile('src/assets/site.css', 'utf8'), 'css');
const js = await minify(await readFile('src/assets/site.js', 'utf8'), 'js');
CSS_URL = `/assets/site.${hash(css)}.css`;
JS_URL = `/assets/site.${hash(js)}.js`;
// Runs before paint: applies the saved colour mode, so there is no flash. site.js adds .js itself,
// so content is never hidden if that script fails to load.
HEAD_JS =
  "try{var m=localStorage.getItem('mode');if(m)document.documentElement.dataset.mode=m;if(localStorage.getItem('emg')==='0')document.documentElement.dataset.emg='0'}catch(e){}";
const HEAD_HASH = createHash('sha256').update(HEAD_JS).digest('base64');
await write(join(OUT, CSS_URL), css);
await write(join(OUT, JS_URL), js);
await mkdir(join(OUT, 'assets/fonts'), { recursive: true });
await copyFile('src/assets/fonts/figtree.woff2', join(OUT, 'assets/fonts/figtree.woff2'));
await copyFile('src/assets/fonts/OFL.txt', join(OUT, 'assets/fonts/OFL.txt'));

for (const [path, title, desc, fn] of PAGES) {
  resetIds();
  await write(join(OUT, path, 'index.html'), layout({ path, title, desc, body: fn() }));
}
for (const [code, , , href] of LANGS.slice(1)) {
  LANG = code;
  resetIds();
  await write(
    join(OUT, href, 'index.html'),
    layout({ path: href, title: 'Home', desc: L(PAGES[0][2]), body: home() }),
  );
}
LANG = 'en';
// Emergency page (offline): page, script, manifest, icons and service worker.
{
  const ejs = await minify(emergencyJs, 'js'),
    EJS_URL = `/assets/emergency.${hash(ejs)}.js`;
  await write(join(OUT, EJS_URL), ejs);
  const SRC_LIST = ['eo56', 'city', 'clinic', 'redcross', 'phivolcsAlert', 'pagasaTcws'].map(
    k => D.SRC[k],
  );
  const page = emergencyPage({
    D,
    SRC_LIST,
    BUILT: D.CHECKED,
    JS_URL: EJS_URL,
    META: (title, desc) => socialMeta({ path: EMG_PATH, title, desc, lang: 'en' }),
  });
  await write(join(OUT, EMG_PATH, 'index.html'), page);
  for (const f of ['icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'])
    await copyFile(join('src/assets/emergency', f), join(OUT, EMG_PATH, f));
  await write(
    join(OUT, EMG_PATH, 'manifest.webmanifest'),
    JSON.stringify(
      {
        name: 'Tabaco Emergency Numbers — BetterTabaco',
        short_name: 'Tabaco SOS',
        description:
          'Emergency numbers, Mayon alert levels and evacuation centers for Tabaco City. Works offline.',
        start_url: EMG_PATH,
        scope: EMG_PATH,
        display: 'standalone',
        background_color: '#ffffff',
        theme_color: '#b00020',
        lang: 'en',
        icons: [
          { src: `${EMG_PATH}icon-192.png`, sizes: '192x192', type: 'image/png' },
          { src: `${EMG_PATH}icon-512.png`, sizes: '512x512', type: 'image/png' },
          {
            src: `${EMG_PATH}icon-maskable-512.png`,
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      null,
      1,
    ),
  );
  const files = [
    EMG_PATH,
    EJS_URL,
    `${EMG_PATH}manifest.webmanifest`,
    `${EMG_PATH}icon-192.png`,
    '/favicon.svg',
  ];
  await write(join(OUT, 'sw.js'), serviceWorker(hash(page + ejs), files));
}
resetIds();
await write(
  join(OUT, '404.html'),
  layout({
    path: '/404',
    title: 'Page not found',
    desc: 'This page doesn’t exist on BetterTabaco. Find Tabaco City services, emergency hotlines and city data from the home page.',
    body: notFound(),
  }),
);
await write(join(OUT, 'search.json'), JSON.stringify(searchIndex()));
await write(join(OUT, 'favicon.svg'), FAVICON);
await copyFile('src/assets/brand/social.png', join(OUT, 'social.png'));
await copyFile('src/assets/brand/apple-touch-icon.png', join(OUT, 'apple-touch-icon.png'));
// Clean logo files for anyone to download: bettertabaco.org/brand/. Made from src/assets/brand/logo.svg.
const logoFile = (fill, note) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${LOGO_VB}">
<title>BetterTabaco logo${note}</title>
<desc>Logo by juuerlrsr (https://github.com/juuerlrsr) for BetterTabaco.org, based on the BetterGov.ph logo.</desc>
<path fill="${fill}" d="${LOGO_D}"/>
</svg>
`;
await write(join(OUT, 'brand/logo.svg'), logoFile('#0066eb', ''));
await write(
  join(OUT, 'brand/logo-white.svg'),
  logoFile('#ffffff', ' (white, for dark backgrounds)'),
);
await write(
  join(OUT, 'brand/logo-black.svg'),
  logoFile('#000000', ' (black, for one-colour print)'),
);
await write(join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
await write(
  join(OUT, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${[...PAGES.map(([p]) => p), '/fil/', '/bcl/', EMG_PATH].map(p => `<url><loc>${SITE}${p}</loc><lastmod>${D.CHECKED}</lastmod></url>`).join('')}</urlset>\n`,
);
// Cloudflare Pages / Netlify headers: strict CSP (the one inline script is allowed by hash), long cache for hashed assets.
await write(
  join(OUT, '_headers'),
  `/*
  Content-Security-Policy: default-src 'self'; script-src 'self' 'sha256-${HEAD_HASH}' https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://cloudflareinsights.com; form-action 'none'; frame-ancestors 'none'; base-uri 'none'
  Referrer-Policy: strict-origin-when-cross-origin
  X-Content-Type-Options: nosniff
  Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()
  Strict-Transport-Security: max-age=31536000
/assets/*
  Cache-Control: public, max-age=31536000, immutable
/search.json
  Cache-Control: public, max-age=3600
/sw.js
  Cache-Control: no-cache
/emergency/*
  Cache-Control: no-cache
`,
);
// Check: every source key used exists and has a real URL.
for (const [k, s] of Object.entries(D.SRC))
  if (!/^https:\/\//.test(s.url)) throw new Error(`Source ${k} has no URL`);
console.log(`Built ${PAGES.length + 1} pages → ${OUT}/  (css ${css.length} B, js ${js.length} B)`);
