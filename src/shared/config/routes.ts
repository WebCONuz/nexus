/** Every internal URL is built here, so a route change is a one-line change. */
export const routes = {
  home: "/",
  universe: "/universe",
  /** The explorer with its camera on one object. */
  universeFocus: (id: string) => `/universe?focus=${id}`,
  explore: "/explore",
  /** The archive filtered by kind, and by galaxy if given. */
  exploreKind: (kind: string, galaxyId?: string) =>
    `/explore?kind=${kind}${galaxyId ? `&galaxy=${galaxyId}` : ""}`,
  explorePreview: (id: string) => `/explore?object=${id}`,
  galaxy: (id: string) => `/galaxy/${id}`,
  system: (id: string) => `/system/${id}`,
  planet: (id: string) => `/planet/${id}`,
  codex: "/codex",
  codexEntry: (id: string) => `/codex#${id}`,
  discoveries: "/discoveries",
  profile: "/profile",
  settings: "/settings",
  credits: "/credits",
} as const;
