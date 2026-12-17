# Architecture

NEXUS is a Next.js App Router application organised by feature. Routing is thin, features own user
flows, entities own the domain, and `shared` owns everything that knows nothing about NEXUS.

## Layers

```mermaid
flowchart TD
  app["app<br/>routing, layouts, providers"]
  features["features<br/>user flows and views"]
  entities["entities<br/>domain models, seed data, selectors"]
  shared["shared<br/>ui, icons, three, motion, lib, hooks, config"]

  app --> features
  app --> entities
  app --> shared
  features --> entities
  features --> shared
  features -. "index.ts only, for composition" .-> features
  entities --> shared
  entities -. "index.ts only" .-> entities
```

`eslint-plugin-boundaries` enforces these rules in `eslint.config.mjs`:

- A layer imports only from the layers below it.
- Features and entities are imported only through their `index.ts`.
- `shared` imports nothing internal.

## Folders

| Path                  | Contents                                                                                                |
| --------------------- | ------------------------------------------------------------------------------------------------------- |
| `src/app`             | Routes, root layout, `providers.tsx`. Pages compose features and hold metadata.                         |
| `src/features/<name>` | `components/`, `hooks/`, `model/` (stores, queries), and a public `index.ts`. Small features stay flat. |
| `src/entities/<name>` | `model.ts` (zod schema and type), `data.ts` (seed), `selectors.ts` (pure queries), optional `ui/`.      |
| `src/shared/ui`       | Design-system primitives. `/dev/ui` shows every one of them in development.                             |
| `src/shared/charts`   | Area, bar, donut and treemap charts, with their geometry as pure functions.                             |
| `src/shared/three`    | 3D building blocks, shaders and data generators.                                                        |
| `src/shared/motion`   | GSAP and Lenis setup, motion preferences, presets.                                                      |
| `design/`             | Figma handoff. `tokens.css` is imported by the app; it is the only definition of a token.               |

### Additions to the planned structure

- **`entities/core`** holds the vocabulary every object shares: status, coordinates, kinds. Without
  it, each entity would redefine them.
- **`entities/catalog`** is the union of all objects, with links, relations and the search index.
  Explore, Discoveries and the command palette all need it. This is why entities may import each
  other, through `index.ts` only.
- **`features/shell`** is the header and tab bar, used by both route groups.

## Key decisions

**Settings are injected, not imported.** The 3D and motion layers live in `shared`, so they cannot
read the settings store. `app/providers.tsx` resolves the settings and passes them down through
`MotionProvider` and `SceneSettingsContext`.

**Units and language.** Data is metric. `shared/lib/units.ts` converts it at the moment it is shown,
with `useUnits()` from the settings. `useTranslation()` covers the menus, the profile and the
settings; a missing translation is a type error. The archive's own texts are in English. A new
language is one more dictionary in `features/settings/model/messages.ts`.

**Sound is synthesised** in `features/sound` with Web Audio. The context is created on the first
click or key press, and only if the settings ask for sound.

**One RAF loop for scrolling.** Lenis runs on GSAP's ticker, so smooth scroll, ScrollTrigger and
timelines advance together. Import GSAP from `shared/motion/gsap`, where plugins are registered.

**3D never blocks the page.** Every scene follows the same path:

1. A feature loads its scene with `next/dynamic` and `ssr: false`, so three.js is not in the first
   load.
2. A still image ships in the HTML and is the LCP candidate.
3. `SceneCanvas` cross-fades to WebGL when textures are ready. It lowers the resolution when the
   frame rate drops and stops rendering while off-screen.
4. Without WebGL, or under reduced motion, the still stays.

Only scene modules may import `@/shared/three`. Other code takes quality types and contexts from
`@/shared/three/quality`, which does not pull in three.js.

**Shareable state lives in the URL.** The explorer's focus and the archive's filters go through
`useAddressSearch` and `changeAddress`, which update at once and keep the back button working.

**Persisted state is validated.** Stores parse `localStorage` with zod and fall back to defaults, so
old or edited data cannot break the app.

**Objects without a page** (moons, anomalies, artifacts) open the Explore preview at
`/explore?object=<id>`. `getObjectHref` is the single source for these links.

**Design tokens map to Tailwind v4** through `@theme inline reference` in `globals.css`. Text styles
are utilities such as `type-h1`, one per Figma style.

**Planet textures are derived.** `npm run assets` turns the photographed discs of Aetherion Prime,
Thalassa-4 and Seraph-9 into seamless surface, cloud and thermal maps. Cinder Reach and Halcyon are
painted with noise, because their photographs show too little of the lit side. Halcyon's rings are
read from its photograph. `npm run assets:stills` then captures each layer from the live scene, so
the layer switch also works without WebGL or motion.

## Adding a feature

1. Create `src/features/<name>` and export its public API from `index.ts`.
2. Put domain data and queries in an entity, not in the feature.
3. Compose the feature in a page under `src/app`.
4. Add the route to `shared/config/routes.ts` and to `e2e/smoke.spec.ts`.
