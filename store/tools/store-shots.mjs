// Store-Grafiken für Version 1.0.0: Icons, Vorstellungsgrafik, Screenshots (Deutsch) aus dem Web-Export der App.
// ACHTUNG: Die Store-Screenshots kommen inzwischen vom Gerät (frame-raw.mjs). Dieses Skript überschreibt sie;
//   danach zurückholen: git checkout -- store/apple/screenshots store/google/listing/de-DE/images/phoneScreenshots
// Aufruf (im Hauptprojekt): node store/tools/store-shots.mjs <web-export-ordner>
//   Web-Export:  cd mobile && npx expo export --platform web --output-dir <ordner>
//   Braucht puppeteer-core (npm install --no-save puppeteer-core) und Microsoft Edge.
//   Englische Screenshots: SCENES-Texte übersetzen, prefs.lang auf "en" und Ausgabeordner en-US.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import { pngInfo, toRgbPng } from "./png-rgb.mjs";

const STORE = fileURLToPath(new URL("../", import.meta.url));
const WEB = path.resolve(process.argv[2] || "");
if (!process.argv[2] || !fs.existsSync(path.join(WEB, "index.html"))) throw new Error("Aufruf: node store/tools/store-shots.mjs <web-export-ordner>");
const RAW = fs.mkdtempSync(path.join(os.tmpdir(), "sanusankh-shots-"));
const MOBILE = fileURLToPath(new URL("../../mobile/", import.meta.url));
fs.mkdirSync(RAW, { recursive: true });
const GIMG = "google/listing/de-DE/images";
for (const d of ["apple/screenshots/de-DE", `${GIMG}/phoneScreenshots`, "apple/grafiken"]) fs.mkdirSync(path.join(STORE, d), { recursive: true });

const PRIMARY = "#0C495A";
const RED = "#D7263D";

