/*
 * Dateien der Dokumente (Medikationsplan, Patientenverfügung, Versicherungskarte – lib/documents.js):
 * Fotos und PDF werden in einen privaten Ordner der App kopiert (nicht in die Fotomediathek, nicht in die Cloud,
 * nicht an einen Server). Die App liest die Dateien nicht aus; ein PDF öffnet auf Wunsch eine Anzeige-App des Geräts.
 */
import { Platform } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import { Directory, File, Paths } from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import * as IntentLauncher from "expo-intent-launcher";
import * as Sharing from "expo-sharing";
import { makePage, MAX_FILE_BYTES } from "@/lib/documents";
import { newId } from "@/lib/storage";

/** Ordner im privaten Dokumentenordner der App (cabinet: Fotos eigener Einträge der Hausapotheke). */
export const SCAN_FOLDERS = { directive: "vorsorge", insurance: "versicherung", medication: "medikation", cabinet: "hausapotheke" };

// Zwischenkopien der Auswahl-Dialoge im Cache der App – werden nach dem Übernehmen gelöscht.
const PICKER_CACHES = ["ImagePicker", "DocumentPicker"];

const IMAGE_EXT = ["jpg", "jpeg", "png", "heic", "heif", "webp"];
const FLAG_GRANT_READ_URI_PERMISSION = 1;

export class ScanError extends Error {
  constructor(code) {
    super(code);
    this.code = code; // "permission" | "failed" | "tooLarge" | "type" | "noViewer"
  }
}

function extensionOf(name) {
  const m = /\.([a-z0-9]+)$/i.exec(name || "");
  return m ? m[1].toLowerCase() : "";
}

function typeOf(asset) {
  const mime = asset.mimeType || "";
  const ext = extensionOf(asset.name || asset.fileName || asset.uri);
  if (mime === "application/pdf" || ext === "pdf") return "pdf";
  if (mime.startsWith("image/") || IMAGE_EXT.includes(ext)) return "image";
  return null;
}

/** Kopiert eine gewählte Datei in den Ordner der App und löscht die Zwischenkopie. Liefert eine Seite. */
async function keep(asset, folder) {
  const type = typeOf(asset);
  if (!type) throw new ScanError("type");
  if (asset.size && asset.size > MAX_FILE_BYTES) throw new ScanError("tooLarge");
  const name = type === "pdf" ? asset.name || "" : "";
  if (Platform.OS === "web") return makePage(asset.uri, type, name); // Browser-Vorschau: keine Dateiablage
  try {
    const dir = new Directory(Paths.document, folder);
    if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
    const ext = type === "pdf" ? "pdf" : IMAGE_EXT.includes(extensionOf(asset.uri)) ? extensionOf(asset.uri) : "jpg";
    const source = new File(asset.uri);
    const target = new File(dir, `${newId()}.${ext}`);
    await source.copy(target);
    try {
      source.delete();
    } catch {
      // Zwischenkopie gehört nicht der App oder ist bereits weg
    }
    return makePage(target.uri, type, name);
  } catch {
    throw new ScanError("failed");
  }
}

/**
 * Seiten hinzufügen: fotografieren (`camera`), aus den Fotos wählen (`library`, mehrere) oder eine Datei wählen
 * (`file`, PDF oder Bild, mehrere). Liefert die neuen Seiten ([] bei Abbruch).
 * Berechtigung braucht nur die Kamera; Fotoauswahl und Dateiauswahl laufen über die System-Dialoge.
 */
export async function pickPages(source, folder, limit = 10) {
  let assets = [];
  if (source === "file") {
    const result = await DocumentPicker.getDocumentAsync({ type: ["application/pdf", "image/*"], multiple: limit > 1, copyToCacheDirectory: true });
    if (result.canceled) return [];
    assets = result.assets || [];
  } else {
    if (source === "camera") {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) throw new ScanError("permission");
    }
    const options = { mediaTypes: ["images"], quality: 0.7, allowsEditing: false };
    const result =
      source === "camera"
        ? await ImagePicker.launchCameraAsync(options)
        : await ImagePicker.launchImageLibraryAsync({ ...options, allowsMultipleSelection: limit > 1, selectionLimit: limit, orderedSelection: true });
    if (result.canceled) return [];
    assets = (result.assets || []).map((a) => ({ ...a, mimeType: a.mimeType || "image/jpeg", size: a.fileSize }));
  }
  const pages = [];
  try {
    for (const asset of assets.filter((a) => a?.uri).slice(0, limit)) {
      pages.push(await keep(asset, folder));
    }
  } catch (e) {
    // Alles oder nichts: bereits kopierte Dateien dieser Auswahl wieder entfernen.
    pages.forEach((p) => deleteScan(p.uri));
    throw e;
  }
  return pages;
}

/** Öffnet ein PDF in einer Anzeige-App des Geräts (Android) bzw. im Teilen-Menü mit Vorschau (iOS). */
export async function openPdf(uri) {
  if (Platform.OS === "web") {
    window.open(uri, "_blank");
    return;
  }
  try {
    if (Platform.OS === "android") {
      await IntentLauncher.startActivityAsync("android.intent.action.VIEW", {
        data: new File(uri).contentUri,
        type: "application/pdf",
        flags: FLAG_GRANT_READ_URI_PERMISSION,
      });
    } else {
      await Sharing.shareAsync(uri, { mimeType: "application/pdf", UTI: "com.adobe.pdf" });
    }
  } catch {
    throw new ScanError("noViewer");
  }
}

/** Löscht eine gespeicherte Kopie (Fehler werden ignoriert – die Datei ist dann bereits weg). */
export function deleteScan(uri) {
  if (!uri || Platform.OS === "web") return;
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    // bereits entfernt
  }
}

/** Löscht alle Kopien, die in `before` stehen, aber nicht mehr in `after` (ersetzt, entfernt, abgebrochen). */
export function deleteUnusedScans(before, after) {
  const keepSet = new Set(after.filter(Boolean));
  for (const uri of new Set(before.filter(Boolean))) {
    if (!keepSet.has(uri)) deleteScan(uri);
  }
}

/** Löscht alle Dokument-Ordner der App samt Inhalt und die Zwischenkopien der Auswahl-Dialoge (für „Alle Daten löschen“). */
export function deleteAllScans() {
  if (Platform.OS === "web") return;
  const dirs = [...Object.values(SCAN_FOLDERS).map((f) => new Directory(Paths.document, f)), ...PICKER_CACHES.map((f) => new Directory(Paths.cache, f))];
  for (const dir of dirs) {
    try {
      if (dir.exists) dir.delete();
    } catch {
      // bereits entfernt
    }
  }
}
