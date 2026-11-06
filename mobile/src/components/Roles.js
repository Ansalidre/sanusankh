import { Pressable, StyleSheet, View } from "react-native";
import { Baby, HeartHandshake, UserRound, Users } from "lucide-react-native";
import IconBubble from "@/components/IconBubble";
import { Muted, T } from "@/components/ui/Text";
import { useI18n } from "@/lib/i18n";
import { ROLES, roleLabel, roleOf } from "@/lib/roles";
import { colors, radius, TAP } from "@/lib/theme";

/*
 * Rollen der Notfallpass-Profile (lib/roles.js): große Knöpfe zur Auswahl beim Anlegen
 * und Symbol mit Bezeichnung in der Übersicht.
 */

export const ROLE_ICONS = { self: UserRound, partner: HeartHandshake, child: Baby, other: Users };

/** Symbol und Bezeichnung der Rolle eines Profils, z. B. „Kind 2“. `list` für die Nummer der Kinder. */
export function RoleTag({ profile, list }) {
  const { t } = useI18n();
  const role = roleOf(profile);
  const [key, values] = roleLabel(profile, list);
  return (
    <View style={styles.tag}>
      <IconBubble icon={ROLE_ICONS[role]} size={40} round />
      <T weight="semibold" color={colors.primary}>
        {t(key, values)}
      </T>
    </View>
  );
}

/**
 * Auswahl der Rolle mit großen Knöpfen und je einem erklärenden Satz.
 * `selfTaken`: Name des bestehenden „Ich“-Profils – dann ist „Ich“ nicht wählbar.
 */
export function RoleChooser({ value, onChange, selfTaken }) {
  const { t } = useI18n();
  return (
    <View style={styles.list} accessibilityRole="radiogroup" accessibilityLabel={t("role.label")}>
      {ROLES.map((role) => {
        const taken = role === "self" && Boolean(selfTaken);
        const active = value === role;
        return (
          <Pressable
            key={role}
            onPress={() => onChange(role)}
            disabled={taken}
            accessibilityRole="radio"
            accessibilityState={{ checked: active, disabled: taken }}
            accessibilityLabel={`${t(`role.${role}`)}. ${taken ? t("role.selfTaken", { name: selfTaken }) : t(`role.${role}Text`)}`}
            style={({ pressed }) => [styles.choice, active && styles.active, pressed && !active && { backgroundColor: colors.accent }, taken && styles.off]}
          >
            <IconBubble icon={ROLE_ICONS[role]} size={56} round bg={active ? colors.primary : colors.accent} color={active ? colors.primaryForeground : colors.primary} />
            <View style={styles.flex}>
              <T size="lg" weight="bold">
                {t(`role.${role}`)}
              </T>
              {taken ? <Muted>{t("role.selfTaken", { name: selfTaken })}</Muted> : <T>{t(`role.${role}Text`)}</T>}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tag: { flexDirection: "row", alignItems: "center", gap: 10 },
  list: { gap: 12 },
  choice: {
    minHeight: TAP + 24,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: 14,
    backgroundColor: colors.card,
  },
  active: { borderColor: colors.primary, backgroundColor: colors.accent },
  off: { opacity: 0.5 },
  flex: { flex: 1, gap: 4 },
});
