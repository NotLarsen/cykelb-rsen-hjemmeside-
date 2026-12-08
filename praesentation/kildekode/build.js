// KITCLUB – eksamenspræsentation. node build.js [pdf]
const pptxgen = require('pptxgenjs');
const fs = require('fs');
const PDF = process.argv[2] === 'pdf';
const A = __dirname + '/assets/';
const OUT = __dirname + (PDF ? '/out/kitclub_pdfsrc.pptx' : '/out/kitclub_raw.pptx');

const C = { ink: '171813', green: '243B30', wood: '60432C', brass: 'B99A65', cream: 'F0E7D5',
  lime: 'C9F13D', muted: 'B3A994', deep: '0F100C', paperInk: '22231D', paperMuted: '5B5546', line: '3A3A30' };
const H = 'Cambria', B = 'Calibri', M = 'Courier New';

const pres = new pptxgen();
pres.layout = 'LAYOUT_WIDE'; // 13.333 x 7.5
pres.title = 'KITCLUB – Fodboldhistorie. På bøjle.';
pres.author = 'Mikkel Friis Larsen';
pres.theme = { headFontFace: H, bodyFontFace: B };

const anim = {};   // slideNo -> {transition, clicks:[[{name,fx,delay,dur}]]}
let slideNo = 0;
const seenSec = new Set();
function newSlide(section, transition = 'fade') {
  if (!seenSec.has(section)) { pres.addSection({ title: section }); seenSec.add(section); }
  const s = pres.addSlide({ sectionTitle: section });
  slideNo++;
  anim[slideNo] = { transition, clicks: [], hidden: false };
  s._no = slideNo;
  return s;
}
const click = (s, items) => anim[s._no].clicks.push(items);

// ---------- helpers ----------
function img(s, file, o) { s.addImage(Object.assign({ path: A + file }, o)); }
function txt(s, text, o) { s.addText(text, Object.assign({ isTextBox: true, margin: 0, fontFace: B, color: C.cream, valign: 'top' }, o)); }
function kicker(s, t) { txt(s, t, { x: 0.6, y: 0.42, w: 9, h: 0.3, fontSize: 11, bold: true, charSpacing: 4, color: C.brass, objectName: '!!kicker' }); }
function title(s, t, o = {}) { txt(s, t, Object.assign({ x: 0.6, y: 0.7, w: 9.5, h: 0.85, fontFace: H, fontSize: 38, color: C.cream, objectName: '!!title' }, o)); }
function footer(s, src, num) {
  if (src) txt(s, src, { x: 0.6, y: 7.0, w: 10.4, h: 0.26, fontSize: 9.5, color: C.muted, objectName: 'src' });
  if (num) txt(s, num, { x: 11.4, y: 7.0, w: 1.33, h: 0.26, fontSize: 10, color: C.brass, align: 'right', bold: true, charSpacing: 2, objectName: 'pageno' });
}
function hline(s, x, y, w, color = C.brass, wt = 0.75, name) { s.addShape(pres.shapes.LINE, { x, y, w, h: 0, line: { color, width: wt }, objectName: name }); }
function vline(s, x, y, h, color = C.brass, wt = 0.75, name) { s.addShape(pres.shapes.LINE, { x, y, w: 0, h, line: { color, width: wt }, objectName: name }); }
function rect(s, o, name) { s.addShape(pres.shapes.RECTANGLE, Object.assign({ line: { type: 'none' } }, o, { objectName: name })); }
const notes = {};

// =========================================================
// SLIDE 1 – Fodboldhistorie. På bøjle.
// =========================================================
{
  const s = newSlide('Hovedpræsentation · 7 slides', 'fade');
  s.background = { color: C.ink };
  img(s, 'room_dark.jpg', { x: 0, y: 0, w: 13.333, h: 7.5, objectName: 'roomDark', altText: 'Mørkt omklædningsrum (AI-genereret stemningsbillede)' });
  img(s, 'room.jpg', { x: 0, y: 0, w: 13.333, h: 7.5, objectName: '!!room', altText: 'Tre vintage-fodboldtrøjer på messingstang. AI-genereret stemningsbillede fra rapportens forside.' });
  img(s, 'wordmark.png', { x: 4.43, y: 4.72, w: 4.47, h: 0.928, objectName: '!!wordmark', altText: 'KITCLUB' });
  txt(s, 'FODBOLDHISTORIE.  PÅ BØJLE.', { x: 2.67, y: 5.78, w: 8, h: 0.3, fontSize: 14, bold: true, charSpacing: 7, color: C.brass, align: 'center', objectName: '!!tagline' });
  txt(s, 'Kan videresalg af vintage-fodboldtrøjer betale sig?', { x: 1.67, y: 6.12, w: 10, h: 0.5, fontFace: H, italic: true, fontSize: 24, align: 'center', objectName: 'question' });
  txt(s, 'MIKKEL FRIIS LARSEN', { x: 0.6, y: 6.98, w: 4, h: 0.3, fontSize: 11, bold: true, charSpacing: 3, objectName: 'metaL' });
  txt(s, 'WEBSHOP – 1. EKSTERNE EKSAMEN  ·  PROFESSIONSBACHELOR I E-HANDEL', { x: 5.2, y: 6.98, w: 7.53, h: 0.3, fontSize: 11, charSpacing: 2, align: 'right', color: C.cream, objectName: 'metaR' });
  txt(s, 'Stemningsbillede · AI-genereret (rapportens forside; OpenAI, 2026a)', { x: 7.73, y: 0.28, w: 5.0, h: 0.25, fontSize: 9, color: C.muted, align: 'right', objectName: 'ailabel' });
  click(s, [
    { name: '!!room', fx: 'fade', dur: 1600 },
    { name: '!!wordmark', fx: 'zoom', delay: 900, dur: 900 },
    { name: '!!tagline', fx: 'fade', delay: 1500, dur: 700 },
    { name: 'question', fx: 'rise', delay: 1900, dur: 700 },
  ]);
  click(s, [{ name: 'metaL', fx: 'fade', dur: 500 }, { name: 'metaR', fx: 'fade', delay: 120, dur: 500 }]);
  notes[s._no] = `SLIDE 1 · Fodboldhistorie. På bøjle. (ca. 20 sek.)

[Sliden står mørk, når I kommer ind]
[KLIK 1 – lyset tændes, trøjerne og KITCLUB kommer frem]

Det her er KITCLUB – min Shopify-webshop med originale, brugte fodboldtrøjer. Idéen kommer fra min egen interesse for fodbold og vintage-trøjer.

[KLIK 2 – navn og eksamen]

Mit spørgsmål er: Kan webshoppen med tre trøjer blive et profitabelt hobbyprojekt med 30–50 trøjer på lager?

[KLIK → næste slide: Morph zoomer ind på trøjerne]`;
}

// =========================================================
// SLIDE 2 – Hvorfor KITCLUB?
// =========================================================
{
  const s = newSlide('Hovedpræsentation · 7 slides', 'morph');
  s.background = { color: C.ink };
  img(s, 'room.jpg', { x: -3.63, y: -1.95, w: 20.67, h: 11.63, objectName: '!!room' });
  img(s, 'grad_sides.png', { x: 0, y: 0, w: 13.333, h: 7.5, objectName: 'shade' });
  kicker(s, '02  ·  HVORFOR KITCLUB?');
  title(s, 'To sider af samme trøje');
  txt(s, '5 interviews  ·  3 brugertests  ·  23 markedsannoncer', { x: 7.9, y: 0.98, w: 4.83, h: 0.3, fontSize: 12, color: C.brass, align: 'right', charSpacing: 1, objectName: 'data' });
  txt(s, 'Stemningsbillede · AI-genereret', { x: 5.17, y: 6.62, w: 3.0, h: 0.22, fontSize: 9, color: C.muted, align: 'center', objectName: 'ailabel' });

  const col = (x, label, items, prefix) => {
    txt(s, label, { x, y: 1.78, w: 4.1, h: 0.3, fontSize: 12, bold: true, charSpacing: 5, color: C.brass, objectName: prefix + 'Label' });
    hline(s, x, 2.14, 4.1, C.brass, 0.75, prefix + 'Rule');
    items.forEach((it, i) => {
      const y = 2.32 + i * 0.84;
      txt(s, [
        { text: it[0], options: { fontSize: 17, bold: true, color: C.cream, breakLine: true } },
        { text: it[1], options: { fontSize: 12, color: C.muted } },
      ], { x, y, w: 4.1, h: 0.68, objectName: prefix + 'Item' + i });
    });
  };
  col(0.6, 'KØBERNE', [
    ['Usikkerhed om ægthed', 'Rationelt købsmotiv · kopier er blevet gode'],
    ['Mangler mål og stand', 'Rationelt købsmotiv · en L fra 2005 er “kæmpestor”'],
    ['Nostalgi, historie og klub', 'Emotionelt købsmotiv · “klubben betyder alt”'],
  ], 'buy');
  col(8.63, 'SÆLGERNE', [
    ['Tidskrævende annoncering', '15–20 min. pr. annonce + spørgsmål og pakning'],
    ['Usikker prisfastsættelse', 'Annoncepris er ikke det samme som salgspris'],
    ['Samlinger bliver ikke solgt', 'Søren har 83 trøjer – det meste ligger på loftet'],
  ], 'sell');
  const quote = (x, q, who, name) => txt(s, [
    { text: q, options: { fontFace: H, italic: true, fontSize: 17, color: C.cream, breakLine: true } },
    { text: who, options: { fontSize: 11, color: C.brass, bold: true, charSpacing: 1 } },
  ], { x, y: 4.95, w: 4.1, h: 1.5, objectName: name, paraSpaceAfter: 6 });
  quote(0.6, '“Hvis sælgeren ikke vil sende billede af mærkerne, så køber jeg ikke.”', 'PETER, SAMLER  ·  R2, BILAG 7.2, R. 20', 'qPeter');
  quote(8.63, '“… alternativet er ikke Vinted, alternativet er, at de bliver liggende på loftet i ti år til.”', 'SØREN, SAMLER  ·  R5, BILAG 7.5, R. 32', 'qSoren');
  footer(s, 'Kilder: Bork & Bergfors (2026, s. 39–40); interviews R1–R5 (bilag 7); rapporten s. 3–4.', '02 / 07');
  click(s, ['buyLabel', 'buyRule', 'buyItem0', 'buyItem1', 'buyItem2'].map((n, i) => ({ name: n, fx: i < 2 ? 'fade' : 'rise', delay: i < 2 ? 0 : 150 + (i - 2) * 180, dur: 500 })));
  click(s, ['sellLabel', 'sellRule', 'sellItem0', 'sellItem1', 'sellItem2'].map((n, i) => ({ name: n, fx: i < 2 ? 'fade' : 'rise', delay: i < 2 ? 0 : 150 + (i - 2) * 180, dur: 500 })));
  click(s, [{ name: 'qPeter', fx: 'fade', dur: 700 }, { name: 'qSoren', fx: 'fade', delay: 400, dur: 700 }]);
  notes[s._no] = `SLIDE 2 · Hvorfor KITCLUB? (ca. 40 sek.)

Jeg har lavet fem interviews, tre brugertests og et tjek af 23 annoncer. Det giver kvalitativ indsigt – men det kan ikke generaliseres til hele markedet.

[KLIK 1 – køberne]
Køberne er i tvivl om ægthed, mål og stand. Det er rationelle købsmotiver. Men trøjen handler også om nostalgi og klub – det emotionelle motiv.

[KLIK 2 – sælgerne]
Sælgerne mangler tid og ved ikke, hvad trøjerne er værd.

[KLIK 3 – citaterne]
Peter køber ikke uden billeder af mærkerne. Og Søren siger, at alternativet ikke er Vinted – det er loftet.`;
}

