import type { Metadata } from "next";
import { AchievementGrid, Collection, ExplorerOverview, MissionLog } from "@/features/discoveries";
import { messages } from "@/shared/i18n";
import { SectionHeader } from "@/shared/ui";

const texts = messages.discoveries;

export const metadata: Metadata = { title: texts.name, description: texts.lead };

export default function DiscoveriesPage() {
  return (
    <div className="page-container space-y-24 pt-32 pb-20">
      <header>
        <p className="type-overline text-ink-secondary">{texts.overline}</p>
        <h1 className="mt-4 type-h1">{texts.name}</h1>
        <p className="mt-4 max-w-160 text-ink-secondary type-body-m">{texts.lead}</p>
      </header>
      <ExplorerOverview />
      <Collection />
      <div className="grid gap-16 lg:grid-cols-2 lg:gap-6">
        <section aria-labelledby="mission-log-title">
          <SectionHeader
            id="mission-log-title"
            index="02"
            overline={texts.log.overline}
            title={texts.log.title}
          />
          <div className="mt-8">
            <MissionLog />
          </div>
        </section>
        <section aria-labelledby="achievements-title">
          <SectionHeader
            id="achievements-title"
            index="03"
            overline={texts.achievements.overline}
            title={texts.achievements.title}
          />
          <div className="mt-8">
            <AchievementGrid />
          </div>
        </section>
      </div>
    </div>
  );
}
