import { readFacts, readAliases, readStatus } from "@/entities/core";
import { content } from "@/shared/content";
import { messages } from "@/shared/i18n";
import type { StarSystem } from "./model";

const { milkyWay, planets, solarSystem } = content;
const texts = messages.starSystem;

/** The one system with a page of its own. */
const home = {
  facts: readFacts(solarSystem.panel),
  orbits: planets.map(({ id, order, name }) => ({ numeral: order, name, planetId: id })),
  timeline: solarSystem.timeline.map(({ year, title, text, who }) => ({
    date: year,
    title,
    description: text,
    credit: who,
  })),
  relatedIds: ["yer", "saturn", "somon-yoli", "voyager-1"],
} satisfies Partial<StarSystem>;

const { statuses } = messages;

export const starSystems: readonly StarSystem[] = milkyWay.planetSystems.map((system) => {
  const { id, name, spectral, planets: planetCount, inHabitableZone, tag } = system;
  const isHome = id === "quyosh-tizimi";
  // "40 y.y. · JWST" and "Eng yaqin · 4,24 y.y." both hold the distance.
  const distance = tag.split(" · ").find((part) => part.includes(messages.units.short.ly));
  return {
    kind: "star-system",
    id,
    name,
    aliases: readAliases(id),
    galaxyId: "somon-yoli",
    classification: spectral.split(" · ").at(-1)?.toLowerCase() ?? spectral,
    summary: texts.summary(planetCount, inHabitableZone),
    status: readStatus(isHome ? statuses.visited : statuses.observed),
    location: isHome ? texts.home : (distance ?? tag),
    image: isHome ? "sun" : "milkyband",
    spectral,
    planetCount,
    habitableCount: inHabitableZone,
    tag,
    facts: [],
    orbits: [],
    timeline: [],
    relatedIds: ["quyosh-tizimi", "hd-85512-b", "somon-yoli"],
    ...(isHome ? home : {}),
  };
});
