"use client";

import Image from "next/image";
import { useState } from "react";
import { explorer, ExplorerAvatar, useProfileStore } from "@/entities/explorer";
import {
  AchievementGrid,
  MissionLog,
  useAchievements,
  useJourneyStats,
} from "@/features/discoveries";
import { QuickSettings } from "@/features/settings";
import { getAsset } from "@/shared/config/assets";
import { messages } from "@/shared/i18n";
import { ArrowRightIcon, UserIcon } from "@/shared/icons";
import { Button, SectionHeader, StatCard } from "@/shared/ui";
import { ProfileEditor } from "./components/profile-editor";
import { ShareDialog } from "./components/share-dialog";

const texts = messages.profile;
const { stats: labels } = messages.discoveries;

export function ProfileView() {
  const name = useProfileStore((state) => state.name);
  const motto = useProfileStore((state) => state.motto);
  const [dialog, setDialog] = useState<"edit" | "share">();
  const achievements = useAchievements();
  const stats = useJourneyStats();
  const opened = achievements.filter(({ unlocked }) => unlocked).length;
  const onOpenChange = (open: boolean) => {
    if (!open) setDialog(undefined);
  };

  return (
    <div>
      <div className="relative h-65 md:h-100">
        <Image
          src={getAsset("milkyband").src}
          alt=""
          fill
          preload
          sizes="100vw"
          className="object-cover opacity-60"
        />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-scrim-bottom" />
      </div>
      <div className="relative page-container -mt-20 space-y-24 pb-20">
        <header className="flex flex-col gap-6 lg:flex-row lg:items-end">
          <ExplorerAvatar
            size={160}
            className="size-30 shrink-0 border-4 border-canvas md:size-40"
          />
          <div className="min-w-0 grow">
            <h1 className="type-h2 wrap-break-word">{name}</h1>
            {motto && (
              <p className="mt-2 wrap-break-word text-ink-secondary type-body-m">{motto}</p>
            )}
            <p className="mt-2 type-data-s text-ink-secondary uppercase">{explorer.rank}</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Button size="sm" icon={UserIcon} onClick={() => setDialog("edit")}>
              {texts.edit}
            </Button>
            <Button
              size="sm"
              variant="glass"
              icon={ArrowRightIcon}
              onClick={() => setDialog("share")}
            >
              {texts.share}
            </Button>
          </div>
        </header>

        <section aria-label={texts.statistics} className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label={labels.saved} value={String(stats.saved)} />
          <StatCard label={labels.galaxies} value={`${stats.galaxies} / ${stats.galaxyCount}`} />
          <StatCard label={labels.planets} value={`${stats.planets} / ${stats.planetCount}`} />
          <StatCard label={texts.articles} value={String(stats.articles)} />
        </section>

        <section aria-labelledby="achievements-title">
          <SectionHeader
            id="achievements-title"
            index="01"
            overline={texts.achievements.overline}
            title={texts.achievements.title(opened, achievements.length)}
          />
          <div className="mt-10">
            <AchievementGrid />
          </div>
        </section>

        <div className="grid gap-x-12 gap-y-24 *:min-w-0 lg:grid-cols-2">
          <section aria-labelledby="activity-title">
            <SectionHeader
              id="activity-title"
              index="02"
              overline={texts.activity.overline}
              title={texts.activity.title}
            />
            <div className="mt-10">
              <MissionLog />
            </div>
          </section>
          <section aria-labelledby="quick-settings-title">
            <SectionHeader
              id="quick-settings-title"
              index="03"
              overline={texts.preferences.overline}
              title={texts.preferences.title}
            />
            <div className="mt-10">
              <QuickSettings />
            </div>
          </section>
        </div>
      </div>
      <ProfileEditor open={dialog === "edit"} onOpenChange={onOpenChange} />
      <ShareDialog open={dialog === "share"} onOpenChange={onOpenChange} />
    </div>
  );
}
