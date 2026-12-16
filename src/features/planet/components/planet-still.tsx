import Image from "next/image";
import { getAsset } from "@/shared/config/assets";

/** Disc diameter relative to the box. The 3D camera in PlanetScene uses the same framing. */
const DISC = 0.88;
// design/ASSETS.md: the disc is 42% of the image width, centred at 50% × 49%. The image is 3:2.
const WIDTH = DISC / 0.42;
const HEIGHT = WIDTH / 1.5;

/** The photographed planet, cropped to its disc. Also the landing page's LCP image. */
export function PlanetStill() {
  return (
    <div className="absolute inset-0 overflow-hidden mask-radial-from-88% mask-radial-to-100% mask-radial-closest-side">
      <div
        className="absolute"
        style={{
          width: `${WIDTH * 100}%`,
          height: `${HEIGHT * 100}%`,
          left: `${(0.5 - WIDTH * 0.5) * 100}%`,
          top: `${(0.5 - HEIGHT * 0.49) * 100}%`,
        }}
      >
        <Image
          src={getAsset("hero2").src}
          alt=""
          fill
          preload
          sizes="(max-width: 767px) 250vw, 110vw"
          className="object-cover contrast-120"
        />
      </div>
    </div>
  );
}
