import { carColors, officialCar } from "@/app/lib/showcase-data";

/**
 * Honest paint state. There is one real render (silver) and three colourways in
 * the brief with no render behind them, so the colourway rows are a legend, not
 * buttons — nothing here pretends a click would change the car.
 */
export default function PaintStatus() {
  return (
    <div className="grid gap-2">
      <div className="flex items-center gap-3 rounded-2xl border border-sky-300/35 bg-sky-300/10 px-4 py-3">
        <span
          aria-hidden
          className="h-4 w-4 shrink-0 rounded-full border-2 border-white/70 shadow-[0_0_0_4px_rgba(255,255,255,0.05)]"
          style={{ background: officialCar.swatch }}
        />
        <span className="min-w-0">
          <span className="block text-sm font-medium text-white">{officialCar.paint}</span>
          <span className="block text-xs text-sky-100/80">
            In use — one frame, {officialCar.frameLabel}
          </span>
        </span>
      </div>

      {carColors.map((color) => (
        <div
          key={color.name}
          className="flex items-center gap-3 rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3"
        >
          <span
            aria-hidden
            className="h-4 w-4 shrink-0 rounded-full border border-white/25"
            style={{ background: color.tone }}
          />
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium text-slate-300">{color.name}</span>
            <span className="hidden text-xs text-slate-500 sm:block">{color.note}</span>
          </span>
          <span className="shrink-0 rounded-full border border-white/10 px-2 py-0.5 text-[10px] uppercase tracking-[0.16em] text-slate-400">
            pending
          </span>
        </div>
      ))}
    </div>
  );
}
