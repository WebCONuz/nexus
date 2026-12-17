import Link from "next/link";
import { routes } from "@/shared/config/routes";
import { content } from "@/shared/content";
import { messages } from "@/shared/i18n";
import { LogoMark } from "@/shared/icons";
import { GlowDot } from "@/shared/ui";

const { about, copyright, ticker } = content.landing.footer;
const { footer: texts } = messages.landing;
const [universe, explore, encyclopedia, discoveries] = content.ui.nav;

const columns = [
  {
    title: texts.explore,
    links: [
      { label: universe, href: routes.universe },
      { label: explore, href: routes.explore },
      { label: texts.home, href: routes.system("quyosh-tizimi") },
    ],
  },
  {
    title: texts.knowledge,
    links: [
      { label: encyclopedia, href: routes.encyclopedia },
      { label: messages.sources.name, href: routes.sources },
      { label: texts.credits, href: routes.credits },
    ],
  },
  {
    title: texts.visitor,
    links: [
      { label: messages.profile.name, href: routes.profile },
      { label: discoveries, href: routes.discoveries },
      { label: messages.settings.name, href: routes.settings },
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
            <p className="mt-4 text-ink-muted type-body-s">{about}</p>
          </div>
          <nav
            aria-label={texts.label}
            className="grid grid-cols-2 gap-12 sm:grid-cols-3 md:gap-20"
          >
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
          <p>{copyright}</p>
          <p className="flex items-center gap-2">
            <GlowDot tone="explored" /> {ticker}
          </p>
        </div>
      </div>
    </footer>
  );
}