// =========================================================
// SLIDE 3 – Fra privat samling til webshop
// =========================================================
{
  const s = newSlide('Hovedpræsentation · 7 slides', 'fade');
  img(s, 'bg_dark.jpg', { x: 0, y: 0, w: 13.333, h: 7.5, objectName: 'bg' });
  kicker(s, '03  ·  FORRETNINGSMODEL');
  title(s, 'Fra privat samling til webshop');
  txt(s, 'KITCLUB er ikke en markedsplads: Jeg køber trøjerne til eget lager og sælger dem videre.', { x: 0.6, y: 1.52, w: 11.5, h: 0.35, fontSize: 15, color: C.muted, objectName: 'sub' });
  // brass rail
  hline(s, 0.45, 2.22, 12.43, C.brass, 3.5, 'rail');
  s.addShape(pres.shapes.OVAL, { x: 0.36, y: 2.13, w: 0.18, h: 0.18, fill: { color: C.brass }, line: { type: 'none' }, objectName: 'railEndL' });
  s.addShape(pres.shapes.OVAL, { x: 12.79, y: 2.13, w: 0.18, h: 0.18, fill: { color: C.brass }, line: { type: 'none' }, objectName: 'railEndR' });
  const tags = [
    ['01', 'Indkøb', 'Private samlinger, DBA og Facebook-grupper. Direkte opkøb, bud og samlekøb.'],
    ['02', 'Kontrol', 'Mærker, produktkode, syninger og tryk tjekkes. Kopier afvises.'],
    ['03', 'Dokumentation', 'Fotos af mærker og produktkode, mål i cm og en tydelig standsskala.'],
    ['04', 'Videresalg', ''],
  ];
  const tw = 2.86, gap = 0.23;
  tags.forEach((t, i) => {
    const x = 0.6 + i * (tw + gap), cx = x + tw / 2;
    const n = 'tag' + i;
    vline(s, cx, 2.24, 0.28, C.brass, 1.5, n + 'Hook');
    rect(s, { x, y: 2.52, w: tw, h: 2.72, fill: { color: C.cream }, shadow: { type: 'outer', color: '000000', opacity: 0.45, blur: 8, offset: 3, angle: 90 } }, n + 'Card');
    s.addShape(pres.shapes.OVAL, { x: cx - 0.07, y: 2.6, w: 0.14, h: 0.14, fill: { color: C.ink }, line: { color: C.brass, width: 1 }, objectName: n + 'Hole' });
    txt(s, t[0], { x: x + 0.22, y: 2.82, w: 1.0, h: 0.5, fontFace: H, fontSize: 26, bold: true, color: C.wood, objectName: n + 'Num' });
    txt(s, t[1].toUpperCase(), { x: x + 0.22, y: 3.36, w: tw - 0.44, h: 0.3, fontSize: 14, bold: true, charSpacing: 3, color: C.paperInk, objectName: n + 'Head' });
    if (t[2]) txt(s, t[2], { x: x + 0.22, y: 3.74, w: tw - 0.44, h: 1.25, fontSize: 13, color: C.paperMuted, objectName: n + 'Body' });
  });
  // tag 4 – the real webshop
  const x4 = 0.6 + 3 * (tw + gap);
  img(s, 'desktop.jpg', { x: x4 + 0.18, y: 3.76, w: 2.5, h: 1.406, objectName: '!!desktop', altText: 'Screenshot af KITCLUBs forside på desktop' });
  // bottom row – three statements
  const by = 5.5;
  const block = (x, w, head, body, name) => txt(s, [
    { text: head, options: { fontSize: 11, bold: true, charSpacing: 3, color: C.brass, breakLine: true } },
    { text: body, options: { fontSize: 13, color: C.cream } },
  ], { x, y: by, w, h: 1.3, objectName: name, paraSpaceBefore: 0 });
  block(0.6, 3.9, 'EFU · ÉT EKSEMPEL', 'Egenskab: billeder af produktkoden\nFordel: kunden kan vurdere ægtheden\nUdbytte: større tryghed ved købet', 'efu');
  block(4.82, 3.9, 'INDKØB: BUD OG SAMLEKØB', 'Mathias annoncerede en Liverpool-trøje til 700 kr. og solgte den til 550 kr. – men afviste bud på 350 og 400 kr.', 'buyin');
  block(9.04, 3.69, 'KONKURRENCE', 'Secondfootballshirts har 2.500+ trøjer. Jeg konkurrerer på udvalgte fund, personlig kontakt og lave omkostninger.', 'comp');
  vline(s, 4.6, by, 1.25, C.line, 0.75, 'div1');
  vline(s, 8.82, by, 1.25, C.line, 0.75, 'div2');
  footer(s, 'Kilder: Pedersen (u.å., s. 56–57); R4, bilag 7.4, r. 8; bilag 8; rapporten s. 5–7. Vinted bruges som markedsreference, indtil erhvervsmæssige indkøb er afklaret.', '03 / 07');
  for (let i = 0; i < 4; i++) {
    const n = 'tag' + i;
    const parts = [n + 'Hook', n + 'Card', n + 'Hole', n + 'Num', n + 'Head'].concat(i < 3 ? [n + 'Body'] : ['!!desktop']);
    click(s, parts.map((p, j) => ({ name: p, fx: j === 0 ? 'wipeDown' : (j === 1 ? 'wipeDown' : 'fade'), delay: j < 2 ? j * 120 : 380, dur: j < 2 ? 380 : 450 })));
  }
  click(s, [{ name: 'efu', fx: 'rise', dur: 500 }, { name: 'div1', fx: 'fade', delay: 150, dur: 400 }, { name: 'buyin', fx: 'rise', delay: 250, dur: 500 }, { name: 'div2', fx: 'fade', delay: 400, dur: 400 }, { name: 'comp', fx: 'rise', delay: 500, dur: 500 }]);
  notes[s._no] = `SLIDE 3 · Fra privat samling til webshop (ca. 40 sek.)

KITCLUB er ikke en markedsplads. Jeg køber trøjerne til eget lager og sælger dem videre.

[KLIK 1] Jeg køber hos private – med bud og samlekøb.
[KLIK 2] Jeg kontrollerer mærker og produktkode.
[KLIK 3] Jeg fotograferer og måler.
[KLIK 4] Og så kommer trøjen på webshoppen.

[KLIK 5 – nederste række]
Med EFU-modellen: Egenskaben er billeder af produktkoden, fordelen er, at kunden kan vurdere ægtheden, og udbyttet er tryghed. Indkøbsprisen er afgørende – Mathias gik fra 700 til 550, men afviste 350. Secondfootballshirts er større, så jeg konkurrerer på gode fund og lave omkostninger.`;
}

// =========================================================
// SLIDE 4A – En digital fodboldoplevelse (desktop)
// =========================================================
const D = { x: 0.6, y: 1.98, w: 7.9, h: 4.444 };
{
  const s = newSlide('Hovedpræsentation · 7 slides', 'morph');
  img(s, 'bg_green.jpg', { x: 0, y: 0, w: 13.333, h: 7.5, objectName: 'bg' });
  kicker(s, '04  ·  INTERFACEDESIGN');
  title(s, 'En digital fodboldoplevelse');
  rect(s, { x: D.x, y: D.y - 0.26, w: D.w, h: 0.26, fill: { color: '1E1F1A' } }, '!!dbar');
  txt(s, '●  ●  ●      kitclubdk.myshopify.com', { x: D.x + 0.12, y: D.y - 0.235, w: 5, h: 0.2, fontSize: 9, color: '8C8677', objectName: '!!durl' });
  img(s, 'desktop.jpg', { x: D.x, y: D.y, w: D.w, h: D.h, objectName: '!!desktop', altText: 'Faktisk screenshot af KITCLUBs forside på desktop med trøjestangen' });
  const px = (u, v) => ({ x: D.x + u / 800 * D.w, y: D.y + v / 450 * D.h });
  const marker = (n, u, v) => {
    const p = px(u, v);
    s.addText(String(n), { shape: pres.shapes.OVAL, x: p.x - 0.19, y: p.y - 0.19, w: 0.38, h: 0.38, fill: { color: C.brass }, line: { color: C.ink, width: 1.5 }, fontFace: H, fontSize: 14, bold: true, color: C.ink, align: 'center', valign: 'middle', margin: 0, objectName: 'mk' + n });
  };
  marker(1, 300, 150);
  marker(2, 624, 372);
  marker(3, 54, 150);
  const cx = 8.95, cw = 3.78;
  const concept = (n, y, head, body) => {
    txt(s, [
      { text: n + '   ' + head, options: { fontFace: H, fontSize: 20, bold: true, color: C.cream, breakLine: true } },
      { text: body, options: { fontSize: 13.5, color: C.muted } },
    ], { x: cx, y, w: cw, h: 1.3, objectName: 'c' + n, paraSpaceAfter: 4 });
  };
  concept(1, 1.95, 'Lighed', 'Ens bøjler og ens produktfotos – trøjerne opfattes som én samling.');
  concept(2, 3.4, 'Nærhed', 'Klub, sæson og pris står tæt på den trøje, de hører til.');
  concept(3, 4.85, 'Visuelt hierarki', 'Trøjerne er det primære element – derefter overskriften og knapperne.');
  txt(s, 'Faktisk screenshot af forsiden (desktop, 28.11.2026). Stemningsbilledet bag trøjerne er AI-genereret og mærket på siden.', { x: D.x, y: 6.5, w: D.w, h: 0.25, fontSize: 9, color: C.muted, italic: true, objectName: 'cap' });
  footer(s, 'Kilder: Rold (2024, s. 106–107, 118–121); rapporten s. 8; bilag 5.', '04 / 07');
  for (let n = 1; n <= 3; n++) click(s, [{ name: 'mk' + n, fx: 'zoom', dur: 400 }, { name: 'c' + n, fx: 'rise', delay: 150, dur: 500 }]);
  notes[s._no] = `SLIDE 4 · En digital fodboldoplevelse – desktop (første del af ca. 45 sek.)

Forsiden er et omklædningsrum med trøjerne på en stang.

[KLIK 1] Trøjerne hænger og er fotograferet ens – derfor ses de som én samling. Det er loven om lighed.
[KLIK 2] Klub, sæson og pris står ved trøjen – loven om nærhed.
[KLIK 3] I det visuelle hierarki kommer trøjerne først.

[KLIK → Morph til mobilvisning]`;
}

