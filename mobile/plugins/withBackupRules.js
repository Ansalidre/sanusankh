/*
 * Android-Sicherung: Die Dokumente (Ordner „dokumente/“ im App-Ordner, siehe src/lib/documents.js) kommen nicht in die
 * Sicherung in Google Drive – Android sichert höchstens 25 MB je App und lässt darüber die ganze Sicherung der App weg.
 * Bei der Übertragung von Gerät zu Gerät (Kabel/WLAN, ohne diese Grenze) kommen sie mit.
 *
 * - Android 12+ (API 31+): res/xml/sanusankh_data_extraction_rules.xml – <cloud-backup> nimmt dokumente/ aus;
 *   <device-transfer> fehlt bewusst, dann überträgt Android alles (außer cache und no_backup).
 * - Android 9–11 (API 28–30): res/xml-v28/sanusankh_backup_rules.xml – sobald es ein <include> gibt, wird nur
 *   Eingeschlossenes gesichert. Deshalb sind alle Speicherorte der App einzeln genannt; dokumente/ nur mit
 *   requireFlags="deviceToDeviceTransfer". NEUE ORDNER IM APP-ORDNER HIER ERGÄNZEN.
 * - Android 7–8 (API 24–27): res/xml/sanusankh_backup_rules.xml – dort gibt es requireFlags noch nicht;
 *   dokumente/ ist aus jeder Sicherung ausgenommen (die App weist darauf hin).
 *
 * Quelle: https://developer.android.com/identity/data/autobackup (geprüft am 15.11.2026)
 */
const fs = require("fs");
const path = require("path");
const { withAndroidManifest, withDangerousMod } = require("expo/config-plugins");

const DOCS = "dokumente/";
const RULES = "sanusankh_backup_rules";
const EXTRACTION = "sanusankh_data_extraction_rules";

const FILES = {
  [`xml/${EXTRACTION}.xml`]: `<?xml version="1.0" encoding="utf-8"?>
<!-- Android 12+: Dokumente nicht in Google Drive; Übertragung von Gerät zu Gerät: alles (plugins/withBackupRules.js) -->
<data-extraction-rules>
  <cloud-backup>
    <exclude domain="file" path="${DOCS}" />
  </cloud-backup>
</data-extraction-rules>
`,
  [`xml-v28/${RULES}.xml`]: `<?xml version="1.0" encoding="utf-8"?>
<!-- Android 9-11: nur Eingeschlossenes wird gesichert; Dokumente nur bei Übertragung von Gerät zu Gerät (plugins/withBackupRules.js) -->
<full-backup-content>
  <include domain="database" path="." />
  <include domain="sharedpref" path="." />
  <include domain="file" path="hausapotheke/" />
  <include domain="file" path="${DOCS}" requireFlags="deviceToDeviceTransfer" />
</full-backup-content>
`,
  [`xml/${RULES}.xml`]: `<?xml version="1.0" encoding="utf-8"?>
<!-- Android 7-8: Dokumente in keiner Sicherung (plugins/withBackupRules.js) -->
<full-backup-content>
  <exclude domain="file" path="${DOCS}" />
</full-backup-content>
`,
};

function withBackupRules(config) {
  config = withDangerousMod(config, [
    "android",
    (cfg) => {
      const res = path.join(cfg.modRequest.platformProjectRoot, "app", "src", "main", "res");
      for (const [rel, content] of Object.entries(FILES)) {
        const file = path.join(res, rel);
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, content);
      }
      return cfg;
    },
  ]);
  return withAndroidManifest(config, (cfg) => {
    const app = cfg.modResults.manifest.application?.[0];
    if (!app) throw new Error("withBackupRules: <application> fehlt im Manifest");
    app.$["android:allowBackup"] = "true";
    app.$["android:fullBackupContent"] = `@xml/${RULES}`;
    app.$["android:dataExtractionRules"] = `@xml/${EXTRACTION}`;
    return cfg;
  });
}

module.exports = withBackupRules;
module.exports.FILES = FILES;
