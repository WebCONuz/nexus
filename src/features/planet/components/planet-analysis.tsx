"use client";

import { useRef, useState, type ReactNode } from "react";
import { getGasShares, type Planet, type PlanetAnalysis as Analysis } from "@/entities/planet";
import { useUnits } from "@/features/settings";
import { AreaChart, BarChart, DonutChart, ticks, Treemap, type Domain } from "@/shared/charts";
import { formatNumber } from "@/shared/lib/format";
import { convertTemperature, getDegreeSign, type UnitSystem } from "@/shared/lib/units";
import { gsapEases, useReducedMotion } from "@/shared/motion";
import { gsap, useGSAP } from "@/shared/motion/gsap";
import { SegmentedControl, type SegmentedControlProps } from "@/shared/ui";
import { toEnergyBars, toGasShares, toLatitudeSamples, toTiles } from "../model/analysis";

interface ChartCardProps<T extends string> {
  title: string;
  subtitle: string;
  control: Pick<SegmentedControlProps<T>, "label" | "options" | "value" | "onValueChange">;
  children: ReactNode;
}

function ChartCard<T extends string>({ title, subtitle, control, children }: ChartCardProps<T>) {
  return (
    <li
      data-part="chart"
      className="flex min-w-0 flex-col rounded-[22px] border border-line-subtle bg-surface p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
        <div>
          <h3 className="type-card-title">{title}</h3>
          <p className="mt-1 type-data-s text-ink-muted uppercase">{subtitle}</p>
        </div>
        <SegmentedControl size="sm" {...control} />
      </div>
      <div className="mt-7 flex flex-1 flex-col justify-center">{children}</div>
    </li>
  );
}

const temperatureLayers = [
  { value: "surface", label: "Surface" },
  { value: "upper", label: "Upper atm." },
] as const;
/** Shared by both layers, so switching shows the real difference. */
const temperatureScales: Record<UnitSystem, { domain: Domain; step: number }> = {
  metric: { domain: { min: -80, max: 40 }, step: 40 },
  imperial: { domain: { min: -120, max: 120 }, step: 60 },
};

function TemperatureCard({ temperature }: { temperature: Analysis["temperature"] }) {
  const [layer, setLayer] = useState<keyof Analysis["temperature"]>("surface");
  const units = useUnits();
  const { domain, step } = temperatureScales[units];
  const sign = getDegreeSign(units);
  const samples = toLatitudeSamples(
    temperature[layer].map((value) => convertTemperature(value, units)),
  );
  return (
    <ChartCard
      title="Temperature distribution"
      subtitle={`${sign} by latitude · ${layer === "surface" ? "surface" : "upper atmosphere"}`}
      control={{
        label: "Temperature layer",
        options: temperatureLayers,
        value: layer,
        onValueChange: setLayer,
      }}
    >
      <AreaChart
        label="Temperature distribution"
        dimension="Latitude"
        measure="Temperature"
        samples={samples}
        format={(value) => `${formatNumber(Math.round(value * 10) / 10)} ${sign}`}
        domain={domain}
        ticks={ticks(domain, step).map((value) => ({ value, label: `${formatNumber(value)}°` }))}
        axisLabels={["90°S", "0°", "90°N"]}
        rest={Math.floor(samples.length / 2)}
      />
    </ChartCard>
  );
}

type Basis = "volume" | "mass";
const atmosphereBases = [
  { value: "volume", label: "Volume" },
  { value: "mass", label: "Mass" },
] as const;

function AtmosphereCard({ atmosphere }: { atmosphere: NonNullable<Planet["atmosphere"]> }) {
  const [basis, setBasis] = useState<Basis>("volume");
  const gases = getGasShares(atmosphere, basis);
  if (!gases) return null;
  const pressure =
    atmosphere.pressureBar === undefined ? undefined : formatNumber(atmosphere.pressureBar);
  return (
    <ChartCard
      title="Atmospheric composition"
      subtitle={[`By ${basis}`, pressure && `${pressure} bar`].filter(Boolean).join(" · ")}
      control={{
        label: "Composition by",
        options: atmosphereBases,
        value: basis,
        onValueChange: setBasis,
      }}
    >
      <DonutChart label={`Gases by ${basis}`} shares={toGasShares(gases)}>
        <p className="font-mono text-[26px] leading-8 tracking-tight">{pressure ?? gases.length}</p>
        <p className="type-data-s text-ink-muted uppercase">{pressure ? "bar" : "gases"}</p>
      </DonutChart>
    </ChartCard>
  );
}

