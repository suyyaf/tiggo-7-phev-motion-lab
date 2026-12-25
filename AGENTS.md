<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- Project context below. `next dev` owns only the block above; it will not
     rewrite or remove this section. -->

# Tiggo 7 PHEV Motion Lab — agent context

A motion-first concept showcase for the Chery Tiggo 7 PHEV. It explores several UI directions for one subject — premium showroom, product storytelling, futuristic cockpit, local roadtrip, campaign energy, component lab — to prove motion, layout and component capability. It is not a production dealership site. Spec copy comes from public Chery Malaysia pages and brochure data per the README, and the "360" viewer is a shell waiting for real assets.

## Routes and chapters

| Route | Chapter | Contents |
| --- | --- | --- |
| `/` | flagship home | colour switch, tilt interaction, mode cards, 3D stage, chapter cards |
| `/showroom` | 01 · premium showroom | polished launch direction + gallery links |
| `/cockpit` | 02 · cockpit | `HeroStage3D` plus `ViewerShell360` with hotspots |
| `/roadtrip` | 03 · roadtrip | local-flavoured family/roadtrip chapter |
| `/lab` | 04 · lab | interactive controls, widgets, 3D prep (client child component) |

`app/lib/showcase-data.ts` defines six `showcaseModes`; the sixth (`campaign`, label 05) has **no route** — it is data only. Chapter numbering lives in each page's `badge` string, not in a route table.

## Structure

- `app/layout.tsx` — Geist / Geist Mono via `next/font/google`, metadata
- `app/template.tsx` — Framer Motion route transition keyed on `usePathname()`; every navigation remounts the page
- `app/components/chapter-page.tsx` — shared chapter shell (`vibe` variants: showroom, cockpit, roadtrip, lab)
- `app/components/` — `top-nav`, `chapter-next-nav`, `asset-hero-card`, `car-plate` (photo on a white studio plate), `paint-status` (pending colourway list), `hero-stage-3d` (React Three Fiber + drei, client-only), `tiggo-stage-scene` (the R3F scene), `tiggo-model-geometry` (the procedural car), `viewer-shell-360` (still-image hotspots)
- `app/lib/showcase-data.ts` — single source for colours, hero stats, modes, chapter cards, feature columns, lab copy
- `public/assets/tiggo/` — four SVG backdrops actually referenced; `raw/` holds the one real car render, `reference/asset-notes.md` records its provenance; `turntable/` and `interior/` are still empty targets
- `docs/asset-ingestion-guide.md` — the asset pipeline contract

## Assets: real versus placeholder

Real: the four route backdrops (`showroom-aura.svg`, `cockpit-hud.svg`, `roadtrip-sunrise.svg`, `lab-grid.svg`), the layout, the transitions, the interactive controls, and the spec copy. The one car asset is `public/assets/tiggo/raw/tiggo-7-csh-official-front-left.jpg` — an official Tiggo 7 CSH render (930 × 620, silver paint), presented as-is on a white studio plate via `app/components/car-plate.tsx`. It replaced the remote `cheryofficial.com.my` PNG hot-links; `carColors[*].image` is `null` for all three colourways and `paint-status.tsx` lists them as pending.

Placeholder: the hero tilt on `/` and the angle slider on `/cockpit` are CSS `perspective`/`rotateY` transforms on that one still, not a turntable; `viewer-shell-360.tsx` overlays hotspots on the same still. The 3D stage on `/`, `/cockpit` and `/lab` is a **procedural stylized model** — `tiggo-model-geometry.ts` (lofted body, glass, wheels, lamps; 54,064 triangles) rendered by `tiggo-stage-scene.tsx` and loaded client-only through `hero-stage-3d.tsx` (`next/dynamic({ ssr: false })`, because three's material constructors trip Next 16's `cacheComponents` prerender). It is built in code from the render's proportions: not official Tiggo geometry, not a licensed asset, and labelled "Stylized 3D model" on the stage. There are no turntable frames and no sourced car model in the repo. `docs/PROJECT-FACTS.md` records the decisions and the measured triangle count.

The ingestion guide is the authority for new assets: `public/assets/tiggo/{raw,reference,turntable,interior}/`, the `frame-000-front-left.png` naming scheme, equal canvas sizes, centred car, and recording the source URL. Nothing loads `turntable/` yet — do not describe it as working.

## Commands

```bash
npm run dev     # next dev, http://localhost:3000
npm run build   # next build
npm start       # next start (production server, after build)
npm run lint    # eslint (eslint-config-next)
```

**The gate is `npm run lint` plus `npm run build`.** There is no `test` or `check` script and no CI; treat a clean lint and build as the automated ceiling, then verify in a browser.

## Verification

- Run `npm run build`, then `npm start` and visit all five routes — a build alone does not prove the pages render.
- Check route transitions, the three-colour switch, the tilt interaction, the 3D canvas, and the viewer hotspots.
- Check a narrow viewport; the chapters are responsive grid layouts, not fixed desktop pages.
- There is no visual regression suite. Never claim a page "looks right" or that motion is smooth without opening it.

## Known traps

- The block at the top of this file is regenerated by `next dev`. Edit only below it; a diff that deletes it just comes back.
- `template.tsx` is keyed on the pathname, so client state resets on navigation. Do not store cross-route state in a page component.
- Pages and components using hooks or browser APIs need `"use client"` at the top (home, `lab-client`, `template`, `viewer-shell-360`, `hero-stage-3d`).
- `next.config.ts` enables `cacheComponents`, `partialPrefetching` and a Turbopack Tailwind rule. Read the bundled Next docs before changing config or data-fetching patterns.
- Asset-hint images inside `AssetHeroCard` need a sized parent (it uses an `aspect-[16/10]` wrapper with `fill`). A bare `<Image fill>` collapses.

## Git

Small focused commits; docs (`README.md`, `docs/PROJECT-FACTS.md`, `docs/asset-ingestion-guide.md`) land in the same commit as the code they describe. Never commit or push without explicit approval in the current session, and resolve a dirty tree before starting new work.

The repo is linked to a Vercel project (`tiggo-7-phev-motion-lab`, `prj_Vlt0s7x02ooe8wC5AU0B3g7a21fC`, `.vercel/project.json`). The nav's "Live"/"Deploy" links point at https://tiggo-7-phev-motion-lab.vercel.app, which answers HTTP 200 and serves an older build when the repo is ahead of `origin/main` — so pushing is what makes the site current. Treat push as release and confirm it first.

**Unverified:** current Chery spec figures; and whether pushing to `main` auto-deploys or the Vercel project needs `vercel deploy`. `npm run build` passes as of 2026-12-25 (`npm run lint` 0 problems; the first build run stops on Next 16.4.3's security-advisory nudge and the retry completes — that advisory is still open).
