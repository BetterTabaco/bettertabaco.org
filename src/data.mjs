// BetterTabaco data. One place for every fact on the site.
// Rules: every figure has a source (`src: [keys of SRC]`). Clarifications go in `info: '...'`
// (shown in a popover). Anything we could not confirm gets `check: '<why>'` and shows as an
// "Unconfirmed" tag. Never fill a gap with a guess: leave it out and add it to GAPS.
// When you re-check facts, update CHECKED below. See CONTRIBUTING.md.

export const CHECKED = '2026-12-05';

// The latest official advisory about Mayon (or another hazard) that we have seen: the city's, or
// PHIVOLCS's when it changes the level before the city posts (`by` says which). Shown on Home,
// Contact and Hazards. `level` highlights that row in the Mayon alert-level table (null = none).
// Update all fields when the city posts a new advisory. `checked` is the last day the alert facts
// (Mayon level on PHIVOLCS, no cyclone on PAGASA, the city's latest advisory) were confirmed; it can
// move ahead of CHECKED, which covers every fact on the site.
export const ADVISORY = {
  title: 'Mayon Volcano, Alert Level 2 (Decreased Unrest), lowered from Level 3',
  by: 'PHIVOLCS',
  date: '2026-12-14',
  checked: '2026-12-14',
  level: 2,
  url: 'https://wovodat.phivolcs.dost.gov.ph/bulletin/activity-mvo?bid=15286&lang=en',
};

