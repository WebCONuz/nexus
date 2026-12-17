"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslation } from "@/features/settings";
import { cn } from "@/shared/lib/cn";
import { isActive, tabNavigation } from "./navigation";

export function TabBar() {
  const pathname = usePathname();
  const { t, language } = useTranslation();
  return (
    <nav
      lang={language}
      aria-label={t("Tabs")}
      className="glass fixed inset-x-3 bottom-[max(12px,env(safe-area-inset-bottom))] z-40 h-(--tabbar-height) rounded-xl glass-strong lg:hidden"
    >
      <ul className="grid h-full grid-cols-5 gap-1 p-1">
        {tabNavigation.map((item) => {
          const active = isActive(item, pathname);
          const IconComponent = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-full flex-col items-center justify-center gap-1.5 rounded-[20px] type-data-s transition-colors duration-base",
                  active ? "bg-ink/10 text-ink" : "text-ink-muted",
                )}
              >
                <IconComponent size={18} className={cn(active && "text-signal")} />
                {t(item.label)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
