import { messages } from "@/shared/i18n";

export const siteConfig = {
  name: "NEXUS",
  title: messages.site.title,
  description: messages.site.description,
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  /** Keep in sync with --nx-void-black. Browser chrome cannot read CSS variables. */
  themeColor: "#070a12",
} as const;
