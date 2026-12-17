import Image from "next/image";
import Link from "next/link";
import { articles, mostReadIds } from "@/entities/article";
import { getAsset } from "@/shared/config/assets";
import { content } from "@/shared/content";
import { messages } from "@/shared/i18n";
import { Multiline, SectionHeader } from "@/shared/ui";
import { Archive, Graph } from "./components/from-address";
import { getGraphNode } from "./model/graph";

const texts = messages.encyclopedia;
const { title, graph, mostRead } = content.encyclopedia;

export function EncyclopediaView() {
  return (
    <>
      <header className="relative isolate overflow-hidden pt-32 pb-12">
        <div className="absolute inset-y-0 right-0 -z-10 w-full mask-radial-from-10% mask-radial-to-70% md:w-3/4">
          <Image
            src={getAsset("milkyband").src}
            alt=""
            fill
            preload
            sizes="(max-width: 767px) 100vw, 75vw"
            className="object-cover opacity-40"
          />
        </div>
        <div className="page-container">
          <p className="type-overline text-ink-secondary">{texts.overline(articles.length)}</p>
          <h1 className="mt-5 max-w-200 type-h1">
            <Multiline>{title}</Multiline>
          </h1>
          <p className="mt-5 max-w-140 text-ink-secondary type-body-l">{texts.lead}</p>
        </div>
      </header>

      <div className="page-container space-y-28 py-16">
        <section aria-labelledby="articles-title">
          <SectionHeader
            id="articles-title"
            index="01"
            overline={texts.archive.overline}
            title={texts.archive.title}
          />
          <Archive />
        </section>

        <section aria-labelledby="graph-title">
          <SectionHeader
            id="graph-title"
            index="02"
            overline={texts.graph.overline}
            title={graph.title}
            className="scroll-mt-28"
          />
          <Graph />
        </section>

        <section aria-labelledby="read-title">
          <h2 id="read-title" className="type-overline text-ink-secondary">
            {texts.mostRead.title}
          </h2>
          <ol className="mt-4 divide-y divide-line-subtle border-y border-line-subtle">
            {mostRead.map(([name, kind, views], index) => (
              <li key={name} className="flex items-center gap-6 py-4">
                <span className="type-data-s text-signal">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="grow">
                  <Link
                    href={getGraphNode(mostReadIds[index] ?? "").href}
                    className="type-label-m hover:text-signal"
                  >
                    {name}
                  </Link>
                  <span className="ml-3 text-ink-muted type-body-s max-sm:ml-0 max-sm:block">
                    {kind}
                  </span>
                </span>
                <span className="type-data-s text-ink-muted">{texts.mostRead.views(views)}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </>
  );
}
