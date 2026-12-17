import type { Metadata } from "next";
import { explorer, ExplorerName, getUnlockedAchievements } from "@/entities/explorer";
import { AchievementGrid, Collection, ExplorerOverview, MissionLog } from "@/features/discoveries";
import { SectionHeader } from "@/shared/ui";

export const metadata: Metadata = {
  title: "Discoveries",
  description: "Your saved objects, mission log and achievements.",
};

export default function DiscoveriesPage() {
  return (
    <div className="page-container space-y-24 pt-32 pb-20">
      <header>
        <p className="type-overline text-ink-secondary">
          My Discoveries · <ExplorerName />
        </p>
        <h1 className="mt-4 type-h1">Your corner of the universe.</h1>
      </header>
      <ExplorerOverview />
      <Collection />
      <div className="grid gap-16 lg:grid-cols-2 lg:gap-6">
        <section aria-labelledby="mission-log-title">
          <SectionHeader
            id="mission-log-title"
            index="02"
            overline="Mission log"
            title="Chronological activity"
          />
          <div className="mt-8">
            <MissionLog />
          </div>
        </section>
        <section aria-labelledby="achievements-title">
          <SectionHeader
            id="achievements-title"
            index="03"
            overline="Achievements"
            title={`${getUnlockedAchievements().length} of ${explorer.achievementTotal} unlocked`}
          />
          <div className="mt-8">
            <AchievementGrid achievements={explorer.achievements.slice(0, 5)} />
          </div>
        </section>
      </div>
    </div>
  );
}
