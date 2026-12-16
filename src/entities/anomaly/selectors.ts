import { createFinder } from "@/entities/core";
import { anomalies } from "./data";

export const getAnomalyById = createFinder(anomalies);