// =========================================================
// SLIDE 4B – mobil + brugertest
// =========================================================
{
  const s = newSlide('Hovedpræsentation · 7 slides', 'morph');
  img(s, 'bg_green.jpg', { x: 0, y: 0, w: 13.333, h: 7.5, objectName: 'bg' });
  kicker(s, '04  ·  INTERFACEDESIGN');
  title(s, 'En digital fodboldoplevelse');
  const d = { x: 0.6, y: 2.2, w: 3.9, h: 2.194 };
  rect(s, { x: d.x, y: d.y - 0.18, w: d.w, h: 0.18, fill: { color: '1E1F1A' } }, '!!dbar');
  txt(s, '●  ●  ●   kitclubdk.myshopify.com', { x: d.x + 0.08, y: d.y - 0.165, w: 3, h: 0.15, fontSize: 6.5, color: '8C8677', objectName: '!!durl' });
  img(s, 'desktop.jpg', { x: d.x, y: d.y, w: d.w, h: d.h, objectName: '!!desktop' });
  txt(s, [
    { text: 'DESKTOP', options: { bold: true, charSpacing: 3, color: C.brass, fontSize: 11, breakLine: true } },
    { text: 'Trøjestang over hele bredden', options: { fontSize: 13, color: C.cream } },
  ], { x: d.x, y: 4.55, w: d.w, h: 0.6, objectName: 'dLbl' });
  // phone
  const ph = { x: 4.95, y: 1.72, w: 2.36, h: 4.98 };
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: ph.x, y: ph.y, w: ph.w, h: ph.h, rectRadius: 0.28, fill: { color: '0B0B09' }, line: { color: C.brass, width: 1 }, objectName: 'phone', shadow: { type: 'outer', color: '000000', opacity: 0.5, blur: 12, offset: 4, angle: 90 } });
  img(s, 'mobile.jpg', { x: ph.x + 0.12, y: ph.y + 0.16, w: 2.12, h: 4.59, objectName: 'mobile', altText: 'Faktisk screenshot af forsiden på mobil (390 px) med karrusel, pile og tæller' });
  txt(s, [
    { text: 'MOBIL · 390 PX', options: { bold: true, charSpacing: 3, color: C.brass, fontSize: 11, breakLine: true } },
    { text: 'Stangen bliver en karrusel med swipe, pile og tæller (1/3)', options: { fontSize: 13, color: C.cream } },
  ], { x: d.x, y: 5.35, w: 4.1, h: 0.85, objectName: 'mLbl' });
  // user tests
  const rx = 7.85, rw = 4.88;
  txt(s, 'BRUGERTEST · 3 DELTAGERE · 4 OPGAVER', { x: rx, y: 1.78, w: rw, h: 0.3, fontSize: 11, bold: true, charSpacing: 3, color: C.brass, objectName: 'utHead' });
  hline(s, rx, 2.12, rw, C.brass, 0.75, 'utRule');
  txt(s, 'IMPLEMENTERET', { x: rx, y: 2.3, w: rw, h: 0.25, fontSize: 10.5, bold: true, charSpacing: 3, color: C.lime, objectName: 'impHead' });
  txt(s, [
    { text: '✓  Alle tre kunne lægge en trøje i kurven', options: { breakLine: true } },
    { text: '✓  Responsivt design: stang → karrusel' },
  ], { x: rx, y: 2.62, w: rw, h: 0.8, fontSize: 15, color: C.cream, paraSpaceAfter: 6, objectName: 'impBody' });
  txt(s, 'IDENTIFICERET · FREMTIDIGE FORBEDRINGER', { x: rx, y: 3.72, w: rw, h: 0.25, fontSize: 10.5, bold: true, charSpacing: 3, color: C.brass, objectName: 'futHead' });
  txt(s, [
    { text: '→  Fragtprisen skal være tydeligere', options: { breakLine: true } },
    { text: '→  Mål og stand skal op ved prisen', options: { breakLine: true } },
    { text: '→  Klub- og sæsonfiltre ved større sortiment' },
  ], { x: rx, y: 4.04, w: rw, h: 1.2, fontSize: 15, color: C.cream, paraSpaceAfter: 6, objectName: 'futBody' });
  txt(s, '“Nå, den står her. Den burde stå oppe ved prisen.” – Kasper om standen (bilag 7.6, opgave 2)', { x: rx, y: 5.5, w: rw, h: 0.6, fontFace: H, italic: true, fontSize: 13.5, color: C.muted, objectName: 'utQuote' });
  footer(s, 'Kilder: Rold (2024, s. 106–107); rapporten s. 8–9; bilag 5 og bilag 7.6. Screenshots: KITCLUB (2026a).', '04 / 07');
  click(s, [{ name: 'impHead', fx: 'fade', dur: 400 }, { name: 'impBody', fx: 'rise', delay: 120, dur: 500 }]);
  click(s, [{ name: 'futHead', fx: 'fade', dur: 400 }, { name: 'futBody', fx: 'rise', delay: 120, dur: 500 }, { name: 'utQuote', fx: 'fade', delay: 500, dur: 600 }]);
  notes[s._no] = `SLIDE 4 · fortsat – mobil og brugertest (anden del af ca. 45 sek.)

[Morph: desktop bliver til mobil]
Designet er responsivt: På mobil bliver stangen til en karrusel med swipe, pile og tæller.

[KLIK 1 – implementeret]
I brugertesten kunne alle tre lægge en trøje i kurven.

[KLIK 2 – forbedringer]
Men fragt, mål og stand skal op ved prisen, og filtre bliver relevante, når sortimentet vokser.`;
}

// =========================================================
// SLIDE 5 – Teknologien bag
// =========================================================
{
  const s = newSlide('Hovedpræsentation · 7 slides', 'morph');
  img(s, 'bg_dark.jpg', { x: 0, y: 0, w: 13.333, h: 7.5, objectName: 'bg' });
  kicker(s, '05  ·  E-HANDELSTEKNOLOGI');
  title(s, 'Teknologien bag');
  // storefront
  const d = { x: 0.6, y: 1.95, w: 2.3, h: 1.294 };
  rect(s, { x: d.x, y: d.y - 0.12, w: d.w, h: 0.12, fill: { color: '1E1F1A' } }, '!!dbar');
  img(s, 'desktop.jpg', { x: d.x, y: d.y, w: d.w, h: d.h, objectName: '!!desktop' });
  txt(s, [
    { text: 'BUTIKKEN', options: { fontSize: 11, bold: true, charSpacing: 3, color: C.brass, breakLine: true } },
    { text: 'Shopify Online Store 2.0 · tema baseret på Dawn 16.1.1', options: { fontSize: 14, color: C.cream } },
  ], { x: 3.15, y: 2.05, w: 3.85, h: 0.9, objectName: 'storeLbl' });
  // frontend tier
  txt(s, 'FRONTEND · TEMAET', { x: 0.6, y: 3.55, w: 6.4, h: 0.25, fontSize: 11, bold: true, charSpacing: 3, color: C.brass, objectName: 'feHead' });
  const fe = [['HTML', 'Struktur'], ['CSS', 'Layout og responsivt design'], ['Liquid', 'Dynamiske produktdata'], ['JavaScript', 'Interaktion · karrusel']];
  fe.forEach((f, i) => {
    const x = 0.6 + i * 1.63;
    s.addText([
      { text: f[0], options: { fontFace: H, fontSize: 17, bold: true, color: f[0] === 'Liquid' ? C.lime : C.cream, breakLine: true } },
      { text: f[1], options: { fontSize: 11.5, color: C.muted } },
    ], { shape: pres.shapes.RECTANGLE, x, y: 3.87, w: 1.5, h: 1.0, fill: { color: '1C1D17' }, line: { color: C.brass, width: 0.75 }, margin: [6, 8, 6, 8], valign: 'top', fontFace: B, objectName: 'fe' + i });
  });
  // shopify tier
  txt(s, 'SHOPIFY · SAAS-PLATFORMEN', { x: 0.6, y: 5.12, w: 6.4, h: 0.25, fontSize: 11, bold: true, charSpacing: 3, color: C.brass, objectName: 'spHead' });
  const sp = ['Produkter', 'Lager', 'Kurv', 'Checkout', 'Ordrer'];
  sp.forEach((t, i) => {
    const x = 0.6 + i * 1.3;
    s.addText(t, { shape: pres.shapes.RECTANGLE, x, y: 5.44, w: 1.12, h: 0.55, fill: { color: C.green }, line: { type: 'none' }, fontFace: B, fontSize: 13, bold: true, color: C.cream, align: 'center', valign: 'middle', margin: 0, objectName: 'sp' + i });
    if (i < 4) txt(s, '›', { x: x + 1.12, y: 5.44, w: 0.18, h: 0.55, fontSize: 16, color: C.brass, align: 'center', valign: 'middle', objectName: 'spA' + i });
  });
  txt(s, 'Shopify står for hosting, sikkerhed og betaling – jeg for tema, apps, adgangskoder og persondata.', { x: 0.6, y: 6.12, w: 6.4, h: 0.5, fontSize: 12, color: C.muted, objectName: 'spNote' });
  // code
  const cx = 7.45, cw = 5.28;
  rect(s, { x: cx, y: 1.83, w: cw, h: 2.05, fill: { color: '0C0D0A' }, line: { color: C.line, width: 0.75 } }, 'codeBox');
  txt(s, 'kc-boutique-wall-item.liquid · linje 19 og 26 (bilag 5)', { x: cx + 0.18, y: 1.93, w: cw - 0.3, h: 0.22, fontFace: M, fontSize: 8.5, color: '8C8677', objectName: 'codeHead' });
  const ln = (n) => ({ text: n + '  ', options: { color: '6E6A5E' } });
  const tk = (t) => ({ text: t, options: { color: C.lime, bold: true } });
  const pl = (t, br) => ({ text: t, options: { color: C.cream, breakLine: !!br } });
  txt(s, [
    ln('19'), pl('<a class="kc-boutique-product"', true),
    pl('      href="'), tk('{{ product.url }}'), pl('">', true),
    pl('…', true),
    ln('26'), pl('<span class="kc-boutique-price" …>', true),
    pl('      … '), tk('{{ product.price | money_with_currency }}'), pl('', false),
  ], { x: cx + 0.18, y: 2.25, w: cw - 0.3, h: 1.2, fontFace: M, fontSize: 11.5, objectName: 'code', lineSpacingMultiple: 1.05 });
  txt(s, 'Liquid indsætter produktets URL og pris fra Shopify i HTML’en', { x: cx + 0.18, y: 3.5, w: cw - 0.3, h: 0.25, fontSize: 11, italic: true, color: C.brass, objectName: 'codeCap' });
  // test order
  img(s, 'order_crop.jpg', { x: cx, y: 4.32, w: 2.85, h: 1.791, objectName: 'order', altText: 'Screenshot fra Shopify Admin: testordre #1001, betalt i testtilstand' });
  txt(s, 'TESTBETALING – IKKE ET KUNDESALG', { x: cx, y: 4.07, w: 2.85, h: 0.2, fontSize: 9, bold: true, charSpacing: 2, color: C.brass, objectName: 'orderTag' });
  txt(s, [
    { text: 'TESTORDRE #1001', options: { fontSize: 11, bold: true, charSpacing: 3, color: C.brass, breakLine: true } },
    { text: '✓ Testkøb gennemført', options: { fontSize: 13.5, color: C.cream, breakLine: true } },
    { text: '✓ Registreret i Shopify Admin', options: { fontSize: 13.5, color: C.cream, breakLine: true } },
    { text: '✓ Lager ændret fra 1 til 0', options: { fontSize: 13.5, color: C.cream } },
  ], { x: cx + 3.05, y: 4.32, w: 2.25, h: 1.6, paraSpaceAfter: 5, objectName: 'orderFacts' });
  txt(s, 'Før drift: rigtige betalinger, ordremails og GA4-e-handelshændelser skal verificeres.', { x: cx, y: 6.25, w: cw, h: 0.42, fontSize: 11, italic: true, color: C.muted, objectName: 'orderNote' });
  footer(s, 'Kilder: Bergfors (2025, s. 23–25, 38–44); rapporten s. 7–8; bilag 1, 4 og 5.', '05 / 07');
  click(s, [{ name: 'feHead', fx: 'fade', dur: 400 }].concat([0, 1, 2, 3].map(i => ({ name: 'fe' + i, fx: 'rise', delay: 100 + i * 130, dur: 450 }))).concat([
    { name: 'codeBox', fx: 'fade', delay: 500, dur: 400 }, { name: 'codeHead', fx: 'fade', delay: 500, dur: 400 }, { name: 'code', fx: 'wipeRight', delay: 650, dur: 700 }, { name: 'codeCap', fx: 'fade', delay: 1100, dur: 400 }]));
  click(s, [{ name: 'spHead', fx: 'fade', dur: 400 }].concat(sp.flatMap((_, i) => [{ name: 'sp' + i, fx: 'fade', delay: 100 + i * 160, dur: 350 }].concat(i < 4 ? [{ name: 'spA' + i, fx: 'fade', delay: 180 + i * 160, dur: 300 }] : []))).concat([{ name: 'spNote', fx: 'fade', delay: 950, dur: 400 }]));
  click(s, [{ name: 'orderTag', fx: 'fade', dur: 400 }, { name: 'order', fx: 'zoom', delay: 100, dur: 500 }, { name: 'orderFacts', fx: 'rise', delay: 400, dur: 500 }, { name: 'orderNote', fx: 'fade', delay: 700, dur: 500 }]);
  notes[s._no] = `SLIDE 5 · Teknologien bag (ca. 45 sek.)

Webshoppen kører på Shopify med et tema baseret på Dawn.

[KLIK 1 – frontend og kode]
HTML giver strukturen, CSS layoutet og det responsive design, og JavaScript styrer karrusellen. Liquid henter data fra Shopify – her produktets URL og pris.

[KLIK 2 – Shopify]
Shopify er en SaaS-platform, der står for produkter, lager, kurv, checkout og ordrer.

[KLIK 3 – testordre]
Testordre #1001 er en testbetaling, ikke et kundesalg. Den blev registreret i Shopify Admin, og lageret gik fra én til nul. Rigtige betalinger og ordremails skal testes før drift.`;
}

