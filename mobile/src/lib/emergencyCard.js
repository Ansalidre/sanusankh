/*
 * Notfallkarte zum Ausdrucken: Karte fürs Portemonnaie (zum Falten) oder A4-Blatt für die Notfalldose.
 * Alles entsteht nur auf dem Gerät (HTML → expo-print). Der QR-Code enthält die gewählten Angaben als
 * reinen Text – kein Link, kein Server. Feste Regel: Alles, was im QR-Code steht, steht auch lesbar auf
 * dem Papier (gleiche deutsche Bezeichnungen, gleiche Werte, gleiches „Stand“-Datum).
 *
 * Reine Hilfsfunktionen ohne React, damit sie auch im Test laufen. `t(lang, key, vars)` schlägt Texte
 * nach (src/lib/translations.js).
 */
import qrcodeGenerator from "qrcode-generator";
import { insuranceOf } from "./insurance.js";

const DE = "de";

/** Reihenfolge auf dem Papier. */
export const CARD_FIELDS = [
  "name",
  "birthDate",
  "bloodType",
  "allergies",
  "conditions",
  "implants",
  "medications",
  "contacts",
  "doctor",
  "insurance",
  "directive",
  "proxy",
];

/** Standardmäßig abgewählt (nicht nötig für die Erstversorgung). */
export const DEFAULT_OFF = ["insurance", "directive", "proxy"];

/** Bezeichnung je Angabe (Schlüssel in src/locales). */
export const FIELD_LABELS = {
  name: "pass.name",
  birthDate: "pass.birth",
  bloodType: "pass.blood",
  allergies: "pass.allergies",
  conditions: "pass.conditions",
  implants: "pass.implants",
  medications: "card.lMedications",
  contacts: "pass.contacts",
  doctor: "card.lDoctor",
  insurance: "ins.section",
  directive: "card.lDirective",
  proxy: "pass.proxyName",
};

export const FORMATS = ["card", "a4"];

const lines = (text) =>
  String(text || "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

const join = (...parts) => parts.map((p) => String(p || "").trim()).filter(Boolean).join(" · ");

/** "YYYY-MM-DD" → "TT.MM.JJJJ" (immer deutsches Format, wie auf dem Papier). */
export function deDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ""));
  return m ? `${m[3]}.${m[2]}.${m[1]}` : "";
}

/** Werte einer Angabe als Liste von Texten (leer: Angabe fehlt im Profil). Ja/Nein auf Deutsch. */
function fieldValues(profile, field, t) {
  const p = profile || {};
  switch (field) {
    case "name":
      return lines(p.name);
    case "birthDate":
      return p.birthDate ? [deDate(p.birthDate)] : [];
    case "bloodType":
      return p.bloodType ? [p.bloodType] : [];
    case "allergies":
    case "conditions":
    case "implants":
    case "medications":
      return lines(p[field]);
    case "contacts":
      return (p.contacts || [])
        .map((c) => join(c.relation ? `${String(c.name || "").trim()} (${c.relation.trim()})` : c.name, c.phone))
        .filter(Boolean);
    case "doctor": {
      const v = join(p.doctorName, p.doctorPhone);
      return v ? [v] : [];
    }
    case "insurance": {
      const ins = insuranceOf(p);
      const v = join(ins.provider, ins.number && `${t(DE, "ins.number")} ${ins.number}`);
      return v ? [v] : [];
    }
    case "directive":
      if (p.directive === "yes") return [join(t(DE, "common.yes"), p.directiveLocation)];
      if (p.directive === "no") return [t(DE, "common.no")];
      return [];
    case "proxy": {
      const v = join(p.proxyName, p.proxyPhone);
      return v ? [v] : [];
    }
    default:
      return [];
  }
}

/** Angaben, die im Profil ausgefüllt sind (nur diese stehen zur Auswahl). */
export function availableFields(profile, t) {
  return CARD_FIELDS.filter((f) => fieldValues(profile, f, t).length > 0);
}

/** Vorauswahl: alles Ausgefüllte außer Versicherung und Vorsorge. */
export function defaultSelection(profile, t) {
  return availableFields(profile, t).filter((f) => !DEFAULT_OFF.includes(f));
}

/** Gewählte Angaben in Papier-Reihenfolge: [{ field, label, values }] mit deutscher Bezeichnung. */
export function cardEntries(profile, selection, t) {
  const chosen = new Set(selection || []);
  return CARD_FIELDS.filter((f) => chosen.has(f))
    .map((field) => ({ field, label: t(DE, FIELD_LABELS[field]), values: fieldValues(profile, field, t) }))
    .filter((e) => e.values.length > 0);
}

