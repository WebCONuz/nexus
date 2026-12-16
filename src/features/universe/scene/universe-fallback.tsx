import Image from "next/image";
import { getAsset } from "@/shared/config/assets";

/** Still of Aetherion for loading, missing WebGL and reduced motion. */
export function UniverseFallback() {
  return (
    <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
      <div className="relative h-[60vh] w-[82vw] max-w-295 mask-radial-from-20% mask-radial-to-70%">
        <Image
          src={getAsset("aeth").src}
          alt=""
          fill
          sizes="82vw"
          className="object-cover opacity-80"
        />
      </div>
    </div>
  );
}
