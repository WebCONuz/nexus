import Link from "next/link";
import { routes } from "@/shared/config/routes";
import { LogoMark } from "@/shared/icons";
import { GlowDot } from "@/shared/ui";

const columns = [
  {
    title: "Explore",
    links: [
      { label: "Universe", href: routes.universe },
      { label: "Discovery Center", href: routes.explore },
      { label: "Aetherion", href: routes.galaxy("aetherion") },
      { label: "Lyra-Vane", href: routes.system("lyra-vane") },
    ],
  },
  {
    title: "Archive",
    links: [
      { label: "Codex", href: routes.codex },
      { label: "Image credits", href: routes.credits },
    ],
  },
  {
    title: "Explorer",
    links: [
      { label: "Profile", href: routes.profile },
      { label: "Discoveries", href: routes.discoveries },
      { label: "Settings", href: routes.settings },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-line-subtle bg-scene py-16">
      <div className="page-container">
        <div className="flex flex-col justify-between gap-12 md:flex-row">
          <div className="max-w-75">
            <p className="flex items-center gap-3 font-display text-[17px] font-medium tracking-[0.38em]">
              <LogoMark /> NEXUS
            </p>
            <p className="mt-4 text-ink-muted type-body-s">
              An exploration platform for the NEXUS region. Data is gathered by Explorers and
              verified by the Galactic Archive.
            </p>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-12 sm:grid-cols-3 md:gap-20">
            {columns.map(({ title, links }) => (
              <div key={title}>
                <h2 className="type-overline text-ink-muted">{title}</h2>
                <ul className="mt-4 space-y-3">
                  {links.map(({ label, href }) => (
                    <li key={href}>
                      <Link
                        href={href}
                        className="text-ink-secondary transition-colors duration-fast type-body-s hover:text-ink"
                      >
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="mt-16 flex flex-col justify-between gap-3 type-data-s text-ink-muted md:flex-row">
          <p>© 2296 NEXUS Exploration Initiative</p>
          <p className="flex items-center gap-2">
            <GlowDot tone="explored" /> SIGNAL NX-0001 · LOCKED · 41.000 s
          </p>
        </div>
      </div>
    </footer>
  );
}
