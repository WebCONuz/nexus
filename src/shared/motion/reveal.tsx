"use client";

import type { ComponentProps } from "react";
import { useSectionReveal } from "./use-section-reveal";

/** Client boundary for `useSectionReveal`, so sections themselves can stay Server Components. */
export function RevealSection(props: ComponentProps<"section">) {
  const ref = useSectionReveal<HTMLElement>();
  return <section ref={ref} {...props} />;
}