// =========================================================
// SLIDE 6 – Kan det betale sig?
// =========================================================
{
  const s = newSlide('Hovedpræsentation · 7 slides', 'fade');
  img(s, 'bg_dark.jpg', { x: 0, y: 0, w: 13.333, h: 7.5, objectName: 'bg' });
  kicker(s, '06  ·  ØKONOMISK GENNEMFØRLIGHED');
  title(s, 'Kan det betale sig?');
  txt(s, 'Normaldrift: 20 salg/md.  ·  750 kr. salgspris  ·  375 kr. indkøbspris  ·  CPA 40 kr.', { x: 0.6, y: 1.5, w: 9, h: 0.3, fontSize: 13.5, color: C.muted, objectName: 'assume' });
  // ledger
  const lx = 0.6, lw = 5.55; let ly = 2.05;
  txt(s, 'INDTJENING PR. KUNDE · ÉN TRØJE', { x: lx, y: ly, w: lw, h: 0.25, fontSize: 11, bold: true, charSpacing: 3, color: C.brass, objectName: 'lgHead' });
  hline(s, lx, ly + 0.33, lw, C.brass, 0.75, 'lgRule');
  const rows = [
    ['Kundebetaling inkl. 69 kr. fragt', '819,00', 0],
    ['Varekøb', '−375,00', 0],
    ['Brugtmoms (20 % af 444 kr.)', '−88,80', 0],
    ['Øvrige variable omkostninger*', '−104,23', 0],
    ['Dækningsbidrag før CPA', '250,97', 1],
    ['CPA · markedsføring pr. ny kunde', '−40,00', 0],
    ['Dækningsbidrag efter CPA', '210,97', 2],
  ];
  ly += 0.45;
  rows.forEach((r, i) => {
    const y = ly + i * 0.4 + (r[2] ? 0.04 : 0) + (i > 4 ? 0.04 : 0);
    if (r[2]) hline(s, lx, y - 0.04, lw, r[2] === 2 ? C.brass : C.line, r[2] === 2 ? 1.25 : 0.75, 'lgL' + i);
    txt(s, [
      { text: r[0], options: { bold: !!r[2], color: r[2] === 2 ? C.cream : (r[2] ? C.cream : 'D9D0BD') } },
    ], { x: lx, y: y + 0.02, w: 3.9, h: 0.34, fontSize: 15, valign: 'middle', objectName: 'lgT' + i });
    txt(s, r[1], { x: lx + 3.9, y: y + 0.02, w: lw - 3.9, h: 0.34, fontSize: 15, bold: !!r[2], color: r[2] === 2 ? C.lime : C.cream, align: 'right', valign: 'middle', objectName: 'lgV' + i });
  });
  txt(s, '* Hjemtagning og klargøring 29,60 · fragtlabel 47,20 · betalingsgebyr 17,43 · returreserve 10,00', { x: lx, y: 5.42, w: lw, h: 0.4, fontSize: 10, color: C.muted, objectName: 'lgFoot' });
  // scoreboard
  const bx = 6.75, bw = 5.98, by = 2.0, rh = 1.12;
  rect(s, { x: bx, y: by, w: bw, h: rh * 3 + 0.08, fill: { color: '0C0D0A' }, line: { color: C.brass, width: 1.25 } }, 'board');
  const tiles = [
    ['211', 'kr.', 'Dækningsbidrag pr. kunde', 'efter CPA – ikke nettooverskud'],
    ['95', 'kr.', 'Effektiv timeløn før skat', '3.883 kr./md. ÷ ca. 40,8 timer'],
    ['16.633', 'kr.', 'Kapitalbehov', 'ved et lager på 30 trøjer'],
  ];
  tiles.forEach((t, i) => {
    const y = by + 0.04 + i * rh;
    if (i) hline(s, bx + 0.25, y, bw - 0.5, C.line, 0.75, 'bdL' + i);
    txt(s, [
      { text: t[0], options: { fontFace: H, fontSize: 46, bold: true, color: C.cream } },
      { text: ' ' + t[1], options: { fontFace: H, fontSize: 20, color: C.brass } },
    ], { x: bx + 0.3, y: y + 0.12, w: 2.95, h: 0.88, valign: 'middle', objectName: 'num' + i });
    txt(s, [
      { text: t[2], options: { fontSize: 15, bold: true, color: C.cream, breakLine: true } },
      { text: t[3], options: { fontSize: 12, color: C.muted } },
    ], { x: bx + 3.3, y: y + 0.2, w: bw - 3.5, h: 0.75, valign: 'middle', objectName: 'lbl' + i });
  });
  // sensitivity
  const sy = 5.62;
  txt(s, 'FØLSOMHED · EFFEKTIV TIMELØN VED INDKØBSPRIS', { x: bx, y: sy, w: bw, h: 0.25, fontSize: 10.5, bold: true, charSpacing: 3, color: C.brass, objectName: 'sHead' });
  const sx0 = bx + 0.2, sx1 = bx + bw - 0.2, scale = (v) => sx0 + (v - 55) / (115 - 55) * (sx1 - sx0);
  hline(s, sx0, sy + 0.62, sx1 - sx0, C.line, 2, 'sAxis');
  [[66, '450 kr. → ca. 66 kr./t'], [95, 'Basis 375 kr. → 95 kr./t'], [105, '350 kr. → ca. 105 kr./t']].forEach((p, i) => {
    const x = scale(p[0]);
    s.addShape(pres.shapes.OVAL, { x: x - 0.08, y: sy + 0.54, w: 0.16, h: 0.16, fill: { color: i === 1 ? C.cream : C.brass }, line: { type: 'none' }, objectName: 'sDot' + i });
    const al = i === 0 ? 'left' : (i === 2 ? 'right' : 'center');
    const tx = i === 0 ? x - 0.1 : (i === 2 ? x - 2.1 + 0.1 : x - 1.05);
    txt(s, p[1], { x: tx, y: i === 1 ? sy + 0.76 : sy + 0.3, w: 2.1, h: 0.22, fontSize: 11, color: i === 1 ? C.cream : C.muted, align: al, objectName: 'sLbl' + i });
  });
  txt(s, 'Budgetscenarier – ikke realiserede resultater. Salgspris, indkøbspris, CPA og volumen er endnu ikke valideret i drift.', { x: lx, y: 5.95, w: lw, h: 0.6, fontSize: 11.5, italic: true, color: C.brass, objectName: 'disc' });
  footer(s, 'Kilder: rapporten s. 10–12; bilag 6 (KITCLUB, 2026b). Beløb i kr. inkl. moms.', '06 / 07');
  const lgNames = ['lgHead', 'lgRule'].concat(rows.flatMap((r, i) => (r[2] ? ['lgL' + i] : []).concat(['lgT' + i, 'lgV' + i])));
  let dly = 0;
  click(s, lgNames.map((n) => { const it = { name: n, fx: n.startsWith('lgT') || n.startsWith('lgV') ? 'wipeRight' : 'fade', delay: dly, dur: 350 }; if (n.startsWith('lgV')) dly += 170; return it; }).concat([{ name: 'lgFoot', fx: 'fade', delay: dly, dur: 400 }]));
  click(s, [{ name: 'board', fx: 'fade', dur: 400 }, { name: 'num0', fx: 'zoom', delay: 150, dur: 500 }, { name: 'lbl0', fx: 'fade', delay: 350, dur: 450 }]);
  click(s, [{ name: 'bdL1', fx: 'fade', dur: 300 }, { name: 'num1', fx: 'zoom', delay: 100, dur: 500 }, { name: 'lbl1', fx: 'fade', delay: 300, dur: 450 }]);
  click(s, [{ name: 'bdL2', fx: 'fade', dur: 300 }, { name: 'num2', fx: 'zoom', delay: 100, dur: 500 }, { name: 'lbl2', fx: 'fade', delay: 300, dur: 450 }]);
  click(s, ['sHead', 'sAxis', 'sDot0', 'sDot1', 'sDot2', 'sLbl0', 'sLbl1', 'sLbl2'].map((n, i) => ({ name: n, fx: 'fade', delay: i * 80, dur: 400 })).concat([{ name: 'disc', fx: 'fade', delay: 700, dur: 500 }]));
  notes[s._no] = `SLIDE 6 · Kan det betale sig? (ca. 60 sek.)

Nu til lad-sig-gørligheden. Tallene er budgetscenarier ved 20 salg om måneden.

[KLIK 1 – beregningen]
Kunden betaler 819 kroner inklusive fragt. Jeg trækker varekøbet på 375, brugtmomsen, de øvrige variable omkostninger og 40 kroner i CPA fra.

[KLIK 2] Det giver 211 kroner i dækningsbidrag pr. kunde. Det er ikke overskud – faste omkostninger og min tid er ikke trukket fra.
[KLIK 3] Med 3.883 kroner om måneden og cirka 41 timer bliver min timeløn 95 kroner før skat.
[KLIK 4] Et lager på 30 trøjer kræver 16.633 kroner – men det bygges op gradvist.

[KLIK 5 – følsomhed]
Indkøbsprisen er den store risiko: Ved 450 kroner falder timelønnen til 66. Tallene er ikke valideret i drift. Jeg accepterer en lav timeløn, fordi jeg geninvesterer.`;
}

