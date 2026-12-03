// Logiktests für reine Hilfsfunktionen (ohne App, ohne Gerät). Aufruf: npm test – läuft auch in npm run check.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { cabinetNeedsCheck, normalizeOwnEntry, OWN_LIMITS, ownEntryFiles } from "../src/lib/cabinet.js";
import { clampDate, DATE_KINDS, dateBounds, EARLIEST_YEAR } from "../src/lib/dateLimits.js";
import { addPages, MAX_PAGES, migrateProfile, movePage, normalizePages, profileFiles, removePage } from "../src/lib/documents.js";
import { copyProvider, hasInsurance, normalizeInsurance, ownProfile } from "../src/lib/insurance.js";
import { childNumber, insuranceSources, migrateRoles, roleLabel, selfProfile, sortProfiles } from "../src/lib/roles.js";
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
    const uses = ["components/ProfileForm.js", "app/cabinet/index.js", "app/cabinet/edit.js", "app/care/request.js", "app/measurements/edit.js"].flatMap((f) =>
      [...src(f).matchAll(/<DateField\b[^>]*>/g)].map((m) => [f, m[0]]),
    );
    assert.equal(uses.length, 5);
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

describe("Rollen der Profile", () => {
  const p = (id, extra = {}) => ({ id, name: id, ...extra });

  it("Umstellung: das erste Profil wird „Ich“, die übrigen „Weitere Person“", () => {
    const list = migrateRoles([p("a"), p("b"), p("c")]);
    assert.deepEqual(list.map((x) => x.role), ["self", "other", "other"]);
  });

  it("Umstellung: ein als „ich“ markiertes Profil bleibt „Ich“, das alte Feld entfällt", () => {
    const list = migrateRoles([p("a"), p("b", { isSelf: true })]);
    assert.deepEqual(list.map((x) => x.role), ["other", "self"]);
    assert.ok(list.every((x) => !("isSelf" in x)));
  });

  it("Umstellung ist wiederholbar und ändert gespeicherte Rollen nicht", () => {
    const once = migrateRoles([p("a"), p("b")]);
    assert.deepEqual(migrateRoles(once), once);
    // „Ich“ gelöscht: kein anderes Profil wird von selbst „Ich“
    assert.deepEqual(migrateRoles([p("k", { role: "child" }), p("o", { role: "other" })]).map((x) => x.role), ["child", "other"]);
  });

  it("höchstens ein „Ich“; unbekannte Rolle wird „Weitere Person“", () => {
    const list = migrateRoles([p("a", { role: "self" }), p("b", { role: "self" }), p("c", { role: "oma" })]);
    assert.deepEqual(list.map((x) => x.role), ["self", "other", "other"]);
  });

  it("Reihenfolge: Ich, Partner, Kinder, weitere Personen (innerhalb wie angelegt)", () => {
    const list = [p("oma", { role: "other" }), p("k1", { role: "child" }), p("me", { role: "self" }), p("k2", { role: "child" }), p("pa", { role: "partner" })];
    assert.deepEqual(sortProfiles(list).map((x) => x.id), ["me", "pa", "k1", "k2", "oma"]);
  });

  it("Kinder werden durchnummeriert, ein einzelnes Kind nicht", () => {
    const list = [p("k1", { role: "child" }), p("me", { role: "self" }), p("k2", { role: "child" })];
    assert.deepEqual([childNumber(list[0], list), childNumber(list[2], list)], [1, 2]);
    assert.deepEqual(roleLabel(list[2], list), ["role.childN", { n: 2 }]);
    assert.deepEqual(roleLabel(list[0], [list[0]]), ["role.child", {}]);
    assert.deepEqual(roleLabel(list[1], list), ["role.self", {}]);
  });

  it("„Meine Versicherung“ öffnet das „Ich“-Profil", () => {
    const list = [p("k", { role: "child" }), p("me", { role: "self" })];
    assert.equal(ownProfile(list).id, "me");
    assert.equal(selfProfile(list, "me"), null);
  });

  it("Kasse übernehmen: Kind vom Elternteil (Ich, Partner), Partner gegenseitig, sonst nicht", () => {
    const ins = (provider) => ({ insurance: { provider } });
    const list = [
      p("me", { role: "self", ...ins("AOK") }),
      p("pa", { role: "partner", ...ins("TK") }),
      p("k1", { role: "child", ...ins("AOK") }),
      p("oma", { role: "other", ...ins("DAK") }),
      p("pa2", { role: "partner" }),
    ];
    const ids = (role, id) => insuranceSources(role, list, id).map((x) => x.id);
    assert.deepEqual(ids("child", "k1"), ["me", "pa"]);
    assert.deepEqual(ids("child", undefined), ["me", "pa"]);
    assert.deepEqual(ids("partner", "pa"), ["me"]);
    assert.deepEqual(ids("self", "me"), ["pa"]);
    assert.deepEqual(ids("other", "oma"), []);
  });
});

