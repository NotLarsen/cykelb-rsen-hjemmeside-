// Nordic Design – eksamenspræsentation (pptxgenjs + OOXML-efterbehandling i post.py)
const pptxgen = require("pptxgenjs");
const fs = require("fs");
const path = require("path");
const { applyTheme } = require("/root/.claude/skills/synced/6da9565c-00ea-4b1d-8c99-ca276fb754d3_9389dc25-b961-4b05-86d0-be819a0450af/pptx/scripts/apply_theme.js");

const IMG = (f) => path.join(__dirname, "img", f);
const OUT = process.argv[2] || "deck_raw.pptx";

const THEME = {
  name: "Nordic Design Editorial",
  headFontFace: "Bodoni Moda",
  bodyFontFace: "Inter",
  colors: {
    dk1: "151515", lt1: "F4F2EE", dk2: "3A3835", lt2: "E4E0D9",
    accent1: "8E9196", accent2: "6E6A64", accent3: "BFC1C4", accent4: "A8A49D",
    accent5: "2B2A28", accent6: "D6D1C9", hlink: "151515", folHlink: "6E6A64",
  },
};
const HEX = { ink: "151515", paper: "F4F2EE", silver: "8E9196", grey: "6E6A64", lightSilver: "BFC1C4", warm: "A8A49D", line: "D6D1C9" };

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.author = "Theiss Nickolai With Andersen";
pres.title = "Nordic Design – Webshop, 1. eksterne prøve";
const C = pres.SchemeColor;
const INK = C.text1, PAPER = C.background1, GREY = C.accent2, SILVER = C.accent1, LSILVER = C.accent3, WARM = C.accent4, LINE = C.accent6, PANEL = C.background2;
const HEAD = "+mj-lt", BODY = "+mn-lt";
const W = 13.333, H = 7.5, M = 0.6;

// ---------- registries for post-processing ----------
const ANIM = [];   // {slide, name, step, fx, delay}
const TRANS = {};  // slide -> {type, dur}
let SN = 0, OC = 0;
function nm(base) { OC += 1; return `${base || "nd"}_${SN}_${OC}`; }
function reg(opts, defBase) {
  const name = opts.name || nm(defBase);
  if (opts.anim) { const a = opts.anim; ANIM.push({ slide: SN, name, step: a.step, fx: a.fx || "fade", delay: a.d || 0, dur: a.dur || 500 }); }
  return name;
}

// ---------- layouts ----------
const phEyebrow = (dark) => ({ placeholder: { options: { name: "eyebrow", type: "body", x: M, y: 0.48, w: 9, h: 0.3, fontFace: BODY, fontSize: 10, charSpacing: 3, color: dark ? WARM : GREY, margin: 0, valign: "top" }, text: "" } });
const phTitle = (dark, w) => ({ placeholder: { options: { name: "title", type: "title", x: M, y: 0.78, w: w || 11.6, h: 0.72, fontFace: HEAD, fontSize: 30, bold: false, color: dark ? PAPER : INK, margin: 0, valign: "top", align: "left" }, text: "" } });
const phSub = (dark) => ({ placeholder: { options: { name: "subtitle", type: "body", x: M, y: 1.46, w: 9.5, h: 0.42, fontFace: HEAD, fontSize: 16, italic: true, color: dark ? WARM : GREY, margin: 0, valign: "top" }, text: "" } });
const phSource = (dark) => ({ placeholder: { options: { name: "source", type: "body", x: M, y: 7.02, w: 10.6, h: 0.26, fontFace: BODY, fontSize: 9, color: dark ? WARM : GREY, margin: 0, valign: "top" }, text: "" } });
const slideNo = (dark) => ({ x: 12.23, y: 7.0, w: 0.5, h: 0.28, fontFace: BODY, fontSize: 9, color: dark ? WARM : GREY, align: "right", margin: 0 });

pres.defineSlideMaster({ title: "ND Forside", background: { color: PAPER },
  objects: [phEyebrow(false),
    { placeholder: { options: { name: "title", type: "title", x: M, y: 1.75, w: 6.6, h: 2.9, fontFace: HEAD, fontSize: 92, bold: false, color: INK, margin: 0, valign: "top", align: "left", lineSpacingMultiple: 0.86 }, text: "" } },
    { placeholder: { options: { name: "subtitle", type: "body", x: M, y: 4.72, w: 5.6, h: 0.9, fontFace: HEAD, fontSize: 19, italic: true, color: GREY, margin: 0, valign: "top" }, text: "" } },
  ] });
pres.defineSlideMaster({ title: "ND Indhold lys", background: { color: PAPER }, objects: [phEyebrow(false), phTitle(false), phSub(false), phSource(false)], slideNumber: slideNo(false) });
pres.defineSlideMaster({ title: "ND Indhold mørk", background: { color: INK }, objects: [phEyebrow(true), phTitle(true), phSub(true), phSource(true)], slideNumber: slideNo(true) });
pres.defineSlideMaster({ title: "ND Statement mørk", background: { color: INK }, objects: [phEyebrow(true), phSource(true)], slideNumber: slideNo(true) });
pres.defineSlideMaster({ title: "ND Sektion", background: { color: INK },
  objects: [phEyebrow(true),
    { placeholder: { options: { name: "title", type: "title", x: M, y: 2.35, w: 6.2, h: 1.9, fontFace: HEAD, fontSize: 54, bold: false, color: PAPER, margin: 0, valign: "top", align: "left", lineSpacingMultiple: 0.9 }, text: "" } },
    { placeholder: { options: { name: "subtitle", type: "body", x: M, y: 4.35, w: 5.4, h: 0.9, fontFace: HEAD, fontSize: 17, italic: true, color: WARM, margin: 0, valign: "top" }, text: "" } },
  ], slideNumber: slideNo(true) });

// ---------- helpers ----------
const SECTIONS = new Set();
function newSlide(master, section, trans) {
  if (!SECTIONS.has(section)) { pres.addSection({ title: section }); SECTIONS.add(section); }
  const s = pres.addSlide({ masterName: master, sectionTitle: section });
  SN += 1; OC = 0; if (trans) TRANS[SN] = trans; return s;
}
function ph(s, name, text, extra) {
  s.addText(text, Object.assign({ placeholder: name }, extra || {}));
}
function T(s, text, o) {
  const name = reg(o, "txt");
  const opt = Object.assign({ isTextBox: true, margin: 0, fontFace: BODY, fontSize: 12, color: INK, valign: "top", objectName: name, paraSpaceAfter: 0 }, o);
  delete opt.anim; delete opt.name;
  s.addText(text, opt);
  return name;
}
function S(s, shape, o) {
  const name = reg(o, "shp");
  const opt = Object.assign({ objectName: name }, o); delete opt.anim; delete opt.name;
  s.addShape(shape, opt); return name;
}
function I(s, file, o) {
  const name = reg(o, "img");
  const opt = Object.assign({ path: IMG(file), objectName: name }, o); delete opt.anim; delete opt.name;
  s.addImage(opt); return name;
}
const hair = (color, w, dash) => ({ color: color || LINE, width: w || 0.75, dashType: dash || "solid" });
function Ring(s, x, y, d, extra) { return S(s, pres.shapes.OVAL, Object.assign({ name: "!!Ring", x, y, w: d, h: d, line: hair(LSILVER, 0.75), fill: { type: "none" } }, extra || {})); }
function hline(s, x, y, w, o) { return S(s, pres.shapes.LINE, Object.assign({ x, y, w, h: 0, line: hair(LINE, 0.75) }, o || {})); }
function vline(s, x, y, h, o) { return S(s, pres.shapes.LINE, Object.assign({ x, y, w: 0, h, line: hair(LINE, 0.75) }, o || {})); }
function dot(s, cx, cy, d, filled, color, o) {
  return S(s, pres.shapes.OVAL, Object.assign({ x: cx - d / 2, y: cy - d / 2, w: d, h: d, fill: filled ? { color: color || INK } : { color: PAPER }, line: { color: color || INK, width: 1 } }, o || {}));
}
function label(s, text, x, y, w, o) { return T(s, text.toUpperCase(), Object.assign({ x, y, w, h: 0.24, fontSize: 9, charSpacing: 2, color: GREY }, o || {})); }
function pill(s, text, x, y, w, dark, o) {
  const n1 = S(s, pres.shapes.ROUNDED_RECTANGLE, Object.assign({ x, y, w, h: 0.26, rectRadius: 0.13, fill: dark ? { color: INK } : { type: "none" }, line: { color: INK, width: 0.75 } }, o || {}));
  const o2 = Object.assign({ x, y, w, h: 0.26, fontSize: 8.5, charSpacing: 1.5, color: dark ? PAPER : INK, align: "center", valign: "middle", bold: true }, o || {});
  delete o2.name;
  const n2 = T(s, text.toUpperCase(), o2);
  return [n1, n2];
}
// Screens (same names on several slides -> Morph moves them)
const DESK_R = 2000 / 1250, MOB_R = 924 / 2000;
function deskShot(s, x, y, w) {
  const h = w / DESK_R;
  S(s, pres.shapes.RECTANGLE, { name: "!!DeskShadow", x, y, w, h, fill: { color: "FFFFFF" }, line: { type: "none" }, shadow: { type: "outer", blur: 14, offset: 4, angle: 90, color: "000000", opacity: 0.12 } });
  I(s, "shop_desktop.jpg", { name: "!!DeskShot", x, y, w, h, altText: "Skærmbillede af Nordic Designs forside på desktop" });
  S(s, pres.shapes.RECTANGLE, { name: "!!DeskFrame", x, y, w, h, fill: { type: "none" }, line: { color: "CFCAC2", width: 0.75 } });
}
function mobShot(s, x, y, w) {
  const h = w / MOB_R;
  S(s, pres.shapes.RECTANGLE, { name: "!!MobShadow", x, y, w, h, fill: { color: "FFFFFF" }, line: { type: "none" }, shadow: { type: "outer", blur: 16, offset: 5, angle: 90, color: "000000", opacity: 0.16 } });
  I(s, "pdp_mobile.jpg", { name: "!!MobShot", x, y, w, h, altText: "Skærmbillede af produktsiden for Sølvarmbånd på mobil" });
  S(s, pres.shapes.RECTANGLE, { name: "!!MobFrame", x, y, w, h, fill: { type: "none" }, line: { color: "CFCAC2", width: 0.75 } });
  return h;
}
const CUFF_R = 2400 / 1163;

