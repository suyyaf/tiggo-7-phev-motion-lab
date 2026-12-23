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

## Verification state

- Gate on 2026-12-24: `npm run lint` 0 problems, `npm run build` clean, all five
  routes (`/`, `/showroom`, `/cockpit`, `/roadtrip`, `/lab`) loaded in headless
  Chromium at 1280×900 and 390×844 with no console errors and no horizontal
  overflow.
- `npm run build` on Next 16.4.3 stops once with a security-advisory nudge and
  continues on the second run. The advisory is still open — the dependency
  upgrade is the owner's call.
- The nav "Live" / "Deploy" links point at
  `https://tiggo-7-phev-motion-lab.vercel.app`, which answered HTTP 200 on
  2026-12-24. It serves an **older** build: the work in this repo has not been
  pushed or deployed since.
- Local commits only. Vercel state for this repo is otherwise unrecorded.
