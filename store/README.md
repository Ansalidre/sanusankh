# Store-Unterlagen SanusAnkh 1.0.0

Alles, was App Store Connect und die Google Play Console für Version 1.0.0 brauchen. **Hier wird nichts automatisch hochgeladen.** Hochladen, Einreichen und Veröffentlichen erst nach Freigabe.

Stand: 01.12.2026. Prüfen mit `node store/tools/check.mjs` (Längen, Bildgrößen, verbotene Wörter; erzeugt `apple/store.config.json`).

## Ordner

```
store/
  apple/
    texte/de-DE/, texte/en-US/   name, subtitle, promotional_text, description, keywords, release_notes (.txt)
    texte/                      support_url, marketing_url, privacy_policy_url, copyright (.txt)
    grafiken/app-icon-1024.png  App-Icon, PNG ohne Alphakanal
    screenshots/de-DE/          6 Screenshots 1320 × 2868 (iPhone 6,9")
    store.config.json           EAS Metadata (wird von tools/check.mjs erzeugt)
    app-datenschutz.md          Formular „App-Datenschutz“ Frage für Frage
    altersfreigabe.md           Formular „Altersfreigabe“ Frage für Frage
    pruefhinweise.txt           Notes für die App-Prüfung (englisch)
  google/
    listing/de-DE/, listing/en-US/   title, short_description, full_description (.txt), changelogs/default.txt
    listing/de-DE/images/       icon.png (512), featureGraphic.png (1024 × 500), phoneScreenshots/ (6 × 1080 × 1920)
    listing/                    website_url, privacy_policy_url (.txt)
    datensicherheit.md          Formular „Datensicherheit“ Frage für Frage
    app-inhalte.md              Einstufung, Gesundheits-Apps, Zielgruppe, Werbung, App-Zugriff
    pruefhinweise.txt           Hinweise für die Prüfung (englisch)
  test-bestatter.md             Test-Bestatter in /admin anlegen und wieder entfernen
  raw/android/                  Original-Screenshots vom Android-Gerät (Quelle der Store-Screenshots)
  tools/                        check.mjs, frame-raw.mjs (Store-Screenshots aus raw/), store-shots.mjs (Icons, Vorstellungsgrafik), png-rgb.mjs
```

Die Texte sind ohne Markdown, genau so, wie sie ins Feld kommen. Quelle bleibt [mobile/STORE-TEXTE.md](../mobile/STORE-TEXTE.md): Ändert sich dort etwas, die `.txt`-Dateien mitziehen und `check.mjs` laufen lassen.

## Checkliste App Store Connect (Apple)