export const SRC = {
  city: {
    name: 'tabacocity.com.ph (City Government of Tabaco)',
    url: 'https://tabacocity.com.ph/',
  },
  centralBikol: {
    name: 'Wikipedia — Central Bikol language (dialects)',
    url: 'https://en.wikipedia.org/wiki/Central_Bikol#Dialects',
  },
  leaders: {
    name: 'tabacocity.com.ph — Accountable Leadership',
    url: 'https://tabacocity.com.ph/accountable-leadership/',
  },
  rappler: {
    name: 'Rappler 2025 election results, Tabaco City',
    url: 'https://ph.rappler.com/elections/2025/local-race/albay/tabaco-city',
  },
  philatlas: {
    name: 'PhilAtlas — Tabaco (from PSA census data)',
    url: 'https://www.philatlas.com/luzon/r05/albay/tabaco.html',
  },
  citypop: {
    name: 'City Population — Tabaco (PSA census and POPCEN)',
    url: 'https://www.citypopulation.de/en/philippines/luzon/admin/albay/050517__tabaco',
  },
  ra9020: {
    name: 'Republic Act No. 9020 (Charter of the City of Tabaco)',
    url: 'https://lawphil.net/statutes/repacts/ra2001/ra_9020_2001.html',
  },
  ra11251: {
    name: 'Republic Act No. 11251',
    url: 'https://lawphil.net/statutes/repacts/ra2019/ra_11251_2019.html',
  },
  bske: {
    name: 'GMA News — the law moving the BSKE to 2028',
    url: 'https://www.gmanetwork.com/news/topstories/nation/1003757/explainer-what-to-know-about-the-new-law-moving-the-bske-to-2028/story/',
  },
  phivolcs: {
    name: 'PHIVOLCS contact information',
    url: 'https://www.phivolcs.dost.gov.ph/announcement-phivolcs-contact-information/',
  },
  wiki: { name: 'Wikipedia — Tabaco', url: 'https://en.wikipedia.org/wiki/Tabaco' },
  travelInfo: {
    name: 'tabacocity.com.ph — Travel information',
    url: 'https://tabacocity.com.ph/travel-information/',
  },
  bizTourism: {
    name: 'tabacocity.com.ph — Business & tourism',
    url: 'https://tabacocity.com.ph/business-tourism/',
  },
  tourismFb: {
    name: 'Tabaco City Tourism (Facebook)',
    url: 'https://www.facebook.com/tourismtabaco/',
  },
  tpbTabak: {
    name: 'Tourism Promotions Board — Tabak Festival',
    url: 'https://tpb.gov.ph/?p=83922',
  },
  proc2026: {
    name: 'Proclamation No. 1286 (2026): 24 June a special day in Tabaco — Lawphil',
    url: 'https://lawphil.net/executive/proc/proc2026/proc_1286_2026.html',
  },
  tagati: {
    name: 'tabacocity.com.ph — Sangguniang Panlungsod on the Tagati Festival (2026)',
    url: 'https://tabacocity.com.ph/?p=19686',
  },
  smithBell: {
    name: 'Wikipedia — Smith, Bell and Company House',
    url: 'https://en.wikipedia.org/wiki/Smith,_Bell_and_Company_House',
  },
  planetarium: {
    name: 'Wikipedia — Mayon Planetarium and Science Park',
    url: 'https://en.wikipedia.org/wiki/Mayon_Planetarium_and_Science_Park',
  },
  sagurong2002: {
    name: 'Philstar, 17 March 2002 — BU marine protection project helps increase catch',
    url: 'https://www.philstar.com/business/agriculture/2002/03/17/154181/bu-marine-protection-project-helps-increase-catch',
  },
  hirayaRest: {
    name: 'The Manila Times, 1 August 2024 — First tourist rest area in Bicol unveiled',
    url: 'https://manilatimes.net/2024/08/01/regions/first-tourist-rest-area-in-bicol-unveiled/1961102',
  },
  coboSmiths: {
    name: 'LionhearTV, 15 December 2024 — Tabaco blacksmiths of Cobo',
    url: 'https://lionheartv.net/?p=777854',
  },
  ports: {
    name: 'Dateline Ibalon, 4 June 2025 — The ports of Tabaco, San Andres and Virac',
    url: 'https://dateline-ibalon.com/2025/06/the-ports-of-tabaco-san-andres-and-virac-maritime-gateways-in-albay-and-catanduanes/',
  },
  phivolcsPdz: {
    name: 'PHIVOLCS — Mayon activity report, 1–10 June 2023 (barangays in the 6-km danger zone)',
    url: 'https://www.phivolcs.dost.gov.ph/volcanic-activity-report-mayon-volcano-albay-province-1-10-june-2023/',
  },
  seaSuspend: {
    name: 'Daily Tribune, 21 October 2026 — Sea travel suspended in 5 Bicol provinces due to gale warning',
    url: 'https://tribune.net.ph/2026/10/21/sea-travel-suspended-in-5-bicol-provinces-due-to-gale-warning',
  },
  dohBikeLanes: {
    name: 'DOH Bicol — DOH Bicol, Tabaco City launch bike lanes, walk paths in promotion of active transport (Feb 2025)',
    url: 'https://bicol.doh.gov.ph/news-releases/doh-bicol-tabaco-city-launch-bike-lanes-walk-paths-in-promotion-of-active-transport/',
  },
  newRoadTiktok: {
    name: 'Bicol Travel Guides (TikTok) — Tabaco City Tourist Spot: San Vicente New Road',
    url: 'https://www.tiktok.com/@bicoltravelguides/video/7546090405956160789',
  },
  newRoadFood: {
    name: 'Lakwatserong Irigenyo (Facebook) — FoodTrip at New Road, San Vicente, Tabaco City',
    url: 'https://www.facebook.com/lakwatserongirigenyo/posts/foodtrip-at-new-road-san-vicente-tabaco-city-albay/1492555152224669/',
  },
  newRoadBuild: {
    name: 'Drawing is Real (Facebook) — San Vicente new road in Tabaco City',
    url: 'https://www.facebook.com/DrawingisReal/posts/san-vicente-new-road-in-tabaco-city-drawing-is-real/1164515919009615/',
  },
  gmPunta: {
    name: 'Google Maps — “Punta beach” listing, plus code CQ48+C23 Tabaco City',
    url: 'https://plus.codes/7Q55CQ48+C23',
  },
  gmBeauyon: {
    name: 'Google Maps — “BeauYon-Mayon” listing, plus code 7MR9+QGV Tabaco City (Mt Mayon Park Rd)',
    url: 'https://plus.codes/7Q557MR9+QGV',
  },
  osm: {
    name: 'OpenStreetMap — national roads and place locations (© OpenStreetMap contributors, ODbL)',
    url: 'https://www.openstreetmap.org/copyright',
  },
  brgyMap: {
    name: 'Barangay boundaries: NAMRIA and PSA via OCHA COD-AB (CC BY-IGO), as converted by faeldon/philippines-json-maps (PSGC 3Q 2026)',
    url: 'https://github.com/faeldon/philippines-json-maps',
  },
  mayonWiki: {
    name: 'Wikipedia — Mayon (summit coordinates)',
    url: 'https://en.wikipedia.org/wiki/Mayon',
  },
  sanMiguelIslandWiki: {
    name: 'Wikipedia — San Miguel Island (Philippines)',
    url: 'https://en.wikipedia.org/wiki/San_Miguel_Island_(Philippines)',
  },
  alvarezGuerra: {
    name: 'Juan Álvarez Guerra, Viajes por Filipinas: De Manila á Albay (Madrid, 1887), ch. XIII — Project Gutenberg',
    url: 'https://www.gutenberg.org/ebooks/12275',
  },
  bske23: {
    name: 'Manila Bulletin — law moving the BSKE to November 2026 (RA 12232)',
    url: 'https://mb.com.ph/2025/08/13/marcos-signs-law-postponing-bske-polls-to-nov-2026-extends-bsk-officials-term-to-4-years',
  },
  bskeSC: {
    name: 'Manila Bulletin — Supreme Court upholds the BSKE reset',
    url: 'https://mb.com.ph/2025/11/11/sc-declares-constitutional-bskes-resetting-from-dec-1-2025-to-november-2026',
  },
  bicolmail: {
    name: 'Bicol Mail — PSA 2024 POPCEN results for Albay',
    url: 'https://www.bicolmail.net/single-post/albay-population-now-close-to-1-4-million-jovellar-is-the-least-populated',
  },
  besf: {
    name: 'DBM BESF 2026, Table F.13 — Statement of Receipts and Expenditures by City, 2024 (DOF-BLGF data)',
    url: 'https://www.dbm.gov.ph/wp-content/uploads/BESF/BESF2026/F13.pdf',
  },
  lbm: {
    name: 'DBM Local Budget Memoranda (NTA allocations)',
    url: 'https://www.dbm.gov.ph/index.php/dbm-issuances/local-budget-memorandum',
  },
  lbc165: {
    name: 'DBM Local Budget Circular No. 165 (2025 salary tranche)',
    url: 'https://www.dbm.gov.ph/wp-content/uploads/Issuances/2025/Local-Budget-Circular/LOCAL-BUDGET-CIRCULAR-NO-165.pdf',
  },
  lbc172: {
    name: 'DBM Local Budget Circular No. 172 (2026 salary tranche)',
    url: 'https://www.dbm.gov.ph/wp-content/uploads/Issuances/2026/Local-Budget-Circular/LOCAL-BUDGET-CIRCULAR-NO-172-DATED-JULY-16-2026.pdf',
  },
  ra11964: {
    name: 'Republic Act No. 11964 (Automatic Income Classification of LGUs)',
    url: 'https://lawphil.net/statutes/repacts/ra2023/ra_11964_2023.html',
  },
  dilg5: { name: 'DILG Region V — Albay cities', url: 'https://region5.dilg.gov.ph/albay/cities' },
  cmci: {
    name: 'DTI Cities and Municipalities Competitiveness Index — Tabaco',
    url: 'https://cmci.dti.gov.ph/lgu-profile.php?lgu=Tabaco',
  },
  openstat: {
    name: 'PSA OpenStat (official poverty statistics)',
    url: 'https://openstat.psa.gov.ph',
  },
  bicol2025: {
    name: 'Wikipedia — 2025 local elections in the Bicol Region',
    url: 'https://en.wikipedia.org/wiki/2025_Philippine_local_elections_in_the_Bicol_Region',
  },
  substack: {
    name: 'Albay 2025 local election results and maps (independent analysis)',
    url: 'https://onedayisangbagay.substack.com/p/2025-local-elections-albay-results-maps',
  },
  vmPage: {
    name: 'tabacocity.com.ph — City Vice Mayor',
    url: 'https://tabacocity.com.ph/vice-mayor/',
  },
  mtBongao: {
    name: 'Manila Times — Bongao assumes post as acting governor of Albay (22 Oct 2024)',
    url: 'https://manilatimes.net/2024/10/22/regions/bongao-assumes-post-as-acting-governor-of-albay/1988613',
  },
  bomboBongao: {
    name: 'Bombo Radyo — Glenda Bongao sworn in as Albay governor (30 Apr 2025)',
    url: 'https://news.bomboradyo.com/glenda-bongao-sworn-in-as-first-female-albay-governor-after-lagman-dismissal',
  },
  inqRosal: {
    name: 'Inquirer — COMELEC cancels Albay governor’s COC (29 Oct 2025)',
    url: 'https://www.inquirer.net/458892/comelec-cancels-albay-govs-coc-declares-his-votes-as-stray/',
  },
  tribRosal: {
    name: 'Daily Tribune — Residents in Albay’s 3rd district told to brace for ashfall (3 Nov 2026)',
    url: 'https://tribune.net.ph/2026/11/03/residents-in-albays-3rd-district-told-to-brace-for-ashfall',
  },
  mbLagman: {
    name: 'Manila Bulletin — Bongalon concedes Albay House seat to Edcel Lagman’s daughter (13 May 2025)',
    url: 'https://mb.com.ph/2025/05/13/bongalon-concedes-albay-house-seat-to-edcel-lagmans-daughter',
  },
  pcijCo: {
    name: 'PCIJ — 2025 results in Bicol (22 May 2025)',
    url: 'https://pcij.org/2025/05/22/neophyte-shakes-up-catanduanes-politics-amid-familiar-wins-in-bicol/',
  },
  liga: {
    name: 'tabacocity.com.ph — city news, 30 September 2026 (Liga ng mga Barangay president)',
    url: 'https://tabacocity.com.ph/?p=19488',
  },
  cityAdmin: {
    name: 'tabacocity.com.ph — city news, 23 November 2026 (City Administrator)',
    url: 'https://tabacocity.com.ph/?p=22060',
  },
  cho: {
    name: 'tabacocity.com.ph — city news, 4 November 2026 (OIC City Health Officer)',
    url: 'https://tabacocity.com.ph/?p=20896',
  },
  pgCdrrmo: { name: 'tabacocity.com.ph — CDRRMO', url: 'https://tabacocity.com.ph/cdrrmo-cdu/' },
  pgCswd: { name: 'tabacocity.com.ph — CSWDO', url: 'https://tabacocity.com.ph/cswd/' },
  pgAssessor: {
    name: 'tabacocity.com.ph — City Assessor',
    url: 'https://tabacocity.com.ph/city-assessor/',
  },
  pgAccounting: {
    name: 'tabacocity.com.ph — City Accounting Office',
    url: 'https://tabacocity.com.ph/city-accounting-office/',
  },
  pgCpdo: {
    name: 'tabacocity.com.ph — City Planning and Development',
    url: 'https://tabacocity.com.ph/city-planning-and-development/',
  },
  pgHr: {
    name: 'tabacocity.com.ph — Human Resources',
    url: 'https://tabacocity.com.ph/human-resources/',
  },
  pgObo: {
    name: 'tabacocity.com.ph — City Architect / OBO',
    url: 'https://tabacocity.com.ph/architect-obo/',
  },
  pgPio: {
    name: 'tabacocity.com.ph — Public Information Office',
    url: 'https://tabacocity.com.ph/public-information-office-pio/',
  },
  pgOsca: {
    name: 'tabacocity.com.ph — Office of Senior Citizen Affairs',
    url: 'https://tabacocity.com.ph/office-of-senior-citizen-affairs/',
  },
  besf21: {
    name: 'DBM BESF 2021, Table F.13 — SRE by City, 2019 (BLGF data)',
    url: 'https://www.dbm.gov.ph/wp-content/uploads/BESF/BESF2021/F13.pdf',
  },
  besf23: {
    name: 'DBM BESF 2023, Table F.13 — SRE by City, 2021 (BLGF data)',
    url: 'https://www.dbm.gov.ph/wp-content/uploads/BESF/BESF2023/F13.pdf',
  },
  besf24: {
    name: 'DBM BESF 2024, Table F.13 — SRE by City, 2022 (BLGF data)',
    url: 'https://www.dbm.gov.ph/wp-content/uploads/BESF/BESF2024/F13.pdf',
  },
  besf25: {
    name: 'DBM BESF 2025, Table F.13 — SRE by City, 2023 (BLGF data)',
    url: 'https://www.dbm.gov.ph/wp-content/uploads/BESF/BESF2025/F13.pdf',
  },
  besf27: {
    name: 'DBM BESF 2027, Table F.13 — SRE by City, 2025 (actual, BLGF LIFT data)',
    url: 'https://www.dbm.gov.ph/wp-content/uploads/BESF/BESF2027/F13.pdf',
  },
  besf27p: {
    name: 'DBM BESF 2027, Table F.14 — SRE by City, 2026 (projected)',
    url: 'https://www.dbm.gov.ph/wp-content/uploads/BESF/BESF2027/F14.pdf',
  },
  besf27q: {
    name: 'DBM BESF 2027, Table F.15 — SRE by City, 2027 (projected)',
    url: 'https://www.dbm.gov.ph/wp-content/uploads/BESF/BESF2027/F15.pdf',
  },
  do074: {
    name: 'BLGF Memorandum Circular No. 020-2024 — DOF Department Order No. 074-2024 on LGU income reclassification',
    url: 'https://blgf.gov.ph/wp-content/uploads/2024/12/04.-BLGF-MC-No.-020.2024.pdf',
  },
  do074copy: {
    name: 'DOF Department Order No. 074-2024 with Annex A (copy hosted by WageIndicator)',
    url: 'https://wageindicator.org/media/documents/DO_074.2024_with_table.pdf',
  },
  comelecRv: {
    name: 'COMELEC — Registered voters, 2025 national and local elections (as of 23 Jan 2025)',
    url: 'https://www.comelec.gov.ph/php-tpls-attachments/2025NLE/Statistics/CONSOLIDATED_2025_Number_Of_Registered_Voters.pdf',
  },
  comelecTo: {
    name: 'COMELEC — Voter turnout by city/municipality, 2025 elections',
    url: 'https://www.comelec.gov.ph/php-tpls-attachments/2025NLE/Statistics/2025_NLE_VotersTurnoutbyCityMun_OFOV_112525.pdf',
  },
  dbmIra14: {
    name: 'DBM — CY 2014 IRA, Region V (land area and population by LGU)',
    url: 'https://www.dbm.gov.ph/wp-content/uploads/Issuances/IRA/IRA2014/PCM/RO5/RO5.pdf',
  },
  wikidata: {
    name: 'Wikidata — Tabaco (Q1706), statements citing PSA releases',
    url: 'https://www.wikidata.org/wiki/Q1706',
  },
  psaPov23: {
    name: 'PSA — 2023 city and municipal poverty estimates',
    url: 'https://psa.gov.ph/content/881-cities-and-municipalities-recorded-poverty-incidence-20-percent-or-lower-2023',
  },
  psaHh20: {
    name: 'PSA — Households and average household size, 2020 Census',
    url: 'https://psa.gov.ph/content/household-population-number-households-and-average-household-size-philippines-2020-census',
  },
  psgcApi: {
    name: 'PSGC API (open mirror of PSA codes) — Tabaco barangays',
    url: 'https://psgc.gitlab.io/api/cities/050517000/barangays/',
  },
  psaPhilsys: { name: 'PSA — PhilSys (National ID)', url: 'https://psa.gov.ph/philsys' },
  citcha: {
    name: 'Tabaco City Citizen’s Charter portal (City Hall trunk line and locals)',
    url: 'https://citcha.tabacocity.com.ph/',
  },
  advMayon: {
    name: 'tabacocity.com.ph — Advisory: Mayon Volcano Alert Level 3 (1 Dec 2026)',
    url: 'https://tabacocity.com.ph/?tabaco_advisory=mayon-volcano-alert-level-3',
  },
  eoList: {
    name: 'tabacocity.com.ph — Executive Orders (filter by year)',
    url: 'https://tabacocity.com.ph/executive-orders/',
  },
  bacPosts: {
    name: 'tabacocity.com.ph — Bids & Awards posts (WordPress posts feed)',
    url: 'https://tabacocity.com.ph/wp-json/wp/v2/posts',
  },
  attractions: {
    name: 'tabacocity.com.ph — Tourist attractions',
    url: 'https://tabacocity.com.ph/tourist-attractions/',
  },
  btaxEff: {
    name: 'tabacocity.com.ph — city news: 106.86% business tax collection efficiency, FY 2025',
    url: 'https://tabacocity.com.ph/?p=22454',
  },
  blgfTop: {
    name: 'tabacocity.com.ph — city news: top LGU in Bicol for timely BLGF reporting (25 Nov 2026)',
    url: 'https://tabacocity.com.ph/?p=22457',
  },
  rapplerCoa: {
    name: 'Rappler — COA tells Tabaco LGU to expedite titling of ₱2.4-B in unregistered lots',
    url: 'https://www.rappler.com/philippines/coa-tells-tabaco-albay-lgu-expedite-ownership-unregistered-lots-billions-pesos/',
  },
  mtRosal1: {
    name: 'Manila Times — Albay governor’s eligibility under review (8 March 2026)',
    url: 'https://www.manilatimes.net/2026/03/08/regions/albay-governors-eligibility-under-review/2295324',
  },
  mtRosal2: {
    name: 'Manila Times — court dismisses election case vs Rosal (27 September 2026)',
    url: 'https://www.manilatimes.net/2026/09/27/regions/court-dismisses-election-case-vs-rosal/2433472',
  },
  clinic: {
    name: 'ClinicFinderPH — Ziga Memorial District Hospital (third-party directory)',
    url: 'https://www.clinicfinderph.com/clinic/tabaco-dr-lorenzo-p-ziga-memorial-district-hospital',
  },
  nea: {
    name: 'NEA — ALECO to manage power distribution in Albay again',
    url: 'https://nea.gov.ph/ao39/786-aleco-invokes-the-supervisory-power-of-nea-as-it-prepares-to-manage-again-the-power-distribution-in-albay',
  },
  rpt: {
    name: 'tabacocity.com.ph — Online Realty Tax',
    url: 'https://tabacocity.com.ph/online-realty-tax/',
  },
  charter: { name: 'Tabaco City e-Citizen’s Charter', url: 'https://citcha.tabacocity.com.ph/' },
  transp: {
    name: 'tabacocity.com.ph — Transparency (coming soon)',
    url: 'https://tabacocity.com.ph/transparency-coming-soon/',
  },
  coa: {
    name: 'Commission on Audit — annual audit reports',
    url: 'https://www.coa.gov.ph/reports/annual-audit-reports/',
  },
  coaAfr: {
    name: 'COA — Annual Financial Reports on Local Government Units',
    url: 'https://www.coa.gov.ph/reports/annual-financial-reports/',
  },
  coaAfr25: {
    name: 'COA — Annual Financial Report on LGUs, CY 2025, Volume II (audit opinions), PDF page 191',
    url: 'https://audits-assets.bettergov.ph/pdfs/lgu/2025_Volume_II.pdf#page=191',
  },
  coaAfr24: {
    name: 'COA — Annual Financial Report on LGUs, CY 2024, Volume II (audit opinions), PDF page 255',
    url: 'https://audits-assets.bettergov.ph/pdfs/lgu/2024_Volume_II.pdf#page=255',
  },
  coaAfr23: {
    name: 'COA — Annual Financial Report on LGUs, CY 2023, Volume II (audit opinions), PDF page 191',
    url: 'https://audits-assets.bettergov.ph/pdfs/lgu/2023_Volume_II.pdf#page=191',
  },
  auditsBg: {
    name: 'BetterGov.ph — Philippine Public Audits: Tabaco City (COA data, 2002–2025)',
    url: 'https://audits.bettergov.ph/lgu/city-tabaco-albay',
  },
  tribune: {
    name: 'Daily Tribune — COA flags Tabaco City for unused ₱54.8M (30 June 2024)',
    url: 'https://tribune.net.ph/2024/06/30/coa-flags-tabaco-city-for-unused-p548-m-budget',
  },
  malaya: {
    name: 'Malaya Business Insight — 88 lots not registered in the city’s name',
    url: 'https://malaya.com.ph/news/tabaco-city-has-88-lots-worth-p2-4b-not-registered-in-its-name-says-coa',
  },
  // Laws and national sources (URLs confirmed in build notes; see DEVLOG).
  lgc: {
    name: 'Republic Act No. 7160 (Local Government Code of 1991)',
    url: 'https://lawphil.net/statutes/repacts/ra1991/ra_7160_1991.html',
  },
  ra11032: {
    name: 'Republic Act No. 11032 (Ease of Doing Business Act)',
    url: 'https://lawphil.net/statutes/repacts/ra2018/ra_11032_2018.html',
  },
  ios: {
    name: 'DBM Index of Occupational Services — salary grades of local elective and executive positions',
    url: 'https://www.dbm.gov.ph/wp-content/uploads/OPCCB/ios/18-ES_2006.htm',
  },
  eo64: {
    name: 'Executive Order No. 64, s. 2024 (Salary Standardization Law VI)',
    url: 'https://lawphil.net/executive/execord/eo2024/eo_64_2024.html',
  },
  eo56: {
    name: 'Executive Order No. 56, s. 2018 (Emergency 911)',
    url: 'https://lawphil.net/executive/execord/eo2018/eo_56_2018.html',
  },
  eo6: {
    name: 'Executive Order No. 6, s. 2016 (8888 Citizens’ Complaint Hotline)',
    url: 'https://lawphil.net/executive/execord/eo2016/eo_6_2016.html',
  },
  redcross: { name: 'Philippine Red Cross (hotline 143)', url: 'https://redcross.org.ph/' },
  mandanas: {
    name: 'Supreme Court, Mandanas v. Ochoa, G.R. No. 199802 (3 July 2018)',
    url: 'https://lawphil.net/judjuris/juri2018/jul2018/gr_199802_2018.html',
  },
  ra12232: {
    name: 'Republic Act No. 12232 (BSKE moved to November 2026; approved 13 August 2025)',
    url: 'https://lawphil.net/statutes/repacts/ra2025/ra_12232_2025.html',
  },
  ra12326: {
    name: 'Republic Act No. 12326 (BSKE moved to November 2028; approved 24 September 2026)',
    url: 'https://lawphil.net/statutes/repacts/ra2026/ra_12326_2026.html',
  },
  proc973: {
    name: 'Proclamation No. 973, s. 2025 (2024 POPCEN counts declared official)',
    url: 'https://lawphil.net/executive/proc/proc2025/proc_973_2025.html',
  },
  cmciAbout: { name: 'DTI — About the CMCI', url: 'https://cmci.dti.gov.ph/about-index.php' },
  phivolcsAlert: {
    name: 'PHIVOLCS — Volcano Alert Levels (Mayon, revised 14 January 2018)',
    url: 'https://www.phivolcs.dost.gov.ph/volcano-alert-levels/',
  },
  pagasaTcws: {
    name: 'PAGASA — Tropical Cyclone Wind Signal (system in use since 23 March 2022)',
    url: 'https://www.pagasa.dost.gov.ph/learning-tools/tropical-cyclone-wind-signal',
  },
  openInfo: {
    name: 'tabacocity.com.ph — Open Information: History of Tabaco',
    url: 'https://tabacocity.com.ph/open-information/',
  },
  bacApi: {
    name: 'tabacocity.com.ph — Bids & Awards Committee posts (WordPress API, category “bac”)',
    url: 'https://tabacocity.com.ph/wp-json/wp/v2/posts?categories=6',
  },
  bacPage: {
    name: 'tabacocity.com.ph — Bids & Awards Committee',
    url: 'https://tabacocity.com.ph/bac-legal/',
  },
  pagasa: {
    name: 'PAGASA — weather forecasts and typhoon bulletins',
    url: 'https://www.pagasa.dost.gov.ph/',
  },
  psgc: {
    name: 'PSA — Philippine Standard Geographic Code',
    url: 'https://psa.gov.ph/classification/psgc',
  },
  psaserbilis: {
    name: 'PSA Serbilis (official online civil registry copies)',
    url: 'https://www.psaserbilis.com.ph/',
  },
  philsys: { name: 'PSA — PhilSys (National ID)', url: 'https://psa.gov.ph/philsys' },
};

