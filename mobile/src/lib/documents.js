/*
 * Dokumente je Notfallpass-Profil – nur auf dem Gerät: Medikationsplan, Patientenverfügung und Versicherungskarte.
 * Ein Dokument ist eine Liste von Seiten: [{ id, uri, type: "image" | "pdf", name }].
 * Die App liest die Dateien nicht aus und wertet sie nicht aus; sie zeigt sie nur an bzw. öffnet sie.
 * Reine Hilfsfunktionen ohne React, damit sie auch im Test laufen (Dateien: lib/scans.js).
 */

export const PAGE_TYPES = ["image", "pdf"];

/** Höchstzahl der Seiten je Dokument. */
export const MAX_PAGES = { medication: 20, directive: 30, insurance: 4, cabinet: 2 };

/** Größte Datei, die übernommen wird (Fotos und PDF). */
export const MAX_FILE_BYTES = 30 * 1024 * 1024;

let counter = 0;
function pageId() {
  counter += 1;
  return `page-${Date.now().toString(36)}-${counter}`;
}

/** Eine Seite aus einer gespeicherten Datei. */
export function makePage(uri, type = "image", name = "") {
  return { id: pageId(), uri, type: PAGE_TYPES.includes(type) ? type : "image", name: name || "" };
}

/** Bereinigte Seitenliste: nur gültige Einträge mit Datei, keine doppelten Dateien. */
export function normalizePages(pages) {
  if (!Array.isArray(pages)) return [];
  const seen = new Set();
  const result = [];
  for (const p of pages) {
    if (!p || typeof p.uri !== "string" || !p.uri || seen.has(p.uri)) continue;
    seen.add(p.uri);
    result.push({ id: p.id || pageId(), uri: p.uri, type: PAGE_TYPES.includes(p.type) ? p.type : "image", name: p.name || "" });
  }
  return result;
}