// =====================================================================
// 0  FORSIDE
// =====================================================================
let s = newSlide("ND Forside", "Fremlæggelse (5 min.)", null);
ph(s, "eyebrow", "ERHVERVSAKADEMI KØBENHAVN · PROFESSIONSBACHELOR I E-HANDEL");
Ring(s, 6.95, 0.55, 6.4);
I(s, "cuff_bg.jpg", { name: "!!Cuff", x: 6.0, y: 2.15, w: 7.2, h: 7.2 / CUFF_R, altText: "Sølvarmbånd fra Nordic Design" });
ph(s, "title", "Nordic\nDesign");
ph(s, "subtitle", "Fra funktionel webshopprototype til konkurrencedygtig og rentabel forretning?");
T(s, "Theiss Nickolai With Andersen", { x: M, y: 6.28, w: 5.5, h: 0.28, fontSize: 12.5, bold: true, name: "!!Student" });
T(s, "Webshop – 1. eksterne prøve · E-handelsteknologi og Digital forretningsforståelse · December 2026", { x: M, y: 6.58, w: 6.6, h: 0.26, fontSize: 10, color: GREY });
T(s, "nordicdesign-dk.myshopify.com/da", { x: 9.3, y: 6.58, w: 3.43, h: 0.26, fontSize: 10, color: GREY, align: "right" });
s.addNotes(
`[0:00 – 0:08 · klik videre efter første sætning – Morph flytter armbåndet ind på næste slide]

Nordic Design er en Shopify-webshop med minimalistiske smykker til danske mænd mellem 20 og 29 år – drevet med dropshipping.`);

// =====================================================================
// 1  FORRETNINGSIDÉ
// =====================================================================
s = newSlide("ND Indhold lys", "Fremlæggelse (5 min.)", { type: "morph", dur: 850 });
ph(s, "eyebrow", "01 — FORRETNINGSIDÉ");
ph(s, "title", "Nordic Design");
ph(s, "subtitle", "Fra personlig interesse til digital forretningsmulighed");
ph(s, "source", "Kilde: Andersen (2026, s. 5–8); IMAN-modellen jf. Pedersen (u.å., s. 5–9).");
Ring(s, 8.35, 1.25, 4.6);
I(s, "cuff_bg.jpg", { name: "!!Cuff", x: 8.45, y: 2.45, w: 4.4, h: 4.4 / CUFF_R, altText: "Sølvarmbånd fra Nordic Design" });
T(s, "Sølvarmbånd · 799 kr. · fra webshoppen", { x: 8.45, y: 6.05, w: 4.4, h: 0.24, fontSize: 9.5, color: GREY, align: "center" });
[["Produkt", "Minimalistiske smykker til mænd"], ["Målgruppe", "Danske mænd\n20–29 år"], ["Model", "Shopify + dropshipping"]].forEach((f, i) => {
  const x = M + i * 2.6;
  label(s, f[0], x, 2.3, 2.3);
  T(s, f[1], { x, y: 2.58, w: 2.5, h: 0.75, fontFace: HEAD, fontSize: 17, lineSpacingMultiple: 0.95 });
});
hline(s, M, 3.6, 7.3);
const iman = [
  ["I", "Impact", "En personlig interesse for smykker og stil siden teenageårene – og ønsket om at give unge mænd en enkel vej til at udtrykke personlighed."],
  ["M", "Means at Hand", "Markedsføringsøkonom og e-handelsstuderende: markedsføring, digital forretningsforståelse, e-handelsteknologi samt erfaring med webshops og kundeservice."],
];
iman.forEach((r, i) => {
  const x = M + i * 3.75, st = { step: 1, d: i * 350 };
  T(s, r[0], { x, y: 3.78, w: 0.7, h: 0.85, fontFace: HEAD, fontSize: 50, color: SILVER, anim: st });
  T(s, r[1].toUpperCase(), { x: x + 0.72, y: 3.98, w: 2.7, h: 0.26, fontSize: 9, charSpacing: 2, color: GREY, anim: { step: 1, d: i * 350 } });
  T(s, r[2], { x, y: 4.6, w: 3.45, h: 1.2, fontSize: 12, color: INK, lineSpacingMultiple: 1.1, anim: { step: 1, d: i * 350 + 100 } });
});
T(s, "Mine kompetencer gør idéen mulig at bygge – men de beviser ikke, at nogen vil købe.", { x: M, y: 6.12, w: 7.4, h: 0.6, fontFace: HEAD, fontSize: 16, italic: true, anim: { step: 2 } });
s.addNotes(
`[0:08 – 0:25 · klik 1: IMAN · klik 2: refleksion]

Idéen udspringer af min Impact i IMAN-modellen: en personlig interesse for smykker og stil. Mine Means at Hand er min baggrund som markedsføringsøkonom og e-handelsstuderende, så jeg selv kan bygge, markedsføre og drive butikken.
[klik] Men kompetencer viser kun, at jeg kan levere – ikke at nogen vil købe. Derfor er min røde tråd: Hvordan bliver prototypen en rentabel forretning?`);

// =====================================================================
// 2  TEKNOLOGI
// =====================================================================
s = newSlide("ND Indhold lys", "Fremlæggelse (5 min.)", { type: "morph", dur: 800 });
ph(s, "eyebrow", "02 — TEKNOLOGI");
ph(s, "title", "Teknologien bag Nordic Design");
ph(s, "subtitle", "En funktionel prototype med mulighed for videreudvikling");
ph(s, "source", "Kilde: Andersen (2026, s. 11–13, 18–25). Testordre #1002 i Shopify Admin, 3. december 2026 (Bilag 4). Skærmbilleder: egen webshop.");
I(s, "cuff_bg.jpg", { name: "!!Cuff", x: 14.2, y: 0.4, w: 2.6, h: 2.6 / CUFF_R }); // parkeret uden for slidet (Morph)
deskShot(s, M, 2.2, 4.95);
mobShot(s, 4.72, 2.82, 1.36);
pill(s, "Live · desktop og mobil", M + 0.15, 2.36, 2.35, true);
T(s, [
  { text: "Shopify frem for WooCommerce: ", options: { bold: true } },
  { text: "lavere kompleksitet, tidsforbrug og startrisiko – mod mindre fleksibilitet på sigt." },
], { x: M, y: 5.42, w: 4.0, h: 0.42, fontSize: 9.5, color: INK, lineSpacingMultiple: 1.05 });
// Hub
const cx = 9.85, cy = 3.72, r = 1.5;
Ring(s, cx - r, cy - r, 2 * r, { line: hair(SILVER, 0.75) });
S(s, pres.shapes.OVAL, { x: cx - 0.74, y: cy - 0.74, w: 1.48, h: 1.48, fill: { color: INK }, line: { type: "none" }, name: "!!Hub" });
T(s, [{ text: "Shopify", options: { fontFace: HEAD, fontSize: 19, breakLine: true } }, { text: "backend · CMS", options: { fontSize: 8.5, charSpacing: 1 } }], { x: cx - 0.74, y: cy - 0.74, w: 1.48, h: 1.48, align: "center", valign: "middle", color: PAPER, name: "!!HubText" });
const nodes = [
  { a: -90, t: "Frontend", d: "HTML · CSS · JavaScript · Liquid", doc: true, pos: "top" },
  { a: -30, t: "Google Analytics", d: "brugeradfærd og konvertering", doc: true, pos: "right" },
  { a: 30, t: "Klaviyo", d: "opsat · flows ikke aktiveret", doc: true, pos: "right" },
  { a: 90, t: "Betaling", d: "testgateway · testordre gennemført", doc: true, pos: "bottom" },
  { a: 150, t: "Dropshipping-app", d: "CJdropshipping / NihaoJewelry", doc: false, pos: "left" },
  { a: -150, t: "Trustpilot", d: "anmeldelser · social proof", doc: false, pos: "left" },
];
nodes.forEach((n) => {
  const rad = (n.a * Math.PI) / 180, nx = cx + r * Math.cos(rad), ny = cy + r * Math.sin(rad);
  const st = { step: n.doc ? 1 : 2 };
  dot(s, nx, ny, 0.17, n.doc, INK, { anim: st });
  const run = [{ text: n.t, options: { bold: true, fontSize: 10.5, breakLine: true } }, { text: n.d + (n.doc ? "" : " · planlagt"), options: { fontSize: 9, color: GREY } }];
  let o = { h: 0.46, anim: { step: n.doc ? 1 : 2 } };
  if (n.pos === "top") Object.assign(o, { x: nx - 1.4, y: ny - 0.6, w: 2.8, align: "center", valign: "bottom" });
  if (n.pos === "bottom") Object.assign(o, { x: nx - 1.4, y: ny + 0.14, w: 2.8, align: "center" });
  if (n.pos === "right") Object.assign(o, { x: nx + 0.17, y: ny - 0.2, w: 1.55, align: "left" });
  if (n.pos === "left") Object.assign(o, { x: nx - 2.0, y: ny - 0.2, w: 1.83, align: "right" });
  T(s, run, o);
});
// legend
dot(s, 11.42, 5.6, 0.13, true, INK, { anim: { step: 2 } });
T(s, "dokumenteret", { x: 11.55, y: 5.5, w: 1.2, h: 0.2, fontSize: 9, color: GREY, anim: { step: 2 } });
dot(s, 11.42, 5.84, 0.13, false, INK, { anim: { step: 2 } });
T(s, "planlagt", { x: 11.55, y: 5.74, w: 1.2, h: 0.2, fontSize: 9, color: GREY, anim: { step: 2 } });
// Order flow
const fy = 6.42;
I(s, "testorder_head.jpg", { x: M - 0.02, y: 6.12, w: 1.6, h: 1.6 * 231 / 876, altText: "Udsnit af testordre #1002 i Shopify Admin: betalt, ikke klargjort", anim: { step: 3 } });
S(s, pres.shapes.RECTANGLE, { x: M - 0.02, y: 6.12, w: 1.6, h: 1.6 * 231 / 876, fill: { type: "none" }, line: { color: "CFCAC2", width: 0.75 }, anim: { step: 3 } });
label(s, "Valideret · testordre #1002", 2.35, 6.02, 4.2, { color: INK, bold: true, anim: { step: 3 } });
label(s, "Ikke valideret endnu", 7.15, 6.02, 4.2, { anim: { step: 4 } });
hline(s, 2.35, fy, 4.6, { line: hair(INK, 1), anim: { step: 3, fx: "wipeRight", dur: 600 } });
hline(s, 7.15, fy, 5.58, { line: hair(SILVER, 1, "dash"), anim: { step: 4, fx: "wipeRight", dur: 600 } });
const flow = [["Produktside", 1], ["Kurv og checkout", 1], ["Ordre i Shopify", 1], ["Ordre til leverandør", 0], ["Forsendelse", 0], ["Levering hos kunden", 0]];
flow.forEach((f, i) => {
  const x = f[1] ? 2.35 + i * 1.6 : 7.15 + (i - 3) * 1.9;
  const st = { step: f[1] ? 3 : 4, d: 120 * (i % 3) };
  dot(s, x + 0.07, fy, 0.13, !!f[1], f[1] ? INK : SILVER, { anim: st });
  T(s, f[0], { x, y: fy + 0.12, w: 1.6, h: 0.24, fontSize: 10, color: f[1] ? INK : GREY, anim: { step: st.step, d: st.d } });
});
s.addNotes(
`[0:25 – 1:10 · klik 1: dokumenteret · klik 2: planlagt · klik 3–4: ordreflow]

Teknisk er Shopify centrum: backend, CMS, betaling og hosting samlet ét sted. Frontenden er bygget i temasystemet med HTML, CSS, JavaScript og Liquid, og Google Analytics og Klaviyo er koblet på.
[klik] Trustpilot og dropshipping-appen er stadig planlagt.
Jeg valgte Shopify frem for WooCommerce, fordi det sænker kompleksitet, tidsforbrug og risiko. Prisen er mindre fleksibilitet på sigt.
[klik] Testordren viser, at flowet fra produktside til ordre virker.
[klik] Men den viser ikke, at leverandøren sender en pæn pakke til tiden. Dér går grænsen mellem en prototype og en forretning.`);

