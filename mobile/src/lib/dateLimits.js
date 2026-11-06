/*
 * Grenzen der Datumsfelder (components/DateField.js). Reine Funktionen ohne React, damit sie auch im Test laufen.
 *
 * Wichtig: Jede Art liefert immer ein Mindestdatum. Ohne Mindestdatum begrenzt der Android-Datumswähler
 * (@react-native-community/datetimepicker) bei gesetztem Höchstdatum auf den 01.01.1970 – Geburtsjahre
 * davor ließen sich dann nicht wählen.
 */

export const EARLIEST_YEAR = 1900;

const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
const addYears = (date, years) => new Date(date.getFullYear() + years, date.getMonth(), date.getDate());

/**
 * Arten:
 * - "birth": Geburtsdatum – 1900 bis heute, Android öffnet direkt die Jahresauswahl.
 * - "past": z. B. Messwert – 1900 bis heute.
 * - "expiry": Haltbarkeit – 10 Jahre zurück (bereits abgelaufen) bis 30 Jahre voraus.
 * - "upcoming": Wunschtermin – heute bis 2 Jahre voraus.
 */
export const DATE_KINDS = {
  birth: { start: () => new Date(1980, 0, 1), min: () => new Date(EARLIEST_YEAR, 0, 1), max: (today) => today, yearFirst: true },
  past: { start: (today) => today, min: () => new Date(EARLIEST_YEAR, 0, 1), max: (today) => today, yearFirst: false },
  expiry: { start: (today) => today, min: (today) => addYears(today, -10), max: (today) => addYears(today, 30), yearFirst: false },
  upcoming: { start: (today) => today, min: (today) => today, max: (today) => addYears(today, 2), yearFirst: false },
};

/** { min, max, start, yearFirst } für eine Art; `start` ist der vorausgewählte Tag, wenn noch nichts eingetragen ist. */
export function dateBounds(kind, now = new Date()) {
  const k = DATE_KINDS[kind] || DATE_KINDS.past;
  const today = startOfDay(now);
  return { min: k.min(today), max: k.max(today), start: k.start(today), yearFirst: k.yearFirst };
}

/** Hält ein Datum innerhalb der Grenzen (z. B. ein gespeicherter Wert, der inzwischen außerhalb liegt). */
export function clampDate(date, { min, max }) {
  if (date < min) return min;
  if (date > max) return max;
  return date;
}
