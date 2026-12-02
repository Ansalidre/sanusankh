// Store-Bilder aus echten Geräte-Screenshots: Hintergrund in App-Farbe, Überschrift oben,
// Screenshot mit abgerundeten Ecken darunter, kein Geräterahmen.
// Eingang:  store/raw/android/*.jpg|png und store/raw/ios/*.jpg|png
//           (raw/ios leer oder nicht vorhanden → Apple nimmt die Android-Screenshots)
// Ausgang:  store/entwurf/apple/de-DE/  (1320 x 2868, iPhone 6,9 Zoll)
//           store/entwurf/google/de-DE/ (1080 x 1920, Telefon)
//           store/entwurf/uebersicht.png (alle Bilder nebeneinander)
// Aufruf (im Hauptprojekt): node store/tools/frame-raw.mjs
//   Braucht puppeteer-core (npm install --no-save puppeteer-core) und Microsoft Edge.
// Überschriften: TITLES unten, Texte aus mobile/STORE-TEXTE.md (Abschnitt „Beschreibung“).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import { pngInfo, toRgbPng } from "./png-rgb.mjs";

const STORE = fileURLToPath(new URL("../", import.meta.url));
const MOBILE = fileURLToPath(new URL("../../mobile/", import.meta.url));
const OUT = path.join(STORE, "entwurf");
const PRIMARY = "#0C495A";

// Zuordnung Dateiname (Teil) → Überschrift. Reihenfolge = Reihenfolge im Store.
const TITLES = [
  { match: "134332", key: "01-start", title: "Notruf mit einem Tipp" },
  { match: "134338", key: "02-notruf", title: "Wann 112 anrufen?" },
  { match: "134259", key: "03-notfallpass", title: "Dein Notfallpass" },
  { match: "134408", key: "04-apotheken", title: "Apotheken in der Nähe" },
  { match: "134345", key: "05-mehr", title: "Vorsorge, Hausapotheke und Messwerte" },
  { match: "134423", key: "06-land", title: "In 9 Sprachen, passend zu deinem Land" },
];
// Wortregeln aus STORE-TEXTE.md (gleiche Liste wie check.mjs)
const FORBIDDEN = /Symptom-?Check|Einschätzung|Diagnose|Dringlichkeit|Überwachung|Monitoring|Grenzwert|Zielwert|Normalwert|Trend|Assistent|\bKI\b|Auswertung|Kontrolle|Analyse|im Blick|digitale (Versicherungs|Gesundheits)karte|\beGK\b|erkennt|Gesundheitslotse/i;
const CROP_BOTTOM = 10; // dünne Systemleiste ganz unten im Android-Screenshot abschneiden

const problems = [];
for (const t of TITLES) if (FORBIDDEN.test(t.title)) problems.push(`${t.key}: verbotenes Wort „${t.title.match(FORBIDDEN)[0]}“`);

const figtree = (w) => {
  const dir = MOBILE + "node_modules/@expo-google-fonts/figtree/";
  const sub = fs.readdirSync(dir).find((d) => d.startsWith(String(w)));
  const ttf = fs.readdirSync(dir + sub).find((f) => f.endsWith(".ttf"));
  return `@font-face{font-family:Figtree;font-weight:${w};src:url(data:font/ttf;base64,${fs.readFileSync(dir + sub + "/" + ttf).toString("base64")})}`;
};
const FONTS = `<style>${figtree(800)}</style>`;

