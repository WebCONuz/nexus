import type { NextConfig } from "next";
import { legacyRedirects } from "./legacy-routes";
import { defaultLocale, locale } from "./src/shared/i18n/config";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Keep `next dev` from writing its own files to the project root.
  agentRules: false,
  experimental: { agentUpgrade: false },
  /** Uzbek lives at "/". A build in another language lives under its own prefix, such as "/en". */
  basePath: locale === defaultLocale ? "" : `/${locale}`,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  redirects: () => Promise.resolve([...legacyRedirects]),
};

export default nextConfig;
