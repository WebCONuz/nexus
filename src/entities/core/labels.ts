import { messages } from "@/shared/i18n";
import type { StatusTone } from "@/shared/ui";
import type { ObjectKind, StudyStatus } from "./model";

export const statusLabels: Readonly<Record<StudyStatus, string>> = messages.statuses;

/** Colour of a status: green, yellow, cyan and grey-blue. */
export const statusTones: Readonly<Record<StudyStatus, StatusTone>> = {
  visited: "explored",
  observed: "partial",
  active: "new-signal",
  disputed: "uncharted",
};

export const kindLabels: Readonly<Record<ObjectKind, { one: string; many: string }>> =
  messages.kinds;
