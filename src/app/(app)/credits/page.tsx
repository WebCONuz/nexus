import type { Metadata } from "next";
import Image from "next/image";
import {
  assetKeys,
  assets,
  getAsset,
  getCommonsUrl,
  textureSources,
  type AssetLicence,
  type CommonsSource,
} from "@/shared/config/assets";
import { messages } from "@/shared/i18n";

const texts = messages.sources.credits;

export const metadata: Metadata = { title: texts.name, description: texts.lead };

/** Public domain files need no licence text, the others have to link to it. */
const licenceUrls: Partial<Record<AssetLicence, string>> = {
  "CC BY 4.0": "https://creativecommons.org/licenses/by/4.0/",
  "CC BY-SA 2.5": "https://creativecommons.org/licenses/by-sa/2.5/",
  "CC BY-SA 3.0": "https://creativecommons.org/licenses/by-sa/3.0/",
  "CC BY-SA 3.0 IGO": "https://creativecommons.org/licenses/by-sa/3.0/igo/",
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
};

const linkStyle =
  "rounded-sm underline decoration-line-strong underline-offset-4 transition-colors duration-fast hover:text-signal";

export default function CreditsPage() {
  return (
    <div className="page-container pt-32 pb-20">
      <header className="max-w-180">
        <p className="type-overline text-ink-secondary">{texts.name}</p>
        <h1 className="mt-4 type-h1">{texts.title}</h1>
        <p className="mt-4 text-ink-secondary type-body-m">{texts.lead}</p>
      </header>

      <section aria-labelledby="pictures-title" className="mt-16">
        <h2 id="pictures-title" className="type-h3">
          {texts.pictures}
        </h2>
        <ul className="mt-6 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {assetKeys.map((key) => {
            const { src, fit, position } = getAsset(key);
            return (
              <li key={key}>
                <div className="relative aspect-video overflow-hidden rounded-lg border border-line-subtle bg-scene">
                  <Image
                    src={src}
                    alt=""
                    fill
                    sizes="(min-width: 1280px) 300px, (min-width: 640px) 45vw, 90vw"
                    style={{ objectFit: fit, objectPosition: position }}
                  />
                </div>
                <Attribution source={assets[key]} />
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="textures-title" className="mt-20">
        <h2 id="textures-title" className="type-h3">
          {texts.textures}
        </h2>
        <p className="mt-3 max-w-160 text-ink-secondary type-body-s">{texts.textureNote}</p>
        <ul className="mt-4 grid gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Object.entries<CommonsSource>(textureSources).map(([key, source]) => (
            <li key={key}>
              <Attribution source={source} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/** Subject, author, licence and the original: what CC BY and CC BY-SA ask for. */
function Attribution({ source }: { source: CommonsSource }) {
  const licenceUrl = licenceUrls[source.licence];
  return (
    <div className="mt-4">
      <h3 className="type-label-m">{source.subject}</h3>
      <p className="mt-1 wrap-break-word text-ink-secondary type-body-s">{source.credit}</p>
      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 type-data-s text-ink-muted">
        {licenceUrl ? (
          <a href={licenceUrl} target="_blank" rel="license noreferrer" className={linkStyle}>
            {source.licence}
          </a>
        ) : (
          <span>{texts.publicDomain}</span>
        )}
        <a
          href={getCommonsUrl(source)}
          target="_blank"
          rel="noreferrer"
          aria-label={`${texts.original}: ${source.subject}`}
          className={linkStyle}
        >
          {texts.original}
        </a>
      </p>
    </div>
  );
}
