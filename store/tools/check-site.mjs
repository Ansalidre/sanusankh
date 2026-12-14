// Prüft die gebaute Startseite (dist/) bei 375 px und 1440 px: Screenshots, Barrierefreiheit (axe-core),
// keine Anfragen an fremde Server, keine Cookies, kein waagrechtes Scrollen, alle Schriften geladen.
// Aufruf (im Hauptprojekt): npm run build && node store/tools/check-site.mjs [ausgabe-ordner]
//   Braucht puppeteer-core und axe-core (npm install --no-save puppeteer-core axe-core) und Microsoft Edge.
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const DIST = path.join(ROOT, "dist");
const OUT = path.resolve(process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), "sanusankh-site-")));
fs.mkdirSync(OUT, { recursive: true });

const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".svg": "image/svg+xml", ".webp": "image/webp", ".avif": "image/avif", ".woff2": "font/woff2" };
const server = http
  .createServer((req, res) => {
    let file = path.join(DIST, decodeURIComponent(req.url.split("?")[0]));
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
    if (!file.startsWith(DIST) || !fs.existsSync(file)) {
      res.writeHead(404);
      return res.end();
    }
    res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" });
    fs.createReadStream(file).pipe(res);
  })
  .listen(8099);
const BASE = "http://localhost:8099";

const browser = await puppeteer.launch({ executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe", headless: true });
const axe = fs.readFileSync(path.join(ROOT, "node_modules/axe-core/axe.min.js"), "utf8");
let problems = 0;

for (const [name, width, height] of [
  ["mobil-375", 375, 812],
  ["desktop-1440", 1440, 900],
]) {
  const page = await browser.newPage();
  const external = [];
  const errors = [];
  page.on("request", (r) => !r.url().startsWith(BASE) && !r.url().startsWith("data:") && external.push(r.url()));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("response", (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  await page.goto(BASE + "/", { waitUntil: "networkidle0" });
  // Bilder mit loading="lazy" laden: einmal durchscrollen
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 400) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo(0, 0);
  });
  await page.evaluate(() => document.fonts.ready);
  await new Promise((r) => setTimeout(r, 800));
  const fonts = await page.evaluate(() => [...document.fonts].filter((f) => f.status === "loaded").map((f) => `${f.family} ${f.weight}`));
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  const cookies = await page.cookies();
  await page.screenshot({ path: path.join(OUT, `startseite-${name}.png`), fullPage: true });
  await page.addScriptTag({ content: axe });
  const violations = await page.evaluate(async () => {
    const r = await window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"] } });
    return r.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length}× – ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`);
  });
  const bad = external.length + errors.length + cookies.length + violations.length + (overflow > 0 ? 1 : 0) + (fonts.length < 5 ? 1 : 0);
  problems += bad;
  console.log(`\n== ${name}: ${bad ? "PROBLEME" : "ok"}`);
  console.log(`  waagrechter Überlauf: ${overflow} px`);
  console.log(`  Schriften: ${fonts.join(", ")}`);
  console.log(`  fremde Anfragen: ${external.length ? external.join(", ") : "keine"}`);
  console.log(`  Cookies: ${cookies.length} · Fehler: ${errors.length ? errors.join(" / ") : "keine"}`);
  console.log(`  axe: ${violations.length ? "\n    " + violations.join("\n    ") : "keine Verstöße"}`);
  await page.close();
}

// Unterseiten: Barrierefreiheit, fremde Anfragen, Überlauf bei 375 px, ganzseitiger Screenshot.
for (const route of ["/impressum/", "/datenschutz/"]) {
  const page = await browser.newPage();
  const external = [];
  const errors = [];
  page.on("request", (r) => !r.url().startsWith(BASE) && !r.url().startsWith("data:") && external.push(r.url()));
  page.on("response", (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  await page.setViewport({ width: 375, height: 812, deviceScaleFactor: 1 });
  await page.goto(BASE + route, { waitUntil: "networkidle0" });
  await page.evaluate(() => document.fonts.ready);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  const todos = await page.evaluate(() => document.querySelectorAll(".todo").length);
  await page.screenshot({ path: path.join(OUT, `${route.replace(/\//g, "") || "start"}-mobil-375.png`), fullPage: true });
  await page.addScriptTag({ content: axe });
  const violations = await page.evaluate(async () => {
    const r = await window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"] } });
    return r.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length}×`);
  });
  const bad = external.length + errors.length + violations.length + (overflow > 0 ? 1 : 0);
  problems += bad;
  console.log(`\n== ${route} (375 px): ${bad ? "PROBLEME" : "ok"}`);
  console.log(`  waagrechter Überlauf: ${overflow} px · fremde Anfragen: ${external.length ? external.join(", ") : "keine"} · Fehler: ${errors.length ? errors.join(" / ") : "keine"}`);
  console.log(`  axe: ${violations.length ? violations.join("; ") : "keine Verstöße"}`);
  if (todos) console.log(`  Hinweis: ${todos} gelb markierte Platzhalter (noch zu ergänzen)`);
  await page.close();
}

await browser.close();
server.close();
console.log(`\nScreenshots: ${OUT}`);
if (problems) process.exitCode = 1;
