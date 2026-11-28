# Store-Texte (Entwurf, Deutsch und Englisch)

Entwurf für App Store und Google Play, Stand Version 1. Die Texte beschreiben die App so, wie sie ist: Sie sammelt Nummern, Anlaufstellen und Informationen. Sie gibt keine individuellen Empfehlungen.

**Version 1:** alles kostenlos, keine Werbung, kein Abo, keine Einnahmen. Der KI-Assistent ist in Version 1 ausgeblendet (`src/lib/features.js`) und kommt später per Update. Bis dahin taucht er in keinem Store-Text, Screenshot oder Datenschutzformular auf. Die Bestatter-Anfragen sind in Version 1 enthalten.

**Wortwahl:** In Store-Texten, Screenshots und Werbung bitte nie verwenden: Symptom-Check, Einschätzung, Diagnose, Dringlichkeit. Ebenfalls vermeiden: „erkennt“, „prüft deine Beschwerden“, „sagt dir, was du hast“, „Gesundheitslotse“. Solche Begriffe würden eine medizinische Zweckbestimmung nahelegen.

**Für das Messwerte-Tagebuch zusätzlich nie verwenden:** Überwachung, Auswertung, Kontrolle („Blutdruck-Kontrolle“, „Blutzucker im Griff“), Analyse, Monitoring, Grenzwert, Zielwert, Normalwert, Trend, „zu hoch“/„zu niedrig“, „Werte im Blick behalten“. Ebenfalls nicht: Medikamente, Insulin, Therapie, Diabetes-Management. Erlaubt sind Wörter, die nur das Aufschreiben beschreiben: eintragen, Tagebuch, Liste, Kurve, PDF, mit dem Arzt besprechen. Screenshots zeigen keine Werte, die nach „auffällig“ aussehen könnten. Neutrale Beispielwerte nehmen und die Kurve ohne Kommentar zeigen.

**Für „Meine Versicherung“ zusätzlich:** Die Funktion heißt nur „Meine Versicherung“. Nie „digitale Versicherungskarte“, „digitale Gesundheitskarte“ oder „eGK“ als Name verwenden, nicht behaupten, die App ersetze die Karte, und keine Jahreszahlen dazu nennen, ab wann die GesundheitsID die Karte ersetzt. Richtig ist: eine Kopie der eigenen Angaben für den Notfall. Screenshots nur mit erfundener Kasse und Beispielnummer, kein Foto einer echten Karte.

## App Store (Apple)

| Feld | Text | Länge / Grenze |
| --- | --- | --- |
| Name | SanusAnkh – Notruf & Vorsorge | 29 / 30 |
| Untertitel | Notfallpass & Messwerte | 23 / 30 |
| Werbetext | Notrufnummern mit einem Tipp, Apotheken und Kliniken in der Nähe, dein Notfallpass auf dem Gerät und Erste-Hilfe-Wissen anerkannter Hilfsorganisationen. | 152 / 170 |
| Schlüsselwörter | 112,Erste Hilfe,Apotheke,Notdienst,Patientenverfügung,Bestatter,Hausapotheke,Blutdruck,Notfalldose (ohne Wörter aus Name und Untertitel, Apple wertet sie gemeinsam aus) | 98 / 100 |
| Kategorie | Primär: Gesundheit & Fitness, sekundär: Nachschlagewerke (nicht „Medizin“, das legt eine medizinische Zweckbestimmung nahe) | – |
| Datenschutz-URL | `https://sanusankh.de/datenschutz/` | – |
| Support-URL | `https://sanusankh.de/` (dort steht die Kontaktadresse im Impressum) | – |

## Google Play

| Feld | Text | Länge / Grenze |
| --- | --- | --- |
| App-Name | SanusAnkh – Notruf & Vorsorge | 29 / 30 |
| Kurzbeschreibung | Notruf 112, Vorsorge, Hausapotheke und Tagebuch für Blutdruck & Blutzucker | 74 / 80 |
| Kategorie | Bücher & Nachschlagewerke (nicht „Medizin“) | – |
| Datenschutzerklärung | `https://sanusankh.de/datenschutz/` | – |
| Website | `https://sanusankh.de/` | – |

## Beschreibung (für beide Stores)

