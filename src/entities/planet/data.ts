import { readAliases, readFacts, readStatus } from "@/entities/core";
import { content } from "@/shared/content";
import { messages } from "@/shared/i18n";
import { formatCompact } from "@/shared/lib/format";
import type { Planet, PlanetDetail } from "./model";

const { planets: texts, catalog, earth } = content;

/** Africa and Antarctica, in the order of the callouts. */
const calloutPlaces = [
  { latitude: 8, longitude: 20 },
  { latitude: -76, longitude: 45 },
] as const;

const earthDetail: PlanetDetail = {
  tags: [...earth.chips],
  subtitle: earth.subtitle,
  facts: readFacts(earth.meta),
  callouts: readFacts(earth.callouts).map((fact, index) => ({
    ...fact,
    ...(calloutPlaces[index] ?? calloutPlaces[0]),
  })),
  overview: {
    title: earth.overview.title,
    facts: earth.overview.facts.map(([title, description]) => ({ title, description })),
  },
  metrics: earth.metrics.map((metric) => ({ ...metric })),
  atmosphere: {
    pressureBar: earth.atmosphere.pressureBar,
    gases: earth.atmosphere.parts.map(([name, formula, percent]) => ({ name, formula, percent })),
  },
  coverage: earth.surface.map(([name, percent]) => ({ name, percent })),
  temperature: earth.temperatureByLatitude,
  carbonDioxide: {
    ...earth.co2,
    series: earth.co2.series.map(([year, value]) => ({ year, value })),
  },
  neighbours: earth.neighbours.map(([role, name, note, image], index) => ({
    role,
    name,
    note,
    image,
    id: (["quyosh-tizimi", "mars", "oy", "hubble-teleskopi"] as const)[index] ?? "",
  })),
};

const relations: Readonly<Record<string, string[]>> = {
  merkuriy: ["venera", "quyosh-tizimi"],
  venera: ["yer", "merkuriy", "quyosh-tizimi"],
  yer: ["oy", "mars", "venera", "quyosh-tizimi"],
  mars: ["yer", "yupiter", "quyosh-tizimi"],
  yupiter: ["saturn", "voyager-1", "quyosh-tizimi"],
  saturn: ["yupiter", "uran", "voyager-1", "quyosh-tizimi"],
  uran: ["neptun", "saturn", "quyosh-tizimi"],
  neptun: ["uran", "voyager-1", "quyosh-tizimi"],
};

const capitalise = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export const planets: readonly Planet[] = texts.map(({ name, image, type, ...figures }) => {
  const { id, didYouKnow, distanceFromSunMlnKm } = figures;
  const record = catalog.find((entry) => entry.id === id);
  const isEarth = id === "yer";
  return {
    ...figures,
    kind: "planet",
    name,
    image,
    aliases: readAliases(id),
    galaxyId: "somon-yoli",
    systemId: "quyosh-tizimi",
    classification: type,
    summary: record?.text ?? capitalise(didYouKnow),
    description: isEarth ? earth.overview.text : capitalise(didYouKnow),
    // Probes have reached every planet of the Solar System.
    status: readStatus(record?.status ?? messages.statuses.visited),
    location:
      record?.location ??
      messages.objects.fromSun(`${formatCompact(distanceFromSunMlnKm * 1e6)} km`),
    sunDistanceKm: distanceFromSunMlnKm * 1e6,
    relatedIds: relations[id] ?? [],
    detail: isEarth ? earthDetail : undefined,
    history: isEarth
      ? earth.history.map(({ year, title, text }) => ({ date: year, title, description: text }))
      : [],
  };
});
