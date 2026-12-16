import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { siteConfig } from "@/shared/config/site";
import { fontVariables } from "./fonts";
import { Providers } from "./providers";
import "@/shared/styles/globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: siteConfig.title, template: `%s · ${siteConfig.name}` },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: siteConfig.title,
    description: siteConfig.description,
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: siteConfig.themeColor,
  colorScheme: "dark",
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // MotionProvider sets data-reduced-motion on the client.
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <body>
        <a
          href="#main"
          className="fixed top-4 left-4 z-100 -translate-y-20 rounded-full bg-ink px-5 py-3 text-ink-inverse type-label-m focus:translate-y-0"
        >
          Skip to content
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