// =====================================================================
// 3  KUNDEVÆRDI
// =====================================================================
s = newSlide("ND Indhold lys", "Fremlæggelse (5 min.)", { type: "morph", dur: 800 });
ph(s, "eyebrow", "03 — KUNDEVÆRDI");
ph(s, "title", "Hvorfor skal kunden vælge Nordic Design?");
ph(s, "subtitle", "Fra funktionelt produkt til oplevet kundeværdi");
ph(s, "source", "Kilde: Andersen (2026, s. 8–10); Lean Canvas jf. Pedersen (u.å., s. 65–67). EFU-modellen: kildehenvisning med sidetal tilføjes.");
// parkerede skærmbilleder (Morph: glider ud til venstre og ind igen på slide 4)
deskShot(s, -6.2, 2.2, 4.95);
mobShot(s, -1.9, 2.82, 1.36);
I(s, "curb_bg.jpg", { name: "!!Hero3", x: 9.25, y: 0.6, w: 3.6, h: 3.6, altText: "Silver Curb Chain Necklace fra Nordic Design" });
Ring(s, 9.0, 0.35, 4.1);
T(s, "Silver Curb Chain Necklace · 599 kr.", { x: 9.05, y: 4.6, w: 3.9, h: 0.24, fontSize: 9.5, color: GREY, align: "center" });
// priser
const prices = [["599", "Nordic Design", INK, 64, 1], ["299", "Trendhim", GREY, 44, 2], ["299", "Northern Legacy", GREY, 44, 2]];
prices.forEach((p, i) => {
  const x = M + [0, 2.95, 5.45][i], st = { step: p[4], d: i === 2 ? 250 : 0 };
  T(s, [{ text: p[0], options: { fontFace: HEAD, fontSize: p[3], color: p[2] } }, { text: " kr.", options: { fontFace: HEAD, fontSize: 16, color: p[2] } }], { x, y: 2.05, w: 2.6, h: 1.15, valign: "bottom", anim: st });
  T(s, p[1], { x, y: 3.27, w: 2.4, h: 0.24, fontSize: 10.5, color: p[2] === INK ? INK : GREY, bold: i === 0, anim: { step: p[4], d: st.d } });
  S(s, pres.shapes.RECTANGLE, { x, y: 3.6, w: 2.4 * (+p[0]) / 599, h: 0.05, fill: { color: i === 0 ? INK : LSILVER }, line: { type: "none" }, anim: { step: p[4], d: st.d + 100, fx: "wipeRight" } });
});
T(s, "Rapportens priseksempler på halskæder – ikke nødvendigvis direkte sammenlignelige produkter. En dobbelt så høj pris kræver en tydeligere oplevet værdi.", { x: M, y: 3.82, w: 7.7, h: 0.45, fontSize: 10, color: GREY, anim: { step: 2, d: 400 } });
// EFU
label(s, "EFU · hypoteser, der skal valideres", M, 4.62, 4.4, { anim: { step: 3 } });
[["E", "Egenskab", "Minimalistisk design og sølvfarvet udtryk"], ["F", "Fordel", "Kan kombineres med forskellige outfits og bruges i hverdagen"], ["U", "Udbytte", "Kunden kan udtrykke sin personlige stil og identitet"]].forEach((e, i) => {
  const y = 4.95 + i * 0.62, st = { step: 3, d: i * 300 };
  T(s, e[0], { x: M, y: y - 0.06, w: 0.45, h: 0.55, fontFace: HEAD, fontSize: 26, color: SILVER, anim: st });
  T(s, [{ text: e[1] + "  ", options: { bold: true } }, { text: e[2] }], { x: M + 0.5, y: y + 0.02, w: 3.95, h: 0.52, fontSize: 11, lineSpacingMultiple: 1.05, anim: { step: 3, d: i * 300 } });
});
// differentiering
label(s, "Differentiering · forslag", 5.35, 4.62, 3.4, { anim: { step: 4 } });
["Storytelling og brandidentitet", "Inspirationsindhold med influencere", "Dokumenteret produktkvalitet", "En sammenhængende kundeoplevelse"].forEach((t, i) => {
  T(s, [{ text: ["i", "ii", "iii", "iv"][i] + "  ", options: { fontFace: HEAD, italic: true, color: SILVER, fontSize: 13 } }, { text: t }], { x: 5.35, y: 4.95 + i * 0.4, w: 3.5, h: 0.34, fontSize: 11, anim: { step: 4, d: i * 150 } });
});
// unfair advantage
label(s, "Unfair Advantage?", 9.2, 5.2, 3.6, { color: INK, bold: true, anim: { step: 5 } });
T(s, "Mit influencernetværk kan potentielt sænke CPA – men konkurrencefordelen er endnu ikke dokumenteret.", { x: 9.2, y: 5.5, w: 3.55, h: 1.0, fontFace: HEAD, fontSize: 14, italic: true, lineSpacingMultiple: 1.05, anim: { step: 5 } });
s.addNotes(
`[1:10 – 2:00 · klik 1–2: priser · klik 3: EFU · klik 4: differentiering · klik 5: Unfair Advantage]

Rapportens priseksempler viser Nordic Design til 599 kroner,
[klik] mens Trendhim og Northern Legacy ligger på 299. Produkterne er ikke direkte sammenlignelige, men er jeg dyrere, skal værdien opleves tydeligere.
[klik] Med EFU-modellen går jeg fra egenskab til udbytte: Det minimalistiske design gør smykket let at kombinere i hverdagen – og udbyttet er, at kunden udtrykker sin stil. Det er hypoteser, ikke fakta.
[klik] Differentieringen skal derfor bygges med storytelling, inspirationsindhold, dokumenteret kvalitet og en sammenhængende oplevelse.
[klik] Mit influencernetværk kan blive en Unfair Advantage – men det er ikke bevist endnu.`);

