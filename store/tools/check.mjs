// Prüft alle Store-Texte und -Bilder gegen die Grenzen der Stores und erzeugt apple/store.config.json (EAS Metadata).
// Aufruf im Hauptprojekt: node store/tools/check.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pngInfo } from "./png-rgb.mjs";

const STORE = fileURLToPath(new URL("../", import.meta.url));
const LOCALES = ["de-DE", "en-US"];
const read = (rel) => fs.readFileSync(path.join(STORE, rel), "utf8").replace(/\r\n/g, "\n").replace(/\n$/, "");
const chars = (s) => [...s].length;
const bytes = (s) => Buffer.byteLength(s, "utf8");

const problems = [];
const rows = [];
const limit = (rel, max, unit = "Zeichen", min = 1) => {
  const text = read(rel);
  const n = unit === "Bytes" ? bytes(text) : chars(text);
  rows.push(`${rel}: ${n} / ${max} ${unit}`);
  if (n > max || n < min) problems.push(`${rel}: ${n} ${unit} (erlaubt ${min}–${max})`);
  if (/\*\*|^#|^> /m.test(text)) problems.push(`${rel}: enthält Markdown`);
  return text;
};

// Wörter, die eine medizinische Zweckbestimmung nahelegen oder in Version 1 nicht vorkommen dürfen (STORE-TEXTE.md).
const FORBIDDEN = /Symptom-?Check|Einschätzung|Diagnose|Dringlichkeit|Überwachung|Monitoring|Grenzwert|Zielwert|Normalwert|Trend|Assistent|\bKI\b|symptom checker|diagnos|triage|monitoring|\bAI\b|assistant|digitale (Versicherungs|Gesundheits)karte|\beGK\b|Johanniter-Logo/i;

const apple = {};
for (const loc of LOCALES) {
  const base = `apple/texte/${loc}/`;
  const info = {
    title: limit(base + "name.txt", 30, "Zeichen", 2),
    subtitle: limit(base + "subtitle.txt", 30),
    promoText: limit(base + "promotional_text.txt", 170),
    description: limit(base + "description.txt", 4000, "Zeichen", 10),
    keywords: limit(base + "keywords.txt", 100, "Bytes"),
    releaseNotes: limit(base + "release_notes.txt", 4000),
  };
  for (const [k, v] of Object.entries(info)) if (FORBIDDEN.test(v)) problems.push(`${base}${k}: verbotenes Wort „${v.match(FORBIDDEN)[0]}“`);
  const words = info.keywords.split(",");
  if (words.some((w) => w !== w.trim() || !w)) problems.push(`${base}keywords.txt: Leerzeichen um Kommas oder leere Einträge`);
  const inName = words.filter((w) => `${info.title} ${info.subtitle}`.toLowerCase().includes(w.toLowerCase()));
  if (inName.length) problems.push(`${base}keywords.txt: steht schon in Name/Untertitel: ${inName.join(", ")}`);
  apple[loc] = { ...info, keywords: words };

  const g = `google/listing/${loc}/`;
  for (const [file, max] of [["title.txt", 30], ["short_description.txt", 80], ["full_description.txt", 4000], ["changelogs/default.txt", 500]]) {
    const v = limit(g + file, max);
    if (FORBIDDEN.test(v)) problems.push(`${g}${file}: verbotenes Wort „${v.match(FORBIDDEN)[0]}“`);
  }
}
const url = (rel) => {
  const v = read(rel);
  if (!/^https:\/\/sanusankh\.de\//.test(v)) problems.push(`${rel}: ${v}`);
  return v;
};
const supportUrl = url("apple/texte/support_url.txt");
const marketingUrl = url("apple/texte/marketing_url.txt");
const privacyPolicyUrl = url("apple/texte/privacy_policy_url.txt");
url("google/listing/website_url.txt");
url("google/listing/privacy_policy_url.txt");

// Bilder: Apple ohne Alphakanal, Google nach Vorgaben
const img = (rel, w, h, { noAlpha = true, maxKb } = {}) => {
  const i = pngInfo(path.join(STORE, rel));
  rows.push(`${rel}: ${i.width}x${i.height}, ${i.colorType === 2 ? "RGB" : "mit Alpha"}, ${Math.round(i.bytes / 1024)} KB`);
  if (i.width !== w || i.height !== h) problems.push(`${rel}: ${i.width}x${i.height} statt ${w}x${h}`);
  if (noAlpha && i.colorType !== 2) problems.push(`${rel}: hat Alphakanal`);
  if (maxKb && i.bytes > maxKb * 1024) problems.push(`${rel}: größer als ${maxKb} KB`);
};
img("apple/grafiken/app-icon-1024.png", 1024, 1024);
img("google/listing/de-DE/images/icon.png", 512, 512, { noAlpha: false, maxKb: 1024 });
img("google/listing/de-DE/images/featureGraphic.png", 1024, 500, { maxKb: 15 * 1024 });
const appleShots = fs.readdirSync(path.join(STORE, "apple/screenshots/de-DE")).filter((f) => f.endsWith(".png"));
const googleShots = fs.readdirSync(path.join(STORE, "google/listing/de-DE/images/phoneScreenshots")).filter((f) => f.endsWith(".png"));
for (const f of appleShots) img(`apple/screenshots/de-DE/${f}`, 1320, 2868, { maxKb: 10 * 1024 });
for (const f of googleShots) img(`google/listing/de-DE/images/phoneScreenshots/${f}`, 1080, 1920, { maxKb: 8 * 1024 });
if (appleShots.length < 1 || appleShots.length > 10) problems.push(`Apple: ${appleShots.length} Screenshots (1–10)`);
if (googleShots.length < 4 || googleShots.length > 8) problems.push(`Google: ${googleShots.length} Screenshots (4–8 für die Empfehlungsflächen)`);

// EAS Metadata (nur Apple, Beta). Altersfreigabe: siehe apple/altersfreigabe.md – die neuen Fragen von 2025
// (z. B. Gesundheits- oder Wellnessthemen) kennt das Schema nicht; nach dem Hochladen in App Store Connect prüfen.
const config = {
  configVersion: 0,
  apple: {
    copyright: read("apple/texte/copyright.txt"),
    categories: ["HEALTH_AND_FITNESS", "REFERENCE"],
    info: Object.fromEntries(LOCALES.map((loc) => [loc, { ...apple[loc], supportUrl, marketingUrl, privacyPolicyUrl }])),
    advisory: {
      alcoholTobaccoOrDrugUseOrReferences: "NONE",
      contests: "NONE",
      gambling: false,
      gamblingSimulated: "NONE",
      horrorOrFearThemes: "NONE",
      matureOrSuggestiveThemes: "NONE",
      medicalOrTreatmentInformation: "INFREQUENT_OR_MILD",
      profanityOrCrudeHumor: "NONE",
      sexualContentGraphicAndNudity: "NONE",
      sexualContentOrNudity: "NONE",
      unrestrictedWebAccess: false,
      violenceCartoonOrFantasy: "NONE",
      violenceRealistic: "NONE",
      violenceRealisticProlongedGraphicOrSadistic: "NONE",
      kidsAgeBand: null,
      ageRatingOverride: "NONE",
      koreaAgeRatingOverride: "NONE",
    },
    review: {
      firstName: "VORNAME",
      lastName: "NACHNAME",
      email: "pruefung@sanusankh.de",
      phone: "+49 000 0000000",
      demoRequired: false,
      notes: read("apple/pruefhinweise.txt"),
    },
    release: { automaticRelease: false, phasedRelease: false },
  },
};
if (config.apple.review.notes.length > 4000) problems.push("apple/pruefhinweise.txt: über 4000 Zeichen");
fs.writeFileSync(path.join(STORE, "apple/store.config.json"), JSON.stringify(config, null, 2) + "\n");

console.log(rows.join("\n"));
console.log(problems.length ? `\nPROBLEME:\n${problems.join("\n")}` : "\nAlles innerhalb der Grenzen. apple/store.config.json erzeugt.");
process.exit(problems.length ? 1 : 0);
