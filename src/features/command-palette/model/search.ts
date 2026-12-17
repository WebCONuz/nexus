import { searchCatalog, searchIndex, type SearchRecord } from "@/entities/catalog";
import { createFinder } from "@/entities/core";

const getRecord = createFinder(searchIndex);

const MAX_RESULTS = 8;

export type RecordKind = SearchRecord["kind"];

/** Results of one kind, and every kind that the search found. */
export function searchRecords(query: string, kind?: RecordKind) {
  const found = searchCatalog(query);
  return {
    kinds: [...new Set(found.map((record) => record.kind))],
    records: found.filter((record) => !kind || record.kind === kind).slice(0, MAX_RESULTS),
  };
}

/** The kind after this one. `undefined` stands for all of them and closes the circle. */
export function getNextKind(
  kinds: readonly RecordKind[],
  current: RecordKind | undefined,
  step: 1 | -1,
): RecordKind | undefined {
  const circle = [undefined, ...kinds];
  const index = Math.max(0, circle.indexOf(current));
  return circle[(index + step + circle.length) % circle.length];
}

export const getRecords = (ids: readonly string[]): SearchRecord[] =>
  ids.map(getRecord).filter((record) => record !== undefined);

export const suggestedRecords = getRecords(["somon-yoli", "yer", "sagittarius-a"]);
