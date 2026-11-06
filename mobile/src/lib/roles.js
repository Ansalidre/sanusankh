/*
 * Rollen der Notfallpass-Profile: Ich (höchstens ein Profil, immer zuerst), Ehe- oder Lebenspartner(in),
 * Kind (mehrere, durchnummeriert) und weitere Person (z. B. Eltern, die man betreut).
 * Reine Hilfsfunktionen ohne React, damit sie auch im Test laufen.
 */

export const ROLES = ["self", "partner", "child", "other"];

// Von wem die Kasse übernommen werden kann (Familienversicherung): Kinder von den Eltern, Partner gegenseitig.
const COPY_FROM = { self: ["partner"], partner: ["self"], child: ["self", "partner"], other: [] };

export function roleOf(profile) {
  return ROLES.includes(profile?.role) ? profile.role : "other";
}

/**
 * Ältere Profile ohne Rolle: das als „ich“ markierte (sonst das erste) wird „Ich“, die übrigen „Weitere Person“.
 * Gibt es mehrere „Ich“, bleibt nur das erste. Das alte Feld `isSelf` entfällt.
 */
export function migrateRoles(list) {
  const fresh = !list.some((p) => ROLES.includes(p?.role));
  const marked = list.findIndex((p) => p?.isSelf);
  const selfIndex = fresh ? Math.max(marked, 0) : -1;
  let hasSelf = false;
  return list.map((p, i) => {
    const { isSelf: _old, ...rest } = p;
    let role = ROLES.includes(p.role) ? p.role : i === selfIndex ? "self" : "other";
    if (role === "self") {
      if (hasSelf) role = "other";
      hasSelf = true;
    }
    return { ...rest, role };
  });
}

/** Reihenfolge für die Übersicht: Ich, Partner, Kinder, weitere Personen; innerhalb einer Rolle wie angelegt. */
export function sortProfiles(list) {
  return list
    .map((p, i) => [p, i])
    .sort(([a, i], [b, j]) => ROLES.indexOf(roleOf(a)) - ROLES.indexOf(roleOf(b)) || i - j)
    .map(([p]) => p);
}

/** Nummer eines Kinds in der sortierten Liste – 0, wenn es nur ein Kind gibt. */
export function childNumber(profile, list) {
  const children = sortProfiles(list).filter((p) => roleOf(p) === "child");
  return children.length > 1 ? children.findIndex((p) => p.id === profile.id) + 1 : 0;
}

/** Übersetzungsschlüssel und Werte für die Bezeichnung der Rolle, z. B. ["role.childN", { n: 2 }]. */
export function roleLabel(profile, list) {
  const role = roleOf(profile);
  const n = role === "child" ? childNumber(profile, list) : 0;
  return n ? ["role.childN", { n }] : [`role.${role}`, {}];
}

/** Das „Ich“-Profil außer `exceptId` (oder null). */
export function selfProfile(list, exceptId) {
  return list.find((p) => roleOf(p) === "self" && p.id !== exceptId) || null;
}

/** Profile, deren Kasse ein Profil mit `role` übernehmen kann (nur mit eingetragener Kasse). */
export function insuranceSources(role, list, exceptId) {
  const from = COPY_FROM[ROLES.includes(role) ? role : "other"];
  return sortProfiles(list).filter((p) => p.id !== exceptId && from.includes(roleOf(p)) && p.insurance?.provider);
}