/** Verschiebt eine Seite um `delta` Plätze (−1 nach vorn, +1 nach hinten); am Rand bleibt alles unverändert. */
export function movePage(pages, index, delta) {
  const target = index + delta;
  if (index < 0 || index >= pages.length || target < 0 || target >= pages.length) return pages;
  const next = [...pages];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export function removePage(pages, index) {
  return pages.filter((_, i) => i !== index);
}

/** Hängt neue Seiten an, höchstens bis `max`. Liefert { pages, dropped } – `dropped` sind die nicht übernommenen. */
export function addPages(pages, added, max) {
  const room = Math.max(0, max - pages.length);
  return { pages: [...pages, ...added.slice(0, room)], dropped: added.slice(room) };
}

/**
 * Bringt ein gespeichertes Profil auf den aktuellen Stand, ohne Daten zu verlieren:
 * das frühere einzelne Foto der Verfügung (directiveScan) und die früheren Kartenfotos
 * (insurance.cardFront/cardBack) werden zu Seiten der neuen Dokumente.
 */
export function migrateProfile(profile) {
  if (!profile || typeof profile !== "object") return profile;
  const { directiveScan, ...rest } = profile;
  const next = { ...rest };
  next.medicationDocs = normalizePages(profile.medicationDocs);
  next.directiveDocs = normalizePages(profile.directiveDocs);
  if (directiveScan && !next.directiveDocs.some((p) => p.uri === directiveScan)) {
    next.directiveDocs = [{ id: "legacy-directive", uri: directiveScan, type: "image", name: "" }, ...next.directiveDocs];
  }
  if (profile.insurance && typeof profile.insurance === "object") {
    const { cardFront, cardBack, ...ins } = profile.insurance;
    let cards = normalizePages(ins.cardDocs);
    const old = [
      ["legacy-front", cardFront],
      ["legacy-back", cardBack],
    ].filter(([, uri]) => uri && !cards.some((p) => p.uri === uri));
    // Feste IDs, damit die umgestellten Seiten bis zum nächsten Speichern dieselben bleiben.
    cards = [...old.map(([id, uri]) => ({ id, uri, type: "image", name: "" })), ...cards];
    next.insurance = { ...ins, cardDocs: cards };
  }
  return next;
}

/** Alle Dateien eines Profils (Medikationsplan, Verfügung, Versicherungskarte) – zum Aufräumen und Löschen. */
export function profileFiles(profile) {
  if (!profile) return [];
  const p = migrateProfile(profile);
  return [...p.medicationDocs, ...p.directiveDocs, ...(p.insurance?.cardDocs || [])].map((page) => page.uri);
}

/*
 * Ablage der Dateien: Die Dokumente liegen gemeinsam unter „dokumente/“. Diesen Ordner nimmt die Android-Sicherung
 * in Google Drive aus (Grenze 25 MB je App), bei der Übertragung auf ein neues Gerät kommt er mit
 * (plugins/withBackupRules.js). Die Fotos der Hausapotheke bleiben außerhalb und damit in der Sicherung.
 */
export const DOCS_ROOT = "dokumente";
/** Unterordner je Dokument (früher direkt im App-Ordner, seit 0.9.0-test3 unter DOCS_ROOT). */
export const DOC_SUBFOLDERS = { directive: "vorsorge", insurance: "versicherung", medication: "medikation" };
export const CABINET_FOLDER = "hausapotheke";

export function isDocumentFolder(folder) {
  return typeof folder === "string" && folder.startsWith(`${DOCS_ROOT}/`);
}

const DOC_FILE = new RegExp(`/(?:${DOCS_ROOT}/)?(${Object.values(DOC_SUBFOLDERS).join("|")})/([^/]+)$`);
const CABINET_FILE = new RegExp(`/${CABINET_FOLDER}/([^/]+)$`);

/**
 * Bringt die gespeicherte Adresse einer Datei auf den aktuellen Ordner der App (`root` = Paths.document.uri):
 * alte Dokument-Ordner → dokumente/…; außerdem ändert iOS den Pfad des App-Ordners bei Updates oder
 * Wiederherstellungen. Fremde Adressen (z. B. im Browser) bleiben unverändert.
 */
export function rebaseUri(uri, root) {
  if (typeof uri !== "string" || !uri.startsWith("file:") || !root) return uri;
  const base = root.endsWith("/") ? root : `${root}/`;
  const doc = DOC_FILE.exec(uri);
  if (doc) return `${base}${DOCS_ROOT}/${doc[1]}/${doc[2]}`;
  const cab = CABINET_FILE.exec(uri);
  if (cab) return `${base}${CABINET_FOLDER}/${cab[1]}`;
  return uri;
}

function rebasePages(pages, fn) {
  return Array.isArray(pages) ? pages.map((p) => (p && typeof p.uri === "string" ? { ...p, uri: fn(p.uri) } : p)) : pages;
}

/** Alle Dateiadressen eines gespeicherten Profils mit `fn` umschreiben (auch die alten Einzelfelder). */
export function rebaseProfileFiles(profile, fn) {
  if (!profile || typeof profile !== "object") return profile;
  const next = { ...profile, medicationDocs: rebasePages(profile.medicationDocs, fn), directiveDocs: rebasePages(profile.directiveDocs, fn) };
  if (typeof profile.directiveScan === "string") next.directiveScan = fn(profile.directiveScan);
  if (profile.insurance && typeof profile.insurance === "object") {
    const ins = { ...profile.insurance, cardDocs: rebasePages(profile.insurance.cardDocs, fn) };
    if (typeof ins.cardFront === "string") ins.cardFront = fn(ins.cardFront);
    if (typeof ins.cardBack === "string") ins.cardBack = fn(ins.cardBack);
    next.insurance = ins;
  }
  return next;
}

/** Eigener Eintrag der Hausapotheke: Fotoadressen umschreiben. */
export function rebaseCabinetEntry(entry, fn) {
  if (!entry || typeof entry !== "object" || !Array.isArray(entry.photoDocs)) return entry;
  return { ...entry, photoDocs: rebasePages(entry.photoDocs, fn) };
}

/**
 * Hinweis zur Sicherung unter den Dokumenten, je System (Schlüssel der Sprachdateien oder null).
 * Android 9+ (API 28): nicht in Google Drive, aber bei der Übertragung von Gerät zu Gerät dabei.
 * Android 7/8 kennt diese Unterscheidung nicht – dort sind die Dokumente in keiner Sicherung.
 */
export function backupHintKey(folder, os, version) {
  if (!isDocumentFolder(folder)) return null;
  if (os === "ios") return "doc.backupIos";
  if (os === "android") return Number(version) >= 28 ? "doc.backupAndroid" : "doc.backupAndroidOld";
  return null;
}

/** Lange Kante, auf die Fotos beim Übernehmen verkleinert werden (PDFs bleiben unverändert). */
export const PHOTO_MAX_EDGE = 2000;

/** Zielgröße für ein Foto: null, wenn es klein genug ist; sonst { width } oder { height } der langen Kante. */
export function shrinkTarget(width, height, max = PHOTO_MAX_EDGE) {
  if (!(width > 0) || !(height > 0) || Math.max(width, height) <= max) return null;
  return width >= height ? { width: max } : { height: max };
}
