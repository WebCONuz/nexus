import Image from "next/image";
import Link from "next/link";
import { getCategoryLabel, getGraphNeighbours, type Article } from "@/entities/article";
import { getArtwork } from "@/entities/core";
import { VisitRecorder } from "@/features/discoveries";
import { routes } from "@/shared/config/routes";
import { messages } from "@/shared/i18n";
import { ArrowRightIcon, SignalIcon } from "@/shared/icons";
import { Breadcrumb, ButtonLink, GlossaryText, SectionHeader, StatusPill } from "@/shared/ui";
import { getGraphNode } from "./model/graph";
import { defaultQuery, getEncyclopediaHref } from "./model/query";

const texts = messages.encyclopedia;

export function ArticleView({ article }: { article: Article }) {
  const connections = getGraphNeighbours(article.id).map(getGraphNode);
  const category = getCategoryLabel(article.category);
  const cover = getArtwork(article);
  const facts = [
    { label: texts.article.category, value: category },
    { label: texts.article.reading, value: texts.meta.minutes(article.readMinutes) },
    { label: texts.article.sourceCount, value: article.sources.length },
  ];

  return (
    <article>
      <VisitRecorder id={article.id} />
      <header className="relative isolate overflow-hidden pt-28 pb-12">
        <div className="absolute inset-y-0 right-0 -z-10 w-full mask-radial-from-10% mask-radial-to-70% md:w-3/4">
          <Image
            src={cover.src}
            alt=""
            fill
            preload
            sizes="(max-width: 767px) 100vw, 75vw"
            style={{ objectPosition: cover.position }}
            className="object-cover opacity-50"
          />
        </div>
        <div className="page-container">
          <Breadcrumb
            items={[
              { label: "NEXUS", href: routes.universe },
              { label: texts.name, href: routes.encyclopedia },
              {
                label: category,
                href: getEncyclopediaHref({ ...defaultQuery, category: article.category }),
              },
              { label: article.title },
            ]}
          />
          <StatusPill tone="filter" className="mt-12">
            {category}
          </StatusPill>
          <h1 className="mt-5 max-w-230 type-h1">{article.title}</h1>
          <p className="mt-5 max-w-180 text-ink-secondary type-body-l">{article.subtitle}</p>
        </div>
      </header>

      <div className="page-container space-y-28 py-12">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-20">
          <div className="max-w-170 space-y-12">
            {article.sections.map(({ title, body }) => (
              <section key={title}>
                <h2 className="type-h3">{title}</h2>
                <p className="mt-4 text-ink-secondary type-body-l">
                  <GlossaryText>{body}</GlossaryText>
                </p>
              </section>
            ))}
            <section aria-labelledby="sources-title">
              <h2 id="sources-title" className="type-h4">
                {texts.article.sources}
              </h2>
              <ul className="mt-4 space-y-2">
                {article.sources.map(({ label, url }) => (
                  <li key={url}>
                    <a
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-sm text-ink-secondary underline decoration-line-strong underline-offset-4 transition-colors duration-fast type-body-s hover:text-signal"
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          </div>
          <aside
            aria-label={texts.article.about}
            className="space-y-8 lg:sticky lg:top-28 lg:self-start"
          >
            <dl className="divide-y divide-line-subtle border-y border-line-subtle">
              {facts.map(({ label, value }) => (
                <div key={label} className="flex justify-between gap-4 py-3">
                  <dt className="text-ink-muted type-body-s">{label}</dt>
                  <dd className="text-right type-data-s">{value}</dd>
                </div>
              ))}
            </dl>
            {article.related.length > 0 && (
              <div>
                <h2 className="type-overline text-ink-muted">{texts.article.related}</h2>
                <ul className="mt-4 space-y-3">
                  {article.related.map(({ name, image }) => {
                    const artwork = getArtwork({ image });
                    return (
                      <li key={name} className="flex items-center gap-3.5 type-label-m">
                        <Image
                          src={artwork.src}
                          alt=""
                          width={56}
                          height={56}
                          style={{ objectPosition: artwork.position }}
                          className="size-14 shrink-0 rounded-md object-cover"
                        />
                        {name}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
            {connections.length > 0 && (
              <ButtonLink
                href={`${getEncyclopediaHref({ ...defaultQuery, node: article.id })}#graph-title`}
                variant="glass"
                icon={SignalIcon}
                fullWidth
              >
                {texts.article.showInGraph}
              </ButtonLink>
            )}
          </aside>
        </div>

        {connections.length > 0 && (
          <section aria-labelledby="connections-title">
            <SectionHeader
              id="connections-title"
              index="01"
              overline={texts.article.connectionsOverline}
              title={texts.article.connectionsTitle(article.title)}
            />
            <ul className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {connections.map(({ id, name, kind, summary, href }) => (
                <li
                  key={id}
                  className="group relative flex flex-col rounded-xl border border-line-subtle bg-surface p-6 transition-colors duration-base hover:border-line-strong"
                >
                  <p className="flex justify-between type-data-s text-ink-muted uppercase">
                    {kind}
                    <ArrowRightIcon
                      size={16}
                      className="transition-transform duration-base group-hover:translate-x-0.5"
                    />
                  </p>
                  <h3 className="mt-3 type-h4">
                    <Link href={href} className="after:absolute after:inset-0">
                      {name}
                    </Link>
                  </h3>
                  <p className="mt-2 line-clamp-2 text-ink-secondary type-body-s">{summary}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </article>
  );
}