// Plain-language explanations shown in popovers. Each cites where it comes from.
export const TERMS = {
  nta: {
    t: 'National Tax Allotment (NTA)',
    d: 'The city’s automatic share of national taxes, set by the Local Government Code. In its Mandanas ruling (2018, reconsideration denied 2019), the Supreme Court struck the words “internal revenue” from that rule, so the share is now computed from all national taxes. The old name, Internal Revenue Allotment (IRA), gave way to NTA. DBM announces each LGU’s amount every year.',
    s: ['lgc', 'mandanas', 'lbm'],
  },
  sef: {
    t: 'Special Education Fund (SEF)',
    d: 'An additional 1% real property tax that cities collect on top of the basic tax. It may only be spent on public schools, through the Local School Board.',
    s: ['lgc'],
  },
  amilyar: {
    t: 'Amilyar (real property tax)',
    d: 'The yearly tax on land, buildings and machinery. The City Assessor sets the assessed value; the City Treasurer collects the tax. Tabaco accepts online payment through Filipizen.',
    s: ['lgc', 'rpt'],
  },
  boss: {
    t: 'Business One-Stop Shop (BOSS)',
    d: 'One desk at City Hall where business permit applications, payments and clearances from several offices are handled together. The Ease of Doing Business Act requires every city to have one.',
    s: ['ra11032', 'city'],
  },
  charter: {
    t: 'Citizen’s Charter',
    d: 'Every government office must publish, for each service, the requirements, fees, steps, processing time and the person responsible. If an office asks for more than its Charter says, you may complain.',
    s: ['ra11032', 'charter'],
  },
  sg: {
    t: 'Salary grade (SG)',
    d: 'The Salary Standardization Law gives every government position a grade from 1 to 33; a higher grade means higher pay. Each grade has 8 steps that rise with length of service; step 1 is the starting rate. In a component city like Tabaco, the Mayor is SG 30, the Vice Mayor SG 26, and councilors and department heads SG 25. Highly urbanized cities use higher grades.',
    s: ['eo64', 'ios'],
  },
  lguPay: {
    t: 'Why cities pay different rates',
    d: 'Section 4 of EO 64 sets LGU pay as a share of the national schedule by income class: for cities, 100% for special and 1st class, 95% for 2nd, 90% for 3rd, 85% for 4th, 80% for 5th and 75% for 6th. A city may adopt the full national schedule within its personal-services spending limit, and must apply the same schedule to all its positions.',
    s: ['eo64', 'lbc172'],
  },
  incomeClass: {
    t: 'Income class',
    d: 'LGUs are ranked by their average annual regular income under RA 11964. A 3rd-class city has ₱800 million to under ₱1 billion. DOF Department Order No. 074-2024 moved Tabaco from 4th to 3rd class, effective 1 January 2025.',
    s: ['ra11964', 'do074', 'do074copy'],
  },
  bske: {
    t: 'Barangay and SK Elections (BSKE)',
    d: 'The vote for Punong Barangays, Barangay Kagawads and Sangguniang Kabataan officials, last held in October 2023. RA 12232 moved the December 2025 vote to November 2026, and the Supreme Court upheld it. RA 12326, approved 24 September 2026, moved it again to the second Monday of November 2028, with five-year terms. Officials elected in 2023 stay in office until then.',
    s: ['ra12232', 'bskeSC', 'ra12326', 'bske'],
  },
  popcen: {
    t: 'Census vs POPCEN',
    d: 'The PSA runs a full Census of Population and Housing in years ending in 0 and a mid-decade Census of Population (POPCEN) in between. The 2024 POPCEN counted 140,779 people in Tabaco, slightly fewer than the 140,961 counted in 2020.',
    s: ['proc973', 'bicolmail', 'citypop', 'philatlas'],
  },
  psgc: {
    t: 'PSGC',
    d: 'The Philippine Standard Geographic Code: the PSA’s official code for every region, province, city, municipality and barangay. Tabaco’s 9-digit code is 050517000.',
    s: ['psgc', 'citypop'],
  },
  cmci: {
    t: 'Competitiveness Index (CMCI)',
    d: 'DTI’s yearly ranking of cities and municipalities on five pillars: economic dynamism, government efficiency, infrastructure, resiliency and innovation. Tabaco is ranked against the other component cities. Lower rank is better.',
    s: ['cmciAbout', 'cmci'],
  },
  exOfficio: {
    t: 'Council members by law',
    d: 'Besides the Vice Mayor and the elected councilors, Section 457(a) of the Local Government Code makes the president of the city chapter of the Liga ng mga Barangay and the president of the city federation of the Sangguniang Kabataan members of the Sangguniang Panlungsod, along with any sectoral representatives. Tabaco’s current holders are not published on the city website.',
    s: ['lgc', 'leaders'],
  },
  capital: {
    t: 'Capital outlay',
    d: 'Spending on things that last more than a year: buildings, roads, bridges, vehicles and equipment.',
    s: ['besf27'],
  },
  general: {
    t: 'General public services',
    d: 'The cost of running the city government itself: the Mayor’s and Vice Mayor’s offices, the City Council, treasury, assessment, accounting, budget, legal, planning and similar offices.',
    s: ['besf27'],
  },
  qualified: {
    t: 'Audit opinion',
    d: 'COA’s opinion says whether the city’s financial statements present its finances fairly. Unmodified: fair. Qualified: fair except for the problems COA lists. Adverse: not fair. Disclaimer: COA could not form an opinion. A qualified opinion is not by itself a finding of fraud or theft; it means some balances could not be relied on.',
    s: ['coaAfr'],
  },
  cash: {
    t: 'Cash balance',
    d: 'Cash at year end includes money already set aside for unfinished projects, trust funds and the disaster fund (for example, COA found ₱54.78 million of the 2023 disaster fund unspent). It is not all free to spend.',
    s: ['besf27', 'tribune'],
  },
};

