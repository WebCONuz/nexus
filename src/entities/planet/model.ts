import { z } from "zod";
import {
  celestialObjectSchema,
  factSchema,
  galaxyIdSchema,
  historyEventSchema,
  slugSchema,
} from "@/entities/core";

const isWhole = (parts: readonly { percent: number }[]) =>
  Math.abs(parts.reduce((sum, { percent }) => sum + percent, 0) - 100) < 0.01;

export const atmosphereSchema = z.object({
  pressureBar: z.number().positive(),
  gases: z
    .array(
      z.object({
        name: z.string().min(1),
        formula: z.string().min(1),
        /** Share by volume. */
        percent: z.number().positive().max(100),
      }),
    )
    .refine(isWhole, "gas shares must add up to 100"),
});
export type Atmosphere = z.infer<typeof atmosphereSchema>;

/** Parts of a whole, largest first. */
const coverageSchema = z
  .array(z.object({ name: z.string().min(1), percent: z.number().positive() }))
  .refine(isWhole, "coverage must add up to 100")
  .refine(
    (parts) => parts.every(({ percent }, index) => percent <= (parts[index - 1]?.percent ?? 100)),
    "coverage must be sorted, largest first",
  );

const carbonDioxideSchema = z.object({
  title: z.string().min(1),
  unit: z.string().min(1),
  source: z.string().min(1),
  threshold: z.number().positive(),
  footnote: z.string().min(1),
  /** Yearly means, oldest first. */
  series: z.array(z.object({ year: z.number().int(), value: z.number().positive() })).min(2),
});
export type CarbonDioxide = z.infer<typeof carbonDioxideSchema>;

/** Only what a source gives for a planet. Parts that are missing are not shown. */
export const planetDetailSchema = z.object({
  tags: z.array(z.string().min(1)),
  subtitle: z.string().min(1),
  facts: z.array(factSchema),
  /** Labels that point at places on the globe. */
  callouts: z.array(
    factSchema.extend({
      latitude: z.number().min(-90).max(90),
      longitude: z.number().min(-180).max(180),
    }),
  ),
  overview: z.object({
    title: z.string().min(1),
    facts: z.array(z.object({ title: z.string().min(1), description: z.string().min(1) })),
  }),
  metrics: z.array(
    z.object({
      label: z.string().min(1),
      value: z.string().min(1),
      unit: z.string().min(1),
      note: z.string().min(1),
    }),
  ),
  atmosphere: atmosphereSchema,
  coverage: coverageSchema,
  /** Yearly mean at the equator. The curve from pole to pole is estimated from it. */
  temperature: z.object({ equatorC: z.number(), note: z.string().min(1) }),
  carbonDioxide: carbonDioxideSchema,
  neighbours: z.array(
    z.object({
      role: z.string().min(1),
      name: z.string().min(1),
      note: z.string().min(1),
      image: z.string().min(1),
      /** The object or article it leads to. */
      id: slugSchema,
    }),
  ),
});
export type PlanetDetail = z.infer<typeof planetDetailSchema>;

/** The figures follow the NASA Planetary Fact Sheet. */
export const planetSchema = celestialObjectSchema.extend({
  kind: z.literal("planet"),
  galaxyId: galaxyIdSchema,
  systemId: slugSchema,
  /** Roman number, counted from the Sun. */
  order: z.string().regex(/^[IVX]+$/),
  diameterKm: z.number().positive(),
  mass1e24kg: z.number().positive(),
  gravityMs2: z.number().positive(),
  dayHours: z.number().positive(),
  yearDays: z.number().positive(),
  distanceFromSunMlnKm: z.number().positive(),
  meanTempC: z.number(),
  moons: z.number().int().nonnegative(),
  rings: z.boolean(),
  didYouKnow: z.string().min(1),
  detail: planetDetailSchema.optional(),
  history: z.array(historyEventSchema),
});
export type Planet = z.infer<typeof planetSchema>;
