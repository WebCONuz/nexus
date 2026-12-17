import Image from "next/image";
import { getEntityArtwork } from "@/shared/config/assets";

export const PREVIEW_PLANET = "aetherion-prime";

/** The preview without WebGL or motion, and until the scene is ready. */
export function PreviewStill() {
  return (
    <Image
      src={getEntityArtwork(PREVIEW_PLANET).src}
      alt=""
      fill
      sizes="(max-width: 1023px) 130vw, 720px"
      className="object-cover"
    />
  );
}
