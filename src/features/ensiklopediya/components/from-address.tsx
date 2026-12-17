"use client";

import { Suspense } from "react";
import { changeAddress, useAddressSearch } from "@/shared/hooks";
import {
  defaultQuery,
  getEncyclopediaHref,
  parseQuery,
  type EncyclopediaQuery,
} from "../model/query";
import { ArticleArchive } from "./article-archive";
import { KnowledgeGraph } from "./knowledge-graph";

const ignore = () => undefined;

function useEncyclopediaQuery() {
  const query = parseQuery(useAddressSearch());
  const update = (patch: Partial<EncyclopediaQuery>, options?: { replace?: boolean }) =>
    changeAddress(getEncyclopediaHref({ ...query, ...patch }), options);
  return { query, update };
}

function ArchiveFromAddress() {
  const { query, update } = useEncyclopediaQuery();
  return <ArticleArchive query={query} onChange={update} />;
}

function GraphFromAddress() {
  const { query, update } = useEncyclopediaQuery();
  return (
    <KnowledgeGraph
      selectedId={query.node}
      onSelect={(node) => update({ node }, { replace: true })}
    />
  );
}

/*
 * The server does not know the address of a static page. It sends the unfiltered state, which also
 * puts every article in the HTML.
 */
export function Archive() {
  return (
    <Suspense fallback={<ArticleArchive query={defaultQuery} onChange={ignore} />}>
      <ArchiveFromAddress />
    </Suspense>
  );
}

export function Graph() {
  return (
    <Suspense fallback={<KnowledgeGraph selectedId={defaultQuery.node} onSelect={ignore} />}>
      <GraphFromAddress />
    </Suspense>
  );
}
