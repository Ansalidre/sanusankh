import { useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { Info, Plus, Save, ShieldCheck, Trash2 } from "lucide-react-native";
import { DateField } from "@/components/DateField";
import { DocumentPages } from "@/components/Documents";
import InsuranceFields from "@/components/InsuranceFields";
import LegalNote from "@/components/LegalNote";
import Notice from "@/components/Notice";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CheckRow } from "@/components/ui/CheckRow";
import { SelectField } from "@/components/ui/SelectField";
import { H2, Muted } from "@/components/ui/Text";
import { TextField } from "@/components/ui/TextField";
import { useI18n } from "@/lib/i18n";
import { MAX_PAGES, migrateProfile, normalizePages, profileFiles } from "@/lib/documents";
import { EMPTY_INSURANCE, normalizeInsurance } from "@/lib/insurance";
import { ROLES, roleOf, selfProfile } from "@/lib/roles";
import { deleteUnusedScans, SCAN_FOLDERS } from "@/lib/scans";
import { profiles } from "@/lib/storage";
import { colors } from "@/lib/theme";

const BLOOD_TYPES = ["0+", "0−", "A+", "A−", "B+", "B−", "AB+", "AB−"];
const UNKNOWN = "unknown";

const EMPTY_PROFILE = {
  name: "",
  role: "other", // "self" | "partner" | "child" | "other" (lib/roles.js); „Ich“ öffnet sich unter „Meine Versicherung“
  insurance: EMPTY_INSURANCE, // lib/insurance.js
  birthDate: "",
  bloodType: "",
  conditions: "",
  medications: "",
  medicationDocs: [], // Medikationsplan als Fotos/PDF (lib/documents.js)
  allergies: "",
  implants: "", // z. B. Herzschrittmacher – freier Text, auch auf Notfallkarte und QR-Code (lib/emergencyCard.js)
  doctorName: "",
  doctorPhone: "",
  contacts: [{ name: "", relation: "", phone: "" }],
  // Vorsorge (für Rettungskräfte im Vollbild sichtbar)
  directive: "", // "yes" | "no" | ""
  directiveLocation: "",
  proxyName: "",
  proxyPhone: "",
  directiveDocs: [], // Patientenverfügung als Fotos/PDF (lib/documents.js)
  // Bestattungswünsche – nur sichtbar, wenn funeralShare
  funeralProvider: "",
  funeralPhone: "",
  funeralWishes: "",
  funeralShare: false,
};

/** Hervorgehobener Erklärtext im Formular (kurze Sätze, einfache Sprache). */
function Hint({ children }) {
  return (
    <Notice tone={colors.calm} icon={Info} alert={false}>
      {children}
    </Notice>
  );
}

