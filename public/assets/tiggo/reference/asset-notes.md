# Tiggo 7 asset notes

Recorded per `docs/asset-ingestion-guide.md`, processing step 6 (write down the
source for every ingested image).

## `raw/tiggo-7-csh-official-front-left.jpg`

- **Status:** in use. It is the real car shown on `/`, `/showroom`, `/cockpit`
  (exterior viewer mode) and `/roadtrip`.
- **Source:** user-supplied 2026-12-24; source page unstated. The user sent the
  file directly — an official Chery Tiggo 7 CSH render, silver paint, green
  "TIGGO 7 | CSH" plate — with the words "Real car". No source URL was given, so
  none is recorded here rather than inventing one.
- **Dimensions:** 930 × 620 px, JPEG, ~61 KB.
- **View:** a single front-left 3/4. Whole car in frame. Pure white (`#FFFFFF`)
  studio background with a soft floor shadow.
- **Processing applied:** none. The file is served as supplied — not cropped, not
  cut out, not vector traced, not recoloured. It is referenced directly from
  `app/lib/showcase-data.ts` (`officialCar.src`).
- **Why it sits on a white plate:** the photo's own background is pure white, so
  the app renders it on a white studio plate (`app/components/car-plate.tsx`)
  instead of faking a dark cut-out. The photo's edges meet the plate exactly
  because they are the same white.
- **Frame count: 1.** A single 3/4 view cannot make a turntable. Nothing in the
  app implies other angles exist; the tilt slider is a CSS perspective on this
  one still and is labelled as such.
- **Measured geometry** (used for the viewer hotspots, read off the photo):
  car spans x 4.1%–96.0%, y 14.8%–82.9% of the frame; near-side front wheel hub
  (57.5%, 64.5%); near-side headlamp cluster ≈ (43%, 39%); grille emblem
  (22%, 44%); roof strip at the roof corner above the A-pillar (67%, 18%). The
  roof is only a narrow strip in this low-angle view, so the Roof hotspot has to
  sit on the roofline rather than in the middle of a big roof panel. Hotspots
  sit at 540° = 22/44, Roof = 67/18, 18” = 57/64, LED = 43/39.
- **CSH = Chery Super Hybrid** — Chery's own label for its PHEV/hybrid models.
  The plate is correct branding for this car, not a trim mismatch.
- **Licensing:** this is copyrighted Chery marketing imagery. The repo is public,
  so committing it carries the same exposure class as the remote
  `cheryofficial.com.my` hot-link it replaced. The permission call belongs to the
  repo owner.

## `turntable/`

Empty. Still missing: front, front-right 3/4, side, rear 3/4, rear and the far
side. Naming per the guide: `frame-0X0-<angle>.png`.

A single normalised frame would go in as `turntable/frame-000-front-left.png`.
It is deliberately not there: the raw file is used directly, and one frame is not
a frame sequence.

## Colourways

Three colourways are named in the brief — Khaki White `#e7ebf5`, Phantom Grey
`#727b87`, Bloodstone Red `#a7122b` — but only this one silver render exists.
`carColors` in `app/lib/showcase-data.ts` carries `image: null` for all three and
the UI lists them as pending, not as buttons. The remote
`cheryofficial.com.my` PNG URLs that used to sit in that array have been removed.
