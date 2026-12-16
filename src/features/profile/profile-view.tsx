import Image from "next/image";
import { explorer, getUnlockedAchievements } from "@/entities/explorer";
import { AchievementGrid, MissionLog } from "@/features/discoveries";
import { getAsset } from "@/shared/config/assets";
import { routes } from "@/shared/config/routes";
import { SettingsIcon } from "@/shared/icons";
import { ButtonLink, SectionHeader, StatCard } from "@/shared/ui";

/** TODO(profile): edit profile, share card and quick settings. */
export function ProfileView() {
  const { name, id, rank, joinedCycle, stats, achievements, achievementTotal } = explorer;
  return (
    <>
      <div className="relative h-65 md:h-100">
        <Image
          src={getAsset("milky").src}
          alt=""
          fill
          preload
          sizes="100vw"
          className="object-cover opacity-60"
        />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-scrim-bottom" />
      </div>
      <div className="relative page-container -mt-20 space-y-24 pb-20">
        <header className="flex flex-col gap-6 md:flex-row md:items-end">
          <Image
            src={getAsset("neptune").src}
            alt=""
            width={160}
            height={160}
            className="size-30 rounded-full border-4 border-canvas object-cover md:size-40"
          />
          <div className="grow">
            <h1 className="type-h2">{name}</h1>
            <p className="mt-2 type-data-s text-ink-secondary uppercase">
              Rank {rank.numeral} · {rank.title} · {id} · Joined cycle {joinedCycle}
            </p>
          </div>
          <ButtonLink href={routes.settings} variant="glass" icon={SettingsIcon}>
            Settings
          </ButtonLink>
        </header>

        <section aria-label="Statistics" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Total discoveries" value={String(stats.discoveries)} />
          <StatCard label="Exploration time" value={`${stats.explorationHours} h`} />
          <StatCard label="Visited galaxies" value={`${stats.visitedGalaxies} / 4`} />
          <StatCard label="Completed missions" value={String(stats.completedMissions)} />
        </section>

        <section aria-labelledby="achievements-title">
          <SectionHeader
            id="achievements-title"
            index="01"
            overline="Achievements"
            title={`Collection · ${getUnlockedAchievements().length} of ${achievementTotal}`}
          />
          <div className="mt-10">
            <AchievementGrid achievements={achievements} />
          </div>
        </section>

        <section aria-labelledby="activity-title">
          <SectionHeader
            id="activity-title"
            index="02"
            overline="Activity"
            title="Recent activity"
          />
          <div className="mt-10">
            <MissionLog />
          </div>
        </section>
      </div>
    </>
  );
}