export const CITY = {
  name: 'Tabaco City',
  province: 'Albay',
  region: 'Bicol Region (Region V)',
  zip: '4511',
  dial: '(052)',
  psgc: '050517000',
  district: '1st District of Albay',
  areaKm2: 117.14,
  coords: '13.3592° N, 123.7298° E',
  cityhood:
    'Republic Act No. 9020, approved 5 March 2001; ratified by plebiscite on 24 March 2001 (Charter Day)',
  languages: 'Bikol (Tabaco–Legazpi variety), Filipino, English',
  languagesNote:
    'We call it Tabaco Bikol. Linguists class it as the Tabaco–Legazpi–Sorsogon variety of Central Bikol. It differs from Naga Bikol (the usual written standard), and from the Albay Bikol languages of western Albay.',
  patron: 'St. John the Baptist — city fiesta every 24 June',
  festival:
    "Tabak Festival — 15 to 24 June, for the city's founding anniversary and the feast of St. John the Baptist (24 June). Named after the city's bolo-making tradition.",
  hall: 'City Hall, Llorente St., Brgy. Quinale Cabasan (Poblacion), Tabaco City 4511',
  hours: 'Monday to Friday, 8:00 AM to 5:00 PM',
};

// Headline numbers. `src` lists source keys; `info` is shown in a popover; `check` marks unconfirmed.
export const STATS = [
  {
    label: 'Population (2024 POPCEN)',
    n: 140779,
    src: ['proc973', 'bicolmail', 'citypop'],
    info: 'Counted by the PSA in the 2024 Census of Population (POPCEN), released July 2025. Slightly lower than the 140,961 counted in 2020.',
  },
  {
    label: 'Population (2020 Census)',
    n: 140961,
    src: ['philatlas', 'citypop'],
    info: 'From the PSA 2020 Census of Population and Housing.',
  },
  { label: 'Barangays', n: 47, src: ['philatlas'] },
  {
    label: 'Population (2015 Census)',
    n: 133868,
    src: ['philatlas'],
    info: 'From the PSA 2015 Census of Population.',
  },
  {
    label: 'Households (2020 Census)',
    n: 31415,
    src: ['wikidata', 'psaHh20'],
    info: 'From the PSA 2020 Census as recorded on Wikidata, which cites the PSA release. The 2015 Census counted 27,702 households.',
  },
  {
    label: 'Land area',
    n: 117.14,
    suf: ' km²',
    dec: 2,
    src: ['dbmIra14', 'philatlas'],
    info: 'DBM’s IRA tables and PhilAtlas both give 117.14 km². A 117.45 km² figure on Wikipedia has no official source we could find.',
  },
  {
    label: 'People per km² (2024)',
    n: 1202,
    src: ['citypop', 'philatlas'],
    info: 'Our own calculation: 140,779 people ÷ 117.14 km². PhilAtlas gives 1,203 per km² for 2020.',
  },
  {
    label: 'Registered voters (2025)',
    n: 89304,
    src: ['comelecRv', 'comelecTo'],
    info: 'COMELEC: 89,304 registered voters in 515 precincts (117 clustered) at 42 voting centers. 79,590 voted on 12 May 2025, a turnout of 89.12%.',
  },
  {
    label: 'Poverty incidence (2023)',
    n: 22.3,
    suf: '%',
    dec: 1,
    src: ['psaPov23', 'wikidata'],
    check:
      'PSA’s 2023 small-area estimate, as recorded on Wikidata with a link to the PSA release. The PSA site blocked us, so we could not read the table itself. Earlier estimates: 19.83% (2018) and 20.21% (2021).',
  },
];

// Population at each census (PSA), as listed by City Population. Dates are census reference days.
export const POP_HISTORY = [
  { date: '1990-05-01', n: 85697, label: '1990 Census' },
  { date: '2000-05-01', n: 107166, label: '2000 Census' },
  { date: '2010-05-01', n: 125083, label: '2010 Census' },
  { date: '2015-08-01', n: 133868, label: '2015 Census' },
  { date: '2020-05-01', n: 140961, label: '2020 Census' },
  { date: '2024-07-01', n: 140779, label: '2024 POPCEN' },
];

// Income by year from DBM BESF Table F.13 (BLGF Statement of Receipts and Expenditures), ₱ millions.
// Each row checked by reading the Tabaco row in the PDF. 2020 is a scanned table we could not read.
// 2026 and 2027 are DBM projections (BESF 2027 Tables F.14 and F.15), not actuals.
export const FIN_HISTORY = [
  { x: '2019', local: 129.84, nta: 543.78, total: 673.99, spend: 451.84, src: 'besf21' },
  { x: '2020', missing: true },
  { x: '2021', local: 152.08, nta: 653.81, total: 806.7, spend: 424.95, src: 'besf23' },
  { x: '2022', local: 147.38, nta: 890.92, total: 1045.39, spend: 444.75, src: 'besf24' },
  { x: '2023', local: 154.64, nta: 758.57, total: 960.52, spend: 698.78, src: 'besf25' },
  { x: '2024', local: 175.13, nta: 803.6, total: 980.12, spend: 770.39, src: 'besf' },
  { x: '2025', local: 186.63, nta: 953.32, total: 1143.12, spend: 830.87, src: 'besf27' },
  { x: '2026', local: 205.49, nta: 1077.2, proj: true, src: 'besf27p' },
  { x: '2027', local: 228.22, nta: 1192.97, proj: true, src: 'besf27q' },
];

// Cities and Municipalities Competitiveness Index 2024 (DTI), among 116 component cities.
export const CMCI = {
  year: 2024,
  rank: 53,
  of: 116,
  url: 'https://cmci.dti.gov.ph/lgu-profile.php?lgu=Tabaco',
  pillars: [
    ['Economic Dynamism', 4.1265, 61],
    ['Government Efficiency', 10.4899, 52],
    ['Infrastructure', 4.6731, 44],
    ['Resiliency', 11.6257, 38],
    ['Innovation', 7.5806, 59],
  ],
};

// Actual receipts and spending, FY 2025, in ₱ millions. DBM BESF 2027 Table F.13 (BLGF data).
// The 2024 breakdown (BESF 2026 Table F.13) is in Git history; yearly totals are in FIN_HISTORY.
export const FINANCE = {
  year: 2025,
  src: ['besf27'],
  income: [
    {
      item: 'National Tax Allotment (NTA)',
      v: 953.32,
      note: 'The city’s share of national taxes',
      term: 'nta',
    },
    { item: 'Business tax', v: 61.84 },
    { item: 'Economic enterprises', v: 30.86 },
    { item: 'Real property tax — Special Education Fund', v: 27.75, term: 'sef' },
    { item: 'Service and user charges', v: 25.12 },
    { item: 'Real property tax — basic', v: 19.43, term: 'amilyar' },
    { item: 'Regulatory fees', v: 13.65 },
    { item: 'Other taxes', v: 5.85 },
    { item: 'Non-income receipts', v: 2.14 },
    { item: 'Other non-tax income', v: 2.13 },
    { item: 'Share from GOCCs', v: 0.75 },
    { item: 'Grants and donations', v: 0.28 },
  ],
  incomeTotal: 1143.12,
  localTotal: 186.63,
  spend: [
    { item: 'General public services', v: 352.61, term: 'general' },
    { item: 'Capital outlay', v: 182.32, term: 'capital' },
    { item: 'Social services', v: 121.28 },
    { item: 'Economic services', v: 114.5 },
    {
      item: 'Special Education Fund (public schools)',
      v: 23.81,
      info: 'The Special Education Fund comes from an extra 1% property tax and may only be spent on public schools. DBM’s 2025 table lists this spending in its own column. Its 2024 table had no such column, so compare social services across years with care.',
    },
    {
      item: 'Debt service (interest)',
      v: 20.36,
      info: 'Interest paid on the city’s loans. Repayments of the loan principal are not part of this table (none were recorded for 2025).',
    },
    {
      item: 'Other non-operating spending',
      v: 15.99,
      info: 'DBM lists this as “other non-operating expenditures” and does not break it down.',
    },
  ],
  spendTotal: 830.87,
  cashStart: 1341.48,
  cashEnd: 1380.16,
};

