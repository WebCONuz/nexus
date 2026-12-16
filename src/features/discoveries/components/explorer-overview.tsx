import { GalaxyDot } from "@/entities/core";
import { explorer, getRankProgress } from "@/entities/explorer";
import { galaxies } from "@/entities/galaxy";
import { formatNumber } from "@/shared/lib/format";
import { GlassPanel, ProgressBar, ProgressRing, StatCard } from "@/shared/ui";

/** Share of the known universe the Explorer has charted. */
const OVERALL_PROGRESS = 38.4;

export function ExplorerOverview() {
  const { rank, xp, stats } = explorer;
  return (
    <GlassPanel radius="2xl" className="grid items-center gap-10 p-8 lg:grid-cols-[auto_1fr_400px]">
      {/* TODO(discoveries): one concentric ring per galaxy with orbiting markers. */}
      <ProgressRing
        value={OVERALL_PROGRESS}
        label="Exploration progress"
        size={220}
        strokeWidth={10}
      >
        <span className="type-data-l">{OVERALL_PROGRESS}%</span>
      </ProgressRing>
      <dl className="space-y-3">
        {galaxies.map((galaxy) => (
          <div key={galaxy.id} className="flex max-w-60 items-center justify-between">
            <dt className="flex items-center gap-3 text-ink-secondary type-body-s">
              <GalaxyDot galaxyId={galaxy.galaxyId} />
              {galaxy.name}
            </dt>
            <dd className="type-data-m">{galaxy.explorerProgress}%</dd>
          </div>
        ))}
      </dl>
      <div>
        <p className="type-h4">{explorer.name}</p>
        <p className="mt-1 type-data-s text-signal uppercase">
          Rank {rank.numeral} · {rank.title}
        </p>
        <ProgressBar value={getRankProgress()} label="Rank progress" className="mt-5" />
        <p className="mt-2 type-data-s text-ink-muted">
          {formatNumber(xp.current)} / {formatNumber(xp.target)} XP to {rank.nextTitle}
        </p>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <StatCard label="Total discoveries" value={String(stats.discoveries)} />
          <StatCard label="Visited galaxies" value={`${stats.visitedGalaxies} / 4`} />
          <StatCard label="Explored planets" value={String(stats.exploredPlanets)} />
          <StatCard label="Collected artifacts" value={String(stats.collectedArtifacts)} />
        </div>
      </div>
    </GlassPanel>
  );
}
