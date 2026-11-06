/*
 * Versicherungsangaben je Notfallpass-Profil (profile.insurance) – nur auf dem Gerät.
 * Reine Hilfsfunktionen ohne React, damit sie auch im Test laufen.
 */
import { normalizePages } from "./documents.js";
import { roleOf } from "./roles.js";

export const INSURANCE_TYPES = ["statutory", "private"];

export const EMPTY_INSURANCE = {
  type: "", // "statutory" | "private" | ""
  provider: "",
  number: "",
  plan: "", // nur bei privat
  phone: "",
  note: "", // nie im Vollbild-Notfallpass
  cardDocs: [], // Fotos bzw. PDF der Karte (lib/documents.js)
  showInPass: true,
};

/** Seiten zur GesundheitsID – nur gesund.bund.de und gematik (geprüft am 05.11.2026). */
export const GESUNDHEITSID_LINKS = [
  { key: "ins.linkBund", url: "https://gesund.bund.de/gesundheits-id" },
  { key: "ins.linkGematik", url: "https://www.gematik.de/anwendungen/gesundheitsid" },
];

export function insuranceOf(profile) {
  return { ...EMPTY_INSURANCE, ...profile?.insurance };
}

export function hasInsurance(insurance) {
  const i = { ...EMPTY_INSURANCE, ...insurance };
  return Boolean(i.type || i.provider.trim() || i.number.trim() || i.plan.trim() || i.phone.trim() || i.note.trim() || i.cardDocs?.length);
}

/** Bereinigte Angaben zum Speichern: Text getrimmt, Tarif nur bei privat. */
export function normalizeInsurance(insurance) {
  const i = { ...EMPTY_INSURANCE, ...insurance };
  return {
    type: INSURANCE_TYPES.includes(i.type) ? i.type : "",
    provider: i.provider.trim(),
    number: i.number.trim(),
    plan: i.type === "private" ? i.plan.trim() : "",
    phone: i.phone.trim(),
    note: i.note.trim(),
    cardDocs: normalizePages(i.cardDocs),
    showInPass: i.showInPass !== false,
  };
}

/** Übernimmt Art, Name und Servicetelefon von einem anderen Profil (z. B. Elternteil); Nummer und Tarif bleiben eigen. */
export function copyProvider(target, source) {
  const s = insuranceOf({ insurance: source });
  return { ...EMPTY_INSURANCE, ...target, type: s.type, provider: s.provider, phone: s.phone };
}

/** Das eigene Profil: das mit der Rolle „Ich“, sonst das erste. */
export function ownProfile(list) {
  return list.find((p) => roleOf(p) === "self") || list[0] || null;
}
