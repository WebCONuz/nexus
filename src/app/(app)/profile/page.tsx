import type { Metadata } from "next";
import { ProfileView } from "@/features/profile";

export const metadata: Metadata = {
  title: "Profile",
  description: "Rank, achievements and recent activity of an Explorer.",
};

export default function ProfilePage() {
  return <ProfileView />;
}
