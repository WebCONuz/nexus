import { galaxyIdSchema, readAliases, readFacts, readStatus } from "@/entities/core";
import { content } from "@/shared/content";
import { messages } from "@/shared/i18n";
import type { Galaxy, PlaceCategory } from "./model";

const { galaxies: texts, catalog, milkyWay } = content;
const labels = messages.galaxy.facts;
/** The content marks an unknown figure with a dash. */
const UNKNOWN = "—";

const placeCategories: Readonly<Record<string, PlaceCategory>> = {
  "sagittarius-a": "black-hole",
  "quyosh-tizimi": "star-system",
  "proksima-sentavr": "star-system",
  pleyadalar: "star-cluster",
  betelgeyze: "star",
  "orion-tumanligi": "nebula",
  "krab-tumanligi": "nebula",
  "burgut-tumanligi": "nebula",
  "omega-sentavr": "star-cluster",
  "eta-karina": "star",
  "katta-magellan-buluti": "galaxy",
};

function getPlaceCategory(id: string): PlaceCategory {
  const category = placeCategories[id];
  if (!category) throw new Error(`No category for the place "${id}"`);
  return category;
}

/** Only our own galaxy is known well enough for a map, a history and more figures. */
const home = {
  description: milkyWay.lead,
  tags: [...milkyWay.chips],
  stats: readFacts(milkyWay.stats),
  places: milkyWay.mapObjects.map((place) => ({ ...place, category: getPlaceCategory(place.id) })),
  history: milkyWay.history.map(({ when, title, text, image }) => ({
    date: when,
    title,
    description: text,
    image,
  })),
} satisfies Partial<Galaxy>;

const relations: Readonly<Record<string, string[]>> = {
  "somon-yoli": ["quyosh-tizimi", "sagittarius-a", "andromeda", "orion-tumanligi"],
  andromeda: ["somon-yoli", "messier-87", "gildirak-galaktikasi"],
  "messier-87": ["sagittarius-a", "andromeda", "somon-yoli"],
  "uzoq-koinot": ["jeyms-uebb", "gildirak-galaktikasi", "somon-yoli"],
};

export const galaxies: readonly Galaxy[] = texts.map((text) => {
  const record = catalog.find(({ id }) => id === text.id);
  // "Andromeda (M31)" is a name and a code.
  const [name = text.name, code] = text.name.replace(")", "").split(" (");
  const facts = [
    { label: labels.distance, value: text.distance },
    { label: labels.diameter, value: text.diameter },
    { label: labels.stars, value: text.stars },
    { label: labels.centre, value: text.center },
  ].filter(({ value }) => value !== UNKNOWN);
  return {
    kind: "galaxy",
    id: text.id,
    galaxyId: galaxyIdSchema.parse(text.id),
    name,
    code,
    aliases: [...readAliases(text.id), text.name],
    classification: text.type,
    summary: text.cardText,
    status: readStatus(record?.status ?? messages.statuses.observed),
    survey: text.status,
    invitation: text.cta,
    location: record?.location ?? text.distance,
    image: text.image,
    relatedIds: relations[text.id] ?? [],
    facts,
    tags: [],
    stats: facts,
    places: [],
    history: [],
    ...(text.id === "somon-yoli" ? home : {}),
  };
});
