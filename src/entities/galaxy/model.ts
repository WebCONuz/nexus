import { z } from "zod";
import { celestialObjectSchema } from "@/entities/core";

export const galaxySchema = celestialObjectSchema.extend({
  kind: z.literal("galaxy"),
  code: z.string().min(1),
  /** Share of the galaxy charted, 0–100. */
  exploredPercent: z.number().min(0).max(100),
  /** The Explorer's own progress, 0–100. */
  explorerProgress: z.number().min(0).max(100),
  clearance: z.enum(["I", "II", "III"]).optional(),
  /** Missing when the galaxy is uncharted. */
  systemCount: z.number().int().positive().optional(),
  /** Systems by survey state. Adds up to `systemCount`. */
  chart: z
    .object({
      explored: z.number().int().nonnegative(),
      partial: z.number().int().nonnegative(),
      uncharted: z.number().int().nonnegative(),
    })
    .optional(),
  planetCount: z.number().int().positive().optional(),
  artifactCount: z.number().int().nonnegative().optional(),
  habitableZoneCount: z.number().int().nonnegative().optional(),
  anomalyCount: z.number().int().nonnegative().optional(),
  history: z.array(
    z.object({ date: z.string().min(1), title: z.string().min(1), description: z.string().min(1) }),
  ),
});
export type Galaxy = z.infer<typeof galaxySchema>;
