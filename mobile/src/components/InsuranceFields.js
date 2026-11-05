import { Alert, Image, StyleSheet, View } from "react-native";
import { Camera, Copy, Image as ImageIcon, Trash2 } from "lucide-react-native";
import { Button } from "@/components/ui/Button";
import { CheckRow } from "@/components/ui/CheckRow";
import { Segmented } from "@/components/ui/Segmented";
import { Muted, T } from "@/components/ui/Text";
import { TextField } from "@/components/ui/TextField";
import { useToast } from "@/components/ui/Toast";
import { useI18n } from "@/lib/i18n";
import { copyProvider, EMPTY_INSURANCE, insuranceOf } from "@/lib/insurance";
import { deleteScan, pickScan, SCAN_FOLDERS } from "@/lib/scans";
import { profiles } from "@/lib/storage";

const SIDES = [
  { key: "cardFront", label: "ins.front" },
  { key: "cardBack", label: "ins.back" },
];

/** Bezeichnung des Namensfelds je nach Art der Versicherung. */
export function providerLabel(type) {
  return type === "statutory" ? "ins.providerStatutory" : type === "private" ? "ins.providerPrivate" : "ins.provider";
}

/**
 * Felder der Versicherungsangaben eines Profils (im Profil-Formular und auf „Meine Versicherung“).
 * Speichert nichts selbst. Neu gewählte Fotos, die gleich wieder ersetzt werden, löscht es sofort;
 * alles andere räumt der Aufrufer beim Speichern bzw. Abbrechen mit `deleteUnusedScans` auf.
 */
export default function InsuranceFields({ value, onChange, profileId, saved }) {
  const { t } = useI18n();
  const toast = useToast();
  const ins = { ...EMPTY_INSURANCE, ...value };
  const set = (key) => (v) => onChange({ ...ins, [key]: v });
  const keep = new Set([saved?.cardFront, saved?.cardBack].filter(Boolean));

  // Andere Profile mit eingetragener Kasse – z. B. Elternteil für familienversicherte Kinder.
  const sources = profiles.list().filter((p) => p.id !== profileId && insuranceOf(p).provider);

  const addPhoto = async (side, source) => {
    try {
      const uri = await pickScan(source, SCAN_FOLDERS.insurance);
      if (!uri) return;
      if (ins[side] && !keep.has(ins[side])) deleteScan(ins[side]);
      set(side)(uri);
    } catch (e) {
      Alert.alert(t("ins.photos"), t(e.code === "permission" ? "pass.scanPermission" : "pass.scanError"));
    }
  };

  const removePhoto = (side) => {
    if (!keep.has(ins[side])) deleteScan(ins[side]);
    set(side)("");
  };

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

      <View style={styles.copy}>
        <T weight="semibold">{t("ins.photos")}</T>
        <Muted size="sm">{t("ins.photoHint")}</Muted>
        {SIDES.map(({ key, label }) => (
          <View key={key} style={styles.side}>
            <T>{t(label)}</T>
            {ins[key] ? (
              <>
                <Image source={{ uri: ins[key] }} style={styles.photo} resizeMode="contain" accessibilityLabel={t(label)} />
                <Button variant="ghost" size="sm" icon={Trash2} label={t("ins.photoRemove")} onPress={() => removePhoto(key)} style={styles.start} />
              </>
            ) : (
              <View style={styles.buttons}>
                <Button variant="outline" icon={Camera} label={t("pass.scanCamera")} accessibilityLabel={`${t(label)}: ${t("pass.scanCamera")}`} onPress={() => addPhoto(key, "camera")} />
                <Button variant="outline" icon={ImageIcon} label={t("pass.scanLibrary")} accessibilityLabel={`${t(label)}: ${t("pass.scanLibrary")}`} onPress={() => addPhoto(key, "library")} />
              </View>
            )}
          </View>
        ))}
      </View>

      <CheckRow checked={ins.showInPass} onChange={set("showInPass")} label={t("ins.showInPass")} hint={t("ins.showInPassHint")} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 16 },
  copy: { gap: 8 },
  side: { gap: 8 },
  buttons: { gap: 8 },
  start: { alignSelf: "flex-start" },
  photo: { width: "100%", height: 200, borderRadius: 12, backgroundColor: "#F3F5F7" },
});
