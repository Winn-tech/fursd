import { Sachet } from "@/components/product/sachet";
import { scentTone } from "@/components/product/scent-tones";
import { SCENT_FAMILIES } from "@/lib/shopify/schema";

const SECTIONS = [
  { href: "#finder", label: "Find your scent" },
  { href: "#families", label: "Scent families" },
  { href: "#how-to-use", label: "How to use" },
  { href: "#care", label: "Making scent last" },
];

/** Where each family sits on the compass, clockwise from the top. */
const RADIUS = 42; // % of the compass, from its centre
const compassPoint = (i: number) => {
  const angle = (i / SCENT_FAMILIES.length) * 2 * Math.PI - Math.PI / 2;
  return { left: `${50 + RADIUS * Math.cos(angle)}%`, top: `${50 + RADIUS * Math.sin(angle)}%` };
};

/**
 * Discover opening: a short invitation beside a "scent compass", the six
 * families around a hanging bag. Each family jumps to its card below.
 */
export function DiscoverHero() {
  return (
    <section aria-labelledby="discover-title" className="relative overflow-hidden bg-cream">
      <div aria-hidden="true" className="linen-texture absolute inset-0" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 py-14 lg:grid-cols-12 lg:px-10 lg:py-16">
        <div className="lg:col-span-6">
          <p className="flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.32em] text-primary-700">
            <span aria-hidden="true" className="h-px w-10 bg-primary-700" />
            Discover
          </p>
          <h1
            id="discover-title"
            className="mt-5 text-4xl font-light leading-[1.08] tracking-[-0.035em] text-typography sm:text-5xl"
          >
            Find the scent that <span className="font-semibold">feels like home</span>
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-typography/75 sm:text-base">
            Answer two questions, explore the six scent families, and learn where each bag does its
            best work. Everything you need to choose well, in one place.
          </p>
          <nav aria-label="On this page" className="mt-7">
            <ul className="flex flex-wrap gap-2">
              {SECTIONS.map((section) => (
                <li key={section.href}>
                  <a
                    href={section.href}
                    className="inline-block rounded-full border border-primary-700/25 px-4 py-2 text-sm font-medium text-typography transition-colors hover:border-primary-700 hover:bg-primary-700 hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
                  >
                    {section.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Scent compass. */}
        <div className="relative mx-auto aspect-square w-full max-w-[24rem] lg:col-span-6 lg:max-w-[26rem]">
          <div aria-hidden="true" className="absolute inset-[8%] rounded-full border border-primary-700/20" />
          <div aria-hidden="true" className="spin-slow absolute inset-[8%] rounded-full border border-dashed border-primary-700/25 [animation-duration:90s]" />
          <div aria-hidden="true" className="absolute inset-[24%] rounded-full bg-white/50" />
          <div aria-hidden="true" className="absolute left-1/2 top-[18%] w-[30%] -translate-x-1/2">
            <div className="sachet-sway">
              <Sachet className="h-auto w-full drop-shadow-[0_16px_20px_rgb(48_37_28/0.16)]" />
            </div>
          </div>

          <ul aria-label="Scent families">
            {SCENT_FAMILIES.map((family, i) => (
              <li key={family} className="absolute -translate-x-1/2 -translate-y-1/2" style={compassPoint(i)}>
                <a
                  href={`#family-${family.toLowerCase()}`}
                  className="group flex items-center gap-2 rounded-full bg-white py-1.5 pl-1.5 pr-3.5 text-sm font-medium text-typography shadow-[0_10px_24px_-12px_rgb(48_37_28/0.4)] ring-1 ring-primary-700/10 transition hover:-translate-y-0.5 hover:ring-primary-700/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
                >
                  <span
                    aria-hidden="true"
                    className="size-6 rounded-full ring-1 ring-primary-700/20"
                    style={{ background: `linear-gradient(160deg, ${scentTone(family).from}, ${scentTone(family).to})` }}
                  />
                  {family}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
