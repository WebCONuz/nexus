import type { Message } from "@/features/settings";
import { routes } from "@/shared/config/routes";
import {
  BookmarkIcon,
  CodexIcon,
  GalaxyIcon,
  SearchIcon,
  UserIcon,
  type Icon,
} from "@/shared/icons";

interface NavigationItem {
  label: Message;
  href: string;
  /** Detail routes that keep this item highlighted. */
  children?: readonly string[];
}

const explore: NavigationItem = {
  label: "Explore",
  href: routes.explore,
  children: ["/galaxy", "/system", "/planet"],
};

export const mainNavigation: readonly NavigationItem[] = [
  { label: "Universe", href: routes.universe },
  explore,
  { label: "Codex", href: routes.codex },
  { label: "Discoveries", href: routes.discoveries },
];

export const tabNavigation: readonly (NavigationItem & { icon: Icon })[] = [
  { label: "Universe", href: routes.universe, icon: GalaxyIcon },
  { ...explore, icon: SearchIcon },
  { label: "Codex", href: routes.codex, icon: CodexIcon },
  { label: "Saved", href: routes.discoveries, icon: BookmarkIcon },
  { label: "Profile", href: routes.profile, children: [routes.settings], icon: UserIcon },
];

export function isActive({ href, children = [] }: NavigationItem, pathname: string): boolean {
  return [href, ...children].some((base) => pathname === base || pathname.startsWith(`${base}/`));
}
