import Image from "next/image";
import { getEntityArtwork } from "@/shared/config/assets";
import { cn } from "@/shared/lib/cn";
import type { World } from "../worlds";

/** A small round picture of a world: its photograph, or its painted colours without a record. */
export function WorldSwatch({ world, className }: { world: World; className?: string }) {
  const { planetId, look } = world;
  return planetId ? (
    <Image
      src={getEntityArtwork(planetId).src}
      alt=""
      width={36}
      height={36}
      className={cn("size-8 rounded-full object-cover", className)}
    />
  ) : (
    <span
      aria-hidden
      className={cn("size-8 rounded-full", className)}
      style={{
        background: `radial-gradient(circle at 30% 30%, var(${look.light}), var(${look.mid}) 40%, var(${look.dark}) 85%)`,
      }}
    />
  );
}
