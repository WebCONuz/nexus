import Image from "next/image";
import { getObjectById } from "@/entities/catalog";
import {
  codexCategories,
  codexEntries,
  getCodexCategoryLabel,
  getCodexEntryById,
  getGraphNeighbours,
  getGraphNodeIds,
  getMostViewedEntries,
} from "@/entities/codex-entry";
import { getAsset } from "@/shared/config/assets";
import { formatNumber } from "@/shared/lib/format";
import { SectionHeader, StatusPill } from "@/shared/ui";

const getNodeName = (id: string) => getObjectById(id)?.name ?? getCodexEntryById(id)?.title ?? id;

/** TODO(codex): archive search, category filter, sorting and entry pages. */
export function CodexView() {
  return (
    <>
      <header className="relative isolate overflow-hidden pt-32 pb-12">
        <div className="absolute inset-y-0 right-0 -z-10 w-full mask-radial-from-10% mask-radial-to-70% md:w-3/4">
          <Image
            src={getAsset("ring").src}
            alt=""
            fill
            preload
            sizes="(max-width: 767px) 100vw, 75vw"
            className="object-cover opacity-40"
          />
        </div>
        <div className="page-container">
          <p className="type-overline text-ink-secondary">Codex · The Galactic Archive</p>
          <h1 className="mt-5 max-w-165 type-h1">Knowledge is the key to the unknown.</h1>
          <ul className="mt-12 flex flex-wrap gap-3">
            {codexCategories.map(({ id, label, total }) => (
              <li
                key={id}
                className="rounded-full border border-line bg-ink/3 px-4 py-2.5 type-label-s text-ink-secondary"
              >
                {label}
                <span className="ml-2 type-data-s text-ink-muted">{formatNumber(total)}</span>
              </li>
            ))}
          </ul>
        </div>
      </header>

      <div className="page-container space-y-28 py-16">
        {/* TODO(codex): force-directed graph. The list stays as its accessible alternative. */}
        <section aria-labelledby="graph-title">
          <SectionHeader
            id="graph-title"
            index="01"
            overline="Knowledge graph"
            title="Everything is connected to the signal"
          />
          <ul className="mt-10 grid gap-x-10 rounded-xl border border-line-subtle bg-surface p-6 md:grid-cols-2 md:p-8">
            {getGraphNodeIds().map((id) => (
              <li key={id} className="border-b border-line-subtle py-3">
                <p className="type-label-m">{getNodeName(id)}</p>
                <p className="text-ink-muted type-body-s">
                  {getGraphNeighbours(id).map(getNodeName).join(" · ")}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="entries-title">
          <SectionHeader
            id="entries-title"
            index="02"
            overline="Codex entries"
            title="Recently added to the archive"
          />
          <ul className="mt-10 grid gap-4 md:grid-cols-2">
            {codexEntries.map((entry) => (
              <li
                key={entry.id}
                id={entry.id}
                className="scroll-mt-28 rounded-xl border border-line-subtle bg-surface p-6 target:border-signal/60 target:shadow-glow-signal md:p-8 first:md:col-span-2"
              >
                <StatusPill tone="filter">{getCodexCategoryLabel(entry.category)}</StatusPill>
                <h3 className="mt-4 type-h3">{entry.title}</h3>
                <p className="mt-2 text-ink-secondary type-body-m">{entry.summary}</p>
                {entry.readMinutes && entry.sourceCount && (
                  <p className="mt-4 type-data-s text-ink-muted">
                    {entry.readMinutes} min read · {entry.sourceCount} sources
                  </p>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="viewed-title">
          <h2 id="viewed-title" className="type-overline text-ink-secondary">
            Most viewed this cycle
          </h2>
          <ol className="mt-4 divide-y divide-line-subtle border-y border-line-subtle">
            {getMostViewedEntries().map((entry, index) => (
              <li key={entry.id} className="flex items-center gap-6 py-4">
                <span className="type-data-s text-signal">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <a href={`#${entry.id}`} className="grow type-label-m">
                  {entry.title}
                </a>
                <span className="type-data-s text-ink-muted">
                  {formatNumber(entry.views ?? 0)} views
                </span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </>
  );
}
