# App Store Connect: Altersfreigabe (Vorschlag je Frage)

Wo: App Store Connect → App → App-Informationen → **Altersfreigabe** → Bearbeiten. Der Fragebogen hat seit 2025 neue Fragen und die Stufen 4+, 9+, 13+, 16+ und 18+ ([Apple: Altersfreigaben](https://developer.apple.com/help/app-store-connect/reference/age-ratings-values-and-definitions)). Die genaue Formulierung der Fragen konnte ich nur aus der Zusammenfassung der Apple-Hilfe lesen; bitte im Formular mit dieser Liste abgleichen.

Antwortstufen: „Nein“, „Selten“ (infrequent) und „Häufig“ (frequent).

## 1. In-App-Steuerungen

| Frage | Antwort | Begründung |
| --- | --- | --- |
| Jugendschutzeinstellungen (Parental Controls) | Nein | gibt es nicht |
| Altersprüfung (Age Assurance) | Nein | gibt es nicht |

## 2. Funktionen (Capabilities)

| Frage | Antwort | Begründung |
| --- | --- | --- |
| Uneingeschränkter Webzugriff | Nein | Die App öffnet nur feste Links (Hilfsorganisationen, Notdienstsuche, 116117, Websites der Bestatter), keinen frei bedienbaren Browser |
| Nutzergenerierte Inhalte | Nein | Nichts, was Nutzer eintragen, ist für andere Nutzer sichtbar |
| Soziale Medien | Nein | |
| Nachrichten und Chat | Nein | Die Bestatter-Anfrage ist ein Formular an ein Unternehmen, das per E-Mail weitergeleitet wird; kein Chat zwischen Nutzern |
| Geteilter Standort | Nein | Der Standort wird nur für die Suche genutzt, nie mit anderen Nutzern geteilt |
| Werbung | Nein | keine Werbung |

## 3. Inhalte

| Frage | Antwort | Begründung |
| --- | --- | --- |
| Reife oder anzügliche Themen | Nein | Vorsorge und Bestattung werden sachlich behandelt |
| Horror- oder Angstthemen | Nein | |
| Obszöne Sprache oder derber Humor | Nein | |
| Alkohol, Tabak, Drogen (Verwendung oder Bezug) | Nein | Die Hausapotheke ist eine Checkliste für Verbandsmaterial und eigene Einträge, keine Drogen |
| **Medizinische oder Behandlungsinformationen** | **Selten** | allgemeine Warnzeichen „Wann 112 anrufen?“ und Verweise auf Erste-Hilfe-Seiten; keine Diagnosen, keine Behandlungsempfehlungen |
| **Gesundheits- oder Wellnessthemen** | **Ja** | Notfallpass, Messwerte-Tagebuch, Erste Hilfe |
| Sexuelle Inhalte oder Nacktheit (alle Stufen) | Nein | |
| Gewalt (Cartoon, realistisch, anhaltend) | Nein | |
| Glücksspiel, simuliertes Glücksspiel, Gewinnspiele, Lootboxen | Nein | |

## 4. Weitere Angaben

- „Made for Kids“: **Nein** (Zielgruppe Erwachsene; Kinder kommen nur als Profile vor, die Eltern anlegen).
- Altersfreigabe überschreiben: **Nein**.
- URL zur Alterseignung: leer lassen.

## Erwartetes Ergebnis

Laut Apple-Tabelle führt „Medizinische oder Behandlungsinformationen: Selten“ zu **13+**, „Gesundheits- oder Wellnessthemen“ allein zu 9+. App Store Connect zeigt das Ergebnis vor dem Sichern an. Ich empfehle die ehrliche Antwort „Selten“, auch wenn dadurch 13+ herauskommt.

## Hinweis zu EAS Metadata

`store.config.json` enthält das ältere Altersfreigabe-Schema von Expo (`medicalOrTreatmentInformation: INFREQUENT_OR_MILD`, sonst `NONE`). Die neuen Fragen (z. B. Gesundheits- oder Wellnessthemen, Nachrichten und Chat) kennt das Schema laut Expo-Doku nicht. Fehlt ein Wert, setzt Expo die **am wenigsten strenge** Antwort. Nach `eas metadata:push` deshalb die Altersfreigabe in App Store Connect öffnen und gegen diese Liste prüfen.
