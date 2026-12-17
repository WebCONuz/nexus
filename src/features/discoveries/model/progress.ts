import { catalog, type CatalogObject } from "@/entities/catalog";
import { articles } from "@/entities/article";
import type { GalaxyId } from "@/entities/core";
import { explorer, type Achievement, type AchievementId } from "@/entities/explorer";
import { galaxies } from "@/entities/galaxy";
import { planets } from "@/entities/planet";
import type { PersistedDiscoveries } from "./store";

type Journey = Pick<PersistedDiscoveries, "log" | "viewCount" | "signalRead">;

const VIEWS_NEEDED = 50;

/** Percent of the goal that is reached, never above 100. */
const getShare = (done: number, goal: number) =>
  goal === 0 ? 0 : Math.round(Math.min(done / goal, 1) * 100);

const getVisited = ({ log }: Pick<Journey, "log">) =>
  new Set(log.filter(({ action }) => action === "visited").map(({ id }) => id));

const galaxyIds = galaxies.map(({ id }) => id);
const planetIds = planets.map(({ id }) => id);

/** How far each achievement is, in percent. */
const measure: Record<AchievementId, (visited: Set<string>, journey: Journey) => number> = {
  "birinchi-qadam": (visited) => (countIn(visited, galaxyIds) > 0 ? 100 : 0),
  "yulduz-sayyohi": (_, { viewCount }) => getShare(viewCount, VIEWS_NEEDED),
  "sayyoralar-ovchisi": (visited) => getShare(countIn(visited, planetIds), planetIds.length),
  "signal-tinglovchi": (_, { signalRead }) => (signalRead ? 100 : 0),
  "gorizont-ortida": (visited) => (countIn(visited, ["sagittarius-a", "messier-87"]) > 0 ? 100 : 0),
  "ulugbek-izdoshi": (visited) => (visited.has("mirzo-ulugbek") ? 100 : 0),
  yulduzlararo: (visited) => getShare(countIn(visited, ["voyager-1", "oumuamua"]), 2),
  kartograf: (visited) => getShare(countIn(visited, galaxyIds), galaxyIds.length),
};

function countIn(visited: ReadonlySet<string>, ids: readonly string[]) {
  return ids.filter((id) => visited.has(id)).length;
}

export interface AchievementProgress extends Achievement {
  unlocked: boolean;
  progress: number;
}

export function getAchievements(journey: Journey): AchievementProgress[] {
  const visited = getVisited(journey);
  return explorer.achievements.map((achievement) => {
    const progress = measure[achievement.id](visited, journey);
    return { ...achievement, progress, unlocked: progress === 100 };
  });
}

/** Totals for the overview and the profile. */
export function getJourneyStats({ log, saved }: Pick<PersistedDiscoveries, "log" | "saved">) {
  const visited = getVisited({ log });
  const savedIds = new Set(saved.map(({ id }) => id));
  return {
    saved: saved.length,
    galaxies: countIn(visited, galaxyIds),
    galaxyCount: galaxyIds.length,
    planets: countIn(visited, planetIds),
    planetCount: planetIds.length,
    artifacts: catalog.filter(({ id, kind }) => kind === "artifact" && savedIds.has(id)).length,
    articles: countIn(
      visited,
      articles.map(({ id }) => id),
    ),
  };
}

/** Percent of the catalogue that was opened, as a whole and for each galaxy. */
export function getCoverage(journey: Pick<Journey, "log">) {
  const visited = getVisited(journey);
  const share = (objects: readonly CatalogObject[]) =>
    getShare(objects.filter(({ id }) => visited.has(id)).length, objects.length);
  return {
    overall: share(catalog),
    byGalaxy: Object.fromEntries(
      galaxies.map(({ galaxyId }) => [
        galaxyId,
        share(catalog.filter((object) => object.galaxyId === galaxyId)),
      ]),
    ) as Record<GalaxyId, number>,
  };
}
