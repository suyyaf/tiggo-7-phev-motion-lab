"use client";

import dynamic from "next/dynamic";

const TiggoStageScene = dynamic(() => import("./tiggo-stage-scene"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 grid place-items-center text-[11px] uppercase tracking-[0.18em] text-slate-500">
      Loading 3D stage…
    </div>
  ),
});

type HeroStage3DProps = {
  accent: string;
  modeTitle: string;
};

/**
 * The 3D car stage used on `/`, `/cockpit` and `/lab`.
 *
 * The scene itself is `tiggo-stage-scene.tsx`, loaded client-only: the model
 * (`tiggo-model-geometry.ts`) is a stylized procedural Tiggo 7 PHEV built in
 * code from the official render's proportions — not official Tiggo geometry and
 * not a licensed asset. The badges say so.
 */
export default function HeroStage3D({ accent, modeTitle }: HeroStage3DProps) {
  return (
    <div className="relative h-[360px] overflow-hidden rounded-[2rem] border border-white/8 bg-[radial-gradient(circle_at_50%_28%,rgba(117,168,255,0.20),transparent_40%),linear-gradient(180deg,rgba(6,12,24,0.92),rgba(4,8,16,0.96))] sm:h-[420px]">
      <TiggoStageScene accent={accent} />

      <div className="pointer-events-none absolute left-4 top-4 z-10 rounded-full border border-white/10 bg-black/30 px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] text-slate-200 backdrop-blur sm:px-3 sm:text-[11px] sm:tracking-[0.18em]">
        Stylized 3D model
      </div>
      <div className="pointer-events-none absolute right-4 top-4 z-10 rounded-full border border-white/10 bg-black/30 px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] text-slate-200 backdrop-blur sm:px-3 sm:text-[11px] sm:tracking-[0.18em]">
        {modeTitle}
      </div>
      <div className="pointer-events-none absolute bottom-4 left-4 z-10 max-w-[16rem] rounded-2xl border border-white/10 bg-black/35 px-4 py-2.5 text-[11px] leading-4 text-slate-300 backdrop-blur-md sm:max-w-[19rem] sm:text-xs sm:leading-5">
        Built in code from the official render&apos;s proportions — stylized, not official Tiggo
        geometry, not a licensed model. Drag to orbit.
      </div>
    </div>
  );
}
