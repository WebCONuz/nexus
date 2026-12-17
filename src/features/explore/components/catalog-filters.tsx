"use client";

import { listedObjects } from "@/entities/catalog";
import {
  galaxyIdSchema,
  kindLabels,
  objectKindSchema,
  statusLabels,
  studyStatusSchema,
} from "@/entities/core";
import { getGalaxy } from "@/entities/galaxy";
import { messages } from "@/shared/i18n";
import { GridIcon, ListIcon, SearchIcon } from "@/shared/icons";
import { Chip, Dropdown, IconButton } from "@/shared/ui";
import type { ExploreQuery } from "../model/query";

const texts = messages.explore;

const kinds: { value: ExploreQuery["kind"]; label: string; count: number }[] = [
  { value: "all", label: texts.all, count: listedObjects.length },
  ...objectKindSchema.options
    .map((kind) => ({
      value: kind,
      label: kindLabels[kind].many,
      count: listedObjects.filter((object) => object.kind === kind).length,
    }))
    .filter(({ count }) => count > 0),
];

const views = [
  { value: "grid", label: texts.grid, icon: GridIcon },
  { value: "list", label: texts.list, icon: ListIcon },
] as const;

interface CatalogFiltersProps {
  query: ExploreQuery;
  /** `replace` is for changes that are not worth a step of the back button. */
  onChange: (patch: Partial<ExploreQuery>, options?: { replace?: boolean }) => void;
}

export function CatalogFilters({ query, onChange }: CatalogFiltersProps) {
  return (
    <>
      <div
        role="group"
        aria-label={texts.kindFilter}
        className="scrollbar-none flex gap-2 overflow-x-auto"
      >
        {kinds.map(({ value, label, count }) => (
          <Chip
            key={value}
            selected={query.kind === value}
            count={String(count)}
            onClick={() => onChange({ kind: value })}
          >
            {label}
          </Chip>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <label className="flex h-10.5 min-w-full items-center gap-3 rounded-full border border-line bg-ink/3 px-4 focus-within:border-signal/60 md:min-w-80">
          <SearchIcon className="shrink-0 text-ink-muted" />
          <span className="sr-only">{texts.searchLabel}</span>
          <input
            type="search"
            value={query.q}
            onChange={(event) => onChange({ q: event.target.value }, { replace: true })}
            placeholder={texts.searchPlaceholder}
            className="w-full bg-transparent outline-none type-body-s placeholder:text-ink-muted"
          />
        </label>
        <Dropdown<ExploreQuery["galaxy"]>
          label={texts.galaxy}
          value={query.galaxy}
          onValueChange={(galaxy) => onChange({ galaxy })}
          options={[
            { value: "all", label: texts.anyGalaxy },
            ...galaxyIdSchema.options.map((id) => ({ value: id, label: getGalaxy(id).name })),
          ]}
        />
        <Dropdown<ExploreQuery["status"]>
          label={texts.status}
          value={query.status}
          onValueChange={(status) => onChange({ status })}
          options={[
            { value: "all", label: texts.anyStatus },
            ...studyStatusSchema.options.map((status) => ({
              value: status,
              label: statusLabels[status],
            })),
          ]}
        />
        <Dropdown<ExploreQuery["sort"]>
          label={texts.sort}
          value={query.sort}
          onValueChange={(sort) => onChange({ sort })}
          options={[
            {
              value: "featured",
              label: query.q.trim() ? texts.sorts.relevance : texts.sorts.featured,
            },
            { value: "nearest", label: texts.sorts.nearest },
            { value: "farthest", label: texts.sorts.farthest },
            { value: "name", label: texts.sorts.name },
          ]}
        />
        <div role="group" aria-label={texts.layout} className="flex gap-1 md:ml-auto">
          {views.map(({ value, label, icon }) => (
            <IconButton
              key={value}
              variant="ghost"
              icon={icon}
              label={label}
              active={query.view === value}
              onClick={() => onChange({ view: value, page: query.page }, { replace: true })}
            />
          ))}
        </div>
      </div>
    </>
  );
}
