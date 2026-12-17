# NEXUS — Digital Universe

An immersive 3D space-exploration platform set in a fictional universe. Explorers navigate galaxies
in real time, study celestial objects and build a personal archive of discoveries.

**Stack:** Next.js (App Router) · React · TypeScript · Tailwind CSS v4 · React Three Fiber · GSAP ·
Motion · Zustand · Zod · Vitest · Playwright

## Getting started

Requires Node 22.12 or newer (an LTS release is recommended).

```bash
npm install
npm run dev
```

Open http://localhost:3000. The style guide is at `/dev/ui` in development.

## Commands

| Command                       | What it does                                                                                   |
| ----------------------------- | ---------------------------------------------------------------------------------------------- |
| `npm run dev`                 | Development server                                                                             |
| `npm run build` / `npm start` | Production build and server                                                                    |
| `npm run lint`                | ESLint, including the architecture rules                                                       |
| `npm run typecheck`           | Route types and TypeScript                                                                     |
| `npm test`                    | Unit and component tests                                                                       |
| `npm run e2e`                 | Builds the app and runs the Playwright smoke tests. Once: `npx playwright install chromium`    |
| `npm run assets`              | Fetches the imagery and builds the planet textures. Files that exist are skipped               |
| `npm run assets:stills`       | Captures the planet stills from a running `npm run dev`, after a change to a planet's look     |
| `npm run assets:og`           | Captures the picture for shared links from a running `npm run dev`, after a change to the hero |

Add `?debug` to a page with a 3D scene in development for frame stats and scene controls.

Set `NEXT_PUBLIC_SITE_URL` in production. It is the base for Open Graph URLs.

## Documentation

- [ARCHITECTURE.md](ARCHITECTURE.md): layers, dependency rules and key decisions
- [ROADMAP.md](ROADMAP.md): what comes next

## Credits

Astronomy imagery from NASA, ESA, ESO and STScI. Sources and licences are listed at `/credits` and
in [design/ASSETS.md](design/ASSETS.md).