> SanusAnkh bündelt, was im Ernstfall und bei der Vorsorge wichtig ist – übersichtlich, in 9 Sprachen und ohne Konto.
>
> **Notruf mit einem Tipp**
> Den Notruf 112 und weitere wichtige Nummern rufst du direkt aus der App an: ärztlicher Bereitschaftsdienst, Giftnotruf, Polizei, Feuerwehr und Krisentelefone. Die Nummern passen zu deinem Land.
>
> **Wann 112 anrufen?**
> Eine allgemeine Übersicht von Warnzeichen, bei denen man sofort den Notruf wählt – für alle gleich und auch ohne Internet verfügbar.
>
> **Erste-Hilfe-Wissen von Hilfsorganisationen**
> Zu 18 Themen, von Wiederbelebung bis Unterkühlung, führt dich SanusAnkh direkt zu den Informationen des Deutschen Roten Kreuzes, der Johanniter und der Malteser. SanusAnkh ist nicht mit diesen Organisationen verbunden.
>
> **Apotheken und Kliniken in der Nähe**
> Finde Apotheken, Notdienst-Apotheken und Kliniken auf der Karte und starte die Route in deiner Karten-App. Dein Standort wird nur für die Suche genutzt und nicht gespeichert.
>
> **Notfallpass**
> Halte wichtige Angaben für Rettungskräfte bereit – für dich, deine Partnerin oder deinen Partner, deine Kinder und weitere Personen, um die du dich kümmerst. Zum Beispiel Kontaktpersonen, Allergien, Implantate wie einen Herzschrittmacher und Hinweise zu deiner Patientenverfügung. Den Medikationsplan vom Arzt und die Patientenverfügung kannst du als Fotos (auch mehrere Seiten) oder PDF hinzufügen und im Notfall groß zeigen. Der Notfallpass wird auf deinem Gerät gespeichert, nicht bei SanusAnkh.
>
> **Notfallkarte zum Ausdrucken**
> Drucke aus deinem Notfallpass eine Karte fürs Portemonnaie oder ein A4-Blatt für die Notfalldose. Du wählst selbst, welche Angaben draufstehen. Auf Wunsch mit QR-Code, der genau diese Angaben als Text enthält – ohne Link und ohne Internet.
>
> **Hilfe, wenn die Praxis zu ist**
> Verweise auf den Patientenservice 116117 mit dem Patienten-Navi und auf die kostenlose E-Rezept-App der gematik.
>
> **Meine Versicherung**
> Trage für dich und deine Familie Krankenkasse bzw. Versicherung, Versichertennummer und Servicetelefon ein, auf Wunsch mit Fotos oder PDF der Karte. Das ist eine Kopie für den Notfall; als Nachweis beim Arzt gilt deine Versicherungskarte oder das, was deine Krankenkasse bzw. Versicherung dafür vorsieht. Dazu eine kurze Erklärung, was die GesundheitsID ist.
>
> **Hausapotheke**
> Eine Checkliste für Verbandsmaterial und Hilfsmittel mit Erinnerung an Ablaufdaten. Dazu eigene Einträge: Name, Menge oder Notiz, Ablaufdatum und auf Wunsch ein Foto der Packung – nur das, was du selbst einträgst. Fragen zu deinen Medikamenten besprichst du mit deiner Apotheke oder deinem Arzt.
>
> **Messwerte-Tagebuch**
> Trage Blutdruck und Blutzucker mit Datum, Uhrzeit und Notiz ein. Sieh die Einträge als Liste und als einfache Kurve über 7, 30 oder 90 Tage und teile sie als PDF mit deiner Arztpraxis. Auf Wunsch erinnert dich die App täglich ans Eintragen. Das Tagebuch speichert nur deine Werte; besprich sie mit deinem Arzt.
>
> **Vorsorge**
> Informationen zu Patientenverfügung, Vorsorgevollmacht und Bestattung, Bestatter in deiner Nähe und neutrale Informationen zur Sterbegeldversicherung. Bei ausgewählten Bestattern kannst du direkt eine Anfrage stellen, teils mit Rabatt.
>
> **Deine Daten bleiben bei dir**
> Kein Konto, kein Tracking, keine Werbung. Notfallpass, Versicherungsangaben, Vorsorge-Angaben, Hausapotheke und Messwerte liegen auf deinem Gerät und, falls du das eingeschaltet hast, in der Sicherung deines Google- bzw. Apple-Kontos. Fotos und PDFs von Medikationsplan, Patientenverfügung und Versicherungskarte nimmt Android nicht in die Google-Sicherung auf, sondern nur bei der direkten Übertragung auf ein neues Handy mit. An SanusAnkh werden deine Daten nicht übertragen.
>
> **Sprachen:** Deutsch, Englisch, Türkisch, Arabisch, Russisch, Ukrainisch, Polnisch, Italienisch, Französisch. Einige Informationstexte (z. B. zur Vorsorge) gibt es vorerst nur auf Deutsch.
>
> **Wichtig:** SanusAnkh ist kein Medizinprodukt und ersetzt keine ärztliche Beratung. Bei Lebensgefahr immer sofort 112 anrufen.

