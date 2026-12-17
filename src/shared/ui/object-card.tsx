import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { messages } from "@/shared/i18n";
import { ArrowRightIcon, HeartIcon, OrbitIcon } from "@/shared/icons";
import { cn } from "@/shared/lib/cn";
import type { StatusTone } from "./pill";
import { StatusTag } from "./status-tag";

export interface ObjectCardProps {
  href: string;
  /** `false` keeps the scroll position, for links that stay on the page. */
  scroll?: boolean;
  title: string;
  description: string;
  /** Category tag, such as "Sayyora". */
  category: string;
  categoryIcon?: ReactNode;
  /** "SOMON YOʻLI · MUZ GIGANTI" */
  classification: string;
  /** Coloured marker in front of the classification. */
  marker?: ReactNode;
  /** Distance and constellation. */
  location?: string | undefined;
  status: { tone: StatusTone; label: string };
  artwork: { src: string; position?: string; fit?: "cover" | "contain" };
  selected?: boolean;
  isNew?: boolean;
  favourite?: { active: boolean; onToggle: () => void };
  /** `fluid` fills its grid cell and drops the description line first on mobile. */
  layout?: "fixed" | "fluid";
  className?: string;
}

/** Presentational card for any celestial object. The whole card is one link. */
export function ObjectCard({
  href,
  scroll,
  title,
  description,
  category,
  categoryIcon,
  classification,
  marker,
  location,
  status,
  artwork,
  selected = false,
  isNew = false,
  favourite,
  layout = "fluid",
  className,
}: ObjectCardProps) {
  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-[22px] border bg-surface",
        "transition-[border-color,box-shadow] duration-base ease-standard",
        "has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-signal",
        selected
          ? "border-signal/60 shadow-glow-signal"
          : "border-line-subtle hover:border-line-strong hover:shadow-2",
        layout === "fixed" ? "h-105 w-70.5" : "h-83.5 w-full md:h-105",
        className,
      )}
    >
      <div className="relative h-1/2 shrink-0 overflow-hidden bg-scene">
        <Image
          src={artwork.src}
          alt=""
          fill
          sizes="(max-width: 767px) 100vw, 282px"
          style={{ objectPosition: artwork.position }}
          className={cn(
            "transition-transform duration-slow ease-out group-hover:scale-104",
            artwork.fit === "contain" ? "object-contain" : "object-cover",
          )}
        />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-b from-transparent to-surface" />
        <span className="glass absolute top-3.5 left-3.5 flex items-center gap-1.5 rounded-full px-2.5 py-1.5 type-data-s uppercase">
          {categoryIcon}
          {category}
        </span>
        {isNew && (
          <span className="absolute top-4 right-15 rounded-full bg-signal px-2 py-1 type-data-s text-ink-inverse">
            {messages.common.new}
          </span>
        )}
      </div>

      <div className="flex min-h-0 grow flex-col px-4.5 pt-1.5 pb-4.5">
        <p className="flex items-center gap-1.5 type-data-s text-ink-muted uppercase">
          {marker}
          <span className="truncate">{classification}</span>
        </p>
        <h3 className="mt-2 truncate type-h4">
          <Link href={href} scroll={scroll} className="outline-none after:absolute after:inset-0">
            {title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-ink-secondary type-body-s">{description}</p>
        <div className="grow" />
        {location && (
          <p className="hidden items-center gap-1.5 type-data-s text-ink-muted md:flex">
            <OrbitIcon size={12} className="shrink-0" />
            <span className="truncate">{location}</span>
          </p>
        )}
        <div className="mt-2 flex items-center justify-between border-t border-line-subtle pt-3">
          <StatusTag tone={status.tone}>{status.label}</StatusTag>
          <span aria-hidden className="flex items-center gap-1.5 type-label-s">
            {messages.common.details}
            <ArrowRightIcon
              size={14}
              className="transition-transform duration-base group-hover:translate-x-0.5"
            />
          </span>
        </div>
      </div>

      {favourite && (
        <button
          type="button"
          aria-pressed={favourite.active}
          aria-label={messages.common.addFavourite(title)}
          onClick={favourite.onToggle}
          className={cn(
            "glass absolute top-3.5 right-3.5 flex size-9 items-center justify-center rounded-full",
            favourite.active && "text-violet",
          )}
        >
          <HeartIcon className={cn(favourite.active && "fill-current")} />
        </button>
      )}
    </article>
  );
}
