# Project facts

Durable facts about this repo that do not belong in a code comment. `AGENTS.md`
is the other home for this material, but it cannot be written from an unattended
session, so new facts land here first.

## The car asset

- The one real car asset is `public/assets/tiggo/raw/tiggo-7-csh-official-front-left.jpg`
  — an official Chery Tiggo 7 CSH render, 930 × 620, silver paint, green
  "TIGGO 7 | CSH" plate. User-supplied 2026-12-24, source page unstated, used
  **as-is** (no crop, cut-out or vector trace).
- It replaced the three remote `cheryofficial.com.my` PNG hot-links that used to
  live in `carColors`.
- One frame is not a turntable. `turntable/` is still empty; the viewer's angle
  slider is a CSS perspective tilt on the single still.
- Provenance and measured geometry: `public/assets/tiggo/reference/asset-notes.md`.
- Licensing: public repo + copyrighted Chery marketing imagery. Owner's call.

## Decisions taken (2026-12-24)

- **Photo as-is, on a white plate.** The photo's background is pure white, so the
  app presents it on a white studio plate (`app/components/car-plate.tsx`) rather
  than cutting it out. A first cut-out pass was prototyped and discarded on the
  user's steer ("just use the photo i shared").
- **Colour switch parked, not faked.** `carColors[*].image` is `null` for all
  three colourways; `PaintStatus` lists them as pending. No CSS tinting, no
  pretending the silver render is Khaki White.
- **2D first, no 3D.** Per the user's steer, the RoundedBox stage
  (`app/components/hero-stage-3d.tsx`) was left untouched — not reworked, not
  removed. It is still a stylized concept stage, not Tiggo geometry. A trace /
  cut-out / 3D model is explicitly later work.

## Decisions taken (2026-12-25) — the 3D stage model

- **The RoundedBox car is gone.** On the operator's correction ("yes better 3d,
  not some sloppy 3d model") the primitive-box car on `/`, `/cockpit` and `/lab`
  was replaced by a real procedural model, `app/components/tiggo-model-geometry.ts`.
  It is a lofted body (128 stations × a 14-point cross-section), separate glass
  patches, wheels with lathe tyres and rim spokes, arch liners and cladding
  lips, grille + emblem + plate, headlamps and DRL, tail light bar, roof rails,
  mirrors, door seams and handles. **54,064 triangles**, measured in the page
  (`data-model-triangles` on the stage wrapper).
- **Client-only scene.** `hero-stage-3d.tsx` loads `tiggo-stage-scene.tsx` with
  `next/dynamic({ ssr: false })`: three's material constructors call
  `Math.random()`, which Next 16's cacheComponents rejects during prerender.
  A `ResponsiveFov` node widens the field of view below aspect 1.35 so the car
  is not cropped on a 390 px stage.
- **Route chosen: procedural geometry, not a sourced model.** The free pool was
  checked: poly.pizza / Quaternius CC0 cars are low-poly toy assets; 3dexport
  Tiggo models are paid; Sketchfab's "Chery Tiggo 7 Pro Black" is CC-BY but
  needs an account to download and is not the CSH. No permissively licensed
  model of this car was available, so the model is our own code. **No external
  asset is committed and no licence attaches to it** — the geometry is ours.
- **Honesty line.** The model's proportions are read off the official render
  (4.5 m × 1.86 m × 1.70 m, 2.67 m wheelbase, 18" wheels) and it is labelled
  everywhere as a **stylized** model — not official Tiggo geometry, not a
  licensed asset. Copy overclaims ("We do have real 3D UI capability now",
  "Ready for a real 360 or model-driven scene") were rewritten.
- **3D dependencies stay.** `three`, `@react-three/fiber` and
  `@react-three/drei` are all imported again by the stage, so `package.json` and
  the lockfile were not touched.
- **Environment is local.** Reflections come from drei `Lightformer` panels
  inside an `<Environment>`, not an HDRI or a CDN preset; drei's `<Text>` (a
  remote font fetch in the old stage) is no longer used. Nothing is fetched over
  the network at runtime.
- **Stage framing.** `min-h` on the stage was replaced with a fixed height
  (`h-[360px] sm:h-[420px]`) so the canvas always has a sized parent on narrow
  viewports, and the caption/badges are `pointer-events-none` so orbits are not
  blocked by overlay text.
- **AGENTS.md is stale on this point** and could not be edited from this
  unattended run (approval-protected): it still describes `hero-stage-3d.tsx` as
  a RoundedBox primitive stage. Needs an owner edit — this file is the current
  truth.

## Verification state

- Gate on 2026-12-25 (after the 3D stage rewrite): `npm run lint` 0 problems,
  `npm run build` clean, all five routes loaded in headless Chromium at
  1280×900 and 390×844 with 0 console errors and no horizontal overflow. The
  3D stage on `/`, `/cockpit` and `/lab` reported 54,064 triangles and no
  WebGL errors. Software-rendered (SwiftShader) frame rate in headless
  Chromium was ~8 fps; that is not a GPU measurement — real-browser FPS was not
  measured. Two console warnings remain on stage routes, both from library
  internals: `THREE.Clock` deprecation (R3F) and `PCFSoftShadowMap` removed
  (three 0.186 fallback to PCF).
- 2026-12-24 baseline: lint 0 problems, build clean, five routes at 1280×900 and
  390×844, no console errors, no overflow.
- **2026-12-25 dependency upgrade:** `next` 16.4.3 → 16.5.3 plus `npm audit fix`
  took `npm audit` from 10 vulnerabilities (1 critical `cross-spawn`, 9 moderate in the
  `@typescript-eslint` chain) to **0**. `npm run build` now completes in a single run
  with no security-advisory nudge. Re-verified in headless Chromium at 1280×900 and
  390×844: five routes, 0 console errors, 0 console warnings, 0 horizontal overflow,
  `data-model-triangles` 54064 on `/`, `/cockpit`, `/lab` only, and clipped screenshots
  of the stage at both widths show the car rendered and uncropped. `eslint-config-next`
  is still on 16.4.3 (not a security issue; left as-is).
- The nav "Live" / "Deploy" links point at https://tiggo-7-phev-motion-lab.vercel.app.
  **Push to `main` auto-deploys** — observed 2026-12-25, the site picked up the push
  within ~40 s and all five routes answered 200 with the new stage.
