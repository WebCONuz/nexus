import Fuse from "fuse.js";
import { searchIndex, type SearchRecord } from "./selectors";

/** Visitors type any apostrophe for oʻ and gʻ, or none, so search ignores all of them. */
export const normaliseSearch = (text: string) =>
  text
    .toLowerCase()
    .replace(/[ʻʼ'‘’`]/g, "")
    .replace(/\s+/g, " ")
    .trim();

const fuse = new Fuse(
  searchIndex.map((record) => ({
    record,
    title: normaliseSearch(record.title),
    subtitle: normaliseSearch(record.subtitle),
    keywords: record.keywords.map(normaliseSearch),
  })),
  {
    keys: [
      { name: "title", weight: 3 },
      { name: "keywords", weight: 2 },
      { name: "subtitle", weight: 1 },
    ],
    threshold: 0.3,
    ignoreLocation: true,
  },
);

/** A catalogue code or a whole name names one thing, so it comes before anything similar. */
const isExact = ({ title, keywords }: SearchRecord, query: string) =>
  [title, ...keywords].some((name) => normaliseSearch(name) === query);

/** Articles and objects by name, international name or catalogue code, best match first. */
export function searchCatalog(text: string): SearchRecord[] {
  const query = normaliseSearch(text);
  if (!query) return [];
  const found = fuse.search(query).map(({ item }) => item.record);
  const exact = found.filter((record) => isExact(record, query));
  return [...exact, ...found.filter((record) => !exact.includes(record))];
}
