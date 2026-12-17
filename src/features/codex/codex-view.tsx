import Image from "next/image";
import Link from "next/link";
import { getMostViewedEntries } from "@/entities/codex-entry";
import { getAsset } from "@/shared/config/assets";
import { routes } from "@/shared/config/routes";
import { formatNumber } from "@/shared/lib/format";
import { SectionHeader } from "@/shared/ui";
import { Archive, Graph } from "./components/from-address";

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
          <p className="mt-5 max-w-140 text-ink-secondary type-body-l">
            What the Explorers have learned about NEXUS, and how it all connects.
          </p>
        </div>
      </header>

      <div className="page-container space-y-28 py-16">
        <section aria-labelledby="entries-title">
          <SectionHeader
            id="entries-title"
            index="01"
            overline="Codex entries"
            title="Search the archive"
          />
          <Archive />
        </section>

        <section aria-labelledby="graph-title">
          <SectionHeader
            id="graph-title"
            index="02"
            overline="Knowledge graph"
            title="Everything is connected to the signal"
            className="scroll-mt-28"
          />
          <Graph />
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
                <Link href={routes.codexEntry(entry.id)} className="grow type-label-m">
                  {entry.title}
                </Link>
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