**Länge (27.11.2026):** 3.968 / 4.000 Zeichen (Apple und Google), gezählt als reiner Text ohne Markdown, mit Zeilenumbrüchen. Für weitere Sätze vorher an anderer Stelle kürzen.

Version 1 hat keine Provisionsvereinbarung. Erst wenn es eine gibt, den Satz ergänzen (dafür vorher kürzen, sonst über 4.000): „Beauftragst du einen Partner-Bestatter, erhält SanusAnkh von ihm eine Provision – du zahlst dadurch nicht mehr.“

## English (App Store and Google Play)

Same content as the German listing, for the English store pages (en-GB and en-US). Word rules apply in English too: never use symptom checker, assessment, diagnosis, urgency, triage; for the diary never use monitoring, tracking of values, control, analysis, target, limit or normal range, trend, "too high"/"too low", medication, insulin, therapy, diabetes management. For "My insurance" never use "digital insurance card" or "eGK".

| Field | Text | Length / limit |
| --- | --- | --- |
| Name (both stores) | SanusAnkh – Emergency & Care | 28 / 30 |
| Subtitle (Apple) | Emergency card & readings | 25 / 30 |
| Promotional text (Apple) | Emergency numbers in one tap, pharmacies and hospitals nearby, your emergency card on your device and first-aid know-how from recognised aid organisations. | 155 / 170 |
| Keywords (Apple) | 112,first aid,pharmacy,on-duty,advance directive,funeral,first aid kit,blood pressure,ICE,wallet | 96 / 100 |
| Short description (Google) | Call 112, emergency card, first-aid kit and a blood pressure & sugar diary | 74 / 80 |
| Category | Apple: Health & Fitness (secondary: Reference). Google: Books & Reference. Not "Medical". | – |
| Privacy policy / website | `https://sanusankh.de/datenschutz/`, `https://sanusankh.de/` | – |

