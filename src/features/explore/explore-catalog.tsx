"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { catalog, getObjectById, getObjectsByKind } from "@/entities/catalog";
import {
  explorationStatusSchema,
  galaxyIdSchema,
  kindLabels,
  objectKindSchema,
  statusLabels,
  type ObjectKind,
} from "@/entities/core";
import { getGalaxy } from "@/entities/galaxy";
import { CatalogCard } from "@/features/discoveries";
import { routes } from "@/shared/config/routes";
import { SearchIcon } from "@/shared/icons";
import { Button, Chip, Dropdown, EmptyState, Pagination } from "@/shared/ui";
import { ObjectPreview } from "./components/object-preview";
import { defaultQuery, PAGE_SIZE, queryCatalog, type ExploreQuery } from "./model/query";

const kinds: { value: ObjectKind | "all"; label: string; count: number }[] = [
  { value: "all", label: "All Objects", count: catalog.length },
  ...objectKindSchema.options.map((kind) => ({
    value: kind,
    label: kindLabels[kind].many,
    count: getObjectsByKind(kind).length,
  })),
];

/** TODO(explore): list view, sort by discovery date, filters in the URL, mobile load-more. */
export function ExploreCatalog() {
  const router = useRouter();
  const previewId = useSearchParams().get("object");
  const [query, setQuery] = useState<ExploreQuery>(defaultQuery);
  const [page, setPage] = useState(1);

  const update = (patch: Partial<ExploreQuery>) => {
    setQuery((current) => ({ ...current, ...patch }));
    setPage(1);
  };
  const clear = () => update(defaultQuery);

  const results = queryCatalog(query);
  const pageCount = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const visible = results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <>
      <div role="group" aria-label="Category" className="scrollbar-none flex gap-2 overflow-x-auto">
        {kinds.map(({ value, label, count }) => (
          <Chip
            key={value}
            selected={query.kind === value}
            count={String(count)}
            onClick={() => update({ kind: value })}
          >
            {label}
          </Chip>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <label className="flex h-10.5 min-w-full items-center gap-3 rounded-full border border-line bg-ink/3 px-4 focus-within:border-signal/60 md:min-w-80">
          <SearchIcon className="shrink-0 text-ink-muted" />
          <span className="sr-only">Search the catalogue</span>
          <input
            type="search"
            value={query.search}
            onChange={(event) => update({ search: event.target.value })}
            placeholder="Search by name, code or coordinates"
            className="w-full bg-transparent outline-none type-body-s placeholder:text-ink-muted"
          />
        </label>
        <Dropdown<ExploreQuery["galaxyId"]>
          label="Galaxy"
          value={query.galaxyId}
          onValueChange={(galaxyId) => update({ galaxyId })}
          options={[
            { value: "all", label: "All" },
            ...galaxyIdSchema.options.map((id) => ({ value: id, label: getGalaxy(id).name })),
          ]}
        />
        <Dropdown<ExploreQuery["status"]>
          label="Status"
          value={query.status}
          onValueChange={(status) => update({ status })}
          options={[
            { value: "all", label: "Any" },
            ...explorationStatusSchema.options.map((status) => ({
              value: status,
              label: statusLabels[status],
            })),
          ]}
        />
        <Dropdown<ExploreQuery["sort"]>
          label="Sort"
          value={query.sort}
          onValueChange={(sort) => update({ sort })}
          options={[
            { value: "featured", label: "Featured" },
            { value: "name", label: "Name" },
          ]}
        />
      </div>

      <p role="status" className="mt-8 text-ink-secondary type-body-s">
        Showing {visible.length} of {results.length} objects
      </p>

      {visible.length > 0 ? (
        <ul className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((object) => (
            <li key={object.id}>
              <CatalogCard object={object} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={SearchIcon}
          title={query.search ? `No signal for “${query.search}”` : "No objects match"}
          description="Nothing in the archive matches. Try a coordinate like AE-04, or widen your filters."
          actions={
            <Button variant="glass" onClick={clear}>
              Clear filters
            </Button>
          }
        />
      )}

      {pageCount > 1 && (
        <Pagination page={page} pageCount={pageCount} onPageChange={setPage} className="mt-12" />
      )}

      <ObjectPreview
        object={previewId ? getObjectById(previewId) : undefined}
        onClose={() => router.replace(routes.explore, { scroll: false })}
      />
    </>
  );
}
