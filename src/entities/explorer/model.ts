import { z } from "zod";
import { cycleSchema, historyEventSchema, slugSchema } from "@/entities/core";

export const achievementSchema = z.object({
  id: slugSchema,
  name: z.string().min(1),
  requirement: z.string().min(1).optional(),
  unlocked: z.boolean(),
  /** Progress towards unlocking, 0–100. */
  progress: z.number().min(0).max(100).optional(),
});
export type Achievement = z.infer<typeof achievementSchema>;

export const missionLogEntrySchema = z.object({
  id: slugSchema,
  title: z.string().min(1),
  detail: z.string().min(1),
  cycle: cycleSchema,
  kind: z.enum(["artifact", "anomaly", "planet", "galaxy"]),
});
export type MissionLogEntry = z.infer<typeof missionLogEntrySchema>;

export const explorerSchema = z.object({
  id: z.string().regex(/^NX-EXP-\d{5}$/),
  name: z.string().min(1),
  rank: z.object({
    numeral: z.string().min(1),
    title: z.string().min(1),
    nextTitle: z.string().min(1),
  }),
  xp: z.object({ current: z.number().nonnegative(), target: z.number().positive() }),
  joinedCycle: cycleSchema,
  stats: z.object({
    discoveries: z.number().int().nonnegative(),
    visitedGalaxies: z.number().int().min(0).max(4),
    exploredPlanets: z.number().int().nonnegative(),
    collectedArtifacts: z.number().int().nonnegative(),
    completedMissions: z.number().int().nonnegative(),
    explorationHours: z.number().nonnegative(),
  }),
  /** Achievements in the whole programme. Only a subset is seeded. */
  achievementTotal: z.number().int().positive(),
  achievements: z.array(achievementSchema),
  missionLog: z.array(missionLogEntrySchema),
});
export type Explorer = z.infer<typeof explorerSchema>;

export const signalTimelineSchema = z.array(historyEventSchema);
