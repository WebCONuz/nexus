import Image from "next/image";
import { statusLabels } from "@/entities/core";
import type { Galaxy } from "@/entities/galaxy";
import { getEntityArtwork } from "@/shared/config/assets";
import { routes } from "@/shared/config/routes";
import { ArrowRightIcon } from "@/shared/icons";
import { formatNumber } from "@/shared/lib/format";
import { ButtonLink, StatusPill } from "@/shared/ui";

export function GalaxyPanel({ galaxy }: { galaxy: Galaxy }) {
  const stats = [
    { label: "Star systems", value: galaxy.systemCount },
    { label: "Known planets", value: galaxy.planetCount },
    { label: "Artifacts", value: galaxy.artifactCount },
  ].filter((stat) => stat.value !== undefined);

  return (
    <div className="grid gap-7 sm:grid-cols-[200px_1fr] sm:items-center">
      <Image
        src={getEntityArtwork(galaxy.id).src}
        alt=""
        width={400}
        height={400}
        sizes="(max-width: 639px) 90vw, 200px"
        className="h-40 w-full rounded-lg object-cover sm:size-50"
      />
      <div>
        <div className="flex flex-wrap gap-2">
          <StatusPill tone={galaxy.status}>
            {statusLabels[galaxy.status]} · {galaxy.exploredPercent}%
          </StatusPill>
          {galaxy.classification && <StatusPill tone="neutral">{galaxy.classification}</StatusPill>}
        </div>
        <h3 className="mt-4 type-h2">{galaxy.name}</h3>
        <p className="mt-3 max-w-110 text-ink-secondary type-body-m">{galaxy.summary}</p>
        {stats.length > 0 && (
          <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-3">
            {stats.map(({ label, value }) => (
              <div key={label} className="flex flex-col-reverse">
                <dt className="text-ink-muted type-body-s">{label}</dt>
                <dd className="type-data-m">{formatNumber(value ?? 0)}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="mt-5 flex flex-wrap gap-2.5">
          {/* The explorer opens in Aetherion. The other galaxies have their own page. */}
          {galaxy.id === "aetherion" && (
            <ButtonLink href={routes.universe} icon={ArrowRightIcon}>
              Enter {galaxy.name}
            </ButtonLink>
          )}
          <ButtonLink
            href={routes.galaxy(galaxy.id)}
            variant={galaxy.id === "aetherion" ? "glass" : "light"}
          >
            Galaxy details
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
