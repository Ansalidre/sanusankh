import { useCallback, useState } from "react";
import { Image, Modal, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { ExternalLink, HardDrive, Info, Pencil, Phone, Plus, ShieldPlus, Trash2, X } from "lucide-react-native";
import { providerLabel } from "@/components/InsuranceFields";
import LegalNote from "@/components/LegalNote";
import Notice from "@/components/Notice";
import Screen from "@/components/Screen";
import SectionHeader from "@/components/SectionHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Collapsible } from "@/components/ui/Collapsible";
import { Icon } from "@/components/ui/Icon";
import { SelectField } from "@/components/ui/SelectField";
import { H2, H3, Muted, T } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { confirm } from "@/lib/confirm";
import { useI18n } from "@/lib/i18n";
import { EMPTY_INSURANCE, GESUNDHEITSID_LINKS, hasInsurance, insuranceOf, ownProfile, profileScans } from "@/lib/insurance";
import { openExternal, useCall } from "@/lib/links";
import { deleteUnusedScans } from "@/lib/scans";
import { profiles } from "@/lib/storage";
import { colors } from "@/lib/theme";

function Row({ label, value, ltr }) {
  if (!value) return null;
  return (
    <View style={styles.row}>
      <Muted size="sm">{label}</Muted>
      <T ltr={ltr} weight="semibold" selectable>
        {value}
      </T>
    </View>
  );
}

/**
 * „Meine Versicherung“: Versicherungsangaben je Notfallpass-Profil (profile.insurance), nur auf dem Gerät.
 * Öffnet das als „ich“ markierte bzw. erste Profil; Umschalter auf die anderen Profile.
 */
export default function Insurance() {
  const { t } = useI18n();
  const toast = useToast();
  const call = useCall();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();
  const [list, setList] = useState(() => profiles.list());
  const [selectedId, setSelectedId] = useState(() => params.id || ownProfile(profiles.list())?.id || null);
  const [photo, setPhoto] = useState(null);

  useFocusEffect(
    useCallback(() => {
      setList(profiles.list());
    }, []),
  );

  const profile = list.find((p) => p.id === selectedId) || ownProfile(list);
  const ins = insuranceOf(profile);
  const filled = hasInsurance(ins);
  const photos = [
    { uri: ins.cardFront, label: t("ins.front") },
    { uri: ins.cardBack, label: t("ins.back") },
  ].filter((p) => p.uri);
  const gidParts = ins.type === "statutory" ? ["statutory"] : ins.type === "private" ? ["private"] : ["statutory", "private"];

  const remove = () => {
    confirm(t("ins.deleteTitle"), t("ins.deleteText", { name: profile.name }), t("common.delete"), t("common.cancel"), () => {
      deleteUnusedScans(profileScans(profile), profileScans({ ...profile, insurance: EMPTY_INSURANCE }));
      profiles.save({ ...profile, insurance: EMPTY_INSURANCE });
      setList(profiles.list());
      toast(t("ins.deleted"));
    });
  };

  return (
    <Screen title={t("ins.title")}>
      <SectionHeader level={1} icon={ShieldPlus} title={t("ins.title")} subtitle={t("ins.intro")} />

      <Notice tone={colors.calm} icon={Info} weight="semibold">
        {t("ins.hint")}
      </Notice>

      {!profile ? (
        <Card style={styles.gap}>
          <H2>{t("ins.noProfileTitle")}</H2>
          <T>{t("ins.noProfileText")}</T>
          <Button icon={Plus} label={t("pass.new")} onPress={() => router.push("/profile/new")} />
        </Card>
      ) : (
        <>
          {list.length > 1 && (
            <SelectField
              label={t("ins.profile")}
              value={profile.id}
              onChange={setSelectedId}
              options={list.map((p) => ({ value: p.id, label: p.isSelf ? t("ins.selfMark", { name: p.name }) : p.name }))}
            />
          )}

          <Card style={styles.gap}>
            <H2>{profile.name}</H2>
            {filled ? (
              <>
                <Row label={t("ins.type")} value={ins.type && t(`ins.type.${ins.type}`)} />
                <Row label={t(providerLabel(ins.type))} value={ins.provider} />
                <Row label={t("ins.number")} value={ins.number} ltr />
                <Row label={t("ins.planShort")} value={ins.plan} />
                {ins.phone ? (
                  <View style={styles.row}>
                    <Muted size="sm">{t("ins.phone")}</Muted>
                    <Button variant="outline" icon={Phone} label={ins.phone} onPress={() => call(ins.phone)} style={styles.start} />
                  </View>
                ) : null}
                <Row label={t("ins.note")} value={ins.note} />
                {photos.length > 0 && (
                  <View style={styles.photos}>
                    {photos.map((p) => (
                      <Pressable
                        key={p.uri}
                        onPress={() => setPhoto(p)}
                        accessibilityRole="imagebutton"
                        accessibilityLabel={t("ins.photoOpen", { side: p.label })}
                        style={styles.thumbWrap}
                      >
                        <Image source={{ uri: p.uri }} style={styles.thumb} resizeMode="contain" />
                        <Muted size="sm" align="center">
                          {p.label}
                        </Muted>
                      </Pressable>
                    ))}
                  </View>
                )}
                <Muted size="sm">{t(ins.showInPass ? "ins.visibleInPass" : "ins.hiddenInPass")}</Muted>
                <Button variant="outline" icon={Pencil} label={t("common.edit")} onPress={() => router.push(`/insurance/edit?id=${profile.id}`)} />
                <Button variant="ghost" icon={Trash2} label={t("ins.delete")} onPress={remove} />
              </>
            ) : (
              <>
                <Muted>{t("ins.emptyText", { name: profile.name })}</Muted>
                <Button icon={Plus} label={t("ins.add")} onPress={() => router.push(`/insurance/edit?id=${profile.id}`)} />
              </>
            )}
          </Card>
        </>
      )}

      <Card style={styles.collapse}>
        <Collapsible header={<H2>{t("ins.gidTitle")}</H2>} accessibilityLabel={t("ins.gidTitle")}>
          <View style={styles.gap}>
            <T>{t("ins.gidText")}</T>
            {gidParts.map((part) => (
              <View key={part} style={styles.row}>
                <H3>{t(`ins.type.${part}`)}</H3>
                <T>{t(part === "statutory" ? "ins.gidStatutory" : "ins.gidPrivate")}</T>
              </View>
            ))}
            <Muted size="sm">{t("ins.gidLinks")}</Muted>
            {GESUNDHEITSID_LINKS.map((l) => (
              <Button
                key={l.url}
                variant="outline"
                icon={ExternalLink}
                label={t(l.key)}
                accessibilityHint={t("common.externalLink")}
                onPress={() => openExternal(l.url)}
              />
            ))}
          </View>
        </Collapsible>
      </Card>

      <Card style={styles.gap}>
        <View style={styles.titleRow}>
          <Icon as={HardDrive} color={colors.primary} />
          <H2 style={styles.flex}>{t("ins.storageTitle")}</H2>
        </View>
        <T>{t("ins.storageText")}</T>
        <Button variant="link" size="sm" label={t("ins.deleteAllHint")} onPress={() => router.navigate("/more")} style={styles.start} />
      </Card>

      <LegalNote>{t("ins.noAdvice")}</LegalNote>

      <Modal visible={Boolean(photo)} animationType="fade" onRequestClose={() => setPhoto(null)} supportedOrientations={["portrait", "landscape"]}>
        <View style={[styles.modal, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 8 }]}>
          <View style={styles.modalBar}>
            <T weight="bold" size="lg" color="#fff" style={styles.flex}>
              {photo?.label}
            </T>
            <Pressable onPress={() => setPhoto(null)} accessibilityRole="button" accessibilityLabel={t("common.close")} style={styles.close}>
              <Icon as={X} size={30} color="#fff" />
            </Pressable>
          </View>
          {photo && <Image source={{ uri: photo.uri }} style={styles.full} resizeMode="contain" accessibilityLabel={photo.label} />}
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap: { gap: 12 },
  collapse: { paddingVertical: 4 },
  row: { gap: 4 },
  start: { alignSelf: "flex-start" },
  flex: { flex: 1 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  photos: { flexDirection: "row", gap: 10 },
  thumbWrap: { flex: 1, gap: 4 },
  thumb: { width: "100%", height: 110, borderRadius: 10, backgroundColor: "#F3F5F7" },
  modal: { flex: 1, backgroundColor: "#000" },
  modalBar: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingBottom: 8 },
  close: { width: 52, height: 52, borderRadius: 26, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
  full: { flex: 1, width: "100%" },
});
