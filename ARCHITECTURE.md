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
| `src/shared/i18n`     | Interface texts by language, and the language of the build.                                             |
| `src/shared/content`  | Facts and copy about the universe, by language. Entities validate them with zod.                        |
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

**One build per language.** `messages` (interface) and `content` (facts) are plain modules, chosen at
build time by `NEXT_PUBLIC_LOCALE`. Uzbek is served from `/`, any other language from its own
`basePath`, such as `/en`. A `[locale]` segment would have put a prefix or a rewrite in front of every
Uzbek URL, sent all languages to the server bundle, and needed a context in every client component.
The cost is one deployment per language behind the same domain. To add a language:

1. Add it to `locales` and `localeInfo` in `shared/i18n/config.ts`.
2. Translate `shared/i18n/messages/uz` and `shared/content/uz*.ts`. TypeScript reports what is missing.
3. Build with `NEXT_PUBLIC_LOCALE=en` and route `/en` to that build.

**Content is the source of truth for facts.** Where the Figma file and `shared/content` differ, the
content wins. Every fact names its source; `/manbalar` lists them. `content.test.ts` checks the
orthography (ʻ U+02BB, ʼ U+02BC, decimal commas), and `seed-data.test.ts` the references.

**Terms explain themselves.** `GlossaryText` marks the first use of each glossary term on a page with
`Izoh`, a tooltip that opens on hover, focus and tap. The terms are in the content.

**Units.** Distances between the stars are in light years, and `shared/lib/units.ts` converts them to
parsecs or astronomical units at the moment they are shown, with `useUnits()` from the settings.
Diameters are always in kilometres and temperatures in °C.

**Sound is synthesised** in `features/sound` with Web Audio. The context is created on the first
click or key press, and only if the settings ask for sound.

**One RAF loop for scrolling.** Lenis runs on GSAP's ticker, so smooth scroll, ScrollTrigger and
timelines advance together. Import GSAP from `shared/motion/gsap`, where plugins are registered.

**3D never blocks the page.** Every scene follows the same path:

1. A feature loads its scene with `next/dynamic` and `ssr: false`, so three.js is not in the first
   load.
2. A still image ships in the HTML and is the LCP candidate. WebGL is looked for after the first paint
   and in a worker, because starting the GPU takes up to a second. On phones the landing planet waits
   for the first gesture.
3. `SceneCanvas` cross-fades to WebGL when textures are ready. It lowers the resolution when the
   frame rate drops and stops rendering while off-screen.
4. Without WebGL, or under reduced motion, the still stays.

Only scene modules may import `@/shared/three`. Other code takes quality types and contexts from
`@/shared/three/quality`, which does not pull in three.js.

**Shareable state lives in the URL.** The explorer's focus and the archive's filters go through
`useAddressSearch` and `changeAddress`, which update at once and keep the back button working.

**Persisted state is validated.** Stores parse `localStorage` with zod and fall back to defaults, so
old or edited data cannot break the app.

**Objects without a page** (nebulae, black holes, spacecraft) open the Explore preview at
`/explore?object=<id>`. `getObjectHref` is the single source for these links.

**Design tokens map to Tailwind v4** through `@theme inline reference` in `globals.css`. Text styles
are utilities such as `type-h1`, one per Figma style.

**Planet textures are survey maps.** `npm run assets` downloads them and sizes them down. Nobody has
mapped HD 85512 b, so its maps are unwrapped from the ESO artist's impression. `npm run assets:stills`
then captures each layer from the live scene, so
the layer switch also works without WebGL or motion.

## Adding a feature

1. Create `src/features/<name>` and export its public API from `index.ts`.
2. Put domain data and queries in an entity, not in the feature.
3. Compose the feature in a page under `src/app`.
4. Add the route to `shared/config/routes.ts` and to `e2e/smoke.spec.ts`.