// =====================================================================
// 4  KONVERTERING
// =====================================================================
s = newSlide("ND Indhold lys", "Fremlæggelse (5 min.)", { type: "morph", dur: 800 });
ph(s, "eyebrow", "04 — KONVERTERING");
ph(s, "title", "En mere konverterende webshop");
ph(s, "subtitle", "Fra æstetik til købsbeslutning");
ph(s, "source", "Kilde: Andersen (2026, s. 10–12, 24–28); Design Thinking jf. Pedersen (u.å., s. 32–33); Google (u.å.). Konceptet er et forslag – ikke implementeret.");
I(s, "curb_bg.jpg", { name: "!!Hero3", x: 14.4, y: 0.55, w: 3.9, h: 3.9 }); // parkeret
const PH_Y = 2.45, PH_W = 2.0;
label(s, "I dag · live produktside", M, 2.12, 2.3);
const phH = mobShot(s, M, PH_Y, PH_W);
// konceptmock
const kx = 3.05;
Ring(s, kx - 0.55, PH_Y + 0.75, 3.1, { line: hair(LSILVER, 0.75) });
const K = (o) => Object.assign({ anim: { step: 1, fx: "zoom", dur: 600 } }, o);
pill(s, "Konceptforslag", kx, 2.07, 1.45, true, { anim: { step: 1 } });
S(s, pres.shapes.RECTANGLE, K({ x: kx, y: PH_Y, w: PH_W, h: phH, fill: { color: "FFFFFF" }, line: { color: "CFCAC2", width: 0.75 }, shadow: { type: "outer", blur: 16, offset: 5, angle: 90, color: "000000", opacity: 0.16 } }));
T(s, "Nordic Design", K({ x: kx, y: PH_Y + 0.06, w: PH_W, h: 0.2, fontSize: 8, bold: true, align: "center" }));
I(s, "lifestyle.jpg", K({ x: kx + 0.06, y: PH_Y + 0.3, w: PH_W - 0.12, h: (PH_W - 0.12) / (884 / 580), altText: "Lifestyle-billede fra webshoppen (forslag: smykker vist i brug)" }));
let ky = PH_Y + 0.3 + (PH_W - 0.12) / (884 / 580) + 0.06;
T(s, "Sølvarmbånd", K({ x: kx + 0.1, y: ky, w: 1.4, h: 0.24, fontFace: HEAD, fontSize: 12 }));
T(s, "799,00 kr", K({ x: kx + 1.2, y: ky + 0.04, w: 0.7, h: 0.2, fontSize: 8, align: "right" }));
ky += 0.3;
T(s, [{ text: "Materiale: ", options: { bold: true } }, { text: "[verificeres]" }], K({ x: kx + 0.1, y: ky, w: 1.8, h: 0.18, fontSize: 7.5, color: GREY }));
ky += 0.22;
S(s, pres.shapes.ROUNDED_RECTANGLE, K({ x: kx + 0.1, y: ky, w: 0.95, h: 0.2, rectRadius: 0.1, fill: { type: "none" }, line: { color: INK, width: 0.5 } }));
T(s, "Størrelsesguide", K({ x: kx + 0.1, y: ky, w: 0.95, h: 0.2, fontSize: 7, align: "center", valign: "middle" }));
ky += 0.26;
T(s, [{ text: "Levering: ", options: { bold: true } }, { text: "[efter testbestilling]", options: { breakLine: true } }, { text: "Retur: ", options: { bold: true } }, { text: "14 dages fortrydelsesret" }], K({ x: kx + 0.1, y: ky, w: 1.8, h: 0.32, fontSize: 7.5, color: GREY }));
ky += 0.38;
S(s, pres.shapes.RECTANGLE, K({ x: kx + 0.1, y: ky, w: 1.8, h: 0.27, fill: { color: INK }, line: { type: "none" } }));
T(s, "Læg i kurven", K({ x: kx + 0.1, y: ky, w: 1.8, h: 0.27, fontSize: 8, bold: true, color: PAPER, align: "center", valign: "middle" }));
ky += 0.34;
T(s, "Køb sammen", K({ x: kx + 0.1, y: ky, w: 1.8, h: 0.18, fontSize: 7.5, bold: true }));
ky += 0.2;
I(s, "curb_white.jpg", K({ x: kx + 0.1, y: ky, w: 0.42, h: 0.42 }));
I(s, "bracelet_white.jpg", K({ x: kx + 0.58, y: ky + 0.09, w: 0.42, h: 0.42 * 284 / 500 }));
T(s, "+ bundlepris", K({ x: kx + 1.08, y: ky + 0.12, w: 0.82, h: 0.18, fontSize: 7.5, color: GREY }));
ky += 0.5;
T(s, "Anmeldelser vises, når reelle anmeldelser foreligger", K({ x: kx + 0.1, y: ky, w: 1.8, h: 0.3, fontSize: 7, italic: true, color: GREY }));
// badges on mock
const badgeYs = [PH_Y + 0.4, PH_Y + 1.98, PH_Y + 2.2, PH_Y + 2.48, PH_Y + 2.86, PH_Y + 3.22, PH_Y + 3.88];
badgeYs.forEach((by, i) => {
  S(s, pres.shapes.OVAL, { x: kx + PH_W - 0.12, y: by, w: 0.24, h: 0.24, fill: { color: INK }, line: { color: "FFFFFF", width: 0.75 }, anim: { step: 2, d: i * 120 } });
  T(s, String(i + 1), { x: kx + PH_W - 0.12, y: by, w: 0.24, h: 0.24, fontSize: 8, bold: true, color: PAPER, align: "center", valign: "middle", anim: { step: 2, d: i * 120 } });
});
// annotation list
const ann = [
  ["Lifestyle-billeder", "smykket vist i brug · æstetik og inspiration"],
  ["Verificerede materialer", "svar på kvalitetstvivl · informationshierarki"],
  ["Størrelsesguide", "færre fejlkøb og returer · usability"],
  ["Levering og retur", "klare vilkår før checkout · tillid"],
  ["Tydelig CTA", "ét primært næste skridt · konverteringsoptimering"],
  ["Bundles og anbefalinger", "højere ordreværdi · mersalg"],
  ["Kundeanmeldelser", "først når de er reelle · social proof"],
];
label(s, "Hvad konceptet ændrer · og hvorfor", 5.65, 2.12, 5);
ann.forEach((a, i) => {
  const y = 2.45 + i * 0.37, st = { step: 2, d: i * 120 };
  T(s, String(i + 1), { x: 5.65, y, w: 0.3, h: 0.3, fontFace: HEAD, fontSize: 14, color: SILVER, anim: st });
  T(s, [{ text: a[0], options: { bold: true, color: INK } }, { text: "   " + a[1], options: { color: GREY } }], { x: 6.0, y: y + 0.03, w: 6.75, h: 0.28, fontSize: 11, anim: { step: 2, d: i * 120 } });
});
// hypothesis chain
label(s, "Hypotese · skal testes", 5.65, 5.15, 4, { color: INK, bold: true, anim: { step: 3 } });
const chain = ["Mindre usikkerhed", "Potentielt højere konverteringsrate", "Potentielt lavere CPA", "Bedre rentabilitet"];
const cw4 = [1.3, 2.0, 1.55, 1.35]; let cxp = 5.65;
chain.forEach((c, i) => {
  const x = cxp; cxp += cw4[i] + 0.32;
  T(s, c, { x, y: 5.45, w: cw4[i], h: 0.6, fontFace: HEAD, fontSize: 13.5, lineSpacingMultiple: 0.95, anim: { step: 3, d: i * 350 } });
  if (i < 3) T(s, "→", { x: x + cw4[i] + 0.02, y: 5.45, w: 0.3, h: 0.3, fontSize: 13, color: SILVER, anim: { step: 3, d: i * 350 + 175 } });
});
// GA
label(s, "Måles i Google Analytics", 5.65, 6.25, 2.6, { anim: { step: 4 } });
["Visninger", "Add to cart", "Checkout", "Køb"].forEach((g, i) => {
  const x = 8.45 + i * 1.08, wv = 1.0 - i * 0.15;
  S(s, pres.shapes.RECTANGLE, { x, y: 6.25, w: wv, h: 0.06, fill: { color: i === 3 ? INK : LSILVER }, line: { type: "none" }, anim: { step: 4, d: i * 150, fx: "wipeRight" } });
  T(s, g, { x, y: 6.36, w: 1.08, h: 0.22, fontSize: 9.5, anim: { step: 4, d: i * 150 } });
});
s.addNotes(
`[2:00 – 2:50 · klik 1: koncept · klik 2: forbedringer · klik 3: hypotese · klik 4: måling]

Produktsiden er stedet, hvor æstetik skal blive til en købsbeslutning. I dag er den enkel, men efterlader spørgsmål om materiale, levering og troværdighed.
[klik] Konceptet til højre er et forslag, ikke implementeret:
[klik] lifestyle-billeder, verificerede materialer, størrelsesguide, levering og retur, en tydelig CTA og bundles. Anmeldelser kommer først på, når de er reelle. Det er informationshierarki: Svaret skal stå dér, hvor kunden tvivler.
[klik] Min hypotese er: Mindre usikkerhed kan give højere konvertering, lavere CPA og bedre rentabilitet.
[klik] Det tester jeg i Google Analytics ved at følge tragten fra produktvisning til køb.`);

// =====================================================================
// 5  ØKONOMI
// =====================================================================
s = newSlide("ND Indhold lys", "Fremlæggelse (5 min.)", { type: "morph", dur: 750 });
ph(s, "eyebrow", "05 — ØKONOMI");
ph(s, "title", "Hvad skal der til, før økonomien fungerer?");
ph(s, "subtitle", "Rentabiliteten afhænger af mere end et positivt budget");
ph(s, "source", "Kilde: Andersen (2026, s. 14–16); Affordable Loss og bootstrapping jf. Pedersen (u.å., s. 8, 48). Følsomhedsanalysen er ny og udarbejdet til fremlæggelsen.");
const rows = [
  { q: "1 · Hvad tjenes pr. kunde inkl. CPA?", big: "293,96 kr.", note: [{ text: "Rapportens tal – ikke verificeret. ", options: { bold: true, color: INK } }, { text: "Posterne s. 15 giver 331,26 kr. (+37,30 kr.)" }], flag: true },
  { q: "2 · Hvad er den effektive timeløn?", big: "284,50 kr./t", note: [{ text: "5.690 kr. ÷ 20 t/md. (basis) · bygger på 293,96 kr. · ekskl. etableringstid" }] },
  { q: "3 · Hvad er kapitalbehovet?", big: "3.021 kr.", note: [{ text: "30 % af Affordable Loss på 10.000 kr. · bootstrapping" }], bar: true },
];
rows.forEach((rw, i) => {
  const y = 2.15 + i * 1.45, st = { step: i + 1 };
  label(s, rw.q, M, y, 5.8, { anim: st });
  T(s, rw.big, { x: M, y: y + 0.24, w: 4.2, h: 0.8, fontFace: HEAD, fontSize: 40, anim: { step: i + 1, fx: "zoom", dur: 600 } });
  if (rw.flag) pill(s, "Afklares", 4.5, y + 0.5, 1.0, true, { anim: { step: i + 1, d: 300 } });
  T(s, rw.note, { x: M, y: y + 1.04, w: 5.7, h: 0.4, fontSize: 9.5, color: GREY, anim: { step: i + 1, d: 200 } });
  if (rw.bar) {
    S(s, pres.shapes.RECTANGLE, { x: 3.4, y: y + 0.62, w: 2.6, h: 0.08, fill: { color: LINE }, line: { type: "none" }, anim: { step: i + 1, d: 200 } });
    S(s, pres.shapes.RECTANGLE, { x: 3.4, y: y + 0.62, w: 2.6 * 0.3021, h: 0.08, fill: { color: INK }, line: { type: "none" }, anim: { step: i + 1, d: 400, fx: "wipeRight" } });
    T(s, "10.000 kr.", { x: 5.0, y: y + 0.34, w: 1.0, h: 0.22, fontSize: 9, color: GREY, align: "right", anim: { step: i + 1, d: 200 } });
  }
});
// sensitivity chart (built as shapes so each bar can be animated)
const CX0 = 7.15, BASE = 5.05, SCALE = 2.25 / 431.26, DBF = 481.26;
label(s, "Ny følsomhedsanalyse · DB efter CPA pr. kunde", CX0, 2.18, 5.6, { color: INK, bold: true, anim: { step: 4 } });
hline(s, CX0, BASE, 5.55, { line: hair(SILVER, 0.75), anim: { step: 4 } });
const cpas = [50, 100, 150, 200, 300, 400];
cpas.forEach((c, i) => {
  const v = DBF - c, x = CX0 + 0.1 + i * 0.78, hgt = v * SCALE, base = c === 150;
  const st = { step: 4, d: 150 + i * 120, fx: "wipeUp", dur: 500 };
  S(s, pres.shapes.RECTANGLE, { x, y: BASE - hgt, w: 0.5, h: hgt, fill: { color: base ? INK : LSILVER }, line: { type: "none" }, anim: st });
  T(s, v.toFixed(2).replace(".", ","), { x: x - 0.2, y: BASE - hgt - 0.27, w: 0.9, h: 0.22, fontSize: 9.5, bold: base, align: "center", anim: { step: 4, d: 250 + i * 120 } });
  T(s, String(c), { x: x - 0.2, y: BASE + 0.07, w: 0.9, h: 0.22, fontSize: 9.5, color: base ? INK : GREY, bold: base, align: "center", anim: { step: 4, d: 150 } });
});
T(s, "CPA (kr.)", { x: CX0 + 0.1, y: BASE + 0.32, w: 1.5, h: 0.2, fontSize: 9, color: GREY, anim: { step: 4 } });
T(s, "↑ rapportens estimat", { x: CX0 + 1.66, y: BASE + 0.32, w: 1.6, h: 0.2, fontSize: 9, color: INK, anim: { step: 4, d: 600 } });
// break-even
const bx = CX0 + 0.1 + 5 * 0.78 + 0.5 + 0.75;
vline(s, bx, 2.85, BASE - 2.85, { line: hair(INK, 1, "dash"), anim: { step: 5, fx: "wipeUp" } });
Ring(s, bx - 0.24, 2.6, 0.48, { line: hair(INK, 0.75), anim: { step: 5 } });
T(s, [{ text: "≈ 481 kr.", options: { bold: true, breakLine: true } }, { text: "DB = 0", options: { color: GREY } }], { x: bx - 1.25, y: 3.15, w: 1.15, h: 0.45, fontSize: 9.5, align: "right", anim: { step: 5, d: 200 } });
T(s, "Beregnet ud fra rapportens omkostningsposter (DB før CPA 481,26 kr.). Med rapportens 443,96 kr. ligger break-even ved en CPA på ca. 444 kr. Forudsætninger: ordreværdi 719 kr. inkl. moms · CPA 150 kr. = 1.500 kr. ÷ 10 kunder.", { x: CX0, y: 5.68, w: 5.6, h: 0.62, fontSize: 9, color: GREY, anim: { step: 5, d: 300 } });
// usikkerheder
label(s, "Usikkerheder", M, 6.55, 1.4, { color: INK, bold: true, anim: { step: 6 } });
["Betalingsvillighed", "Realistisk salgsvolumen", "Produkt- og leverandøromkostninger", "Returer og reklamationer", "Ejerens faktiske tidsforbrug"].forEach((u, i) => {
  const x = 2.05 + i * 2.15;
  vline(s, x - 0.12, 6.52, 0.32, { line: hair(LINE, 0.75), anim: { step: 6, d: i * 100 } });
  T(s, u, { x, y: 6.52, w: 2.0, h: 0.34, fontSize: 10, valign: "middle", anim: { step: 6, d: i * 100 } });
});
s.addNotes(
`[2:50 – 3:50 · klik 1–3: nøgletal · klik 4: følsomhed · klik 5: break-even · klik 6: usikkerheder]

Første spørgsmål: Rapporten viser et dækningsbidrag efter CPA på 293,96 kroner – men når jeg regner posterne efter, giver de 331,26. Den forskel på 37,30 kroner skal afklares, så tallet er ikke verificeret.
[klik] Timelønnen på 284,50 bygger på det samme tal.
[klik] Kapitalbehovet er 3.021 kroner – godt inden for mit Affordable Loss på 10.000.
[klik] Vigtigere er følsomheden: Ved en CPA på 150 tjener jeg penge,
[klik] men ved omkring 480 kroner er hele dækningsbidraget væk. Og CPA er netop det tal, jeg ved mindst om.
[klik] Det samme gælder betalingsvillighed, volumen, leverandørpriser, returer og mit tidsforbrug. Budgettet er positivt – men bygget på antagelser.

[AFKLAR FØR EKSAMEN: Posterne s. 15 (575,20 − 16,60 − 40,00 − 17,34 − 20,00) giver DB før CPA 481,26 kr., ikke 443,96 kr.]`);

