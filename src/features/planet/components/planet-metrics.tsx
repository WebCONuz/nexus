import type { Planet } from "@/entities/planet";
import { formatNumber } from "@/shared/lib/format";
import { MetricCard, type MetricCardProps } from "@/shared/ui";

function getMetrics({ metrics }: Planet): MetricCardProps[] {
  const { temperatureC: temperature } = metrics;
  const cards: (MetricCardProps | undefined)[] = [
    metrics.diameterKm !== undefined
      ? { label: "Diameter", value: formatNumber(metrics.diameterKm), unit: "km" }
      : undefined,
    metrics.massEarths !== undefined
      ? { label: "Mass", value: formatNumber(metrics.massEarths), unit: "M⊕" }
      : undefined,
    metrics.gravityG !== undefined
      ? { label: "Gravity", value: formatNumber(metrics.gravityG), unit: "g" }
      : undefined,
    temperature
      ? {
          label: "Temperature",
          value: formatNumber(temperature.mean),
          unit: "°C mean",
          note:
            temperature.poles !== undefined && temperature.equator !== undefined
              ? `${formatNumber(temperature.poles)} °C poles · ${formatNumber(temperature.equator)} °C equator`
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
  const metrics = getMetrics(planet);
  const { atmosphere } = planet;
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
          note={atmosphere.gases
            .map(({ formula, percent }) =>
              percent === undefined ? formula : `${formula} ${percent}%`,
            )
            .join(" · ")}
        />
      )}
    </div>
  );
}
