import type { StatusTone } from "@/shared/ui";

/** Facts about NX-0001 that several sections repeat. */
export const signalFacts = {
  frequencyGHz: "1.420",
  periodSeconds: "41.000",
  powerDbm: "−142",
} as const;

export type MissionState = "complete" | "active" | "queued";

export interface MissionStep {
  title: string;
  detail: string;
  state: MissionState;
}

export const missionSteps: readonly MissionStep[] = [
  { title: "Signal triangulated", detail: "AE-00 · Complete", state: "complete" },
  { title: "Entering Aetherion", detail: "In progress · 62%", state: "active" },
  { title: "Survey Lyra-Vane system", detail: "Queued · 7 planets", state: "queued" },
];

export interface RadarContact {
  /** Clockwise from north, in degrees. */
  bearing: number;
  /** Distance from the centre, 0–1. */
  range: number;
  tone: StatusTone;
}

export const radarContacts: readonly RadarContact[] = [
  { bearing: 27, range: 0.62, tone: "new-signal" },
  { bearing: 66, range: 0.68, tone: "new-signal" },
  { bearing: 128, range: 0.6, tone: "partial" },
  { bearing: 204, range: 0.54, tone: "neutral" },
  { bearing: 236, range: 0.86, tone: "neutral" },
  { bearing: 258, range: 0.7, tone: "neutral" },
  { bearing: 306, range: 0.58, tone: "info" },
];
