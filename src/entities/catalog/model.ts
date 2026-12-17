import type { SkyObject } from "@/entities/deep-sky";
import type { Galaxy } from "@/entities/galaxy";
import type { Planet } from "@/entities/planet";
import type { StarSystem } from "@/entities/star-system";

/** Any object a visitor can find, save and open. Discriminated by `kind`. */
export type CatalogObject = Galaxy | StarSystem | Planet | SkyObject;
