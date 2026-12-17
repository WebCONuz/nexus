import { searchIndex, type SearchRecord } from "@/entities/catalog";
import { createFinder, kindLabels } from "@/entities/core";
import type { ActionLog, LogAction } from "./store";

export interface LogEntry {
  key: string;
  action: LogAction;
  title: string;
  detail: string;
  href: string;
  kind: SearchRecord["kind"];
  at: number;
}

const getRecord = createFinder(searchIndex);

function getTitle(action: LogAction, { kind, title }: SearchRecord): string {
  if (action === "saved") return `Saved to the archive — ${title}`;
  if (action === "favourited") return `Added to favourites — ${title}`;
  return kind === "codex"
    ? `Codex entry opened — ${title}`
    : `${kindLabels[kind].one} visited — ${title}`;
}

/** The log in words. Records that left the catalogue are skipped. */
export function describeLog(log: ActionLog): LogEntry[] {
  return log.flatMap(({ action, id, at }) => {
    const record = getRecord(id);
    if (!record) return [];
    const { subtitle, href, kind } = record;
    const title = getTitle(action, record);
    return [{ key: `${action}-${id}`, action, title, detail: subtitle, href, kind, at }];
  });
}