export const AUDIT = [
  {
    title: 'COA 2025 audit: property records don’t match the count',
    text: 'City property on the books differed from the physical count by ₱406.45 million, because the city could not count all its property or validate its land records. Items worth ₱42.11 million that no longer exist were still on the books.',
    src: ['coaAfr25'],
  },
  {
    title: 'COA 2024 audit: property and tax records',
    text: 'Property on the books differed from the physical count by ₱741.32 million and was overstated by ₱111.69 million. Real property tax receivables were unreliable: ₱39.47 million of 2023 advance payments were not applied, and ₱44.87 million did not match the city’s tax system (eTRACS).',
    src: ['coaAfr24'],
  },
  {
    title: 'COA 2023 audit: disaster fund under-used',
    text: 'Of a ₱109.07 million Local Disaster Risk Reduction and Management Fund, ₱54.29 million was used, leaving ₱54.78 million unspent.',
    src: ['tribune', 'coa'],
  },
  {
    title: 'COA 2023 audit: 88 lots not titled to the city',
    text: 'COA flagged 88 lots worth ₱2.418 billion that are not registered in the city’s name, and 76 more lots worth ₱199.3 million not recorded in the city’s books.',
    src: ['rapplerCoa', 'malaya', 'coa', 'coaAfr23'],
    info: 'The 76 unrecorded lots (₱199,335,047) are in COA’s 2023 Annual Financial Report, Volume II. The 88 untitled lots (₱2.418 billion) come from the city’s own 2023 audit report as quoted by both news reports; we read those through search summaries, as the COA site blocks automated access.',
  },
];

// COA's audit opinion on the city's financial statements, by year, from the "Reasons for opinion other than
// Unmodified" table in Volume II of COA's Annual Financial Report on LGUs. Each row was checked against an
// image of the PDF page (the text layer misaligns columns). reasons = bullets COA listed; ppe = the gap
// between property on the books and the physical count, in ₱ millions (2017: no count was submitted).
// Before 2017 the reports are laid out differently and were not checked.
export const AUDIT_OPINIONS = [
  { y: 2017, op: 'Qualified', reasons: 3, ppe: null, page: 229 },
  { y: 2018, op: 'Qualified', reasons: 3, ppe: 76.29, page: 198 },
  { y: 2019, op: 'Qualified', reasons: 3, ppe: 425.27, page: 206 },
  { y: 2020, op: 'Qualified', reasons: 6, ppe: 245.99, page: 294 },
  { y: 2021, op: 'Qualified', reasons: 4, ppe: 383.79, page: 225 },
  { y: 2022, op: 'Qualified', reasons: 5, ppe: 352.68, page: 202 },
  { y: 2023, op: 'Qualified', reasons: 4, ppe: 132.04, page: 191 },
  { y: 2024, op: 'Qualified', reasons: 2, ppe: 741.32, page: 255 },
  { y: 2025, op: 'Qualified', reasons: 2, ppe: 406.45, page: 191 },
];

// What the city owns and owes at year end: [year, assets, liabilities] in ₱ thousands, from COA's Annual
// Financial Reports on LGUs (Volume I, "Financial Profile – Cities"), as extracted by BetterGov.ph's
// Philippine Public Audits. We checked 2010, 2020, 2024 and 2025 against the PDF pages: all match.
// 2009 is the comparison column of the 2010 report (the dataset has no 2009 row).
export const BALANCE = [
  [2002, 174684, 21062],
  [2003, 322115, 135703],
  [2004, 458649, 234620],
  [2005, 488310, 193155],
  [2006, 506189, 169490],
  [2007, 617516, 192772],
  [2008, 811637, 308846],
  [2009, 887485, 257939],
  [2010, 1027071, 230671],
  [2011, 1186317, 286178],
  [2012, 1171635, 228746],
  [2013, 1195577, 194685],
  [2014, 1167719, 130986],
  [2015, 1377446, 273199],
  [2016, 1537693, 312021],
  [2017, 1743701, 338042],
  [2018, 1918906, 289105],
  [2019, 2181739, 369340],
  [2020, 2691765, 653742],
  [2021, 3069855, 652287],
  [2022, 3518729, 459648],
  [2023, 3973304, 708418],
  [2024, 4360287, 896584],
  [2025, 4609527, 873260],
];

// Salary Standardization Law VI (EO 64 s. 2024). Monthly basic salary, step 1, in pesos.
// LGUs pay a share of the national schedule by income class (DBM LBC 165 and 172):
// 3rd-class city 90%, 4th-class city 85%, or up to 100% if within the personnel-spending cap.
// National step-1 monthly rates from EO 64 s. 2024, Section 3 (checked against the text on lawphil).
// Grades are the component-city grades in DBM's Index of Occupational Services (higher grades apply
// only to highly urbanized cities). LGU rates = national rate × class share (EO 64 Section 4); the
// build computes the 90% and 85% columns and labels them as our calculation.
export const SALARY = {
  src: ['eo64', 'ios', 'lbc172'],
  years: [2025, 2026, 2027],
  rows: [
    { pos: 'City Mayor', sg: 30, nat: [203200, 210718, 218237] },
    { pos: 'City Vice Mayor', sg: 26, title: 'Vice Mayor I', nat: [126252, 131807, 137362] },
    {
      pos: 'Sangguniang Panlungsod Member',
      sg: 25,
      title: 'Member I',
      nat: [111727, 116643, 121559],
    },
    { pos: 'City Department Head', sg: 25, title: 'Head I', nat: [111727, 116643, 121559] },
  ],
};

// Elected 12 May 2025, term 30 June 2025 to 30 June 2028.
export const OFFICIALS = {
  executive: [
    {
      role: 'City Mayor',
      name: 'Reynaldo “Rey” B. Bragais',
      party: 'Lakas–CMD',
      sg: 30,
      src: ['leaders', 'rappler'],
      contact: {
        phone: '0917 538 2852',
        email: 'citymayorsofficetabaco@gmail.com',
        fb: 'https://www.facebook.com/reybbragais',
      },
    },
    {
      role: 'City Vice Mayor',
      name: 'Glenda Ong Bongao',
      party: 'Liberal',
      sg: 26,
      note: 'Presiding officer of the Sangguniang Panlungsod',
      src: ['leaders', 'vmPage', 'rappler', 'lgc', 'mtBongao', 'bomboBongao'],
      info: 'Before the 2025 election she was Vice Governor of Albay. She became acting governor in October 2024 when Gov. Edcel Greco Lagman was suspended, and was sworn in as governor after his dismissal in April 2025, serving until 30 June 2025.',
    },
  ],
  // Votes: Rappler partial/unofficial count with 100% of precincts reporting (15 May 2025).
  council: [
    ['Salvacion “Salve” Balingbing', 35610],
    ['Luis Renir Burce', 33996],
    ['Ramboy B. Dyangko', 32402],
    ['Arnold Yob Onrubia', 29509],
    ['Preciocisima “Insit” Tanggo', 26966],
    ['Noel Bonaobra', 26241],
    ['Nestor San Pablo', 25460],
    ['Dionisio Ragodon Jr.', 24550],
    ['Lourdes “Oden” Belangel-Berces', 20379],
    ['Roy Bon', 19941],
  ],
  votes: {
    mayor: [
      ['Reynaldo “Rey” B. Bragais', 29498],
      ['Alex Burce', 28767],
    ],
    viceMayor: [
      ['Glenda Ong Bongao', 37183],
      ['Vic Ziga Jr.', 35229],
    ],
  },
  // Members who sit by law. The SK Federation President is not yet published.
  exOfficio: [
    { role: 'Liga ng mga Barangay (ABC) President', name: 'Rogelio Burce III', src: ['liga'] },
    { role: 'SK Federation President', name: null },
  ],
  higher: [
    {
      role: 'Representative, 1st District of Albay',
      name: 'Cielo Krisel Lagman',
      note: 'Former Mayor of Tabaco',
      src: ['bicol2025', 'mbLagman'],
    },
    {
      role: 'Governor of Albay',
      name: 'Noel E. Rosal',
      src: ['bicol2025', 'inqRosal', 'mtRosal1', 'mtRosal2', 'tribRosal'],
      info: 'Elected in May 2025 and proclaimed governor; news reports through November 2026 still call him governor. In October 2025 a COMELEC division cancelled his certificate of candidacy over an earlier Ombudsman case; he appealed to the COMELEC en banc, and the DILG said in March 2026 it would review his eligibility. No final ruling removing him has been reported.',
    },
    { role: 'Vice Governor of Albay', name: 'Farida “Diday” Co', src: ['bicol2025', 'pcijCo'] },
  ],
};

