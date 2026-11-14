import { Platform, Pressable, StyleSheet, View } from "react-native";
import { ClipboardList, Download, ExternalLink, Phone, Stethoscope, Video } from "lucide-react-native";
import IconBubble from "@/components/IconBubble";
import LegalNote from "@/components/LegalNote";
import NumberCard from "@/components/NumberCard";
import NumberedList from "@/components/NumberedList";
import Screen from "@/components/Screen";
import SectionHeader from "@/components/SectionHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { H2, H3, Muted, T } from "@/components/ui/Text";
import { oncallEntry } from "@/lib/content";
import { ONCALL_SERVICE, storeUrl } from "@/lib/freeServices";
import { useI18n } from "@/lib/i18n";
import { openExternal, useCall } from "@/lib/links";
import { colors, TAP } from "@/lib/theme";

export default function Telemedicine() {
  const { t, country } = useI18n();
  const call = useCall();
  const oncall = oncallEntry(country);
  const service = country.code === ONCALL_SERVICE.country ? ONCALL_SERVICE : null;
  const store = service && storeUrl(service, Platform.OS);
  const link = (label, icon, url) => (
    <Button variant="outline" icon={icon} label={label} accessibilityHint={t("common.externalLink")} onPress={() => openExternal(url)} align="start" />
  );

  return (
    <Screen title={t("tele.title")}>
      <SectionHeader level={1} icon={Video} title={t("tele.title")} subtitle={t("tele.intro")} />

      <Card style={styles.gap}>
        <H2>{t("tele.howTitle")}</H2>
        <NumberedList items={["tele.how1", "tele.how2", "tele.how3", "tele.how4"].map((key) => t(key))} />
      </Card>

      <Card style={styles.gap}>
        <H2>{t("tele.whenTitle")}</H2>
        <T>{t("tele.whenText")}</T>
        <Pressable onPress={() => call("112")} accessibilityRole="button" style={styles.hint}>
          <Icon as={Phone} size={20} color={colors.emergencyDark} />
          <T weight="semibold" color={colors.emergencyDark} style={styles.flex}>
            {t("tele.notFor")}
          </T>
        </Pressable>
      </Card>

      {service && (
        <Card style={styles.gap}>
          <View style={styles.row}>
            <IconBubble icon={Stethoscope} />
            <H3 style={styles.flex}>{t("tele.freeTitle")}</H3>
          </View>
          <T>{t("tele.freeText")}</T>
          <NumberCard number="116117" icon="Stethoscope" label={t("num.oncall")} />
          {link(t("tele.site"), ExternalLink, service.site)}
          <Muted>{t("tele.naviText")}</Muted>
          {link(t("tele.navi"), ClipboardList, service.navi)}
          {store ? link(t("tele.app"), Download, store) : null}
          <LegalNote>{t("tele.provider")}</LegalNote>
        </Card>
      )}

      {oncall && !service && (
        <View style={styles.gap}>
          <T>{t("tele.oncall")}</T>
          <NumberCard number={oncall.number} icon="Stethoscope" label={t(`num.${oncall.kind}`)} />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap: { gap: 12 },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  flex: { flex: 1 },
  hint: {
    minHeight: TAP,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.emergency,
    backgroundColor: colors.emergencySoft,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
});
