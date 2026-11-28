// Löschfrist der Vermittlungen und anonyme Statistik. Läuft mit dem Datei-Speicher in einem Temp-Ordner.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, beforeEach, test } from "node:test";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sanusankh-retention-"));
process.env.STORAGE_BACKEND = "file";
process.env.STORAGE_DIR = dir;
process.env.ADMIN_PASSWORD = "test-passwort-1234";

const { deleteAfter, deleteReferral, isExpired, lastStatusChange, runRetention, statistics } = await import("../lib/retention.mjs");
const { referrals, stats } = await import("../lib/storage/index.mjs");
const { sha256 } = await import("../lib/http.mjs");
const { default: admin } = await import("../functions/admin.mjs");
const { config } = await import("../functions/retention.mjs");

const NOW = new Date("2026-11-28T00:00:00Z");
const make = (code, over = {}) => ({
  code,
  partnerId: "muster",
  partnerName: "Bestattungen Muster",
  serviceId: "beratung",
  serviceTitle: "Beratung",
  country: "DE",
  currency: "EUR",
  createdAt: "2025-03-10T09:00:00.000Z",
  status: "requested",
  history: [{ status: "requested", at: "2025-03-10T09:00:00.000Z", by: "user" }],
  orderValue: 4321.5,
  commission: null,
  commissionModel: null,
  billingStatus: "none",
  note: "geheime Notiz",
  withdrawHash: "hash",
  ...over,
});
const files = () => fs.readdirSync(dir, { recursive: true }).filter((f) => String(f).startsWith("referral-stats") && String(f).endsWith(".json"));
const statText = () => files().map((f) => fs.readFileSync(path.join(dir, String(f)), "utf8")).join("\n");

beforeEach(() => {
  for (const name of fs.readdirSync(dir)) fs.rmSync(path.join(dir, name), { recursive: true, force: true });
});
after(() => fs.rmSync(dir, { recursive: true, force: true }));

test("Frist zählt ab der letzten Statusänderung, nicht ab der Anfrage", () => {
  const r = make("SA-AAAA-AAAA", { status: "contacted", history: [{ status: "requested", at: "2025-03-10T09:00:00.000Z" }, { status: "contacted", at: "2025-12-01T10:00:00.000Z" }] });
  assert.equal(lastStatusChange(r), "2025-12-01T10:00:00.000Z");
  assert.equal(deleteAfter(r).toISOString(), "2026-12-01T10:00:00.000Z");
  assert.equal(isExpired(r, NOW), false);
  assert.equal(isExpired(r, new Date("2026-12-01T09:59:59.000Z")), false);
  assert.equal(isExpired(r, new Date("2026-12-01T10:00:00.000Z")), true);
});

test("29. Februar wird zum 28. Februar, ungültige Daten laufen nie ab", () => {
  assert.equal(deleteAfter(make("X", { createdAt: "2024-02-29T12:00:00.000Z", history: [] })).toISOString(), "2025-02-28T12:00:00.000Z");
  assert.equal(isExpired(make("X", { createdAt: "kaputt", history: [] }), NOW), false);
});

test("löscht nur Abgelaufenes und behält die Anzahl je Monat, Bestatter, Leistung und Status", async () => {
  await referrals.save(make("SA-AAAA-AAAA"));
  await referrals.save(make("SA-BBBB-BBBB"));
  await referrals.save(make("SA-CCCC-CCCC", { status: "cancelled" }));
  await referrals.save(make("SA-DDDD-DDDD", { serviceId: "vorsorge", serviceTitle: "Vorsorge" }));
  await referrals.save(make("SA-EEEE-EEEE", { partnerId: "zweiter", partnerName: "Zweiter" }));
  await referrals.save(make("SA-FFFF-FFFF", { createdAt: "2026-10-01T09:00:00.000Z", history: [] }));
  assert.deepEqual(await runRetention(NOW), { deleted: 5, failed: 0 });
  assert.deepEqual((await referrals.list()).map((r) => r.code), ["SA-FFFF-FFFF"]);
  const rows = (await statistics()).map((r) => [r.month, r.partnerId, r.serviceId, r.status, r.count, r.archived]);
  assert.deepEqual(rows, [
    ["2026-10", "muster", "beratung", "requested", 1, 0],
    ["2025-03", "muster", "beratung", "cancelled", 1, 1],
    ["2025-03", "muster", "beratung", "requested", 2, 2],
    ["2025-03", "muster", "vorsorge", "requested", 1, 1],
    ["2025-03", "zweiter", "beratung", "requested", 1, 1],
  ]);
});

test("Statistik enthält weder Code, Notiz, Auftragswert noch Zeitpunkte", async () => {
  await referrals.save(make("SA-AAAA-AAAA"));
  await runRetention(NOW);
  const text = statText();
  assert.ok(text.includes("Bestattungen Muster"));
  for (const secret of ["SA-AAAA", sha256("SA-AAAA-AAAA"), "geheime Notiz", "4321", "2025-03-10", "withdrawHash"]) assert.ok(!text.includes(secret), secret);
  assert.deepEqual(JSON.parse(text).pending, []);
});