// 2020 Census population per barangay (PSA, via PhilAtlas). 47 barangays.
// 10-digit PSGC codes (psgc.gitlab.io mirror of PSA). (Pob.) = poblacion, the town proper.
const PSGC = {
  Agnas: '0500517001',
  Bacolod: '0500517002',
  Bangkilingan: '0500517003',
  Bantayan: '0500517004',
  Baranghawon: '0500517005',
  Basagan: '0500517006',
  Basud: '0500517007',
  Bogñabong: '0500517008',
  Bombon: '0500517009',
  Bonot: '0500517010',
  'San Isidro': '0500517011',
  Buang: '0500517012',
  Buhian: '0500517013',
  Cabagñan: '0500517014',
  Cobo: '0500517015',
  Comon: '0500517016',
  Cormidal: '0500517017',
  'Divino Rostro': '0500517018',
  Fatima: '0500517019',
  Guinobat: '0500517020',
  Hacienda: '0500517021',
  Magapo: '0500517022',
  Mariroc: '0500517023',
  Matagbac: '0500517024',
  Oras: '0500517025',
  Oson: '0500517026',
  Panal: '0500517027',
  Pawa: '0500517029',
  Pinagbobong: '0500517030',
  'Quinale Cabasan': '0500517031',
  Quinastillojan: '0500517032',
  Rawis: '0500517033',
  Sagurong: '0500517034',
  Salvacion: '0500517035',
  'San Antonio': '0500517036',
  'San Carlos': '0500517037',
  'San Juan': '0500517038',
  'San Lorenzo': '0500517039',
  'San Ramon': '0500517040',
  'San Roque': '0500517041',
  'San Vicente': '0500517042',
  'Santo Cristo': '0500517044',
  'Sua-Igot': '0500517045',
  Tabiguian: '0500517046',
  Tagas: '0500517048',
  Tayhi: '0500517049',
  Visita: '0500517050',
};
const POB = new Set([
  'Basud',
  'Bombon',
  'Divino Rostro',
  'Quinale Cabasan',
  'San Juan',
  'Santo Cristo',
  'Tayhi',
]);
export const BARANGAYS = [
  ['Agnas', 1455],
  ['Bacolod', 1949],
  ['Bangkilingan', 4829],
  ['Bantayan', 1632],
  ['Baranghawon', 4787],
  ['Basagan', 1301],
  ['Basud', 2688],
  ['Bogñabong', 3208],
  ['Bombon', 1539],
  ['Bonot', 1304],
  ['Buang', 3442],
  ['Buhian', 1546],
  ['Cabagñan', 2568],
  ['Cobo', 3439],
  ['Comon', 2730],
  ['Cormidal', 1878],
  ['Divino Rostro', 1223],
  ['Fatima', 4350],
  ['Guinobat', 2143],
  ['Hacienda', 6074],
  ['Magapo', 1055],
  ['Mariroc', 5792],
  ['Matagbac', 5409],
  ['Oras', 1127],
  ['Oson', 1262],
  ['Panal', 3505],
  ['Pawa', 4505],
  ['Pinagbobong', 3300],
  ['Quinale Cabasan', 1397],
  ['Quinastillojan', 1909],
  ['Rawis', 1609],
  ['Sagurong', 3252],
  ['Salvacion', 3842],
  ['San Antonio', 4891],
  ['San Carlos', 4212],
  ['San Isidro', 1266],
  ['San Juan', 1325],
  ['San Lorenzo', 8117],
  ['San Ramon', 3214],
  ['San Roque', 5344],
  ['San Vicente', 4670],
  ['Santo Cristo', 5544],
  ['Sua-Igot', 1415],
  ['Tabiguian', 1620],
  ['Tagas', 2233],
  ['Tayhi', 3482],
  ['Visita', 1579],
].map(([name, pop]) => ({
  name,
  pop,
  code: PSGC[name],
  pob: POB.has(name),
  slug: name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-'),
}));

// Contact directory. `tel` values are dialable; `check` marks third-party numbers.
export const HOTLINES = {
  emergency: [
    {
      name: 'National Emergency Hotline',
      phones: ['911'],
      note: 'Police, fire and medical emergencies, nationwide',
      src: ['eo56'],
      info: 'Emergency 911 replaced Patrol 117 as the single nationwide emergency number under Executive Order No. 56 (2018).',
    },
    {
      name: 'CDRRMO Tabaco (Rescue & Disaster)',
      phones: ['0995 290 5288', '0939 782 9833', '0909 224 5858', '0999 475 8582'],
      email: 'cdrrmo_tabacocity@yahoo.com',
      where: 'Brgy. Pawa',
      src: 'city',
    },
    { name: 'PNP Tabaco City Police Station', phones: ['0998 598 5930'], src: 'city' },
    {
      name: 'BFP Tabaco City Fire Station',
      phones: ['0939 915 1789', '0917 860 0123'],
      src: 'city',
    },
    {
      name: 'Philippine Coast Guard — Tabaco Sub-Station',
      phones: ['0927 670 1530'],
      note: 'PCG Station Albay: 0927 564 0600',
      src: 'city',
    },
    {
      name: 'Public Safety Office',
      phones: ['0995 530 5726'],
      email: 'publicsafetyoffice1@gmail.com',
      src: 'city',
    },
  ],
  health: [
    {
      name: 'Dr. Lorenzo P. Ziga Memorial District Hospital',
      phones: ['(052) 732 7308', '0917 168 4337'],
      where: 'Karangahan Blvd., Brgy. Panal',
      src: ['clinic', 'ra11251'],
      info: 'A district hospital raised to 250 beds by Republic Act No. 11251 (2019).',
      check:
        'These numbers come from a third-party directory, not from the hospital or the city. Call 911 in an emergency.',
    },
    {
      name: 'City Health Office — Sanitation Unit',
      phones: ['0997 655 8682'],
      email: 'chutabaco.4511@gmail.com',
      where: 'CHO Bldg., Ruivivar St., Brgy. Tayhi',
      src: 'city',
    },
  ],
  utilities: [
    {
      name: 'Tabaco City Water District',
      phones: ['0917 189 7179'],
      note: 'Complaints: 0945 296 2635 / 0929 503 7831',
      email: 'tabacocitywater@yahoo.com',
      src: 'city',
    },
    {
      name: 'ALECO (Albay Electric Cooperative)',
      phones: ['0908 677 3393', '0924 339 8581'],
      email: 'aleco.cares@gmail.com',
      src: ['city', 'nea'],
      info: 'ALECO members voted in 2022 to end the concession of the private operator APEC, and ALECO took back power distribution in Albay. The city directory lists ALECO as the provider.',
    },
  ],
  national: [
    {
      name: '8888 Citizens’ Complaint Hotline',
      phones: ['8888'],
      note: 'Complaints about any government office or service',
      src: ['eo6'],
    },
    { name: 'Philippine Red Cross', phones: ['143'], note: 'Emergency hotline', src: ['redcross'] },
    {
      name: 'PHIVOLCS (Mayon Volcano bulletins)',
      phones: ['(02) 8426 1468'],
      note: 'Trunk line 8426-1468 to 79, local 310/311',
      url: 'https://www.phivolcs.dost.gov.ph/',
      src: 'phivolcs',
    },
  ],
};

// City offices. Contacts as listed in the city website's office directory.
// Department heads as named on tabacocity.com.ph (pages and posts dated Oct–Nov 2026).
export const HEADS = [
  { office: 'City Administrator', name: 'Amy Ilagan', src: ['cityAdmin'] },
  {
    office: 'City Health Office',
    role: 'OIC City Health Officer',
    name: 'Dr. Liezel Cuales-Duncan',
    src: ['cho'],
  },
  { office: 'CDRRMO', role: 'Head', name: 'Gelacio M. Molato Jr.', src: ['pgCdrrmo'] },
  {
    office: 'City Social Welfare and Development Office',
    role: 'City Social Welfare and Development Officer',
    name: 'Jennifer R. Mayo',
    src: ['pgCswd'],
  },
  {
    office: 'City Assessor’s Office',
    role: 'Office Head',
    name: 'Tirso L. Balasta Jr.',
    src: ['pgAssessor'],
  },
  {
    office: 'City Accounting Office',
    role: 'City Accountant',
    name: 'Evangelina S. Borito',
    src: ['pgAccounting'],
  },
  {
    office: 'City Planning and Development Office',
    role: 'Department Head',
    name: 'Engr./EnP. Myla B. Broncano',
    src: ['pgCpdo', 'liga'],
    info: 'The office page calls her Department Head; a 30 September 2026 city post calls her CPDO Coordinator.',
  },
  {
    office: 'Human Resource Management Office',
    role: 'OIC',
    name: 'Ma. Teresita B. Riosa',
    src: ['pgHr'],
  },
  {
    office: 'City Architect / Office of the Building Official',
    role: 'City Architect and OIC Building Official',
    name: 'Ar. Franco B. Bite',
    src: ['pgObo'],
  },
  { office: 'Public Information Office', role: 'OIC', name: 'Kirby L. Bragais', src: ['pgPio'] },
  {
    office: 'Office of Senior Citizen Affairs',
    role: 'Head',
    name: 'Jean B. Miraflores',
    src: ['pgOsca'],
  },
];

export const OFFICES = [
  {
    name: 'City Hall trunk line',
    phone: '(052) 732 7527',
    does: 'Mayor’s Office local 3031, 3036 or 3039; CSWD local 3083; Radio Room on the main line',
    src: ['citcha'],
  },
  {
    name: 'Office of the City Mayor',
    phone: '0917 538 2852',
    email: 'citymayorsofficetabaco@gmail.com',
    does: 'Feedback and complaints',
  },
  {
    name: 'Business Permits & Licensing Unit (BPLU)',
    phone: '0999 458 8789',
    email: 'tabacobplu@gmail.com',
    does: 'Business permits and licences',
  },
  {
    name: 'City Treasurer’s Office',
    phone: '0926 656 2825',
    email: 'ctolgutabaco@gmail.com',
    does: 'Business taxes and fees; real property tax (Land Tax Division)',
  },
  {
    name: 'City Assessor’s Office',
    phone: '0929 461 3222',
    email: 'lgutabaco.cityassessorsoffice@gmail.com',
    does: 'Property assessment and tax declarations',
  },
  {
    name: 'City Architect / Office of the Building Official',
    phone: '0969 267 7128',
    email: 'cityarchitectlbo.tabaco@gmail.com',
    does: 'Building permits',
    where: '4/F City Hall Annex',
  },
  { name: 'City Engineering Office', phone: '0918 229 3563', does: 'Engineering and public works' },
  {
    name: 'City Planning & Development Office',
    phone: '0906 302 6423',
    email: 'tabacocity_cpdo@yahoo.com',
    does: 'Zoning and land use',
  },
  {
    name: 'City Environment & Natural Resources Office',
    phone: '0921 403 8993',
    email: 'tabacocenro@gmail.com',
    does: 'Environmental clearances',
    where: '2/F Presidencia Bldg.',
  },
  {
    name: 'Economic Enterprise Management Unit',
    phone: '0927 214 4939',
    email: 'tabacocityeemu@gmail.com',
    does: 'City economic enterprises',
  },
  {
    name: 'City Health Office — Sanitation',
    phone: '0997 655 8682',
    email: 'chutabaco.4511@gmail.com',
    does: 'Sanitary permits',
  },
];

