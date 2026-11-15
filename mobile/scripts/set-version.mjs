// Setzt die Versionsnummer an allen Stellen: app.json (+ optional android.versionCode), package.json,
// package-lock.json, Ersatzwert in „Mehr“ und – falls vorhanden – android/app/build.gradle (lokale Test-APK).
//   node scripts/set-version.mjs 0.9.0-test3 4
//   npm run version:release        → 1.0.0 (Store-Builds zählen die Build-Nummer über EAS hoch, eas.json)
import fs from "node:fs";

const [version, code] = process.argv.slice(2);
if (!/^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/.test(version || "")) {
  console.error("Aufruf: node scripts/set-version.mjs <version> [versionCode]");
  process.exit(1);
}
if (code !== undefined && !/^[1-9]\d*$/.test(code)) {
  console.error("versionCode muss eine positive ganze Zahl sein.");
  process.exit(1);
}
const root = new URL("../", import.meta.url);

function update(rel, fn) {
  const file = new URL(rel, root);
  if (!fs.existsSync(file)) return;
  const before = fs.readFileSync(file, "utf8");
  const after = fn(before);
  if (after === before) throw new Error(`${rel}: nichts geändert`);
  fs.writeFileSync(file, after);
  console.log(`${rel} ✓`);
}

update("app.json", (s) => {
  let out = s.replace(/("version":\s*")[^"]+(")/, `$1${version}$2`);
  if (code) out = out.replace(/("versionCode":\s*)\d+/, `$1${code}`);
  return out;
});
update("package.json", (s) => s.replace(/("version":\s*")[^"]+(")/, `$1${version}$2`));
// package-lock.json: nur die ersten beiden Vorkommen (Projekt selbst), nicht die Abhängigkeiten
update("package-lock.json", (s) => {
  let n = 0;
  return s.replace(/("version":\s*")[^"]+(")/g, (m, a, b) => (++n <= 2 ? `${a}${version}${b}` : m));
});
update("src/app/(tabs)/more.js", (s) => s.replace(/(Constants\.expoConfig\?\.version \?\? ")[^"]+(")/, `$1${version}$2`));
update("android/app/build.gradle", (s) => {
  let out = s.replace(/(versionName ")[^"]+(")/, `$1${version}$2`);
  if (code) out = out.replace(/(versionCode )\d+/, `$1${code}`);
  return out;
});
