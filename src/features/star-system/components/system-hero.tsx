import { statusLabels, statusTones } from "@/entities/core";
import { getGalaxy } from "@/entities/galaxy";
import type { StarSystem } from "@/entities/star-system";
import { DiscoveryActions } from "@/features/discoveries";
import { routes } from "@/shared/config/routes";
import { messages } from "@/shared/i18n";
import { GalaxyIcon } from "@/shared/icons";
import { Breadcrumb, ButtonLink, GlassPanel, StatusPill } from "@/shared/ui";
import { FactList } from "./fact-list";
import { OrbitSwipe } from "./orbit-range";
import { SystemPanel } from "./system-panel";
import { SystemSelection } from "./system-selection";
import { SystemVisual } from "./system-visual";
import { WorldSelector } from "./world-selector";

const texts = messages.starSystem;

export function SystemHero({ system }: { system: StarSystem }) {
  const galaxy = getGalaxy(system.galaxyId);

  return (
    <SystemSelection system={system}>
      <section className="relative isolate overflow-hidden bg-scene pt-28 pb-16">
        {/* Above the text on narrow screens, behind it on wide ones. */}
        <OrbitSwipe className="absolute inset-x-0 top-32 -z-10 h-90 lg:inset-y-0 lg:h-auto">
          <SystemVisual />
        </OrbitSwipe>

        <div className="pointer-events-none page-container">
          <div className="pointer-events-auto w-fit">
            <Breadcrumb
              items={[
                { label: "NEXUS", href: routes.universe },
                { label: galaxy.name, href: routes.galaxy(galaxy.id) },
                { label: system.name },
              ]}
            />
          </div>
          <div className="mt-92 grid grid-cols-[minmax(0,1fr)] gap-6 lg:mt-8 lg:min-h-160 lg:grid-cols-[420px_minmax(0,1fr)] lg:gap-10">
            <GlassPanel radius="2xl" className="pointer-events-auto self-start p-6 md:p-8">
              <div className="flex flex-wrap gap-2">
                <StatusPill tone={statusTones[system.status]}>
                  {statusLabels[system.status]}
                </StatusPill>
                <StatusPill tone="neutral">{system.tag}</StatusPill>
              </div>
              <h1 className="mt-5 type-h2">{system.name}</h1>
              <div className="mt-5 border-t border-line-subtle pt-5">
                <SystemPanel>
                  <p className="text-ink-secondary type-body-m">{texts.lead}</p>
                  <FactList facts={system.facts} className="mt-3" />
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <DiscoveryActions object={{ id: system.id, name: system.name }} />
                    <ButtonLink
                      href={routes.universeFocus(system.id)}
                      variant="glass"
                      icon={GalaxyIcon}
                    >
                      {texts.openInUniverse}
                    </ButtonLink>
                  </div>
                </SystemPanel>
              </div>
            </GlassPanel>
            <WorldSelector className="max-lg:order-first lg:self-end" />
          </div>
        </div>
      </section>
    </SystemSelection>
  );
}
