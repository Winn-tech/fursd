import { ScentWisps } from "@/components/home/hero/scent-wisps";
import { Sachet } from "@/components/product/sachet";

import type { RitualStepId } from "./steps";

const SWATCHES = [
  { label: "Woody", color: "#e3d2b6" },
  { label: "Fresh", color: "#dfe2db" },
  { label: "Floral", color: "#ecd6cb" },
  { label: "Amber", color: "#e6cba3" },
];

/** A FURSD bag that sways while its card is hovered. */
function HangingBag({ className, squeeze = false }: { className: string; squeeze?: boolean }) {
  return (
    <div className={`absolute ${className}`}>
      <div className="card-sway">
        <div className={squeeze ? "squeeze" : undefined}>
          <Sachet className="h-auto w-full drop-shadow-[0_16px_18px_rgb(48_37_28/0.2)]" />
        </div>
      </div>
    </div>
  );
}

function Choose() {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <ul className="flex w-[84%] justify-center -space-x-[3%]">
        {SWATCHES.map((swatch, i) => (
          <li
            key={swatch.label}
            className="flex w-1/4 flex-col items-center gap-2 transition-transform duration-500 ease-out group-hover:-translate-y-1"
            style={{ transitionDelay: `${i * 60}ms`, transform: `translateY(${[0, 14, 0, 14][i]}px)` }}
          >
            <span
              className="block aspect-square w-full rounded-full border border-primary-700/20 shadow-[0_10px_18px_-10px_rgb(48_37_28/0.35)] ring-4 ring-cream"
              style={{ backgroundColor: swatch.color }}
            />
            <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-primary-800">
              {swatch.label}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Place() {
  return (
    <>
      <svg viewBox="0 0 200 44" className="absolute left-1/2 top-[8%] w-[62%] -translate-x-1/2 text-primary-700">
        <path d="M100 16 V9 q0 -7 7 -7 q7 0 7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M100 16 L16 38 H184 Z" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
      </svg>
      <HangingBag className="left-1/2 top-[18%] w-[34%] -translate-x-1/2" />
    </>
  );
}

function Wake() {
  return (
    <>
      <ScentWisps className="absolute inset-x-[12%] top-[2%] w-[76%]" />
      <HangingBag className="left-1/2 -top-[4%] w-[36%] -translate-x-1/2" squeeze />
    </>
  );
}

function Renew() {
  return (
    <>
      <div className="absolute left-[12%] top-[16%] w-[26%] -rotate-6 opacity-40 grayscale transition duration-700 group-hover:-translate-x-2 group-hover:opacity-25">
        <Sachet className="h-auto w-full" />
      </div>
      <svg viewBox="0 0 40 12" className="absolute left-1/2 top-[54%] w-[11%] -translate-x-1/2 text-primary-600">
        <path d="M2 6 H36 M30 1 L36 6 L30 11" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <HangingBag className="right-[12%] -top-[4%] w-[32%]" />
      <span className="absolute bottom-[9%] right-[16%] rounded-full bg-primary-700 px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.2em] text-cream">
        Fresh
      </span>
    </>
  );
}

const SCENES: Record<RitualStepId, () => React.JSX.Element> = {
  choose: Choose,
  place: Place,
  wake: Wake,
  renew: Renew,
};

/** The small illustrated scene at the top of each step card. Decorative. */
export function StepArt({ step }: { step: RitualStepId }) {
  const Scene = SCENES[step];
  return (
    <div
      aria-hidden="true"
      className="relative aspect-[4/3] overflow-hidden sm:aspect-[5/4] rounded-[1.4rem] bg-gradient-to-b from-[#f1e8da] to-[#e4d5bd]"
    >
      <div className="linen-texture absolute inset-0" />
      <div className="absolute inset-x-[18%] bottom-0 top-[10%] rounded-t-full bg-white/35" />
      <div className="absolute bottom-[8%] left-1/2 h-[4%] w-[30%] -translate-x-1/2 rounded-[50%] bg-primary-950/10 blur-sm" />
      <Scene />
    </div>
  );
}