// =====================================================================
// 6  UDVIKLINGSPLAN (mørk)
// =====================================================================
s = newSlide("ND Indhold mørk", "Fremlæggelse (5 min.)", { type: "morph", dur: 900 });
ph(s, "eyebrow", "06 — ANBEFALING");
ph(s, "title", "Fra prototype til rentabel forretning");
ph(s, "subtitle", "Min anbefaling: Validér før skalering");
ph(s, "source", "Kilde: Andersen (2026, s. 12–17); MVP jf. Pedersen (u.å., s. 34–35); Affordable Loss (s. 8); bootstrapping (s. 48). Faserne er forslag.");
hline(s, M, 2.42, 12.13, { line: hair(WARM, 0.75) });
const phases = [
  { n: "I", t: "Produktvalidering", b: ["Bestil produktprøver", "Kontrollér kvaliteten", "Undersøg leveringsoplevelsen", "Dokumentér produktsikkerheden"], tag: "MVP · Affordable Loss" },
  { n: "II", t: "Markedsvalidering", b: ["Reelle brugertests med målgruppen", "Test betalingsvilligheden", "Begrænset kampagne inden for 1.500 kr.", "Mål faktisk CPA, konverteringsrate og ordreværdi"], tag: "Lean Startup · bootstrapping" },
  { n: "III", t: "Videreudvikling", b: ["Fra ren dropshipping mod en hybridmodel", "Lagerfør dokumenterede bestsellere i små mængder", "Kun når data fra fase II peger på det"], tag: "Beslutning på data" },
];
phases.forEach((p, i) => {
  const x = M + i * 4.1, st = { step: i + 1 };
  if (i === 0) Ring(s, x - 0.05, 2.17, 0.5, { line: hair(PAPER, 0.75) });
  dot(s, x + 0.2, 2.42, 0.13, true, PAPER, { anim: st });
  T(s, p.n, { x, y: 2.62, w: 1.0, h: 0.6, fontFace: HEAD, fontSize: 32, color: SILVER, anim: st });
  T(s, p.t, { x, y: 3.25, w: 3.7, h: 0.4, fontFace: HEAD, fontSize: 19, color: PAPER, anim: st });
  T(s, p.b.map((b, k) => ({ text: b, options: { bullet: { indent: 12 }, breakLine: k < p.b.length - 1 } })), { x, y: 3.72, w: 3.75, h: 1.25, fontSize: 11, color: PAPER, paraSpaceAfter: 3, anim: { step: i + 1, d: 150 } });
  T(s, p.tag.toUpperCase(), { x, y: 5.02, w: 3.7, h: 0.22, fontSize: 8.5, charSpacing: 2, color: WARM, anim: { step: i + 1, d: 250 } });
});
// trade-off
T(s, "AFVEJNING I FASE III", { x: M, y: 5.62, w: 2.2, h: 0.22, fontSize: 8.5, charSpacing: 2, color: WARM, anim: { step: 4 } });
const tx0 = 3.05, tx1 = 12.73, ty = 5.73;
hline(s, tx0, ty, tx1 - tx0, { line: hair(WARM, 0.75), anim: { step: 4, fx: "wipeRight", dur: 700 } });
T(s, "lav kapitalbinding", { x: tx0, y: ty - 0.3, w: 2, h: 0.2, fontSize: 9, color: WARM, anim: { step: 4 } });
T(s, "høj kapitalbinding", { x: tx1 - 2, y: ty - 0.3, w: 2, h: 0.2, fontSize: 9, color: WARM, align: "right", anim: { step: 4 } });
[[4.0, "Dropshipping · i dag", "Lav kapitalbinding – men begrænset kontrol over kvalitet, levering og emballage."], [8.6, "Hybridmodel · forslag", "Højere kapitalbinding – potentielt bedre kvalitetskontrol, leveringstid og branding."]].forEach((m, i) => {
  dot(s, m[0], ty, 0.17, i === 0, PAPER, { anim: { step: 4, d: 300 + i * 300 } });
  T(s, [{ text: m[1], options: { fontFace: HEAD, fontSize: 14, color: PAPER, breakLine: true } }, { text: m[2], options: { fontSize: 10, color: WARM } }], { x: m[0] - 0.08, y: ty + 0.18, w: 3.9, h: 0.75, anim: { step: 4, d: 300 + i * 300 } });
});
s.addNotes(
`[3:50 – 4:25 · klik 1–3: faser · klik 4: afvejning]

Derfor er min anbefaling: Validér før skalering.
[klik] Fase ét er produktet: prøver, kvalitet, levering og dokumenteret produktsikkerhed.
[klik] Fase to er markedet: rigtige brugertests, test af betalingsvillighed og en kampagne inden for de 1.500 kroner, så jeg måler faktisk CPA, konvertering og ordreværdi. Det er Lean Startup og bootstrapping i praksis: lær billigst muligt.
[klik] Først når data peger på bestsellere, går jeg mod en hybridmodel.
[klik] Den binder mere kapital, men kan give bedre kontrol over kvalitet, levering og branding.`);

// =====================================================================
// 7  KONKLUSION (mørk statement)
// =====================================================================
s = newSlide("ND Statement mørk", "Fremlæggelse (5 min.)", { type: "morph", dur: 900 });
ph(s, "eyebrow", "07 — FAGLIG VURDERING");
ph(s, "source", "Kilde: Andersen (2026, s. 16–17).");
I(s, "lifestyle_sq.jpg", { x: 8.55, y: 1.55, w: 4.3, h: 4.3, rounding: true, altText: "Smykker fra Nordic Design på marmor (webshoppens forsidebillede)", name: "!!Closing" });
Ring(s, 8.2, 1.2, 5.0, { line: hair(SILVER, 0.75) });
T(s, [{ text: "Teknisk gennemførlig.", options: { color: PAPER, breakLine: true } }, { text: "Kommercielt endnu ikke dokumenteret.", options: { color: WARM, italic: true } }], { x: M, y: 1.9, w: 7.4, h: 2.2, fontFace: HEAD, fontSize: 44, lineSpacingMultiple: 1.0, name: "!!Statement" });
T(s, "Derfor vil jeg bruge webshoppen som en platform til markedsvalidering, før jeg investerer yderligere i virksomheden.", { x: M, y: 4.45, w: 6.6, h: 0.9, fontSize: 15, color: PAPER, lineSpacingMultiple: 1.15, anim: { step: 1 } });
T(s, "Theiss Nickolai With Andersen · Nordic Design", { x: M, y: 6.3, w: 6, h: 0.26, fontSize: 10, color: WARM, name: "!!Student" });
s.addNotes(
`[4:25 – 4:40 · klik 1: anbefaling]

Min samlede vurdering er derfor: Nordic Design er teknisk gennemførlig, men den kommercielle gennemførlighed er endnu ikke dokumenteret.
[klik] Jeg vil bruge webshoppen som en platform til markedsvalidering, før jeg investerer yderligere i virksomheden. Tak.`);

