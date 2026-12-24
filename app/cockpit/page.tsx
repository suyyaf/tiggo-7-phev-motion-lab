import type { Metadata } from "next";

import AssetHeroCard from "@/app/components/asset-hero-card";
import ChapterPage from "@/app/components/chapter-page";
import HeroStage3D from "@/app/components/hero-stage-3d";
import ChapterNextNav from "@/app/components/chapter-next-nav";
import ViewerShell360 from "@/app/components/viewer-shell-360";
import { carColors, showcaseModes } from "@/app/lib/showcase-data";

export const metadata: Metadata = {
  title: "Cockpit | Tiggo 7 PHEV Motion Lab",
  description:
    "Futuristic cockpit chapter for the Tiggo 7 PHEV motion-first showcase.",
};

const mode = showcaseModes.find((item) => item.id === "future")!;

export default function CockpitPage() {
  return (
    <ChapterPage
      badge="Chapter 02 · cockpit"
      title={mode.title}
      description={mode.summary}
      accentTitle={mode.heading}
      accentBody={mode.body}
      atmosphere={mode.atmosphere}
      palette={mode.palette}
      stats={mode.stats}
      bullets={mode.bullets}
      sectionTitle="3D cockpit stage"
      sectionBody="This route is where spatial UI starts to matter. The stage renders a stylized procedural model of the car, proportioned from the official render — not official Tiggo geometry — so orbit controls, hotspot reveals and future camera choreography are already exercised."
      vibe="cockpit"
    >
      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <HeroStage3D accent={carColors[1].accent} modeTitle={mode.title} />
        <div className="rounded-[1.5rem] border border-white/10 bg-black/20 p-5">
          <div className="text-xs uppercase tracking-[0.18em] text-sky-200">
            3D status
          </div>
          <h3 className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-white">
            The stage runs a stylized model, not the official car.
          </h3>
          <ul className="mt-4 grid gap-3 text-sm leading-6 text-slate-300">
            <li>The model on the left is built in code from the official render&apos;s proportions — stylized, not official Tiggo geometry.</li>
            <li>React Three Fiber, drei and Three.js are installed and rendering on this route.</li>
            <li>A licensed GLB model replaces it later without changing the stage.</li>
          </ul>
        </div>
      </div>

      <div className="mt-6">
        <ViewerShell360 />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <AssetHeroCard
          src="/assets/tiggo/cockpit-hud.svg"
          title="Cockpit HUD field"
          caption="A generated scene asset for dashboard-like overlays, drive-mode panels, and a more immersive tech-forward chapter mood."
        />
        <AssetHeroCard
          src="/assets/tiggo/lab-grid.svg"
          title="Systems grid"
          caption="Useful as a background or feature panel for future control surfaces, charging diagrams, and the 3D stage."
        />
      </div>

      <ChapterNextNav previous={{ href: '/showroom', label: 'Aura Pulse' }} next={{ href: '/roadtrip', label: 'Jom Balik Kampung' }} />
    </ChapterPage>
  );
}
