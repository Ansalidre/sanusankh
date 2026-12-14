// Bildschirmfotos aus der Web-Fassung der App für die Landingpage – nur für Funktionen, von denen es keine
// Geräteaufnahme in store/raw/android/ gibt (Notfallkarte, Messwerte, Versicherung, Hausapotheke, Vorsorge).
// Aufruf (im Hauptprojekt): node store/tools/landing-shots.mjs <web-export-ordner>
//   Web-Export:  cd mobile && npx expo export --platform web --output-dir <ordner>
//   Braucht puppeteer-core (npm install --no-save puppeteer-core) und Microsoft Edge.
// Ausgabe: store/raw/web/<name>.png (824 × 1740 px). Danach: node store/tools/site-assets.mjs
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const OUT = fileURLToPath(new URL("../raw/web/", import.meta.url));
const WEB = path.resolve(process.argv[2] || "");
if (!process.argv[2] || !fs.existsSync(path.join(WEB, "index.html"))) throw new Error("Aufruf: node store/tools/landing-shots.mjs <web-export-ordner>");
fs.mkdirSync(OUT, { recursive: true });

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".ttf": "font/ttf", ".json": "application/json", ".ico": "image/x-icon" };
const server = http
  .createServer((req, res) => {
    const url = decodeURIComponent(req.url.split("?")[0]);
    let file = path.join(WEB, url);
    if (!file.startsWith(WEB) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(WEB, "index.html");
    res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" });
    fs.createReadStream(file).pipe(res);
  })
  .listen(8098);
const BASE = "http://localhost:8098";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Beispieldaten wie in store-shots.mjs: erfundene Person, erfundene Kasse, neutrale Messwerte (bis gestern, damit die Kurve gefüllt ist).
const iso = (daysAgo, hh, mm) => {
  const now = new Date();
  const d = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - (daysAgo + 1) * 86400000);
  return `${d.toISOString().slice(0, 10)}T${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
};
const entries = [];
const SYS = [122, 118, 124, 120, 119, 123, 121, 117, 125, 120, 118, 122, 121, 119];
for (let i = 0; i < 14; i++) {
  entries.push({ id: `bp${i}`, kind: "bp", at: iso(i * 2, 8, 5 + (i % 4) * 7), sys: SYS[i], dia: 78 + ((i * 3) % 6), pulse: 66 + ((i * 5) % 8), note: "" });
}
const SEED = {
  prefs: { lang: "de", country: "DE", disclaimerAccepted: true, taxiPhone: "" },
  profiles: [
    {
      id: "p-erika",
      role: "self",
      name: "Erika Mustermann",
      birthDate: "1952-04-18",
      bloodType: "A+",
      allergies: "Penicillin",
      implants: "Herzschrittmacher",
      conditions: "",
      medications: "laut Medikationsplan",
      contacts: [{ name: "Jonas Mustermann", relation: "Sohn", phone: "0170 0000000" }],
      doctorName: "Hausarztpraxis Beispiel",
      doctorPhone: "030 0000000",
      directive: "yes",
      directiveLocation: "Ordner im Flurschrank",
      insurance: { type: "statutory", provider: "Muster-Krankenkasse", number: "Z123456789", phone: "0800 0000000", note: "", cardDocs: [], showInPass: true },
    },
  ],
  measurements: { entries, glucoseUnit: "mg/dl", printName: "Erika Mustermann", reminder: { enabled: false, time: "08:00" } },
  cabinet: { bandages: { have: true, expires: "2028-05-01" }, thermometer: { have: true }, gloves: { have: true } },
};

const browser = await puppeteer.launch({ executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe", headless: true, args: ["--lang=de-DE"] });
const page = await browser.newPage();
await page.setViewport({ width: 412, height: 870, deviceScaleFactor: 2 });
const problems = [];
page.on("pageerror", (e) => problems.push(`pageerror ${e.message}`));
await page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
await page.evaluate((seed) => {
  localStorage.clear();
  for (const [k, v] of Object.entries(seed)) localStorage.setItem(`sanusankh.v1.${k}`, JSON.stringify(v));
}, SEED);

const scrollTo = (label, offset = 120) =>
  page.evaluate(
    (label, offset) => {
      const el = [...document.querySelectorAll("div,span,h1,h2,h3,p")].find((e) => e.childElementCount === 0 && e.innerText?.trim().startsWith(label));
      if (!el) return false;
      let s = el.parentElement;
      while (s && !(s.scrollHeight > s.clientHeight + 10 && getComputedStyle(s).overflowY !== "visible")) s = s.parentElement;
      const target = el.getBoundingClientRect().top - offset;
      if (s) s.scrollTop += target;
      else window.scrollBy(0, target);
      return true;
    },
    label,
    offset,
  );

const SCENES = [
  { key: "messwerte", route: "/measurements", prepare: () => scrollTo("Kurve", 110) },
  { key: "versicherung", route: "/insurance" },
  { key: "hausapotheke", route: "/cabinet" },
  { key: "vorsorge", route: "/care" },
];
const forbidden = /Assistent|KI\b|\bAI\b|DRK|Rotes Kreuz|Johanniter|Malteser|gematik|116117/;

for (const s of SCENES) {
  await page.goto(BASE + s.route, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => document.body.innerText.length > 200, { timeout: 30000 });
  await sleep(1500);
  if (s.prepare && !(await s.prepare())) problems.push(`${s.key}: Stelle zum Scrollen nicht gefunden`);
  await sleep(800);
  const visible = await page.evaluate(() => {
    const h = window.innerHeight;
    return [...document.querySelectorAll("div,span,p,h1,h2,h3")].filter((e) => e.childElementCount === 0 && e.getBoundingClientRect().top < h && e.getBoundingClientRect().bottom > 0).map((e) => e.innerText).join("\n");
  });
  if (forbidden.test(visible)) problems.push(`${s.key}: Begriff sichtbar, der nicht auf die Landingpage gehört: ${visible.match(forbidden)[0]}`);
  await page.screenshot({ path: path.join(OUT, `${s.key}.png`) });
  console.log("ok", s.key);
}

// Notfallkarte: so, wie sie gedruckt wird (Vorder- und Rückseite mit QR-Code), aus dem Code der App erzeugt.
{
  const MOBILE = new URL("../../mobile/", import.meta.url);
  const source = fs.readFileSync(new URL("src/locales/de.js", MOBILE), "utf8");
  const de = (await import(`data:text/javascript;base64,${Buffer.from(source).toString("base64")}`)).default;
  const t = (_lang, key, vars) => {
    let s = de[key];
    if (!s) throw new Error(`Text fehlt: ${key}`);
    for (const [k, v] of Object.entries(vars || {})) s = s.split(`{${k}}`).join(String(v));
    return s;
  };
  const card = await import(new URL("src/lib/emergencyCard.js", MOBILE).href);
  const profile = SEED.profiles[0];
  const asOf = new Date().toISOString().slice(0, 10);
  const html = card.buildCardHtml({ profile, selection: card.defaultSelection(profile, t), format: "card", withQr: true, asOf, lang: "de", t });
  const p = await browser.newPage();
  await p.setViewport({ width: 700, height: 400, deviceScaleFactor: 3 });
  await p.setContent(html, { waitUntil: "load" });
  const sheet = await p.$(".sheet");
  await sheet.screenshot({ path: path.join(OUT, "notfallkarte.png") });
  await p.close();
  console.log("ok notfallkarte (Druckansicht)");
}

await browser.close();
server.close();
if (problems.length) {
  console.log("\nProbleme:\n" + problems.join("\n"));
  process.exitCode = 1;
}
