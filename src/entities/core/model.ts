import { z } from "zod";

/** Vocabulary shared by every celestial object. */

export const slugSchema = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "must be a URL-friendly id");

export const galaxyIdSchema = z.enum(["somon-yoli", "andromeda", "messier-87", "uzoq-koinot"]);
export type GalaxyId = z.infer<typeof galaxyIdSchema>;

export const objectKindSchema = z.enum([
  "galaxy",
  "star-system",
  "planet",
  "exoplanet",
  "moon",
  "nebula",
  "anomaly",
  "artifact",
]);
export type ObjectKind = z.infer<typeof objectKindSchema>;

/** How an object was studied: visited by a probe, seen by telescopes, under research, in dispute. */
export const studyStatusSchema = z.enum(["visited", "observed", "active", "disputed"]);
export type StudyStatus = z.infer<typeof studyStatusSchema>;

export const historyEventSchema = z.object({
  /** A year, or a moment such as "−13,6 mlrd". */
  date: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  /** Who did it. */
  credit: z.string().min(1).optional(),
});
export type HistoryEvent = z.infer<typeof historyEventSchema>;

/** A figure that is already written out, such as "MASSA" and "4,1 mln M☉". */
export const factSchema = z.object({ label: z.string().min(1), value: z.string().min(1) });
export type Fact = z.infer<typeof factSchema>;

/** Fields that every object can show on a card. */
export const celestialObjectSchema = z.object({
  id: slugSchema,
  name: z.string().min(1),
  /** Names and catalogue codes that search has to find: "Andromeda Galaxy, M31". */
  aliases: z.array(z.string().min(1)),
  /** Missing when the object lies outside the four galaxies of the atlas. */
  galaxyId: galaxyIdSchema.optional(),
  classification: z.string().min(1),
  /** One or two sentences for cards and search results. */
  summary: z.string().min(1),
  description: z.string().min(1).optional(),
  status: studyStatusSchema,
  /** Distance and constellation, in light years. `useLocation` converts it. */
  location: z.string().min(1),
  /** Distance from the Sun, for what orbits it. */
  sunDistanceKm: z.number().positive().optional(),
  image: z.string().min(1),
  relatedIds: z.array(slugSchema),
});
export type CelestialObject = z.infer<typeof celestialObjectSchema>;
