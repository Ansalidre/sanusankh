/*
 * Täglich (00:00 UTC): Vermittlungen 12 Monate nach der letzten Statusänderung löschen, siehe lib/retention.mjs.
 * Netlify führt zeitgesteuerte Funktionen nur im veröffentlichten Deploy aus; sie sind nicht per URL aufrufbar.
 * Von Hand: Netlify → Functions → retention → „Run now“. Das Protokoll enthält nur Anzahlen.
 */
import { runRetention } from "../lib/retention.mjs";

export default async function handler() {
  try {
    const result = await runRetention();
    console.info("[retention]", JSON.stringify(result));
  } catch (error) {
    console.error("[retention:error]", error?.name || "failed");
  }
}

export const config = { schedule: "@daily" };
