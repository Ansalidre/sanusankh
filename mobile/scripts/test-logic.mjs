// Logiktests für reine Hilfsfunktionen (ohne App, ohne Gerät). Aufruf: npm test – läuft auch in npm run check.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { clampDate, DATE_KINDS, dateBounds, EARLIEST_YEAR } from "../src/lib/dateLimits.js";
import { addPages, MAX_PAGES, migrateProfile, movePage, normalizePages, profileFiles, removePage } from "../src/lib/documents.js";
import { copyProvider, hasInsurance, normalizeInsurance } from "../src/lib/insurance.js";
import { formatDate } from "../src/lib/utils.js";

const src = (path) => readFileSync(new URL(`../src/${path}`, import.meta.url), "utf8");
const ymd = (d) => [d.getFullYear(), d.getMonth() + 1, d.getDate()];
const NOW = new Date(2026, 10, 6, 15, 30);

describe("Datumsfelder", () => {
  it("Geburtsdatum: 01.01.1900 bis heute", () => {
    const b = dateBounds("birth", NOW);
    assert.deepEqual(ymd(b.min), [1900, 1, 1]);
    assert.deepEqual(ymd(b.max), [2026, 11, 6]);
  });

  it("Geburtsjahr 1948 ist wählbar und wird nicht auf 1970 begrenzt", () => {
    const b = dateBounds("birth", NOW);
    const d = new Date(1948, 4, 17);
    assert.equal(clampDate(d, b), d);
    assert.equal(clampDate(new Date(1969, 11, 31), b).getFullYear(), 1969);
  });

  it("vor 1900 und nach heute wird begrenzt", () => {
    const b = dateBounds("birth", NOW);
    assert.equal(clampDate(new Date(1850, 0, 1), b).getFullYear(), EARLIEST_YEAR);
    assert.deepEqual(ymd(clampDate(new Date(2030, 0, 1), b)), [2026, 11, 6]);
  });

  it("Geburtsdatum öffnet unter Android direkt die Jahresauswahl", () => {
    assert.equal(dateBounds("birth", NOW).yearFirst, true);
    assert.equal(dateBounds("past", NOW).yearFirst, false);
  });

  // Ursache des Fehlers: ohne Mindestdatum begrenzt der Android-Wähler auf den 01.01.1970.
  it("jede Art hat ein gültiges Mindest- und Höchstdatum (min ≤ Start ≤ max)", () => {
    for (const kind of Object.keys(DATE_KINDS)) {
      const b = dateBounds(kind, NOW);
      for (const d of [b.min, b.max, b.start]) assert.ok(d instanceof Date && !Number.isNaN(d.getTime()), kind);
      assert.ok(b.min <= b.start && b.start <= b.max, kind);
    }
  });

  it("Messwerte bis 1900 zurück, Haltbarkeit −10/+30 Jahre, Wunschtermin ab heute bis +2 Jahre", () => {
    assert.equal(dateBounds("past", NOW).min.getFullYear(), 1900);
    assert.deepEqual([dateBounds("expiry", NOW).min.getFullYear(), dateBounds("expiry", NOW).max.getFullYear()], [2016, 2056]);
    assert.deepEqual(ymd(dateBounds("upcoming", NOW).min), [2026, 11, 6]);
    assert.equal(dateBounds("upcoming", NOW).max.getFullYear(), 2028);
  });

  it("der Datumswähler bekommt immer Mindest- und Höchstdatum", () => {
    const field = src("components/DateField.js");
    assert.match(field, /dateBounds\(kind\)/);
    assert.equal((field.match(/minimumDate[,}\s=]/g) || []).length >= 2, true);
    assert.match(field, /startOnYearSelection: bounds\.yearFirst/);
  });

  it("Datum im Arabischen ohne Richtungszeichen (sonst verdreht: „171948/05/“)", () => {
    const ar = formatDate("1948-05-17", "ar");
    assert.doesNotMatch(ar, /[‎‏؜]/);
    assert.match(ar, /1948|١٩٤٨/);
    assert.equal(formatDate("1948-05-17", "de"), "17.05.1948");
  });

  it("alle Datumsfelder der App nennen eine bekannte Art", () => {
    const uses = ["components/ProfileForm.js", "app/cabinet.js", "app/care/request.js", "app/measurements/edit.js"].flatMap((f) =>
      [...src(f).matchAll(/<DateField\b[^>]*>/g)].map((m) => [f, m[0]]),
    );
    assert.equal(uses.length, 4);
    for (const [f, tag] of uses) {
      const kind = /kind="(\w+)"/.exec(tag)?.[1];
      assert.ok(kind in DATE_KINDS, `${f}: ${tag}`);
    }
    assert.match(src("components/ProfileForm.js"), /<DateField kind="birth" label=\{t\("pass\.birth"\)\}/);
  });
});

