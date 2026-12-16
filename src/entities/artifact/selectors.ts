import { createFinder } from "@/entities/core";
import { artifacts } from "./data";

export const getArtifactById = createFinder(artifacts);
