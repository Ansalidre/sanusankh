import { useCallback, useState } from "react";
import { StyleSheet, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { BriefcaseMedical, ExternalLink, Info, MessageCircleQuestion, Pencil, Pill, Plus } from "lucide-react-native";
import { DateField } from "@/components/DateField";
import { DocumentGallery } from "@/components/Documents";
import LegalNote from "@/components/LegalNote";
import Notice from "@/components/Notice";
import Screen from "@/components/Screen";
import SectionHeader from "@/components/SectionHeader";
import TranslationStatus from "@/components/TranslationStatus";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CheckRow } from "@/components/ui/CheckRow";
import { Progress } from "@/components/ui/Progress";
import { H2, H3, Muted, T } from "@/components/ui/Text";
import { translateCabinet } from "@/lib/ai";
import { cabinetItems } from "@/lib/content";
import { useI18n } from "@/lib/i18n";
import { openExternal } from "@/lib/links";
import { expiryState, scheduleExpiry } from "@/lib/reminders";
import { cabinetOwnStore, cabinetStore } from "@/lib/storage";
import { colors } from "@/lib/theme";
import { useAiTranslation } from "@/lib/useAiTranslation";
import { formatDate } from "@/lib/utils";

const GREEN = colors.ampel.gruen;
// Anerkannte Quelle zum Inhalt eines Erste-Hilfe-Kastens (geprüft am 29.10.2026).
const KIT_SOURCE = "https://www.malteser.de/aware/hilfreich/erste-hilfe-kasten-inhalt-und-verwendung-der-komponenten.html";

/**
 * Hausapotheke: Checkliste mit Verbandsmaterial und Hilfsmitteln (src/content/medicineCabinet.json)
 * mit „Habe ich“ und Haltbarkeit. Keine Arzneimittel – dafür der Verweis auf die Apotheke.
 * Dazu eigene Einträge (lib/cabinet.js): nur, was der Nutzer selbst einträgt – ohne Vorschläge, Kategorien
 * oder Hinweise zur Anwendung. Sie gehen nie an die KI-Übersetzung.
 */
export default function Cabinet() {
  const { t, lang, country } = useI18n();
  const [own, setOwn] = useState(() => cabinetOwnStore.list());

  // Nach dem Bearbeiten eines eigenen Eintrags (eigener Screen) beim Zurückkommen neu laden.
  useFocusEffect(
    useCallback(() => {
      setOwn(cabinetOwnStore.list());
    }, []),
  );
  const source = cabinetItems(country.code);
  const translation = useAiTranslation(source, lang, translateCabinet, `cabinet-${country.code}`);
  const items = translation.data;
  const [state, setState] = useState(() => cabinetStore.get());

  const done = items.filter((i) => state[i.id]?.have).length;

  const update = (item, patch) => {
    setState(cabinetStore.set(item.id, patch));
    if ("expires" in patch) {
      scheduleExpiry({
        id: item.id,
        title: t("cabinet.alertAction"),
        expires: patch.expires,
        texts: { soon: t("cabinet.notifySoon", { item: item.title }), expired: t("cabinet.notifyExpired", { item: item.title }) },
      });
    }
  };

  const renderItem = (item) => {
    const entry = state[item.id] || {};
    const expiry = expiryState(entry.expires);
    return (
      <Card key={item.id} style={styles.item}>
        <H3>{item.title}</H3>
        <T>{item.description}</T>

        <CheckRow
          checked={Boolean(entry.have)}
          onChange={(have) => update(item, { have })}
          label={t("cabinet.have")}
          accessibilityLabel={`${item.title}: ${t("cabinet.have")}`}
        />

        <DateField kind="expiry" label={t("cabinet.expires")} value={entry.expires || ""} onChange={(expires) => update(item, { expires })} />
        {expiry === "expired" && <Badge variant="emergency" label={t("cabinet.expired")} />}
        {expiry === "soon" && <Badge label={t("cabinet.expiresSoon")} style={styles.soon} />}
      </Card>
    );
  };

  const renderOwn = (entry) => {
    const expiry = expiryState(entry.expires);
    return (
      <Card key={entry.id} style={styles.item}>
        <H3>{entry.name}</H3>
        {entry.note ? <T>{entry.note}</T> : null}
        {entry.expires ? <Muted>{t("cabinet.expiresOn", { date: formatDate(entry.expires, lang) })}</Muted> : null}
        {expiry === "expired" && <Badge variant="emergency" label={t("cabinet.expired")} />}
        {expiry === "soon" && <Badge label={t("cabinet.expiresSoon")} style={styles.soon} />}
        <DocumentGallery title={entry.name} pages={entry.photoDocs} height={110} />
        <Button
          variant="outline"
          icon={Pencil}
          label={t("common.edit")}
          accessibilityLabel={`${entry.name}: ${t("common.edit")}`}
          onPress={() => router.push(`/cabinet/edit?id=${entry.id}`)}
        />
      </Card>
    );
  };

  return (
    <Screen title={t("cabinet.title")} keyboard>
      <SectionHeader level={1} icon={BriefcaseMedical} title={t("cabinet.title")} subtitle={t("cabinet.intro")} />
      {translation.needsTranslation && <TranslationStatus status={translation.status} showButtons={false} />}

      <View style={styles.progressRow}>
        <Progress value={items.length ? (done / items.length) * 100 : 0} color={GREEN.main} style={styles.flex} />
        <Muted size="sm" weight="semibold" accessibilityLiveRegion="polite">
          {t("cabinet.progress", { done, total: items.length })}
        </Muted>
      </View>

      <View style={styles.gap}>
        <H2>{t("cabinet.supplies")}</H2>
        {items.map(renderItem)}
      </View>

      <View style={styles.gap}>
        <H2>{t("cabinet.ownTitle")}</H2>
        <T>{t("cabinet.ownIntro")}</T>
        <Notice tone={colors.calm} icon={MessageCircleQuestion} weight="semibold" alert={false}>
          {t("cabinet.ownAsk")}
        </Notice>
        {own.length ? own.map(renderOwn) : <Muted>{t("cabinet.ownEmpty")}</Muted>}
        <Button variant="outline" size="lg" icon={Plus} label={t("cabinet.ownAdd")} onPress={() => router.push("/cabinet/edit")} />
      </View>

      <Card style={styles.gap}>
        <H2>{t("cabinet.moreTitle")}</H2>
        <T>{t("cabinet.moreText")}</T>
        <Button
          variant="outline"
          icon={ExternalLink}
          label={t("cabinet.kitSource")}
          accessibilityHint={t("common.externalLink")}
          onPress={() => openExternal(KIT_SOURCE)}
        />
        {lang !== "de" && <Muted size="sm">{t("guides.germanOnly")}</Muted>}
      </Card>

      <Notice tone={colors.calm} icon={Info}>
        {t("cabinet.medHint")}
      </Notice>
      <Button variant="outline" size="lg" icon={Pill} label={t("cabinet.toPharmacy")} onPress={() => router.push("/pharmacy")} />
      <LegalNote>{t("cabinet.noAdvice")}</LegalNote>
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap: { gap: 12 },
  item: { gap: 10 },
  flex: { flex: 1 },
  progressRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  soon: { backgroundColor: colors.ampel.orange.soft },
});
