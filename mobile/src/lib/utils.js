/** Formatiert ein ISO-Datum (YYYY-MM-DD) in der UI-Sprache. */
export function formatDate(iso, lang) {
  if (!iso) return "";
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  // Ohne Richtungszeichen (z. B. im Arabischen), sonst wird das Datum in links-nach-rechts-Feldern verdreht.
  return date.toLocaleDateString(lang, { day: "2-digit", month: "2-digit", year: "numeric" }).replace(/[\u200e\u200f\u061c]/g, "");
}

/** Date → "YYYY-MM-DD" in lokaler Zeit. */
export function toIsoDate(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
