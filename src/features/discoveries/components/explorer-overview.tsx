import { explorer, ExplorerName, getRankProgress } from "@/entities/explorer";
import { formatNumber } from "@/shared/lib/format";
import { GlassPanel, ProgressBar, StatCard } from "@/shared/ui";
import { GalaxyRings } from "./galaxy-rings";

export function ExplorerOverview() {
  const { rank, xp, stats } = explorer;
  return (
    <GlassPanel radius="2xl" className="grid items-center gap-10 p-8 lg:grid-cols-[auto_1fr_400px]">
      <GalaxyRings />
      <div>
        <p className="type-h4">
          <ExplorerName />
        </p>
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
