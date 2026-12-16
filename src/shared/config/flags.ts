export const flags = {
  /** `/dev/*` routes: the living style guide. */
  devRoutes: process.env.NODE_ENV === "development",
  /** `?debug` adds frame stats and leva to 3D scenes. */
  sceneDebug: process.env.NODE_ENV === "development",
} as const;
