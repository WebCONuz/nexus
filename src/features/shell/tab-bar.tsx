"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { messages } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { isActive, tabNavigation } from "./navigation";

export function TabBar() {
  const pathname = usePathname();
  return (
    <nav
      aria-label={messages.shell.tabs}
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
                  "flex h-full flex-col items-center justify-center gap-1.5 rounded-[20px] text-[10px] leading-3 font-medium whitespace-nowrap transition-colors duration-base",
                  active ? "bg-ink/10 text-ink" : "text-ink-muted",
                )}
              >
                <IconComponent size={18} className={cn(active && "text-signal")} />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
