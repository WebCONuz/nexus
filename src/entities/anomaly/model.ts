import { z } from "zod";
import { celestialObjectSchema, slugSchema } from "@/entities/core";

export const anomalySchema = celestialObjectSchema.extend({
  kind: z.literal("anomaly"),
  hazard: z.enum(["I", "II", "III", "IV", "V"]).optional(),
  /** `km` is a length that follows the Explorer's units. Anything else is written out. */
  metrics: z.array(
    z.union([
      z.object({ label: z.string().min(1), value: z.string().min(1) }),
      z.object({ label: z.string().min(1), km: z.number().positive() }),
    ]),
  ),
  relatedIds: z.array(slugSchema),
});
export type Anomaly = z.infer<typeof anomalySchema>;
