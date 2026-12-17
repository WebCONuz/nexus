import { createFinder } from "@/entities/core";
import { formatLength, type UnitSystem } from "@/shared/lib/units";
import { anomalies } from "./data";
import type { Anomaly } from "./model";

export const getAnomalyById = createFinder(anomalies);

/** The readings as text, with lengths in the Explorer's units. */
export const getAnomalyMetrics = ({ metrics }: Anomaly, units: UnitSystem) =>
  metrics.map((metric) => ({
    label: metric.label,
    value: "km" in metric ? formatLength(metric.km, units) : metric.value,
  }));
