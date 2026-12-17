import { content } from "@/shared/content";
import { messages } from "@/shared/i18n";
import { articleCategorySchema, type Article, type KnowledgeGraph } from "./model";

const { encyclopedia, articles: texts, knowledgeGraph: edges } = content;

const WORDS_PER_MINUTE = 160;
const FEATURED = "mirzo-ulugbek";

/** The design gives some articles a text of their own for the card. */
const cardTexts: Readonly<Record<string, string>> = {
  [FEATURED]: encyclopedia.featured.text,
  "sayyorasimon-tumanlik": encyclopedia.cards[0].text,
  "ilk-yulduzlararo-mehmon": encyclopedia.cards[1].text,
  "gildirak-toqnashuvi": encyclopedia.cards[2].text,
  "gravitatsion-linza": encyclopedia.cards[3].text,
  "oltin-plastinka": encyclopedia.graph.selected.text.split(". ").slice(0, 1).join(". ") + ".",
};

/** "body" → "Osmon jismlari" */
export const articleCategories = articleCategorySchema.options.map((id) => ({
  id,
  label: messages.encyclopedia.categories[id],
}));

export const articles: readonly Article[] = texts.map((text) => {
  const sections: readonly Article["sections"][number][] = text.sections;
  const words = sections.reduce((sum, { body }) => sum + body.split(/\s+/).length, 0);
  return {
    id: text.id,
    title: text.title,
    subtitle: text.subtitle,
    category: articleCategorySchema.parse(text.category),
    image: text.image,
    summary: cardTexts[text.id] ?? text.sections[0].body,
    readMinutes: Math.ceil(words / WORDS_PER_MINUTE),
    featured: text.id === FEATURED,
    sections: text.sections.map((section) => ({ ...section })),
    related: "related" in text ? text.related.map((topic) => ({ ...topic })) : [],
    sources: text.sources.map((source) => ({ ...source })),
  };
});

export const knowledgeGraph: KnowledgeGraph = Object.fromEntries(
  Object.entries(edges).map(([id, targets]) => [id, [...targets]]),
);

/** Most read first. Some of them are objects, not articles. */
export const mostReadIds = ["relikt-nurlanish", "yer", "katta-portlash", "hubble-teleskopi"];
