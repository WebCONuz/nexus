import Image from "next/image";
import type { Galaxy } from "@/entities/galaxy";
import { getEntityArtwork } from "@/shared/config/assets";
import { routes } from "@/shared/config/routes";
import { ArrowRightIcon } from "@/shared/icons";
import { formatNumber, formatPercent } from "@/shared/lib/format";
import { ButtonLink, ProgressBar, StatusPill } from "@/shared/ui";
import { MarkerSymbol } from "./marker-tag";

export const getChartedText = ({ systemCount, exploredPercent, chart }: Galaxy) =>
  systemCount
    ? `${formatNumber(chart?.explored ?? Math.round((systemCount * exploredPercent) / 100))} of ${formatNumber(systemCount)} systems charted`
    : `${formatPercent(exploredPercent)} charted`;

/** The galaxy the camera is in. On phones it is the content of a sheet. */
export function RegionPanel({ galaxy }: { galaxy: Galaxy }) {
  const artwork = getEntityArtwork(galaxy.id);
  const stats = [
    { label: "Systems", value: galaxy.systemCount },
    { label: "Planets", value: galaxy.planetCount },
    { label: "Artifacts", value: galaxy.artifactCount },
  ].filter((stat) => stat.value !== undefined);
  const legend = galaxy.chart && [
    { label: "Explored", status: "explored" as const, count: galaxy.chart.explored },
    { label: "Partially explored", status: "partial" as const, count: galaxy.chart.partial },
    { label: "Uncharted", status: "uncharted" as const, count: galaxy.chart.uncharted },
    { label: "Signal route", status: "new-signal" as const, count: 2 },
  ];

  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="type-overline text-ink-muted">Current region</p>
        <StatusPill tone={galaxy.status}>{formatPercent(galaxy.exploredPercent)}</StatusPill>
      </div>
      <div className="mt-4 flex items-center gap-3">
        <Image
          src={artwork.src}
          alt=""
          width={44}
          height={44}
          className="size-11 rounded-full object-cover"
        />
        <div>
          <h1 className="type-h4">{galaxy.name}</h1>
          <p className="type-data-s text-ink-muted">{galaxy.classification}</p>
        </div>
      </div>
      <ProgressBar value={galaxy.exploredPercent} label="Region charted" className="mt-4" />
      <p className="mt-2 type-data-s text-ink-secondary">{getChartedText(galaxy)}</p>

      {stats.length > 0 && (
        <dl className="mt-4 grid grid-cols-3">
          {stats.map(({ label, value }) => (
            <div key={label} className="flex flex-col-reverse">
              <dt className="text-ink-muted type-body-s">{label}</dt>
              <dd className="type-data-m">{formatNumber(value ?? 0)}</dd>
            </div>
          ))}
        </dl>
      )}

      {legend ? (
        <div className="mt-4 border-t border-line-subtle pt-4">
          <p className="type-data-s text-ink-muted uppercase">Legend</p>
          <ul className="mt-3 space-y-3">
            {legend.map(({ label, status, count }) => (
              <li key={label} className="flex items-center gap-2.5 type-body-s">
                <MarkerSymbol status={status} className="size-3.5 [&>span:first-child]:size-1" />
                <span className="grow text-ink-secondary">{label}</span>
                <span className="type-data-s text-ink-muted">{formatNumber(count)}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="mt-4 text-ink-secondary type-body-s">{galaxy.summary}</p>
      )}
      <ButtonLink
        href={routes.galaxy(galaxy.id)}
        variant="glass"
        size="sm"
        icon={ArrowRightIcon}
        fullWidth
        className="mt-5"
      >
        Galaxy details
      </ButtonLink>
    </div>
  );
}
