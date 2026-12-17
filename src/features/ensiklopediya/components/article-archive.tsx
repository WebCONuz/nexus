"use client";

import Image from "next/image";
import Link from "next/link";
import { articleCategories, articles, getCategoryLabel, type Article } from "@/entities/article";
import { getArtwork } from "@/entities/core";
import { routes } from "@/shared/config/routes";
import { content } from "@/shared/content";
import { messages } from "@/shared/i18n";
import { ArrowRightIcon, SearchIcon } from "@/shared/icons";
import { cn } from "@/shared/lib/cn";
import { Button, Chip, Dropdown, EmptyState, StatusPill } from "@/shared/ui";
import { defaultQuery, queryArticles, type EncyclopediaQuery } from "../model/query";

const { archive: texts, meta } = messages.encyclopedia;

const categories: { id: EncyclopediaQuery["category"]; label: string; count: number }[] = [
  { id: "all", label: texts.all, count: articles.length },
  ...articleCategories.map(({ id, label }) => ({
    id,
    label,
    count: articles.filter(({ category }) => category === id).length,
  })),
];

interface ArticleArchiveProps {
  query: EncyclopediaQuery;
  /** `replace` is for changes that are not worth a step of the back button. */
  onChange: (patch: Partial<EncyclopediaQuery>, options?: { replace?: boolean }) => void;
}

/** Search, filters and the articles that match them. */
export function ArticleArchive({ query, onChange }: ArticleArchiveProps) {
  const found = queryArticles(query);
  const clear = () => onChange({ q: defaultQuery.q, category: defaultQuery.category });

  return (
    <>
      <div className="mt-10 flex flex-wrap gap-3">
        <label className="flex h-10.5 min-w-full items-center gap-3 rounded-full border border-line bg-ink/3 px-4 focus-within:border-signal/60 md:min-w-110">
          <SearchIcon className="shrink-0 text-ink-muted" />
          <span className="sr-only">{texts.search}</span>
          <input
            type="search"
            value={query.q}
            onChange={(event) => onChange({ q: event.target.value }, { replace: true })}
            placeholder={content.encyclopedia.searchPlaceholder}
            className="w-full bg-transparent outline-none type-body-s placeholder:text-ink-muted"
          />
        </label>
        <Dropdown<EncyclopediaQuery["sort"]>
          label={texts.sort}
          value={query.sort}
          onValueChange={(sort) => onChange({ sort })}
          options={[
            { value: "featured", label: texts.sorts.featured },
            { value: "title", label: texts.sorts.title },
          ]}
        />
      </div>
      <div
        role="group"
        aria-label={texts.category}
        className="mt-4 scrollbar-none flex gap-2 overflow-x-auto"
      >
        {categories.map(({ id, label, count }) => (
          <Chip
            key={id}
            selected={query.category === id}
            count={String(count)}
            onClick={() => onChange({ category: id })}
          >
            {label}
          </Chip>
        ))}
      </div>

      <p role="status" className="mt-8 text-ink-secondary type-body-s">
        {texts.count(found.length)}
      </p>

      {found.length > 0 ? (
        <ul className="mt-4 grid gap-4 md:grid-cols-2">
          {found.map((article, index) => {
            const wide = article.featured && index === 0;
            return (
              <li key={article.id} className={cn(wide && "md:col-span-2")}>
                <ArticleCard article={article} wide={wide} />
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState
          icon={SearchIcon}
          title={query.q ? texts.empty(query.q) : texts.emptyCategory}
          description={texts.emptyText}
          actions={
            <Button variant="glass" onClick={clear}>
              {texts.clear}
            </Button>
          }
        />
      )}
    </>
  );
}

function ArticleCard({ article, wide }: { article: Article; wide: boolean }) {
  const artwork = getArtwork(article);
  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-xl border border-line-subtle bg-surface transition-colors duration-base hover:border-line-strong has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-signal",
        wide && "md:min-h-90 md:flex-row-reverse",
      )}
    >
      <div className={cn("relative h-48 shrink-0 bg-scene", wide && "md:h-auto md:w-1/2")}>
        <Image
          src={artwork.src}
          alt=""
          fill
          sizes="(max-width: 767px) 100vw, 640px"
          style={{ objectPosition: artwork.position }}
          className={artwork.fit === "contain" ? "bg-black object-contain" : "object-cover"}
        />
      </div>
      <div className="flex grow flex-col p-6 md:p-8">
        <StatusPill tone="filter" className="self-start">
          {getCategoryLabel(article.category)}
        </StatusPill>
        <h3 className={cn("mt-4", wide ? "type-h2" : "type-h3")}>
          <Link
            href={routes.article(article.id)}
            className="outline-none after:absolute after:inset-0"
          >
            {article.title}
          </Link>
        </h3>
        <p className="mt-2 max-w-180 text-ink-secondary type-body-m">{article.summary}</p>
        <p className="mt-auto flex items-center justify-between gap-4 pt-5 type-data-s text-ink-muted">
          {meta.minutes(article.readMinutes)} · {meta.sources(article.sources.length)}
          <ArrowRightIcon
            size={16}
            className="shrink-0 text-ink transition-transform duration-base group-hover:translate-x-0.5"
          />
        </p>
      </div>
    </article>
  );
}
