/*
 * Eigene Einträge der Hausapotheke: nur, was der Nutzer selbst einträgt (Name, Menge oder Notiz, Ablaufdatum,
 * optional Fotos der Packung). Keine Vorschläge, keine Kategorien, keine Hinweise zu Anwendung oder Dosierung.
 * Reine Hilfsfunktionen ohne React, damit sie auch im Test laufen.
 */
import { normalizePages } from "./documents.js";

export const OWN_LIMITS = { name: 80, note: 300 };

export const EMPTY_OWN_ENTRY = { name: "", note: "", expires: "", photoDocs: [] };

/** Bereinigter Eintrag zum Speichern: Text getrimmt und gekürzt, Datum nur als YYYY-MM-DD. */
export function normalizeOwnEntry(entry) {
  const e = { ...EMPTY_OWN_ENTRY, ...entry };
  return {
    ...e,
    name: String(e.name).trim().slice(0, OWN_LIMITS.name),
    note: String(e.note).trim().slice(0, OWN_LIMITS.note),
    expires: /^\d{4}-\d{2}-\d{2}$/.test(e.expires) ? e.expires : "",
    photoDocs: normalizePages(e.photoDocs),
  };
}

/** Alle Dateien eines Eintrags (zum Löschen). */
export function ownEntryFiles(entry) {
  return (entry?.photoDocs || []).map((p) => p?.uri).filter(Boolean);
}

/** Ist in der Checkliste (nur „Habe ich“) oder bei den eigenen Einträgen etwas abgelaufen oder bald fällig? */
export function cabinetNeedsCheck(checklist, own, expiryState) {
  return Object.values(checklist || {}).some((e) => e?.have && expiryState(e.expires)) || (own || []).some((e) => expiryState(e?.expires));
}
