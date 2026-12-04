/**
 * Plaquette tarifaire partenaires MILAN (A4, 3 pages), en anglais et en italien.
 * Même mise en page que build.js (Paris), avec les 3 aéroports de Milan :
 * Linate (LIN, ~8 km), Malpensa (MXP, ~50 km) et Bergamo Orio al Serio (BGY, ~50 km).
 *
 * Tarifs : PROPOSITION dérivée de la grille Paris, à valider par Amani avant envoi.
 *   Linate = forfait aéroport Paris ; Malpensa et Bergame = forfait Paris + 20 km au tarif/km.
 *   Ville, mise à disposition et km = grille Paris.
 *
 * Usage : node scripts/partner-brochure/build-milan.js [en,it]
 * Sortie : $OUT (défaut public/partners) + aperçus PNG dans $SHOTS.
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const REPO = path.resolve(__dirname, '..', '..');
const ROOT = path.join(REPO, 'public');
const A = path.join(__dirname, 'assets');
const OUT = process.env.OUT || path.join(ROOT, 'partners');
const SHOTS = process.env.SHOTS || require('os').tmpdir();
const MIN_H = 4; // = DISPOSAL_HOURS[0] de lib/vehicles.ts
const b64 = (f) => fs.readFileSync(f).toString('base64');
const DMS = b64(`${A}/DMSerifDisplay-Regular.woff2`), INTER = b64(`${A}/Inter.woff2`);
const mime = (p) => (p.endsWith('.png') ? 'png' : p.endsWith('.webp') ? 'webp' : 'jpeg');
// Photos .webp recompressées en JPEG (sinon Chromium les embarque sans perte : PDF de 13 Mo).
const photo = (p, w) => 'data:image/jpeg;base64,' + require('child_process').execFileSync('convert', [ROOT + p, '-resize', `${w}x`, '-quality', '78', 'jpg:-']).toString('base64');
const img = (p) => `data:image/${mime(p)};base64,` + b64(p.startsWith('/vehicles/') ? `${A}/${path.basename(p)}` : ROOT + p);

// Proposition de grille Milan (€ TTC) : lin / mxp / bgy / ville / heure / km.
const NM = (en, it) => ({ en, it });
const R = (lin, far, city, hourly, km) => ({ lin, mxp: far, bgy: far, city, hourly, km });
const MILAN = [
  { name: NM('Mercedes E-Class', 'Mercedes Classe E'), img: '/vehicles/mercedes-classe-e.png', pax: 3, bags: 2, ...R(130, 190, 90, 90, 3) },
  { name: NM('Mercedes EQE', 'Mercedes EQE'), img: '/vehicles/mercedes-eqe.png', pax: 3, bags: 2, ...R(130, 190, 90, 90, 3) },
  { name: NM('Mercedes V-Class', 'Mercedes Classe V'), img: '/vehicles/mercedes-classe-v.png', pax: 7, bags: 6, ...R(140, 200, 100, 100, 3) },
  { name: NM('Mercedes EQV', 'Mercedes EQV'), img: '/vehicles/mercedes-classe-v.png', pax: 7, bags: 6, ...R(140, 200, 100, 100, 3) },
  { name: NM('Mercedes S-Class', 'Mercedes Classe S'), img: '/vehicles/mercedes-classe-s.png', pax: 3, bags: 2, ...R(190, 270, 110, 110, 4) },
  { name: NM('Mercedes EQS', 'Mercedes EQS'), img: '/vehicles/mercedes-eqe.png', pax: 3, bags: 2, ...R(190, 270, 110, 110, 4) },
  { name: NM('BMW i7', 'BMW i7'), img: '/vehicles/bmw-i7.png', pax: 3, bags: 2, ...R(190, 270, 110, 110, 4) },
  { name: NM('Mercedes V-Class VIP', 'Mercedes Classe V VIP'), img: '/vehicles/mercedes-classe-v.png', pax: 7, bags: 6, ...R(300, 380, 260, 180, 4) },
  { name: NM('Range Rover', 'Range Rover'), img: '/vehicles/range-rover.png', pax: 4, bags: 3, ...R(350, 450, 250, 150, 5) },
  { name: NM('Mercedes G-Class', 'Mercedes Classe G'), img: '/vehicles/mercedes-classe-g.png', pax: 4, bags: 3, ...R(350, 450, 250, 150, 5) },
  { name: NM('Mercedes-Maybach S-Class', 'Mercedes-Maybach Classe S'), img: '/vehicles/mercedes-classe-s-maybach.png', pax: 3, bags: 2, ...R(450, 610, 250, 250, 8) },
  { name: NM('Mercedes Sprinter VIP 8 seats', 'Mercedes Sprinter VIP 8 posti'), img: '/vehicles/mercedes-sprinter.png', pax: 8, bags: 8, ...R(450, 550, 200, 180, 5) },
  { name: NM('Mercedes Sprinter 15 seats', 'Mercedes Sprinter 15 posti'), img: '/vehicles/mercedes-sprinter-15.png', pax: 15, bags: 15, ...R(450, 550, 200, 150, 5) },
  { name: NM('Mercedes Sprinter 19 seats', 'Mercedes Sprinter 19 posti'), img: '/vehicles/mercedes-sprinter-vip-19.png', pax: 19, bags: 19, ...R(450, 550, 200, 150, 5) },
  { name: NM('Mercedes Tourismo 50 seats', 'Mercedes Tourismo 50 posti'), img: '/vehicles/mercedes-tourismo.png', pax: 50, bags: 50, ...R(650, 750, 200, 200, 5) },
];

const L = {
  en: { file: 'amani-limousines-milan-partner-rates-en.pdf', eur: (n) => `€${n.toLocaleString('en-GB')}`, perkm: (n) => `€${n.toFixed(2)}`,
    kicker: 'Milan · Partner rates 2026', title: 'Private chauffeur services in Milan for travel agencies, hotels and concierges',
    lead: 'Since 2016, Amani Limousines has looked after travellers in Paris, across France and in the main cities of Europe. In Milan, we meet your clients at Linate, Malpensa or Bergamo airport and stay with them throughout their trip: in the city, around the lakes and across northern Italy. This document sets out our partner rates and terms.',
    commitTitle: 'Our commitments', commit: ['Professional, multilingual chauffeurs', 'Fixed fares, confirmed at the time of booking', 'Flight monitoring at no additional charge', 'A dedicated contact, available 24/7', 'A response within 30 minutes', 'Recent Mercedes and premium vehicles'],
    ratesTitle: 'Partner rates · Milan & its airports', airGroup: 'Airport transfer to or from Milan',
    cols: ['Vehicle', 'Linate (LIN)', 'Malpensa (MXP)', 'Bergamo (BGY)', 'City transfer', 'Hourly hire', 'Beyond, per km'],
    pax: (p, b) => `${p} pax · ${b} bags`, perh: '/ hour',
    notes: ['Airport transfer: fixed fare between the airport and any address in Milan. Linate is 8 km from the city centre, Malpensa and Bergamo Orio al Serio about 50 km.', 'City transfer: minimum fare within Milan. Journeys outside the city (lakes, Switzerland, between airports) are charged per kilometre beyond the fixed fare, or quoted on request.', `Hourly hire: minimum ${MIN_H} hours, the chauffeur and vehicle remain at your clients' disposal.`, 'All prices include VAT, tolls and fuel.'],
    destTitle: 'Around Milan', dest: [['Lake Como', 'Como, Bellagio, Cernobbio, Tremezzo'], ['Lake Maggiore & Lugano', 'Stresa, Borromean Islands, Lugano'], ['St. Moritz & the Alps', "St. Moritz, Cortina d'Ampezzo, Courmayeur"], ['Turin & Piedmont', 'Turin, the Langhe, Alba'], ['Verona & Venice', 'Verona, Lake Garda, Venice'], ['Italian Riviera', 'Portofino, Santa Margherita, Genoa']],
    europe: 'Trade fairs and events: Fashion Week, Salone del Mobile, EICMA, the Italian Grand Prix at Monza. Book early and we set aside dedicated vehicles and chauffeurs. Also in Paris and across France, with the same contact.',
    termsTitle: 'Partnership terms', terms: [['Partner rates or commission', 'At your choice: the partner rates above, or a commission on our public rates, agreed with each partner.'], ['Booking', 'By email, WhatsApp or telephone, 24 hours a day. Confirmation within 30 minutes.'], ['Your clients', 'A chauffeur greets them by name. You remain their point of contact, we look after the journey.'], ['Beyond Milan', 'The lakes, Switzerland, ski resorts and the rest of Italy: quotation within 30 minutes.']],
    role: 'Founder & Managing Director',
    legal: 'Amani Limousines · 78 avenue des Champs-Élysées, 75008 Paris, France · SIREN 821 665 395 · VAT FR90 821 665 395' },
  it: { file: 'amani-limousines-milano-tariffe-partner-it.pdf', eur: (n) => `${n.toLocaleString('it-IT')} €`, perkm: (n) => `${n.toFixed(2).replace('.', ',')} €`,
    kicker: 'Milano · Tariffe partner 2026', title: 'Servizio di autista privato a Milano per agenzie di viaggio, hotel e concierge',
    lead: 'Dal 2016 Amani Limousines accompagna i viaggiatori a Parigi, in tutta la Francia e nelle principali città europee. A Milano accogliamo i vostri clienti agli aeroporti di Linate, Malpensa e Bergamo e li seguiamo per tutto il soggiorno: in città, sui laghi e in tutto il Nord Italia. Questo documento presenta le nostre tariffe e le condizioni di collaborazione.',
    commitTitle: 'I nostri impegni', commit: ['Autisti professionisti e multilingue', 'Tariffe fisse, confermate alla prenotazione', 'Monitoraggio dei voli senza costi aggiuntivi', 'Un referente dedicato, raggiungibile 24 ore su 24', 'Una risposta entro 30 minuti', 'Mercedes recenti e veicoli premium'],
    ratesTitle: 'Tariffe partner · Milano e aeroporti', airGroup: "Transfer da e per l'aeroporto",
    cols: ['Veicolo', 'Linate (LIN)', 'Malpensa (MXP)', 'Bergamo (BGY)', 'Transfer in città', 'A disposizione', 'Oltre, al km'],
    pax: (p, b) => `${p} pass. · ${b} bagagli`, perh: '/ ora',
    notes: ["Transfer aeroporto: tariffa fissa tra l'aeroporto e qualsiasi indirizzo a Milano. Linate dista 8 km dal centro, Malpensa e Bergamo Orio al Serio circa 50 km.", 'Transfer in città: tariffa minima all\'interno di Milano. Per i percorsi fuori città (laghi, Svizzera, tra aeroporti) i chilometri oltre la tariffa fissa sono fatturati al km, oppure su preventivo.', `Servizio a disposizione: minimo ${MIN_H} ore, l'autista e il veicolo restano a disposizione dei vostri clienti.`, 'Tutti i prezzi includono IVA, pedaggi e carburante.'],
    destTitle: 'Intorno a Milano', dest: [['Lago di Como', 'Como, Bellagio, Cernobbio, Tremezzo'], ['Lago Maggiore e Lugano', 'Stresa, Isole Borromee, Lugano'], ['St. Moritz e le Alpi', "St. Moritz, Cortina d'Ampezzo, Courmayeur"], ['Torino e Piemonte', 'Torino, Langhe, Alba'], ['Verona e Venezia', 'Verona, Lago di Garda, Venezia'], ['Riviera Ligure', 'Portofino, Santa Margherita, Genova']],
    europe: "Fiere ed eventi: Fashion Week, Salone del Mobile, EICMA, Gran Premio d'Italia a Monza. Prenotate in anticipo: riserviamo veicoli e autisti dedicati. Anche a Parigi e in tutta la Francia, con lo stesso referente.",
    termsTitle: 'Condizioni di collaborazione', terms: [['Tariffe partner o commissione', 'A vostra scelta: le tariffe partner indicate, oppure una commissione sulle nostre tariffe pubbliche, concordata con ogni partner.'], ['Prenotazione', 'Via email, WhatsApp o telefono, 24 ore su 24. Conferma entro 30 minuti.'], ['I vostri clienti', "L'autista li accoglie con un cartello a loro nome. Voi restate il loro referente, noi ci occupiamo del viaggio."], ['Oltre Milano', "Laghi, Svizzera, località sciistiche e resto d'Italia: preventivo entro 30 minuti."]],
    role: 'Fondatore e amministratore',
    legal: 'Amani Limousines · 78 avenue des Champs-Élysées, 75008 Parigi, Francia · SIREN 821 665 395 · P. IVA FR90 821 665 395' },
};

const DEST_IMG = ['como', 'lugano', 'st-moritz', 'turin', 'verona', 'portofino'].map((k) => photo(`/images/destinations/${k}.webp`, 600));
const LOGO = 'data:image/png;base64,' + b64(`${A}/logo-transparent.png`);
const HERO = photo('/images/destinations/milan.webp', 1536);

function html(l) {
  const t = L[l];
  const rows = MILAN.map((v) => `<tr>
    <td class="veh"><img src="${img(v.img)}"><span>${v.name[l]}<small>${t.pax(v.pax, v.bags)}</small></span></td>
    <td class="p a">${t.eur(v.lin)}</td><td class="p a">${t.eur(v.mxp)}</td><td class="p a">${t.eur(v.bgy)}</td>
    <td class="p">${t.eur(v.city)}</td>
    <td class="p">${t.eur(v.hourly)} <small>${t.perh}</small></td><td class="p">${t.perkm(v.km)}</td></tr>`).join('');
  const foot = (n) => `<div class="foot"><span>${t.legal}</span><span>${n} / 3</span></div>`;
  return `<!doctype html><html lang="${l}"><head><meta charset="utf-8"><style>
  @font-face{font-family:DMS;src:url(data:font/woff2;base64,${DMS})}
  @font-face{font-family:INT;src:url(data:font/woff2;base64,${INTER})}
  @page{size:A4;margin:0}
  *{box-sizing:border-box} body{margin:0;font-family:INT,sans-serif;color:#141210;font-size:10.5pt}
  .page{width:210mm;height:297mm;padding:16mm 16mm 14mm;position:relative;page-break-after:always;overflow:hidden}
  .page:last-child{page-break-after:auto}
  h1,h2{font-family:DMS,serif;font-weight:normal;margin:0}
  .kicker{font-size:8pt;letter-spacing:.3em;text-transform:uppercase;color:#a8894e}
  .logo{height:16mm}
  .cover-hero{height:92mm;margin:10mm -16mm 0;background:url(${HERO}) center 60%/cover}
  .cover h1{font-size:25pt;line-height:1.2;margin:8mm 0 5mm}
  .lead{font-size:10.5pt;line-height:1.6;color:#5f5a52}
  .commit{display:grid;grid-template-columns:1fr 1fr;gap:3mm 8mm;margin-top:6mm;padding:6mm 7mm;background:#faf8f5;border-left:2px solid #a8894e}
  .commit div{font-size:10pt} .commit div:before{content:"✓  ";color:#a8894e}
  h2{font-size:18pt;margin:2mm 0 5mm}
  table{width:100%;border-collapse:collapse;table-layout:fixed}
  col.v{width:34%} col.a{width:10.5%} col.c{width:10.5%} col.h{width:13%} col.k{width:11%}
  th{font-size:6.8pt;letter-spacing:.05em;text-transform:uppercase;color:#a8894e;font-weight:normal;text-align:left;padding:0 1.5mm 2.5mm;border-bottom:1px solid #a8894e;vertical-align:bottom}
  th.grp{text-align:center;border-bottom:1px solid #d9ccb0;padding-bottom:1.5mm;letter-spacing:.12em}
  tr.top th{border-bottom:none}
  td{padding:1.4mm 1.5mm;border-bottom:1px solid #ebe6dc;font-size:9pt;vertical-align:middle}
  td.p{font-weight:600;white-space:nowrap} td small{font-weight:normal;color:#5f5a52;font-size:7.5pt}
  td.a{background:#faf8f5}
  td.veh{display:flex;align-items:center;gap:2.5mm;font-family:DMS,serif;font-size:9.3pt;line-height:1.2}
  td.veh small{display:block;font-family:INT,sans-serif;font-size:7.3pt;color:#5f5a52;margin-top:.5mm}
  td.veh img{width:15mm;height:7.5mm;object-fit:contain;flex:none}
  .notes{margin-top:4mm;font-size:8.2pt;line-height:1.5;color:#5f5a52} .notes p{margin:0 0 1.5mm}
  .dest{display:grid;grid-template-columns:repeat(3,1fr);gap:4mm}
  .dest img{width:100%;height:30mm;object-fit:cover;display:block}
  .dest b{display:block;font-family:DMS,serif;font-weight:normal;font-size:11pt;margin-top:2mm}
  .dest span{font-size:8pt;color:#5f5a52}
  .europe{font-size:9pt;line-height:1.55;color:#5f5a52;margin:4mm 0 7mm}
  .terms{display:grid;grid-template-columns:1fr 1fr;gap:4mm 8mm}
  .terms b{display:block;font-family:DMS,serif;font-weight:normal;font-size:11pt;margin-bottom:1mm}
  .terms div{font-size:9pt;line-height:1.5;color:#5f5a52}
  .contact{margin-top:8mm;padding:6mm 7mm;background:#141210;color:#f0eadd;display:flex;justify-content:space-between;align-items:center}
  .contact h3{font-family:DMS,serif;font-weight:normal;font-size:14pt;margin:0 0 1mm;color:#fff}
  .contact .r{text-align:right;font-size:10pt;line-height:1.7}
  .foot{position:absolute;left:16mm;right:16mm;bottom:9mm;font-size:7pt;color:#8a857c;border-top:1px solid #ebe6dc;padding-top:2.5mm;display:flex;justify-content:space-between}
  </style></head><body>
  <section class="page cover">
    <img class="logo" src="${LOGO}">
    <div class="cover-hero"></div>
    <div class="kicker" style="margin-top:9mm">${t.kicker}</div>
    <h1>${t.title}</h1>
    <p class="lead">${t.lead}</p>
    <div class="kicker" style="margin-top:7mm">${t.commitTitle}</div>
    <div class="commit">${t.commit.map((c) => `<div>${c}</div>`).join('')}</div>
    ${foot(1)}
  </section>
  <section class="page">
    <div class="kicker">${t.kicker}</div><h2>${t.ratesTitle}</h2>
    <table><colgroup><col class="v"><col class="a"><col class="a"><col class="a"><col class="c"><col class="h"><col class="k"></colgroup>
      <thead><tr class="top"><th></th><th class="grp" colspan="3">${t.airGroup}</th><th></th><th></th><th></th></tr>
      <tr>${t.cols.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>
    <div class="notes">${t.notes.map((n) => `<p>${n}</p>`).join('')}</div>
    ${foot(2)}
  </section>
  <section class="page">
    <div class="kicker">${t.kicker}</div><h2>${t.destTitle}</h2>
    <div class="dest">${t.dest.map(([n, s], i) => `<div><img src="${DEST_IMG[i]}"><b>${n}</b><span>${s}</span></div>`).join('')}</div>
    <p class="europe">${t.europe}</p>
    <h2>${t.termsTitle}</h2>
    <div class="terms">${t.terms.map(([h, d]) => `<div><b>${h}</b>${d}</div>`).join('')}</div>
    <div class="contact"><div><h3>Lounes Amani</h3><div style="font-size:9pt;color:#c9b27c">${t.role}</div></div>
      <div class="r">+33 6 87 16 97 47 · WhatsApp<br>contact@amani-limousines.com<br>www.amani-limousines.com</div></div>
    ${foot(3)}
  </section></body></html>`;
}

(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  fs.mkdirSync(OUT, { recursive: true });
  const only = process.argv[2] ? process.argv[2].split(',') : Object.keys(L);
  for (const l of only) {
    const p = await b.newPage({ viewport: { width: 794, height: 3369 } });
    await p.setContent(html(l), { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.ready);
    const out = path.join(OUT, L[l].file);
    await p.pdf({ path: out, format: 'A4', printBackground: true, preferCSSPageSize: true });
    for (let i = 0; i < 3; i++) await p.screenshot({ path: path.join(SHOTS, `milan-${l}-p${i + 1}.png`), clip: { x: 0, y: i * 1123, width: 794, height: 1123 } }).catch(() => {});
    await p.close();
    console.log(l, out, Math.round(fs.statSync(out).size / 1024) + 'KB');
  }
  await b.close();
})();
