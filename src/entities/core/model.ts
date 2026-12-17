import { z } from "zod";

/** Vocabulary shared by every celestial object. */

export const slugSchema = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "must be a URL-friendly id");

export const galaxyIdSchema = z.enum(["aetherion", "veloris", "umbra", "unknown"]);
export type GalaxyId = z.infer<typeof galaxyIdSchema>;

export const objectKindSchema = z.enum([
  "galaxy",
  "star-system",
  "planet",
  "moon",
  "anomaly",
  "artifact",
]);
export type ObjectKind = z.infer<typeof objectKindSchema>;

export const explorationStatusSchema = z.enum([
  "explored",
  "partial",
  "restricted",
  "uncharted",
  "new-signal",
]);
export type ExplorationStatus = z.infer<typeof explorationStatusSchema>;

/** In-universe date: cycle, then a two-digit subdivision ("2291.19"). Sorts as a string. */
export const cycleSchema = z.string().regex(/^\d{4}\.\d{2}$/, "must look like 2294.07");

export const coordinatesSchema = z.object({
  /** Sector code such as "AE-04", or "??" when unresolved. */
  sector: z.string().regex(/^([A-Z]{2}-\d{2}|\?\?)$/),
  ra: z.string().min(1).optional(),
  dec: z.string().min(1).optional(),
});
export type Coordinates = z.infer<typeof coordinatesSchema>;

export const historyEventSchema = z.object({
  cycle: cycleSchema,
  title: z.string().min(1),
  description: z.string().min(1),
});
export type HistoryEvent = z.infer<typeof historyEventSchema>;

/** Fields that every object can show on a card. */
export const celestialObjectSchema = z.object({
  id: slugSchema,
  name: z.string().min(1),
  galaxyId: galaxyIdSchema,
  classification: z.string().min(1),
  /** One sentence for cards and search results. */
  summary: z.string().min(1),
  description: z.string().min(1).optional(),
  status: explorationStatusSchema,
  coordinates: coordinatesSchema.optional(),
  /** When the object was first charted, and by whom if that is on record. */
  discovery: z.object({ cycle: cycleSchema, explorer: z.string().min(1).optional() }).optional(),
});