// =========================================================
// SLIDE 7 – Første fløjt
// =========================================================
function closingScene(s, withAnim) {
  img(s, 'room.jpg', { x: 0, y: 0, w: 13.333, h: 7.5, objectName: 'endRoom' });
  img(s, 'grad_bottom.png', { x: 0, y: 0, w: 13.333, h: 7.5, objectName: 'endShade' });
  txt(s, 'HISTORIEN FORTSÆTTER.', { x: 1.67, y: 4.62, w: 10, h: 0.6, fontFace: H, fontSize: 34, bold: true, charSpacing: 4, align: 'center', color: C.cream, objectName: 'endHead' });
  img(s, 'wordmark.png', { x: 5.27, y: 5.42, w: 2.8, h: 0.581, objectName: 'endWord', altText: 'KITCLUB' });
  txt(s, 'FODBOLDHISTORIE.  PÅ BØJLE.', { x: 3.67, y: 6.14, w: 6, h: 0.28, fontSize: 12, bold: true, charSpacing: 6, color: C.brass, align: 'center', objectName: 'endTag' });
  txt(s, [{ text: 'kitclubdk.myshopify.com', options: { hyperlink: { url: 'https://kitclubdk.myshopify.com/', tooltip: 'Åbn KITCLUB-webshoppen' }, color: C.cream } }], { x: 4.67, y: 6.58, w: 4, h: 0.28, fontSize: 12, align: 'center', objectName: 'endUrl' });
  txt(s, [{ text: 'Arkiv ›', options: { hyperlink: { slide: PDF ? 10 : 9, tooltip: 'Backup-slides til eksaminationen' }, color: C.muted } }], { x: 11.73, y: 7.0, w: 1.0, h: 0.26, fontSize: 9.5, align: 'right', objectName: 'endArch' });
  txt(s, 'Stemningsbillede · AI-genereret', { x: 0.6, y: 7.0, w: 3, h: 0.26, fontSize: 9, color: C.muted, objectName: 'endAi' });
  if (withAnim) click(s, [
    { name: 'endRoom', fx: 'fade', dur: 1400 }, { name: 'endShade', fx: 'fade', dur: 1400 }, { name: 'endAi', fx: 'fade', delay: 600, dur: 600 },
    { name: 'endHead', fx: 'rise', delay: 900, dur: 800 }, { name: 'endWord', fx: 'fade', delay: 1400, dur: 700 },
    { name: 'endTag', fx: 'fade', delay: 1700, dur: 600 }, { name: 'endUrl', fx: 'fade', delay: 1900, dur: 600 }, { name: 'endArch', fx: 'fade', delay: 1900, dur: 600 }]);
}
{
  const s = newSlide('Hovedpræsentation · 7 slides', 'fade');
  img(s, 'bg_green.jpg', { x: 0, y: 0, w: 13.333, h: 7.5, objectName: 'bg' });
  kicker(s, '07  ·  BESLUTNING');
  title(s, 'Første fløjt');
  txt(s, 'Jeg går videre med en lille pilot – inden for mit acceptable tab.', { x: 0.6, y: 1.5, w: 9, h: 0.35, fontSize: 15, color: C.muted, objectName: 'sub' });
  // walkway line
  hline(s, 0.6, 2.32, 12.13, C.brass, 1.25, 'path');
  const ph = [
    ['1', 'Start småt', ['Tre eksisterende trøjer', 'Ca. 1.100 kr. i likviditet til piloten', 'Affordable loss: maks. 1.500 kr. og 15 timer']],
    ['2', 'Test idéen', ['Første mål: 2–5 salg og ét samlekøb', 'Bedre produktinfo: fragt, mål, stand', 'Registrér indkøbspris, salgspris, liggetid og tid']],
    ['3', 'Byg lageret op', ['Geninvestér – 0 kr. i udbetaling i starten', 'Gradvist mod 30–50 trøjer', '20–30 salg/md., hvis piloten understøtter det']],
  ];
  ph.forEach((p, i) => {
    const x = 0.6 + i * 4.14, n = 'ph' + i;
    s.addShape(pres.shapes.OVAL, { x: x - 0.0, y: 2.2, w: 0.24, h: 0.24, fill: { color: i === 0 ? C.lime : C.brass }, line: { color: C.ink, width: 1.5 }, objectName: n + 'Dot' });
    txt(s, [
      { text: 'FASE ' + p[0], options: { fontSize: 11, bold: true, charSpacing: 4, color: C.brass, breakLine: true } },
      { text: p[1], options: { fontFace: H, fontSize: 24, bold: true, color: C.cream } },
    ], { x, y: 2.62, w: 3.85, h: 0.85, objectName: n + 'Head' });
    txt(s, p[2].map((t, j) => ({ text: t, options: { bullet: { code: '2014' }, breakLine: j < 2 } })), { x, y: 3.52, w: 3.85, h: 1.45, fontSize: 14, color: C.cream, paraSpaceAfter: 5, objectName: n + 'Body' });
  });
  txt(s, [
    { text: 'IMAN  ', options: { bold: true, color: C.brass, charSpacing: 3 } },
    { text: 'means at hand: tre trøjer, kamera, webshop og mine Shopify-kompetencer   ·   ', options: { color: C.muted } },
    { text: 'AFFORDABLE LOSS', options: { bold: true, color: C.brass, charSpacing: 3 } },
    { text: '   ·   ', options: { color: C.muted } },
    { text: 'BOOTSTRAPPING', options: { bold: true, color: C.brass, charSpacing: 3 } },
  ], { x: 0.6, y: 5.12, w: 12.13, h: 0.3, fontSize: 12, objectName: 'theory' });
  txt(s, 'KITCLUB har potentiale til at blive et profitabelt hobbyprojekt, hvis indkøbspriserne kan holdes nede, og sortimentet bygges gradvist op.', { x: 0.6, y: 5.6, w: 11.0, h: 0.85, fontFace: H, italic: true, fontSize: 20, color: C.cream, objectName: 'concl' });
  footer(s, 'Kilder: Pedersen (u.å., s. 5–10, 48–49); rapporten s. 5 og 12; bilag 6.', '07 / 07');
  for (let i = 0; i < 3; i++) click(s, [{ name: 'ph' + i + 'Dot', fx: 'zoom', dur: 350 }, { name: 'ph' + i + 'Head', fx: 'rise', delay: 100, dur: 500 }, { name: 'ph' + i + 'Body', fx: 'fade', delay: 300, dur: 500 }]);
  click(s, [{ name: 'theory', fx: 'fade', dur: 500 }, { name: 'concl', fx: 'rise', delay: 300, dur: 700 }]);
  if (!PDF) closingScene(s, true);
  notes[s._no] = `SLIDE 7 · Første fløjt (ca. 35 sek.)

Min beslutning er at gå videre – men småt.

[KLIK 1] Jeg starter med mine tre trøjer. Piloten kræver cirka 1.100 kroner, og mit acceptable tab er 1.500 kroner og 15 timer.
[KLIK 2] Målet er 2–5 salg og ét samlekøb – og jeg måler alt.
[KLIK 3] Holder tallene, geninvesterer jeg og bygger op mod 30–50 trøjer.

[KLIK 4] Det er IMAN og bootstrapping: Jeg bruger det, jeg har.
KITCLUB kan blive et profitabelt hobbyprojekt, hvis indkøbspriserne holdes nede, og sortimentet bygges op gradvist.

[KLIK 5 – HISTORIEN FORTSÆTTER.] Tak.`;
}
if (PDF) {
  const s = newSlide('Hovedpræsentation · 7 slides', 'fade');
  s.background = { color: C.ink };
  closingScene(s, false);
}

// =========================================================
// ARKIV – backup slides
// =========================================================
const backups = [
  ['B1', 'IMAN-modellen anvendt på KITCLUB'],
  ['B2', 'Lean Canvas'],
  ['B3', 'EFU-modellen og købersegmenter'],
  ['B4', 'Metode, metodekritik og brugertests'],
  ['B5', 'Konkurrenter og markedsundersøgelse'],
  ['B6', 'Dækningsbidrag – detaljeret'],
  ['B7', 'Etableringsbudget, kapitalbehov og drift'],
  ['B8', 'Følsomhedsanalyse og risici'],
  ['B9', 'Tech stack: Shopify, frontend og backend'],
  ['B10', 'Kode, responsivt design og karrusel'],
  ['B11', 'Cookies, samtykke og juridiske forhold'],
  ['B12', 'AI-anvendelse og kilder'],
];
const INDEX_NO = slideNo + 1;
const SHORT = ['IMAN-modellen', 'Lean Canvas', 'EFU og segmenter', 'Metode og brugertests', 'Konkurrenter og marked', 'Dækningsbidrag', 'Budget og kapitalbehov', 'Følsomhed og risici', 'Tech stack', 'Kode og responsivt design', 'Cookies og jura', 'AI og kilder'];
{
  const s = newSlide('Arkiv · backup til eksaminationen', 'fade');
  img(s, 'bg_dark.jpg', { x: 0, y: 0, w: 13.333, h: 7.5, objectName: 'bg' });
  kicker(s, 'ARKIVET  ·  BACKUP TIL EKSAMINATIONEN');
  title(s, 'Bilagsarkiv');
  txt(s, 'Klik på et kort for at åbne emnet. Slides i arkivet er skjulte og vises kun via disse links.', { x: 0.6, y: 1.5, w: 10, h: 0.3, fontSize: 13, color: C.muted, objectName: 'sub' });
  backups.forEach((b, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 0.6 + col * 4.1, y = 2.05 + row * 1.15, w = 3.85, h = 0.95;
    rect(s, { x, y, w, h, fill: { color: C.cream }, shadow: { type: 'outer', color: '000000', opacity: 0.4, blur: 6, offset: 2, angle: 90 } }, 'card' + i);
    txt(s, [{ text: b[0], options: { hyperlink: { slide: INDEX_NO + 1 + i, tooltip: b[1] }, color: C.wood } }], { x: x + 0.2, y: y + 0.14, w: 0.8, h: 0.6, fontFace: H, fontSize: 24, bold: true, valign: 'middle', objectName: 'cardN' + i });
    txt(s, [{ text: SHORT[i], options: { hyperlink: { slide: INDEX_NO + 1 + i, tooltip: b[1] }, color: C.paperInk } }], { x: x + 1.0, y: y + 0.12, w: w - 1.1, h: 0.7, fontSize: 14, bold: true, valign: 'middle', objectName: 'cardT' + i });
  });
  txt(s, [{ text: '‹ Tilbage til slide 7', options: { hyperlink: { slide: 8, tooltip: 'Første fløjt' }, color: C.brass } }], { x: 0.6, y: 6.75, w: 3, h: 0.3, fontSize: 12, objectName: 'back' });
  footer(s, null, 'ARKIV');
  notes[s._no] = 'Arkivoversigt. Vises ikke i oplægget. Klik på et kort for at hoppe til backup-sliden; hver backup-slide har et “‹ Arkiv”-link tilbage hertil. Backup-slides er skjulte i diasshowet og springes over, hvis man bare klikker videre.';
}

