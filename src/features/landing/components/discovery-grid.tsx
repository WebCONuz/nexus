"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { routes } from "@/shared/config/routes";
import { content } from "@/shared/content";
import { messages } from "@/shared/i18n";
import { ArrowRightIcon } from "@/shared/icons";
import { cn } from "@/shared/lib/cn";
import { transitions } from "@/shared/motion";
import { ScrollTrigger } from "@/shared/motion/gsap";
import { SegmentedControl } from "@/shared/ui";
import {
  featuredCategories,
  getFeatured,
  getTileSizes,
  type FeaturedCategory,
  type TileSize,
} from "../model/featured";
import { DiscoveryTile } from "./discovery-tile";

const texts = messages.landing.featured;

const tileLayout: Record<TileSize, string> = {
  feature: "h-125 md:col-span-2 lg:h-135",
  tall: "h-80 lg:h-135",
  small: "h-75",
};

/** Category filter and a grid that rearranges itself around a new lead object. */
export function DiscoveryGrid() {
  const [category, setCategory] = useState<FeaturedCategory>("all");
  const objects = getFeatured(category);
  const sizes = getTileSizes(objects.length);
  // Two small tiles next to the large one: it has to span both of their rows.
  const stacked = objects.length === 3;

  // The page below moves with the grid's height, and scroll positions are measured once.
  useEffect(() => ScrollTrigger.refresh(), [category]);

  return (
    <>
      <div className="mt-10 flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
        <SegmentedControl
          label={texts.category}
          options={featuredCategories}
          value={category}
          onValueChange={setCategory}
        />
        <Link
          href={routes.explore}
          className="group/link flex items-center gap-2.5 rounded-full type-label-m"
        >
          {content.landing.featured.cta}
          <ArrowRightIcon className="transition-transform duration-base group-hover/link:translate-x-1" />
        </Link>
      </div>
      <p role="status" className="sr-only">
        {texts.shown(objects.length)}
      </p>
      <ul className="relative mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {objects.map((object, index) => {
            const size = sizes[index] ?? "small";
            return (
              <motion.li
                key={object.id}
                layout="position"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96, transition: transitions.fast }}
                transition={transitions.panel}
                className={cn(
                  tileLayout[size],
                  stacked && size === "feature" && "lg:row-span-2 lg:h-auto",
                )}
              >
                <DiscoveryTile object={object} size={size} />
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </>
  );
}
