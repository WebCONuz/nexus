# NEXUS — Koinot atlasi

An interactive 3D atlas of the real universe, in Uzbek. Visitors fly from the Milky Way to the
planets of the Solar System, read sourced articles and keep a personal archive of discoveries.

Version 1 was set in a fictional universe, in English. It is kept as the tag `v1.0.0` and the branch
`v1`. Its addresses redirect to their counterparts here (`legacy-routes.ts`).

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

| Variable               | Use                                                                |
| ---------------------- | ------------------------------------------------------------------ |
| `NEXT_PUBLIC_SITE_URL` | Set it in production. It is the base for Open Graph URLs           |
| `NEXT_PUBLIC_LOCALE`   | Language of the build. Only `uz` so far, which is also the default |

The picture in `e2e/fonts.spec.ts-snapshots` is from Windows. On another system, create one first with
`npx playwright test fonts --update-snapshots`.

## Documentation

- [ARCHITECTURE.md](ARCHITECTURE.md): layers, dependency rules and key decisions
- [ROADMAP.md](ROADMAP.md): what comes next
- [design/CONTENT_UZ.md](design/CONTENT_UZ.md): the texts, the facts and their sources

## Credits

Imagery from NASA, ESA, ESO, EHT and others, by way of Wikimedia Commons. Planet maps from Solar
System Scope (CC BY 4.0). Authors and licences are listed at `/credits` and in
[design/ASSETS.md](design/ASSETS.md), the sources of the facts at `/manbalar`.
