"use client";

import { useRef, type ReactNode } from "react";
import type { PlanetDetail } from "@/entities/planet";
import { AreaChart, BarChart, DonutChart, ticks, Treemap } from "@/shared/charts";
import { messages } from "@/shared/i18n";
import { formatNumber } from "@/shared/lib/format";
import { formatTemperature } from "@/shared/lib/units";
import { gsapEases, useReducedMotion } from "@/shared/motion";
import { gsap, useGSAP } from "@/shared/motion/gsap";
import { GlossaryText } from "@/shared/ui";
import { toCarbonBars, toGasShares, toLatitudeSamples, toTiles } from "../model/analysis";

const texts = messages.planet.analysis;

interface ChartCardProps {
  title: string;
  subtitle: ReactNode;
  children: ReactNode;
  /** Where the numbers come from, or how far to trust them. */
  note?: string;
}

function ChartCard({ title, subtitle, children, note }: ChartCardProps) {
  return (
    <li
      data-part="chart"
      className="flex min-w-0 flex-col rounded-[22px] border border-line-subtle bg-surface p-5 sm:p-6"
    >
      <h3 className="type-card-title">{title}</h3>
      <p className="mt-1 type-data-s text-ink-muted">{subtitle}</p>
      <div className="mt-7 flex flex-1 flex-col justify-center">{children}</div>
      {note && <p className="mt-5 type-data-s text-ink-muted">{note}</p>}
    </li>
  );
}

const temperatureDomain = { min: -40, max: 40 };
const temperatureTicks = ticks(temperatureDomain, 20).map((value) => ({
  value,
  label: `${formatNumber(value)}°`,
}));

function TemperatureCard({ temperature }: { temperature: PlanetDetail["temperature"] }) {
  const samples = toLatitudeSamples(temperature.equatorC);
  return (
    <ChartCard
      title={texts.temperature}
      subtitle={texts.temperatureSubtitle}
      note={temperature.note}
    >
      <AreaChart
        label={texts.temperature}
        dimension={texts.latitude}
        measure={texts.temperatureMeasure}
        samples={samples}
        format={formatTemperature}
        domain={temperatureDomain}
        ticks={temperatureTicks}
        axisLabels={texts.latitudeAxis}
        rest={Math.floor(samples.length / 2)}
      />
    </ChartCard>
  );
}

function AtmosphereCard({ atmosphere }: { atmosphere: PlanetDetail["atmosphere"] }) {
  const pressure = formatNumber(atmosphere.pressureBar);
  return (
    <ChartCard title={texts.atmosphere} subtitle={texts.atmosphereSubtitle(pressure)}>
      <DonutChart label={texts.atmosphere} shares={toGasShares(atmosphere.gases)}>
        <p className="font-mono text-[26px] leading-8 tracking-tight">{pressure}</p>
        <p className="type-data-s text-ink-muted uppercase">{messages.planet.metrics.bar}</p>
      </DonutChart>
    </ChartCard>
  );
}

function CoverageCard({ coverage }: { coverage: PlanetDetail["coverage"] }) {
  return (
    <ChartCard title={texts.surface} subtitle={texts.surfaceSubtitle}>
      <Treemap label={texts.surface} shares={toTiles(coverage)} />
    </ChartCard>
  );
}

const carbonDomain = { min: 0, max: 450 };
const carbonTicks = ticks(carbonDomain, 150).map((value) => ({ value, label: String(value) }));

function CarbonDioxideCard({ carbonDioxide }: { carbonDioxide: PlanetDetail["carbonDioxide"] }) {
  const { title, unit, source, footnote, threshold } = carbonDioxide;
  const bars = toCarbonBars(carbonDioxide);
  return (
    <ChartCard
      title={title}
      subtitle={<GlossaryText>{unit}</GlossaryText>}
      note={`${footnote} ${texts.source}: ${source}`}
    >
      <BarChart
        label={title}
        dimension={texts.year}
        measure={texts.concentration}
        bars={bars}
        format={(value) => `${formatNumber(value)} ${unit}`}
        domain={carbonDomain}
        ticks={carbonTicks}
        axisLabels={[bars[0]?.label ?? "", bars.at(-1)?.label ?? ""]}
        threshold={{ value: threshold, label: texts.threshold }}
        rest={bars.length - 1}
      />
    </ChartCard>
  );
}

/** Four charts that draw themselves once, when they scroll into view. */
export function PlanetAnalysis({ detail }: { detail: PlanetDetail }) {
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
      <TemperatureCard temperature={detail.temperature} />
      <AtmosphereCard atmosphere={detail.atmosphere} />
      <CoverageCard coverage={detail.coverage} />
      <CarbonDioxideCard carbonDioxide={detail.carbonDioxide} />
    </ul>
  );
}
