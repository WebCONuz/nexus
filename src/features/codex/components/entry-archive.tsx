"use client";

import Link from "next/link";
import { codexCategories, getCodexCategoryLabel, type CodexEntry } from "@/entities/codex-entry";
import { routes } from "@/shared/config/routes";
import { ArrowRightIcon, SearchIcon } from "@/shared/icons";
import { cn } from "@/shared/lib/cn";
import { formatNumber } from "@/shared/lib/format";
import { Button, Chip, Dropdown, EmptyState, StatusPill } from "@/shared/ui";
import { defaultQuery, queryEntries, type CodexQuery } from "../model/query";

const archiveTotal = codexCategories.reduce((sum, { total }) => sum + total, 0);
const categories: { id: CodexQuery["category"]; label: string; total: number }[] = [
  { id: "all", label: "All", total: archiveTotal },
  ...codexCategories,
];

interface EntryArchiveProps {
  query: CodexQuery;
  /** `replace` is for changes that are not worth a step of the back button. */
  onChange: (patch: Partial<CodexQuery>, options?: { replace?: boolean }) => void;
}

/** Search, filters and the entries that match them. */
export function EntryArchive({ query, onChange }: EntryArchiveProps) {
  const entries = queryEntries(query);
  const filtered = query.q.trim() !== "" || query.category !== "all";
  const total = categories.find(({ id }) => id === query.category)?.total ?? archiveTotal;
  const clear = () => onChange({ q: defaultQuery.q, category: defaultQuery.category });

  return (
    <>
      <div className="mt-10 flex flex-wrap gap-3">
        <label className="flex h-10.5 min-w-full items-center gap-3 rounded-full border border-line bg-ink/3 px-4 focus-within:border-signal/60 md:min-w-100">
          <SearchIcon className="shrink-0 text-ink-muted" />
          <span className="sr-only">Search the Codex</span>
          <input
            type="search"
            value={query.q}
            onChange={(event) => onChange({ q: event.target.value }, { replace: true })}
            placeholder="Search entries, worlds or relics"
            className="w-full bg-transparent outline-none type-body-s placeholder:text-ink-muted"
          />
        </label>
        <Dropdown<CodexQuery["sort"]>
          label="Sort"
          value={query.sort}
          onValueChange={(sort) => onChange({ sort })}
          options={[
            { value: "recent", label: "Recently added" },
            { value: "viewed", label: "Most viewed" },
            { value: "title", label: "Title" },
          ]}
        />
      </div>
      <div
        role="group"
        aria-label="Category"
        className="mt-4 scrollbar-none flex gap-2 overflow-x-auto"
      >
        {categories.map(({ id, label, total: count }) => (
          <Chip
            key={id}
            selected={query.category === id}
            count={formatNumber(count)}
            onClick={() => onChange({ category: id })}
          >
            {label}
          </Chip>
        ))}
      </div>

      <p role="status" className="mt-8 text-ink-secondary type-body-s">
        {entries.length} open {entries.length === 1 ? "entry" : "entries"} · {formatNumber(total)}{" "}
        in the archive
      </p>

      {entries.length > 0 ? (
        <ul className="mt-4 grid gap-4 md:grid-cols-2">
          {entries.map((entry, index) => (
            <li
              key={entry.id}
              className={cn(entry.featured && index === 0 && !filtered && "md:col-span-2")}
            >
              <EntryCard entry={entry} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={SearchIcon}
          title={query.q ? `No record of “${query.q}”` : "No open entries"}
          description="Nothing in the open archive matches. Try another word, or widen the category."
          actions={
            <Button variant="glass" onClick={clear}>
              Clear filters
            </Button>
          }
        />
      )}
    </>
  );
}

function EntryCard({ entry }: { entry: CodexEntry }) {
  const meta = [
    `Added ${entry.addedCycle}`,
    entry.views !== undefined && `${formatNumber(entry.views)} views`,
    entry.readMinutes && `${entry.readMinutes} min read`,
    entry.sourceCount && `${entry.sourceCount} sources`,
  ].filter(Boolean);
  return (
    <article className="group relative flex h-full flex-col rounded-xl border border-line-subtle bg-surface p-6 transition-colors duration-base hover:border-line-strong has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-signal md:p-8">
      <StatusPill tone="filter" className="self-start">
        {getCodexCategoryLabel(entry.category)}
      </StatusPill>
      <h3 className="mt-4 type-h3">
        <Link
          href={routes.codexEntry(entry.id)}
          className="outline-none after:absolute after:inset-0"
        >
          {entry.title}
        </Link>
      </h3>
      <p className="mt-2 max-w-180 text-ink-secondary type-body-m">{entry.summary}</p>
      <p className="mt-auto flex items-center justify-between gap-4 pt-5 type-data-s text-ink-muted">
        {meta.join(" · ")}
        <ArrowRightIcon
          size={16}
          className="shrink-0 text-ink transition-transform duration-base group-hover:translate-x-0.5"
        />
      </p>
    </article>
  );
}