test("ein zweiter Lauf zählt nicht doppelt", async () => {
  await referrals.save(make("SA-AAAA-AAAA"));
  await runRetention(NOW);
  await runRetention(NOW);
  assert.equal(await deleteReferral("SA-AAAA-AAAA"), "missing");
  assert.equal((await statistics())[0].count, 1);
});

test("Abbruch nach dem Zählen: der nächste Lauf löscht, ohne noch einmal zu zählen", async () => {
  await referrals.save(make("SA-AAAA-AAAA"));
  const remove = referrals.remove;
  referrals.remove = async () => {
    throw new Error("abgebrochen");
  };
  try {
    assert.deepEqual(await runRetention(NOW), { deleted: 0, failed: 1 });
  } finally {
    referrals.remove = remove;
  }
  assert.equal((await statistics())[0].count, 1, "während des Abbruchs nicht doppelt angezeigt");
  assert.deepEqual(await runRetention(NOW), { deleted: 1, failed: 0 });
  assert.deepEqual(await referrals.list(), []);
  assert.equal((await statistics())[0].count, 1);
  assert.deepEqual((await stats.list())[0].pending, []);
});

test("Abbruch nach dem Löschen: der übrig gebliebene Hash wird entfernt", async () => {
  await stats.saveVersioned("2025-03_muster", { month: "2025-03", partnerId: "muster", partnerName: "M", rows: [], pending: [sha256("SA-AAAA-AAAA")] }, null);
  await runRetention(NOW);
  assert.deepEqual((await stats.list())[0].pending, []);
});

test("Statistik wurde zwischendurch geändert: erneuter Versuch statt Überschreiben", async () => {
  await referrals.save(make("SA-AAAA-AAAA"));
  await referrals.save(make("SA-BBBB-BBBB"));
  await deleteReferral("SA-AAAA-AAAA");
  const save = stats.saveVersioned;
  let conflicts = 0;
  stats.saveVersioned = async (key, value, etag) => (conflicts++ === 0 ? false : save(key, value, etag));
  try {
    assert.equal(await deleteReferral("SA-BBBB-BBBB"), "deleted");
  } finally {
    stats.saveVersioned = save;
  }
  assert.equal((await statistics())[0].count, 2);
});

test("Statistik nicht schreibbar: die Vermittlung bleibt erhalten", async () => {
  await referrals.save(make("SA-AAAA-AAAA"));
  const save = stats.saveVersioned;
  stats.saveVersioned = async () => false;
  try {
    assert.equal(await deleteReferral("SA-AAAA-AAAA"), "busy");
  } finally {
    stats.saveVersioned = save;
  }
  assert.equal((await referrals.list()).length, 1);
});

test("Admin: Löschen und Statistik nur mit Sitzung, Löschen mit und ohne Zählen", async () => {
  const call = (pathname, method = "GET", cookie = "", body) =>
    admin(
      new Request(`https://example.test/api/admin${pathname}`, {
        method,
        headers: { "x-requested-with": "sanusankh-admin", "content-type": "application/json", cookie },
        body: body ? JSON.stringify(body) : undefined,
      }),
      { ip: "127.0.0.1" },
    );
  const recent = { createdAt: new Date().toISOString(), history: [] };
  await referrals.save(make("SA-AAAA-AAAA", recent));
  await referrals.save(make("SA-BBBB-BBBB", recent));
  assert.equal((await call("/referrals/SA-AAAA-AAAA", "DELETE")).status, 401);
  assert.equal((await call("/statistics")).status, 401);
  assert.equal((await referrals.list()).length, 2);

  const login = await call("/login", "POST", "", { password: process.env.ADMIN_PASSWORD });
  const cookie = login.headers.get("set-cookie").split(";")[0];
  const listed = (await (await call("/referrals", "GET", cookie)).json()).referrals;
  assert.ok(listed[0].deleteAfter > new Date().toISOString());
  assert.equal(listed[0].withdrawHash, undefined);

  assert.equal((await call("/referrals/SA-AAAA-AAAA?count=0", "DELETE", cookie)).status, 200);
  assert.equal((await call("/referrals/SA-BBBB-BBBB?count=1", "DELETE", cookie)).status, 200);
  assert.deepEqual(await referrals.list(), []);
  const { rows } = await (await call("/statistics", "GET", cookie)).json();
  assert.deepEqual(rows.map((r) => [r.count, r.archived]), [[1, 1]]);
  assert.ok(!JSON.stringify(rows).includes("pending"));
});

test("täglicher Lauf ist eingeplant", () => assert.equal(config.schedule, "@daily"));
