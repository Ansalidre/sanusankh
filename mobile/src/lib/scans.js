/*
 * Fotos (Patientenverfügung, Versicherungskarte): werden in einen privaten Ordner der App kopiert
 * (nicht in die Fotomediathek, nicht in die Cloud, nicht an einen Server).
 */
import { Platform } from "react-native";
import { Directory, File, Paths } from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import { newId } from "@/lib/storage";

/** Ordner im privaten Dokumentenordner der App: Verfügung bzw. Versicherungskarten. */
export const SCAN_FOLDERS = { directive: "vorsorge", insurance: "versicherung" };

export class ScanError extends Error {
  constructor(code) {
    super(code);
    this.code = code; // "permission" | "failed"
  }
}

/**
 * Fotografieren (`camera`) oder aus den Fotos wählen. Liefert die URI der App-eigenen Kopie oder null (abgebrochen).
 * Für die Fotoauswahl ist keine Berechtigung nötig (System-Auswahl unter Android und iOS).
 */
export async function pickScan(source, folder = SCAN_FOLDERS.directive) {
  if (source === "camera") {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) throw new ScanError("permission");
  }
  const options = { mediaTypes: ["images"], quality: 0.7, allowsEditing: false };
  const result = source === "camera" ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
  if (result.canceled || !result.assets?.[0]?.uri) return null;
  const picked = result.assets[0].uri;
  if (Platform.OS === "web") return picked; // Browser-Vorschau: keine Dateiablage
  try {
    const dir = new Directory(Paths.document, folder);
    if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
    const target = new File(dir, `${newId()}.jpg`);
    await new File(picked).copy(target);
    return target.uri;
  } catch {
    throw new ScanError("failed");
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
  const keep = new Set(after.filter(Boolean));
  for (const uri of new Set(before.filter(Boolean))) {
    if (!keep.has(uri)) deleteScan(uri);
  }
}

/** Löscht alle Foto-Ordner der App samt Inhalt (für „Alle Daten löschen“). */
export function deleteAllScans() {
  if (Platform.OS === "web") return;
  for (const folder of Object.values(SCAN_FOLDERS)) {
    try {
      const dir = new Directory(Paths.document, folder);
      if (dir.exists) dir.delete();
    } catch {
      // bereits entfernt
    }
  }
}