describe("Hausapotheke: eigene Einträge", () => {
  it("nur, was der Nutzer einträgt: getrimmt, gekürzt, Datum geprüft", () => {
    const e = normalizeOwnEntry({ name: "  Mein Spray  ", note: "x".repeat(400), expires: "2027-03-01", photoDocs: [{ uri: "f.jpg" }, { uri: "" }] });
    assert.equal(e.name, "Mein Spray");
    assert.equal(e.note.length, OWN_LIMITS.note);
    assert.equal(e.expires, "2027-03-01");
    assert.deepEqual(e.photoDocs.map((d) => d.uri), ["f.jpg"]);
    assert.equal(normalizeOwnEntry({ name: "a", expires: "morgen" }).expires, "");
    assert.deepEqual(ownEntryFiles(e), ["f.jpg"]);
  });

  it("Hinweis auf der Startseite auch bei eigenen Einträgen", () => {
    const state = (d) => (d === "alt" ? "expired" : null);
    assert.equal(cabinetNeedsCheck({ a: { have: false, expires: "alt" } }, [], state), false);
    assert.equal(cabinetNeedsCheck({}, [{ expires: "alt" }], state), true);
    assert.equal(cabinetNeedsCheck({ a: { have: true, expires: "alt" } }, [], state), true);
  });

  it("keine Vorschläge, Kategorien oder KI für eigene Einträge (MDR)", () => {
    const form = src("app/cabinet/edit.js");
    assert.doesNotMatch(form, /SelectField|Segmented|options=|lib\/ai|autoComplete="(?!off)/);
    assert.match(form, /cabinet\.ownAsk/);
    assert.match(src("app/cabinet/index.js"), /cabinet\.ownAsk/);
    // Die KI-Übersetzung bekommt nur die feste Checkliste, nie die eigenen Einträge.
    assert.match(src("app/cabinet/index.js"), /useAiTranslation\(source, lang, translateCabinet/);
    assert.match(src("lib/deviceData.js"), /cabinetOwnStore\.clear\(\)/);
  });
});

describe("Notfallkarte und Implantate", async () => {
  const load = async (code) => {
    const source = readFileSync(new URL(`../src/locales/${code}.js`, import.meta.url), "utf8");
    return (await import(`data:text/javascript;base64,${Buffer.from(source).toString("base64")}`)).default;
  };
  const dicts = { de: await load("de"), ar: await load("ar") };
  const t = (lang, key, vars) => {
    let s = dicts[lang]?.[key] ?? dicts.de[key];
    assert.ok(s, `Text fehlt: ${key}`);
    for (const [k, v] of Object.entries(vars || {})) s = s.split(`{${k}}`).join(String(v));
    return s;
  };
  const card = await import("../src/lib/emergencyCard.js");
  const services = await import("../src/lib/freeServices.js");
  const profile = {
    name: "Erika Mustermann",
    birthDate: "1948-03-07",
    bloodType: "A+",
    allergies: "Penicillin\nNüsse",
    conditions: "Diabetes Typ 2",
    implants: "Herzschrittmacher Medtronic Azure XT",
    medications: "",
    contacts: [{ name: "Max", relation: "Sohn", phone: "0170 1234567" }, { name: "", relation: "", phone: "" }],
    doctorName: "Dr. Hausarzt",
    doctorPhone: "030 123",
    insurance: { provider: "AOK", number: "A123456789" },
    directive: "yes",
    directiveLocation: "Ordner im Flur",
  };
  // Sichtbarer Text eines HTML-Dokuments (ohne Tags, Entities aufgelöst, Leerraum vereinheitlicht).
  const visible = (html) =>
    html
      .replace(/<style[\s\S]*?<\/style>/g, "")
      .replace(/<svg[\s\S]*?<\/svg>/g, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/&quot;/g, '"')
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&amp;/g, "&")
      .replace(/\s+/g, " ");

  it("nur ausgefüllte Angaben zur Auswahl, Versicherung und Vorsorge abgewählt", () => {
    const fields = card.availableFields(profile, t);
    assert.ok(!fields.includes("medications") && !fields.includes("proxy"));
    assert.ok(fields.includes("implants") && fields.includes("insurance") && fields.includes("directive"));
    const sel = card.defaultSelection(profile, t);
    assert.ok(sel.includes("implants") && sel.includes("contacts"));
    assert.ok(!sel.includes("insurance") && !sel.includes("directive"));
  });

  it("QR-Text: deutsche Bezeichnungen, Werte, Stand – leere Kontakte fallen weg", () => {
    const entries = card.cardEntries(profile, card.availableFields(profile, t), t);
    const text = card.qrText(entries, "2026-11-14", t);
    assert.match(text, /^NOTFALLINFORMATION\n/);
    assert.match(text, /Implantate: Herzschrittmacher Medtronic Azure XT/);
    assert.match(text, /Allergien: Penicillin; Nüsse/);
    assert.match(text, /Notfallkontakte: Max \(Sohn\) · 0170 1234567\n/);
    assert.match(text, /Geburtsdatum: 07\.03\.1948/);
    assert.match(text, /Patientenverfügung: Ja · Ordner im Flur/);
    assert.match(text, /Stand: 14\.11\.2026$/);
    assert.doesNotMatch(text, /https?:|www\./);
  });

  it("alles im QR-Code steht lesbar auf dem Papier (Karte und A4, auch zweisprachig)", () => {
    for (const lang of ["de", "ar"]) {
      for (const format of card.FORMATS) {
        const opts = { profile, selection: card.defaultSelection(profile, t), format, withQr: true, asOf: "2026-11-14", lang, t };
        const prep = card.prepareCard(opts);
        assert.equal(prep.problem, null, `${lang}/${format}: ${prep.problem}`);
        const page = visible(card.buildCardHtml(opts));
        for (const line of prep.text.split("\n")) {
          const [label, ...rest] = line.split(": ");
          const value = rest.join(": ");
          assert.ok(page.includes(label), `${lang}/${format}: Bezeichnung „${label}“ fehlt`);
          for (const v of (value || "").split("; ")) assert.ok(page.includes(v), `${lang}/${format}: Wert „${v}“ fehlt`);
        }
        assert.match(card.buildCardHtml(opts), /<svg[^>]+viewBox/);
      }
    }
  });

  it("UTF-8 im QR-Code, zu langer Text ergibt keinen QR-Code", () => {
    assert.equal(card.utf8Bytes("aä€😀").length, 1 + 2 + 3 + 4);
    assert.ok(card.makeQr("Nüsse"));
    assert.equal(card.makeQr("x".repeat(5000)), null);
  });

  it("zu viel für die Karte: Hinweis statt abgeschnittenem Text", () => {
    const long = { ...profile, conditions: Array.from({ length: 30 }, (_, i) => `Erkrankung Nummer ${i + 1} mit längerem Text`).join("\n") };
    const opts = { profile: long, selection: card.availableFields(long, t), format: "card", withQr: false, asOf: "2026-11-14", lang: "de", t };
    assert.equal(card.prepareCard(opts).problem, "tooLong");
    assert.throws(() => card.buildCardHtml(opts));
    assert.equal(card.prepareCard({ ...opts, format: "a4" }).problem, null);
    assert.equal(card.prepareCard({ ...opts, selection: [] }).problem, "empty");
    // Karte mit QR: der Code muss auf 27 mm noch lesbar sein (Module ≥ 0,3 mm)
    const many = { ...profile, medications: Array.from({ length: 12 }, (_, i) => `Medikament ${i + 1} 100 mg`).join("\n") };
    const qrOpts = { ...opts, profile: many, selection: card.availableFields(many, t), withQr: true };
    assert.ok(["qrTooLong", "tooLong"].includes(card.prepareCard(qrOpts).problem));
  });

  it("Implantate in Formular, Vollbild und Teilen-Text", () => {
    assert.match(src("components/ProfileForm.js"), /implants: ""/);
    assert.match(src("components/ProfileForm.js"), /pass\.implantsHint/);
    const show = src("app/profile/show/[id].js");
    assert.match(show, /p\.implants && `\$\{t\("pass\.implants"\)\}/);
    assert.match(show, /label=\{t\("pass\.implants"\)\}/);
  });

  it("kostenlose Verweise: nur https, Store-Links in der Store-App", () => {
    for (const s of [services.ONCALL_SERVICE, services.EPRESCRIPTION_APP]) {
      for (const url of [s.site, s.navi, s.ios, s.android].filter(Boolean)) assert.match(url, /^https:\/\//);
      assert.ok(services.isStoreUrl(s.ios) && services.isStoreUrl(s.android) && !services.isStoreUrl(s.site));
      assert.equal(services.storeUrl(s, "web"), null);
    }
    assert.equal(services.EPRESCRIPTION_APP.android, "https://play.google.com/store/apps/details?id=de.gematik.ti.erp.app");
    assert.doesNotMatch(src("app/telemedicine.js") + src("app/pharmacy.js"), /comingSoon/);
  });
});

describe("Version 1: ohne KI, Android-Sicherung, Notrufnummern", async () => {
  const docs = await import("../src/lib/documents.js");
  const { AI_ENABLED } = await import("../src/lib/features.js");
  const { createRequire } = await import("node:module");
  const require = createRequire(import.meta.url);
  const countries = JSON.parse(readFileSync(new URL("../src/content/countries.json", import.meta.url), "utf8"));
  const ROOT = "file:///data/user/0/app.sanusAnkh.com/files/";

  it("KI aus: kein Assistent, keine Anfrage an die KI, kein Hinweis auf die KI", () => {
    assert.equal(AI_ENABLED, false);
    assert.match(src("app/(tabs)/index.js"), /\{AI_ENABLED && <AssistantPanel \/>\}/);
    assert.match(src("lib/ai.js"), /if \(!AI_ENABLED\) return Promise\.reject/);
    assert.match(src("lib/useAiTranslation.js"), /if \(!AI_ENABLED \|\| !needsTranslation/);
    assert.match(src("app/legal/[page].js"), /\{AI_ENABLED && \(\s*<>\s*<H>KI-Assistent<\/H>/);
    // Sichtbare Texte außerhalb des (ausgeblendeten) Assistenten nennen keine KI
    for (const lang of ["de", "en", "fr", "it", "pl", "tr", "ru", "uk", "ar"]) {
      const lines = src(`locales/${lang}.js`).split("\n").filter((l) => !/"(assistant\.|common\.translat|common\.machine)/.test(l));
      assert.doesNotMatch(lines.join("\n"), /die KI|the AI|yapay zek|الذكاء الاصطناعي|\bИИ\b|\bШІ\b|\bAI\b|l'IA\b|\bKI\b/u, lang);
    }
  });

  it("Dokumente liegen unter dokumente/, die Hausapotheke außerhalb", () => {
    const scans = src("lib/scans.js");
    assert.match(scans, /directive: `\$\{DOCS_ROOT\}\/\$\{DOC_SUBFOLDERS\.directive\}`/);
    assert.match(scans, /cabinet: CABINET_FOLDER/);
    assert.ok(docs.isDocumentFolder("dokumente/vorsorge") && !docs.isDocumentFolder("hausapotheke") && !docs.isDocumentFolder("vorsorge"));
  });

  it("alte Adressen werden auf dokumente/ und den aktuellen App-Ordner umgeschrieben", () => {
    assert.equal(docs.rebaseUri(`${ROOT}vorsorge/id-1.jpg`, ROOT), `${ROOT}dokumente/vorsorge/id-1.jpg`);
    assert.equal(docs.rebaseUri(`${ROOT}dokumente/medikation/a.pdf`, ROOT), `${ROOT}dokumente/medikation/a.pdf`);
    // iOS: anderer Container-Pfad nach Update
    const ios = "file:///var/mobile/Containers/Data/Application/NEW/Documents/";
    assert.equal(docs.rebaseUri("file:///var/mobile/Containers/Data/Application/OLD/Documents/versicherung/k.jpg", ios), `${ios}dokumente/versicherung/k.jpg`);
    assert.equal(docs.rebaseUri("file:///x/OLD/Documents/hausapotheke/p.jpg", ios), `${ios}hausapotheke/p.jpg`);
    assert.equal(docs.rebaseUri("blob:http://localhost/123", ROOT), "blob:http://localhost/123");
    assert.equal(docs.rebaseUri("file:///other/place/foto.jpg", ROOT), "file:///other/place/foto.jpg");
    const p = {
      id: "a",
      medicationDocs: [{ id: "1", uri: `${ROOT}medikation/m.jpg`, type: "image" }],
      directiveScan: `${ROOT}vorsorge/old.jpg`,
      insurance: { provider: "AOK", cardFront: `${ROOT}versicherung/f.jpg`, cardDocs: [{ id: "2", uri: `${ROOT}versicherung/c.jpg` }] },
    };
    const r = docs.rebaseProfileFiles(p, (u) => docs.rebaseUri(u, ROOT));
    assert.equal(r.medicationDocs[0].uri, `${ROOT}dokumente/medikation/m.jpg`);
    assert.equal(r.directiveScan, `${ROOT}dokumente/vorsorge/old.jpg`);
    assert.equal(r.insurance.cardFront, `${ROOT}dokumente/versicherung/f.jpg`);
    assert.equal(r.insurance.cardDocs[0].uri, `${ROOT}dokumente/versicherung/c.jpg`);
    assert.equal(r.insurance.provider, "AOK");
    // zweiter Lauf ändert nichts mehr
    assert.equal(JSON.stringify(docs.rebaseProfileFiles(r, (u) => docs.rebaseUri(u, ROOT))), JSON.stringify(r));
    const e = docs.rebaseCabinetEntry({ id: "c", photoDocs: [{ id: "3", uri: `${ROOT}hausapotheke/x.jpg` }] }, (u) => docs.rebaseUri(u, ROOT));
    assert.equal(e.photoDocs[0].uri, `${ROOT}hausapotheke/x.jpg`);
  });

  it("Fotos werden auf 2000 px lange Kante verkleinert", () => {
    assert.deepEqual(docs.shrinkTarget(4032, 3024), { width: 2000 });
    assert.deepEqual(docs.shrinkTarget(3024, 4032), { height: 2000 });
    assert.equal(docs.shrinkTarget(1600, 1200), null);
    assert.equal(docs.shrinkTarget(0, 0), null);
    assert.match(src("lib/scans.js"), /shrinkPhoto\(asset\.uri\)/);
  });

  it("Hinweis zur Sicherung je System", () => {
    assert.equal(docs.backupHintKey("dokumente/vorsorge", "android", 34), "doc.backupAndroid");
    assert.equal(docs.backupHintKey("dokumente/vorsorge", "android", 28), "doc.backupAndroid");
    assert.equal(docs.backupHintKey("dokumente/vorsorge", "android", 27), "doc.backupAndroidOld");
    assert.equal(docs.backupHintKey("dokumente/medikation", "ios", "18.0"), "doc.backupIos");
    assert.equal(docs.backupHintKey("dokumente/medikation", "web"), null);
    assert.equal(docs.backupHintKey("hausapotheke", "android", 34), null);
  });

  it("Sicherungsregeln: Dokumente nicht in Google Drive, aber bei Gerät-zu-Gerät; SYSTEM_ALERT_WINDOW entfernt", () => {
    const { FILES } = require("../plugins/withBackupRules.js");
    const ext = FILES["xml/sanusankh_data_extraction_rules.xml"];
    assert.match(ext, /<cloud-backup>\s*<exclude domain="file" path="dokumente\/" \/>\s*<\/cloud-backup>/);
    assert.doesNotMatch(ext, /device-transfer/); // fehlt = alles wird übertragen
    const v28 = FILES["xml-v28/sanusankh_backup_rules.xml"];
    assert.match(v28, /<include domain="file" path="dokumente\/" requireFlags="deviceToDeviceTransfer" \/>/);
    for (const d of ['domain="database"', 'domain="sharedpref"', 'path="hausapotheke/"']) assert.ok(v28.includes(d), d);
    assert.match(FILES["xml/sanusankh_backup_rules.xml"], /<exclude domain="file" path="dokumente\/" \/>/);
    const app = JSON.parse(readFileSync(new URL("../app.json", import.meta.url), "utf8")).expo;
    assert.ok(app.plugins.includes("./plugins/withBackupRules"));
    assert.ok(app.android.blockedPermissions.includes("android.permission.SYSTEM_ALERT_WINDOW"));
  });

  it("Notrufnummern: alle Länder geprüft, Österreich Apotheken-Auskunft 1450", () => {
    for (const c of countries.countries) {
      assert.equal(c.reviewed, true, c.code);
      assert.match(c.checked, /^\d{4}-\d{2}-\d{2}$/, c.code);
      assert.equal(c.emergency, "112", c.code);
    }
    const at = countries.countries.find((c) => c.code === "AT");
    assert.equal(at.pharmacyDuty.phone, "1450");
    assert.ok(!countries.countries.find((c) => c.code === "DE").pharmacyDuty.phone.includes("1455"));
    assert.match(src("app/pharmacy.js"), /duty\.freeLandline \? "pharmacy\.dutyPhone" : "pharmacy\.dutyPhoneAny"/);
  });
});
