import { useState } from "react";
import { Alert, Image, Modal, Platform, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ArrowDown, ArrowUp, Camera, ChevronLeft, ChevronRight, FileText, FolderOpen, Image as ImageIcon, Info, Trash2, X } from "lucide-react-native";
import Notice from "@/components/Notice";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Muted, T } from "@/components/ui/Text";
import { addPages, backupHintKey, movePage, removePage } from "@/lib/documents";
import { useI18n } from "@/lib/i18n";
import { deleteScan, openPdf, pickPages } from "@/lib/scans";
import { colors, radius, TAP } from "@/lib/theme";

/*
 * Gemeinsame Komponenten für Dokumente (Medikationsplan, Patientenverfügung, Versicherungskarte):
 * - DocumentPages: Seiten hinzufügen (Kamera, Fotos, Datei), groß ansehen, Reihenfolge ändern, entfernen.
 * - DocumentGallery: Seiten anzeigen und groß öffnen (z. B. im Vollbild-Notfallpass).
 * Die App liest die Dateien nicht aus und wertet sie nicht aus.
 */

const ERRORS = { permission: "doc.permission", tooLarge: "doc.errorSize", type: "doc.errorType", noViewer: "doc.noViewer" };
const SOURCES = [
  { key: "camera", icon: Camera, label: "doc.camera" },
  { key: "library", icon: ImageIcon, label: "doc.library" },
  { key: "file", icon: FolderOpen, label: "doc.file" },
];

function useOpenPdf(title) {
  const { t } = useI18n();
  return (uri) =>
    openPdf(uri).catch((e) => {
      Alert.alert(title, t(ERRORS[e.code] || "doc.error"));
    });
}

function Thumb({ page, height, onPress, label }) {
  const { t } = useI18n();
  return (
    <Pressable onPress={onPress} accessibilityRole={page.type === "pdf" ? "button" : "imagebutton"} accessibilityLabel={label} style={[styles.thumb, { height: page.type === "pdf" ? Math.min(height, 120) : height }]}>
      {page.type === "pdf" ? (
        <View style={styles.pdf}>
          <Icon as={FileText} size={32} color={colors.primary} />
          <T size="sm" weight="semibold" align="center" numberOfLines={2}>
            {page.name || t("doc.pdf")}
          </T>
          {height > 100 ? (
            <T size="sm" weight="semibold" color={colors.primary}>
              {t("doc.openPdf")}
            </T>
          ) : null}
        </View>
      ) : (
        <Image source={{ uri: page.uri }} style={styles.fill} resizeMode="contain" />
      )}
    </Pressable>
  );
}

