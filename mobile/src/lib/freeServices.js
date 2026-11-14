/*
 * Kostenlose öffentliche Angebote, auf die die App verweist (nur Deutschland). Keine Partner, keine
 * Vergütung, keine Daten: Die App öffnet nur die Seite bzw. den Store-Eintrag.
 * Links geprüft am 14.11.2026 (Seiten der KBV und der gematik, Store-Einträge von dort verlinkt).
 */

/** Patientenservice 116117 der Kassenärztlichen Bundesvereinigung. */
export const ONCALL_SERVICE = {
  country: "DE",
  site: "https://www.116117.de/",
  navi: "https://www.116117.de/de/patienten-navi.php",
  ios: "https://apps.apple.com/de/app/116117-app/id1465237675",
  android: "https://play.google.com/store/apps/details?id=de.kvdigital.nfa",
};

/** App „Das E-Rezept“ der gematik GmbH. */
export const EPRESCRIPTION_APP = {
  country: "DE",
  site: "https://www.das-e-rezept-fuer-deutschland.de/",
  ios: "https://apps.apple.com/de/app/das-e-rezept/id1511792179",
  android: "https://play.google.com/store/apps/details?id=de.gematik.ti.erp.app",
};

/** Store-Link für die Plattform (`ios` | `android`), sonst null (z. B. im Browser). */
export function storeUrl(service, platform) {
  if (platform === "ios") return service.ios;
  if (platform === "android") return service.android;
  return null;
}

/** Store-Seiten öffnen sich in der Store-App, nicht im In-App-Browser. */
export function isStoreUrl(url) {
  return /^https:\/\/(apps\.apple\.com|play\.google\.com)\//.test(String(url));
}
