"use client";

import Image from "next/image";
import { getAsset } from "@/shared/config/assets";
import { cn } from "@/shared/lib/cn";
import { useProfileStore } from "../profile-store";

export function ExplorerName() {
  return useProfileStore((state) => state.name);
}

/** `size` is the largest width in pixels it is drawn at. */
export function ExplorerAvatar({ size, className }: { size: number; className?: string }) {
  const avatar = useProfileStore((state) => state.avatar);
  const { src, position } = getAsset(avatar);
  return (
    <Image
      src={src}
      alt=""
      width={size}
      height={size}
      style={{ objectPosition: position }}
      className={cn("rounded-full object-cover", className)}
    />
  );
}
