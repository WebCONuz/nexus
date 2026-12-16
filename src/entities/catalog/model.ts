import type { Anomaly } from "@/entities/anomaly";
import type { Artifact } from "@/entities/artifact";
import type { Galaxy } from "@/entities/galaxy";
import type { Moon } from "@/entities/moon";
import type { Planet } from "@/entities/planet";
import type { StarSystem } from "@/entities/star-system";

/** Any object an Explorer can find, save and open. Discriminated by `kind`. */
export type CatalogObject = Galaxy | StarSystem | Planet | Moon | Anomaly | Artifact;
