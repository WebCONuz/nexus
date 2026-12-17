import Image from "next/image";
import Link from "next/link";
import { getObjectById } from "@/entities/catalog";
import { getCodexCategoryLabel, getGraphNeighbours, type CodexEntry } from "@/entities/codex-entry";
import { VisitRecorder } from "@/features/discoveries";
import { getAsset, getEntityArtwork } from "@/shared/config/assets";
import { routes } from "@/shared/config/routes";
import { ArrowRightIcon, SignalIcon } from "@/shared/icons";
import { formatNumber } from "@/shared/lib/format";
import { Breadcrumb, ButtonLink, SectionHeader, StatusPill } from "@/shared/ui";
import { getGraphNode } from "./model/graph";
import { defaultQuery, getCodexHref } from "./model/query";

/** The first connected object with a photograph of its own lends it to the page. */
function getCover(neighbourIds: readonly string[]) {
  const object = neighbourIds.map(getObjectById).find((candidate) => candidate !== undefined);
  return object ? getEntityArtwork(object.id, object.galaxyId) : getAsset("ring");
}

export function CodexEntryView({ entry }: { entry: CodexEntry }) {
  const neighbourIds = getGraphNeighbours(entry.id);
  const category = getCodexCategoryLabel(entry.category);
  const cover = getCover(neighbourIds);
  const facts = [
    { label: "Category", value: category },
    { label: "Added", value: `Cycle ${entry.addedCycle}` },
    { label: "Views", value: entry.views && formatNumber(entry.views) },
    { label: "Sources", value: entry.sourceCount },
  ].filter(({ value }) => value !== undefined);

  return (
    <article>
      <VisitRecorder id={entry.id} />
      <header className="relative isolate overflow-hidden pt-28 pb-12">
        <div className="absolute inset-y-0 right-0 -z-10 w-full mask-radial-from-10% mask-radial-to-70% md:w-3/4">
          <Image
            src={cover.src}
            alt=""
            fill
            preload
            sizes="(max-width: 767px) 100vw, 75vw"
            style={{ objectPosition: cover.position }}
            className="object-cover opacity-40"
          />
        </div>
        <div className="page-container">
          <Breadcrumb
            items={[
              { label: "NEXUS", href: routes.universe },
              { label: "Codex", href: routes.codex },
              {
                label: category,
                href: getCodexHref({ ...defaultQuery, category: entry.category }),
              },
              { label: entry.title },
            ]}
          />
          <StatusPill tone="filter" className="mt-12">
            {category}
          </StatusPill>
          <h1 className="mt-5 type-h1">{entry.title}</h1>
          <p className="mt-5 max-w-180 text-ink-secondary type-body-l">{entry.summary}</p>
        </div>
      </header>

      <div className="page-container space-y-28 py-12">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-20">
          <div className="max-w-170 space-y-12">
            {entry.sections.map(({ title, body }) => (
              <section key={title}>
                <h2 className="type-h3">{title}</h2>
                <p className="mt-4 text-ink-secondary type-body-l">{body}</p>
              </section>
            ))}
          </div>
          <aside aria-label="About this entry" className="lg:sticky lg:top-28 lg:self-start">
            <dl className="divide-y divide-line-subtle border-y border-line-subtle">
              {facts.map(({ label, value }) => (
                <div key={label} className="flex justify-between gap-4 py-3">
                  <dt className="text-ink-muted type-body-s">{label}</dt>
                  <dd className="text-right type-data-s">{value}</dd>
                </div>
              ))}
            </dl>
            <ButtonLink
              href={`${getCodexHref({ ...defaultQuery, node: entry.id })}#graph-title`}
              variant="glass"
              icon={SignalIcon}
              fullWidth
              className="mt-6"
            >
              Show in the graph
            </ButtonLink>
          </aside>
        </div>

        <section aria-labelledby="connections-title">
          <SectionHeader
            id="connections-title"
            index="01"
            overline="Knowledge graph"
            title={`Connected to ${entry.title}`}
          />
          <ul className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {neighbourIds.map(getGraphNode).map(({ id, name, kind, summary, href }) => (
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
      </div>
    </article>
  );
}
