# Angaben für Impressum und Datenschutzerklärung

Impressum und Datenschutzerklärung stehen seit dem 14.12.2026 als Entwurf in `impressum/index.html` und `datenschutz/index.html`, geschrieben nach dieser Liste. Gelb markierte Stellen (`class="todo"`) sind Angaben, die der Kunde noch liefern bzw. bestätigen muss. Eine anwaltliche Prüfung ist nicht eingeplant; ein Generator kann zum Abgleich dienen. Diese Liste enthält alles, was ein Generator abfragt, und beschreibt, welche Daten in SanusAnkh wohin fließen. Den erzeugten Text dann in `impressum/index.html` bzw. `datenschutz/index.html` im Hauptprojekt einfügen (Stelle ist markiert). Die Datenschutzerklärung gilt für die App (Android und iOS) **und** die Webseite. Die Adresse `https://<domain>/datenschutz/` wird in App Store Connect und in der Google Play Console als Datenschutz-URL eingetragen.

Generatoren, zum Beispiel:

- [eRecht24](https://www.e-recht24.de/): Generator für Impressum und Datenschutzerklärung.
- [Datenschutz-Generator von Dr. Schwenke](https://datenschutz-generator.de/): laut Anbieter kostenlos bis 5.000 € Jahresumsatz, darüber Premium-Lizenz.

Vor der Wahl prüfen, ob die Lizenz die gewerbliche Nutzung **und Apps** abdeckt.

## 1. Angaben zum Anbieter (vom Kunden zu liefern)

| Angabe | Wofür |
| --- | --- |
| Name bzw. Firma mit Rechtsform | Impressum, Verantwortlicher |
| Ladungsfähige Anschrift (kein Postfach) | Impressum, Verantwortlicher |
| Vertretungsberechtigte Person(en), z. B. Geschäftsführer | Impressum |
| E-Mail-Adresse und Telefonnummer | Impressum, Kontakt für Datenschutzanfragen |
| Umsatzsteuer-ID oder Wirtschafts-ID, falls vorhanden | Impressum |
| Handelsregister mit Registergericht und Nummer, falls eingetragen | Impressum |
| Inhaltlich verantwortliche Person nach § 18 Abs. 2 MStV (Name, Anschrift) | Impressum |
| Datenschutzbeauftragter, nur falls einer bestellt ist | Datenschutzerklärung |
| Zuständige Datenschutz-Aufsichtsbehörde (nach Sitz des Anbieters) | Datenschutzerklärung, Beschwerderecht |
| Teilnahme an Verbraucherstreitbeilegung: ja/nein | Impressum |
| Speicherdauer der Vermittlungsdaten (siehe Abschnitt 3): **12 Monate nach der letzten Statusänderung, dann automatische Löschung.** **Vom Kunden zu bestätigen**. Ohne Provision gibt es keine Abrechnungsunterlagen; Aufbewahrungspflichten werden erst mit einer Provision relevant. **Stand des Codes (28.11.2026):** Name, E-Mail, Telefon, Wunschtermin, Nachricht und Bestattungswünsche werden nicht in Netlify Blobs gespeichert, sondern nur an Brevo bzw. den Webhook des Bestatters weitergereicht (Sekunden im Arbeitsspeicher der Server-Funktion). Gespeichert wird nur die Vermittlung: Code, Bestatter, Leistung, Land, Datum, Statusverlauf, Rabatt, Auftragswert, Abrechnungsstatus, interne Notiz und der Hash des Rückzugsschlüssels. Eine tägliche Funktion löscht abgelaufene Vermittlungen. Vorher übernimmt sie nur die Anzahl je Monat, Bestatter, Leistung und letztem Status in eine Statistik ohne Code, Notiz, Auftragswert und Zeitpunkt; diese Anzahlen bleiben ohne Frist. Auf Antrag lässt sich eine einzelne Vermittlung in der Admin-Ansicht löschen (dafür wird der Code gebraucht). | Datenschutzerklärung |
| E-Mail-Adresse für Löschanträge. Die App verweist im Dialog „Alle Daten auf diesem Gerät löschen“ für verschickte Anfragen auf die Kontaktadresse im Impressum. | Impressum |

## 2. Eingesetzte Dienste

| Dienst | Anbieter, Sitz | Wofür | Welche Daten | Rolle |
| --- | --- | --- | --- | --- |
| **Netlify** | Netlify, Inc., USA | Hosting der Webseite, Server-Funktionen (Bestatter-Liste, Anfragen, Admin), Speicher (Netlify Blobs) | IP-Adresse und technische Zugriffsdaten (Server-Logs); Inhalte der Anfragen auf dem Weg zum Bestatter; gespeicherte Vermittlungsdaten (Abschnitt 3) | Auftragsverarbeiter, Übermittlung in die USA |
| **Brevo** | Brevo (Sendinblue SAS), Frankreich | Versand der E-Mails an Bestatter und Nutzer | Name, E-Mail, ggf. Telefon, Wunschtermin, Nachricht, ggf. Bestattungswünsche, Rabattcode. Versandprotokolle laut Brevo-Hilfe ohne eigene Regel unbegrenzt, einstellbar auf 1 bis 24 Monate; Mail-Vorschauen laut Brevo-Hilfe standardmäßig nicht gespeichert ([Aufbewahrung einstellen](https://help.brevo.com/hc/en-us/articles/4415743225746-Configure-a-custom-retention-period-for-your-transactional-logs-and-email-previews), [Protokolle und Vorschauen verwalten](https://help.brevo.com/hc/en-us/articles/360021533839-Manage-your-transactional-logs-and-email-previews)). **Offen:** Frist im Brevo-Konto einstellen und hier eintragen | Auftragsverarbeiter |
| **OpenStreetMap Foundation** | OSMF, Vereinigtes Königreich | Karten (tile.openstreetmap.org), Suche nach Apotheken und Kliniken (Overpass-API), Ortssuche für Bestatter (Nominatim) | IP-Adresse; Standort-Koordinaten (nur nach Freigabe, nur für die Suche); eingegebener Ort bzw. eingegebene Postleitzahl | eigener Verantwortlicher ([Datenschutzerklärung der OSMF](https://osmfoundation.org/wiki/Privacy_Policy)) |
| **Apple App Store / Google Play** | Apple Inc. / Google Ireland Ltd. | Bereitstellung und Updates der App | Store-Konto, Download, ggf. Absturzberichte (wenn der Nutzer sie freigibt) | eigene Verantwortliche |
| **Gerätesicherung** (iCloud-Backup / Android-Sicherung im Google-Konto) | Apple / Google | Sicherung der App-Daten durch das Betriebssystem, nur wenn der Nutzer sie eingeschaltet hat | lokal gespeicherte App-Daten: Notfallpass (inkl. Gesundheitsdaten und Versicherungsangaben), Hausapotheke (mit eigenen Einträgen und Fotos), Vorsorge-Angaben, eigene Anfragen, Messwerte. Fotos und PDF-Dateien von Medikationsplan, Patientenverfügung und Versicherungskarte: unter iOS im iCloud-Backup, unter Android **nicht** in der Google-Sicherung (nur bei direkter Übertragung von Gerät zu Gerät, ab Android 9) | eigene Verantwortliche; SanusAnkh hat keinen Zugriff (siehe unten „Gerätesicherung“) |
| **Bestatter, die über die App angefragt werden können** | jeweiliger Bestatter | Bearbeitung der Anfrage | Anfrage-Daten (siehe Brevo), per E-Mail und ggf. Webhook | eigener Verantwortlicher (bei der Zustimmung zur Listung festhalten; mit Provision im Kooperationsvertrag) |

**Ohne Datenübermittlung:**

- KI: In Version 1 ist der KI-Assistent ausgeblendet und App-Inhalte werden nicht automatisch übersetzt (`src/lib/features.js`). Es geht nichts an Anthropic oder einen anderen KI-Anbieter. Inhalte wie Vorsorge-Texte erscheinen in anderen Sprachen im deutschen Original mit Hinweis.

- Tracking, Werbe- und Analyse-Dienste.
- Konten.
- Push-Dienst und Firebase: Erinnerungen sind lokale Mitteilungen auf dem Gerät; kein Push-Token, kein Firebase-Projekt (die von Expo mitgelieferte Firebase-Bibliothek wird ohne `google-services.json` nicht gestartet).
- Externe Schriften: in der App mitgeliefert; die Webseite lädt Figtree und Marcellus vom eigenen Server (`public/fonts/`), nicht von Google Fonts.
- Expo: nur zum Bauen der App, die App sendet zur Laufzeit nichts an Expo.

**Externe Links** öffnen sich im Browser. Ab dann gelten die Datenschutzhinweise der jeweiligen Betreiber:

- DRK, Johanniter, Malteser
- Verbraucherzentrale
- Bundesministerium der Justiz
- Notdienstsuche der Apotheken
- Karten-App für Routen

## 3. Datenflüsse je Funktion

| Funktion | Was passiert | Bleibt auf dem Gerät | Geht an … |
| --- | --- | --- | --- |
| Notruf und Nummern | Antippen öffnet die Telefon-App | – | niemanden (Anruf läuft über den Mobilfunkanbieter) |
| Warnzeichen, Erste-Hilfe-Themen | feste Liste, Links zu Hilfsorganisationen | – | beim Antippen eines Links: Website der Organisation |
| Apotheken- und Kliniksuche | nur nach Standortfreigabe | Standort wird nicht gespeichert | Koordinaten → OSM Overpass; Kartenkacheln → OSM |
| Notfallpass | Rolle des Profils (Ich, Ehe- oder Lebenspartner(in), Kind, weitere Person); Angaben inkl. Gesundheitsdaten (auch Implantate, z. B. Herzschrittmacher mit Hersteller und Modell), Patientenverfügung (Ort, Vollmacht), Bestattungswünsche; optional Medikationsplan und Patientenverfügung als Fotos (mehrere Seiten) oder PDF aus Kamera, Fotoauswahl oder Dateiauswahl | **ja** (und ggf. Gerätesicherung), Dateien im privaten App-Ordner | niemanden; nur wenn der Nutzer selbst „Als Text teilen“ wählt (der Text enthält keine Dateien). Die App liest die Dateien nicht aus und wertet sie nicht aus. Ein PDF öffnet sie nur auf Tippen in einer Anzeige-App des Geräts (Android) bzw. im Teilen-Menü des Systems (iOS). |
| Meine Versicherung (je Notfallpass-Profil) | gesetzlich/privat, Name der Krankenkasse bzw. Versicherung, Versichertennummer, Tarif (nur privat), Servicetelefon, Notiz; optional die Karte als Fotos oder PDF (bis 4 Seiten, z. B. Vorder- und Rückseite) aus Kamera, Fotoauswahl oder Dateiauswahl | **ja** (und ggf. Gerätesicherung), Dateien im privaten App-Ordner | niemanden. Im Vollbild-Notfallpass und im geteilten Text nur, wenn „Im Vollbild-Notfallpass anzeigen“ eingeschaltet ist (Standard: an), die Notiz nie. Teilen nur per eigenem Klick. |
| Hausapotheke | Checkliste, Ablaufdaten, lokale Erinnerungen; eigene Einträge (Name, Menge oder Notiz, Ablaufdatum, optional bis 2 Fotos der Packung aus Kamera oder Fotoauswahl) | ja (und ggf. Gerätesicherung), Fotos im privaten App-Ordner | niemanden. Die Erinnerung zu eigenen Einträgen nennt den Namen nicht (Sperrbildschirm). |
| Messwerte-Tagebuch | Blutdruck (systolisch, diastolisch, optional Puls), Blutzucker (Wert, Einheit, optional „nüchtern/nach dem Essen“), Datum, Uhrzeit, Notiz; optional Name für den Ausdruck; optional tägliche lokale Erinnerung | **ja** (und ggf. Gerätesicherung) | niemanden, auch nicht an Netlify. Die App bewertet die Werte nicht. |
| Notfallkarte drucken (Karte oder A4-Blatt) | Auswahl der Angaben aus dem Notfallpass, optional QR-Code mit genau diesen Angaben als Text (kein Link) | – (PDF zum Teilen im Cache-Ordner, beim nächsten Export und bei „Alle Daten löschen“ entfernt) | nur an den Drucker bzw. Empfänger, den der Nutzer selbst im System-Dialog wählt |
| Verweise auf 116117 und die E-Rezept-App | nur in Deutschland | – | beim Antippen: Website der KBV bzw. der gematik oder der Store-Eintrag; die App überträgt dabei keine Daten |
| Messwerte als PDF teilen | PDF entsteht auf dem Gerät (Cache-Ordner, nicht in der Gerätesicherung), wird beim nächsten Export und beim Löschen aller Messwerte entfernt | – | nur an den Empfänger, den der Nutzer selbst im Teilen-Menü des Handys wählt (z. B. E-Mail an die Arztpraxis) |
| Bestatter suchen | Ort/PLZ oder Standort | – | Ort/PLZ und Land → OSM Nominatim; Land → Netlify (Partnerliste) |
| Anfrage an einen Bestatter | Formular, Einwilligung per Checkbox (nicht vorausgewählt), Bestattungswünsche nur per eigenem Klick | „Meine Anfragen“ (Code, Bestatter, Leistung, Datum) | Anfrage-Daten → Netlify → Brevo (E-Mail an Bestatter und Bestätigung an den Nutzer) und ggf. Webhook an den Bestatter. Auf dem Server gespeichert nur: Code, Bestatter, Leistung, Datum, Status, Auftragswert; Provision nur bei Bestattern mit Provisionsvereinbarung (derzeit keiner). Name, E-Mail, Telefon und Nachricht werden nicht gespeichert. **Speicherdauer:** Vermittlung in Netlify Blobs 12 Monate nach der letzten Statusänderung (**Vom Kunden zu bestätigen**), danach nur anonyme Anzahlen; Kontaktdaten beim Bestatter (eigener Verantwortlicher) und in den Versandprotokollen von Brevo (Frist im Brevo-Konto einzustellen, offen). |
| Missbrauchsschutz | höchstens 5 Anfragen pro Stunde | – | täglich wechselnder, nicht umkehrbarer Wert aus der IP-Adresse (die IP selbst wird nicht gespeichert); läuft nach 1 Stunde ab und wird beim nächsten Zählen bzw. Aufruf der Admin-Ansicht gelöscht |
| Anfrage zurückziehen | Code + Geräteschlüssel | – | Netlify (Status „storniert“), E-Mail an den Bestatter über Brevo |
| Admin-Ansicht (nur Betreiber) | Login mit Passwort | – | technisch notwendiges Sitzungs-Cookie, nur unter `/admin` |
| Webseite | Impressum, Datenschutz, App-Beschreibung | – | Server-Logs bei Netlify (IP); keine Cookies, keine Skripte, keine externen Schriften |
| Alle Daten auf diesem Gerät löschen | Einstellungen, mit Rückfrage | löscht Notfallpass-Profile mit Versicherung und allen Fotos und PDF-Dateien (auch Zwischenkopien der Auswahl-Dialoge), Hausapotheke mit eigenen Einträgen und deren Fotos, Messwerte, PDFs, „Meine Anfragen“, zwischengespeicherte Bestatter-Liste und alle geplanten Erinnerungen; Sprache, Land, Taxi-Nummer bleiben | erreicht weder Server noch Bestatter: Der Dialog sagt das und nennt den Weg über die Kontaktadresse im Impressum; vorhandene Anfrage-Codes werden zum Notieren angezeigt |

**Berechtigungen der App:**

- Standort: nur auf Anfrage, für die Suche.
- Kamera: nur wenn der Nutzer Medikationsplan, Patientenverfügung, Versicherungskarte oder eine Packung der Hausapotheke fotografiert. Fotos: über die Fotoauswahl des Systems, ohne Leseberechtigung für die Mediathek. Dateien (PDF oder Bild): über die Dateiauswahl des Systems, ohne Speicher-Berechtigung. Die gewählte Datei wird in den privaten App-Ordner kopiert, die Zwischenkopie gelöscht; sie bleibt auf dem Gerät. Neue Berechtigungen gibt es dadurch nicht.
- Mitteilungen: Ablauf-Erinnerungen der Hausapotheke und, falls eingeschaltet, die tägliche Erinnerung des Messwerte-Tagebuchs. Beides sind lokale Mitteilungen ohne Server.

**Besondere Kategorien (Art. 9 DSGVO):**

- Der Notfallpass enthält Gesundheitsdaten. Er liegt auf dem Gerät und ggf. in der Gerätesicherung des Nutzers, nicht bei SanusAnkh.
- Die Werte im Messwerte-Tagebuch sind Gesundheitsdaten. Sie liegen ebenfalls nur auf dem Gerät und ggf. in der Gerätesicherung. Ein PDF geht nur per eigenem Klick an einen selbst gewählten Empfänger. Löschen: in der App unter „Mehr & Einstellungen“ → „Alle Messwerte löschen“ oder „Alle Daten auf diesem Gerät löschen“, einzelne Einträge beim Bearbeiten.
- Eigene Einträge der Hausapotheke können Gesundheitsdaten sein (z. B. ein Medikamentenname). Sie liegen nur auf dem Gerät und ggf. in der Gerätesicherung. Die App macht keine Vorschläge, bildet keine Kategorien und gibt keine Hinweise zu Anwendung, Dosierung oder Wechselwirkungen (kein Medizinprodukt); fester Hinweis: „Fragen zu deinen Medikamenten besprich mit deiner Apotheke oder deinem Arzt.“ Löschen: im Eintrag oder über „Alle Daten auf diesem Gerät löschen“.
- Die Rolle eines Profils (z. B. „Kind“) ist eine Angabe über die Familienbeziehung. Sie liegt nur auf dem Gerät und steuert, von wem die Kasse übernommen werden kann (Kind von Ich/Partner, Partner gegenseitig).
- Medikationsplan und Patientenverfügung als Fotos oder PDF sind Gesundheitsdaten (Art. 9 DSGVO). Sie liegen nur auf dem Gerät und unter iOS ggf. im iCloud-Backup (unter Android nicht in der Google-Sicherung); die App liest sie nicht aus. Fotos werden beim Übernehmen verkleinert und ohne Metadaten (z. B. Aufnahmeort) gespeichert. Löschen: einzelne Seiten im Profil, mit dem Profil oder über „Alle Daten auf diesem Gerät löschen“.
- Versicherungsangaben (gesetzlich/privat, Kasse, Versichertennummer, Fotos bzw. PDF der Karte) gehören im Zusammenhang mit dem Notfallpass zu den Gesundheitsdaten im weiteren Sinn. Sie liegen auf dem Gerät und ggf. in der Gerätesicherung. Löschen: auf der Seite „Meine Versicherung“, mit dem Profil oder über „Alle Daten auf diesem Gerät löschen“.
- Bestattungswünsche können religiöse Überzeugungen enthalten. Sie gehen nur an den Bestatter, wenn der Nutzer sie selbst an eine Anfrage anhängt. Die Rechtsgrundlage dafür ist die Einwilligung per Checkbox.

**Gerätesicherung:** Die automatische Sicherung von Android und iOS bleibt bewusst eingeschaltet, damit Notfallpass (mit Versicherungsangaben), Hausapotheke und Messwerte beim Handywechsel erhalten bleiben.

- Android legt die App-Daten in einem privaten Ordner im Google-Konto des Nutzers ab. Ab Android 9 mit Displaysperre sind sie Ende-zu-Ende-verschlüsselt ([Android-Doku „Auto Backup“](https://developer.android.com/identity/data/autobackup)).
- iOS nimmt die App-Daten in das iCloud-Backup des Nutzers auf, wenn es eingeschaltet ist – auch die Dokumente (Fotos und PDF-Dateien).
- **Ausnahme Android (seit 0.9.0-test3):** Die Dokumente (Medikationsplan, Patientenverfügung, Versicherungskarte; Ordner `dokumente/`) nimmt die App aus der Sicherung im Google-Konto aus, weil Android höchstens 25 MB je App sichert und sonst gar nichts. Bei der direkten Übertragung auf ein neues Handy (Kabel/WLAN) kommen sie ab Android 9 mit, unter Android 7 und 8 nicht. Die App nennt das unter den Dokumenten. Regeln: `plugins/withBackupRules.js`.
- SanusAnkh hat auf beide Sicherungen keinen Zugriff.

In allen Texten (App, Store, Datenschutzerklärung) heißt es deshalb nicht „nur auf dem Gerät“, sondern sinngemäß: „Die Werte liegen auf deinem Gerät und, falls du das eingeschaltet hast, in der Sicherung deines Google- bzw. Apple-Kontos. An SanusAnkh werden sie nicht übertragen.“

Der Abschnitt „Daten auf deinem Gerät“ in `datenschutz/index.html` steht außerhalb des Generator-Bereichs und bleibt beim Einfügen des Generator-Texts erhalten. Der Generator-Text darf ihm nicht widersprechen, zum Beispiel nicht von Tracking oder einem Push-Dienst sprechen.

## 4. Standardverträge zur Auftragsverarbeitung (AVV/DPA)

| Anbieter | Wo der Vertrag liegt | Hinweis |
| --- | --- | --- |
| **Netlify** | [Netlify DPA (PDF)](https://www.netlify.com/pdf/netlify-dpa.pdf), Überblick: [netlify.com/gdpr-ccpa](https://www.netlify.com/gdpr-ccpa/), [Trust Center](https://www.netlify.com/trust-center/) | Laut Netlify per Verweis Teil der Nutzungsbedingungen, gilt also mit dem Konto. Enthält Standardvertragsklauseln für die Übermittlung in die USA. PDF herunterladen und ablegen. |
| **Brevo** | Am Ende der [Allgemeinen Nutzungsbedingungen](https://www.brevo.com/legal/termsofuse/) (Abschnitt zur Datenverarbeitung); Hilfeartikel „Where can I find the Data Processing Agreement (DPA)?“ im [Brevo Help Center](https://help.brevo.com/hc/en-us/articles/15403782599570) | Gilt mit dem Konto. Aktuelle Fassung beim Anlegen des Kontos speichern. |

**Nicht in Version 1:** Anthropic (KI-Assistent und Übersetzung). Kommt der Assistent per Update, diese Zeilen wieder aufnehmen:

- Dienste: | **Anthropic** (KI) | Anthropic Ireland, Limited (Vertragspartner für EU-Kunden); Verarbeitung durch Anthropic, PBC, USA | KI-Assistent und Übersetzung von App-Inhalten | Text der Frage, Sprache, gewähltes Land; zu übersetzende App-Texte (keine Personendaten) | Auftragsverarbeiter, Übermittlung in die USA möglich |
- Datenflüsse: | KI-Assistent | Frage eintippen und senden | – | Frage, Sprache, Land → Netlify → Anthropic. Es wird nichts gespeichert. |
- Datenflüsse: | Übersetzung von App-Inhalten (Vorsorge-Texte, Leistungen der Bestatter) | bei Sprache ≠ Deutsch | Übersetzung nur im Arbeitsspeicher | App-Texte → Netlify → Anthropic (keine Personendaten) |
- Auftragsverarbeitung: | **Anthropic** | [Data Processing Addendum](https://www.anthropic.com/legal/data-processing-addendum), per Verweis Teil der [Commercial Terms](https://www.anthropic.com/legal/commercial-terms) | Gilt für die API-Nutzung mit dem Konto. Für Kunden aus dem EWR ist laut den Commercial Terms Anthropic Ireland, Limited Vertragspartner. Laut Anthropic werden API-Inhalte nicht zum Training genutzt. |

Alle Links wurden am 29.10.2026 aufgerufen (die Brevo-Hilfeseite blockiert automatische Abrufe, die Nutzungsbedingungen waren erreichbar). Vor dem Start die jeweils aktuelle Fassung herunterladen und zu den Unterlagen nehmen.
