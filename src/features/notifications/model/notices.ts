import { explorer, type AchievementId } from "@/entities/explorer";
import { routes } from "@/shared/config/routes";
import { content } from "@/shared/content";
import { messages } from "@/shared/i18n";
import type { StatusTone } from "@/shared/ui";

export interface Notice {
  id: string;
  title: string;
  detail: string;
  tone: StatusTone;
  href: string;
}

const { bulletins: news, milestones: texts } = messages.notifications;
const [[, confirmed], [, candidates]] = content.exploreHeader.stats;

/** Astronomy news. Every visitor starts with these. */
export const bulletins: readonly Notice[] = [
  {
    id: "voyager-yoruglik-kuni",
    title: news.voyager.title,
    detail: news.voyager.detail,
    tone: "new-signal",
    href: routes.explorePreview("voyager-1"),
  },
  {
    id: "ekzosayyoralar",
    title: news.exoplanets.title(confirmed),
    detail: news.exoplanets.detail(candidates),
    tone: "partial",
    href: routes.exploreKind("exoplanet"),
  },
  {
    id: "mirzo-ulugbek",
    title: news.ulugbek.title,
    detail: news.ulugbek.detail,
    tone: "info",
    href: routes.article("mirzo-ulugbek"),
  },
];

/** What the visitor did on this device, as the stores know it. */
export interface Progress {
  savedCount: number;
  articleCount: number;
  profileEdited: boolean;
  achievementIds: readonly AchievementId[];
}

interface Milestone extends Notice {
  isReached: (progress: Progress) => boolean;
}

/** Single steps are confirmed by a toast and kept in the log. Only these are worth a notification. */
const milestones: readonly Milestone[] = [
  {
    id: "first-save",
    ...texts.firstSave,
    tone: "explored",
    href: routes.discoveries,
    isReached: ({ savedCount }) => savedCount >= 1,
  },
  {
    id: "five-saves",
    ...texts.fiveSaves,
    tone: "explored",
    href: routes.discoveries,
    isReached: ({ savedCount }) => savedCount >= 5,
  },
  {
    id: "three-articles",
    ...texts.threeArticles,
    tone: "info",
    href: routes.encyclopedia,
    isReached: ({ articleCount }) => articleCount >= 3,
  },
  {
    id: "new-identity",
    ...texts.newIdentity,
    tone: "info",
    href: routes.profile,
    isReached: ({ profileEdited }) => profileEdited,
  },
  ...explorer.achievements.map(({ id, name, requirement }): Milestone => ({
    id,
    title: texts.achievement(name),
    detail: requirement,
    tone: "info",
    href: routes.profile,
    isReached: ({ achievementIds }) => achievementIds.includes(id),
  })),
];

export const getReachedIds = (progress: Progress): string[] =>
  milestones.filter(({ isReached }) => isReached(progress)).map(({ id }) => id);

export const getMilestone = (id: string): Notice | undefined =>
  milestones.find((milestone) => milestone.id === id);
