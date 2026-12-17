import { useId } from "react";
import { content } from "@/shared/content";
import { cn } from "@/shared/lib/cn";
import { getSpectrumPath, getSpectrumPoint, type SpectrumBox } from "../model/spectrum";

const { temperatureK, peakGHz, xMaxGHz } = content.landing.firstSignal.spectrum;

/** Where the peak is, as shares of the box, for labels drawn outside the SVG. */
export function getPeakPosition(box: SpectrumBox) {
  const { x, y } = getSpectrumPoint(peakGHz, temperatureK, xMaxGHz, box);
  return { left: `${(x / box.width) * 100}%`, top: `${(y / box.height) * 100}%` };
}

interface SpectrumProps {
  box: SpectrumBox;
  className?: string;
}

/**
 * The cosmic background as the spectrum of a black body. The parts with a name are animated from
 * outside; without that the drawing is complete. It stretches with its box, so the dot is HTML.
 */
export function Spectrum({ box, className }: SpectrumProps) {
  const gradient = useId();
  const path = getSpectrumPath(temperatureK, xMaxGHz, box);
  const peak = getSpectrumPoint(peakGHz, temperatureK, xMaxGHz, box);
  const line = { vectorEffect: "non-scaling-stroke", fill: "none" } as const;
  return (
    <div aria-hidden className={cn("relative", className)}>
      <svg
        viewBox={`0 0 ${box.width} ${box.height}`}
        preserveAspectRatio="none"
        className="absolute inset-0 size-full overflow-visible"
      >
        <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="var(--accent-signal)" stopOpacity={0.35} />
          <stop offset={1} stopColor="var(--accent-signal)" stopOpacity={0} />
        </linearGradient>
        <path
          data-part="area"
          d={`${path}L${box.width} ${box.height}L0 ${box.height}Z`}
          fill={`url(#${gradient})`}
        />
        <line
          data-part="peak-line"
          {...line}
          x1={peak.x}
          x2={peak.x}
          y1={peak.y}
          y2={box.height}
          strokeDasharray="3 4"
          className="stroke-signal/60"
        />
        <line
          {...line}
          x1={0}
          x2={box.width}
          y1={box.height}
          y2={box.height}
          className="stroke-line"
        />
        <path
          data-part="curve"
          {...line}
          d={path}
          pathLength={1}
          strokeWidth={1.75}
          strokeLinejoin="round"
          className="stroke-signal"
        />
      </svg>
      <span
        data-part="peak"
        style={getPeakPosition(box)}
        className="absolute size-2 -translate-1/2 rounded-full bg-ink shadow-[0_0_14px_4px_var(--accent-signal)]"
      />
    </div>
  );
}
