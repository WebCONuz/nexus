"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { explorer } from "@/entities/explorer";
import { useCommandPaletteStore } from "@/features/command-palette";
import { NotificationCenter } from "@/features/notifications";
import { getAsset } from "@/shared/config/assets";
import { routes } from "@/shared/config/routes";
import { LogoMark, SearchIcon } from "@/shared/icons";
import { cn } from "@/shared/lib/cn";
import { IconButton } from "@/shared/ui";
import { isActive, mainNavigation } from "./navigation";

/** Glass navigation on desktop, compact bar on mobile. Shared by the landing page and the app. */
export function SiteHeader() {
  const pathname = usePathname();
  const openPalette = useCommandPaletteStore((state) => state.setOpen);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40">
      <div
        className={cn(
          "mx-auto flex items-center justify-between gap-4 px-4 pt-4 *:pointer-events-auto md:px-6 md:pt-5",
          // The explorer is full-bleed and puts its panels at the edges of the window.
          pathname !== routes.universe && "max-w-360 xl:px-10",
        )}
      >
        <Link href={routes.home} className="flex items-center gap-3 rounded-full">
          <LogoMark />
          <span className="font-display text-[17px] leading-5 font-medium tracking-[0.38em]">
            NEXUS
          </span>
        </Link>

        <nav aria-label="Main" className="glass relative hidden rounded-full p-1.5 lg:block">
          <ul className="flex gap-1">
            {mainNavigation.map((item) => {
              const active = isActive(item, pathname);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "block rounded-full px-4.5 py-2.5 transition-colors duration-base type-label-m",
                      active ? "bg-ink/10 text-ink" : "text-ink-secondary hover:text-ink",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => openPalette(true)}
            aria-keyshortcuts="Meta+K Control+K"
            className="glass relative hidden h-11 items-center gap-2.5 rounded-full px-4 type-label-s whitespace-nowrap text-ink-muted md:flex"
          >
            <SearchIcon className="text-ink" />
            Search the universe
            <kbd className="rounded-xs border border-line px-1.5 py-px type-data-s text-ink-secondary">
              ⌘K
            </kbd>
          </button>
          <IconButton
            icon={SearchIcon}
            label="Search the universe"
            className="md:hidden"
            onClick={() => openPalette(true)}
          />
          <NotificationCenter />
          <Link
            href={routes.profile}
            className="glass relative hidden h-11 items-center gap-2.5 rounded-full py-1.5 pr-4 pl-1.5 type-label-s whitespace-nowrap md:flex lg:max-xl:pr-1.5"
          >
            <Image
              src={getAsset("neptune").src}
              alt=""
              width={32}
              height={32}
              className="size-8 rounded-full object-cover"
            />
            <span className="lg:max-xl:sr-only">{explorer.name}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