const coverageLayers = [
  { value: "surface", label: "Surface" },
  { value: "subOcean", label: "Sub-ocean" },
] as const;

function CoverageCard({ coverage }: { coverage: Analysis["coverage"] }) {
  const [layer, setLayer] = useState<keyof Analysis["coverage"]>("surface");
  return (
    <ChartCard
      title="Surface coverage"
      subtitle={`Percent of ${layer === "surface" ? "surface" : "ocean floor"} area`}
      control={{
        label: "Coverage layer",
        options: coverageLayers,
        value: layer,
        onValueChange: setLayer,
      }}
    >
      <Treemap label="Surface coverage" shares={toTiles(coverage[layer])} />
    </ChartCard>
  );
}

type Range = "24" | "96";
const energyRanges = [
  { value: "24", label: "24c" },
  { value: "96", label: "96c" },
] as const;
const energyDomain = { min: 0, max: 5 };
const energyTicks = ticks(energyDomain, 2).map((value) => ({ value, label: `${value}×` }));

function EnergyCard({ energy }: { energy: Analysis["energy"] }) {
  const [range, setRange] = useState<Range>("24");
  const bars = toEnergyBars(energy, range === "24" ? { count: 24 } : { count: 96, group: 4 });
  const values = bars.map(({ value }) => value);
  return (
    <ChartCard
      title="Energy activity"
      subtitle={`Emission index · last ${range} cycles`}
      control={{
        label: "Energy range",
        options: energyRanges,
        value: range,
        onValueChange: setRange,
      }}
    >
      <BarChart
        label="Energy activity"
        dimension="Cycle"
        measure="Emission index"
        bars={bars}
        format={(value) => `${formatNumber(value)}×`}
        domain={energyDomain}
        ticks={energyTicks}
        axisLabels={[
          `${range} cycles ago`,
          ...(range === "96" ? ["Peak of every 4"] : []),
          "Latest pass",
        ]}
        threshold={{ value: energy.threshold, label: "Threshold" }}
        rest={values.indexOf(Math.max(...values))}
      />
    </ChartCard>
  );
}

export interface PlanetAnalysisProps {
  analysis: Analysis;
  atmosphere: Planet["atmosphere"];
}

/** Four charts that draw themselves once, when they scroll into view. */
export function PlanetAnalysis({ analysis, atmosphere }: PlanetAnalysisProps) {
  const root = useRef<HTMLUListElement>(null);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      if (reduced || !root.current) return;
      for (const card of gsap.utils.toArray<HTMLElement>("[data-part=chart]", root.current)) {
        const select = gsap.utils.selector(card);
        const timeline = gsap.timeline({
          defaults: { ease: gsapEases.out, duration: 1 },
          scrollTrigger: { trigger: card, start: "top 80%", once: true },
        });
        timeline.from(card, { y: 24, opacity: 0, duration: 0.8 });
        const draw = (part: string, from: gsap.TweenVars) => {
          const targets = select(`[data-part=${part}]`);
          if (targets.length > 0) timeline.from(targets, from, 0.2);
        };
        draw("area", { clipPath: "inset(-10% 100% -10% 0%)", duration: 1.4 });
        draw("ring", { rotation: -270, opacity: 0, duration: 1.4 });
        draw("tile", { scale: 0.85, opacity: 0, stagger: 0.08 });
        draw("bar", { scaleY: 0, stagger: 0.025 });
        draw("callout", { opacity: 0, delay: 0.7, duration: 0.5 });
      }
    },
    { scope: root, dependencies: [reduced], revertOnUpdate: true },
  );

  return (
    <ul ref={root} className="mt-10 grid gap-4 lg:grid-cols-2">
      <TemperatureCard temperature={analysis.temperature} />
      {atmosphere && <AtmosphereCard atmosphere={atmosphere} />}
      <CoverageCard coverage={analysis.coverage} />
      <EnergyCard energy={analysis.energy} />
    </ul>
  );
}