// =====================================================================
// BACKUP
// =====================================================================
const BK = "Backup til eksaminationen";
s = newSlide("ND Sektion", BK, { type: "fade", dur: 700 });
ph(s, "eyebrow", "BACKUP");
ph(s, "title", "Til eksaminationen");
ph(s, "subtitle", "Uddybende slides – ikke en del af de fem minutters fremlæggelse");
const blist = ["IMAN-modellen", "Lean Canvas", "EFU-modellen", "Komplet tech stack", "Frontend, backend og CMS", "Økonomiske beregninger og følsomhedsanalyse", "Metodekritik og validering", "Compliance, produktsikkerhed, cookies og GDPR", "XML-sitemap og teknisk dokumentation", "Litteraturliste"];
blist.forEach((b, i) => {
  const col = i < 5 ? 0 : 1, row = i % 5, x = 7.2 + col * 2.95, y = 2.4 + row * 0.56;
  T(s, [{ text: "B" + (i + 1) + "  ", options: { fontFace: HEAD, italic: true, color: WARM, fontSize: 13 } }, { text: b, options: { color: PAPER } }], { x, y, w: 2.8, h: 0.5, fontSize: 11 });
});
s.addNotes("Backup-slides til spørgsmål fra eksaminator og censor. Hop direkte til et slide ved at skrive slidenummeret og trykke Enter under præsentationen.");

function backup(no, eyebrow, title, sub, src) {
  const sl = newSlide("ND Indhold lys", BK, { type: "fade", dur: 600 });
  ph(sl, "eyebrow", `B${no} — ${eyebrow}`);
  ph(sl, "title", title);
  ph(sl, "subtitle", sub);
  ph(sl, "source", src);
  return sl;
}

// B1 IMAN
s = backup(1, "IMAN", "IMAN-modellen", "Hvad jeg kan sætte i spil – og hvad det ikke siger noget om", "Kilde: Andersen (2026, s. 6–7); Pedersen (u.å., s. 5–9).");
const imanAll = [
  ["I", "Impact", "Personlig interesse for smykker og stil siden teenageårene. Drivkraft: at give unge mænd mulighed for at udtrykke personlighed gennem minimalistiske, elegante smykker. Bibeskæftigelse på kort sigt; fuldtid på længere sigt.", "s. 6"],
  ["M", "Means at Hand", "Uddannet markedsføringsøkonom og studerende på e-handel: kompetencer i markedsføring, digital forretningsforståelse og e-handelsteknologi. Erfaring med webshops og kundeservice.", "s. 6–7"],
  ["A", "Affordable Loss", "Maksimalt acceptabelt tab: 10.000 kr., fastsat ud fra egen risikovillighed. Dropshipping begrænser startkapitalen, fordi der ikke bindes kapital i lager.", "s. 7"],
  ["N", "Network & Enrollment", "Eksisterende netværk og medstuderende. Flere influencere med en betydelig følgerskare – en potentiel fordel, som endnu ikke er afprøvet.", "s. 7"],
];
imanAll.forEach((r, i) => {
  const x = M + i * 3.07;
  T(s, r[0], { x, y: 2.15, w: 1.0, h: 1.0, fontFace: HEAD, fontSize: 60, color: SILVER });
  T(s, r[1], { x, y: 3.25, w: 2.8, h: 0.35, fontFace: HEAD, fontSize: 17 });
  T(s, r[2], { x, y: 3.7, w: 2.8, h: 1.9, fontSize: 11, lineSpacingMultiple: 1.1 });
  T(s, "Rapport " + r[3], { x, y: 5.6, w: 2.8, h: 0.22, fontSize: 9, color: GREY });
});
hline(s, M, 6.05, 12.13);
T(s, [{ text: "Refleksion  ", options: { bold: true } }, { text: "IMAN beskriver udgangspunktet på udbudssiden. Modellen siger intet om efterspørgslen – derfor testes betalingsvillighed og CPA i fase II." }], { x: M, y: 6.2, w: 12.1, h: 0.5, fontSize: 11 });
s.addNotes("Effectuation-logikken: Jeg starter med det, jeg har (Means), og hvad jeg har råd til at tabe (Affordable Loss) – ikke med en forudsagt markedsstørrelse. Sidetal er overtaget fra rapporten – kontrollér mod kompendiet.");

// B2 Lean Canvas
s = backup(2, "LEAN CANVAS", "Lean Canvas", "Forretningsmodellen på én side – med de antagelser, der skal testes", "Kilde: Andersen (2026, s. 6–10, 14–15); Pedersen (u.å., s. 55–57, 65–67). Felter markeret FORSLAG er ikke en del af rapporten.");
const gx = M, gy = 2.1, gw = 12.13, gh = 3.55, cw = gw / 5, bh = 0.95;
S(s, pres.shapes.RECTANGLE, { x: gx, y: gy, w: gw, h: gh + bh, fill: { color: "FFFFFF" }, line: { color: LINE, width: 0.75 } });
[1, 2, 3, 4].forEach((k) => vline(s, gx + k * cw, gy, gh));
hline(s, gx + cw, gy + gh / 2, cw); hline(s, gx + 3 * cw, gy + gh / 2, cw);
hline(s, gx, gy + gh, gw); vline(s, gx + gw / 2, gy + gh, bh);
const cell = (x, y, w, h, head, body, prop) => {
  T(s, head.toUpperCase(), { x: x + 0.12, y: y + 0.1, w: w - 0.24, h: 0.22, fontSize: 8.5, charSpacing: 1.5, color: GREY, bold: true });
  T(s, body, { x: x + 0.12, y: y + 0.36, w: w - 0.24, h: h - 0.44, fontSize: 9.5, lineSpacingMultiple: 1.05 });
};
cell(gx, gy, cw, gh, "Problem", [{ text: "Køb af herresmykker kan være en kompliceret proces med mange valgmuligheder.", options: { breakLine: true } }, { text: " ", options: { breakLine: true } }, { text: "Eksisterende alternativer: ", options: { bold: true } }, { text: "Trendhim, Northern Legacy, Marjoe." }]);
cell(gx + cw, gy, cw, gh / 2, "Løsning", "Simpel, let navigerbar webshop med et håndplukket sortiment og bundles.");
cell(gx + cw, gy + gh / 2, cw, gh / 2, "Nøgletal", "Konverteringsrate · CPA · gennemsnitlig ordreværdi (est. 719 kr.)");
cell(gx + 2 * cw, gy, cw, gh, "Unikt værdiforslag", [{ text: "Håndplukkede, minimalistiske smykker med skandinavisk udtryk – og en enkel kunderejse.", options: { breakLine: true } }, { text: " ", options: { breakLine: true } }, { text: "Status: ", options: { bold: true } }, { text: "endnu ikke valideret over for målgruppen." }]);
cell(gx + 3 * cw, gy, cw, gh / 2, "Unfair Advantage", "Influencernetværk – potentiel, ikke dokumenteret.");
cell(gx + 3 * cw, gy + gh / 2, cw, gh / 2, "Kanaler", "Instagram · influencer marketing (YouTube, Snapchat, Instagram) · Klaviyo-e-mail · retargeting");
cell(gx + 4 * cw, gy, cw, gh, "Kundesegment", [{ text: "Danske mænd 20–29 år, der går op i udseende og stil.", options: { breakLine: true } }, { text: " ", options: { breakLine: true } }, { text: "Early adopters (FORSLAG): ", options: { bold: true } }, { text: "følgere af netværkets influencere." }]);
cell(gx, gy + gh, gw / 2, bh, "Omkostninger", "Shopify 189 kr./md. · markedsføring 1.500 kr. · produktprøver 500 kr. · vareforbrug, fragt, betalingsgebyr, returer");
cell(gx + gw / 2, gy + gh, gw / 2, bh, "Indtægter", "Produktsalg (599–899 kr.) og mersalg via bundles");
s.addNotes("Lean Canvas bruges her som et kort over antagelser. De kritiske felter er Unikt værdiforslag og Unfair Advantage – begge er endnu ikke valideret.");

// B3 EFU
s = backup(3, "EFU", "EFU-modellen", "Fra produktets egenskaber til kundens udbytte – som testbare hypoteser", "Kilde: Andersen (2026, s. 8–10, 26–27). EFU-modellen: kildehenvisning med sidetal fra undervisningsmaterialet tilføjes (modellen indgår ikke i rapporten).");
const efuRows = [
  ["E", "Egenskab", "Minimalistisk design, sølvfarvet udtryk, håndplukket sortiment", "Produktprøver; verificeret materialebeskrivelse fra leverandør"],
  ["F", "Fordel", "Kan kombineres med forskellige outfits og bruges i hverdagen", "Brugertests og interviews med målgruppen"],
  ["U", "Udbytte", "Kunden kan udtrykke sin personlige stil og identitet", "Test af budskaber i kampagnen (CTR, konvertering) og betalingsvillighed"],
];
label(s, "Hypotese for Nordic Design", 2.6, 2.15, 5);
label(s, "Sådan kan den valideres · forslag", 7.9, 2.15, 4.8);
efuRows.forEach((r, i) => {
  const y = 2.55 + i * 1.15;
  hline(s, M, y - 0.08, 12.13);
  T(s, r[0], { x: M, y, w: 0.7, h: 0.8, fontFace: HEAD, fontSize: 44, color: SILVER });
  T(s, r[1], { x: 1.35, y: y + 0.18, w: 1.2, h: 0.35, fontFace: HEAD, fontSize: 16 });
  T(s, r[2], { x: 2.6, y: y + 0.15, w: 4.9, h: 0.8, fontSize: 12 });
  T(s, r[3], { x: 7.9, y: y + 0.15, w: 4.8, h: 0.8, fontSize: 12, color: GREY });
});
hline(s, M, 5.97, 12.13);
T(s, [{ text: "Refleksion  ", options: { bold: true } }, { text: "Den AI-simulerede test pegede på pris, kvalitet og levering som barrierer. Udbyttet er derfor kun troværdigt, hvis egenskaberne er dokumenterede." }], { x: M, y: 6.1, w: 12.1, h: 0.5, fontSize: 11 });

