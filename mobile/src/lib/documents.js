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
