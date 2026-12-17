import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { articles, getArticleById } from "@/entities/article";
import { ArticleView } from "@/features/ensiklopediya";
import { messages } from "@/shared/i18n";

/** Seed data is complete at build time, so any other id is a 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return articles.map(({ id }) => ({ id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/ensiklopediya/[id]">): Promise<Metadata> {
  const article = getArticleById((await params).id);
  return article
    ? { title: `${article.title} · ${messages.encyclopedia.name}`, description: article.summary }
    : {};
}

export default async function ArticlePage({ params }: PageProps<"/ensiklopediya/[id]">) {
  const article = getArticleById((await params).id);
  if (!article) notFound();
  return <ArticleView article={article} />;
}
