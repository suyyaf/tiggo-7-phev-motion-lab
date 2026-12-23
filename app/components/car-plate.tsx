import Image from "next/image";

import { officialCar } from "@/app/lib/showcase-data";

type CarPlateProps = {
  /** Above-the-fold hero usage: skip lazy loading. */
  priority?: boolean;
  /** Small light label over the studio backdrop, top-left. */
  badge?: string;
  /** Provenance / honesty line under the photo, dark text on white. */
  caption?: string;
  /** Perspective tilt in degrees for the pseudo-3D nod on the hero. The photo's
   *  own background is pure white, so the tilt happens inside the plate without
   *  showing a seam. Omit for a flat still. */
  tilt?: number;
  className?: string;
};

/**
 * The real car, as-is. The official render has a pure-white studio background,
 * so it is presented on a white plate rather than cut out — the photo's edges
 * meet the plate exactly (it is the same white), and the plate reads as a
 * deliberate showroom lightbox on the dark pages.
 */
export default function CarPlate({
  priority = false,
  badge,
  caption,
  tilt = 0,
  className = "",
}: CarPlateProps) {
  const tiltStyle = tilt
    ? {
        transform: `perspective(1200px) rotateY(${tilt}deg) rotateX(${Math.abs(tilt) * 0.1}deg)`,
      }
    : undefined;

  return (
    <figure
      className={`overflow-hidden rounded-[2rem] border border-white/12 bg-white shadow-[0_40px_120px_rgba(0,0,0,0.45)] ${className}`}
    >
      <div className="relative aspect-[3/2] w-full overflow-hidden bg-white">
        <div className="absolute inset-0" style={tiltStyle}>
          <Image
            src={officialCar.src}
            alt={officialCar.alt}
            fill
            priority={priority}
            sizes="(max-width: 768px) 100vw, 720px"
            unoptimized
            className="object-contain"
          />
        </div>
        {badge ? (
          <span className="absolute left-4 top-4 hidden whitespace-nowrap rounded-full border border-slate-900/10 bg-white/85 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-slate-600 backdrop-blur sm:inline-flex">
            {badge}
          </span>
        ) : null}
      </div>
      {caption ? (
        <figcaption className="border-t border-slate-900/10 px-5 py-3 text-xs leading-5 text-slate-600">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