> SanusAnkh brings together what matters in an emergency and when planning ahead – clearly laid out, in 9 languages and without an account.
>
> **Emergency calls in one tap**
> Call 112 and other important numbers straight from the app: out-of-hours medical service, poison control, police, fire service and crisis lines. The numbers match your country.
>
> **When to call 112?**
> A general overview of warning signs that mean you should call the emergency number right away – the same for everyone and available offline.
>
> **First-aid know-how from aid organisations**
> For 18 topics, from resuscitation to hypothermia, SanusAnkh takes you straight to the information of the German Red Cross, the Johanniter and the Malteser. SanusAnkh is not affiliated with these organisations.
>
> **Pharmacies and hospitals nearby**
> Find pharmacies, on-duty pharmacies and hospitals on the map and start the route in your maps app. Your location is only used for the search and is not stored.
>
> **Emergency card**
> Keep important details ready for paramedics – for yourself, your partner, your children and other people you care for. For example emergency contacts, allergies, implants such as a pacemaker and notes on your advance directive. Add your medication plan from your doctor and your advance directive as photos (several pages, too) or PDF and show them full screen in an emergency. The emergency card is stored on your device, not with SanusAnkh.
>
> **Printable emergency card**
> Print a wallet card or an A4 sheet for your emergency box from your emergency card. You choose which details appear on it. Optionally with a QR code that contains exactly these details as text – no link, no internet needed.
>
> **Help when the surgery is closed**
> Links to the German patient service 116117 with its Patienten-Navi and to the free e-prescription app of gematik.
>
> **My insurance**
> Enter your health insurer, insurance number and service phone for yourself and your family, optionally with photos or a PDF of the card. This is a copy for emergencies; at the doctor's, your insurance card or whatever your insurer provides for this counts as proof. Plus a short explanation of what the GesundheitsID is.
>
> **First-aid kit**
> A checklist for dressings and supplies with reminders for expiry dates. Add your own entries too: name, quantity or note, expiry date and optionally a photo of the pack – only what you enter yourself. Please discuss questions about your medicines with your pharmacy or doctor.
>
> **Readings diary**
> Enter blood pressure and blood sugar with date, time and a note. See your entries as a list and as a simple chart over 7, 30 or 90 days and share them as a PDF with your doctor's surgery. If you like, the app reminds you daily to make an entry. The diary only stores your readings; discuss them with your doctor.
>
> **Planning ahead**
> Information on advance directives, lasting power of attorney and funerals, funeral directors near you and neutral information on funeral expenses insurance. You can send a request directly to selected funeral directors, some with a discount.
>
> **Your data stays with you**
> No account, no tracking, no ads. Your emergency card, insurance details, planning details, first-aid kit and readings are stored on your device and, if you have turned this on, in the backup of your Google or Apple account. On Android, photos and PDFs of your medication plan, advance directive and insurance card are not included in the Google backup, only in a direct transfer to a new phone. Your data is not sent to SanusAnkh.
>
> **Languages:** German, English, Turkish, Arabic, Russian, Ukrainian, Polish, Italian, French. Some information texts (for example on planning ahead) are only available in German for now.
>
> **Important:** SanusAnkh is not a medical device and does not replace medical advice. If someone's life is in danger, always call 112 immediately.

**Length (27.11.2026):** 3,803 / 4,000 characters, plain text without Markdown, line breaks included.

Note for the English listing: 116117, the e-prescription app and "My insurance" apply to Germany only; the app shows them only when Germany is selected. The description says so implicitly ("German patient service"); if Apple or Google object, add "(Germany)" after those headings.

## Händlerstatus (EU-Gesetz über digitale Dienste)

Beide Stores fragen, ob der Anbieter als **Händler** („Trader“) auftritt. Für Händler werden Anschrift, Telefon und E-Mail im Store öffentlich angezeigt.

**Offen: mit 7GB klären.** Die App wird über die Entwicklerkonten der Firma **7GB** veröffentlicht (Apple Developer Program und Google Play Console), nicht über ein privates Konto. Die Händlerangabe gehört zum Entwicklerkonto und gilt damit für alle Apps von 7GB.

| Store | Wo | Angabe |
| --- | --- | --- |
| App Store Connect | Kontoeinstellungen von 7GB, Abschnitt zum Digital Services Act (wird spätestens beim Einreichen für die EU abgefragt) | **mit 7GB klären** |
| Google Play Console | Entwicklerkonto-Einstellungen von 7GB, Abschnitt „Händlerstatus“ (EU) | **mit 7GB klären** |

Mit 7GB zu klären:

- **Händlerstatus:** Ein Unternehmen, das Apps im Rahmen seiner geschäftlichen Tätigkeit anbietet, gilt in der Regel als Händler, auch wenn die App kostenlos ist. Vermutlich hat 7GB den Status für das Konto schon angegeben. Dann zeigen beide Stores Anschrift, Telefon und E-Mail von 7GB öffentlich an.
- **Anbieter und Verantwortlicher:** Wer im Impressum steht und wer in der Datenschutzerklärung Verantwortlicher ist, ob 7GB oder ein anderer Anbieter. Die Angaben in [RECHTSTEXTE-ANGABEN.md](RECHTSTEXTE-ANGABEN.md), Abschnitt 1, müssen zum Entwicklerkonto passen.
- **Zugang:** Wer bei 7GB die App anlegt, einreicht und die Store-Angaben (Datenschutz, Gesundheits-Apps, Einstufung) ausfüllt, und ob dafür ein Zugang mit eingeschränkten Rechten eingerichtet wird.
- **Provision:** Kommt später eine Provisionsvereinbarung mit Bestattern hinzu, schließt 7GB bzw. der Anbieter sie ab. In der Beschreibung dann den Provisionssatz ergänzen (siehe oben).

