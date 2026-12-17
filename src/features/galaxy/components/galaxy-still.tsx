import Image from "next/image";
import { getArtwork, type GalaxyId } from "@/entities/core";
import { getGalaxy } from "@/entities/galaxy";

/** The photographed galaxy behind the hero. Also what ships in the HTML and the LCP candidate. */
export function GalaxyStill({ galaxyId }: { galaxyId: GalaxyId }) {
  return (
    <div className="absolute inset-y-0 right-0 w-full mask-radial-from-20% mask-radial-to-75% md:w-4/5">
      <Image
        src={getArtwork(getGalaxy(galaxyId)).src}
        alt=""
        fill
        preload
        sizes="(max-width: 767px) 100vw, 80vw"
        className="object-cover opacity-80"
      />
    </div>
  );
}
