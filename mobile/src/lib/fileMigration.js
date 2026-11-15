/*
 * Einmalige Umstellung (ab 0.9.0-test3): Die Dokumente lagen früher direkt im App-Ordner (vorsorge/, versicherung/,
 * medikation/) und ziehen nach dokumente/, den die Android-Sicherung in Google Drive ausnimmt.
 * Läuft bei jedem Start, tut aber nur etwas, solange alte Ordner existieren. Danach werden alle gespeicherten
 * Adressen auf den aktuellen App-Ordner gebracht (auch, weil iOS diesen Pfad bei Updates ändern kann).
 * Schlägt etwas fehl, bleibt die Datei, wo sie ist – die Adresse wird dann nicht umgeschrieben.
 */
import { Platform } from "react-native";
import { Directory, File, Paths } from "expo-file-system";
import { DOC_SUBFOLDERS, DOCS_ROOT, rebaseUri } from "@/lib/documents";
import { rebaseStoredFiles } from "@/lib/storage";

function moveLegacyFolder(name) {
  const old = new Directory(Paths.document, name);
  if (!old.exists) return true;
  const target = new Directory(Paths.document, DOCS_ROOT, name);
  if (!target.exists) target.create({ intermediates: true, idempotent: true });
  let complete = true;
  for (const item of old.list()) {
    if (!(item instanceof File)) continue;
    try {
      const dest = new File(target, item.name);
      if (dest.exists) dest.delete(); // kann nur ein Rest eines abgebrochenen Laufs sein
      item.move(dest);
    } catch {
      complete = false;
    }
  }
  if (complete) {
    try {
      old.delete();
    } catch {
      // leerer Ordner bleibt stehen – unschädlich
    }
  }
  return complete;
}

export function migrateDocumentFiles() {
  if (Platform.OS === "web") return;
  let complete = true;
  try {
    for (const name of Object.values(DOC_SUBFOLDERS)) complete = moveLegacyFolder(name) && complete;
  } catch {
    complete = false;
  }
  const root = Paths.document.uri;
  const target = new Directory(Paths.document, DOCS_ROOT).uri;
  rebaseStoredFiles((uri) => {
    const next = rebaseUri(uri, root);
    if (next === uri || complete) return next;
    // Nicht alles verschoben: nur umschreiben, wenn die Datei am neuen Ort wirklich liegt.
    if (!next.startsWith(target)) return next;
    try {
      return new File(next).exists ? next : uri;
    } catch {
      return uri;
    }
  });
}
