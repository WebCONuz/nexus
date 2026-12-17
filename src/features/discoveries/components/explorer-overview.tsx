"use client";

import { explorer, ExplorerName } from "@/entities/explorer";
import { messages } from "@/shared/i18n";
import { GlassPanel, ProgressBar, StatCard } from "@/shared/ui";
import { useAchievements, useJourneyStats } from "../hooks/use-journey";
import { GalaxyRings } from "./galaxy-rings";

const texts = messages.discoveries;

/** Who travels, and how far they have come on this device. */
export function ExplorerOverview() {
  const achievements = useAchievements();
  const stats = useJourneyStats();
  const opened = achievements.filter(({ unlocked }) => unlocked).length;
  return (
    <GlassPanel radius="2xl" className="grid items-center gap-10 p-8 lg:grid-cols-[auto_1fr_400px]">
      <GalaxyRings />
      <div>
        <p className="type-h4">
          <ExplorerName />
        </p>
        <p className="mt-1 type-data-s text-signal uppercase">{explorer.rank}</p>
        <ProgressBar
          value={(opened / achievements.length) * 100}
          label={texts.achievementProgress}
          className="mt-5"
        />
        <p className="mt-2 type-data-s text-ink-muted">
          {texts.achievementsOpened(opened, achievements.length)}
        </p>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <StatCard label={texts.stats.saved} value={String(stats.saved)} />
          <StatCard
            label={texts.stats.galaxies}
            value={`${stats.galaxies} / ${stats.galaxyCount}`}
          />
          <StatCard label={texts.stats.planets} value={`${stats.planets} / ${stats.planetCount}`} />
          <StatCard label={texts.stats.artifacts} value={String(stats.artifacts)} />
        </div>
      </div>
    </GlassPanel>
  );
}
