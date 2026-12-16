import type { Metadata } from "next";
import Link from "next/link";
import { assetKeys, assets, getCommonsUrl } from "@/shared/config/assets";
import { routes } from "@/shared/config/routes";

export const metadata: Metadata = {
  title: "Image credits",
  description: "Sources and licences of the astronomy imagery used in NEXUS.",
};

const licenceUrls: Record<string, string> = {
  "CC BY 2.0": "https://creativecommons.org/licenses/by/2.0/",
  "CC BY 4.0": "https://creativecommons.org/licenses/by/4.0/",
};

export default function CreditsPage() {
  return (
    <main id="main" className="page-container py-24">
      <Link href={routes.home} className="text-signal type-label-m">
        ← NEXUS
      </Link>
      <h1 className="mt-8 type-h1">Image credits</h1>
      <p className="mt-4 max-w-160 text-ink-secondary type-body-m">
        The names in NEXUS are fictional. The pictures are real astronomy imagery and artist
        impressions from NASA, ESA, ESO and STScI. Images were cropped, resized and re-encoded, and
        the surface and cloud maps of Aetherion Prime are derived from the ESO image listed first.
      </p>
      <ul className="mt-12 divide-y divide-line-subtle border-y border-line-subtle">
        {assetKeys.map((key) => {
          const asset = assets[key];
          const licenceUrl = licenceUrls[asset.licence];
          return (
            <li key={key} className="grid gap-2 py-5 md:grid-cols-[1fr_2fr_auto] md:gap-8">
              <p className="type-label-m">{asset.usedFor}</p>
              <div>
                <a
                  href={getCommonsUrl(asset)}
                  className="break-words underline decoration-line-strong underline-offset-4 type-body-s hover:text-signal"
                >
                  {asset.commonsFile}
                </a>
                <p className="text-ink-secondary type-body-s">{asset.credit}</p>
              </div>
              <p className="type-data-s text-ink-muted">
                {licenceUrl ? <a href={licenceUrl}>{asset.licence}</a> : asset.licence}
              </p>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
