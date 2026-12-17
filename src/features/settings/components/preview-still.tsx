import Image from "next/image";
import { getAsset } from "@/shared/config/assets";

export const PREVIEW_PLANET = "yer";

/** The preview without WebGL or motion, and until the scene is ready. */
export function PreviewStill() {
  return (
    <Image
      src={getAsset("earth").src}
      alt=""
      fill
      sizes="(max-width: 1023px) 130vw, 720px"
      className="object-cover"
    />
  );
}