| Erledigt | Feld in App Store Connect | Datei / Wert |
| --- | --- | --- |
| [ ] | App anlegen: Plattform iOS, Name, Primärsprache **Deutsch**, Bundle-ID `de.sanusankh.app`, SKU z. B. `sanusankh-ios` | `apple/texte/de-DE/name.txt` |
| [ ] | App-Informationen → Name, Untertitel (je Sprache) | `apple/texte/<sprache>/name.txt`, `subtitle.txt` |
| [ ] | App-Informationen → Kategorie: primär **Gesundheit und Fitness**, sekundär **Nachschlagewerke** | – |
| [ ] | App-Informationen → Datenschutzrichtlinien-URL | `apple/texte/privacy_policy_url.txt` |
| [ ] | App-Informationen → Altersfreigabe | `apple/altersfreigabe.md` |
| [ ] | App-Datenschutz | `apple/app-datenschutz.md` |
| [ ] | Version 1.0.0 → Werbetext | `apple/texte/<sprache>/promotional_text.txt` |
| [ ] | Version 1.0.0 → Beschreibung | `apple/texte/<sprache>/description.txt` |
| [ ] | Version 1.0.0 → Schlüsselwörter | `apple/texte/<sprache>/keywords.txt` |
| [ ] | Version 1.0.0 → Support-URL, Marketing-URL | `apple/texte/support_url.txt`, `marketing_url.txt` |
| [ ] | Version 1.0.0 → Copyright | `apple/texte/copyright.txt` (**Firmenname von 7GB mit Rechtsform prüfen**) |
| [ ] | Version 1.0.0 → „Neue Funktionen“ | `apple/texte/<sprache>/release_notes.txt` (bei der ersten Version zeigt Apple das Feld noch nicht, ab 1.0.1 Pflicht) |
| [ ] | Version 1.0.0 → iPhone-Screenshots 6,9" | `apple/screenshots/de-DE/01…06.png` (in dieser Reihenfolge). Kleinere iPhones rechnet App Store Connect herunter. Englisch: vorerst die deutschen verwenden oder leer lassen, dann zeigt Apple die der Hauptsprache |
| [ ] | Version 1.0.0 → App-Icon | kommt mit dem Build (`mobile/assets/icon.png`); `apple/grafiken/app-icon-1024.png` nur, falls App Store Connect es einzeln verlangt |
| [ ] | Version 1.0.0 → App-Prüfung: Kontakt (Vorname, Nachname, Telefon, E-Mail), „Anmeldung erforderlich“ **aus**, Notizen | Kontakt: **offen**; Notizen: `apple/pruefhinweise.txt` |
| [ ] | Version 1.0.0 → Build auswählen | nach `eas build` + `eas submit` (siehe unten) |
| [ ] | Freigabe: „Diese Version manuell veröffentlichen“ | – |
| [ ] | Preis: kostenlos; Verfügbarkeit: Länder wählen (Vorschlag: DE, AT, CH, IT, FR, PL, TR – die 7 Länder der App) | – |
| [ ] | Händlerstatus (EU, Konto von 7GB) | **mit 7GB klären** (`mobile/STORE-TEXTE.md`) |

## Checkliste Google Play Console

| Erledigt | Feld in der Play Console | Datei / Wert |
| --- | --- | --- |
| [ ] | App erstellen: Name, Standardsprache **Deutsch (de-DE)**, App, kostenlos | `google/listing/de-DE/title.txt` |
| [ ] | Store-Eintrag → App-Name, Kurzbeschreibung, Vollständige Beschreibung | `google/listing/<sprache>/title.txt`, `short_description.txt`, `full_description.txt` |
| [ ] | Store-Eintrag → App-Symbol | `google/listing/de-DE/images/icon.png` |
| [ ] | Store-Eintrag → Vorstellungsgrafik | `google/listing/de-DE/images/featureGraphic.png` |
| [ ] | Store-Eintrag → Smartphone-Screenshots | `google/listing/de-DE/images/phoneScreenshots/01…06.png` |
| [ ] | Store-Eintrag → Übersetzung Englisch (en-US) hinzufügen | `google/listing/en-US/*.txt` (Grafiken: die deutschen werden verwendet, bis englische da sind) |
| [ ] | Store-Einstellungen → Kategorie **Bücher & Nachschlagewerke**, Website, E-Mail (Pflicht, öffentlich) | `google/listing/website_url.txt`; E-Mail: **offen** |
| [ ] | App-Inhalte → Datenschutzerklärung | `google/listing/privacy_policy_url.txt` |
| [ ] | App-Inhalte → App-Zugriff, Werbung, Einstufung, Zielgruppe, Gesundheits-Apps, weitere Erklärungen | `google/app-inhalte.md` |
| [ ] | App-Inhalte → Datensicherheit | `google/datensicherheit.md` |
| [ ] | Release → Interner Test → AAB hochladen (die **erste** AAB von Hand, danach geht `eas submit`) | nach `eas build` |
| [ ] | Release-Hinweise | `google/listing/<sprache>/changelogs/default.txt` |
| [ ] | Prüfhinweise (falls es ein Feld gibt, sonst unter App-Zugriff) | `google/pruefhinweise.txt` |
| [ ] | Geschlossener Test mit 12 Testern über 14 Tage | gilt laut Google für **private** Konten ab 13.11.2023; ob das Firmenkonto von 7GB betroffen ist, zeigt die Play Console an |
| [ ] | Länder: wie bei Apple | – |
| [ ] | Händlerstatus (EU, Konto von 7GB) | **mit 7GB klären** |