describe("Dokumente", () => {
  const page = (uri, type = "image") => ({ id: uri, uri, type, name: "" });

  it("bestehendes einzelnes Foto der Verfügung bleibt als Seite 1 erhalten", () => {
    const p = migrateProfile({ id: "a", directive: "yes", directiveScan: "file:///vorsorge/alt.jpg" });
    assert.equal(p.directiveScan, undefined);
    assert.deepEqual(p.directiveDocs.map((d) => [d.uri, d.type]), [["file:///vorsorge/alt.jpg", "image"]]);
  });

  it("bestehende Kartenfotos werden zu Seiten (Vorderseite zuerst)", () => {
    const p = migrateProfile({ insurance: { provider: "AOK", cardFront: "f.jpg", cardBack: "b.jpg" } });
    assert.deepEqual(p.insurance.cardDocs.map((d) => d.uri), ["f.jpg", "b.jpg"]);
    assert.equal(p.insurance.cardFront, undefined);
    assert.equal(p.insurance.provider, "AOK");
  });

  it("Umstellung ist wiederholbar und verdoppelt nichts", () => {
    const old = { directiveScan: "d.jpg", directiveDocs: [page("x.pdf", "pdf")], insurance: { cardBack: "b.jpg" } };
    const once = migrateProfile(old);
    assert.deepEqual(migrateProfile(once), once);
    assert.deepEqual(once.directiveDocs.map((d) => d.uri), ["d.jpg", "x.pdf"]);
    assert.deepEqual(migrateProfile({ directiveScan: "d.jpg", directiveDocs: [page("d.jpg")] }).directiveDocs.length, 1);
  });

  it("Profil ohne Dokumente bekommt leere Listen", () => {
    const p = migrateProfile({ name: "Kind" });
    assert.deepEqual([p.medicationDocs, p.directiveDocs], [[], []]);
  });

  it("Reihenfolge ändern", () => {
    const pages = [page("1"), page("2"), page("3")];
    assert.deepEqual(movePage(pages, 2, -1).map((p) => p.uri), ["1", "3", "2"]);
    assert.deepEqual(movePage(pages, 0, 1).map((p) => p.uri), ["2", "1", "3"]);
    assert.equal(movePage(pages, 0, -1), pages);
    assert.equal(movePage(pages, 2, 1), pages);
  });

  it("einzelne Seite entfernen", () => {
    assert.deepEqual(removePage([page("1"), page("2"), page("3")], 1).map((p) => p.uri), ["1", "3"]);
  });

  it("Höchstzahl der Seiten", () => {
    const r = addPages([page("1"), page("2"), page("3")], [page("4"), page("5")], MAX_PAGES.insurance);
    assert.deepEqual(r.pages.map((p) => p.uri), ["1", "2", "3", "4"]);
    assert.deepEqual(r.dropped.map((p) => p.uri), ["5"]);
  });

  it("ungültige Seiten fallen weg, unbekannte Art wird Bild", () => {
    const n = normalizePages([null, { uri: "" }, { uri: "a", type: "doc" }, { uri: "a" }, { uri: "b.pdf", type: "pdf", name: "Plan.pdf" }]);
    assert.deepEqual(n.map((p) => [p.uri, p.type, p.name]), [["a", "image", ""], ["b.pdf", "pdf", "Plan.pdf"]]);
    assert.ok(n.every((p) => p.id));
  });

  it("alle Dateien eines Profils (zum Löschen): Medikationsplan, Verfügung, Karte", () => {
    const files = profileFiles({ medicationDocs: [page("m1"), page("m2.pdf", "pdf")], directiveScan: "d", insurance: { cardFront: "f", cardDocs: [page("k")] } });
    assert.deepEqual(files.sort(), ["d", "f", "k", "m1", "m2.pdf"]);
    assert.deepEqual(profileFiles(null), []);
  });

  it("Versicherung: nur Kartenseiten zählen als Angabe, Übernahme der Kasse lässt die Karte eigen", () => {
    assert.equal(hasInsurance({ cardDocs: [page("k")] }), true);
    assert.equal(hasInsurance({ cardDocs: [] }), false);
    assert.deepEqual(normalizeInsurance({ cardDocs: [page("k")] }).cardDocs.map((p) => p.uri), ["k"]);
    const child = copyProvider({ number: "K1", cardDocs: [page("kind")] }, { provider: "AOK", type: "statutory", cardDocs: [page("eltern")] });
    assert.deepEqual([child.provider, child.number, child.cardDocs[0].uri], ["AOK", "K1", "kind"]);
  });
});
