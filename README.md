# Tiggo 7 PHEV Motion Lab

A Next.js + Tailwind + Framer Motion showcase concept for the Chery Tiggo 7 PHEV.

## What it is

This project is a motion-first concept site built to explore multiple UI directions for the same subject:

- premium showroom landing
- product-smart feature storytelling
- futuristic cockpit mood
- playful campaign/poster energy
- hybrid dashboard UI ideas
- component-level motion polish

The current version includes:

- the real official Tiggo 7 CSH render as the hero and chapter still (one frame,
  shown as supplied on a white studio plate)
- animated hero section
- the 360 viewer shell, with exterior mode carrying the real render and hotspots
  pinned to real features of the photo, plus the pseudo-angle tilt on that still
- grounded spec cards from public Chery Malaysia pages and brochure data
- multi-direction chapter planning
- small interactive controls to prove the UI stack

### Colourways

Three colourways are named in the brief — Khaki White, Phantom Grey, Bloodstone
Red — but only one silver render exists, so the colour switch is **parked**:
`carColors` in `app/lib/showcase-data.ts` has `image: null` for all three and the
UI lists them as pending. No tinting, no pretending the silver car is Khaki White.
The remote `cheryofficial.com.my` PNG hot-links that used to power it are gone.

## Stack

- Next.js 16
- React 19
- Tailwind CSS 4
- Framer Motion
- TypeScript

## Run locally

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Production build

```bash
npm run build
npm start
```

## Notes

- The car asset is one official render, `public/assets/tiggo/raw/tiggo-7-csh-official-front-left.jpg`
  — front-left 3/4 only, used exactly as supplied. Provenance and measured
  geometry: `public/assets/tiggo/reference/asset-notes.md`.
- Its background is pure white, so the app shows it on a white studio plate
  (`app/components/car-plate.tsx`) instead of cutting the car out.
- The “360” viewer is not a true frame-by-frame spin. There is one frame; the
  angle slider is a CSS perspective tilt on that still, and the UI says so.
- `app/components/hero-stage-3d.tsx` is still a stylized concept stage built from
  primitives, not Tiggo geometry. 2D comes before 3D here.
- A future version can upgrade to real turntable frames (`turntable/`) or a
  3D/WebGL scene.

## Possible next upgrades

- real multi-chapter navigation
- interior hotspot scenes
- proper 360 sprite or video turntable
- React Three Fiber feature chapter
- Vercel deployment with GitHub auto-deploy
- Auto-deploy probe marker: 2026-10-24 15:43 MYT
