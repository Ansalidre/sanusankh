import { StyleSheet, View } from "react-native";
import { Copy } from "lucide-react-native";
import { DocumentPages } from "@/components/Documents";
import { Button } from "@/components/ui/Button";
import { CheckRow } from "@/components/ui/CheckRow";
import { Segmented } from "@/components/ui/Segmented";
import { Muted, T } from "@/components/ui/Text";
import { TextField } from "@/components/ui/TextField";
import { useToast } from "@/components/ui/Toast";
import { MAX_PAGES } from "@/lib/documents";
import { useI18n } from "@/lib/i18n";
import { copyProvider, EMPTY_INSURANCE, insuranceOf } from "@/lib/insurance";
import { SCAN_FOLDERS } from "@/lib/scans";
import { profiles } from "@/lib/storage";

/** Bezeichnung des Namensfelds je nach Art der Versicherung. */
export function providerLabel(type) {
  return type === "statutory" ? "ins.providerStatutory" : type === "private" ? "ins.providerPrivate" : "ins.provider";
}

/**
 * Felder der Versicherungsangaben eines Profils (im Profil-Formular und auf „Meine Versicherung“).
 * Speichert nichts selbst; Fotos bzw. PDF der Karte räumt der Aufrufer beim Speichern bzw. Abbrechen
 * mit `deleteUnusedScans` auf (siehe DocumentPages).
 */
export default function InsuranceFields({ value, onChange, profileId, saved }) {
  const { t } = useI18n();
  const toast = useToast();
  const ins = { ...EMPTY_INSURANCE, ...value };
  const set = (key) => (v) => onChange({ ...ins, [key]: v });

  // Andere Profile mit eingetragener Kasse – z. B. Elternteil für familienversicherte Kinder.
  const sources = profiles.list().filter((p) => p.id !== profileId && insuranceOf(p).provider);

  return (
    <View style={styles.form}>
      {sources.map((p) => (
        <View key={p.id} style={styles.copy}>
          <Button
            variant="outline"
            icon={Copy}
            label={t("ins.copyFrom", { name: p.name })}
            onPress={() => {
              onChange(copyProvider(ins, p.insurance));
              toast(t("ins.copied", { name: p.name }));
            }}
          />
          <Muted size="sm">{t("ins.copyHint")}</Muted>
        </View>
      ))}

      <View style={styles.copy}>
        <T weight="semibold">{t("ins.type")}</T>
        <Segmented
          accessibilityLabel={t("ins.type")}
          value={ins.type}
          onChange={set("type")}
          options={[
            { value: "statutory", label: t("ins.type.statutory") },
            { value: "private", label: t("ins.type.private") },
          ]}
        />
      </View>

      <TextField label={t(providerLabel(ins.type))} value={ins.provider} maxLength={120} onChangeText={set("provider")} autoComplete="off" />
      <TextField label={t("ins.number")} ltr value={ins.number} maxLength={40} autoCapitalize="characters" autoComplete="off" onChangeText={set("number")} />
      {ins.type === "private" && <TextField label={t("ins.plan")} value={ins.plan} maxLength={120} onChangeText={set("plan")} autoComplete="off" />}
      <TextField
        label={t("ins.phone")}
        ltr
        keyboardType="phone-pad"
        textContentType="telephoneNumber"
        value={ins.phone}
        maxLength={40}
        onChangeText={set("phone")}
      />
      <TextField label={t("ins.note")} multiline value={ins.note} maxLength={500} onChangeText={set("note")} />

      <DocumentPages
        title={t("ins.photos")}
        hint={t("ins.photoHint")}
        value={ins.cardDocs}
        onChange={set("cardDocs")}
        folder={SCAN_FOLDERS.insurance}
        saved={saved?.cardDocs}
        max={MAX_PAGES.insurance}
      />

      <CheckRow checked={ins.showInPass} onChange={set("showInPass")} label={t("ins.showInPass")} hint={t("ins.showInPassHint")} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 16 },
  copy: { gap: 8 },
});
