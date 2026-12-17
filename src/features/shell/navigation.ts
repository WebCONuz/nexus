import { routes } from "@/shared/config/routes";
import { content } from "@/shared/content";
import {
  BookmarkIcon,
  CodexIcon,
  GalaxyIcon,
  SearchIcon,
  UserIcon,
  type Icon,
} from "@/shared/icons";

interface NavigationItem {
  label: string;
  href: string;
  /** Detail routes that keep this item highlighted. */
  children?: readonly string[];
}

const { nav, mobileTabs } = content.ui;
const exploreChildren = ["/galaxy", "/system", "/planet"];

export const mainNavigation: readonly NavigationItem[] = [
  { label: nav[0], href: routes.universe },
  { label: nav[1], href: routes.explore, children: exploreChildren },
  { label: nav[2], href: routes.encyclopedia },
  { label: nav[3], href: routes.discoveries },
];

export const tabNavigation: readonly (NavigationItem & { icon: Icon })[] = [
  { label: mobileTabs[0], href: routes.universe, icon: GalaxyIcon },
  { label: mobileTabs[1], href: routes.explore, children: exploreChildren, icon: SearchIcon },
  { label: mobileTabs[2], href: routes.encyclopedia, icon: CodexIcon },
  { label: mobileTabs[3], href: routes.discoveries, icon: BookmarkIcon },
  { label: mobileTabs[4], href: routes.profile, children: [routes.settings], icon: UserIcon },
];

export function isActive({ href, children = [] }: NavigationItem, pathname: string): boolean {
  return [href, ...children].some((base) => pathname === base || pathname.startsWith(`${base}/`));
}
