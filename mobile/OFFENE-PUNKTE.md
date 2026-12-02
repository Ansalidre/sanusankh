# Offene Punkte vor der Veröffentlichung

Die App ist so umgebaut, dass weder eine medizinische Fachprüfung noch eine anwaltliche Prüfung der App nötig sein soll:

- Kein Symptom-Check, keine Auswertung von Eingaben, keine Dringlichkeitsstufen.
- Keine eigenen Erste-Hilfe-Anleitungen, stattdessen Links zu DRK, Johanniter und Malteser.
- Keine Arzneimittel in der Hausapotheke.
- Version 1 ohne KI: Assistent und automatische Übersetzung sind ausgeblendet (`src/lib/features.js`), es geht nichts an einen KI-Anbieter.
- Keine vergüteten Versicherungslinks.
- Vorerst keine Provision von Bestattern: Kein Bestatter hat eine Provisionsvereinbarung, die App zeigt keinen Provisionshinweis.
- Version 1 ist kostenlos: keine Werbung, kein Abo, keine Einnahmen. Telemedizin und Apotheken verweisen nur auf kostenlose öffentliche Angebote (116117, E-Rezept-App der gematik), ohne Platzhalter für Partner.

Rechtstexte kommen aus einem Generator. **Ein Kooperationsvertrag mit Bestattern ist erst nötig, wenn eine Provision vereinbart wird (Abschnitt 3).** Veröffentlicht wird über die Entwicklerkonten der Firma 7GB. Händlerstatus, Anbieter im Impressum und Verantwortlicher: **mit 7GB klären** (siehe [STORE-TEXTE.md](STORE-TEXTE.md), Händlerstatus).

## 0. Direkt vor dem Livegang: Demo- und Testdaten entfernen

- [ ] In den Netlify-Umgebungsvariablen darf `SEED_DEMO_PARTNERS` **nicht** gesetzt sein. Sonst legt der Server den Demo-Bestatter bei leerem Speicher wieder an.
- [ ] Aus Netlify Blobs alle Demo- und Testdaten löschen. Löschen über das Netlify-Dashboard (*Blobs*) oder mit der Netlify-Kommandozeile (`netlify blobs:list <Store>`, `netlify blobs:delete <Store> <Schlüssel>`):
  - Store `partners`: den Demo-Bestatter `demo-bestatter-berlin` und alle Test-Bestatter. Bestatter lassen sich auch in `/admin/` → „Bestatter“ → „Löschen“ entfernen.
  - Store `referrals`: alle Test-Vermittlungen. Geht auch in `/admin/` → „Vermittlungen“ → „Löschen“; dabei „In der anonymen Statistik mitzählen“ abwählen.
  - Store `referral-stats`: anonyme Statistik, falls dort Test-Vermittlungen mitgezählt wurden.
  - Store `counters`: Zähler aus Testanfragen (optional, sie laufen nach einer Stunde ab).
  - Store `admin-sessions`: alte Test-Sitzungen (optional).
- [ ] Danach in `/admin/` prüfen: Unter „Bestatter“ und „Vermittlungen“ stehen nur noch echte Einträge, die Abrechnung des laufenden Monats ist leer.

## 1. Vom Kunden einzurichten bzw. zu liefern

