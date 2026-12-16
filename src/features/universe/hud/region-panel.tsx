import { GalaxyDot } from "@/entities/core";
import type { Galaxy } from "@/entities/galaxy";
import { routes } from "@/shared/config/routes";
import { ArrowRightIcon } from "@/shared/icons";
import { formatNumber } from "@/shared/lib/format";
import { ButtonLink, GlassPanel, ProgressBar } from "@/shared/ui";

export function RegionPanel({ galaxy }: { galaxy: Galaxy }) {
  const charted =
    galaxy.systemCount && Math.round((galaxy.systemCount * galaxy.exploredPercent) / 100);
  return (
    <GlassPanel className="p-6 md:w-75">
      <p className="hidden type-overline text-ink-muted md:block">Current region</p>
      <h1 className="flex items-center gap-3 type-h3 md:mt-3">
        <GalaxyDot galaxyId={galaxy.galaxyId} className="size-2" />
        {galaxy.name}
      </h1>
      <p className="mt-1 type-data-s text-ink-muted">{galaxy.classification}</p>
      <ProgressBar value={galaxy.exploredPercent} label="Region charted" className="mt-4" />
      {charted && galaxy.systemCount && (
        <p className="mt-2 text-ink-secondary type-body-s">
          {formatNumber(charted)} of {formatNumber(galaxy.systemCount)} systems charted
        </p>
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
    </GlassPanel>
  );
}