const browser = await puppeteer.launch({ executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe", headless: true, args: ["--lang=de-DE"] });
async function render(html, width, height, file) {
  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  const overflow = await page.evaluate(() => {
    const h = document.querySelector("h1");
    return h ? h.scrollWidth > h.clientWidth + 1 : false;
  });
  await page.screenshot({ path: file });
  await page.close();
  toRgbPng(file);
  return overflow;
}
const imgSize = async (src) => {
  const page = await browser.newPage();
  await page.setContent(`<img src="${src}">`, { waitUntil: "load" });
  const s = await page.evaluate(() => ({ w: document.images[0].naturalWidth, h: document.images[0].naturalHeight }));
  await page.close();
  return s;
};
const mime = (f) => (f.toLowerCase().endsWith(".png") ? "image/png" : "image/jpeg");

async function compose(file, t, W, H, dest) {
  const src = `data:${mime(file)};base64,${fs.readFileSync(file).toString("base64")}`;
  const { w, h } = await imgSize(src);
  const k = W / 1320;
  const head = Math.round((H / W > 2 ? 540 : 440) * k);
  const bottom = Math.round((H / W > 2 ? 130 : 90) * k);
  const shotH = H - head - bottom;
  const visibleH = h - CROP_BOTTOM;
  const shotW = Math.round((shotH * w) / visibleH);
  const html = `<html><head>${FONTS}<style>
    body{margin:0;width:${W}px;height:${H}px;background:${PRIMARY};font-family:Figtree;overflow:hidden;position:relative}
    .head{height:${head}px;display:flex;align-items:center;justify-content:center;text-align:center;padding:${40 * k}px ${90 * k}px 0;box-sizing:border-box}
    h1{color:#fff;font-weight:800;font-size:${108 * k}px;line-height:1.1;margin:0;letter-spacing:-1px}
    .shot{position:absolute;left:50%;transform:translateX(-50%);top:${head}px;width:${shotW}px;height:${shotH}px;border-radius:${56 * k}px;overflow:hidden;box-shadow:0 ${24 * k}px ${70 * k}px rgba(0,0,0,.35);background:#fff}
    .shot img{width:100%;display:block}
  </style></head><body><div class="head"><h1>${t.title}</h1></div><div class="shot"><img src="${src}"></div></body></html>`;
  if (await render(html, W, H, dest)) problems.push(`${path.basename(dest)}: Überschrift zu breit`);
}

const TARGETS = [
  { store: "apple", raw: "ios", w: 1320, h: 2868 },
  { store: "google", raw: "android", w: 1080, h: 1920 },
];
const made = [];
for (const T of TARGETS) {
  let rawDir = path.join(STORE, "raw", T.raw);
  // Ohne iPhone: Ist raw/ios leer oder fehlt es, nimmt Apple die Android-Screenshots (nur App-Inhalt, keine Systemleisten).
  const hasImages = (d) => fs.existsSync(d) && fs.readdirSync(d).some((f) => /\.(jpe?g|png)$/i.test(f));
  if (!hasImages(rawDir) && T.raw === "ios") rawDir = path.join(STORE, "raw", "android");
  const outDir = path.join(OUT, T.store, "de-DE");
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });
  const files = fs.readdirSync(rawDir).filter((f) => /\.(jpe?g|png)$/i.test(f));
  for (const f of files) if (!TITLES.some((t) => f.includes(t.match))) problems.push(`${T.raw}/${f}: keine Überschrift in TITLES`);
  for (const t of TITLES) {
    const f = files.find((x) => x.includes(t.match));
    if (!f) { problems.push(`${T.raw}: Screenshot für ${t.key} fehlt`); continue; }
    const dest = path.join(outDir, `${t.key}.png`);
    await compose(path.join(rawDir, f), t, T.w, T.h, dest);
    const info = pngInfo(dest);
    if (info.width !== T.w || info.height !== T.h) problems.push(`${dest}: ${info.width}x${info.height} statt ${T.w}x${T.h}`);
    made.push({ store: T.store, key: t.key, file: dest, info });
  }
}

// Übersicht: oben Apple, unten Google, gleiche Höhe je Reihe
const row = (store, h) =>
  made.filter((m) => m.store === store).map((m) => `<figure><img style="height:${h}px" src="data:image/png;base64,${fs.readFileSync(m.file).toString("base64")}"><figcaption>${m.key} · ${m.info.width}×${m.info.height}</figcaption></figure>`).join("");
const sheet = `<html><head><style>body{margin:0;padding:30px;background:#e9edf0;font:600 20px sans-serif;color:#171F26}
  h2{margin:10px 0 14px;font-size:26px}.row{display:flex;gap:24px;margin-bottom:30px}figure{margin:0}img{display:block;border:1px solid #c5ced5}figcaption{margin-top:8px}</style></head><body>
  <h2>Apple · iPhone 6,9 Zoll</h2><div class="row">${row("apple", 900)}</div>
  <h2>Google Play · Telefon (aus raw/android)</h2><div class="row">${row("google", 900)}</div></body></html>`;
const n = Math.max(made.filter((m) => m.store === "apple").length, made.filter((m) => m.store === "google").length);
const sheetW = 60 + n * (Math.round((900 * 1320) / 2868) + 24) + Math.max(0, n * (Math.round((900 * 1080) / 1920) - Math.round((900 * 1320) / 2868)));
await render(sheet, sheetW, 2100, path.join(OUT, "uebersicht.png"));

for (const m of made) console.log(`${m.store}/${m.key}.png: ${m.info.width}x${m.info.height}, Farbtyp ${m.info.colorType}, ${Math.round(m.info.bytes / 1024)} KB`);
console.log(problems.length ? `PROBLEME:\n${problems.join("\n")}` : "keine Probleme");
await browser.close();
