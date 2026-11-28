import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { adminApi } from "./api";
import { STATUS_LABELS } from "./labels";

const monthLabel = (month) => `${month.slice(5, 7)}/${month.slice(0, 4)}`;

/** Anonyme Anzahlen je Anfragemonat, Bestatter, Leistung und Status – auch von schon gelöschten Vermittlungen. */
export default function Statistics() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      setRows((await adminApi("/statistics")).rows);
    } catch (e) {
      if (e.code !== "unauthorized") setError("Statistik konnte nicht geladen werden.");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <section className="space-y-4 pt-2">
      <Button variant="outline" size="sm" onClick={load}>
        <RefreshCw aria-hidden /> Aktualisieren
      </Button>
      {error && <p className="font-semibold text-emergency">{error}</p>}
      <div className="overflow-x-auto rounded-2xl border-2 border-border bg-card">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-muted text-left">
            <tr>
              <th className="p-2">Angefragt im Monat</th>
              <th className="p-2">Bestatter</th>
              <th className="p-2">Leistung</th>
              <th className="p-2">Status</th>
              <th className="p-2 text-right">Anzahl</th>
              <th className="p-2 text-right">davon schon gelöscht</th>
            </tr>
          </thead>
          <tbody>
            {rows?.map((r) => (
              <tr key={`${r.month}|${r.partnerId}|${r.serviceId}|${r.status}`} className="border-t border-border">
                <td className="p-2">{monthLabel(r.month)}</td>
                <td className="p-2 font-semibold">{r.partnerName}</td>
                <td className="p-2">{r.serviceTitle}</td>
                <td className="p-2">{STATUS_LABELS[r.status] || r.status}</td>
                <td className="p-2 text-right font-bold">{r.count}</td>
                <td className="p-2 text-right">{r.archived}</td>
              </tr>
            ))}
            {rows?.length === 0 && (
              <tr>
                <td colSpan={6} className="p-4 text-center text-muted-foreground">
                  Noch keine Vermittlungen.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-muted-foreground">
        Von gelöschten Vermittlungen bleibt nur die Anzahl mit ihrem letzten Status – ohne Code, Notiz und Auftragswert.
      </p>
    </section>
  );
}