## Hinweis für die App-Prüfung (App Review Notes / Play Console)

> SanusAnkh is not a medical device. The app does not ask about symptoms or evaluate user input. It shows a fixed, general list of warning signs for calling the emergency number 112 and links to first-aid pages of recognised aid organisations (German Red Cross, Johanniter, Malteser). There is no AI or chatbot feature in this version. No account is required. Funeral requests: users can send a request to a listed funeral director; the request is forwarded by e-mail; no payments are processed in the app. Readings diary: users can type in their own blood pressure and blood sugar readings; the app only stores and lists them, shows a simple chart over 7, 30 or 90 days and can create a PDF that the user shares via the system share sheet. The app does not evaluate the readings: no target or limit values, no colour coding by value, no trend statements, no advice on medication or insulin. The readings stay on the device and are not sent to our server. My insurance: users can store their own health insurance details (insurer, insurance number, service phone, optional photos of the card) per emergency-card profile. This is only a copy for emergencies, stored on the device; it is not a digital insurance card and not proof of insurance. Printable emergency card: the app builds a wallet card or A4 sheet from the user's own entries and hands it to the system print dialog; the optional QR code contains the same text that is printed, no link. The camera is used only when the user takes a photo of their medication plan, advance directive, insurance card or a first-aid kit item; photos are chosen with the system photo picker and copied into the app's private storage. "Delete all data on this device" in the settings removes all locally stored data. The app uses only local notifications (expiry reminders for the first-aid kit and an optional daily reminder to enter readings), no push notifications.

Wenn die Prüfer die Bestatter-Anfrage ausprobieren sollen, vorher in der Admin-Ansicht einen Test-Bestatter in einer bekannten Stadt anlegen und die Stadt hier nennen.

## Datenschutzangaben in den Stores

Datenschutz-URL in beiden Stores: `https://sanusankh.de/datenschutz/`. Vorschlag, eher vorsichtig ausgefüllt. Grundlage ist [RECHTSTEXTE-ANGABEN.md](RECHTSTEXTE-ANGABEN.md). In Version 1 gibt es keine KI: Anthropic wird nicht genutzt und nicht angegeben.

**Daten auf dem Gerät gelten in beiden Stores nicht als „erhoben“.** Das betrifft Notfallpass (mit Fotos und PDF-Dateien von Medikationsplan, Patientenverfügung und Versicherungskarte), Versicherungsangaben, Hausapotheke (mit eigenen Einträgen und Fotos der Packung), Vorsorge-Angaben und Messwerte. Ob die Gerätesicherung daran etwas ändert, habe ich am 04.11.2026 in der Hilfe beider Stores nachgesehen:

