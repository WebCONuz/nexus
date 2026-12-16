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
  /** In g/mol. Converts shares by volume into shares by mass. */
  molarMass: z.number().positive().optional(),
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

/** Parts of a whole, largest first. */
const coverageSchema = z
  .array(z.object({ name: z.string().min(1), percent: z.number().positive() }))
  .refine(
    (parts) => parts.reduce((sum, { percent }) => sum + percent, 0) === 100,
    "coverage must add up to 100",
  )
  .refine(
    (parts) => parts.every(({ percent }, index) => percent <= (parts[index - 1]?.percent ?? 100)),
    "coverage must be sorted, largest first",
  );

/** °C from pole to pole, south first, every 10° of latitude. */
const latitudeProfileSchema = z.array(z.number()).length(19);

export const planetAnalysisSchema = z.object({
  temperature: z.object({ surface: latitudeProfileSchema, upper: latitudeProfileSchema }),
  coverage: z.object({ surface: coverageSchema, subOcean: coverageSchema }),
  /** Emission index, one reading per cycle subdivision, oldest first. */
  energy: z.object({
    lastCycle: cycleSchema,
    threshold: z.number().positive(),
    readings: z.array(z.number().nonnegative()).length(96),
    events: z.array(z.object({ cycle: cycleSchema, title: z.string().min(1) })),
  }),
});
export type PlanetAnalysis = z.infer<typeof planetAnalysisSchema>;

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
  analysis: planetAnalysisSchema.optional(),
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
export type Atmosphere = z.infer<typeof atmosphereSchema>;
export type Planet = z.infer<typeof planetSchema>;
