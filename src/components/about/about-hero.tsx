import { SpaceScene } from "@/components/home/spaces/space-scenes";
import { SPACES } from "@/lib/shopify/schema";

const SECTIONS = [
  { href: "#story", label: "Our story" },
  { href: "#craft", label: "Our craft" },
  { href: "#ingredients", label: "What's inside" },
];

/**
 * About page opening: a short statement over a frieze of line drawings of
 * the spaces FURSD scents, each with a bag in it.
 */
export function AboutHero() {
  return (
    <section aria-labelledby="about-title" className="relative overflow-hidden bg-cream pt-14 lg:pt-20">
      <div aria-hidden="true" className="linen-texture absolute inset-0" />
      <div className="relative mx-auto max-w-4xl px-6 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.32em] text-primary-700">About FURSD</p>
        <h1
          id="about-title"
          className="mt-5 text-4xl font-light leading-[1.08] tracking-[-0.035em] text-typography sm:text-5xl"
        >
          Fragrance that lives <span className="italic">quietly</span>{" "}
          <span className="font-semibold">in your home</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-typography/75 sm:text-base">
          FURSD makes naturally scented fragrance bags for the places you keep closest: closets, drawers,
          dressers, cars and every corner of the home.
        </p>
        <nav aria-label="On this page" className="mt-7">
          <ul className="flex flex-wrap justify-center gap-2">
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

      {/* Frieze: every space, side by side, standing on one floor line. */}
      <div aria-hidden="true" className="relative mx-auto mt-12 max-w-6xl px-6 lg:mt-14">
        <div className="flex items-end justify-center gap-2 text-primary-700/75 sm:gap-6">
          {SPACES.map((space, i) => (
            <SpaceScene
              key={space}
              space={space}
              className={`w-1/5 max-w-44 ${i % 2 ? "sm:-translate-y-3" : ""}`}
            />
          ))}
        </div>
        <div className="h-px bg-primary-700/30" />
      </div>
    </section>
  );
}
