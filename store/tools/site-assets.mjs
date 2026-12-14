// Bilder für die Landingpage (public/img/), Favicons und den QR-Code für das Bestatter-Anschreiben.
// Aufruf (im Hauptprojekt): node store/tools/site-assets.mjs
//   Braucht sharp und qrcode (npm install --no-save sharp qrcode puppeteer-core).
// Quellen:
//   store/brand/logo.png    Logo des Kunden (Schwarz, Gold, Grün)
//   store/brand/symbol.svg  schlichtes Symbol (Ankh mit zwei Blättern)
//   store/raw/android/      echte Aufnahmen vom Gerät
//   store/raw/web/          Aufnahmen aus der Web-Fassung (landing-shots.mjs)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import QRCode from "qrcode";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const at = (...p) => path.join(ROOT, ...p);
const IMG = at("public/img");
fs.mkdirSync(IMG, { recursive: true });

const BLACK = "#070807";

/** Schreibt AVIF und WebP in den angegebenen Breiten und gibt die Maße der größten Fassung zurück. */
async function variants(src, name, widths, { crop } = {}) {
  let base = sharp(src);
  if (crop) base = base.extract(crop);
  const buf = await base.toBuffer();
  const out = [];
  for (const w of widths) {
    const resized = sharp(buf).resize({ width: w, withoutEnlargement: true });
    await resized.clone().avif({ quality: 55, effort: 6 }).toFile(path.join(IMG, `${name}-${w}.avif`));
    const info = await resized.clone().webp({ quality: 80 }).toFile(path.join(IMG, `${name}-${w}.webp`));
    out.push(`${name}-${w}: ${info.width}×${info.height}`);
  }
  return out;
}

const report = [];

// Logo: volle Fassung für den Kopfbereich.
report.push(...(await variants(at("store/brand/logo.png"), "logo", [280, 560])));

// App-Bildschirme. Geräteaufnahmen: unten 10 px abschneiden (Rand der Navigationsleiste), wie in frame-raw.mjs.
const ANDROID = {
  "134332": "start",
  "134338": "notruf",
  "144723": "notfallpass",
  "144743": "apotheken",
};
for (const f of fs.readdirSync(at("store/raw/android"))) {
  const key = Object.keys(ANDROID).find((k) => f.includes(k));
  if (!key) continue;
  const src = at("store/raw/android", f);
  const { width, height } = await sharp(src).metadata();
  report.push(...(await variants(src, `app-${ANDROID[key]}`, [320, 640], { crop: { left: 0, top: 0, width, height: height - 10 } })));
}
for (const name of ["messwerte", "versicherung", "hausapotheke", "vorsorge"]) {
  report.push(...(await variants(at("store/raw/web", `${name}.png`), `app-${name}`, [320, 640])));
}
report.push(...(await variants(at("store/raw/web/notfallkarte.png"), "notfallkarte", [560, 1120])));

// Symbol auf schwarzem, abgerundetem Grund: Favicon (SVG), PNG-Fassungen und Apple-Touch-Icon.
const symbol = fs.readFileSync(at("store/brand/symbol.svg"), "utf8");
const inner = symbol.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "").replace(/<!--[\s\S]*?-->/g, "").trim();
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <rect width="100" height="100" rx="22" fill="${BLACK}"/>
  <g transform="translate(12 10) scale(0.76)">
    ${inner.replace(/\n\s*/g, "\n    ")}
  </g>
</svg>
`;
fs.writeFileSync(at("public/favicon.svg"), favicon);
const touch = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${BLACK}"/><g transform="translate(14 12) scale(0.72)">${inner}</g></svg>`;
await sharp(Buffer.from(touch), { density: 600 }).resize(180, 180).flatten({ background: BLACK }).png().toFile(at("public/apple-touch-icon.png"));
await sharp(Buffer.from(favicon), { density: 300 }).resize(32, 32).png().toFile(at("public/favicon-32.png"));
fs.copyFileSync(at("store/brand/symbol.svg"), at("public/img/symbol.svg"));

// Vorschaubild für Suchmaschinen und Messenger (Open Graph): Logo auf Schwarz, 1200 × 630.
const ogLogo = await sharp(at("store/brand/logo.png")).resize(570, 570).toBuffer();
await sharp({ create: { width: 1200, height: 630, channels: 3, background: BLACK } })
  .composite([{ input: ogLogo, left: 315, top: 30 }])
  .png({ compressionLevel: 9 })
  .toFile(at("public/og-image.png"));

// QR-Code auf https://sanusankh.de für das Anschreiben an Bestatter (PNG zum Einfügen, SVG für den Druck).
const QR_DIR = at("store/qr-code");
fs.mkdirSync(QR_DIR, { recursive: true });
const URL_ = "https://sanusankh.de";
await QRCode.toFile(path.join(QR_DIR, "sanusankh-de.png"), URL_, { errorCorrectionLevel: "M", margin: 4, width: 1200, color: { dark: "#000000", light: "#FFFFFF" } });
fs.writeFileSync(path.join(QR_DIR, "sanusankh-de.svg"), await QRCode.toString(URL_, { type: "svg", errorCorrectionLevel: "M", margin: 4, color: { dark: "#000000", light: "#FFFFFF" } }));

console.log(report.join("\n"));
