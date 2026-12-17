import type { Metadata } from "next";
import { ProfileView } from "@/features/profile";
import { messages } from "@/shared/i18n";

export const metadata: Metadata = {
  title: messages.profile.name,
  description: messages.profile.lead,
};

export default function ProfilePage() {
  return <ProfileView />;
}