// ---------- statischer Server für den Web-Export ----------
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".ttf": "font/ttf", ".json": "application/json", ".ico": "image/x-icon" };
const server = http
  .createServer((req, res) => {
    const url = decodeURIComponent(req.url.split("?")[0]);
    let file = path.join(WEB, url);
    if (!file.startsWith(WEB) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(WEB, "index.html");
    res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" });
    fs.createReadStream(file).pipe(res);
  })
  .listen(8097);
const BASE = "http://localhost:8097";

const browser = await puppeteer.launch({ executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe", headless: true, args: ["--lang=de-DE"] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const problems = [];

// ---------- 1) Icons und Vorstellungsgrafik ----------
async function render(html, width, height, file) {
  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: file });
  await page.close();
  toRgbPng(file);
}
const figtree = (w) => {
  const dir = MOBILE + "node_modules/@expo-google-fonts/figtree/";
  const sub = fs.readdirSync(dir).find((d) => d.startsWith(String(w)));
  const ttf = fs.readdirSync(dir + sub).find((f) => f.endsWith(".ttf"));
  return `@font-face{font-family:Figtree;font-weight:${w};src:url(data:font/ttf;base64,${fs.readFileSync(dir + sub + "/" + ttf).toString("base64")})}`;
};
const FONTS = `<style>${figtree(500)}${figtree(700)}${figtree(800)}</style>`;

// Das echte App-Icon (assets/icon.png). Apple: ohne Alphakanal; Google: 512 px.
const ICON = MOBILE + "assets/icon.png";
const iconData = `data:image/png;base64,${fs.readFileSync(ICON).toString("base64")}`;
const translucent = toRgbPng(ICON, path.join(STORE, "apple/grafiken/app-icon-1024.png"));
if (translucent) problems.push(`Icon: ${translucent} nicht deckende Pixel (auf Weiß gemischt)`);
await render(`<html><body style="margin:0;background:#000"><img src="${iconData}" style="width:512px;height:512px;display:block"></body></html>`, 512, 512, path.join(STORE, `${GIMG}/icon.png`));

const featureHtml = `<html><head>${FONTS}<style>
  body{margin:0;width:1024px;height:500px;background:#05080A;font-family:Figtree;color:#fff;display:flex;align-items:center;gap:56px;padding:0 72px;box-sizing:border-box;overflow:hidden}
  .mark{flex:none;width:300px;height:300px}.mark img{width:300px;height:300px;display:block}
  .text{max-width:520px}h1{font-size:68px;font-weight:800;margin:0 0 14px;letter-spacing:-1px}
  p{font-size:34px;font-weight:500;margin:0;line-height:1.3;color:#e9e3cf}
  .pill{display:inline-block;margin-top:26px;background:${RED};border-radius:999px;padding:10px 26px;font-size:28px;font-weight:700;color:#fff}
</style></head><body>
  <div class="mark"><img src="${iconData}"></div>
  <div class="text"><h1>SanusAnkh</h1><p>Notruf mit einem Tipp, Notfallpass und Vorsorge – in 9 Sprachen</p><span class="pill">Ohne Konto · ohne Werbung</span></div>
</body></html>`;
await render(featureHtml, 1024, 500, path.join(STORE, `${GIMG}/featureGraphic.png`));

// ---------- 2) Beispieldaten ----------
const iso = (daysAgo, hh, mm) => {
  const d = new Date(Date.UTC(2026, 10, 30) - daysAgo * 86400000);
  return `${d.toISOString().slice(0, 10)}T${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
};
const entries = [];
const SYS = [122, 118, 124, 120, 119, 123, 121, 117, 125, 120, 118, 122, 121, 119];
for (let i = 0; i < 14; i++) {
  entries.push({ id: `bp${i}`, kind: "bp", at: iso(i * 2, 8, 5 + (i % 4) * 7), sys: SYS[i], dia: 78 + ((i * 3) % 6), pulse: 66 + ((i * 5) % 8), note: "" });
  if (i % 2 === 0) entries.push({ id: `gl${i}`, kind: "glucose", at: iso(i * 2 + 1, 7, 40), value: 92 + ((i * 7) % 12), unit: "mg/dl", note: "" });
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
    { id: "p-jonas", role: "child", name: "Jonas Mustermann", contacts: [] },
  ],
  measurements: { entries, glucoseUnit: "mg/dl", printName: "Erika Mustermann", reminder: { enabled: false, time: "08:00" } },
  cabinet: { plaster: { have: true, expires: "2028-05-01" } },
};

const page = await browser.newPage();
await page.setViewport({ width: 412, height: 780, deviceScaleFactor: 3 });
page.on("pageerror", (e) => problems.push(`pageerror ${e.message}`));
await browser.defaultBrowserContext().overridePermissions(BASE, ["geolocation"]);
await page.setGeolocation({ latitude: 52.4995, longitude: 13.4185 }); // Berlin-Kreuzberg
await page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
await page.evaluate((seed) => {
  localStorage.clear();
  for (const [k, v] of Object.entries(seed)) localStorage.setItem(`sanusankh.v1.${k}`, JSON.stringify(v));
}, SEED);
const go = async (route) => {
  await page.goto(BASE + route, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => document.body.innerText.length > 200, { timeout: 30000 });
  await sleep(1500);
};
const clickText = (label) =>
  page.evaluate((label) => {
    const sel = '[role="button"],[role="link"],[role="checkbox"],[role="tab"],a,button';
    const c = [...document.querySelectorAll(sel)].filter((el) => (el.innerText || el.getAttribute("aria-label") || "").trim().includes(label) && el.offsetParent !== null);
    const el = c.filter((x) => !c.some((o) => o !== x && x.contains(o))).pop();
    el?.click();
    return Boolean(el);
  }, label);
const scrollTo = (label, offset = 120) =>
  page.evaluate(
    (label, offset) => {
      const all = [...document.querySelectorAll("div,span,h1,h2,h3,p")].filter((e) => e.childElementCount === 0 && e.innerText?.trim().startsWith(label));
      const el = all[0];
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
const forbidden = /Assistent|KI\b|\bAI\b|DRK|Rotes Kreuz|Johanniter|Malteser/;

const SCENES = [
  { key: "01-start", route: "/", title: "Notruf, Notfallpass und Vorsorge", sub: "Kein Konto, kein Tracking, keine Werbung" },
  { key: "02-notruf", route: "/emergency", title: "Notruf mit einem Tipp", sub: "Mit allgemeinen Warnzeichen: Wann 112 anrufen?" },
  { key: "03-notfallpass", route: "/profile/show/p-erika", title: "Dein Notfallpass", sub: "Wichtige Angaben für Rettungskräfte – auf deinem Gerät" },
  {
    key: "04-notfallkarte",
    route: "/profile/card/p-erika",
    title: "Notfallkarte zum Ausdrucken",
    sub: "Auf Wunsch mit QR-Code – ohne Link, ohne Internet",
    prepare: async () => {
      // QR-Code ist von Haus aus an (nicht anklicken, das schaltet ihn aus)
      const checked = await page.$eval('[role="checkbox"][aria-label="QR-Code hinzufügen"]', (e) => Boolean(e.querySelector("svg")));
      if (!checked) problems.push("QR-Code nicht angehakt");
      await page.evaluate(() => document.querySelector('[aria-label="Das steht im QR-Code"]')?.click());
      await sleep(800);
      await scrollTo("QR-Code hinzufügen", 110);
    },
  },
  {
    key: "05-apotheken",
    route: "/pharmacy",
    title: "Apotheken in der Nähe",
    sub: "Auf der Karte – dein Standort wird nicht gespeichert",
    prepare: async () => {
      await clickText("Standort freigeben & suchen");
      // Overpass ist öfter überlastet (502/504): bis zu 8 Versuche mit Pause
      for (let attempt = 0; attempt < 8; attempt++) {
        await page.waitForFunction(() => !/Standort wird ermittelt|Suche in der Nähe|wird geladen/.test(document.body.innerText), { timeout: 60000 }).catch(() => {});
        await sleep(1500);
        if (!(await page.evaluate(() => document.body.innerText.includes("Daten konnten nicht geladen")))) break;
        console.log("Overpass-Fehler, neuer Versuch", attempt + 1);
        await sleep(20000);
        await clickText("Erneut versuchen");
      }
      await page.waitForFunction(() => [...document.images].filter((i) => i.src.includes("tile.openstreetmap.org")).every((i) => i.complete && i.naturalWidth > 0), { timeout: 60000 }).catch(() => problems.push("Kartenkacheln nicht geladen"));
      await sleep(1500);
      await scrollTo("Apotheken in deiner Nähe", 140);
    },
  },
  { key: "06-messwerte", route: "/measurements", title: "Messwerte-Tagebuch", sub: "Blutdruck und Blutzucker eintragen, als PDF teilen", prepare: () => scrollTo("Kurve", 110) },
  { key: "07-vorsorge", route: "/care", title: "Vorsorge", sub: "Patientenverfügung, Vorsorgevollmacht und Bestattung" },
  { key: "08-versicherung", route: "/insurance", title: "Meine Versicherung", sub: "Eine Kopie deiner Angaben für den Notfall" },
];

for (const s of SCENES) {
  await go(s.route);
  if (s.prepare) await s.prepare();
  await sleep(800);
  const text = await page.evaluate(() => document.body.innerText);
  const visible = await page.evaluate(() => {
    const h = window.innerHeight;
    return [...document.querySelectorAll("div,span,p,h1,h2,h3")].filter((e) => e.childElementCount === 0 && e.getBoundingClientRect().top < h && e.getBoundingClientRect().bottom > 0).map((e) => e.innerText).join("\n");
  });
  if (forbidden.test(visible)) problems.push(`${s.key}: verbotener Begriff sichtbar: ${visible.match(forbidden)[0]}`);
  if (/Fehler|konnten? nicht|nicht erreichbar/i.test(visible)) problems.push(`${s.key}: Fehlermeldung sichtbar`);
  s.text = text;
  await page.screenshot({ path: path.join(RAW, `${s.key}.png`) });
}

// ---------- 3) Zusammensetzen: Überschrift + App-Bild ----------
const compose = async (s, W, H, dest) => {
  const img = `data:image/png;base64,${fs.readFileSync(path.join(RAW, `${s.key}.png`)).toString("base64")}`;
  const k = W / 1320; // Maßstab relativ zum Apple-Format
  const head = Math.round((H / W > 2 ? 560 : 470) * k);
  const shotH = H - head - Math.round(70 * k);
  const shotW = Math.round((shotH * 412) / 780);
  const html = `<html><head>${FONTS}<style>
    body{margin:0;width:${W}px;height:${H}px;background:${PRIMARY};font-family:Figtree;overflow:hidden;position:relative}
    .head{height:${head}px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:0 ${80 * k}px;box-sizing:border-box}
    h1{color:#fff;font-weight:800;font-size:${104 * k}px;line-height:1.1;margin:0 0 ${24 * k}px;letter-spacing:-1px}
    p{color:#d8eef2;font-weight:500;font-size:${54 * k}px;line-height:1.25;margin:0}
    .shot{position:absolute;left:50%;transform:translateX(-50%);top:${head}px;width:${shotW}px;height:${shotH}px;border-radius:${64 * k}px ${64 * k}px 0 0;overflow:hidden;border:${14 * k}px solid #05080A;border-bottom:0;background:#fff}
    .shot img{width:100%;display:block}
  </style></head><body><div class="head"><h1>${s.title}</h1><p>${s.sub}</p></div><div class="shot"><img src="${img}"></div></body></html>`;
  await render(html, W, H, dest);
};

const APPLE = { w: 1320, h: 2868 };
const GOOGLE = { w: 1080, h: 1920 };
for (const s of SCENES) {
  await compose(s, APPLE.w, APPLE.h, path.join(STORE, `apple/screenshots/de-DE/${s.key}.png`));
  await compose(s, GOOGLE.w, GOOGLE.h, path.join(STORE, `${GIMG}/phoneScreenshots/${s.key}.png`));
}

// ---------- 4) Prüfen ----------
const report = [];
for (const dir of ["apple/grafiken", "apple/screenshots/de-DE", GIMG, `${GIMG}/phoneScreenshots`]) {
  for (const f of fs.readdirSync(path.join(STORE, dir)).filter((x) => x.endsWith(".png"))) {
    const info = pngInfo(path.join(STORE, dir, f));
    report.push(`${dir}/${f}: ${info.width}x${info.height}, Farbtyp ${info.colorType}, ${Math.round(info.bytes / 1024)} KB`);
  }
}
console.log(report.join("\n"));
for (const s of SCENES) console.log(`--- ${s.key}\n${s.text.slice(0, 600).replace(/\n+/g, " | ")}`);
console.log(problems.length ? `PROBLEME:\n${problems.join("\n")}` : "keine Probleme");
await browser.close();
server.close();
fs.rmSync(RAW, { recursive: true, force: true });
