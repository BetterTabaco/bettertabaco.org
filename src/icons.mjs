import { readFileSync } from 'node:fs';
// Icons: Lucide-style strokes (ISC), drawn inline so there is no icon font or extra request.
export const P = {
  phone:
    '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  alert:
    '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  store: '<path d="M3 9l1.5-5h15L21 9M3 9v11h18V9M3 9h18M9 20v-6h6v6"/>',
  fire: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3.4.4 1.5 1.4 2.9 2.5 2.9z"/>',
  home: '<path d="M3 10.5 12 3l9 7.5V21H3z"/><path d="M9 21v-7h6v7"/>',
  doc: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
  build: '<path d="M2 20h20M5 20V8l7-5 7 5v12M9 20v-5h6v5"/>',
  map: '<path d="M9 3 3 6v15l6-3 6 3 6-3V3l-6 3z"/><path d="M9 3v15M15 6v15"/>',
  id: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="11" r="2.5"/><path d="M5.5 17c.7-1.7 2-2.5 3.5-2.5s2.8.8 3.5 2.5M15 10h3M15 14h3"/>',
  pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  heart:
    '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z"/>',
  hands:
    '<path d="M11 14h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 16"/><path d="m7 20 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.8-2.8L14.4 13"/><path d="m2 15 6 6"/>',
  person: '<circle cx="12" cy="7" r="4"/><path d="M5 21a7 7 0 0 1 14 0"/>',
  access: '<circle cx="12" cy="4.5" r="2"/><path d="M5 8.5l7 1.5 7-1.5M12 10v5l-3 6M12 15l3 6"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
  folder: '<path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-6.4A8 8 0 1 1 21 12z"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/>',
  ext: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  users:
    '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
  coins:
    '<circle cx="8" cy="8" r="6"/><path d="M18.1 10.4A6 6 0 1 1 10.3 18M7 6h1v4M16.7 13.9l.7.7-2.8 2.8"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 16v-4M11 16V8M15 16v-6M19 16V5"/>',
  road: '<path d="M8.5 3 4 21M15.5 3 20 21"/><path d="M12 4v2.5M12 10.5V13M12 17v3"/>',
  church:
    '<path d="M12 2v5M9.8 4h4.4"/><path d="M4 21v-8l8-6 8 6v8z"/><path d="M10 21v-4a2 2 0 0 1 4 0v4"/>',
  landmark:
    '<path d="M2.5 9.5 12 3.5l9.5 6z"/><path d="M5 12.5v6M9.7 12.5v6M14.3 12.5v6M19 12.5v6M3 21h18"/>',
  tree: '<path d="M12 22v-5"/><path d="M12 2.5 6 10.5h3l-4 6.5h14l-4-6.5h3z"/>',
  planet:
    '<circle cx="12" cy="12" r="5"/><path d="M7.4 14.9C3.6 16.9 1.6 18.7 2.2 19.6c.9 1.5 6.3-.3 12-4.1s9.4-8.1 8.5-9.6c-.5-.9-2.8-.6-5.9.7"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
  code: '<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  anchor: '<circle cx="12" cy="5" r="3"/><path d="M12 22V8M5 12H2a10 10 0 0 0 20 0h-3"/>',
  cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.7-9h1.8a4.5 4.5 0 1 1 0 9z"/>',
  // Mayon: a near-perfect cone (slightly concave slopes, small flat crater), not a range.
  mountain: '<path d="M1.5 21Q7.6 13.5 10.7 3.5h2.6Q16.4 13.5 22.5 21Z"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
};
export const ico = (n, cls = 'ico') =>
  `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${P[n] || P.info}</svg>`;
// Mark: Mayon's cone over the sea, in a BetterGov-blue square.
// The logo (sun, Mayon and a tabak) by juuerlrsr, the project's maintainer, based on the BetterGov.ph logo. src/assets/brand/logo.svg is the one source;
// re-clean an Inkscape export with scripts/clean-logo.py. It takes the text colour (currentColor).
const LOGO_SVG = readFileSync(new URL('./assets/brand/logo.svg', import.meta.url), 'utf8');
export const LOGO_VB = LOGO_SVG.match(/viewBox="([^"]+)"/)[1];
export const LOGO_D = LOGO_SVG.match(/ d="([^"]+)"/)[1];
export const MARK = `<svg class="mark" viewBox="${LOGO_VB}" aria-hidden="true" focusable="false"><path fill="currentColor" d="${LOGO_D}"/></svg>`;
// Square version for the browser tab: the logo in white on a blue tile.
export const FAVICON = (() => {
  const [, , w, h] = LOGO_VB.split(' ').map(Number),
    W = 30,
    H = (W * h) / w;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#0066eb"/><svg x="${(32 - W) / 2}" y="${((32 - H) / 2 + 0.6).toFixed(2)}" width="${W}" height="${H.toFixed(2)}" viewBox="${LOGO_VB}"><path fill="#fff" d="${LOGO_D}"/></svg></svg>`;
})();

export const NAV = [
  ['/', 'Home'],
  ['/services/', 'Services'],
  ['/government/', 'Government'],
  ['/legislative/', 'Legislative'],
  ['/barangays/', 'Barangays'],
  ['/statistics/', 'Statistics'],
  ['/budget/', 'Transparency'],
  ['/tourism/', 'Tourism'],
  ['/hazards/', 'Hazards'],
  ['/contact/', 'Contact'],
];