/** Formular für einen Notfallpass. Speichert nichts selbst – `onSubmit(profile)` übernimmt das. `role`: Rolle eines neuen Profils. */
export default function ProfileForm({ initial: stored, role, onSubmit, onCancel }) {
  const { t } = useI18n();
  const nameRef = useRef(null);
  const initial = stored ? migrateProfile(stored) : null;
  const [profile, setProfile] = useState(() => ({
    ...EMPTY_PROFILE,
    ...initial,
    role: initial ? roleOf(initial) : ROLES.includes(role) ? role : "other",
    contacts: initial?.contacts?.length ? initial.contacts : EMPTY_PROFILE.contacts,
    insurance: { ...EMPTY_INSURANCE, ...initial?.insurance },
  }));
  const [error, setError] = useState("");
  const self = selfProfile(profiles.list(), initial?.id);

  const set = (key) => (value) => setProfile((p) => ({ ...p, [key]: value }));
  const setContact = (index, key, value) =>
    setProfile((p) => ({ ...p, contacts: p.contacts.map((c, i) => (i === index ? { ...c, [key]: value } : c)) }));
  const addContact = () => setProfile((p) => ({ ...p, contacts: [...p.contacts, { name: "", relation: "", phone: "" }] }));
  const removeContact = (index) => setProfile((p) => ({ ...p, contacts: p.contacts.filter((_, i) => i !== index) }));

  const submit = () => {
    if (!profile.name.trim()) {
      setError(t("pass.nameRequired"));
      nameRef.current?.focus();
      return;
    }
    // Nicht mehr verwendete Dateien entfernen (entfernt, abgebrochen oder Verfügung nicht mehr auf „ja“)
    const next = {
      ...profile,
      medicationDocs: normalizePages(profile.medicationDocs),
      directiveDocs: profile.directive === "yes" ? normalizePages(profile.directiveDocs) : [],
      insurance: normalizeInsurance(profile.insurance),
    };
    deleteUnusedScans([...profileFiles(initial), ...profileFiles(profile)], profileFiles(next));
    onSubmit({
      ...next,
      name: profile.name.trim(),
      contacts: profile.contacts.filter((c) => c.name.trim() || c.phone.trim()),
    });
  };

  // Abbrechen: neu gewählte, nicht gespeicherte Dateien wieder entfernen.
  const cancel = () => {
    deleteUnusedScans(profileFiles(profile), profileFiles(initial));
    onCancel();
  };

  return (
    <View style={styles.form}>
      <Hint>{t("pass.formIntro")}</Hint>

      <View style={styles.contacts}>
        <SelectField
          label={t("role.label")}
          value={profile.role}
          onChange={set("role")}
          options={ROLES.map((r) => ({ value: r, label: t(`role.${r}`) }))}
        />
        <Muted>{t(`role.${profile.role}Text`)}</Muted>
        {profile.role === "self" && self ? <Hint>{t("role.selfMove", { name: self.name })}</Hint> : null}
      </View>

      <TextField
        inputRef={nameRef}
        label={`${t("pass.name")} *`}
        value={profile.name}
        onChangeText={(v) => {
          setError("");
          set("name")(v);
        }}
        autoComplete="name"
        textContentType="name"
        error={error || undefined}
      />

      <DateField kind="birth" label={t("pass.birth")} value={profile.birthDate} onChange={set("birthDate")} />

      <SelectField
        label={t("pass.blood")}
        value={profile.bloodType || UNKNOWN}
        onChange={(value) => set("bloodType")(value === UNKNOWN ? "" : value)}
        options={[{ value: UNKNOWN, label: t("pass.bloodUnknown") }, ...BLOOD_TYPES.map((b) => ({ value: b, label: b }))]}
      />

      <TextField label={t("pass.conditions")} hint={t("pass.multiHint")} multiline value={profile.conditions} onChangeText={set("conditions")} />
      <Hint>{t("pass.medHint")}</Hint>
      <TextField label={t("pass.medications")} hint={t("pass.multiHint")} multiline value={profile.medications} onChangeText={set("medications")} />
      <DocumentPages
        title={t("pass.medPlan")}
        hint={t("pass.medPlanHint")}
        value={profile.medicationDocs}
        onChange={set("medicationDocs")}
        folder={SCAN_FOLDERS.medication}
        saved={initial?.medicationDocs}
        max={MAX_PAGES.medication}
      />
      <TextField label={t("pass.allergies")} hint={t("pass.multiHint")} multiline value={profile.allergies} onChangeText={set("allergies")} />
      <TextField label={t("pass.implants")} hint={t("pass.implantsHint")} multiline value={profile.implants} onChangeText={set("implants")} />

      <TextField label={t("pass.doctor")} value={profile.doctorName} onChangeText={set("doctorName")} />
      <TextField
        label={t("pass.doctorPhone")}
        ltr
        keyboardType="phone-pad"
        textContentType="telephoneNumber"
        value={profile.doctorPhone}
        onChangeText={set("doctorPhone")}
      />

      <View style={styles.contacts}>
        <H2>{t("pass.contacts")}</H2>
        <Hint>{t("pass.contactsHint")}</Hint>
        {profile.contacts.map((contact, i) => (
          <Card key={i} style={styles.contact}>
            <TextField label={t("pass.contactName")} value={contact.name} onChangeText={(v) => setContact(i, "name", v)} />
            <TextField label={t("pass.contactRelation")} value={contact.relation} onChangeText={(v) => setContact(i, "relation", v)} />
            <TextField
              label={t("pass.contactPhone")}
              ltr
              keyboardType="phone-pad"
              textContentType="telephoneNumber"
              value={contact.phone}
              onChangeText={(v) => setContact(i, "phone", v)}
            />
            <Button variant="ghost" size="sm" icon={Trash2} label={t("pass.removeContact")} onPress={() => removeContact(i)} style={styles.start} />
          </Card>
        ))}
        <Button variant="outline" icon={Plus} label={t("pass.addContact")} onPress={addContact} />
      </View>

      <View style={styles.contacts}>
        <H2>{t("ins.section")}</H2>
        <InsuranceFields value={profile.insurance} onChange={set("insurance")} profileId={initial?.id} role={profile.role} saved={initial?.insurance} />
      </View>

      <View style={styles.contacts}>
        <H2>{t("pass.careTitle")}</H2>
        <Notice tone={colors.calm} icon={ShieldCheck} alert={false}>
          {t("pass.sensitive")}
        </Notice>
        <SelectField
          label={t("pass.directive")}
          value={profile.directive || UNKNOWN}
          onChange={(value) => set("directive")(value === UNKNOWN ? "" : value)}
          options={[
            { value: UNKNOWN, label: t("pass.notStated") },
            { value: "yes", label: t("common.yes") },
            { value: "no", label: t("common.no") },
          ]}
        />
        {profile.directive === "yes" && (
          <>
            <TextField
              label={t("pass.directiveLocation")}
              placeholder={t("pass.directiveLocationHint")}
              value={profile.directiveLocation}
              onChangeText={set("directiveLocation")}
            />
            <DocumentPages
              title={t("pass.scan")}
              hint={t("pass.scanHint")}
              value={profile.directiveDocs}
              onChange={set("directiveDocs")}
              folder={SCAN_FOLDERS.directive}
              saved={initial?.directiveDocs}
              max={MAX_PAGES.directive}
            />
          </>
        )}
        <TextField label={t("pass.proxyName")} value={profile.proxyName} onChangeText={set("proxyName")} />
        <TextField
          label={t("pass.proxyPhone")}
          ltr
          keyboardType="phone-pad"
          textContentType="telephoneNumber"
          value={profile.proxyPhone}
          onChangeText={set("proxyPhone")}
        />
      </View>

      <View style={styles.contacts}>
        <H2>{t("pass.funeralTitle")}</H2>
        <TextField label={t("pass.funeralProvider")} value={profile.funeralProvider} onChangeText={set("funeralProvider")} />
        <TextField
          label={t("pass.funeralPhone")}
          ltr
          keyboardType="phone-pad"
          textContentType="telephoneNumber"
          value={profile.funeralPhone}
          onChangeText={set("funeralPhone")}
        />
        <TextField label={t("pass.funeralWishes")} multiline value={profile.funeralWishes} onChangeText={set("funeralWishes")} />
        <CheckRow checked={profile.funeralShare} onChange={set("funeralShare")} label={t("pass.funeralShare")} hint={t("pass.funeralShareHint")} />
      </View>

      <LegalNote>{t("pass.localOnly")}</LegalNote>

      <View style={styles.actions}>
        <Button size="lg" icon={Save} label={t("common.save")} onPress={submit} />
        <Button size="lg" variant="outline" label={t("common.cancel")} onPress={cancel} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 20 },
  contacts: { gap: 14 },
  contact: { gap: 12 },
  start: { alignSelf: "flex-start" },
  actions: { gap: 12 },
});
