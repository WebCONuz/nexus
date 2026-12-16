import { cn } from "@/shared/lib/cn";
import type { GalaxyId } from "../model";

const dotColour: Record<GalaxyId, string> = {
  aetherion: "bg-aetherion",
  veloris: "bg-veloris",
  umbra: "bg-umbra",
  unknown: "bg-unknown",
};

export function GalaxyDot({ galaxyId, className }: { galaxyId: GalaxyId; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("inline-block size-1.5 shrink-0 rounded-full", dotColour[galaxyId], className)}
    />
  );
}