// B4 Tech stack
s = backup(4, "TECH STACK", "Komplet tech stack", "Dokumenteret, opsat og planlagt", "Kilde: Andersen (2026, s. 11–13, 18, 20–21); Shopify (u.å.-b, u.å.-c, u.å.-f); Google (u.å.); Klaviyo (u.å.).");
const layers = [
  ["Kunden", "Mobil, tablet og computer · trafik fra sociale medier og influencere", "—"],
  ["Frontend", "Shopify-tema · HTML, CSS, JavaScript og Liquid · navigation, design og interaktion", "Dokumenteret"],
  ["Shopify · backend og CMS", "Produkter, ordrer, kunder, betaling og hosting (hosted SaaS)", "Dokumenteret"],
];
layers.forEach((l, i) => {
  const y = 2.15 + i * 0.78, dark = i === 2;
  S(s, pres.shapes.RECTANGLE, { x: M, y, w: 12.13, h: 0.64, fill: { color: dark ? "151515" : "FFFFFF" }, line: { color: dark ? "151515" : HEX.line, width: 0.75 } });
  T(s, l[0], { x: M + 0.2, y, w: 3.2, h: 0.64, fontFace: HEAD, fontSize: 15, color: dark ? PAPER : INK, valign: "middle" });
  T(s, l[1], { x: 3.9, y, w: 6.9, h: 0.64, fontSize: 10.5, color: dark ? PAPER : INK, valign: "middle" });
  T(s, l[2].toUpperCase(), { x: 10.9, y, w: 1.65, h: 0.64, fontSize: 8.5, charSpacing: 1.5, color: dark ? WARM : GREY, align: "right", valign: "middle" });
});
label(s, "Apps, integrationer og eksterne kanaler", M, 4.6, 6);
const apps = [
  ["Google Analytics", "Data om brugeradfærd og konvertering", "Dokumenteret", true],
  ["Klaviyo", "E-mailmarketing · app embed opsat; tracking og flows ikke aktiveret", "Opsat", true],
  ["Betaling", "Testgateway · testordre #1002 betalt i testtilstand", "Testet", true],
  ["Dropshipping", "CJdropshipping / NihaoJewelry · leverandør og ordrebehandling", "Planlagt", false],
  ["Trustpilot", "Anmeldelser og social proof", "Planlagt", false],
  ["Sociale medier", "Markedsføring og kundeanskaffelse", "Planlagt", false],
];
apps.forEach((a, i) => {
  const col = i % 3, row = Math.floor(i / 3), x = M + col * 4.1, y = 4.92 + row * 0.95;
  S(s, pres.shapes.RECTANGLE, { x, y, w: 3.93, h: 0.82, fill: { color: a[3] ? "FFFFFF" : HEX.paper }, line: { color: a[3] ? HEX.line : HEX.silver, width: 0.75, dashType: a[3] ? "solid" : "dash" } });
  T(s, a[0], { x: x + 0.15, y: y + 0.1, w: 2.3, h: 0.25, fontSize: 11, bold: true });
  T(s, a[2].toUpperCase(), { x: x + 2.3, y: y + 0.11, w: 1.48, h: 0.22, fontSize: 8, charSpacing: 1.5, color: GREY, align: "right" });
  T(s, a[1], { x: x + 0.15, y: y + 0.38, w: 3.65, h: 0.42, fontSize: 9.5, color: GREY });
});

// B5 Frontend/backend/CMS
s = backup(5, "ARKITEKTUR", "Frontend, backend og CMS", "Og hvorfor Shopify frem for WooCommerce i etableringsfasen", "Kilde: Andersen (2026, s. 11); Shopify (u.å.-b, u.å.-c, u.å.-f); WooCommerce (u.å.); Affordable Loss jf. Pedersen (u.å., s. 8).");
[["Frontend", "Det kunden ser og interagerer med: Shopify-temaet, hvor HTML strukturerer indhold, CSS styler, JavaScript giver interaktion og Liquid henter data ind i skabelonerne."],
 ["Backend", "Det administrative fundament: produkter, kunder, ordrer, betaling og hosting – driftet af Shopify som hosted platform."],
 ["CMS", "Shopify Admin bruges som CMS: indhold, produkter og sider redigeres uden kode. Samling på én platform reducerer tidsforbruget i den daglige drift."]].forEach((c, i) => {
  const x = M + i * 4.1;
  T(s, c[0], { x, y: 2.1, w: 3.8, h: 0.4, fontFace: HEAD, fontSize: 19 });
  T(s, c[1], { x, y: 2.55, w: 3.8, h: 1.2, fontSize: 11, lineSpacingMultiple: 1.1 });
});
const tbl = [
  ["", "Shopify (valgt)", "WooCommerce"],
  ["Teknisk kompleksitet", "Lav: temaer og integrationer – ingen omfattende programmering", "Højere: WordPress-opsætning, hosting og plugins"],
  ["Tidsforbrug ved etablering", "Lavt – platformen samler funktionerne", "Højere – flere dele skal sættes sammen"],
  ["Økonomisk risiko", "Lav startinvestering; passer til Affordable Loss", "Risiko for udgifter til ekstern teknisk hjælp"],
  ["Fremtidig fleksibilitet", "Begrænset ved særlige tekniske løsninger", "Høj – men kan kræve konsulent"],
];
s.addTable(tbl.map((r, ri) => r.map((c, ci) => ({ text: c, options: { bold: ri === 0 || ci === 0, fontSize: 10.5, color: ri === 0 ? HEX.paper : HEX.ink, fill: { color: ri === 0 ? HEX.ink : (ci === 1 ? "FFFFFF" : HEX.paper) }, fontFace: BODY } }))),
  { x: M, y: 4.05, w: 12.13, colW: [2.9, 4.6, 4.63], rowH: 0.42, border: { type: "solid", pt: 0.5, color: HEX.line }, valign: "middle", margin: [0.04, 0.1, 0.04, 0.1] });

// B6 Økonomi
s = backup(6, "ØKONOMI", "Økonomiske beregninger og følsomhedsanalyse", "Rapportens tal side om side med en genberegning af de oplyste poster", "Kilde: Andersen (2026, s. 14–16). Genberegning og følsomhedsanalyse er udarbejdet til præsentationen og skal afklares af den studerende.");
const ecoRows = [
  ["Indtjening pr. ordre (kr.)", "Rapport s. 15", "Genberegnet"],
  ["Salgspris ekskl. moms", "575,20", "575,20"],
  ["Vareforbrug", "−16,60", "−16,60"],
  ["Fragt", "−40,00", "−40,00"],
  ["Betalingsgebyr", "−17,34", "−17,34"],
  ["Returomkostninger", "−20,00", "−20,00"],
  ["DB før CPA", "443,96", "481,26"],
  ["CPA", "−150,00", "−150,00"],
  ["DB efter CPA", "293,96", "331,26"],
  ["Effektiv timeløn (20 kunder, 20 t)", "284,50", "321,81"],
];
s.addTable(ecoRows.map((r, ri) => r.map((c, ci) => ({ text: c, options: { bold: ri === 0 || ri === 6 || ri === 8, fontSize: 10, color: ri === 0 ? HEX.paper : HEX.ink, fill: { color: ri === 0 ? HEX.ink : (ri === 6 || ri === 8 ? "E4E0D9" : "FFFFFF") }, align: ci === 0 ? "left" : "right", fontFace: BODY } }))),
  { x: M, y: 2.1, w: 5.6, colW: [2.9, 1.35, 1.35], rowH: 0.33, border: { type: "solid", pt: 0.5, color: HEX.line }, valign: "middle", margin: [0.03, 0.1, 0.03, 0.1] });
T(s, "Genberegnet timeløn: (20 × 331,26 − 189) ÷ 20 timer. Vareforbrug på 16,60 kr. pr. ordre bør verificeres med produktprøver.", { x: M, y: 5.5, w: 5.6, h: 0.45, fontSize: 9, color: GREY });
const scen = [["Scenarie (rapport s. 16)", "Pessimistisk", "Basis", "Optimistisk"], ["Månedlige ordrer", "5", "20", "40"], ["CPA", "300 kr.", "150 kr.", "50 kr."], ["Resultat før skat", "531 kr.", "5.690 kr.", "15.569 kr."]];
s.addTable(scen.map((r, ri) => r.map((c, ci) => ({ text: c, options: { bold: ri === 0 || ci === 0, fontSize: 9.5, color: ri === 0 ? HEX.paper : HEX.ink, fill: { color: ri === 0 ? HEX.ink : "FFFFFF" }, align: ci === 0 ? "left" : "right", fontFace: BODY } }))),
  { x: M, y: 5.98, w: 5.6, colW: [2.0, 1.2, 1.2, 1.2], rowH: 0.24, border: { type: "solid", pt: 0.5, color: HEX.line }, valign: "middle", margin: [0.02, 0.08, 0.02, 0.08] });
const cpaAx = ["0", "50", "100", "150", "200", "250", "300", "350", "400", "450", "500"];
s.addChart(pres.charts.LINE, [
  { name: "Genberegnet (DB før CPA 481,26)", labels: cpaAx, values: cpaAx.map((c) => +(481.26 - +c).toFixed(2)) },
  { name: "Rapport (DB før CPA 443,96)", labels: cpaAx, values: cpaAx.map((c) => +(443.96 - +c).toFixed(2)) },
], { x: 6.7, y: 2.05, w: 6.05, h: 4.75, objectName: "chart_sens",
  showTitle: true, title: "DB efter CPA pr. kunde (kr.) ved forskellig CPA", titleFontSize: 11, titleColor: HEX.ink, titleFontFace: "+mn-lt",
  chartColors: [HEX.ink, HEX.silver], lineSize: 2, lineDataSymbol: "circle", lineDataSymbolSize: 5,
  showLegend: true, legendPos: "b", legendFontSize: 9, legendFontFace: "+mn-lt", legendColor: HEX.grey,
  catAxisTitle: "CPA (kr.)", showCatAxisTitle: true, catAxisTitleFontSize: 9, catAxisTitleColor: HEX.grey,
  catAxisLabelColor: HEX.grey, valAxisLabelColor: HEX.grey, catAxisLabelFontSize: 9, valAxisLabelFontSize: 9, catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt",
  valGridLine: { color: "E4E0D9", size: 0.5 }, catGridLine: { style: "none" }, valAxisMinVal: -100, valAxisMaxVal: 500, valAxisMajorUnit: 100,
  catAxisLineShow: false, valAxisLineShow: false });
s.addNotes("Break-even CPA: 481 kr. (genberegnet) / 444 kr. (rapport). Kapitalbehov 3.021 kr. = Shopify 21 + markedsføring 1.500 + produktprøver 500 + likviditetsreserve 1.000. Faste omkostninger efter introduktionsperioden: 189 kr./md.");

