import { useLocalSearchParams } from "expo-router";
import ProfileEditor from "@/components/ProfileEditor";

export default function NewProfile() {
  const { role } = useLocalSearchParams();
  return <ProfileEditor role={role} />;
}
