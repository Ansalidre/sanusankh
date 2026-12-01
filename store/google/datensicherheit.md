# Play Console: Datensicherheit (Antworten Frage für Frage)

Grundlage: [mobile/STORE-TEXTE.md](../../mobile/STORE-TEXTE.md), Abschnitt „Datenschutzangaben in den Stores“ (korrigiert am 27./28.11.2026). Wo: Play Console → App → Richtlinien → **App-Inhalte** → Datensicherheit. Reihenfolge laut [Google-Hilfe](https://support.google.com/googleplay/android-developer/answer/10787469).

## Schritt 1: Datenerhebung und Sicherheit

| Frage | Antwort | Begründung |
| --- | --- | --- |
| Werden von Ihrer App erforderliche Nutzerdatentypen erhoben oder geteilt? | **Ja** | Bestatter-Anfrage, Standortsuche |
| Werden alle von Ihrer App erhobenen Nutzerdaten bei der Übertragung verschlüsselt? | **Ja** | nur HTTPS (Netlify, Brevo, OpenStreetMap) |
| Kontoerstellung (falls gefragt) | **Meine App unterstützt keine Kontoerstellung** | kein Konto, kein Login |
| Können Nutzer die Löschung ihrer Daten anfordern? | **Ja** | per E-Mail an die Adresse im Impressum; Vermittlung wird dann in `/admin` gelöscht, sonst automatisch nach 12 Monaten (vom Kunden zu bestätigen). Gerätedaten: „Alle Daten auf diesem Gerät löschen“ |
| URL für Löschanfragen (falls gefragt, nur bei Kontoerstellung Pflicht) | `https://sanusankh.de/datenschutz/` | |

## Schritt 2: Datentypen

Ankreuzen:

| Kategorie | Datentyp |
| --- | --- |
| Standort | Genauer Standort |
| Personenbezogene Daten | Name |
| Personenbezogene Daten | E-Mail-Adresse |
| Personenbezogene Daten | Telefonnummer |
| Nachrichten | Sonstige In-App-Nachrichten |
| App-Aktivitäten | Sonstige Aktionen |

**Nicht** ankreuzen: Ungefährer Standort, Nutzer-IDs, Adresse, Finanzdaten, **Gesundheit und Fitness**, Fotos und Videos, Audiodateien, Dateien und Dokumente, Kalender, Kontakte, Web-Browsing, App-Informationen und -Leistung, Geräte- oder andere IDs. Notfallpass, Messwerte, Versicherungsangaben, Fotos und PDFs verlassen das Gerät nicht; ein PDF teilt der Nutzer selbst über das System. Die Android-Sicherung macht das Betriebssystem, Ende-zu-Ende-verschlüsselt (Begründung in STORE-TEXTE.md).

## Schritt 3: Je Datentyp

| Datentyp | Erhoben / geteilt | Sitzungsspezifisch verarbeitet? | Erforderlich oder optional? | Zwecke (Erhebung) | Zwecke (Weitergabe) |
| --- | --- | --- | --- | --- | --- |
| Genauer Standort | **Erhoben** (nicht geteilt: Der Nutzer startet die Suche selbst, die Koordinaten gehen direkt an OpenStreetMap) | **Ja** | Optional | App-Funktionen | – |
| Name | **Erhoben und geteilt** (mit dem gewählten Bestatter) | Nein | Optional | App-Funktionen | App-Funktionen |
| E-Mail-Adresse | Erhoben und geteilt | Nein | Optional | App-Funktionen | App-Funktionen |
| Telefonnummer | Erhoben und geteilt | Nein | Optional | App-Funktionen | App-Funktionen |
| Sonstige In-App-Nachrichten | Erhoben und geteilt | Nein | Optional | App-Funktionen | App-Funktionen |
| Sonstige Aktionen (Vermittlung: Code, Bestatter, Leistung, Datum, Status) | Erhoben und geteilt | Nein | Optional | App-Funktionen | App-Funktionen |

Zu „geteilt“: Google nimmt Weitergaben aus, die der Nutzer selbst auslöst und erwartet. Die Anfrage an den Bestatter fällt vermutlich darunter. Hier ist trotzdem „geteilt“ angegeben, die vorsichtigere Antwort. **Nicht** „sitzungsspezifisch“ für die Anfrage-Daten angeben: Der Bestatter behält sie, und Brevo protokolliert den Versand.

## Schritt 4: Sicherheitspraktiken

- Unabhängige Sicherheitsprüfung (MASA): **Nein**.

## Vorschau (erwartet)

- „Weitergegebene Daten“: Personenbezogene Daten, Nachrichten, App-Aktivitäten
- „Erhobene Daten“: Standort, Personenbezogene Daten, Nachrichten, App-Aktivitäten
- „Daten werden bei der Übertragung verschlüsselt“, „Du kannst die Löschung deiner Daten anfordern“
