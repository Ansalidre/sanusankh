# App Store Connect: App-Datenschutz (Antworten Frage für Frage)

Grundlage: [mobile/STORE-TEXTE.md](../../mobile/STORE-TEXTE.md), Abschnitt „Datenschutzangaben in den Stores“ (korrigiert am 27./28.11.2026). Eher vorsichtig ausgefüllt. Wo: App Store Connect → App → **App-Datenschutz** → „Los geht's“ bzw. „Bearbeiten“.

**Datenschutzrichtlinien-URL:** `https://sanusankh.de/datenschutz/` (muss ohne Netlify-Zugangsschutz öffentlich erreichbar sein).

## Frage 1: Datenerhebung

> Erheben Sie oder Ihre Drittanbieter Daten aus dieser App?

**Ja.** Begründung: Bei einer Bestatter-Anfrage gehen Name, E-Mail, ggf. Telefon und Nachricht über den Server an den Bestatter (und ins Versandprotokoll von Brevo); bei der Standortsuche gehen Koordinaten an OpenStreetMap. Notfallpass, Messwerte, Versicherung, Hausapotheke und Fotos bleiben auf dem Gerät und gelten nicht als erhoben.

## Frage 2: Datentypen auswählen

Ankreuzen:

| Kategorie | Datentyp |
| --- | --- |
| Kontaktinformationen | Name |
| Kontaktinformationen | E-Mail-Adresse |
| Kontaktinformationen | Telefonnummer |
| Benutzerinhalte | Andere Benutzerinhalte (Nachricht und ggf. Bestattungswünsche in der Anfrage) |
| Standort | Genauer Standort |
| Sonstige Daten | Andere Datentypen (Vermittlung: Anfrage-Code, Bestatter, Leistung, Datum, Status) |

**Nicht** ankreuzen: Gesundheit und Fitness, Finanzinformationen, Sensible Informationen, Kontakte, Fotos oder Videos, Audiodaten, Suchverlauf, Browserverlauf, Kennungen, Käufe, Nutzungsdaten, Diagnose, Umgebung, Körper. Diese Daten verlassen das Gerät nicht (Notfallpass, Messwerte, Fotos/PDF, Versicherung) oder werden gar nicht verarbeitet. Die Gerätesicherung (iCloud) macht das Betriebssystem im Konto des Nutzers; SanusAnkh hat keinen Zugriff (Begründung in STORE-TEXTE.md).

## Frage 3: Für jeden Datentyp

App Store Connect fragt je Datentyp nacheinander: Verwendungszweck → Verknüpfung mit der Identität → Tracking.

| Datentyp | Verwendungszwecke | Mit der Identität verknüpft? | Für Tracking verwendet? |
| --- | --- | --- | --- |
| Name | App-Funktionalität | **Ja** | Nein |
| E-Mail-Adresse | App-Funktionalität | **Ja** | Nein |
| Telefonnummer | App-Funktionalität | **Ja** | Nein |
| Andere Benutzerinhalte | App-Funktionalität | **Ja** | Nein |
| Genauer Standort | App-Funktionalität | **Nein** (nur für die Suche an OpenStreetMap, nicht gespeichert, ohne Namen) | Nein |
| Andere Datentypen | App-Funktionalität | **Ja** (der Bestatter kennt Code und Name) | Nein |

Nicht ankreuzen: Werbung durch Drittanbieter, Werbung oder Marketing des Entwicklers, Analyse, Produktpersonalisierung, Sonstige Zwecke.

## Ergebnis auf der Produktseite (erwartet)

- „Daten, die mit dir verknüpft sind“: Kontaktinformationen, Benutzerinhalte, Sonstige Daten
- „Daten, die nicht mit dir verknüpft sind“: Standort
- „Daten, die zum Tracking verwendet werden“: keine

## Zusätzlich in App Store Connect

- **Datenschutz-Auswahl-URL** (Privacy Choices): leer lassen.
- **Exportbestimmungen**: `ITSAppUsesNonExemptEncryption = false` steht in `mobile/app.json`; die App nutzt nur HTTPS des Systems. App Store Connect fragt dann nicht mehr nach.
- **Datenschutz-Manifest** (`privacyManifests` in `app.json`): gepflegt, keine Tracking-Domains.