// Services: what you need, where to go, and the online link if one exists.
// `url` only when the city or a national agency runs it.
export const SERVICES = [
  {
    cat: 'Business',
    icon: 'store',
    title: 'Business permit',
    office: 'Business One-Stop Shop (BOSS), City Hall',
    term: 'boss',
    url: 'https://www.filipizen.com/partners/albay_tabaco',
    online: 'Filipizen — Tabaco',
    phone: '0999 458 8789',
  },
  {
    cat: 'Business',
    icon: 'fire',
    title: 'Fire safety inspection certificate',
    office: 'BFP Tabaco',
    url: 'https://fsis.e-bfp.com/',
    online: 'BFP FSIS',
    phone: '0939 915 1789',
  },
  {
    cat: 'Property',
    icon: 'home',
    title: 'Pay real property tax (amilyar)',
    office: 'City Treasurer — Land Tax Division',
    url: 'https://www.filipizen.com/partners/albay_tabaco/rptis/billing',
    online: 'Pay online',
    phone: '0926 656 2825',
    term: 'amilyar',
    src: ['rpt'],
    bring:
      'Last RPT receipt or tax declaration. Representatives: authorization letter or SPA and a valid ID.',
  },
  {
    cat: 'Property',
    icon: 'doc',
    title: 'Tax declaration & property assessment',
    office: 'City Assessor’s Office',
    phone: '0929 461 3222',
  },
  {
    cat: 'Property',
    icon: 'build',
    title: 'Building permit',
    office: 'Office of the Building Official, 4/F City Hall Annex',
    phone: '0969 267 7128',
  },
  {
    cat: 'Property',
    icon: 'map',
    title: 'Zoning & land use',
    office: 'City Planning & Development Office',
    phone: '0906 302 6423',
  },
  {
    cat: 'Civil registry',
    icon: 'id',
    title: 'Birth, marriage & death certificates (PSA copy)',
    office: 'PSA Serbilis (national)',
    url: 'https://www.psaserbilis.com.ph/',
    online: 'Order online',
    info: 'Certified copies of birth, marriage and death certificates registered with the PSA can be ordered online and delivered. To register a new event or correct a record, go to the City Civil Registrar.',
  },
  {
    cat: 'Civil registry',
    icon: 'pen',
    title: 'Register a birth, marriage or death',
    office: 'City Civil Registrar, City Hall',
    url: 'https://tabacocity.com.ph/local-civil-registrar/',
    online: 'Office page',
  },
  {
    cat: 'Health & welfare',
    icon: 'heart',
    title: 'Sanitary permit',
    office: 'City Health Office, Ruivivar St., Tayhi',
    phone: '0997 655 8682',
  },
  {
    cat: 'Health & welfare',
    icon: 'hands',
    title: 'Social welfare (CSWDO)',
    office: 'City Social Welfare & Development Office',
    url: 'https://tabacocity.com.ph/cswd/',
    online: 'Office page',
  },
  {
    cat: 'Health & welfare',
    icon: 'person',
    title: 'Senior citizens’ affairs (OSCA)',
    office: 'Office of Senior Citizens Affairs (OSCA)',
    url: 'https://tabacocity.com.ph/office-of-senior-citizen-affairs/',
    online: 'Office page',
  },
  {
    cat: 'Health & welfare',
    icon: 'access',
    title: 'Persons with disability (PDAO)',
    office: 'Persons with Disability Affairs Office (PDAO)',
    url: 'https://tabacocity.com.ph/pdao/',
    online: 'Office page',
  },
  {
    cat: 'Records & help',
    icon: 'book',
    title: 'Citizen’s Charter (steps, fees, time)',
    office: 'All city offices',
    term: 'charter',
    url: 'https://citcha.tabacocity.com.ph/',
    online: 'e-Citizen’s Charter',
  },
  {
    cat: 'Records & help',
    icon: 'folder',
    title: 'Downloadable city forms',
    office: 'City files repository',
    url: 'https://tabacocity.com.ph/city-files-repository/',
    online: 'Get forms',
  },
  {
    cat: 'Records & help',
    icon: 'chat',
    title: 'Complaints & feedback',
    office: 'Public Assistance & Complaint Desk, City Hall lobby',
    phone: '0917 538 2852',
    info: 'You can also email citymayorsofficetabaco@gmail.com, or call the national 8888 hotline about any government office.',
  },
  {
    cat: 'Records & help',
    icon: 'id',
    title: 'National ID (PhilSys)',
    office: 'PhilSys registration (national)',
    url: 'https://psa.gov.ph/philsys',
    online: 'psa.gov.ph/philsys',
    // Confirmed by the maintainer (2026-12-07); automated checks are blocked by the site.
  },
];

// Official channels run by the city or national agencies.
export const CHANNELS = [
  { name: 'City Government website', url: 'https://tabacocity.com.ph/' },
  { name: 'Mayor Rey Bragais (Facebook)', url: 'https://www.facebook.com/reybbragais' },
  { name: 'Tabaco City Tourism (Facebook)', url: 'https://www.facebook.com/tourismtabaco/' },
  {
    name: 'CDRRMO Tabaco (Facebook)',
    url: 'https://www.facebook.com/p/Tabaco-City-Disaster-Risk-Reduction-and-Management-Office-100084520061699/',
  },
  { name: 'CSWDO Tabaco (Facebook)', url: 'https://www.facebook.com/CSWDOTABACOCITY/' },
  {
    name: 'PESO Tabaco — jobs (Facebook)',
    url: 'https://www.facebook.com/p/PESO-Tabaco-61553785105151/',
  },
  { name: 'Citizen’s Charter portal', url: 'https://citcha.tabacocity.com.ph/' },
  {
    name: 'Pay real property tax online (Filipizen)',
    url: 'https://www.filipizen.com/partners/albay_tabaco',
  },
  { name: 'Citizen’s Kiosks portal', url: 'https://kiosks.tabacocity.com.ph/' },
  {
    name: 'Ordinances & resolutions',
    url: 'https://tabacocity.com.ph/ordinances-and-resolutions/',
  },
  { name: 'Executive orders', url: 'https://tabacocity.com.ph/executive-orders/' },
  { name: 'Bids & Awards Committee', url: 'https://tabacocity.com.ph/bac-legal/' },
  { name: 'Advisories', url: 'https://tabacocity.com.ph/advisories/' },
];

// Evacuation centers owned by the city, as listed by CDRRMO.
export const EVAC = [
  'Tabaco National High School',
  'San Antonio Elementary School',
  'Rawis',
  'Sagurong',
  'Agñas',
  'Visita',
  'Hacienda',
  'Buhian',
  'Tabiguian',
  'Pawa',
  'Baranghawon',
  'Buang',
];

// Executive orders published on tabacocity.com.ph, by year (counted 5 Dec 2026).
export const EO_BY_YEAR = [
  ['2017', 1],
  ['2018', 1],
  ['2019', 1],
  ['2020', 1],
  ['2021', 1],
  ['2022', 94],
  ['2023', 48],
  ['2024', 1],
  ['2025', 0],
  ['2026', 28],
];

// Bids & Awards Committee posts on tabacocity.com.ph, 3 Oct 2025 – 3 Dec 2026, by type.

export const ATTRACTIONS = [
  'Beauyon Mayon Vulkanik Garden Park',
  'Oras Falls',
  'Bahay na Bato ni Angela Manalang-Gloria',
  'Sagurong Marine Sanctuary',
  'Tabak making in Cobo',
  'St. John the Baptist Parish Church',
  'San Miguel Island',
  'Mayon Planetarium',
  'Punta Beach',
  'Hiraya Manawari Nature Park',
];

// What we could not find. Shown on the site so readers can help fill it in.
export const GAPS = [
  'Name of the SK Federation President, who sits in the City Council',
  'Names of the City Treasurer and other department heads whose city pages are still placeholders',
  'Names of the 47 Punong Barangays elected in the October 2023 BSKE',
  'An official city-government Facebook page (the city site links to the Mayor’s page)',
  'Tabaco’s 2020 income figures (the DBM table for that year is a scanned image)',
  'The 2025, 2026 and 2027 approved city budgets (appropriation ordinances), which show planned spending office by office',
  '2024 POPCEN counts and urban/rural class for each barangay (the site shows 2020 census counts)',
  'Whether Tabaco adopted the full national salary schedule',
  'Hours and entrance fees for the city’s attractions, and the San Miguel Island boat schedule',
  'When the city seal was adopted (Wikipedia says Municipal Council Resolution No. 29, 23 February 1966, without a source)',
];

// Brief history. Only events stated by the city's own History page and/or Wikipedia (which cites it);
// disagreements are explained in `info`. Wikipedia-only items without a visible citation are left out.
// Folk stories (osipon) about the name, retold in our own words from the city's Open Information
// page, plus Wikipedia's version and the 1887 tobacco explanation. Legends, not history; keep them
// labelled that way. Add others only with a public source (anonymous blog comments don't count).
export const LORE = [
  {
    t: 'The angry father',
    by: 'The most popular version',
    text: 'Spanish soldiers walk up to a young woman and ask, in Spanish, what this place is called. Her overprotective father, furious at the strangers, keeps shouting “Tabak ko!” (“My bolo!”). The Spaniards take his shout as the answer and write it down as the name of the place.',
    src: ['openInfo'],
  },
  {
    t: 'The wedding at Pagkamoot',
    by: 'The romantic version',
    text: 'Before the Spaniards, the town was called Pagkamoot (“Love”), led by the warrior Datu Maisog (“Brave”). During the wedding feast of his daughter, Princess Nayoka or Magayon (“Beautiful”), to her cousin Makusog (“Strong”), armed strangers land at what is now Natunawan. Expecting a fight, the people cry “Tabak ko! Tabak ko!”, and the strangers record that as the town’s name.',
    src: ['openInfo'],
    info: 'The city page credits Congressman Edcel C. Lagman with describing the people of Pagkamoot as a proud and gallant race. It does not say who first told the story.',
  },
  {
    t: 'The lost traveller',
    by: 'A shorter retelling',
    text: 'A lost foreigner asks a local what the place is called. Not understanding him and afraid, the local cries “Tabak ko!”, meaning he should grab his bolo. The foreigner thinks he has his answer: Tabaco.',
    src: ['wiki'],
    info: 'Wikipedia calls this the “Legend of Tabaco” and attributes it to native stories, but its Etymology section cites no source.',
  },
  {
    t: 'Named after tobacco',
    by: 'A Spanish writer, 1887',
    text: 'Not a folk tale but the oldest written explanation we found. Juan Álvarez Guerra, a Spanish official who travelled through Albay, wrote that the town got its name because many tobacco plants (tabaco, in Spanish) grew in its area.',
    src: ['alvarezGuerra'],
    info: 'His exact words: “El nombre de Tabaco es originario de haberse criado en su jurisdicción muchas plantas de tabaco.” He cites no source, and gives a name origin for most towns in the book. In the same chapter, his list of Tabaco’s main crops (abacá, rice, coffee, cacao) does not include tobacco.',
  },
];

