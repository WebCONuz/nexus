import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { getAsset } from "@/shared/config/assets";
import { routes } from "@/shared/config/routes";
import { content } from "@/shared/content";
import { messages } from "@/shared/i18n";
import { ArrowRightIcon } from "@/shared/icons";
import { cn } from "@/shared/lib/cn";
import { GlowDot, type StatusTone } from "@/shared/ui";
import { Radar } from "../components/radar";
import { Spectrum } from "../components/spectrum";

const { relic, next, exoplanets, voyager } = content.landing.hero.bento;

const card =
  "relative flex h-65 w-[78vw] shrink-0 snap-center flex-col overflow-hidden rounded-xl p-6 md:w-auto";

/** Covers the card, so all of it can be clicked. */
const cardLink =
  "after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-signal";

/** Four instruments under the hero. A swipeable row on mobile. */
export function MissionBento() {
  return (
    <ul
      aria-label={messages.landing.mission}
      className="scrollbar-none flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 md:mx-auto md:grid md:max-w-360 md:grid-cols-2 md:overflow-visible md:px-10 xl:grid-cols-4"
    >
      <li className={cn("glass", card)}>
        <CardHeader title={relic.title} tone="explored" meta={relic.badge} />
        <Spectrum box={{ width: 280, height: 96, top: 8 }} className="mt-4 h-24" />
        <dl className="mt-auto flex justify-between gap-4">
          {relic.metrics.map(([value, unit]) => (
            <div key={unit} className="flex flex-col-reverse justify-end">
              <dt className="type-data-s text-ink-muted">{unit}</dt>
              <dd className="whitespace-nowrap type-data-m">{value}</dd>
            </div>
          ))}
        </dl>
      </li>

      <li className={cn("group glass", card)}>
        <Image
          src={getAsset("vel").src}
          alt=""
          fill
          sizes="(max-width: 767px) 78vw, (max-width: 1279px) 50vw, 330px"
          className="-z-10 object-cover transition-transform duration-slow ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-b from-canvas/60 via-canvas/10 to-canvas/80" />
        <CardHeader title={next.title} tone="partial" meta={next.meta} />
        <div className="mt-auto flex items-end justify-between gap-4">
          <div>
            <h2 className="type-card-title">
              <Link href={routes.explorePreview("orion-tumanligi")} className={cardLink}>
                {next.name}
              </Link>
            </h2>
            <p className="mt-1 type-data-s text-ink-secondary">{next.sub}</p>
          </div>
          <span
            aria-hidden
            className="grid size-11 shrink-0 place-items-center rounded-full border border-line bg-canvas/60 transition-colors duration-base group-hover:bg-ink group-hover:text-ink-inverse"
          >
            <ArrowRightIcon className="-rotate-45" />
          </span>
        </div>
      </li>

      <li className={cn("glass", card)}>
        <CardHeader title={exoplanets.title} tone="new-signal" meta={exoplanets.meta} />
        <Radar className="mx-auto mt-2 h-38" />
        <p className="mt-auto flex items-baseline gap-2 text-ink-secondary type-body-s">
          <span className="type-data-l whitespace-nowrap text-ink">{exoplanets.value}</span>
          {exoplanets.sub}
        </p>
      </li>

      <li className={cn("glass", card)}>
        <CardHeader title={voyager.title} meta={voyager.meta} />
        <ol className="mt-3 space-y-1.5">
          {voyager.log.map(([title, detail], index) => {
            const latest = index === voyager.log.length - 1;
            return (
              <li
                key={title}
                aria-current={latest ? "step" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-md border border-transparent px-3 py-2",
                  latest && "border-line bg-ink/6",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "size-3.5 shrink-0 rounded-full border-[1.5px]",
                    latest
                      ? "border-signal"
                      : "border-explored bg-explored shadow-[0_0_10px_var(--status-explored)]",
                  )}
                />
                <span>
                  <span className="block type-label-s">{title}</span>
                  <span
                    className={cn(
                      "mt-0.5 block type-data-s uppercase",
                      latest ? "text-signal" : "text-ink-muted",
                    )}
                  >
                    {detail}
                  </span>
                </span>
              </li>
            );
          })}
        </ol>
      </li>
    </ul>
  );
}

interface CardHeaderProps {
  title: string;
  meta: ReactNode;
  tone?: StatusTone;
}

const metaColour: Partial<Record<StatusTone, string>> = {
  explored: "text-explored",
  partial: "text-partial",
  "new-signal": "text-signal",
};

function CardHeader({ title, meta, tone }: CardHeaderProps) {
  return (
    <p className="flex items-center justify-between gap-3 type-overline">
      {title}
      <span
        className={cn(
          "flex items-center gap-1.5 type-data-s whitespace-nowrap",
          (tone && metaColour[tone]) ?? "text-ink-muted",
        )}
      >
        {tone && <GlowDot tone={tone} className="animate-pulse" />}
        {meta}
      </span>
    </p>
  );
}
