import { FeaturedDiscoveries } from "./sections/featured-discoveries";
import { FinalCta } from "./sections/final-cta";
import { FirstSignal } from "./sections/first-signal";
import { Hero } from "./sections/hero";
import { Instrument } from "./sections/instrument";
import { UniversePreview } from "./sections/universe-preview";

export function LandingView() {
  return (
    <>
      <Hero />
      <FirstSignal />
      <UniversePreview />
      <FeaturedDiscoveries />
      <Instrument />
      <FinalCta />
    </>
  );
}
