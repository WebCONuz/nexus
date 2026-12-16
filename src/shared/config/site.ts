export const siteConfig = {
  name: "NEXUS",
  title: "NEXUS — Digital Universe",
  description:
    "An immersive 3D space-exploration platform. Navigate four living galaxies, study celestial objects and build your own archive of discoveries.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  /** Keep in sync with --nx-void-black. Browser chrome cannot read CSS variables. */
  themeColor: "#070a12",
} as const;
