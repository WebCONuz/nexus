import { RevealSection } from "@/shared/motion";
import { SectionHeader, Skeleton } from "@/shared/ui";

const capabilities = [
  {
    title: "Real-time universe",
    description: "React Three Fiber scene with instanced stars and custom shaders.",
  },
  {
    title: "Cinematic camera",
    description: "GSAP-driven camera rigs — galaxy dives, planet focus, orbit locks.",
  },
  {
    title: "Living data",
    description: "Every object, coordinate and metric is queryable, filterable, savable.",
  },
  {
    title: "Accessible by design",
    description: "Reduced-motion mode, full keyboard control, AA-contrast HUD.",
  },
];

/** TODO(landing): tilted live preview window that flattens on scroll, and the performance strip. */
export function Instrument() {
  return (
    <RevealSection aria-labelledby="instrument-title" className="py-30">
      <div className="page-container">
        <SectionHeader
          id="instrument-title"
          size="h1"
          index="04"
          overline="The instrument"
          title={
            <span data-reveal="lines" className="block">
              An instrument,
              <br />
              not a website.
            </span>
          }
          aside={
            <p className="text-ink-secondary type-body-m">
              Camera, light and data move together — so the interface reads like a scientific tool,
              not a slideshow.
            </p>
          }
        />
        <div className="mt-16 grid gap-12 lg:grid-cols-[1fr_300px]">
          <div data-reveal>
            <Skeleton className="aspect-16/10 rounded-xl border border-line-subtle" />
          </div>
          <ul className="divide-y divide-line-subtle">
            {capabilities.map(({ title, description }) => (
              <li key={title} data-reveal className="py-5">
                <h3 className="type-card-title">{title}</h3>
                <p className="mt-1 text-ink-secondary type-body-s">{description}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </RevealSection>
  );
}