/** Vollbild-Ansicht der Seiten zum Vorzeigen; ein PDF öffnet sich in einer Anzeige-App des Geräts. */
export function DocumentViewer({ title, pages, index, onIndex, onClose }) {
  const { t, rtl } = useI18n();
  const insets = useSafeAreaInsets();
  const open = useOpenPdf(title);
  const page = index === null ? null : pages[index];
  const total = pages.length;
  return (
    <Modal visible={Boolean(page)} animationType="fade" onRequestClose={onClose} supportedOrientations={["portrait", "landscape"]}>
      <View style={[styles.modal, { direction: rtl ? "rtl" : "ltr", paddingTop: insets.top + 8, paddingBottom: insets.bottom + 8 }]}>
        <View style={styles.modalBar}>
          <View style={styles.flex}>
            <T weight="bold" size="lg" color="#fff" numberOfLines={1}>
              {title}
            </T>
            {total > 1 ? <T color="#fff">{t("doc.pageOf", { n: index + 1, total })}</T> : null}
          </View>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={t("common.close")} style={styles.round}>
            <Icon as={X} size={30} color="#fff" />
          </Pressable>
        </View>
        {page?.type === "pdf" ? (
          <View style={styles.pdfFull}>
            <Icon as={FileText} size={72} color="#fff" />
            <T weight="semibold" size="lg" color="#fff" align="center">
              {page.name || t("doc.pdf")}
            </T>
            <Button variant="secondary" size="lg" icon={FolderOpen} label={t("doc.openPdf")} onPress={() => open(page.uri)} />
            <T color="#fff" align="center">
              {t("doc.pdfHint")}
            </T>
          </View>
        ) : page ? (
          <Image source={{ uri: page.uri }} style={styles.full} resizeMode="contain" accessibilityLabel={t("doc.pageOf", { n: index + 1, total })} />
        ) : null}
        {total > 1 ? (
          <View style={styles.pager}>
            <Pressable
              onPress={() => onIndex(index - 1)}
              disabled={index === 0}
              accessibilityRole="button"
              accessibilityLabel={t("doc.prev")}
              accessibilityState={{ disabled: index === 0 }}
              style={[styles.round, index === 0 && styles.off]}
            >
              <Icon as={ChevronLeft} size={30} color="#fff" flip />
            </Pressable>
            <Pressable
              onPress={() => onIndex(index + 1)}
              disabled={index === total - 1}
              accessibilityRole="button"
              accessibilityLabel={t("doc.next")}
              accessibilityState={{ disabled: index === total - 1 }}
              style={[styles.round, index === total - 1 && styles.off]}
            >
              <Icon as={ChevronRight} size={30} color="#fff" flip />
            </Pressable>
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

/** Seiten als Vorschaubilder; Antippen öffnet die Vollbild-Ansicht (bzw. das PDF). `wide`: eine Seite je Zeile. */
export function DocumentGallery({ title, pages, height = 130, wide = false }) {
  const { t } = useI18n();
  const [index, setIndex] = useState(null);
  const open = useOpenPdf(title);
  if (!pages?.length) return null;
  const total = pages.length;
  return (
    <View style={styles.grid}>
      {pages.map((page, i) => (
        <View key={page.id} style={[styles.cell, wide && styles.wide]}>
          <Thumb
            page={page}
            height={height}
            onPress={() => (page.type === "pdf" ? open(page.uri) : setIndex(i))}
            label={page.type === "pdf" ? `${t("doc.openPdf")}: ${page.name || t("doc.pdf")}` : t("doc.show", { n: i + 1, total })}
          />
          {total > 1 ? (
            <Muted size="sm" align="center">
              {t("doc.pageOf", { n: i + 1, total })}
            </Muted>
          ) : null}
        </View>
      ))}
      <DocumentViewer title={title} pages={pages} index={index} onIndex={setIndex} onClose={() => setIndex(null)} />
    </View>
  );
}

function SmallButton({ icon, label, onPress, disabled }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [styles.small, pressed && { backgroundColor: colors.accent }, disabled && styles.off]}
    >
      <Icon as={icon} color={colors.primary} />
    </Pressable>
  );
}

/**
 * Seiten eines Dokuments bearbeiten. Speichert nichts selbst: neu hinzugefügte Dateien, die gleich wieder
 * entfernt werden, löscht es sofort; alles andere räumt der Aufrufer beim Speichern bzw. Abbrechen auf
 * (`deleteUnusedScans`). `saved` sind die gespeicherten Seiten (bleiben bis zum Speichern erhalten).
 */
export function DocumentPages({ title, hint, value, onChange, folder, saved, max, sources = ["camera", "library", "file"] }) {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  const [index, setIndex] = useState(null);
  const open = useOpenPdf(title);
  const pages = value || [];
  const keep = new Set((saved || []).map((p) => p.uri));
  const full = pages.length >= max;
  const backupHint = backupHintKey(folder, Platform.OS, Platform.Version);

  const add = async (source) => {
    setBusy(true);
    try {
      const added = await pickPages(source, folder, max - pages.length);
      const result = addPages(pages, added, max);
      result.dropped.forEach((p) => deleteScan(p.uri));
      onChange(result.pages);
      if (result.dropped.length) Alert.alert(title, t("doc.max", { max }));
    } catch (e) {
      Alert.alert(title, t(ERRORS[e.code] || "doc.error"));
    } finally {
      setBusy(false);
    }
  };

  const remove = (i) => {
    if (!keep.has(pages[i].uri)) deleteScan(pages[i].uri);
    onChange(removePage(pages, i));
  };

  return (
    <View style={styles.editor}>
      <T weight="semibold">{title}</T>
      {hint ? (
        <Notice tone={colors.calm} icon={Info} alert={false}>
          {hint}
        </Notice>
      ) : null}
      {pages.map((page, i) => (
        <View key={page.id} style={styles.row}>
          <View style={styles.rowThumb}>
            <Thumb
              page={page}
              height={84}
              onPress={() => (page.type === "pdf" ? open(page.uri) : setIndex(i))}
              label={page.type === "pdf" ? `${t("doc.openPdf")}: ${page.name || t("doc.pdf")}` : t("doc.show", { n: i + 1, total: pages.length })}
            />
          </View>
          <View style={styles.rowText}>
            <T weight="semibold">{t("doc.page", { n: i + 1 })}</T>
            <Muted size="sm" numberOfLines={1}>
              {page.type === "pdf" ? page.name || t("doc.pdf") : t("doc.photo")}
            </Muted>
          </View>
          <SmallButton icon={ArrowUp} label={t("doc.moveUp", { n: i + 1 })} disabled={i === 0} onPress={() => onChange(movePage(pages, i, -1))} />
          <SmallButton icon={ArrowDown} label={t("doc.moveDown", { n: i + 1 })} disabled={i === pages.length - 1} onPress={() => onChange(movePage(pages, i, 1))} />
          <SmallButton icon={Trash2} label={t("doc.remove", { n: i + 1 })} onPress={() => remove(i)} />
        </View>
      ))}
      {full ? (
        <Muted size="sm">{t("doc.max", { max })}</Muted>
      ) : (
        <View style={styles.buttons}>
          {SOURCES.filter((s) => sources.includes(s.key)).map((s) => (
            <Button
              key={s.key}
              variant="outline"
              icon={s.icon}
              label={t(s.label)}
              accessibilityLabel={`${title}: ${t(s.label)}`}
              disabled={busy}
              onPress={() => add(s.key)}
            />
          ))}
        </View>
      )}
      {backupHint ? <Muted size="sm">{t(backupHint)}</Muted> : null}
      <DocumentViewer title={title} pages={pages} index={index} onIndex={setIndex} onClose={() => setIndex(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  editor: { gap: 10 },
  buttons: { gap: 8 },
  row: { flexDirection: "row", alignItems: "center", gap: 6, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 6, backgroundColor: colors.card },
  rowThumb: { width: 72 },
  rowText: { flex: 1, gap: 2 },
  small: { width: TAP - 8, height: TAP - 8, borderRadius: radius.md, alignItems: "center", justifyContent: "center" },
  off: { opacity: 0.35 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  cell: { width: "47%", gap: 4 },
  wide: { width: "100%" },
  thumb: { width: "100%", borderRadius: 10, overflow: "hidden", backgroundColor: colors.muted },
  fill: { width: "100%", height: "100%" },
  pdf: { flex: 1, alignItems: "center", justifyContent: "center", gap: 6, padding: 8, borderWidth: 1, borderColor: colors.border, borderRadius: 10 },
  modal: { flex: 1, backgroundColor: "#000" },
  modalBar: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingBottom: 8 },
  flex: { flex: 1 },
  round: { width: 52, height: 52, borderRadius: 26, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
  full: { flex: 1, width: "100%" },
  pdfFull: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16, paddingHorizontal: 24 },
  pager: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 16, paddingTop: 8 },
});
