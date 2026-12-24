# Tiggo 7 PHEV Asset Ingestion Guide

This project now has a real 360 viewer shell and a stylized 3D car stage.
To turn it into a true Tiggo viewer, we need real source assets.

## The 3D stage model (no external asset)

`/` , `/cockpit` and `/lab` render `app/components/tiggo-model-geometry.ts`: a
procedural, stylized Tiggo 7 PHEV built in code from the official render's
proportions (4.5 m × 1.86 m × 1.70 m, 2.67 m wheelbase, 18" wheels, ~54k
triangles). No mesh, texture, HDRI or font is fetched at runtime and no
third-party model is committed — the geometry is our own code, so no third-party
licence applies.

If a **licensed** model arrives (CC0 / permissive / owner-commissioned; never
CC-BY-NC for this public repo), it replaces the procedural model inside
`app/components/hero-stage-3d.tsx` and keeps the same stage, lighting and orbit
controls. Record its source and licence in
`public/assets/tiggo/reference/asset-notes.md` first.

## Status — what has actually landed

| Folder | State |
| --- | --- |
| `raw/` | `tiggo-7-csh-official-front-left.jpg` — official Chery Tiggo 7 CSH render, front-left 3/4, silver paint, green "TIGGO 7 \| CSH" plate, 930 × 620. User-supplied 2026-12-24; source page unstated. **In use as-is**: the app points at this path directly (`officialCar.src` in `app/lib/showcase-data.ts`). |
| `reference/` | `asset-notes.md` — provenance, measured car geometry, licensing note. |
| `turntable/` | Empty. One frame is not a frame sequence. |
| `interior/` | Empty. |

One 3/4 view is a still, not a turntable: the viewer uses it in exterior mode and
lifts the angle slider to a perspective tilt on that single still. The rest of
this guide is still the plan for the missing angles — none of the frame-stepping
naming below is wired until real frames exist in `turntable/`.

## Short truth

If you cannot find source images or a 3D model online, there are still 4 practical ways to become the first:

1. **Build a turntable from scraped official images**
2. **Shoot your own frame set from a real car**
3. **Commission or reconstruct a stylized 3D model from references**
4. **Fake a useful product viewer first, then upgrade it later**

The current recommendation is:

- **Phase 1:** build a frame-based turntable from stills and reference photos
- **Phase 2:** collect or shoot a proper 24–72 frame exterior set
- **Phase 3:** only move to a true 3D model when the image pipeline stops being enough

## Project folders

Use these folders:

- `public/assets/tiggo/raw/` — untouched source images
- `public/assets/tiggo/reference/` — reference crops, annotations, notes
- `public/assets/tiggo/turntable/` — normalized exterior frame sequence
- `public/assets/tiggo/interior/` — dashboard, seats, roof, screen, ambient light images

## Path A — official image ingestion

Use when you can gather enough official images from:

- Chery Malaysia pages
- brochure PDFs
- press articles
- automotive listing/image sites

### Goal

Build a useful viewer even if the angle spacing is imperfect.

### What to collect

Minimum exterior set:

- front 3/4
- front
- side
- rear 3/4
- rear
- opposite side if available

Useful interior set:

- dashboard wide
- center screen close-up
- front seats
- rear seats
- sunroof
- steering / drive mode area

### File naming convention

Use consistent names from the start.

Exterior:

- `turntable/frame-000-front-left.png`
- `turntable/frame-010-front.png`
- `turntable/frame-020-front-right.png`
- `turntable/frame-030-side-right.png`
- `turntable/frame-040-rear-right.png`
- `turntable/frame-050-rear.png`
- `turntable/frame-060-rear-left.png`
- `turntable/frame-070-side-left.png`

Interior:

- `interior/dashboard-wide.png`
- `interior/dual-screen-close.png`
- `interior/seats-front.png`
- `interior/seats-rear.png`
- `interior/sunroof.png`
- `interior/ambient-light.png`

### Processing steps

For every image:

1. crop consistently
2. remove extra background where possible
3. normalize canvas size
4. keep the car centered across frames
5. preserve transparent PNG when possible
6. write down original source URL in a notes file

### Acceptance criteria

A viewer is good enough for phase 1 when:

- all frames share the same dimensions
- the car center does not jump badly between frames
- color grading is reasonably consistent
- we can scrub through them left/right without the viewer feeling broken

## Path B — shoot your own turntable

Use when you can access the real vehicle.

### Best way

Put the camera on a tripod and keep it fixed.
Move around the car in equal angle steps.
Do not move the zoom between shots.

### Minimum viable capture

- 24 frames around the exterior
- same focal length
- same height
- overcast or even lighting preferred
- car parked, wheels straight
- clean background if possible

### Better capture

- 36 or 48 frames
- transparent sky or plain background if possible
- separate detail shots for lights, wheels, badge, camera, grille

### Phone capture rules

- use 1x lens only
- lock exposure if possible
- keep the car filling a similar amount of frame each shot
- do not use portrait mode
- do not let the camera auto-switch lenses

## Path C — reconstruct a 3D model

Use only if you want a real spatial object and are ready for more work.

### Practical options

1. commission a model artist
2. adapt a similar SUV base mesh and restyle it
3. photogrammetry from many exterior shots
4. AI-assisted blockout + manual cleanup

### Why this is heavier

A true model means you also need:

- clean topology
- UVs/materials
- wheel details
- glass treatment
- lighting tuning
- browser performance budget
- export to glTF/glb

### Recommendation

Do not start here unless the image-based viewer is clearly limiting the product.

## Path D — be the first with a hybrid pipeline

This is the likely best option for you.

### Strategy

- Use the current stylized 3D car for atmosphere
- Build a frame-based real-image turntable for exterior truth
- Use stills for interior hotspots
- Keep the current hotspot/configurator shell
- Swap in better assets over time without redesigning the experience

This lets you launch now and improve realism later.

## Suggested ingestion order

1. gather every official image you can
2. choose the best 8–12 exterior angles
3. normalize them into `turntable/`
4. choose 5–8 interior images
5. connect the cockpit and hotspot panels to those images
6. only after that decide whether a real 3D model is worth it

## What I can do for you next

I can help in any of these ways:

### Option 1 — ingestion pipeline
I prepare the app to load real turntable frames from `public/assets/tiggo/turntable/` and fall back gracefully when frames are missing.

### Option 2 — image processing workflow
I create scripts and naming rules so you can drop raw images in and get normalized viewer-ready output.

### Option 3 — sourcing pass
I collect every usable public reference image we can legally use and sort them into the folders above.

### Option 4 — manual-first hybrid viewer
I wire the current shell to accept mixed-quality stills now, even before a full frame set exists.

## My recommendation

Do this next:

1. **I build the ingestion-ready viewer**
2. **we collect 8–12 exterior source images**
3. **I normalize and wire them into the shell**
4. **then we decide whether a full true 360 is worth chasing**

That is the fastest realistic path from concept shell to real asset-backed viewer.