function backupSlide(i, sub) {
  const s = newSlide('Arkiv · backup til eksaminationen', 'fade');
  anim[s._no].hidden = !PDF;
  img(s, 'bg_dark.jpg', { x: 0, y: 0, w: 13.333, h: 7.5, objectName: 'bg' });
  kicker(s, 'ARKIV  ·  ' + backups[i][0]);
  title(s, backups[i][1], { fontSize: 30, h: 0.7, w: 11 });
  if (sub) txt(s, sub, { x: 0.6, y: 1.42, w: 12, h: 0.32, fontSize: 13, color: C.muted, objectName: 'sub' });
  txt(s, [{ text: '‹ Arkiv', options: { hyperlink: { slide: INDEX_NO, tooltip: 'Tilbage til arkivoversigten' }, color: C.brass } }], { x: 11.33, y: 0.42, w: 1.4, h: 0.3, fontSize: 12, bold: true, align: 'right', objectName: 'back' });
  return s;
}
function card(s, x, y, w, h, name) { rect(s, { x, y, w, h, fill: { color: C.cream } }, name || 'card'); }
function cardText(s, x, y, w, h, head, body, o = {}) {
  const runs = [];
  if (head) runs.push({ text: head, options: { fontSize: 12, bold: true, charSpacing: 3, color: C.wood, breakLine: true } });
  (Array.isArray(body) ? body : [body]).forEach((b, j, arr) => runs.push({ text: b, options: Object.assign({ fontSize: o.fs || 13, color: C.paperInk, breakLine: j < arr.length - 1 }, o.bullet ? { bullet: { code: '2014' } } : {}) }));
  txt(s, runs, { x, y, w, h, paraSpaceAfter: o.psa || 4, objectName: o.name || 'ct' });
}
const TBL = (rows, o) => {
  const head = { bold: true, color: C.cream, fill: { color: C.green }, fontSize: o.fs || 12 };
  return rows.map((r, i) => r.map((c, j) => {
    const base = { fontFace: B, fontSize: o.fs || 12, color: C.paperInk, fill: { color: i % 2 ? 'E8DEC9' : C.cream }, margin: [3, 6, 3, 6], align: (o.right && j > 0) ? 'right' : 'left', valign: 'middle' };
    if (i === 0) return { text: c, options: Object.assign(base, head) };
    const bold = (o.boldRows || []).includes(i);
    return { text: c, options: Object.assign(base, bold ? { bold: true } : {}) };
  }));
};
function src(s, t) { footer(s, t, null); }

