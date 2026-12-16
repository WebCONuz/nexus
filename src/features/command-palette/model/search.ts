import Fuse from "fuse.js";
import { searchIndex, type SearchRecord } from "@/entities/catalog";

const fuse = new Fuse(searchIndex, {
  keys: [
    { name: "title", weight: 3 },
    { name: "subtitle", weight: 1 },
    { name: "keywords", weight: 1 },
  ],
  threshold: 0.3,
  ignoreLocation: true,
});

const byId = new Map(searchIndex.map((record) => [record.id, record]));

export const searchRecords = (query: string, limit = 8): SearchRecord[] =>
  fuse.search(query.trim(), { limit }).map(({ item }) => item);

export const getRecords = (ids: readonly string[]): SearchRecord[] =>
  ids.map((id) => byId.get(id)).filter((record) => record !== undefined);

export const suggestedRecords = getRecords(["aetherion", "aetherion-prime", "the-hollow-eye"]);
