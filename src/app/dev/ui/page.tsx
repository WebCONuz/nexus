import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { flags } from "@/shared/config/flags";
import { Gallery } from "./gallery";

export const metadata: Metadata = { title: "UI gallery", robots: { index: false } };

/** Living style guide. Development only. */
export default function UiGalleryPage() {
  if (!flags.devRoutes) notFound();
  return <Gallery />;
}