/** Text des QR-Codes: Überschrift, je Angabe eine Zeile „Bezeichnung: Wert; Wert“, Stand-Datum. */
export function qrText(entries, asOf, t) {
  return [
    t(DE, "card.docTitle").toLocaleUpperCase(DE),
    ...entries.map((e) => `${e.label}: ${e.values.join("; ")}`),
    t(DE, "card.asOf", { date: deDate(asOf) }),
  ].join("\n");
}

/** UTF-8 als „Byte-String“ (ein Zeichen je Byte) – qrcode-generator nimmt je Zeichen das untere Byte. */
export function utf8Bytes(text) {
  let out = "";
  for (const ch of String(text)) {
    const c = ch.codePointAt(0);
    if (c < 0x80) out += String.fromCharCode(c);
    else if (c < 0x800) out += String.fromCharCode(0xc0 | (c >> 6), 0x80 | (c & 63));
    else if (c < 0x10000) out += String.fromCharCode(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    else out += String.fromCharCode(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
  }
  return out;
}

/**
 * QR-Code (Fehlerkorrektur M, Größe automatisch) oder null, wenn der Text nicht hineinpasst.
 * Liefert { count, isDark(row, col) }.
 */
export function makeQr(text) {
  try {
    const qr = qrcodeGenerator(0, "M");
    qr.addData(utf8Bytes(text), "Byte");
    qr.make();
    return { count: qr.getModuleCount(), isDark: (r, c) => qr.isDark(r, c) };
  } catch {
    return null;
  }
}

/** QR-Code als SVG (schwarz auf weiß, 4 Module Ruhezone) in `sizeMm` Millimetern. */
export function qrSvg(qr, sizeMm) {
  const n = qr.count + 8;
  let path = "";
  for (let r = 0; r < qr.count; r++) {
    for (let c = 0; c < qr.count; c++) if (qr.isDark(r, c)) path += `M${c + 4} ${r + 4}h1v1h-1z`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${sizeMm}mm" height="${sizeMm}mm" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="#fff"/><path d="${path}" fill="#000"/></svg>`;
}

// --- Karte: 85,6 × 54 mm, Vorder- und Rückseite nebeneinander zum Falten ---
export const CARD = { width: 85.6, height: 54, pad: 2.5, qr: 27, qrMinModuleMm: 0.3 };
const PT_MM = 25.4 / 72;
const FONT_STEPS = [7, 6.2, 5.6]; // pt; kleiner wird es nicht – dann lieber das A4-Blatt
const CHAR_EM = 0.6; // vorsichtige mittlere Zeichenbreite (Helvetica/Roboto ≈ 0,5 em)
const LINE = 1.25;
const NAME_SCALE = 1.5;
const PARA_GAP_MM = 0.6; // margin-bottom der Absätze
const TITLE_EXTRA_MM = 0.6 + 0.6 + 1; // Rahmenlinie, Abstand darüber, Abstand darunter

/** Größte Modulzahl (inkl. Ruhezone), die auf der Karte noch sicher lesbar ist. */
export const CARD_QR_MAX_MODULES = Math.floor(CARD.qr / CARD.qrMinModuleMm);

function paragraphText(entry, lang, t) {
  return `${bilingual(entry.field, lang, t)}: ${entry.values.join("; ")}`;
}

/** Bezeichnung „App-Sprache / Deutsch“, wenn die App nicht auf Deutsch ist und der Text abweicht. */
function bilingual(field, lang, t) {
  const de = t(DE, FIELD_LABELS[field]);
  if (lang === DE) return de;
  const own = t(lang, FIELD_LABELS[field]);
  return own === de ? de : `${own} / ${de}`;
}

/** Zeilenbedarf eines Absatzes bei `chars` Zeichen je Zeile (vorsichtig gerundet). */
const linesFor = (text, chars) => Math.max(1, Math.ceil(text.length / chars));

/**
 * Verteilt die Angaben auf Vorder- und Rückseite der Karte. Ergebnis:
 * { fits, font, front: [entry], back: [entry], qrFits } – fits=false, wenn auch die kleinste Schrift nicht reicht.
 * Eine Angabe wird nie auf zwei Seiten geteilt; nichts wird abgeschnitten.
 */
export function layoutCard(entries, { lang = DE, t, withQr = false, qr = null } = {}) {
  const qrFits = !withQr || Boolean(qr && qr.count + 8 <= CARD_QR_MAX_MODULES);
  const innerW = CARD.width - 2 * CARD.pad;
  const innerH = CARD.height - 2 * CARD.pad;
  for (const font of FONT_STEPS) {
    // Alles in Millimetern, wie im Druck-CSS (buildCardHtml): Zeilenhöhe, Absatzabstand, Überschrift, Stand-Zeile.
    const lineMm = font * LINE * PT_MM;
    const charMm = font * CHAR_EM * PT_MM;
    const fullChars = Math.floor(innerW / charMm);
    const qrChars = Math.floor((innerW - CARD.qr - 2) / charMm);
    const titleMm = (font + 0.8) * LINE * PT_MM + TITLE_EXTRA_MM;
    const asOfMm = (font - 0.5) * LINE * PT_MM + 0.5;
    const frontMm = innerH - titleMm - 0.5;
    const backMm = innerH - asOfMm;
    const front = [];
    const back = [];
    let used = 0;
    let side = "front";
    let ok = true;
    // Name: Bezeichnung in eigener Zeile, darunter der Name in größerer Schrift.
    const cost = (e, chars) =>
      PARA_GAP_MM +
      (e.field === "name"
        ? lineMm + linesFor(e.values.join("; "), Math.floor(chars / NAME_SCALE)) * lineMm * NAME_SCALE
        : linesFor(paragraphText(e, lang, t), chars) * lineMm);
    for (const e of entries) {
      if (side === "front" && used + cost(e, fullChars) > frontMm) {
        side = "back";
        used = 0;
      }
      if (side === "back") {
        const c = cost(e, withQr ? qrChars : fullChars);
        if (used + c > backMm) {
          ok = false;
          break;
        }
        back.push(e);
        used += c;
      } else {
        front.push(e);
        used += cost(e, fullChars);
      }
    }
    if (ok) return { fits: true, font, front, back, qrFits };
  }
  return { fits: false, font: FONT_STEPS.at(-1), front: [], back: [], qrFits };
}

const escapeHtml = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** Bezeichnung als HTML: jede Sprache für sich isoliert (bdi), damit gemischte Leserichtungen nicht verrutschen. */
function labelHtml(field, lang, t) {
  return bilingual(field, lang, t)
    .split(" / ")
    .map((part) => `<bdi>${escapeHtml(part)}</bdi>`)
    .join(" / ");
}

// Alle Werte einer Angabe in einer Isolierung: Reihenfolge und Trennzeichen bleiben wie im QR-Code.
const valuesHtml = (values) => `<bdi>${values.map(escapeHtml).join("; ")}</bdi>`;

function paragraph(e, lang, t) {
  return `<p class="${e.field === "name" ? "name" : ""}"><b>${labelHtml(e.field, lang, t)}:</b> ${valuesHtml(e.values)}</p>`;
}

/**
 * Prüft Auswahl und Format, ohne HTML zu bauen – für die Hinweise im Bildschirm.
 * { entries, text, qr, problem } mit problem = null | "empty" | "tooLong" | "qrTooLong".
 */
export function prepareCard({ profile, selection, format, withQr, asOf, lang = DE, t }) {
  const entries = cardEntries(profile, selection, t);
  const text = qrText(entries, asOf, t);
  if (!entries.length) return { entries, text, qr: null, layout: null, problem: "empty" };
  const qr = withQr ? makeQr(text) : null;
  if (withQr && !qr) return { entries, text, qr, layout: null, problem: "qrTooLong" };
  if (format === "card") {
    const layout = layoutCard(entries, { lang, t, withQr, qr });
    if (!layout.fits) return { entries, text, qr, layout, problem: "tooLong" };
    if (!layout.qrFits) return { entries, text, qr, layout, problem: "qrTooLong" };
    return { entries, text, qr, layout, problem: null };
  }
  return { entries, text, qr, layout: null, problem: null };
}

/** HTML zum Drucken. Wirft, wenn `prepareCard` ein Problem meldet. */
export function buildCardHtml({ profile, selection, format, withQr, asOf, lang = DE, rtl = false, t }) {
  const prep = prepareCard({ profile, selection, format, withQr, asOf, lang, t });
  if (prep.problem) throw new Error(prep.problem);
  const title = escapeHtml(t(DE, "card.docTitle").toLocaleUpperCase(DE));
  const ownTitle = lang === DE ? "" : t(lang, "card.docTitle");
  const titleLine = ownTitle && ownTitle !== t(DE, "card.docTitle") ? `<bdi>${escapeHtml(ownTitle)}</bdi> / <bdi>${title}</bdi>` : title;
  const dir = rtl ? "rtl" : "ltr";
  const asOfText = escapeHtml(t(DE, "card.asOf", { date: deDate(asOf) }));
  // Die Seite selbst bleibt links-nach-rechts (Druckränder, feste Breiten); nur der Inhalt folgt der App-Sprache.
  const head = `<!doctype html>
<html lang="${lang === DE ? DE : lang}" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">`;

  if (format === "card") {
    const { front, back, font } = prep.layout;
    const hint = escapeHtml(t(DE, "card.cutFold"));
    const ownHint = lang === DE ? "" : t(lang, "card.cutFold");
    return `${head}
<style>
  @page { size: A4; margin: 12mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: Helvetica, Arial, sans-serif; color: #000; }
  .sheet { display: flex; direction: ltr; width: ${CARD.width * 2}mm; border: 0.3mm dashed #777; }
  .side { direction: ${dir}; width: ${CARD.width}mm; height: ${CARD.height}mm; padding: ${CARD.pad}mm; overflow: hidden; position: relative; font-size: ${font}pt; line-height: ${LINE}; }
  .front { border-right: 0.3mm dotted #777; }
  /* Keine Hintergrundfarben: Drucker lassen sie oft weg. */
  .title { font-size: ${font + 0.8}pt; font-weight: bold; color: #C8102E; border-bottom: 0.6mm solid #C8102E; margin: 0 0 1mm; padding: 0 0 0.6mm; }
  p { margin: 0 0 0.6mm; overflow-wrap: anywhere; }
  p.name { font-size: ${font * NAME_SCALE}pt; font-weight: bold; }
  p.name b { font-size: ${font}pt; font-weight: normal; display: block; }
  .qr { position: absolute; top: ${CARD.pad}mm; ${rtl ? "left" : "right"}: ${CARD.pad}mm; line-height: 0; }
  .withqr p { margin-${rtl ? "left" : "right"}: ${CARD.qr + 2}mm; }
  .asof { position: absolute; bottom: ${CARD.pad}mm; ${rtl ? "right" : "left"}: ${CARD.pad}mm; font-size: ${font - 0.5}pt; color: #333; }
  .hint { font-size: 9pt; color: #333; margin-top: 4mm; }
</style>
</head>
<body>
  <div class="sheet">
    <div class="side front">
      <div class="title">${titleLine}</div>
      ${front.map((e) => paragraph(e, lang, t)).join("\n      ")}
    </div>
    <div class="side back${withQr ? " withqr" : ""}">
      ${withQr ? `<div class="qr">${qrSvg(prep.qr, CARD.qr)}</div>` : ""}
      ${back.map((e) => paragraph(e, lang, t)).join("\n      ")}
      <div class="asof">${asOfText}</div>
    </div>
  </div>
  <p class="hint">${hint}${ownHint && ownHint !== t(DE, "card.cutFold") ? `<br><bdi>${escapeHtml(ownHint)}</bdi>` : ""}</p>
</body>
</html>`;
  }

  // A4-Blatt
  const footer = escapeHtml(t(DE, "card.a4Footer"));
  const ownFooter = lang === DE ? "" : t(lang, "card.a4Footer");
  return `${head}
<style>
  @page { size: A4; margin: 16mm; }
  body { margin: 0; font-family: Helvetica, Arial, sans-serif; color: #000; font-size: 14pt; line-height: 1.35; }
  h1 { font-size: 22pt; margin: 0 0 4mm; padding-bottom: 2mm; border-bottom: 1.2mm solid #C8102E; }
  .top { display: flex; gap: 8mm; align-items: flex-start; }
  .main { flex: 1; min-width: 0; }
  .entry { margin: 0 0 4mm; page-break-inside: avoid; }
  .label { font-size: 10pt; color: #444; text-transform: none; font-weight: bold; }
  .value { margin: 0; overflow-wrap: anywhere; }
  .name .value { font-size: 22pt; font-weight: bold; }
  .asof { font-size: 11pt; color: #333; margin-top: 2mm; }
  footer { margin-top: 8mm; font-size: 10pt; color: #444; border-top: 0.3mm solid #999; padding-top: 2mm; }
</style>
</head>
<body>
<div dir="${dir}">
  <h1>${titleLine}</h1>
  <div class="top">
    <div class="main">
      ${prep.entries
        .map(
          (e) =>
            `<div class="entry ${e.field}"><div class="label">${labelHtml(e.field, lang, t)}</div>${e.values
              .map((v) => `<p class="value"><bdi>${escapeHtml(v)}</bdi></p>`)
              .join("")}</div>`,
        )
        .join("\n      ")}
      <p class="asof">${asOfText}</p>
    </div>
    ${withQr ? `<div class="qr">${qrSvg(prep.qr, 60)}</div>` : ""}
  </div>
  <footer><bdi>${footer}</bdi>${ownFooter && ownFooter !== t(DE, "card.a4Footer") ? `<br><bdi>${escapeHtml(ownFooter)}</bdi>` : ""}</footer>
</div>
</body>
</html>`;
}
