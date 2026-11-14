/*
 * „Alle Daten auf diesem Gerät löschen“: alles, was die App lokal gespeichert hat, außer den
 * Einstellungen (Sprache, Land, Taxi-Nummer, Hinweis gelesen). Server und Bestatter erreicht das nicht.
 */
import { cancelAllReminders } from "@/lib/reminders";
import { deleteAllScans } from "@/lib/scans";
import { CARD_FOLDER, deleteReports } from "@/lib/shareReport";
import { cabinetOwnStore, cabinetStore, measurementStore, partnerCache, profiles, requestStore } from "@/lib/storage";

export async function deleteAllDeviceData() {
  profiles.clear();
  cabinetStore.clear();
  cabinetOwnStore.clear();
  measurementStore.clear();
  requestStore.clear();
  partnerCache.clear();
  deleteAllScans();
  deleteReports();
  deleteReports(CARD_FOLDER);
  await cancelAllReminders();
}
