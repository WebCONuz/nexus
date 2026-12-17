import { searchIndex, type SearchRecord } from "@/entities/catalog";
import { createFinder } from "@/entities/core";
import { messages } from "@/shared/i18n";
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
const texts = messages.discoveries.log;

function getTitle(action: LogAction, { kind, title }: SearchRecord): string {
  if (action === "saved") return texts.saved(title);
  if (action === "favourited") return texts.favourited(title);
  return kind === "article" ? texts.read(title) : texts.visited(title);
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
