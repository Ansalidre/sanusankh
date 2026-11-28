/*
 * Aufbewahrung der Vermittlungen: 12 Monate nach der letzten Statusänderung werden sie gelöscht.
 * Vorher wird nur ihre Anzahl je Monat, Bestatter, Leistung und Status in die anonyme Statistik
 * übernommen – ohne Code, Notiz, Auftragswert oder Zeitpunkt der einzelnen Vermittlung.
 *
 * Aufrufer: functions/retention.mjs (täglich) und die Admin-Ansicht (beim Laden, als Absicherung).
 *
 * Zählen und Löschen sind zwei Schritte. Damit nichts doppelt zählt (Abbruch dazwischen, zwei Läufe
 * gleichzeitig), merkt sich der Statistik-Eintrag den Hash des Codes in `pending`, bis die Vermittlung
 * gelöscht ist:
 *   1. Eintrag lesen, Vermittlung frisch lesen, zählen + Hash merken (nur wenn der Eintrag unverändert ist)
 *   2. Vermittlung löschen
 *   3. Hash wieder entfernen
 */
import { sha256 } from "./http.mjs";
import { referrals, stats } from "./storage/index.mjs";

export const RETENTION_MONTHS = 12;
const ATTEMPTS = 8;

/** Zeitpunkt der letzten Statusänderung (ohne Verlauf: Anfragedatum). */
export function lastStatusChange(referral) {
  const times = [referral.createdAt, ...(referral.history || []).map((h) => h.at)].filter(Boolean).sort();
  return times[times.length - 1] || null;
}

/** Tag, ab dem die Vermittlung gelöscht wird. Den 29.02. gibt es im Folgejahr nicht, dann gilt der 28.02. */
export function deleteAfter(referral) {
  const last = lastStatusChange(referral);
  if (!last) return null;
  const from = new Date(last);
  if (Number.isNaN(from.getTime())) return null;
  const due = new Date(from);
  due.setUTCMonth(due.getUTCMonth() + RETENTION_MONTHS);
  if (due.getUTCDate() !== from.getUTCDate()) due.setUTCDate(0);
  return due;
}

export function isExpired(referral, now = new Date()) {
  const due = deleteAfter(referral);
  return Boolean(due) && due <= now;
}

const statKey = (referral) => `${referral.createdAt.slice(0, 7)}_${referral.partnerId}`;

function addCount(entry, referral) {
  const rows = entry.rows.map((row) => ({ ...row }));
  const row = rows.find((r) => r.serviceId === referral.serviceId && r.status === referral.status);
  if (row) row.count += 1;
  else rows.push({ serviceId: referral.serviceId, serviceTitle: referral.serviceTitle, status: referral.status, count: 1 });
  return { ...entry, rows };
}

/** Ändert einen Statistik-Eintrag; `change` bekommt den aktuellen Stand und liefert den neuen oder null (nichts tun). */
async function changeStat(key, change) {
  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    const { value, etag } = await stats.getVersioned(key);
    const next = await change(value);
    if (!next) return true;
    if (await stats.saveVersioned(key, next, etag)) return true;
  }
  return false;
}

/**
 * Löscht eine Vermittlung. `count`: vorher in die Statistik übernehmen. `onlyIf` prüft den frisch gelesenen Stand.
 * Ergebnis: "deleted" | "missing" | "kept" | "busy" (Statistik ließ sich nicht schreiben, nichts gelöscht).
 */
export async function deleteReferral(code, { count = true, onlyIf = () => true } = {}) {
  const first = await referrals.get(code);
  if (!first) return "missing";
  if (!onlyIf(first)) return "kept";
  const key = statKey(first);
  const mark = sha256(code);

  if (count) {
    let outcome = "deleted";
    const written = await changeStat(key, async (value) => {
      outcome = "deleted";
      const entry = value || { month: first.createdAt.slice(0, 7), partnerId: first.partnerId, partnerName: first.partnerName, rows: [], pending: [] };
      // Nach dem Lesen des Eintrags prüfen: Hat ein anderer Lauf sie inzwischen gelöscht oder wurde sie geändert?
      const current = await referrals.get(code);
      if (!current) outcome = "missing";
      else if (!onlyIf(current)) outcome = "kept";
      if (outcome !== "deleted" || entry.pending.includes(mark)) return null;
      return { ...addCount(entry, current), partnerName: current.partnerName, pending: [...entry.pending, mark] };
    });
    if (!written) return "busy";
    if (outcome !== "deleted") return outcome;
  }

  await referrals.remove(code);
  // Auch ohne Zählen: Ein abgebrochener Lauf kann den Hash hinterlassen haben.
  await changeStat(key, (value) => (value?.pending?.includes(mark) ? { ...value, pending: value.pending.filter((m) => m !== mark) } : null));
  return "deleted";
}

/** Löscht alle abgelaufenen Vermittlungen. Gibt nur Anzahlen zurück. */
export async function runRetention(now = new Date()) {
  const result = { deleted: 0, failed: 0 };
  for (const referral of await referrals.list()) {
    if (!isExpired(referral, now)) continue;
    try {
      const outcome = await deleteReferral(referral.code, { onlyIf: (r) => isExpired(r, now) });
      if (outcome === "deleted") result.deleted += 1;
      else if (outcome === "busy") result.failed += 1;
    } catch {
      result.failed += 1;
    }
  }
  await clearLeftovers().catch(() => {});
  return result;
}

/** Entfernt Hashes, deren Vermittlung schon gelöscht ist (abgebrochener Schritt 3). */
async function clearLeftovers() {
  for (const key of await stats.keys()) {
    await changeStat(key, async (value) => {
      if (!value?.pending?.length) return null;
      const existing = new Set((await referrals.list()).map((r) => sha256(r.code)));
      const pending = value.pending.filter((mark) => existing.has(mark));
      return pending.length === value.pending.length ? null : { ...value, pending };
    });
  }
}

/**
 * Anonyme Statistik für die Admin-Ansicht: gespeicherte Anzahlen der gelöschten plus die noch vorhandenen
 * Vermittlungen. `archived` ist der Anteil, dessen Vermittlungen schon gelöscht sind.
 */
export async function statistics() {
  const [entries, list] = await Promise.all([stats.list(), referrals.list()]);
  const rows = new Map();
  const add = (base, count, archived) => {
    const key = [base.month, base.partnerId, base.serviceId, base.status].join("|");
    const row = rows.get(key) || { ...base, count: 0, archived: 0 };
    row.count += count;
    row.archived += archived;
    rows.set(key, row);
  };
  const pending = new Set(entries.flatMap((e) => e.pending || []));
  for (const { month, partnerId, partnerName, rows: stored } of entries) {
    for (const { serviceId, serviceTitle, status, count } of stored) add({ month, partnerId, partnerName, serviceId, serviceTitle, status }, count, count);
  }
  for (const r of list) {
    if (pending.has(sha256(r.code))) continue; // schon gezählt, wird gerade gelöscht
    const { partnerId, partnerName, serviceId, serviceTitle, status } = r;
    add({ month: r.createdAt.slice(0, 7), partnerId, partnerName, serviceId, serviceTitle, status }, 1, 0);
  }
  return [...rows.values()].sort(
    (a, b) =>
      b.month.localeCompare(a.month) ||
      a.partnerName.localeCompare(b.partnerName, "de") ||
      a.serviceTitle.localeCompare(b.serviceTitle, "de") ||
      a.status.localeCompare(b.status),
  );
}