## Version und Build

- **Version 1.0.0** steht in `mobile/app.json`, `package.json`, `package-lock.json` und als Ersatzwert in „Mehr“ (gesetzt mit `node scripts/set-version.mjs 1.0.0 6`).
- **Build-Nummern:** `eas.json` hat `appVersionSource: "remote"` und `autoIncrement: true`. EAS zählt Android-`versionCode` und iOS-`buildNumber` selbst hoch; die Werte in `app.json` (`versionCode` 6, `buildNumber` "1") dienen nur als Startwert ([Expo: App-Versionen](https://docs.expo.dev/build-reference/app-versions/)). Die erste Store-Build-Nummer steht im EAS-Buildprotokoll. Wichtig ist nur, dass sie mit jedem Upload steigt; die Test-APKs (versionCode bis 5) waren nie im Play Store.
- **iPad abgeschaltet:** `supportsTablet` ist jetzt `false`. Die App hat kein Tablet-Layout (nur Hochformat, keine Anpassung an breite Bildschirme). Mit `true` verlangt Apple iPad-Screenshots (13", 2064 × 2752) und prüft die App auch auf dem iPad. Auf iPads ist die App weiterhin installierbar, läuft dort aber im iPhone-Modus.
- **EAS-Profil `production`:** Android `app-bundle` (.aab), iOS `distribution: "store"` (.ipa für App Store Connect), `autoIncrement`, und `EXPO_PUBLIC_API_URL=https://sanusankh.de/api`. Die Serveradresse muss in `eas.json` stehen: `mobile/.env` ist in `.gitignore` und wird deshalb nicht zu EAS hochgeladen. Ohne die Adresse fehlen im Store-Build die Bestatter-Anfragen und die Links zu Impressum und Datenschutz.
- **Bauen (noch nicht ausgeführt):** in `mobile/`: `npm run version:release` ist schon erledigt; dann `npx eas-cli@latest build --platform all --profile production`. Einreichen später: `npx eas-cli@latest submit --platform ios|android --profile production` (iOS braucht dafür die `ascAppId` aus App Store Connect in `eas.json` → `submit.production.ios`).

## Android-Signatur: Upload-Schlüssel sichern

**So funktioniert es:**

1. Beim ersten `eas build --platform android --profile production` fragt EAS, ob es einen Keystore erzeugen soll. Mit „Ja“ erzeugt EAS den Schlüssel und speichert ihn auf den Expo-Servern beim Projekt. Alle späteren Builds nutzen denselben Schlüssel ([Expo: App-Credentials](https://docs.expo.dev/app-signing/app-credentials/)).
2. Google Play nutzt **Play App Signing**: Der EAS-Schlüssel ist nur der **Upload-Schlüssel**. Den eigentlichen App-Signaturschlüssel erzeugt und verwaltet Google beim ersten Upload. Nutzer bekommen die App mit Googles Schlüssel.
3. Geht der Upload-Schlüssel verloren, ist die App **nicht** verloren: Google kann einen neuen Upload-Schlüssel registrieren (Antrag über den Play-Support bzw. die Play Console unter „App-Integrität“, mit einer neuen Zertifikatsdatei). Das dauert; der neue Schlüssel gilt frühestens nach 72 Stunden. Ohne Play App Signing wäre ein verlorener Schlüssel endgültig.

**Sichern (direkt nach dem ersten Android-Build):**

1. In `mobile/`: `npx eas-cli@latest credentials --platform android` → Profil `production` → „credentials.json: Upload/Download credentials between EAS servers and your local json“ → „Download credentials from EAS to credentials.json“.
2. Es entstehen `credentials.json` (Passwörter, Alias) und die Keystore-Datei (`.jks`) im Projektordner. Beide **nie** ins Repository: `*.jks` und `credentials.json` stehen in `mobile/.gitignore`.
3. Beide Dateien in einen Passwort-Manager oder einen verschlüsselten Speicher von 7GB legen, an zwei Orten. Dann lokal löschen.
4. Im Expo-Konto Zwei-Faktor-Anmeldung einschalten. Klären, **wem das Expo-Konto gehört** (7GB oder Dennis). Wer das Konto hat, hat den Upload-Schlüssel.

**iOS:** EAS legt Verteilungszertifikat und Provisioning-Profil im Apple-Konto von 7GB an. Diese lassen sich jederzeit neu erzeugen, ein Verlust ist unkritisch.

## Hochladen per Werkzeug (geprüft, noch nicht benutzt)

- **Apple, EAS Metadata** ([Expo-Doku](https://docs.expo.dev/eas/metadata/)): Beta, nur Apple. `apple/store.config.json` enthält Texte (de-DE, en-US), Kategorien, URLs, Copyright, Altersfreigabe (altes Schema), Prüfkontakt und -notizen. **Nicht** enthalten: Screenshots, App-Datenschutz (beides kann EAS Metadata nicht). Ablauf: Platzhalter im Prüfkontakt (`VORNAME`, `NACHNAME`, E-Mail, Telefon) in `tools/check.mjs` ersetzen, `node store/tools/check.mjs`, Datei nach `mobile/store.config.json` kopieren, in `mobile/` `npx eas-cli@latest metadata:push`. Danach in App Store Connect die Altersfreigabe prüfen (siehe `apple/altersfreigabe.md`).
- **Google, fastlane supply** ([fastlane-Doku](https://docs.fastlane.tools/actions/supply/)): kann Texte, Icon, Vorstellungsgrafik und Screenshots hochladen; `google/listing/` hat schon den Aufbau, den supply erwartet (`<sprache>/title.txt`, `images/phoneScreenshots/`, `changelogs/`). Voraussetzung: Die erste AAB ist von Hand hochgeladen, ein Dienstkonto-Schlüssel für die Play Developer API liegt in `mobile/secrets/` (nicht im Repo), fastlane (Ruby) ist installiert. Befehl: `fastlane supply --package_name app.sanusAnkh.com --metadata_path store/google/listing --json_key mobile/secrets/google-play-service-account.json --skip_upload_aab --skip_upload_apk --validate_only true` (erst prüfen, dann ohne `--validate_only`). Für eine einzige App reicht auch das Kopieren von Hand.

## Screenshots neu erzeugen

Die Store-Screenshots sind echte Aufnahmen vom Android-Gerät (App 0.9.0-test5 und -test6, große Systemschrift, Beispieldaten Erika Mustermann). Kein iPhone und kein Mac vorhanden, deshalb nimmt Apple dieselben Aufnahmen: Sie zeigen nur App-Inhalt, keine Android-Statusleiste oder -Bedienelemente.

1. Screenshots vom Gerät in `raw/android/` legen (für Apple optional eigene in `raw/ios/`; ist der Ordner leer oder fehlt er, nimmt Apple die Android-Aufnahmen).
2. In `tools/frame-raw.mjs` bei `TITLES` je Datei (Teil des Dateinamens) Kennung und Überschrift eintragen. Überschriften aus `mobile/STORE-TEXTE.md`, Wortregeln beachten; das Skript prüft die Verbotsliste.
3. Im Hauptprojekt: `npm install --no-save puppeteer-core`, dann `node store/tools/frame-raw.mjs` (braucht Microsoft Edge). Ergebnis in `entwurf/` (nicht im Repo) mit `entwurf/uebersicht.png` zum Ansehen.
4. Nach Freigabe die Bilder aus `entwurf/apple/de-DE/` nach `apple/screenshots/de-DE/` und aus `entwurf/google/de-DE/` nach `google/listing/de-DE/images/phoneScreenshots/` kopieren (alte vorher löschen), dann `node store/tools/check.mjs`.

Gestaltung: Hintergrund in der App-Farbe #0C495A, Überschrift in Figtree, Screenshot mit abgerundeten Ecken, kein Geräterahmen; die unteren 10 px (Systemleiste) werden abgeschnitten.

Fehlende Motive aus der Beschreibung (für später): Notfallkarte mit QR-Code, Messwerte mit Kurve, Meine Versicherung, Vorsorge. Englische Screenshots: App auf Englisch stellen, neu aufnehmen, Überschriften übersetzen, Ausgabe nach `en-US`.

`tools/store-shots.mjs` (aus der Web-Version) erzeugt weiterhin App-Icon und Vorstellungsgrafik. **Es überschreibt dabei auch die Screenshots** mit Bildern aus der Web-Version; danach die Gerätebilder mit `git checkout -- store/apple/screenshots store/google/listing/de-DE/images/phoneScreenshots` zurückholen.

## Startseite sanusankh.de

Die Startseite (`index.html`, `src/site/landing.css`) nutzt die Farben aus dem Logo des Kunden (`brand/logo.png`: Schwarz, Gold, Grün) und selbst eingebundene Schriften (`public/fonts/`: Figtree für Text, Marcellus für den Schriftzug). Keine Skripte, keine Cookies, nichts von fremden Servern. Impressum, Datenschutz, `/admin` und die Server-Funktionen sind davon nicht berührt.

- **Store-Knöpfe:** in `src/site/stores.json` die Links eintragen. Leer = „Bald im App Store und bei Google Play“.
- **Bilder neu erzeugen:** `npm install --no-save sharp qrcode puppeteer-core axe-core`, dann
  1. nur bei neuen Web-Aufnahmen: `cd mobile && npx expo export --platform web --output-dir <ordner>`, danach `node store/tools/landing-shots.mjs <ordner>` (Notfallkarte, Messwerte, Versicherung, Hausapotheke, Vorsorge nach `raw/web/`),
  2. `node store/tools/site-assets.mjs` (Bilder in AVIF und WebP nach `public/img/`, Favicons, Vorschaubild `public/og-image.png`, QR-Code),
  3. `npm run build && node store/tools/check-site.mjs` (Screenshots bei 375 px und 1440 px, Barrierefreiheit mit axe, fremde Anfragen, Cookies).
- **Symbol:** `brand/symbol.svg` (Ankh mit zwei Blättern, ohne Schriftzug) für Favicon, Fußzeile und Vorschaubild.
- **QR-Code** auf `https://sanusankh.de` für das Anschreiben an Bestatter: `qr-code/sanusankh-de.png` (1200 px) und `.svg`.

## Was noch fehlt und von wem

| Was | Von wem |
| --- | --- |
| Netlify-Zugangsschutz für `sanusankh.de` ausschalten. Bis jetzt (01.12.2026) liefern Webseite, Datenschutzerklärung und API **401**: Datenschutz-URL und Bestatter-Anfragen gehen so nicht | Dennis |
| Impressum und Datenschutzerklärung aus dem Generator einfügen (`impressum/index.html`, `datenschutz/index.html`); Anbieter muss zum Entwicklerkonto passen | Kunde (Angaben), 7GB (Anbieter klären), Dennis (einfügen) |
| Anbieter/Verantwortlicher und Händlerstatus in beiden Stores | **mit 7GB klären** |
| Zugang zu den Entwicklerkonten von 7GB (Apple: Rolle „App-Manager“; Google: Nutzer mit Rechten für die App) | 7GB |
| Copyright-Zeile: Firmenname von 7GB mit Rechtsform | 7GB |
| Kontakt für die App-Prüfung (Name, Telefon, E-Mail) und öffentliche Kontakt-E-Mail im Play Store | Kunde / 7GB |
| Löschfrist der Vermittlungen (12 Monate) bestätigen | Kunde |
| Brevo: Aufbewahrung der Versandprotokolle einstellen | Dennis |
| Test-Bestatter anlegen (`test-bestatter.md`) | Dennis |
| Expo-Konto: Eigentümer klären, Zwei-Faktor-Anmeldung, Upload-Schlüssel nach dem ersten Build sichern | Dennis + 7GB |
| Store-Builds (`eas build --profile production`) und Einreichen | Dennis, erst nach Freigabe |
| Google: Dienstkonto für `eas submit` / fastlane (optional) | 7GB |
| Englische Screenshots | später |
| Demo-/Testdaten aus Netlify Blobs vor dem Livegang entfernen (`mobile/OFFENE-PUNKTE.md`, Abschnitt 0) | Dennis |
