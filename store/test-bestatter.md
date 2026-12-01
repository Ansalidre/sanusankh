# Test-Bestatter für die App-Prüfung

Apple und Google sollen die Bestatter-Anfrage ausprobieren können. Dafür legst du in `/admin` einen Test-Bestatter mit **deiner eigenen E-Mail-Adresse** an. Anfragen der Prüfer landen dann bei dir, nicht bei einem echten Bestatter. Die Prüfhinweise (`apple/pruefhinweise.txt`, `google/pruefhinweise.txt`) nennen den Namen „Prüfung – Test-Bestatter“ und die Stadt Berlin. Änderst du eines davon, ändere es dort auch.

## Voraussetzungen

- `https://sanusankh.de` ist ohne Netlify-Zugangsschutz erreichbar. Sonst erreicht die App den Server nicht (heute liefert er noch 401).
- In Netlify sind `BREVO_API_KEY` und `MAIL_FROM` gesetzt. In `/admin` steht **kein** oranger Kasten „Testbetrieb“.

## Anlegen (vor dem Einreichen)

1. `https://sanusankh.de/admin` öffnen und mit `ADMIN_PASSWORD` anmelden.
2. Reiter **Bestatter** → **Bestatter anlegen**.
3. Ausfüllen:

| Feld | Wert |
| --- | --- |
| Kennung (ID) | `pruefung-test` |
| Name | `Prüfung – Test-Bestatter` |
| Land | `DE` |
| Adresse | `Testadresse, 10117 Berlin` |
| Breitengrad / Längengrad | `52.5200` / `13.4050` (Berlin-Mitte; nötig für die Umkreissuche, 50 km) |
| Telefon | leer lassen (sonst rufen Prüfer evtl. an) |
| Website | leer lassen |
| Rabatt | Art „kein Rabatt“ |
| Leistung („Leistung hinzufügen“) | Titel `Beratungsgespräch (Test)`, Kennung `beratung`, Betrag leer |
| E-Mail für Anfragen | **deine E-Mail-Adresse** |
| Webhook | leer |
| Provisionsvereinbarung | **nicht** ankreuzen |
| Freischaltung: Status | **freigeschaltet**, „sichtbar ab“ heute, „sichtbar bis“ leer |
| aktiv | angehakt; „Demo“ **nicht** anhaken (Demo-Bestatter sind im Store-Build unsichtbar) |

4. **Speichern.**
5. Gegenprobe in der App (Test-APK mit Serveradresse, z. B. 0.9.0-test4): Land Deutschland → Vorsorge → Bestatter → im Ortsfeld „Berlin“ suchen. Der Test-Bestatter erscheint mit „Über SanusAnkh anfragen“. Eine Anfrage an dich selbst schicken: Du bekommst zwei E-Mails, die Anfrage und die Bestätigung. In `/admin` → Vermittlungen erscheint ein Code.
6. Die eigene Test-Vermittlung löschen: `/admin` → Vermittlungen → „Löschen“ → **„In der anonymen Statistik mitzählen“ abwählen** → Endgültig löschen.

## Während der Prüfung

Anfragen der Prüfer kommen per E-Mail. Nicht antworten (die Antwortadresse ist die Test-Adresse des Prüfers). Den Status in `/admin` nicht ändern.

## Entfernen (nach der Freigabe in beiden Stores)

1. `/admin` → Vermittlungen → Filter Bestatter „Prüfung – Test-Bestatter“ → jede Vermittlung **löschen**, dabei „In der anonymen Statistik mitzählen“ **abwählen**.
2. `/admin` → Bestatter → „Prüfung – Test-Bestatter“ → **Löschen**.
3. Reiter Statistik prüfen: Es steht nichts mehr vom Test-Bestatter da. Falls doch (versehentlich mitgezählt): in Netlify → Blobs → Store `referral-stats` den Eintrag `<Monat>_pruefung-test` löschen.
4. Die E-Mails der Prüfer in deinem Postfach löschen.

Für jedes spätere Update, das wieder geprüft wird, den Test-Bestatter erneut anlegen (oder bis zur nächsten Prüfung auf „pausiert“ setzen statt zu löschen; dann ist er in der App unsichtbar).
