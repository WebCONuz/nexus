"use client";

import { getGasShares, type Planet } from "@/entities/planet";
import { useUnits } from "@/features/settings";
import { ShareBar } from "@/shared/charts";
import { formatNumber } from "@/shared/lib/format";
import { formatTemperature, toLength, toTemperature, type UnitSystem } from "@/shared/lib/units";
import { MetricCard, type MetricCardProps } from "@/shared/ui";
import { toGasShares } from "../model/analysis";

function getMetrics({ metrics }: Planet, units: UnitSystem): MetricCardProps[] {
  const { temperatureC: temperature } = metrics;
  const mean = temperature && toTemperature(temperature.mean, units);
  const cards: (MetricCardProps | undefined)[] = [
    metrics.diameterKm !== undefined
      ? { label: "Diameter", ...toLength(metrics.diameterKm, units) }
      : undefined,
    metrics.massEarths !== undefined
      ? { label: "Mass", value: formatNumber(metrics.massEarths), unit: "M⊕" }
      : undefined,
    metrics.gravityG !== undefined
      ? { label: "Gravity", value: formatNumber(metrics.gravityG), unit: "g" }
      : undefined,
    temperature && mean
      ? {
          label: "Temperature",
          value: mean.value,
          unit: `${mean.unit} mean`,
          note:
            temperature.poles !== undefined && temperature.equator !== undefined
              ? `${formatTemperature(temperature.poles, units)} poles · ${formatTemperature(temperature.equator, units)} equator`
              : undefined,
        }
      : undefined,
    metrics.rotationHours !== undefined
      ? { label: "Rotation period", value: formatNumber(metrics.rotationHours), unit: "h" }
      : undefined,
    metrics.orbitalPeriodDays !== undefined
      ? {
          label: "Orbital period",
          value: formatNumber(metrics.orbitalPeriodDays),
          unit: "days",
          note: metrics.orbitAu !== undefined ? `${metrics.orbitAu} AU` : undefined,
        }
      : undefined,
  ];
  return cards.filter((card) => card !== undefined);
}

export function PlanetMetrics({ planet }: { planet: Planet }) {
  const metrics = getMetrics(planet, useUnits());
  const { atmosphere } = planet;
  const gases = atmosphere && getGasShares(atmosphere);
  if (metrics.length === 0 && !atmosphere) {
    return (
      <p className="text-ink-secondary type-body-m">
        No survey has returned readings for {planet.name} yet.
      </p>
    );
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {metrics.map((metric) => (
        <MetricCard key={metric.label} {...metric} />
      ))}
      {atmosphere && (
        <MetricCard
          label="Atmospheric composition"
          value={
            atmosphere.pressureBar !== undefined
              ? formatNumber(atmosphere.pressureBar)
              : `${atmosphere.gases.length} gases`
          }
          unit={atmosphere.pressureBar !== undefined ? "bar" : undefined}
          note={gases ? undefined : atmosphere.gases.map(({ formula }) => formula).join(" · ")}
        >
          {gases && (
            <div className="mt-3">
              <ShareBar label="Gases by volume" shares={toGasShares(gases)} />
            </div>
          )}
        </MetricCard>
      )}
    </div>
  );
}