// B1 IMAN
{
  const s = backupSlide(0, 'Effectual tilgang: start fra det, jeg har – og arbejd i små skridt.');
  const items = [
    ['IMPACT STATEMENT', 'Gøre det nemmere og mere trygt at købe originale fodboldtrøjer med historie – og give private samlere en enkel måde at sælge på.'],
    ['MEANS AT HAND', 'Tre trøjer, plads til et lille lager, kamera og webshoppen. Kompetencer i Shopify, webdesign, markedsføring og AI. Svaghed: ægthed og varianter → hjælp fra en erfaren samler.'],
    ['AFFORDABLE LOSS', 'Højst 1.500 kr. og 15 timer i den første pilot. Piloten kan startes for ca. 1.100 kr. Bootstrapping: 0 kr. i udbetaling i starten.'],
    ['NETWORK & ENROLL OTHERS', 'Facebook-grupper, lokale samlere og sælgere som Søren, der kunne sælge “30, 40, måske flere” på én gang (R5, r. 24) – men der er ingen aftale.'],
  ];
  items.forEach((it, i) => {
    const x = 0.6 + (i % 2) * 6.15, y = 2.0 + Math.floor(i / 2) * 2.4;
    card(s, x, y, 5.95, 2.2, 'c' + i);
    txt(s, String(i + 1), { x: x + 0.25, y: y + 0.18, w: 0.6, h: 0.6, fontFace: H, fontSize: 30, bold: true, color: C.brass, objectName: 'n' + i });
    cardText(s, x + 0.95, y + 0.22, 4.8, 1.85, it[0], it[1], { fs: 14, name: 't' + i });
  });
  src(s, 'Kilder: Pedersen (u.å., s. 5–10, 48–49); Erhvervsakademi København (2026b, s. 1); rapporten s. 4–5; bilag 6.');
}
// B2 Lean canvas
{
  const s = backupSlide(1, 'Hvordan KITCLUB skaber, leverer og indfanger værdi.');
  const lc = [
    ['PROBLEM', 'Usikkerhed om ægthed, størrelse og stand. Privatsalg tager tid, og prisen er svær at sætte.'],
    ['LØSNING', 'Kontrollerede trøjer med mål, mærkefotos og standsskala. Bud før afsendelse og samlekøb.'],
    ['VÆRDITILBUD', 'Originale trøjer med historie, som kunden trygt kan købe. En nem vej til at sælge.'],
    ['KUNDESEGMENTER', 'Fans og samlere. Modekøbere som sekundært segment. Private sælgere er leverandører.'],
    ['KANALER', 'Webshop, Instagram, TikTok, Facebook-grupper og SEO. Sælgerformular og lokalt opkøb.'],
    ['NØGLETAL', 'Indkøbspris, dækningsbidrag efter CPA, liggetid, konvertering og tid pr. salg.'],
    ['OMKOSTNINGER', 'Varekøb, brugtmoms, fragt, betalingsgebyr, markedsføring, Shopify og egen tid.'],
    ['INDTÆGTER', 'Videresalg fra eget lager. Kunden betaler fragten.'],
    ['SÆRLIG FORDEL', 'Dansk fokus, personlig kontakt, afhentning og samlekøb. Svag – specialisterne tilbyder meget af det samme.'],
  ];
  lc.forEach((it, i) => {
    const x = 0.6 + (i % 3) * 4.1, y = 1.95 + Math.floor(i / 3) * 1.6;
    card(s, x, y, 3.95, 1.48, 'c' + i);
    cardText(s, x + 0.18, y + 0.14, 3.6, 1.25, it[0], it[1], { fs: 13, name: 't' + i });
  });
  src(s, 'Kilde: egen anvendelse af Pedersen (u.å., s. 64–67); rapporten s. 9, figur 2.');
}
// B3 EFU + segments
{
  const s = backupSlide(2, 'Egenskab → fordel → udbytte for begge kundegrupper, og hvem der køber.');
  const rows = [['', 'Egenskab', 'Fordel', 'Udbytte'],
    ['Køber', 'Billeder af mærker og produktkode, mål i cm, standsskala', 'Kunden kan selv kontrollere trøjen', 'Køber trygt og får en trøje, der passer'],
    ['Sælger', 'Bud før afsendelse, samlet betaling, afhentning', 'Ingen annoncering og spørgsmål', 'Bekvemmelighed og en fair pris for samlingen']];
  s.addTable(TBL(rows, { fs: 13 }), { x: 0.6, y: 1.95, w: 12.13, colW: [1.3, 3.9, 3.3, 3.63], objectName: 'efu' });
  const seg = [
    ['FANS · PRIMÆR', 'Kasper, fodboldfan', 'Klubtilhørsforhold og minder. Betaler normalt 300–500 kr. Vil filtrere på klub og have danske klubber.'],
    ['SAMLERE · PRIMÆR', 'Peter, samler', 'Historie, design og det sjældne. 400–600 kr. for almindelige, 800–1.500 kr. for ikoniske 90’er-trøjer.'],
    ['MODEKØBERE · SEKUNDÆR', 'Melanie, Vinted-køber', 'Vælger efter farve og pasform. Højst 300–400 kr. Vil have returret og MobilePay.'],
  ];
  seg.forEach((g, i) => {
    const x = 0.6 + i * 4.1;
    card(s, x, 3.95, 3.95, 2.55, 's' + i);
    txt(s, [
      { text: g[0], options: { fontSize: 11.5, bold: true, charSpacing: 3, color: C.wood, breakLine: true } },
      { text: g[1], options: { fontFace: H, fontSize: 19, bold: true, color: C.paperInk, breakLine: true } },
      { text: g[2], options: { fontSize: 13, color: C.paperInk } },
    ], { x: x + 0.2, y: 4.1, w: 3.55, h: 2.3, paraSpaceAfter: 5, objectName: 'st' + i });
  });
  src(s, 'Kilder: Pedersen (u.å., s. 56–57); Bork & Bergfors (2026, s. 18–19, 39–40); R1–R3 (bilag 7.1–7.3); rapporten s. 5–6.');
}
// B4 method
{
  const s = backupSlide(3, 'Fem semistrukturerede interviews (nov. 2026) + tre brugertests med tænke-højt.');
  const rows = [['Nr.', 'Profil', 'Guide', 'Varighed'],
    ['R1 Kasper', 'Fodboldfan, 27 år, 6–8 trøjer', 'Køber + brugertest', 'ca. 17 min.'],
    ['R2 Peter', 'Samler, 34 år, ca. 60 trøjer', 'Køber + brugertest', 'ca. 21 min.'],
    ['R3 Melanie', 'Studerende, 23 år, Vinted-køber', 'Køber + brugertest', 'ca. 14 min.'],
    ['R4 Mathias', 'Privat sælger, 31 år, 10–15 solgt', 'Sælger', 'ca. 16 min.'],
    ['R5 Søren', 'Samler, 46 år, 83 trøjer', 'Sælger', 'ca. 19 min.']];
  s.addTable(TBL(rows, { fs: 12 }), { x: 0.6, y: 1.95, w: 6.6, colW: [1.35, 2.75, 1.5, 1.0], objectName: 'resp' });
  const ut = [['Opgave', 'Resultat'],
    ['1. Find en trøje', 'Løst af alle tre – Kasper savner klubfilter'],
    ['2. Find størrelse og stand', 'Løst – men stand står for langt nede; Peter vil have cm'],
    ['3. Find pris inkl. levering', 'Kasper og Peter fandt først fragten i kurven'],
    ['4. Læg trøjen i kurven', 'Løst af alle tre uden problemer']];
  s.addTable(TBL(ut, { fs: 12 }), { x: 0.6, y: 3.75, w: 6.6, colW: [2.2, 4.4], objectName: 'ut' });
  card(s, 7.55, 1.95, 5.18, 4.75, 'crit');
  cardText(s, 7.8, 2.12, 4.7, 4.45, 'METODEKRITIK', [
    'Fem respondenter: viser forskellige erfaringer, men kan ikke generaliseres.',
    'Prisspørgsmål er hypotetiske – betalingsvilje er ikke købsadfærd.',
    'Jeg interviewede om min egen idé → risiko for høflige svar.',
    'Derfor vægt på konkrete erfaringer og svar, der taler imod idéen.',
    'Tematisk analyse i en datamatrice: købsmotiver, ægthed, betalingsvilje, udfordringer.',
    'Respondenter fundet via Facebook-grupper → interesserede deltagere.',
  ], { fs: 13, bullet: true, psa: 6, name: 'critT' });
  src(s, 'Kilder: Bergfors (u.å.-a, slide 7–17, 8–10, 28–31, 48–49); Bergfors (u.å.-b, slide 17, 21); rapporten s. 3, 9; bilag 7 og 7.6.');
}
// B5 competitors
{
  const s = backupSlide(4, 'KITCLUB behøver ikke en unik forretningsmodel – men skal kunne konkurrere på indkøb og omkostninger.');
  const rows = [['Aktør', 'Hvad de tilbyder', 'Betydning for KITCLUB'],
    ['Secondfootballshirts (DK)', '2.500+ unikke trøjer, standsvurdering, ægthedstjek, 30 dages returret. Messi Barcelona 06/07 (8/10): 1.549 kr.', 'Vigtigste konkurrent – kan ikke matches på udvalg'],
    ['Classic Football Shirts (UK)', 'International specialist, køber også samlinger', 'Told og moms efter Brexit gør det dyrere (R1, R2)'],
    ['Classickits / SocialFootballShirts', 'Opkøb af samlinger · standsvurdering og 30 dages returret', 'Danske alternativer for både købere og sælgere'],
    ['Vinted og DBA', 'Lavere priser, men svingende oplysninger – “en jungle” (R3, r. 14)', 'Markedsreference, indtil erhvervsmæssige køb er afklaret']];
  s.addTable(TBL(rows, { fs: 12 }), { x: 0.6, y: 1.95, w: 12.13, colW: [2.7, 5.4, 4.03], objectName: 'comp' });
  card(s, 0.6, 4.3, 5.95, 1.95, 'm1');
  cardText(s, 0.82, 4.45, 5.5, 1.75, 'MARKEDSTJEK · 23 ANNONCER (28.11.2026)', ['18 på DBA og 5 på Vinted, heraf 5 partier. To annoncer var kopier.', 'Gul Barcelona 05/06: 200 kr. på Vinted – lignende solgt for ca. 400 kr. på eBay.', 'Annoncepris ≠ salgspris: Barcelona 02/03 sat til 500 kr., hammerslag ca. 351 kr.'], { fs: 12.5, bullet: true, name: 'm1t' });
  card(s, 6.78, 4.3, 5.95, 1.95, 'm2');
  cardText(s, 7.0, 4.45, 5.5, 1.75, 'PRISTEST I INTERVIEWS', ['600 kr. privat vs. 819 kr. på webshop med dokumentation og returret.', 'Kasper vælger den private – vil højst betale ca. 100 kr. ekstra for tryghed.', 'Peter: en ny webshop “skal bevise det først” (R2, r. 28).'], { fs: 12.5, bullet: true, name: 'm2t' });
  src(s, 'Kilder: bilag 8; Secondfootballshirts (u.å.-a, u.å.-b); Classic Football Shirts (u.å.); Classickits (u.å.); SocialFootballShirts (u.å.-a, -b); R1–R3 (bilag 7); rapporten s. 6–7.');
}
// B6 DB detail
{
  const s = backupSlide(5, 'Én trøje = én beholdt ny kunde. Kunden betaler 69 kr. i fragt. Beløb i kr. inkl. moms.');
  const rows = [['Post', 'Regnegrundlag', 'Kr.'],
    ['Samlet kundebetaling', '750 kr. varepris + 69 kr. fragt', '819,00'],
    ['Varekøb fra privat', 'Forudsat indkøbspris', '−375,00'],
    ['Brugtmoms', '20 % × (819 − 375)', '−88,80'],
    ['Hjemtagning og handelsgebyr', 'Skøn pr. trøje', '−20,00'],
    ['Klargøring og emballage', '12 kr. inkl. moms: 12 / 1,25', '−9,60'],
    ['Fragtlabel (GLS)', 'GLS-pris 59 kr. inkl. moms: 59 / 1,25', '−47,20'],
    ['Betalingsgebyr', '1,9 % × 819 + 0,25 EUR × 7,46 (antaget)', '−17,43'],
    ['Retur- og tabsreserve', '8/92 retur pr. beholdt salg × 115 kr. tab', '−10,00'],
    ['Dækningsbidrag før CPA', '', '250,97'],
    ['CPA', 'Antagelse: organisk indhold og små annoncer', '−40,00'],
    ['Dækningsbidrag efter CPA', '', '210,97']];
  s.addTable(TBL(rows, { fs: 12.5, right: true, boldRows: [9, 11] }).map(r => { r[1].options.align = 'left'; return r; }), { x: 0.6, y: 1.95, w: 8.4, colW: [2.9, 4.2, 1.3], objectName: 'db' });
  card(s, 9.3, 1.95, 3.43, 4.7, 'n');
  cardText(s, 9.5, 2.1, 3.05, 4.4, 'VIGTIGT AT SKELNE', ['Dækningsbidraget er ikke overskud: faste omkostninger og min egen tid er ikke trukket fra.', 'Brugtmoms betales kun af avancen, når salgsprisen inkl. fragt overstiger indkøbsprisen.', 'Fragt 69 kr. dækker GLS-hjemlevering til 59 kr.; PakkeShop til 43 kr. kan blive billigere.'], { fs: 13, bullet: true, psa: 8, name: 'nt' });
  src(s, 'Kilder: bilag 6, tabel B6.1 (KITCLUB, 2026b); Skattestyrelsen (u.å.-a, 2026); GLS Denmark (u.å.); Shopify (u.å.-b); rapporten s. 10–11.');
}
// B7 budget
{
  const s = backupSlide(6, 'Lageret bygges op i takt med salget – kapitalbehovet skal ikke bruges på én gang.');
  const rows = [['Kr.', '15 trøjer', '30 trøjer', '45 trøjer'],
    ['Varekøb til lager', '5.625', '11.250', '16.875'],
    ['Hjemtagning og klargøring', '480', '960', '1.440'],
    ['Fragt, CPA og returer i første måned', '1.090', '2.180', '3.270'],
    ['Shopify, domæne og administration', '464', '558', '683'],
    ['Likviditetsbuffer', '1.093', '1.685', '2.278'],
    ['Kapitalbehov', '8.752', '16.633', '24.546']];
  txt(s, 'ETABLERINGSBUDGET (TABEL 1)', { x: 0.6, y: 1.9, w: 6, h: 0.25, fontSize: 11, bold: true, charSpacing: 3, color: C.brass, objectName: 'h1' });
  s.addTable(TBL(rows, { fs: 12.5, right: true, boldRows: [6] }), { x: 0.6, y: 2.22, w: 6.1, colW: [2.95, 1.05, 1.05, 1.05], objectName: 't1' });
  const r2 = [['Kr. pr. måned', '10 salg', '20 salg', '30 salg'],
    ['Vareomsætning', '7.500', '15.000', '22.500'],
    ['Dækningsbidrag efter CPA', '2.110', '4.219', '6.329'],
    ['Faste omkostninger', '−261', '−336', '−436'],
    ['Resultat før skat', '1.848', '3.883', '5.893'],
    ['Egen arbejdstid, timer', '21,7', '40,8', '60,0'],
    ['Effektiv timeløn', '85', '95', '98'],
    ['Break-even, antal salg', '2', '2', '3']];
  txt(s, 'MÅNEDLIGT DRIFTSBUDGET (TABEL 3)', { x: 6.95, y: 1.9, w: 6, h: 0.25, fontSize: 11, bold: true, charSpacing: 3, color: C.brass, objectName: 'h2' });
  s.addTable(TBL(r2, { fs: 12.5, right: true, boldRows: [4, 6] }), { x: 6.95, y: 2.22, w: 5.78, colW: [2.63, 1.05, 1.05, 1.05], objectName: 't2' });
  txt(s, [
    { text: 'Antagelse: ', options: { bold: true, color: C.cream } },
    { text: 'en trøje ligger i gennemsnit 45 dage på lager → 20 salg/md. kræver ca. 30 trøjer. Tid pr. salg ca. 88 min. (søgning 30, transport 10, kontrol 15, foto og katalog 15, pakning 10, kundeservice 5 + returtid). Ved 20 salg/md. overstiges 50.000 kr. på et år → momsregistrering.', options: { color: C.muted } },
  ], { x: 0.6, y: 5.55, w: 12.13, h: 0.9, fontSize: 12.5, objectName: 'note' });
  src(s, 'Kilder: bilag 6, tabel B6.2 (KITCLUB, 2026b); rapporten s. 10–11; Skattestyrelsen (u.å.-b). Beløb afrundede.');
}
// B8 sensitivity
{
  const s = backupSlide(7, 'Resultatet afhænger mest af priserne – især indkøbsprisen. Normaldrift: 20 salg/md.');
  const rows = [['Ændring', 'DB efter CPA', 'Resultat/md.', 'Timeløn'],
    ['Basis', '211', '3.883', '95'],
    ['Indkøbspris 350 kr.', '231', '4.283', '105'],
    ['Indkøbspris 425 kr. (+50)', '171', '3.083', '75'],
    ['Indkøbspris 450 kr.', '151', '2.683', '66'],
    ['Salgspris 700 kr. (−50)', '172', '3.102', '76'],
    ['CPA 65 kr. (+25)', '186', '3.383', '83'],
    ['Kun 10 salg med samme faste tid', '211', '1.773', '68'],
    ['Returer 15 %', '201', '3.677', '88'],
    ['To usælgelige trøjer på lager', '211', '2.671', '70'],
    ['Pessimistisk kombination', '81', '247', '7'],
    ['Optimistisk kombination', '291', '6.077', '150']];
  s.addTable(TBL(rows, { fs: 12, right: true, boldRows: [1] }), { x: 0.6, y: 1.95, w: 7.3, colW: [3.4, 1.3, 1.4, 1.2], objectName: 'sens' });
  card(s, 8.2, 1.95, 4.53, 4.75, 'r');
  cardText(s, 8.42, 2.1, 4.1, 4.5, 'RISICI OG MODTRÆK', [
    'Indkøbspris: Mathias og Søren afviser 350 kr. – Mathias overvejer 450 kr.',
    'Salgspris: købernes priser ligger ofte under 750 kr. i snit.',
    'Tid: 88 min. pr. salg – 5 min. sparet giver ca. 99 kr./t.',
    'Kopier og tillid: grundig kontrol, nej ved tvivl.',
    'Langsomme trøjer binder kapital → følg liggetiden.',
    'Modtræk: samlekøb – 20 trøjer for 5.000 kr. = 250 kr./stk. (417 kr. hvis kun 12 sælges).',
  ], { fs: 12.5, bullet: true, psa: 5, name: 'rt' });
  src(s, 'Kilder: bilag 6, tabel B6.3–B6.4 (KITCLUB, 2026b); R4 og R5 (bilag 7.4–7.5); rapporten s. 11–12. Pessimistisk: salgspris 700, indkøb 445, CPA 65, 15 % returer m.m.');
}
// B9 tech stack
{
  const s = backupSlide(8, 'Shopify Online Store 2.0 · tema “retro-perspective” baseret på Dawn 16.1.1.');
  // diagram
  const box = (x, y, w, h, head, body, dark, name) => s.addText([
    { text: head, options: { fontSize: 10.5, bold: true, charSpacing: 2, color: dark ? C.brass : C.wood, breakLine: true } },
    { text: body, options: { fontSize: 13, color: dark ? C.cream : C.paperInk } },
  ], { shape: pres.shapes.RECTANGLE, x, y, w, h, fill: { color: dark ? C.green : C.cream }, line: { type: 'none' }, margin: [6, 10, 6, 10], valign: 'top', fontFace: B, objectName: name });
  box(0.6, 2.0, 2.6, 1.0, 'KØBER', 'Produkt → kurv → checkout', false, 'k');
  box(0.6, 3.3, 2.6, 1.0, 'SÆLGER', 'Henvendelse via formular', false, 'se');
  box(3.75, 2.0, 3.3, 1.3, 'FRONTEND · BUTIK', 'Online Store 2.0, Dawn 16.1.1\nLiquid, JSON, HTML, CSS, JS', true, 'f');
  box(3.75, 3.55, 3.3, 1.05, 'BACKEND · SHOPIFY ADMIN', 'Produkter, varianter, lager, ordrer, Messaging', true, 'b');
  box(7.6, 2.0, 2.4, 0.85, 'CHECKOUT', 'Testbetaling · ordre #1001', false, 'c');
  box(7.6, 3.0, 2.4, 0.85, 'LEVERING', 'GLS · manuel klargøring', false, 'g');
  box(7.6, 4.0, 2.4, 0.85, 'WEBSTATISTIK', 'GA4 – efter samtykke', false, 'ga');
  [[3.2, 2.5, 0.55], [3.2, 3.8, 0.55], [7.05, 2.42, 0.55], [7.05, 3.42, 0.55], [7.05, 4.42, 0.55]].forEach((a, i) => s.addShape(pres.shapes.LINE, { x: a[0], y: a[1], w: a[2], h: 0, line: { color: C.brass, width: 1.25, endArrowType: 'triangle' }, objectName: 'ar' + i }));
  card(s, 10.3, 2.0, 2.43, 2.85, 'sx');
  cardText(s, 10.45, 2.12, 2.15, 2.65, 'ANSVAR', ['Shopify (SaaS): hosting, sikkerhed i systemet, kurv, betaling.', 'Mig: adgangskoder, apps og persondata.'], { fs: 12, bullet: true, name: 'sxt' });
  const rows = [['Funktion', 'Løsning', 'Anvendelse'],
    ['Lager og checkout', 'Shopify (testbetaling)', 'Én enhed pr. trøje – kan ikke sælges to gange'],
    ['Sælgerformular', 'Shopifys kontaktformular', 'Henvendelser fra private sælgere (mangler samlinger)'],
    ['Mails', 'Shopify Messaging', 'Mail ved forladt checkout – slået fra (kræver samtykke)'],
    ['Mobilkarrusel', 'kc-boutique-carousel.js', 'Pile, swipe og tæller på forsiden'],
    ['Søgemaskiner', 'Automatisk sitemap.xml', 'Indeksering af produktsider; klub og sæson i titler'],
    ['Betaling', 'Shopify Payments', 'Kortgebyr i budgettet; MobilePay kan tilføjes (49 kr./md.)']];
  s.addTable(TBL(rows, { fs: 11.5 }), { x: 0.6, y: 4.9, w: 12.13, colW: [2.3, 3.0, 6.83], objectName: 'apps' });
  src(s, 'Kilder: Bergfors (2025, s. 23–25, 38–44, 73); Shopify (u.å.-a, -b); Google (u.å.); bilag 1–3; rapporten s. 7–8.');
}
// B10 code
{
  const s = backupSlide(9, 'Kode fra webshoppens tema – den står bag trøjestangen på forsiden (bilag 5).');
  img(s, 'code_liquid.jpg', { x: 0.6, y: 1.9, w: 6.9, h: 2.454, objectName: 'cl', altText: 'Kodeudsnit: snippets/kc-boutique-wall-item.liquid linje 18–28' });
  img(s, 'code_css.jpg', { x: 0.6, y: 4.5, w: 6.9, h: 2.454, objectName: 'cc', altText: 'Kodeudsnit: assets/kc-boutique-wall.css linje 20, 22, 49, 60 og 62' });
  card(s, 7.8, 1.9, 4.93, 2.45, 'e1');
  cardText(s, 8.0, 2.02, 4.55, 2.25, 'HTML + LIQUID', ['Hver trøje er et <li> med et link <a>, et billede <img> og en etiket <span>.', '{{ product.url }} giver produktsidens adresse; {{ product.price | money_with_currency }} viser prisen. Mangler pris, vises “afventer”.'], { fs: 12.5, bullet: true, name: 'e1t' });
  card(s, 7.8, 4.5, 4.93, 2.45, 'e2');
  cardText(s, 8.0, 4.62, 4.55, 2.25, 'CSS + JAVASCRIPT', ['Store skærme: trøjerne placeres absolut langs stangen (left 46,2 %, 66,6 % og 87 %).', '@media (max-width: 1199px): display:flex, overflow-x:auto og scroll-snap → vandret karrusel.', 'kc-boutique-carousel.js tilføjer pile og tæller.'], { fs: 12.5, bullet: true, name: 'e2t' });
  src(s, 'Kilder: bilag 5, figur B5.1–B5.4 (KITCLUB, 2026a); Bergfors (2025, s. 38–44); Rold (2024, s. 106–107). Testet i bredderne 390, 820 og 1.440 px (bilag 1).');
}
// B11 legal
{
  const s = backupSlide(10, 'Hvad er på plads – og hvad skal testes, før KITCLUB går i kommerciel drift.');
  const cols = [
    ['COOKIES OG SAMTYKKE', ['Cookiebanner: Google Analytics aktiveres først efter accept – testet.', 'Påmindelser og nyhedsbreve kræver forudgående samtykke → mail ved forladt checkout er slået fra.', 'Sælgerformularens oplysninger bruges kun til at give et bud.'], 'Digitaliseringsstyrelsen (2025); Forbrugerombudsmanden (2021, s. 21–22); Datatilsynet (u.å.)'],
    ['FORBRUGERRET', ['Handelsbetingelser, privatlivspolitik og fragt-/returvilkår ligger på siden.', 'Brugte varer online: 14 dages fortrydelsesret og 2 års reklamationsret.', 'Elektronisk fortrydelsesfunktion (forbrugeraftalelovens § 20 a) skal testes før drift.'], 'Konkurrence- og Forbrugerstyrelsen (u.å.); Lov nr. 723 (2025)'],
    ['MOMS OG PLATFORME', ['Brugtmomsordningen: 20 % af avancen.', 'Over 50.000 kr. på et år → momsregistrering; ved samlekøb angives pris pr. trøje.', 'Vinteds vilkår begrænser brug til private formål → kun markedsreference.', 'AI-genererede billeder er mærket “AI-genereret”.'], 'Skattestyrelsen (u.å.-a, u.å.-b, 2026); Vinted (2026)'],
  ];
  cols.forEach((c, i) => {
    const x = 0.6 + i * 4.1;
    card(s, x, 1.95, 3.95, 4.75, 'l' + i);
    cardText(s, x + 0.2, 2.1, 3.55, 3.85, c[0], c[1], { fs: 13, bullet: true, psa: 7, name: 'lt' + i });
    txt(s, c[2], { x: x + 0.2, y: 6.0, w: 3.55, h: 0.6, fontSize: 9.5, italic: true, color: C.paperMuted, objectName: 'ls' + i });
  });
  src(s, 'Kilder: rapporten s. 8–9, 11; bilag 1 og 3.');
}
// B12 AI & sources
{
  const s = backupSlide(11, 'AI er brugt efter EK’s regler (Erhvervsakademi København, 2026a, s. 11).');
  card(s, 0.6, 1.95, 5.3, 3.9, 'ai');
  cardText(s, 0.8, 2.1, 4.9, 4.5, 'AI I OPGAVEN OG WEBSHOPPEN', [
    'OpenAI Codex (GPT-6.2 Sol): design af webshoppens hero-sektion.',
    'Codex og Claude Opus 5.5: tekstudkast, sproglig revision, faglig sparring og kontrol af beregninger.',
    'OpenAIs billedgenerering: stemningsbilleder på forsiden – mærket “AI-genereret”. Produktfotos er rigtige fotos.',
    'Webshoppens tekster er genereret med AI.',
    'Interviews transskriberet og renskrevet med GPT-6.2 Sol og gennemgået af mig.',
    'Denne præsentation: stemningsbilleder er beskæringer af rapportens AI-genererede forside; layout udarbejdet med AI-assistance.',
  ], { fs: 12.5, bullet: true, psa: 5, name: 'ait' });
  const refs = [
    'Bergfors, P. (2025). The role of technology in the development of e-commerce (2. udg.). TalentInsights Publishing.',
    'Bergfors, P. G. (u.å.-a). Videnskabsteori og metode: Kvalitative data, lektion 3 [PowerPoint]. EK.',
    'Bork, T., & Bergfors, P. (2026). Customer experience: Kundeoplevelse, kunderejse og personaer [Kompendium]. EK.',
    'Erhvervsakademi København. (2026b, 31. august). Webshop (1. eksterne) [Eksamensinstruks].',
    'KITCLUB. (2026a). KITCLUB – Vintage-fodboldtrøjer [Webshop]. https://kitclubdk.myshopify.com/',
    'KITCLUB. (2026b). KITCLUB_SORTIMENTSØKONOMI [Regneark]. Bilag 6.',
    'Pedersen, J. K. (u.å.). Kompendium til digital forretningsforståelse [Kompendium]. EK.',
    'Rold, M. (2024). Interfacedesign: Fra idé til digital prototype (2. udg.). Samfundslitteratur.',
    'OpenAI. (2026a). ChatGPT [Generativt AI-værktøj]. · Anthropic. (2026). Claude Opus 5.5 [Sprogmodel].',
  ];
  card(s, 6.15, 1.95, 6.58, 3.9, 'refs');
  txt(s, [{ text: 'UDVALGTE KILDER · APA 7', options: { fontSize: 12, bold: true, charSpacing: 3, color: C.wood, breakLine: true } }].concat(refs.map((r, j) => ({ text: r, options: { fontSize: 11, color: C.paperInk, breakLine: j < refs.length - 1 } }))), { x: 6.35, y: 2.1, w: 6.2, h: 4.5, paraSpaceAfter: 5, objectName: 'refsT' });
  src(s, 'Fuld litteraturliste: rapporten s. 13–15.');
}

// ---------- notes + write ----------
for (const [no, t] of Object.entries(notes)) pres._slides[no - 1].addNotes(t);
fs.mkdirSync(__dirname + '/out', { recursive: true });
pres.writeFile({ fileName: OUT }).then(() => {
  fs.writeFileSync(OUT.replace('.pptx', '.anim.json'), JSON.stringify(anim, null, 1));
  console.log('wrote', OUT, 'slides', slideNo);
});
