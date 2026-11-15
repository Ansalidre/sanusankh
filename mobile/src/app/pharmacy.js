import { Platform, StyleSheet, View } from "react-native";
import { Download, ExternalLink, FileText, Pill } from "lucide-react-native";
import IconBubble from "@/components/IconBubble";
import LegalNote from "@/components/LegalNote";
import NearbyFinder from "@/components/NearbyFinder";
import NumberCard from "@/components/NumberCard";
import Screen from "@/components/Screen";
import SectionHeader from "@/components/SectionHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { H2, T } from "@/components/ui/Text";
import { EPRESCRIPTION_APP, storeUrl } from "@/lib/freeServices";
import { useI18n } from "@/lib/i18n";
import { openExternal } from "@/lib/links";

export default function Pharmacy() {
  const { t, country } = useI18n();
  const duty = country.pharmacyDuty; // länderspezifisch, siehe src/content/countries.json
  const erez = country.code === EPRESCRIPTION_APP.country ? EPRESCRIPTION_APP : null;
  const erezStore = erez && storeUrl(erez, Platform.OS);

  const dutyLink = duty?.url ? (
    <Button
      size="lg"
      icon={ExternalLink}
      label={t("pharmacy.dutyLink")}
      accessibilityHint={t("common.externalLink")}
      onPress={() => openExternal(duty.url)}
    />
  ) : null;

  return (
    <Screen title={t("pharmacy.title")}>
      <SectionHeader level={1} icon={Pill} title={t("pharmacy.title")} subtitle={t("pharmacy.intro")} />

      {duty && (
        <Card style={styles.gap}>
          <H2>{t("pharmacy.dutyTitle")}</H2>
          {dutyLink && <T>{t("pharmacy.dutyText")}</T>}
          {dutyLink}
          {duty.phone && <NumberCard number={duty.phone} icon="Phone" label={t(duty.freeLandline ? "pharmacy.dutyPhone" : "pharmacy.dutyPhoneAny")} />}
        </Card>
      )}

      <NearbyFinder kind="pharmacy" title={t("pharmacy.nearby")} alternatives={dutyLink} />
      <LegalNote>{t("pharmacy.nearbyNote")}</LegalNote>

      {erez && (
        <Card style={styles.gap}>
          <View style={styles.row}>
            <IconBubble icon={FileText} />
            <H2 size="lg" style={styles.flex}>
              {t("pharmacy.erezTitle")}
            </H2>
          </View>
          <T>{t("pharmacy.erezText")}</T>
          {erezStore ? (
            <Button
              variant="outline"
              icon={Download}
              label={t("pharmacy.erezStore")}
              accessibilityHint={t("common.externalLink")}
              onPress={() => openExternal(erezStore)}
              align="start"
            />
          ) : null}
          <Button
            variant="outline"
            icon={ExternalLink}
            label={t("pharmacy.erezSite")}
            accessibilityHint={t("common.externalLink")}
            onPress={() => openExternal(erez.site)}
            align="start"
          />
          <LegalNote>{t("pharmacy.erezProvider")}</LegalNote>
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap: { gap: 14 },
  row: { flexDirection: "row", alignItems: "center", gap: 14 },
  flex: { flex: 1 },
});
