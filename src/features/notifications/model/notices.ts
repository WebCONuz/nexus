import { getObjectById } from "@/entities/catalog";
import { getCodexEntryById } from "@/entities/codex-entry";
import { galaxyIdSchema } from "@/entities/core";
import { routes } from "@/shared/config/routes";
import type { StatusTone } from "@/shared/ui";

export interface Notice {
  id: string;
  title: string;
  detail: string;
  tone: StatusTone;
  href: string;
}

/** News from the Initiative. Every Explorer starts with these. */
export const bulletins: readonly Notice[] = [
  {
    id: "new-signal",
    title: "New signal in Unknown",
    detail: "The Vey Shard is transmitting again.",
    tone: "new-signal",
    href: routes.explorePreview("the-vey-shard"),
  },
  {
    id: "umbra-clearance",
    title: "Umbra clearance pending",
    detail: "The Hollow Eye · under review.",
    tone: "partial",
    href: routes.explorePreview("the-hollow-eye"),
  },
  {
    id: "star-walker",
    title: "Achievement: Star Walker",
    detail: "You charted 50 star systems.",
    tone: "info",
    href: routes.profile,
  },
];

/** What the Explorer did on this device, as the stores know it. */
export interface Progress {
  savedCount: number;
  /** Objects and Codex entries. */
  visitedIds: readonly string[];
  profileEdited: boolean;
}

interface Milestone extends Notice {
  isReached: (progress: Progress) => boolean;
}

const getVisitedObjects = ({ visitedIds }: Progress) =>
  visitedIds.map(getObjectById).filter((object) => object !== undefined);

/**
 * Single steps are confirmed by a toast and kept in the mission log. Only these are worth a
 * notification.
 */
const milestones: readonly Milestone[] = [
  {
    id: "first-save",
    title: "Your archive is open",
    detail: "The first object is in your collection.",
    tone: "explored",
    href: routes.discoveries,
    isReached: ({ savedCount }) => savedCount >= 1,
  },
  {
    id: "five-saves",
    title: "Five objects in your archive",
    detail: "Filter them by kind in your Discoveries.",
    tone: "explored",
    href: routes.discoveries,
    isReached: ({ savedCount }) => savedCount >= 5,
  },
  {
    id: "restricted-zone",
    title: "You entered a restricted zone",
    detail: "The visit is on record in your mission log.",
    tone: "restricted",
    href: routes.discoveries,
    isReached: (progress) =>
      getVisitedObjects(progress).some(({ status }) => status === "restricted"),
  },
  {
    id: "every-galaxy",
    title: "All four galaxies visited",
    detail: "Find out how they are connected.",
    tone: "new-signal",
    href: routes.codex,
    isReached: (progress) =>
      new Set(getVisitedObjects(progress).map(({ galaxyId }) => galaxyId)).size ===
      galaxyIdSchema.options.length,
  },
  {
    id: "three-entries",
    title: "Three Codex entries opened",
    detail: "See where they sit in the knowledge graph.",
    tone: "info",
    href: routes.codex,
    isReached: ({ visitedIds }) => visitedIds.filter(getCodexEntryById).length >= 3,
  },
  {
    id: "new-identity",
    title: "Your Explorer card has changed",
    detail: "Share it from your profile.",
    tone: "info",
    href: routes.profile,
    isReached: ({ profileEdited }) => profileEdited,
  },
];

export const getReachedIds = (progress: Progress): string[] =>
  milestones.filter(({ isReached }) => isReached(progress)).map(({ id }) => id);

export const getMilestone = (id: string): Notice | undefined =>
  milestones.find((milestone) => milestone.id === id);
