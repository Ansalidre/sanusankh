# Play Console: App-Inhalte (Einstufung, Gesundheits-Apps, Zielgruppe, Werbung, Zugriff)

Wo: Play Console → App → Richtlinien → **App-Inhalte**. Die Fragebögen selbst konnte ich nicht abrufen (sie stehen nur in der Play Console); die Formulierungen unten sind sinngemäß. Bitte im Formular abgleichen.

## Datenschutzerklärung

`https://sanusankh.de/datenschutz/`. Google verlangt eine weltweit ohne Login erreichbare Webseite ([Hilfe](https://support.google.com/googleplay/android-developer/answer/9859455)), also ohne Netlify-Zugangsschutz.

## App-Zugriff

**„Alle Funktionen sind ohne besondere Zugriffsrechte verfügbar“.** Es gibt kein Login. Hinweise für die Prüfung stehen in [pruefhinweise.txt](pruefhinweise.txt). Falls es ein Feld dafür gibt, den Text dort eintragen.

## Werbung

**„Nein, meine App enthält keine Werbung“.**

## Einstufung der Inhalte (IARC-Fragebogen)

E-Mail-Adresse für die Korrespondenz mit IARC: Adresse von 7GB oder `PLATZHALTER@sanusankh.de`.

| Frage (sinngemäß) | Vorschlag | Begründung |
| --- | --- | --- |
| Kategorie | **Nachschlagewerke, Nachrichten oder Bildung** („Reference, News, or Educational“) | Nummern, Anlaufstellen, Informationen; kein Spiel, kein soziales Netzwerk. Passt das nicht, „Alle anderen App-Typen“ |
| Gewalt, Blut, Verletzungen | Nein | Die Warnzeichen nennen z. B. „starke Blutung“ als Text, ohne Darstellung |
| Sexualität, Nacktheit | Nein | |
| Vulgäre Sprache | Nein | |
| Drogen, Alkohol, Tabak (Darstellung oder Verweise) | Nein | Hausapotheke = Verbandsmaterial und eigene Einträge, keine Drogen |
| Glücksspiel, simuliertes Glücksspiel | Nein | |
| Können Nutzer miteinander interagieren oder Inhalte austauschen? | **Nein** | Die Anfrage geht per E-Mail an ein Unternehmen, nicht an andere Nutzer |
| Wird der Standort mit anderen Nutzern geteilt? | Nein | |
| Kauf digitaler Güter | Nein | |
| Uneingeschränkter Internetzugang | Nein | nur feste Links |
| Enthält die App Inhalte zu Gesundheit oder Medizin (falls gefragt)? | Ja | Erste Hilfe, Warnzeichen, Messwerte-Tagebuch |

Erwartetes Ergebnis: USK ab 0 / PEGI 3 bzw. „Jedes Alter“.

## Gesundheits-Apps (Pflichterklärung)

Google verlangt die Erklärung von allen Apps ([Hilfe](https://support.google.com/googleplay/android-developer/answer/14738291)). Vorschlag:

| Kategorie in der Erklärung | Ankreuzen? | Begründung |
| --- | --- | --- |
| Medizin → **Notfall und Erste Hilfe** (Emergency and First Aid) | **Ja** | Notruf, Warnzeichen, Erste-Hilfe-Verweise, Notfallpass, Notfallkarte |
| Medizin → **Medizinische Nachschlagewerke und Bildung** (Medical Reference and Education) | **Ja** | Informationen zu Patientenverfügung, GesundheitsID, Erste Hilfe |
| Medizin → **Gesundheitsdienste und -verwaltung** (Healthcare Services and Management) | **Ja** | Apotheken- und Kliniksuche, Verweise auf 116117 und die E-Rezept-App, Meine Versicherung |
| Medizin → **Krankheits- und Zustandsmanagement** (Diseases and Conditions Management) | **Zu entscheiden** | Das Messwerte-Tagebuch speichert Blutdruck und Blutzucker. Es bewertet nichts, ist aber eine Gesundheitsfunktion. Ich empfehle „Ja“: Die Erklärung beschreibt Funktionen, keine Zweckbestimmung. Mit „Nein“ riskiert ihr eine Rückfrage, wenn Google das Tagebuch sieht |
| Medizinprodukt-Apps (Medical Device Apps) | **Nein** | kein Medizinprodukt (MDR), siehe mobile/README.md „Zweckbestimmung“ |
| Gesundheit und Fitness (Aktivität, Ernährung, Zyklus, Schlaf, Stress) | Nein | |
| Gesundheitsforschung | Nein | |

Keine Verbindung zu Health Connect. Berechtigungen für Gesundheitsdaten gibt es nicht.

## Zielgruppe und Inhalte

| Frage | Antwort | Begründung |
| --- | --- | --- |
| Altersgruppen der Zielgruppe | **18 und älter** | Vorsorge, Versicherung, Bestattung; Kinder kommen nur als Profile vor, die Eltern anlegen |
| Könnte die App Kinder ungewollt ansprechen? | **Nein** | |
| „Zugriff für Minderjährige einschränken“ | aus | nicht nötig |

## Weitere Erklärungen in „App-Inhalte“

| Erklärung | Antwort |
| --- | --- |
| Nachrichten-App | Nein |
| COVID-19-Kontaktverfolgung/Status | Nein |
| Behörden-App | Nein |
| Finanzfunktionen | Nein (die Sterbegeld-Seite ist nur eine neutrale Information) |
| Berechtigungen: Fotos und Videos | nichts zu erklären (keine Leseberechtigung, Fotoauswahl des Systems) |
| Berechtigungen: exakte Weckzeit / Vordergrunddienst | nicht verwendet |
