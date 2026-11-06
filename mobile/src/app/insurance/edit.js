import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Save, ShieldPlus } from "lucide-react-native";
import InsuranceFields from "@/components/InsuranceFields";
import LegalNote from "@/components/LegalNote";
import NotFound from "@/components/NotFound";
import Screen from "@/components/Screen";
import SectionHeader from "@/components/SectionHeader";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { useI18n } from "@/lib/i18n";
import { profileFiles } from "@/lib/documents";
import { insuranceOf, normalizeInsurance } from "@/lib/insurance";
import { deleteUnusedScans } from "@/lib/scans";
import { profiles } from "@/lib/storage";

/** Versicherungsangaben eines Profils bearbeiten (dieselben Daten wie im Profil-Formular). */
export default function InsuranceEdit() {
  const { t } = useI18n();
  const toast = useToast();
  const { id } = useLocalSearchParams();
  const profile = profiles.get(id);
  const [insurance, setInsurance] = useState(() => insuranceOf(profile));

  if (!profile) {
    return (
      <Screen title={t("pass.notFound")}>
        <NotFound title="pass.notFound" text="ins.noProfileText" back={{ to: "/insurance", label: "ins.title" }} />
      </Screen>
    );
  }

  const leave = () => (router.canGoBack() ? router.back() : router.replace(`/insurance?id=${profile.id}`));
  const draft = { ...profile, insurance };

  const save = () => {
    const next = { ...profile, insurance: normalizeInsurance(insurance) };
    deleteUnusedScans([...profileFiles(profile), ...profileFiles(draft)], profileFiles(next));
    profiles.save(next);
    toast(t("ins.saved"));
    leave();
  };

  // Neu gewählte, nicht gespeicherte Dateien wieder entfernen.
  const cancel = () => {
    deleteUnusedScans(profileFiles(draft), profileFiles(profile));
    leave();
  };

  const title = t("ins.formTitle", { name: profile.name });
  return (
    <Screen title={title} keyboard>
      <SectionHeader level={1} icon={ShieldPlus} title={title} />
      <InsuranceFields value={insurance} onChange={setInsurance} profileId={profile.id} role={profile.role} saved={profile.insurance} />
      <LegalNote>{t("ins.storageText")}</LegalNote>
      <View style={styles.actions}>
        <Button size="lg" icon={Save} label={t("common.save")} onPress={save} />
        <Button size="lg" variant="outline" label={t("common.cancel")} onPress={cancel} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  actions: { gap: 12 },
});
