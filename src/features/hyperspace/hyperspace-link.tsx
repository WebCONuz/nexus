"use client";

import type { MouseEvent } from "react";
import { ArrowRightIcon } from "@/shared/icons";
import { useMotionPreferences } from "@/shared/motion";
import { ButtonLink, type ButtonLinkProps } from "@/shared/ui";
import { useHyperspaceStore } from "./store";

type HyperspaceLinkProps = Omit<ButtonLinkProps, "href" | "icon" | "onClick"> & { href: string };

/**
 * ButtonLink that jumps to hyperspace on the way. It stays a real link: new tabs, reduced motion
 * and the minimal motion level get ordinary navigation.
 */
export function HyperspaceLink(props: HyperspaceLinkProps) {
  const jump = useHyperspaceStore((state) => state.jump);
  const { reduced, level } = useMotionPreferences();

  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    const opensElsewhere = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    if (reduced || level === "minimal" || opensElsewhere) return;
    event.preventDefault();
    jump(props.href);
  };

  return <ButtonLink {...props} icon={ArrowRightIcon} onClick={onClick} />;
}