export const HISTORY = [
  {
    y: '1587',
    t: 'Franciscan missionaries begin work in the area, the start of Tabaco’s recorded history.',
    src: ['openInfo', 'wiki'],
    info: 'The city’s History page says the 1587 missionary work converted the people of Cagsawa; Wikipedia places it in Tabaco itself.',
  },
  {
    y: '1616',
    t: 'Fr. Pedro de Alcareso becomes Tabaco’s first permanent priest and builds a church for St. John the Baptist, still the city’s patron.',
    src: ['openInfo', 'wiki'],
    info: 'The city’s page calls it a stone church; Wikipedia does not say what it was built of.',
  },
  {
    y: '1811',
    t: 'A powerful typhoon, remembered as “Bagiong Oguis”, devastates the town.',
    src: ['openInfo', 'wiki'],
    info: 'Spelled “Bagiong Oguis” on the city’s page and “Baguiong Oguis” on Wikipedia.',
  },
  {
    y: '1814',
    t: 'Mayon Volcano has its most destructive eruption. The city’s page says Tabaco was spared much of it.',
    src: ['openInfo', 'wiki'],
  },
  {
    y: '1900',
    t: 'American troops under Col. Walter Howe arrive in Tabaco on 9 February.',
    src: ['openInfo', 'wiki'],
  },
  {
    y: '1946',
    t: 'By Philippine independence, Tabaco is again a thriving town.',
    src: ['openInfo', 'wiki'],
    info: 'The city’s page gives no year; Wikipedia says 1946, the year of independence.',
  },
  {
    y: '2001',
    t: 'Republic Act No. 9020 (approved 5 March 2001) makes Tabaco a component city, ratified by plebiscite on 24 March, now Charter Day.',
    src: ['ra9020', 'wiki'],
    info: 'Wikipedia says the law was signed on 5 February 2001, but the law’s own text on Lawphil is dated 5 March 2001. The plebiscite date is from Wikipedia.',
  },
  {
    y: '2025',
    t: 'Tabaco is reclassified from a 4th-class to a 3rd-class city based on its income.',
    src: ['do074'],
  },
];

// PHIVOLCS alert levels for Mayon (paraphrased). PDZ = 6-km Permanent Danger Zone.
export const ALERT_LEVELS = [
  {
    n: 0,
    name: 'No alert',
    means: 'Quiet. All monitored signs are at normal levels.',
    act: 'Entry into the 6-km Permanent Danger Zone is still not advised: steam-driven explosions and ash puffs can happen without warning.',
  },
  {
    n: 1,
    name: 'Abnormal',
    means:
      'Low-level unrest: a slight rise in earthquakes and volcanic gas. No eruption is imminent.',
    act: 'No entry into the 6-km Permanent Danger Zone.',
  },
  {
    n: 2,
    name: 'Increasing unrest',
    means: 'Moderate unrest driven by magma, which could eventually lead to an eruption.',
    act: 'No entry into the 6-km zone; it may be extended to 7 km where the crater rim is low.',
  },
  {
    n: 3,
    name: 'Increased tendency towards hazardous eruption',
    means: 'Magma is close to or at the crater. A hazardous eruption is possible within weeks.',
    act: 'Extending the danger zone on the low-rim side will be considered. Follow CDRRMO evacuation orders.',
  },
  {
    n: 4,
    name: 'Hazardous eruption imminent',
    means: 'A hazardous eruption is possible within days.',
    act: 'Danger zone extended to 8 km or more. Evacuate when told to.',
  },
  {
    n: 5,
    name: 'Hazardous eruption',
    means:
      'Eruption under way: pyroclastic flows, tall ash columns and wide ashfall. Flows may sweep down gullies and channels.',
    act: 'More danger areas may be declared as the eruption goes on. Stay out of all danger zones.',
  },
];

// PAGASA Tropical Cyclone Wind Signals: expected wind and warning lead time.
export const WIND_SIGNALS = [
  { n: 1, wind: '39–61 km/h', lead: '36 hours' },
  { n: 2, wind: '62–88 km/h', lead: '24 hours' },
  { n: 3, wind: '89–117 km/h', lead: '18 hours' },
  { n: 4, wind: '118–184 km/h', lead: '12 hours' },
  { n: 5, wind: '185 km/h or more', lead: '12 hours' },
];

// Tourism page. Every line comes from the cited pages; the city's own attraction pages give only a
// name, a tagline and a barangay, so most cards are short on purpose. No hours, fees or businesses.
// `at`: [longitude, latitude] from OpenStreetMap or a Google Maps listing (plus code), only where a mapped feature matches the place by name
// (and falls in the barangay given). Without `at`, `area` (barangays the place is in, from its `where`)
// gives a hollow "approximate" pin in the middle of that area; with neither, no pin.
// `cat`: heritage (heritage & culture), nature (nature & views), sea (sea & islands), for the filter.
export const TOURISM_CATS = [
  ['heritage', 'Heritage & culture'],
  ['nature', 'Nature & views'],
  ['sea', 'Sea & islands'],
];
export const TOURISM = {
  places: [
    {
      name: 'St. John the Baptist Parish Church',
      cat: 'heritage',
      at: [123.72915, 13.35962],
      where: 'Poblacion',
      icon: 'church',
      text: 'The city’s main church. Tabaco’s first permanent priest, Fr. Pedro de Alcareso, built a stone church here for St. John the Baptist in 1616, and the saint has been the town’s patron ever since.',
      src: ['attractions', 'openInfo'],
    },
    {
      name: 'Tabak making in Cobo',
      cat: 'heritage',
      area: ['Cobo'],
      where: 'Cobo',
      icon: 'fire',
      text: 'Blacksmiths in Barangay Cobo forge bolos, knives, scissors and other blades, and some workshops show visitors how it’s done. The tabak (bolo) is behind the city’s name legends and its festival.',
      src: ['attractions', 'coboSmiths'],
    },
    {
      name: 'Bahay na Bato ni Angela Manalang-Gloria',
      cat: 'heritage',
      at: [123.73172, 13.35996],
      where: 'J.B. Berces Street',
      icon: 'landmark',
      text: 'A stone house that was once the trading office of Smith, Bell & Co., an abacá firm. The poet Angela Manalang-Gloria bought it in 1965 and made it her home.',
      src: ['attractions', 'smithBell'],
      info: 'We found no source saying whether the house is open to visitors. Ask the tourism office.',
    },
    {
      name: 'San Miguel Island',
      cat: 'sea',
      at: [123.80778, 13.37528],
      area: ['Agnas', 'Hacienda', 'Rawis', 'Sagurong', 'Visita'],
      where: 'San Miguel',
      icon: 'anchor',
      text: 'An island off Tabaco’s coast; the city calls itself the gateway to it. Boats leave from Tabaco Port.',
      src: ['attractions', 'travelInfo'],
      info: 'The map pin marks the approximate centre of San Miguel Island, not a boat landing. We found no published boat schedule or fare; ask at the port or the tourism office.',
      infoSrc: ['travelInfo', 'sanMiguelIslandWiki'],
    },
    {
      name: 'Sagurong Marine Sanctuary',
      cat: 'sea',
      area: ['Sagurong'],
      where: 'Sagurong, San Miguel Island',
      icon: 'map',
      text: 'A protected reef where fishing is not allowed. Protection began in 1998 over about 2 km² as the San Miguel Island Marine Fishery Reserve, and in 2002 it was named the country’s second best managed reef.',
      src: ['attractions', 'sagurong2002'],
      info: 'The size, rules and award are from a 2002 news report. Check the current rules with the tourism office before you go.',
    },
    {
      name: 'Punta Beach',
      cat: 'sea',
      at: [123.76505, 13.40601],
      where: 'Rawis, at the northwest tip of San Miguel Island',
      icon: 'sun',
      text: 'A quiet stretch of coast for fresh seafood and sunsets.',
      src: ['attractions', 'travelInfo'],
      info: 'The location is from Google Maps, where “Punta beach” is listed as a resort at the island’s northwest tip, in Barangay Rawis.',
      infoSrc: ['gmPunta'],
    },
    {
      name: 'Oras Falls',
      cat: 'nature',
      area: ['Oras'],
      where: 'Oras',
      icon: 'cloud',
      text: 'A waterfall in the uplands, which the city describes as a hidden cascade.',
      src: ['attractions'],
    },
    {
      name: 'Hiraya Manawari Nature Park',
      cat: 'nature',
      at: [123.69304, 13.35486],
      where: 'San Vicente, on the Ligao–Tabaco Road',
      icon: 'tree',
      text: 'A nature park. In 2024, work began near its entrance on Bicol’s first DOT–TIEZA Tourist Rest Area, with restrooms, a lounge and a tourist information hub.',
      src: ['attractions', 'hirayaRest'],
      info: 'We haven’t confirmed whether the rest area is finished.',
    },
    {
      name: 'San Vicente “New Road” (Tabaco City Bypass Road)',
      cat: 'nature',
      at: [123.7032, 13.357],
      where: 'Starts in San Vicente off the Ligao–Tabaco Road and runs south into Matagbac',
      icon: 'road',
      text: 'A wide new road that locals call the “New Road”, with an open view of Mayon. People come to stroll and cycle, and food vendors set up there. Bike lanes and walking paths along it were opened on 14 February 2025, with a fun ride of 205 cyclists.',
      src: ['dohBikeLanes', 'newRoadTiktok', 'newRoadFood'],
      info: 'It is part of the Tabaco City Bypass Road, which is meant to link San Vicente to San Lorenzo through Matagbac and Pinagbobong; posts describe it as still under construction. The food stalls are informal, so they may not be there every day. Not on the city’s own list of attractions.',
      infoSrc: ['newRoadBuild'],
    },
    {
      name: 'Mayon Planetarium and Science Park',
      cat: 'heritage',
      at: [123.67199, 13.2842],
      where: 'Buang',
      icon: 'planet',
      text: 'A planetarium and geology museum with a view of Mayon, opened in 2006.',
      src: ['attractions', 'planetarium'],
      pdz: true,
    },
    {
      name: 'Beauyon Mayon Vulkanik Garden Park',
      cat: 'nature',
      at: [123.6688, 13.29199],
      where: 'Buang, on Mt. Mayon Park Road, just north of the Planetarium',
      icon: 'mountain',
      text: 'A garden park facing Mayon Volcano.',
      src: ['attractions'],
      info: 'The location is from its Google Maps listing (“BeauYon-Mayon”).',
      infoSrc: ['gmBeauyon'],
      pdz: true,
    },
  ],
  events: [
    {
      when: '15–24 June',
      name: 'Tabak Festival',
      text: 'A yearly celebration of the city’s founding anniversary and the feast of its patron, St. John the Baptist, on 24 June. In 2026, 24 June was declared a special non-working day in Tabaco.',
      src: ['tpbTabak', 'proc2026'],
    },
    {
      when: '26 Oct – 4 Nov',
      name: 'Tagati Festival',
      text: 'A barangay festival in San Carlos, set every year by Barangay Ordinance No. 1, series of 2024.',
      src: ['tagati'],
    },
  ],
};

// Tabaco barangays with land inside Mayon's 6-km Permanent Danger Zone (PHIVOLCS, June 2023 report).
export const PDZ_BRGYS = ['Oson', 'Mariroc', 'Comon', 'Magapo', 'Buang'];