// B7 Metodekritik
s = backup(7, "METODE", "Metodekritik og validering", "Hvad ved jeg – og hvad antager jeg?", "Kilde: Andersen (2026, s. 5–6, 12, 16, 26–27, 31); MVP jf. Pedersen (u.å., s. 34–35).");
const mcols = [
  ["Dokumenteret", ["Webshop live på desktop og mobil", "Testordre #1002 gennemført i testtilstand", "Klaviyo opsat (app embed)", "XML-sitemap genereret af Shopify", "Kapitalbehov og budget opstillet"]],
  ["Antaget", ["Betalingsvillighed ved 599–899 kr.", "CPA på 150 kr. og ordreværdi på 719 kr.", "Leverandørens kvalitet og leveringstid", "Tidsforbrug på 20 timer/md.", "Influencernetværkets effekt"]],
  ["Datakvalitet", ["Primært sekundære data – ikke specifikke for målgruppen", "Ét kvalitativt interview", "AI-simuleret tænke-højt-test: eksplorativ, ikke faktisk adfærd", "Ingen salgsdata endnu"]],
];
mcols.forEach((c, i) => {
  const x = M + i * 4.1;
  T(s, c[0], { x, y: 2.1, w: 3.8, h: 0.4, fontFace: HEAD, fontSize: 19 });
  T(s, c[1].map((b, k) => ({ text: b, options: { bullet: { indent: 12 }, breakLine: k < c[1].length - 1 } })), { x, y: 2.6, w: 3.8, h: 2.4, fontSize: 11, paraSpaceAfter: 5 });
});
hline(s, M, 5.25, 12.13);
T(s, [{ text: "Validering · forslag  ", options: { bold: true } }, { text: "Reelle tænke-højt-tests med mænd på 20–29 år, test af betalingsvillighed, testbestillinger hos leverandøren og en kampagne på 1.500 kr., der giver faktiske tal for CPA, konverteringsrate og ordreværdi – målt i Google Analytics." }], { x: M, y: 5.45, w: 12.1, h: 0.85, fontSize: 11.5, lineSpacingMultiple: 1.1 });

// B8 Compliance
s = backup(8, "COMPLIANCE", "Compliance, produktsikkerhed, cookies og GDPR", "Dropshipping flytter lageret – ikke ansvaret over for kunden", "Kilde: Andersen (2026, s. 13); KFST (2020; u.å.-a; u.å.-b); Sikkerhedsstyrelsen (u.å.); Miljøstyrelsen (2025); Datatilsynet (u.å.); Digst (u.å.); Forbrugerombudsmanden (u.å.).");
const comp = [
  ["Fortrydelsesret", "14 dages fortrydelsesret ved fjernsalg til forbrugere."],
  ["Reklamationsret", "2 års reklamationsret – også når leverandøren sender varen."],
  ["Produktsikkerhed (GPSR)", "Ved import uden for EU skal importøransvar og dokumentation for produktsikkerhed afklares."],
  ["Tungmetaller i smykker", "Miljøstyrelsen (2025) advarer mod tungmetaller i smykker købt online → dokumentation og testbestillinger."],
  ["Cookies og GDPR", "Samtykke før ikke-nødvendige cookies, fx Google Analytics. Cookieknapper er kodet (Bilag 5)."],
  ["E-mail og oplysningspligt", "Samtykke til nyhedsbreve via Klaviyo og korrekte oplysninger om pris, levering og virksomhed."],
];
comp.forEach((c, i) => {
  const col = i % 3, row = Math.floor(i / 3), x = M + col * 4.1, y = 2.15 + row * 2.1;
  hline(s, x, y, 3.85, { line: hair(INK, 0.75) });
  T(s, String(i + 1).padStart(2, "0"), { x, y: y + 0.12, w: 0.6, h: 0.3, fontFace: HEAD, fontSize: 14, color: SILVER });
  T(s, c[0], { x, y: y + 0.45, w: 3.85, h: 0.35, fontFace: HEAD, fontSize: 16 });
  T(s, c[1], { x, y: y + 0.85, w: 3.85, h: 1.0, fontSize: 10.5, lineSpacingMultiple: 1.1, color: INK });
});

// B9 Teknisk dokumentation
s = backup(9, "DOKUMENTATION", "XML-sitemap og teknisk dokumentation", "Udvalgt dokumentation fra rapportens bilag", "Kilde: Andersen (2026, s. 19, 21–22) – egne skærmbilleder fra Shopify og nordicdesign-dk.myshopify.com.");
I(s, "sitemap.jpg", { x: M, y: 2.15, w: 5.4, h: 5.4 * 1331 / 2047, altText: "XML-sitemapindeks genereret af Shopify" });
S(s, pres.shapes.RECTANGLE, { x: M, y: 2.15, w: 5.4, h: 5.4 * 1331 / 2047, fill: { type: "none" }, line: { color: "CFCAC2", width: 0.75 } });
T(s, "XML-sitemapindeks genereres automatisk af Shopify for produkter, kollektioner, sider og blogs (Bilag 2).", { x: M, y: 5.75, w: 5.4, h: 0.45, fontSize: 9.5, color: GREY });
I(s, "testorder.jpg", { x: 6.35, y: 2.15, w: 2.75, h: 2.75 * 814 / 880, altText: "Testordre #1002 i Shopify Admin" });
S(s, pres.shapes.RECTANGLE, { x: 6.35, y: 2.15, w: 2.75, h: 2.75 * 814 / 880, fill: { type: "none" }, line: { color: "CFCAC2", width: 0.75 } });
T(s, "Testordre #1002, 3. dec. 2026: betalt i testtilstand (1.398 kr.), ikke klargjort (Bilag 4).", { x: 6.35, y: 4.78, w: 2.75, h: 0.6, fontSize: 9.5, color: GREY });
S(s, pres.shapes.RECTANGLE, { x: 9.4, y: 2.15, w: 3.33, h: 3.0, fill: { color: "151515" }, line: { type: "none" } });
T(s, '.cookie-knap {\n  background-color: white;\n  color: #222;\n  border: 1px solid #222;\n  padding: 14px 32px;\n  transition: background-color 0.2s;\n}\n.cookie-knap:hover,\n.cookie-knap:focus-visible {\n  background-color: #222;\n  color: white;\n}', { x: 9.55, y: 2.28, w: 3.1, h: 2.8, fontFace: "Courier New", fontSize: 9, color: PAPER, lineSpacingMultiple: 1.05 });
T(s, "Egen HTML/CSS til cookieknapper – inkl. synligt fokus (:focus-visible) for tilgængelighed (Bilag 5).", { x: 9.4, y: 5.25, w: 3.33, h: 0.6, fontSize: 9.5, color: GREY });

// B10 Litteratur (2 sider)
const refs = [
  "Andersen, T. N. W. (2026). Feasibility-studie: Nordic Design – En vurdering af potentialet for en Shopify-baseret webshop med minimalistiske smykker til mænd [Eksamensopgave]. Erhvervsakademi København.",
  "Datatilsynet. (u.å.). Cookies og GDPR. https://www.datatilsynet.dk/regler-og-vejledning/gdpr-univers-for-smaa-virksomheder/cookies-og-gdpr",
  "Digitaliseringsstyrelsen. (u.å.). Cookievejledningen. https://digst.dk/tilsyn/sporingsteknologiomraadet/cookievejledningen/",
  "Forbrugerombudsmanden. (u.å.). Uanmodede elektroniske henvendelser (spam). https://forbrugerombudsmanden.dk/alle-emner/uanmodede-henvendelser/uanmodede-elektroniske-henvendelser-spam",
  "Google. (u.å.). Ecommerce purchases report. https://support.google.com/analytics/answer/12924131",
  "Klaviyo. (u.å.). Getting started with Shopify. https://help.klaviyo.com/hc/en-us/articles/115005080407",
  "Konkurrence- og Forbrugerstyrelsen. (2020). Oplysningspligt i butikker og på webshops. https://forbrug.dk/regler/opslagsvaerk-forbrugerleksikon/oplysningspligt",
  "Konkurrence- og Forbrugerstyrelsen. (u.å.-a). Fortrydelsesret. https://forbrug.dk/regler/fortrydelsesret",
  "Konkurrence- og Forbrugerstyrelsen. (u.å.-b). Reklamationsret i 2 år. https://forbrug.dk/regler/reklamationsret-i-2-aar",
  "Miljøstyrelsen. (2025). Miljøstyrelsen advarer: Farligt indhold af tungmetaller i smykker købt online. https://mst.dk/nyheder/2025/oktober/miljoestyrelsen-advarer-farligt-indhold-af-tungmetaller-i-smykker-koebt-online",
  "Northern Legacy. (u.å.). Northern Legacy. https://northernlegacy.com/",
  "Pedersen, J. K. (u.å.). Digital forretningsforståelse [Undervisningskompendium].",
  "Shopify. (u.å.-a). Dropshipping. https://help.shopify.com/da/manual/products/dropshipping",
  "Shopify. (u.å.-b). Hvad er Shopify? https://www.shopify.com/dk/blog/hvad-er-shopify",
  "Shopify. (u.å.-c). Liquid reference. https://shopify.dev/docs/api/liquid",
  "Shopify. (u.å.-f). Theme architecture. https://shopify.dev/docs/storefronts/themes/architecture",
  "Sikkerhedsstyrelsen. (u.å.). Kravene i forordning om produktsikkerhed (GPSR). https://www.sik.dk/erhverv/produkter/generel-produktsikkerhed/vejledninger/kravene-forordning-om-produktsikkerhed-gpsr",
  "Trendhim. (u.å.). Trendhim. https://www.trendhim.dk/",
  "WooCommerce. (u.å.). Start with WooCommerce in 5 steps. https://woocommerce.com/document/start-with-woocommerce-in-5-steps/",
];
const refRun = (arr) => arr.map((r, k) => {
  const m = r.match(/^(.*?\(\S+?\)\.\s)(.*?)(\.|\?)(\s.*)?$/);
  let runs = [{ text: r }];
  if (m) { const b = m[2].indexOf(" ["); runs = b > -1 ? [{ text: m[1] }, { text: m[2].slice(0, b), options: { italic: true } }, { text: m[2].slice(b) + m[3] + (m[4] || "") }] : [{ text: m[1] }, { text: m[2] + m[3], options: { italic: true } }, { text: (m[4] || "") }]; }
  runs[runs.length - 1].options = Object.assign({}, runs[runs.length - 1].options, { breakLine: k < arr.length - 1 });
  return runs;
}).flat();
[[0, 10], [10, 19]].forEach((rg, pi) => {
  s = backup(10, "LITTERATUR", "Litteraturliste" + (pi ? " (fortsat)" : ""), "APA 7 · kilder anvendt i præsentationen", "Sidetal for Pedersen (u.å.) er overtaget fra rapporten og bør kontrolleres mod kompendiet. Kilder er overført fra rapportens litteraturliste.");
  const list = refs.slice(rg[0], rg[1]);
  T(s, refRun(list), { x: M, y: 2.1, w: 12.1, h: 4.7, fontSize: 10, paraSpaceAfter: 6, indent: 0, lineSpacingMultiple: 1.05 });
});

// ---------- write ----------
(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  fs.writeFileSync("meta.json", JSON.stringify({ anim: ANIM, trans: TRANS }, null, 1));
  console.log("ok", SN, "slides,", ANIM.length, "anim entries");
})();
