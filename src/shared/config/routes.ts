/** Every internal URL is built here, so a route change is a one-line change. */
export const routes = {
  home: "/",
  universe: "/universe",
  /** The explorer with its camera on one object. */
  universeFocus: (id: string) => `/universe?focus=${id}`,
  explore: "/explore",
  exploreKind: (kind: string) => `/explore?kind=${kind}`,
  explorePreview: (id: string) => `/explore?object=${id}`,
  galaxy: (id: string) => `/galaxy/${id}`,
  system: (id: string) => `/system/${id}`,
  planet: (id: string) => `/planet/${id}`,
  encyclopedia: "/ensiklopediya",
  article: (id: string) => `/ensiklopediya/${id}`,
  discoveries: "/discoveries",
  profile: "/profile",
  settings: "/settings",
  credits: "/credits",
  sources: "/manbalar",
} as const;
