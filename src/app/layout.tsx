import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { languageTag, messages } from "@/shared/i18n";
import { siteConfig } from "@/shared/config/site";
import { fontVariables } from "./fonts";
import { Providers } from "./providers";
import "@/shared/styles/globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: siteConfig.title, template: `%s · ${siteConfig.name}` },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  // Without a title and description here, every page shares its own.
  openGraph: { type: "website", siteName: siteConfig.name },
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
    <html lang={languageTag} className={fontVariables} suppressHydrationWarning>
      <body>
        <a
          href="#main"
          className="fixed top-4 left-4 z-100 -translate-y-20 rounded-full bg-ink px-5 py-3 text-ink-inverse type-label-m focus:translate-y-0"
        >
          {messages.shell.skip}
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
