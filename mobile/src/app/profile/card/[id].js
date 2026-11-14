import { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Printer, Share2, ShieldCheck } from "lucide-react-native";
import LegalNote from "@/components/LegalNote";
import NotFound from "@/components/NotFound";
import Notice from "@/components/Notice";
import Screen from "@/components/Screen";
import SectionHeader from "@/components/SectionHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CheckRow } from "@/components/ui/CheckRow";
import { Collapsible } from "@/components/ui/Collapsible";
import { Segmented } from "@/components/ui/Segmented";
import { H2, Muted, T } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { availableFields, buildCardHtml, defaultSelection, FIELD_LABELS, prepareCard } from "@/lib/emergencyCard";
import { useI18n } from "@/lib/i18n";
import { CARD_FOLDER, printHtml, shareReport } from "@/lib/shareReport";
import { profiles } from "@/lib/storage";
import { colors } from "@/lib/theme";
import { translate } from "@/lib/translations";
import { toIsoDate } from "@/lib/utils";

const PROBLEM_TEXT = { empty: "card.empty", tooLong: "card.tooLong" };

/** Notfallkarte (Portemonnaie) oder A4-Blatt (Notfalldose) aus einem Notfallpass – nur auf dem Gerät erzeugt. */
export default function EmergencyCard() {
  const { id } = useLocalSearchParams();
  const { t, lang, rtl } = useI18n();
  const toast = useToast();
  const profile = profiles.get(id);
  const [format, setFormat] = useState("card");
  const [selection, setSelection] = useState(() => (profile ? defaultSelection(profile, translate) : []));
  const [withQr, setWithQr] = useState(true);
  const [busy, setBusy] = useState(false);
  const asOf = toIsoDate(new Date());

  const fields = useMemo(() => (profile ? availableFields(profile, translate) : []), [profile]);
  const options = { profile, selection, format, withQr, asOf, lang, rtl, t: translate };
  const prep = profile ? prepareCard(options) : null;

  if (!profile) {
    return (
      <Screen title={t("pass.notFound")}>
        <NotFound title="pass.notFound" text="pass.emptyText" back={{ to: "/pass", label: "pass.title" }} />
      </Screen>
    );
  }

  const toggle = (field) => (on) => setSelection((s) => (on ? [...s, field] : s.filter((f) => f !== field)));
  const problemText = prep.problem
    ? prep.problem === "qrTooLong"
      ? t(format === "card" ? "card.qrTooLong" : "card.qrTooLongA4")
      : t(PROBLEM_TEXT[prep.problem])
    : null;

  const run = async (kind) => {
    setBusy(true);
    try {
      const html = buildCardHtml(options);
      if (kind === "print") await printHtml(html);
      else {
        const name = format === "card" ? "Notfallkarte" : "Notfallblatt";
        await shareReport({ html, fileName: `${name}-${asOf}.pdf`, dialogTitle: t("card.title"), folder: CARD_FOLDER });
      }
    } catch {
      toast(t("card.error"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen title={t("card.title")}>
      <SectionHeader level={1} icon={Printer} title={t("card.title")} subtitle={t("card.intro", { name: profile.name })} />

      <Card style={styles.gap}>
        <H2>{t("card.format")}</H2>
        <Segmented
          accessibilityLabel={t("card.format")}
          value={format}
          onChange={setFormat}
          options={[
            { value: "card", label: t("card.formatCard") },
            { value: "a4", label: t("card.formatA4") },
          ]}
        />
        <Muted>{t(format === "card" ? "card.formatCardText" : "card.formatA4Text")}</Muted>
      </Card>

      <Card style={styles.gap}>
        <H2>{t("card.fields")}</H2>
        <Notice tone={colors.calm} icon={ShieldCheck} alert={false}>
          {t("card.paperHint")}
        </Notice>
        {fields.map((field) => (
          <CheckRow key={field} checked={selection.includes(field)} onChange={toggle(field)} label={t(FIELD_LABELS[field])} />
        ))}
      </Card>

      <Card style={styles.gap}>
        <CheckRow checked={withQr} onChange={setWithQr} label={t("card.qr")} hint={t("card.qrHint")} />
        {withQr && prep.entries.length ? (
          <Collapsible header={<T weight="semibold">{t("card.qrPreview")}</T>} accessibilityLabel={t("card.qrPreview")}>
            <View style={styles.preview}>
              <T selectable size="sm">
                {prep.text}
              </T>
            </View>
          </Collapsible>
        ) : null}
      </Card>

      {problemText ? <Notice>{problemText}</Notice> : null}

      <View style={styles.gap}>
        <Muted>{t("card.printHint")}</Muted>
        <Button size="lg" icon={Printer} label={t("card.print")} onPress={() => run("print")} disabled={busy || Boolean(prep.problem)} />
        <Button
          size="lg"
          variant="outline"
          icon={Share2}
          label={t("card.share")}
          onPress={() => run("share")}
          disabled={busy || Boolean(prep.problem)}
        />
      </View>

      <LegalNote>{t("card.local")}</LegalNote>
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap: { gap: 12 },
  preview: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 12, backgroundColor: colors.muted },
});
