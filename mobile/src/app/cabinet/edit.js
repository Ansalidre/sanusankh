import { useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { MessageCircleQuestion, PackagePlus, Save, Trash2 } from "lucide-react-native";
import { DateField } from "@/components/DateField";
import { DocumentPages } from "@/components/Documents";
import LegalNote from "@/components/LegalNote";
import NotFound from "@/components/NotFound";
import Notice from "@/components/Notice";
import Screen from "@/components/Screen";
import SectionHeader from "@/components/SectionHeader";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { useToast } from "@/components/ui/Toast";
import { EMPTY_OWN_ENTRY, normalizeOwnEntry, ownEntryFiles, OWN_LIMITS } from "@/lib/cabinet";
import { confirm } from "@/lib/confirm";
import { MAX_PAGES } from "@/lib/documents";
import { useI18n } from "@/lib/i18n";
import { scheduleExpiry } from "@/lib/reminders";
import { deleteUnusedScans, SCAN_FOLDERS } from "@/lib/scans";
import { cabinetOwnStore } from "@/lib/storage";
import { colors } from "@/lib/theme";

/**
 * Eigenen Eintrag der Hausapotheke anlegen oder bearbeiten (`id`): Name, Menge oder Notiz, Ablaufdatum,
 * optional Fotos der Packung. Nur Freitext – keine Vorschläge, keine Kategorien, keine Hinweise zur Anwendung.
 */
export default function EditCabinetEntry() {
  const { t } = useI18n();
  const toast = useToast();
  const nameRef = useRef(null);
  const params = useLocalSearchParams();
  const existing = params.id ? cabinetOwnStore.get(String(params.id)) : null;
  const [form, setForm] = useState(() => ({ ...EMPTY_OWN_ENTRY, ...existing }));
  const [error, setError] = useState("");

  if (params.id && !existing) {
    return (
      <Screen title={t("cabinet.ownNotFound")}>
        <NotFound title="cabinet.ownNotFound" text="cabinet.ownIntro" back={{ to: "/cabinet", label: "cabinet.title" }} />
      </Screen>
    );
  }

  const title = t(existing ? "cabinet.ownEdit" : "cabinet.ownNew");
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));
  const leave = () => (router.canGoBack() ? router.back() : router.replace("/cabinet"));

  // Erinnerung ohne den Namen: Mitteilungen können auf dem Sperrbildschirm sichtbar sein.
  const remind = (id, expires) =>
    scheduleExpiry({
      id,
      title: t("cabinet.alertAction"),
      expires,
      texts: { soon: t("cabinet.notifyOwnSoon"), expired: t("cabinet.notifyOwnExpired") },
    });

  const save = () => {
    const next = normalizeOwnEntry(form);
    if (!next.name) {
      setError(t("pass.nameRequired"));
      nameRef.current?.focus();
      return;
    }
    deleteUnusedScans([...ownEntryFiles(existing), ...ownEntryFiles(form)], ownEntryFiles(next));
    const saved = cabinetOwnStore.save({ ...existing, ...next });
    if (saved.expires !== (existing?.expires || "")) remind(saved.id, saved.expires);
    toast(t("cabinet.ownSaved"));
    leave();
  };

  // Abbrechen: neu gewählte, nicht gespeicherte Fotos wieder entfernen.
  const cancel = () => {
    deleteUnusedScans(ownEntryFiles(form), ownEntryFiles(existing));
    leave();
  };

  const remove = () =>
    confirm(t("cabinet.ownDeleteTitle"), t("cabinet.ownDeleteText", { name: existing.name }), t("common.delete"), t("common.cancel"), () => {
      deleteUnusedScans([...ownEntryFiles(existing), ...ownEntryFiles(form)], []);
      cabinetOwnStore.remove(existing.id);
      remind(existing.id, "");
      toast(t("cabinet.ownDeleted"));
      leave();
    });

  return (
    <Screen title={title} keyboard>
      <SectionHeader level={1} icon={PackagePlus} title={title} />
      <Notice tone={colors.calm} icon={MessageCircleQuestion} weight="semibold" alert={false}>
        {t("cabinet.ownAsk")}
      </Notice>

      <TextField
        inputRef={nameRef}
        label={`${t("cabinet.ownName")} *`}
        placeholder={t("cabinet.ownNamePlaceholder")}
        value={form.name}
        maxLength={OWN_LIMITS.name}
        autoComplete="off"
        onChangeText={(v) => {
          setError("");
          set("name")(v);
        }}
        error={error || undefined}
      />
      <TextField label={t("cabinet.ownAmount")} hint={t("cabinet.ownAmountHint")} multiline value={form.note} maxLength={OWN_LIMITS.note} onChangeText={set("note")} />
      <DateField kind="expiry" label={t("cabinet.expires")} value={form.expires} onChange={set("expires")} />
      <DocumentPages
        title={t("cabinet.ownPhoto")}
        hint={t("cabinet.ownPhotoHint")}
        value={form.photoDocs}
        onChange={set("photoDocs")}
        folder={SCAN_FOLDERS.cabinet}
        saved={existing?.photoDocs}
        max={MAX_PAGES.cabinet}
        sources={["camera", "library"]}
      />

      <LegalNote>{t("cabinet.noAdvice")}</LegalNote>

      <View style={styles.actions}>
        <Button size="lg" icon={Save} label={t("common.save")} onPress={save} />
        <Button size="lg" variant="outline" label={t("common.cancel")} onPress={cancel} />
        {existing ? <Button variant="ghost" icon={Trash2} label={t("common.delete")} onPress={remove} /> : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  actions: { gap: 12 },
});
