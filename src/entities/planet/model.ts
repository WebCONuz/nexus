import { z } from "zod";
import {
  celestialObjectSchema,
  cycleSchema,
  historyEventSchema,
  slugSchema,
} from "@/entities/core";

export const gasSchema = z.object({
  name: z.string().min(1),
  formula: z.string().min(1),
  /** Share by volume. Missing when the gas is detected but not quantified. */
  percent: z.number().min(0).max(100).optional(),
});

export const atmosphereSchema = z
  .object({ pressureBar: z.number().nonnegative().optional(), gases: z.array(gasSchema).min(1) })
  .refine(
    ({ gases }) =>
      gases.some((gas) => gas.percent === undefined) ||
      gases.reduce((sum, gas) => sum + (gas.percent ?? 0), 0) === 100,
    "gas shares must add up to 100",
  );

export const planetMetricsSchema = z.object({
  diameterKm: z.number().positive().optional(),
  massEarths: z.number().positive().optional(),
  gravityG: z.number().positive().optional(),
  temperatureC: z
    .object({ mean: z.number(), poles: z.number().optional(), equator: z.number().optional() })
    .optional(),
  rotationHours: z.number().positive().optional(),
  orbitalPeriodDays: z.number().positive().optional(),
  orbitAu: z.number().positive().optional(),
});

export const planetSchema = celestialObjectSchema.extend({
  kind: z.literal("planet"),
  systemId: slugSchema.optional(),
  /** Position in its system, such as "Lyra-Vane III". */
  designation: z.string().min(1).optional(),
  planetClass: z.string().min(1).optional(),
  habitable: z.boolean(),
  hasRings: z.boolean(),
  distance: z.string().min(1).optional(),
  metrics: planetMetricsSchema,
  atmosphere: atmosphereSchema.optional(),
  discovery: z.object({ cycle: cycleSchema, explorer: z.string().min(1) }).optional(),
  overview: z
    .object({
      title: z.string().min(1),
      facts: z.array(z.object({ title: z.string().min(1), description: z.string().min(1) })),
    })
    .optional(),
  relatedIds: z.array(slugSchema),
  history: z.array(historyEventSchema),
});
export type Planet = z.infer<typeof planetSchema>;
