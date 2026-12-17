import type { Metadata } from "next";
import { routes } from "@/shared/config/routes";
import { content } from "@/shared/content";
import { messages } from "@/shared/i18n";
import { ArrowRightIcon } from "@/shared/icons";
import { ButtonLink } from "@/shared/ui";

const texts = messages.sources;

export const metadata: Metadata = { title: texts.name, description: texts.lead };

/** Where every figure and event on the site comes from. */
export default function SourcesPage() {
  return (
    <div className="page-container pt-32 pb-20">
      <header className="max-w-180">
        <p className="type-overline text-ink-secondary">{texts.name}</p>
        <h1 className="mt-4 type-h1">{texts.title}</h1>
        <p className="mt-4 text-ink-secondary type-body-m">{texts.lead}</p>
      </header>
      <div className="mt-16 grid gap-x-12 gap-y-16 lg:grid-cols-2">
        {content.sourceGroups.map(({ title, links }) => (
          <section key={title}>
            <h2 className="type-h3">{title}</h2>
            <ul className="mt-6 divide-y divide-line-subtle border-y border-line-subtle">
              {links.map(([label, url, about]) => (
                <li key={url} className="py-4">
                  <a
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-sm wrap-break-word underline decoration-line-strong underline-offset-4 transition-colors duration-fast type-label-m hover:text-signal"
                  >
                    {label}
                  </a>
                  <p className="mt-1 text-ink-secondary type-body-s">{about}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <ButtonLink href={routes.credits} variant="glass" icon={ArrowRightIcon} className="mt-16">
        {texts.credits.name}
      </ButtonLink>
    </div>
  );
}