- **Apple:** „Erheben“ heißt, Daten so vom Gerät zu übertragen, dass der Entwickler oder seine Partner länger darauf zugreifen können, als für die Anfrage nötig ist. Daten, die nur auf dem Gerät verarbeitet werden, gelten nicht als erhoben ([App Privacy Details](https://developer.apple.com/app-store/app-privacy-details/)).
- **Google:** „Erheben“ heißt, Daten aus der App vom Gerät zu übertragen. Daten, die nur lokal verarbeitet werden, sind nicht anzugeben. Laut FAQ gilt das auch für Daten, die der Nutzer in seinen eigenen Cloud-Speicher hochlädt, wenn dafür die Bedingungen des Speicheranbieters gelten und die App selbst nie auf die Daten zugreift. Ebenfalls ausgenommen sind Daten, die Ende-zu-Ende-verschlüsselt übertragen werden ([Data safety](https://support.google.com/googleplay/android-developer/answer/10787469)).
- **Ergebnis:** Keiner der beiden Stores erwähnt die Sicherung durch das Betriebssystem ausdrücklich. Die iCloud-Sicherung und die Android-Sicherung macht aber das Betriebssystem im Konto des Nutzers, nach den Bedingungen von Apple bzw. Google. SanusAnkh überträgt dabei nichts und hat keinen Zugriff. Die Android-Sicherung ist ab Android 9 mit Displaysperre Ende-zu-Ende-verschlüsselt. Die Sicherung ist daher **keine Erhebung durch SanusAnkh**, und die Angaben unten bleiben bei „Gesundheit: nein“.
- **Unterschied je System (seit 0.9.0-test3):** Unter iOS sind die Dokumente (Fotos und PDFs) im iCloud-Backup. Unter Android nimmt die App sie aus der Google-Sicherung aus; ab Android 9 kommen sie bei der direkten Übertragung von Gerät zu Gerät mit, unter Android 7 und 8 gar nicht. Die App sagt das unter den Dokumenten.
- **Offen bleibt die Datenschutzerklärung:** Die Sicherung wird dort und in den App-Texten offen erwähnt. Vor dem Einreichen die beiden Hilfeseiten noch einmal prüfen, ob sich etwas geändert hat.

**Apple („App-Datenschutz“):** Tracking: **nein**.

| Datentyp | Erhoben | Mit Identität verknüpft | Zweck |
| --- | --- | --- | --- |
| Kontaktinformationen: Name, E-Mail-Adresse, Telefonnummer (optional) | ja, nur bei einer Bestatter-Anfrage | ja | App-Funktionalität |
| Benutzerinhalte: andere Inhalte (Nachricht und ggf. Bestattungswünsche in der Anfrage) | ja, nur bei einer Bestatter-Anfrage | ja | App-Funktionalität |
| Sonstige Daten: Vermittlung (Anfrage-Code, Bestatter, Leistung, Datum, Status) | ja, nur bei einer Bestatter-Anfrage | ja (der Bestatter kennt Code und Name) | App-Funktionalität |

Warum „erhoben“, obwohl der Server die Kontaktdaten nicht speichert: Sie gehen an den Bestatter und liegen danach bei ihm und im Versandprotokoll von Brevo. Apple zählt das als Erhebung, weil Dritte länger darauf zugreifen können, als für die Anfrage selbst nötig ist.

**Was der Server speichert (Stand des Codes 28.11.2026, `netlify/functions/requests.mjs`, `netlify/lib/model.mjs`, `netlify/lib/retention.mjs`):**

| Daten | Wo | Wie lange |
| --- | --- | --- |
| Name, E-Mail, Telefon, Wunschtermin, Nachricht, Bestattungswünsche | **nicht** in Netlify Blobs. Nur im Arbeitsspeicher der Server-Funktion, bis die E-Mails an Brevo übergeben sind (bzw. der Webhook an den Bestatter) | Sekunden. Danach beim Bestatter (eigener Verantwortlicher) und in den Versandprotokollen von Brevo, laut Brevo-Hilfe ohne eigene Regel unbegrenzt, einstellbar auf 1 bis 24 Monate (**offen: Frist in Brevo einstellen**, siehe [OFFENE-PUNKTE.md](OFFENE-PUNKTE.md)) |
| Vermittlung: Anfrage-Code, Bestatter, Leistung, Land, Währung, Datum, Statusverlauf, Rabatt, Auftragswert, Abrechnungsstatus, interne Notiz, Hash des Rückzugsschlüssels | Netlify Blobs, Store `referrals` | **12 Monate nach der letzten Statusänderung**, dann automatische Löschung; einzeln auch in der Admin-Ansicht. **Vom Kunden zu bestätigen** |
| Anonyme Statistik: Anzahl je Monat, Bestatter, Leistung und Status, ohne Code, Notiz und Auftragswert | Netlify Blobs, Store `referral-stats` | ohne Frist, kein Bezug zu einer Person |
| Zähler gegen Missbrauch: täglich wechselnder Hash aus der IP, Anzahl, Ablaufzeit | Netlify Blobs, Store `counters` | läuft nach 1 Stunde ab; gelöscht wird er beim nächsten Aufruf der Admin-Ansicht oder beim nächsten Zählen |
| Protokolle der Server-Funktionen | Netlify | nur Code, Bestatter, Leistung, Zeit, ggf. Fehlercode. Nie Name, E-Mail, Telefon oder Nachricht |
| Standort: genauer Standort | ja, nur nach Freigabe für die Suche, nicht gespeichert | nein | App-Funktionalität |
| Gesundheit (Notfallpass, Messwerte: nur auf dem Gerät), Kennungen, Nutzungsdaten, Käufe, Absturz- und Leistungsdaten | nein | – | – |
| Finanzinfos / sonstige Daten (Versicherungsangaben), Benutzerinhalte: Fotos und Dateien (Medikationsplan, Patientenverfügung, Versicherungskarte) – nur auf dem Gerät | nein | – | – |

**Google Play („Datensicherheit“):**

- Daten werden bei der Übertragung verschlüsselt: **ja**.
- Daten werden an Dritte weitergegeben: **ja**, Anfrage-Daten an den gewählten Bestatter.
- Löschung: Nutzer können alle Daten auf dem Gerät in der App löschen („Alle Daten auf diesem Gerät löschen“) und für verschickte Anfragen per E-Mail an die Adresse im Impressum Löschung anfragen. Die Vermittlung wird dann in der Admin-Ansicht gelöscht, sonst automatisch 12 Monate nach der letzten Statusänderung (**Vom Kunden zu bestätigen**); Kontaktdaten liegen beim Bestatter und bei Brevo, nicht auf dem Server.

| Datentyp | Erhoben | Weitergegeben | Zweck | Hinweis |
| --- | --- | --- | --- | --- |
| Personenbezogene Daten: Name, E-Mail-Adresse, Telefonnummer | ja (optional, nur bei Anfrage) | ja (Bestatter) | App-Funktionen | nicht in Netlify Blobs gespeichert, nur weitergeleitet. **Nicht** als „flüchtig verarbeitet“ angeben: Der Bestatter behält sie, und Brevo protokolliert den Versand |
| Nachrichten: sonstige In-App-Nachrichten (Nachricht und ggf. Bestattungswünsche an den Bestatter) | ja (optional) | ja (Bestatter) | App-Funktionen | wie oben |
| App-Aktivitäten: sonstige Aktionen (Vermittlung: Anfrage-Code, Bestatter, Leistung, Datum, Status) | ja (nur bei Anfrage) | ja (Bestatter: Code, Leistung, Datum) | App-Funktionen | in Netlify Blobs gespeichert, 12 Monate nach der letzten Statusänderung automatisch gelöscht (**Vom Kunden zu bestätigen**) |
| Standort: genauer Standort | ja (optional) | nein | App-Funktionen | flüchtig verarbeitet |
| Gesundheit und Fitness | nein | – | – | Notfallpass und Messwerte bleiben auf dem Gerät (und ggf. in der Gerätesicherung des Nutzers); ein PDF teilt der Nutzer selbst über das System |
| Fotos und Videos; Dateien und Dokumente; Finanzdaten (Versicherungsangaben) | nein | – | – | Fotos und PDF-Dateien (Medikationsplan, Patientenverfügung, Versicherungskarte) und Versicherungsangaben bleiben auf dem Gerät (iOS: ggf. im iCloud-Backup; Android: nicht in der Google-Sicherung, nur bei Gerät-zu-Gerät-Übertragung) |

In der Play Console zusätzlich ausfüllen:

- **„Gesundheits-Apps“:** wahrheitsgemäß beschreiben. Die App bietet Notrufnummern, allgemeine Informationen und ein Tagebuch für selbst eingetragene Blutdruck- und Blutzuckerwerte. Sie misst nichts, bewertet die Werte nicht und ist kein Medizinprodukt. Die Werte werden nur auf dem Gerät gespeichert. Keine Verbindung zu Messgeräten, Health Connect oder HealthKit.
- **Berechtigungen für Fotos und Videos:** nichts zu erklären. Die App hat keine Leseberechtigung für Fotos (READ_MEDIA_IMAGES bzw. READ_EXTERNAL_STORAGE sind gesperrt) und nutzt die Fotoauswahl des Systems; PDF-Dateien wählt der Nutzer über die Dateiauswahl des Systems (ohne Speicher-Berechtigung). Ein PDF öffnet die App nur auf Tippen in einer Anzeige-App des Geräts. Die Kamera-Berechtigung braucht keine eigene Erklärung in der Play Console. SYSTEM_ALERT_WINDOW ist seit 0.9.0-test3 gesperrt.
- **Apple:** Die Begründungstexte für Kamera und Fotos stehen in `app.json` (Deutsch) und in `native-locales/` (9 Sprachen).
- **Einstufung der Inhalte** (Fragebogen).
- **Zielgruppe:** Erwachsene.
