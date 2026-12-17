"use client";

import { Suspense } from "react";
import { changeAddress, useAddressSearch } from "@/shared/hooks";
import { defaultQuery, getCodexHref, parseQuery, type CodexQuery } from "../model/query";
import { EntryArchive } from "./entry-archive";
import { KnowledgeGraph } from "./knowledge-graph";

const ignore = () => undefined;

function useCodexQuery() {
  const query = parseQuery(useAddressSearch());
  const update = (patch: Partial<CodexQuery>, options?: { replace?: boolean }) =>
    changeAddress(getCodexHref({ ...query, ...patch }), options);
  return { query, update };
}

function ArchiveFromAddress() {
  const { query, update } = useCodexQuery();
  return <EntryArchive query={query} onChange={update} />;
}

function GraphFromAddress() {
  const { query, update } = useCodexQuery();
  return (
    <KnowledgeGraph
      selectedId={query.node}
      onSelect={(node) => update({ node }, { replace: true })}
    />
  );
}

/*
 * The server does not know the address of a static page. It sends the unfiltered state, which also
 * puts every entry in the HTML.
 */
export function Archive() {
  return (
    <Suspense fallback={<EntryArchive query={defaultQuery} onChange={ignore} />}>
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