| Was | Hinweis |
| --- | --- |
| Domain | Für Webseite, Server-Adresse der App und Absender der E-Mails. In Netlify verbinden. |
| E-Mail-Postfach unter der Domain | Kontaktadresse für Impressum, Antworten von Nutzern und Bestattern |
| Netlify-Konto | Repository verbinden, Umgebungsvariablen setzen (siehe `../README.md`) |
| Brevo-Konto | Absenderdomain verifizieren (SPF/DKIM), API-Schlüssel nach `BREVO_API_KEY`, Absender nach `MAIL_FROM` |
| Anthropic-Konto | **Nicht für Version 1.** Erst wenn der KI-Assistent per Update kommt: API-Schlüssel nach `ANTHROPIC_API_KEY`, **monatliches Ausgabenlimit** setzen. Bis dahin `ANTHROPIC_API_KEY` in Netlify **nicht** setzen. |
| Apple Developer Program | Konto der Firma 7GB (Firmenname erscheint im App Store). Zugang für das Einreichen **mit 7GB klären**. |
| Google Play Console | Konto der Firma 7GB. Der Pflicht-Test mit 12 Testern über 14 Tage gilt für neue private Konten, nicht für Organisationskonten (vor dem Einreichen in der Play Console bestätigen). Zugang **mit 7GB klären**. |
| Händlerstatus (EU) in beiden Stores | **Mit 7GB klären.** Gehört zum Entwicklerkonto von 7GB; als Firma in der Regel „Händler“ (siehe [STORE-TEXTE.md](STORE-TEXTE.md)) |
| Speicherdauer der Vermittlungen | **Umgesetzt: 12 Monate nach der letzten Statusänderung**, **Vom Kunden zu bestätigen** (Abschnitt 4). Danach in die Datenschutzerklärung eintragen. |
| Brevo: Aufbewahrung der Versandprotokolle | **Offen, in Brevo einzustellen.** Laut Brevo-Hilfe bleiben Protokolle ohne eigene Regel unbegrenzt gespeichert. Unter Settings → Transactional emails → Retention rules eine kurze Frist wählen (1 bis 24 Monate) und prüfen, dass „Never store previews“ gewählt ist, denn die Vorschau enthält den Mail-Text mit Name, Telefon und Nachricht. Quellen: [Aufbewahrung einstellen](https://help.brevo.com/hc/en-us/articles/4415743225746-Configure-a-custom-retention-period-for-your-transactional-logs-and-email-previews), [Protokolle und Vorschauen verwalten](https://help.brevo.com/hc/en-us/articles/360021533839-Manage-your-transactional-logs-and-email-previews). Die Hilfeseiten blockieren automatische Abrufe; die Angaben stammen aus Suchergebnissen vom 28.11.2026 und sind im Konto zu prüfen. |
| Firebase / Push | **Nicht nötig.** Erinnerungen der Hausapotheke sind lokale Mitteilungen, kein Push-Schlüssel, keine `google-services.json`. |
| Expo-Konto | Kostenlos, für die Cloud-Builds |
| Angaben für Impressum und Datenschutzerklärung | Siehe [RECHTSTEXTE-ANGABEN.md](RECHTSTEXTE-ANGABEN.md), Abschnitt 1 |
| Standardverträge zur Auftragsverarbeitung | Netlify, Brevo (Anthropic erst mit dem KI-Update): gelten mit dem Konto. Aktuelle Fassung herunterladen und ablegen (Links in [RECHTSTEXTE-ANGABEN.md](RECHTSTEXTE-ANGABEN.md), Abschnitt 4). |
| Bestatter, die über die App angefragt werden können | Zustimmung des Bestatters per E-Mail genügt (gelistet werden, Anfragen bekommen, Daten nur für die Anfrage nutzen). Pflege in `/admin/` → „Bestatter“: Name, Adresse, Koordinaten, Telefon, Website, Rabatt mit Bedingungen, Leistungen mit Richtpreisen, E-Mail für Anfragen, Freischaltung, Ansprechpartner. „Provisionsvereinbarung liegt vor“ **nicht** ankreuzen. |
| Logo als Vektordatei (SVG) oder in höherer Auflösung | `assets/brand/` – Icons wurden aus dem 1254-px-JPG erzeugt |
| Store-Screenshots | **Deutsch erstellt** (`../store/`, 6 je Store, echte Aufnahmen vom Android-Gerät, für Apple dieselben). Später: Notfallkarte mit QR-Code, Messwerte, Meine Versicherung; Englisch |

## 2. Rechtstexte und Store-Angaben (ohne Anwalt)

| Was | Wo |
| --- | --- |
| Impressum und Datenschutzerklärung mit einem Generator erstellen und auf der Webseite einfügen | `impressum/index.html`, `datenschutz/index.html` im Hauptprojekt; Angaben: [RECHTSTEXTE-ANGABEN.md](RECHTSTEXTE-ANGABEN.md) |
| Store-Texte übernehmen (Entwurf) | [STORE-TEXTE.md](STORE-TEXTE.md) |
| Datenschutzangaben in App Store Connect („App-Datenschutz“) und Play Console („Datensicherheit“) | Vorschlag in [STORE-TEXTE.md](STORE-TEXTE.md) |
| Store-Links auf der Webseite eintragen | `index.html` im Hauptprojekt (App-Store-ID nach Anlage der App) |

## 3. Erst wenn eine Provision kommt: Kooperationsvertrag, Gewerbe, Händlerstatus

Vorerst entfällt dieser Abschnitt. Sobald mit einem Bestatter eine Provision vereinbart werden soll:

1. **Gewerbe anmelden**, Steuerfragen (Umsatzsteuer, Kleinunternehmerregelung) mit der Steuerberatung klären.
2. **Händlerstatus** in App Store Connect und Google Play auf „Händler“ ändern – Anschrift und Telefon werden dann im Store öffentlich. Impressum und Datenschutzerklärung im Generator neu erzeugen.
3. **Kooperationsvertrag** einmal von jemandem mit Rechtskenntnis ansehen lassen (einziger Punkt mit Rechtsbezug, den der Generator nicht abdeckt).
4. Erst dann in `/admin/` beim Bestatter „Provisionsvereinbarung liegt vor“ ankreuzen (Art, Höhe, Beginn). Ab dann zeigt die App den Provisionshinweis, und die Vermittlungen bekommen eine Provision. In [STORE-TEXTE.md](STORE-TEXTE.md) den Provisionssatz in die Beschreibung aufnehmen.

5. **Löschfrist prüfen:** Die automatische Löschung nach 12 Monaten unterscheidet nicht nach Abrechnung. Sie würde auch Vermittlungen mit offener Provision und Abrechnungsunterlagen mit gesetzlicher Aufbewahrungspflicht löschen. Vor der ersten Provisionsvereinbarung die Regel anpassen oder die monatliche CSV-Abrechnung getrennt aufbewahren.

Ein Mustervertrag für alle Bestatter genügt. Er sollte mindestens regeln:

- **Keine Mehrkosten für Nutzer:** Der Rabatt wird nicht durch Preisaufschläge finanziert. Die App sagt den Nutzern: „Du zahlst dadurch nicht mehr.“
- **Provision:** Höhe (Prozent oder fester Betrag), wann sie fällig wird (Beauftragung) und wie abgerechnet wird.
- **Monatliche Meldepflicht** für eingelöste Codes und Auftragswerte. Pflege in `/admin/` → „Vermittlungen“.
- **Daten aus Anfragen** nur zur Bearbeitung der Anfrage nutzen; Löschung, wenn die Anfrage zurückgezogen wird. Der Bestatter ist für diese Daten eigener Verantwortlicher.
- **Rabatt:** Höhe, Bedingungen und Gültigkeitszeitraum wie in der Admin-Ansicht hinterlegt.
- Laufzeit, Kündigung, Ansprechpartner.

**Provisionshinweis in der App** (nur bei Bestattern mit Vereinbarung; direkt über dem Absenden-Knopf, bewusst einfach): „Gut zu wissen: Wenn du diesen Bestatter beauftragst, bekommt SanusAnkh von ihm eine Provision. Du zahlst dadurch nicht mehr.“ Diese Bestatter heißen in der App „Partner von SanusAnkh“; in Liste und Detailseite steht zusätzlich: „Mit ‚Partner von SanusAnkh‘ gekennzeichnete Bestatter sind Kooperationspartner: Beauftragst du einen von ihnen, bekommt SanusAnkh vom Bestatter eine Provision. Du zahlst dadurch nicht mehr.“ Ohne Vereinbarung steht dort nur: „Diese Bestatter kannst du direkt über SanusAnkh anfragen. Das ist keine Empfehlung.“

## 4. Entscheidungen des Kunden

| Was | Stand |
| --- | --- |
| Speicherdauer der Vermittlungsdaten (Code, Bestatter, Leistung, Datum, Status, Auftragswert) | **12 Monate nach der letzten Statusänderung**, dann automatische Löschung (`../netlify/functions/retention.mjs`, täglich). Es bleibt nur die Anzahl je Monat, Bestatter, Leistung und Status (Admin → „Statistik“). **Vom Kunden zu bestätigen**, danach in der Datenschutzerklärung nennen. |
| Android-Gerätesicherung und große Dokumente | **Entschieden und umgesetzt (0.9.0-test3):** Fotos werden beim Übernehmen auf 2000 px verkleinert; der Ordner `dokumente/` (Medikationsplan, Patientenverfügung, Versicherungskarte) ist nicht in der Google-Sicherung, kommt aber bei der Übertragung von Gerät zu Gerät mit (ab Android 9). Hinweis je System unter den Dokumenten. Regeln: `plugins/withBackupRules.js`. Auf einem echten Gerät noch nicht ausprobiert (Sicherung und Übertragung lassen sich mit `adb shell bmgr` testen). |
| Missbrauch mit fremder E-Mail-Adresse | Schutz derzeit: höchstens 5 Anfragen pro Stunde je Herkunft. Optional Bestätigung per E-Mail-Link (Double-Opt-in) nachrüsten. |
| E-Mail-Texte an Bestatter und Nutzer | `../netlify/lib/emails.mjs`; Nutzer-E-Mail auf Deutsch mit kurzem englischem Absatz |
| Ansprache „du“ in der App | Durchgehend „du“, auch im Provisionshinweis |
| Mehrere Admin-Konten, eigener Zugang für Bestatter (Codes einlösen, Auftragswerte melden) | Vorbereitet, nicht umgesetzt (TODO in `../netlify/lib/auth.mjs`, `../src/admin/AdminApp.jsx`) |

## 5. Notrufnummern je Land

**Geprüft am 15.11.2026** gegen offizielle Quellen, Tabelle mit Quelle je Nummer: [NOTRUFNUMMERN-QUELLEN.md](NOTRUFNUMMERN-QUELLEN.md). Korrigiert: Österreich, Apotheken-Notdienst 1455 → 1450 (laut oesterreich.gv.at). In `src/content/countries.json` steht jetzt `"reviewed": true` mit `"checked": "2026-11-15"`. Vor jedem Release die Quellen erneut aufrufen.

Noch nicht hinterlegt (Ergänzung, keine Korrektur):

| Land | fehlt |
| --- | --- |
| Schweiz | ärztlicher Notfalldienst (kantonal) |
| Italien | Giftnotruf (regional), Krisentelefon, Guardia medica |
| Frankreich | Giftnotruf (regional), 114 für Gehörlose |
| Türkei | Krisentelefon |
| Polen | Giftnotruf (regional), Bereitschaftsdienst |

## 5a. Version 1.0.0

Die Test-APKs heißen 0.9.0-testN. Für den Store-Build: `npm run version:release` setzt 1.0.0 in app.json, package.json, package-lock.json und als Ersatzwert in „Mehr“; die Build-Nummer zählt EAS (`eas.json`, `appVersionSource: remote`). SYSTEM_ALERT_WINDOW ist seit 0.9.0-test3 gesperrt.

## 5b. Vorgemerkt für nach Version 1

- KI-Assistent und Übersetzung per Update: `AI_ENABLED` in `src/lib/features.js` einschalten, Anthropic-Konto mit Ausgabenlimit, Store-Texte und Datenschutzangaben ergänzen (Zeilen in [RECHTSTEXTE-ANGABEN.md](RECHTSTEXTE-ANGABEN.md) vorbereitet).
- Verweis auf docdirekt der KV Baden-Württemberg (telemedizinische Beratung) für Nutzer in Baden-Württemberg.

## 6. Was durch den Umbau weggefallen ist

| Früher offen | Warum es entfällt |
| --- | --- |
| Medizinische Prüfung der Erste-Hilfe-Anleitungen, Symptom-Abläufe und Warnzeichen-Handlungsschritte | Eigene Anleitungen und Abläufe gibt es nicht mehr. Die App verlinkt DRK, Johanniter und Malteser. Die Warnzeichen sind eine allgemeine Liste ohne Handlungsschritte. |
| Medizinische Prüfung der Arzneimittel in der Hausapotheke | Keine Arzneimittel mehr, nur Verbandsmaterial und Hilfsmittel |
| Einstufung als Medizinprodukt (EU-MDR) | Keine Abfrage, keine Auswertung, keine Dringlichkeitsstufen, keine KI in Version 1 (später ohne Gesundheitsberatung), Store-Texte ohne medizinische Zweckbestimmung |
| Versicherungsvermittlung (§ 34d GewO) und Werbekennzeichnung bei Sterbegeld-Partnern | Keine Anbieter, keine Vergütung, kein Tracking mehr – nur eine neutrale Erklärung mit Link zur Verbraucherzentrale |
| Anwaltliche Prüfung von Datenschutzerklärung, Impressum und Haftungsausschluss | Generator; feste „Nutzungshinweise“ in der App ohne Platzhalter |
| Kooperationsvertrag, Gewerbeanmeldung, Händlerstatus | Vorerst keine Provision; erst nötig, wenn eine Provision vereinbart wird (Abschnitt 3) |
| Firebase-Projekt, Apple-Push-Schlüssel | Nur lokale Erinnerungen; iOS ohne Push-Berechtigung (`enableRemoteNotifications: false`) |
