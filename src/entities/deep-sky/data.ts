import { readAliases, readFacts, readStatus, type GalaxyId } from "@/entities/core";
import { content } from "@/shared/content";
import type { SkyObject } from "./model";

/** What the texts do not say: the kind of an object, its place and its relations. */
interface Outline {
  id: string;
  kind: SkyObject["kind"];
  galaxyId?: GalaxyId;
  planetId?: string;
  relatedIds: string[];
}

const outlines: readonly Outline[] = [
  {
    id: "sagittarius-a",
    kind: "anomaly",
    galaxyId: "somon-yoli",
    relatedIds: ["somon-yoli", "messier-87", "andromeda"],
  },
  {
    id: "orion-tumanligi",
    kind: "nebula",
    galaxyId: "somon-yoli",
    relatedIds: ["janubiy-halqa", "yaratilish-ustunlari", "quyosh-tizimi"],
  },
  { id: "oumuamua", kind: "anomaly", relatedIds: ["quyosh-tizimi", "voyager-1", "yer"] },
  {
    id: "wasp-19b",
    kind: "exoplanet",
    galaxyId: "somon-yoli",
    relatedIds: ["hd-85512-b", "yupiter"],
  },
  {
    id: "gildirak-galaktikasi",
    kind: "anomaly",
    relatedIds: ["andromeda", "somon-yoli", "jeyms-uebb"],
  },
  {
    id: "janubiy-halqa",
    kind: "nebula",
    galaxyId: "somon-yoli",
    relatedIds: ["jeyms-uebb", "orion-tumanligi", "yaratilish-ustunlari"],
  },
  {
    id: "voyager-1",
    kind: "artifact",
    galaxyId: "somon-yoli",
    relatedIds: ["yupiter", "saturn", "quyosh-tizimi"],
  },
  {
    id: "jeyms-uebb",
    kind: "artifact",
    galaxyId: "somon-yoli",
    relatedIds: ["janubiy-halqa", "gildirak-galaktikasi", "yer"],
  },
  {
    id: "hd-85512-b",
    kind: "exoplanet",
    galaxyId: "somon-yoli",
    relatedIds: ["wasp-19b", "yer"],
  },
  {
    id: "oy",
    kind: "moon",
    galaxyId: "somon-yoli",
    planetId: "yer",
    relatedIds: ["yer", "quyosh-tizimi"],
  },
  {
    id: "yaratilish-ustunlari",
    kind: "nebula",
    galaxyId: "somon-yoli",
    relatedIds: ["orion-tumanligi", "janubiy-halqa", "jeyms-uebb"],
  },
];

const { catalog, catalogMetrics, objects, exploreHeader } = content;
const preview = exploreHeader.drawerSgrA;
const metricsById: Readonly<Record<string, readonly (readonly [string, string])[]>> = {
  ...catalogMetrics,
  "sagittarius-a": preview.metrics,
};
const texts = [
  ...objects,
  ...catalog.map((record) => ({ ...record, metrics: metricsById[record.id] ?? [] })),
];

export const skyObjects: readonly SkyObject[] = outlines.map((outline) => {
  const text = texts.find(({ id }) => id === outline.id);
  if (!text) throw new Error(`No text for "${outline.id}"`);
  const chosen = outline.id === "sagittarius-a" ? preview : undefined;
  return {
    ...outline,
    name: text.name,
    aliases: readAliases(outline.id),
    classification: text.category.split(" · ").at(-1) ?? text.category,
    summary: text.text,
    description: chosen?.text ?? ("longText" in text ? text.longText : undefined),
    status: readStatus(text.status),
    location: text.location,
    image: text.image,
    tags: [...(chosen?.tags ?? [])],
    metrics: readFacts(text.metrics),
  };
});
