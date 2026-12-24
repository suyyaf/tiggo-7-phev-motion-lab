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
- an animated hero section
- a 3D car stage on `/`, `/cockpit` and `/lab` — a stylized procedural model
  built in code from the official render's proportions (see Notes)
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
- Three.js + React Three Fiber + drei (the 3D car stage)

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
- `app/components/tiggo-model-geometry.ts` builds the 3D car in code: a lofted
  body from 14-point cross-sections, separate glass patches, wheels with lathe
  tyres and modelled rims, arch liners and lips, grille, lamps and trim. About
  54k triangles. `app/components/hero-stage-3d.tsx` is the stage: local
  lightformers for reflections, a shadow-casting key light, orbit controls. No
  HDRI, font or mesh is fetched at runtime.
- That model is **stylized**. Its proportions (4.5 m long, 1.86 m wide, 1.70 m
  tall, 2.67 m wheelbase, 18" wheels) are read off the official render; it is
  not official Tiggo geometry and not a licensed asset. The stage UI says so.
- When a licensed GLB model exists, it drops into the same stage slot.

## Possible next upgrades

- real multi-chapter navigation
- interior hotspot scenes
- proper 360 sprite or video turntable
- a licensed Tiggo 7 model in place of the stylized stage car
- Vercel deployment with GitHub auto-deploy
- Auto-deploy probe marker: 2026-10-24 15:43 MYT
