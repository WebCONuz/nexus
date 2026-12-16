import { RevealSection } from "@/shared/motion";
import { SectionHeader } from "@/shared/ui";
import { StarBackdrop } from "../components/star-backdrop";
import { UniverseMap } from "../components/universe-map";

export function UniversePreview() {
  return (
    <RevealSection
      aria-labelledby="universe-title"
      className="relative isolate overflow-hidden py-30"
    >
      <div className="absolute inset-0 -z-10 mask-y-from-85% opacity-70">
        <StarBackdrop />
      </div>
      <div className="relative z-10 page-container">
        <SectionHeader
          id="universe-title"
          size="h1"
          index="02"
          overline="The universe"
          title={
            <span data-reveal="lines" className="block max-w-175">
              Four galaxies. One connected structure.
            </span>
          }
          aside={
            <p className="text-ink-secondary type-body-m">
              Every galaxy is a live 3D scene with its own light, density and history — connected by
              the paths the signal took.
            </p>
          }
        />
      </div>
      <UniverseMap />
    </RevealSection>
  );
}
