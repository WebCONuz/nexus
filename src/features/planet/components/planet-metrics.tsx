import type { Planet } from "@/entities/planet";
import { ShareBar } from "@/shared/charts";
import { messages } from "@/shared/i18n";
import { formatNumber } from "@/shared/lib/format";
import { kmToAu } from "@/shared/lib/units";
import { MetricCard, type MetricCardProps } from "@/shared/ui";
import { toGasShares } from "../model/analysis";

const texts = messages.planet.metrics;
const EARTH_MASS = 5.97;
const STANDARD_GRAVITY = 9.8;

/** The fact sheet of a planet, for those without metrics of their own in the content. */
function readFactSheet(planet: Planet): MetricCardProps[] {
  const { diameterKm, mass1e24kg, gravityMs2, meanTempC, dayHours, yearDays } = planet;
  const distance = kmToAu(planet.distanceFromSunMlnKm * 1e6);
  return [
    { label: texts.diameter, value: formatNumber(diameterKm), unit: "km" },
    {
      label: texts.mass,
      value: formatNumber(mass1e24kg, 3),
      unit: texts.massUnit,
      note: texts.earthMasses(formatNumber(mass1e24kg / EARTH_MASS, mass1e24kg < 1 ? 3 : 1)),
    },
    {
      label: texts.gravity,
      value: formatNumber(gravityMs2),
      unit: texts.gravityUnit,
      note: `${formatNumber(gravityMs2 / STANDARD_GRAVITY)} g`,
    },
    { label: texts.temperature, value: formatNumber(meanTempC), unit: texts.temperatureUnit },
    { label: texts.day, value: formatNumber(dayHours), unit: texts.hours },
    {
      label: texts.year,
      value: formatNumber(yearDays),
      unit: texts.days,
      note: texts.fromSun(`${formatNumber(distance)} ${messages.units.short.au}`),
    },
  ];
}

export function PlanetMetrics({ planet }: { planet: Planet }) {
  const { detail } = planet;
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {(detail?.metrics ?? readFactSheet(planet)).map((metric) => (
        <MetricCard key={metric.label} {...metric} />
      ))}
      {detail && (
        <MetricCard
          label={texts.atmosphere}
          value={formatNumber(detail.atmosphere.pressureBar)}
          unit={texts.bar}
          className="sm:col-span-2 lg:col-span-3"
        >
          <div className="mt-3">
            <ShareBar label={texts.atmosphere} shares={toGasShares(detail.atmosphere.gases)} />
          </div>
        </MetricCard>
      )}
    </div>
  );
}
