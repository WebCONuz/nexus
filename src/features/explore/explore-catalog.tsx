"use client";

import { useEffect, useRef } from "react";
import { getObjectById, hasOwnPage, type CatalogObject } from "@/entities/catalog";
import { CatalogCard } from "@/features/discoveries";
import { changeAddress, useAddressSearch, useIsMobile } from "@/shared/hooks";
import { content } from "@/shared/content";
import { messages } from "@/shared/i18n";
import { PlusIcon, SearchIcon } from "@/shared/icons";
import { Button, EmptyState, Pagination } from "@/shared/ui";
import { CatalogFilters } from "./components/catalog-filters";
import { ObjectPreview } from "./components/object-preview";
import { ObjectTable } from "./components/object-table";
import {
  defaultQuery,
  getExploreHref,
  getVisible,
  isFiltered,
  PAGE_SIZE,
  parseQuery,
  queryCatalog,
  type ExploreQuery,
} from "./model/query";

const texts = messages.explore;

/** The catalogue. Everything the visitor chose is in the URL, so it can be shared. */
export function ExploreCatalog() {
  const query = parseQuery(useAddressSearch());
  const isMobile = useIsMobile();
  const list = useRef<HTMLDivElement>(null);
  /** The first object that "Load more" adds. It takes the focus, because the button can go away. */
  const firstAdded = useRef<number | null>(null);

  const results = queryCatalog(query);
  const { page, pageCount, visible } = getVisible(results, query.page, isMobile);

  /** A new filter starts again from the first page. */
  const update = (patch: Partial<ExploreQuery>, options?: { replace?: boolean }) =>
    changeAddress(getExploreHref({ ...query, page: 1, ...patch }), options);
  const clear = () => update({ ...defaultQuery, sort: query.sort, view: query.view });
  const getPreviewHref = (object: CatalogObject) =>
    hasOwnPage(object) ? undefined : getExploreHref({ ...query, object: object.id });

  useEffect(() => {
    if (firstAdded.current === null) return;
    list.current
      ?.querySelectorAll<HTMLElement>("li h3 a, tbody th a")
      [firstAdded.current]?.focus({ preventScroll: true });
    firstAdded.current = null;
  }, [page]);

  return (
    <>
      <CatalogFilters query={query} onChange={update} />

      <div ref={list} className="scroll-mt-28">
        <div className="mt-8 flex min-h-6 items-center gap-4">
          <p role="status" className="text-ink-secondary type-body-s">
            {texts.count(visible.length, results.length)}
          </p>
          {isFiltered(query) && results.length > 0 && (
            <button
              type="button"
              onClick={clear}
              className="rounded-sm text-ink-muted underline-offset-4 transition-colors duration-fast type-body-s hover:text-ink hover:underline"
            >
              {texts.clear}
            </button>
          )}
        </div>

        {visible.length === 0 ? (
          <EmptyState
            icon={SearchIcon}
            title={query.q ? texts.empty.title(query.q) : texts.empty.titleFilters}
            description={query.q ? content.exploreHeader.empty.text : texts.empty.textFilters}
            actions={
              <Button variant="glass" onClick={clear}>
                {content.exploreHeader.empty.cta}
              </Button>
            }
          />
        ) : query.view === "list" ? (
          <div className="mt-4">
            <ObjectTable objects={visible} getPreviewHref={getPreviewHref} />
          </div>
        ) : (
          <ul className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visible.map((object) => (
              <li key={object.id}>
                <CatalogCard object={object} previewHref={getPreviewHref(object)} />
              </li>
            ))}
          </ul>
        )}
      </div>

      {page < pageCount && isMobile && (
        <Button
          variant="glass"
          icon={PlusIcon}
          fullWidth
          className="mt-8"
          onClick={() => {
            firstAdded.current = visible.length;
            update({ page: page + 1 }, { replace: true });
          }}
        >
          {texts.loadMore(Math.min(PAGE_SIZE, results.length - visible.length))}
        </Button>
      )}
      {pageCount > 1 && !isMobile && (
        <Pagination
          page={page}
          pageCount={pageCount}
          onPageChange={(next) => {
            update({ page: next });
            list.current?.scrollIntoView();
          }}
          className="mt-12"
        />
      )}

      <ObjectPreview
        object={query.object ? getObjectById(query.object) : undefined}
        getPreviewHref={getPreviewHref}
        onClose={() => update({ page: query.page, object: "" }, { replace: true })}
      />
    </>
  );
}
