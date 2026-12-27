import { ArrowRight } from "lucide-react";
import { cacheLife } from "next/cache";
import Link from "next/link";

import { BrandMark } from "@/components/brand-mark";
import { NewsletterForm } from "@/components/newsletter/newsletter-form";
import { FOOTER_GROUPS, LEGAL_LINKS, SITE } from "@/lib/site";

import { BackToTop } from "./back-to-top";
import { SOCIAL_LABELS, SocialIcon } from "./social-icons";
import { SpaceRail } from "./space-rail";

const focusRing =
  "rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-300";

/** Cached daily, so pages can stay prerendered while the year stays current. */
async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

/**
 * The site footer, set like the inside of a wardrobe: a rail of tags to shop
 * by space, then the newsletter and links.
 *
 * Kept under 60% of the screen height on desktop (about 460px in all), so check
 * the total height at 1366x768 before adding a row.
 */
export async function Footer() {
  const year = await currentYear();

  return (
    <footer className="w-full">
      <div className="luxe-backdrop relative isolate w-full overflow-hidden text-cream">
        <div aria-hidden="true" className="luxe-grain pointer-events-none absolute inset-0 -z-10" />

        <ShopBySpaceRow />

        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid gap-10 border-t border-cream/10 py-10 lg:grid-cols-12 lg:py-7">
            <div className="lg:col-span-5 lg:pr-8">
              <div className="flex flex-col items-start gap-x-6 gap-y-4 sm:flex-row sm:items-center">
                <BrandMark tone="light" />
                <p className="max-w-64 text-xs leading-relaxed text-cream/70">
                  New scents and seasonal guides by email. Unsubscribe anytime.
                </p>
              </div>
              <div className="mt-4 max-w-md">
                <NewsletterForm />
              </div>
              <Socials />
            </div>
            <FooterNav />
          </div>
        </div>

        {/* Kept to the left, with room below on phones, so the chat button never covers it. */}
        <div className="border-t border-cream/10 bg-ink">
          <div className="mx-auto flex max-w-7xl flex-col gap-x-8 gap-y-1 px-6 pb-24 pt-4 text-xs text-cream/65 sm:flex-row sm:flex-wrap sm:items-center sm:py-3 sm:pr-52 lg:px-10 lg:pr-52">
            <p className="py-1.5">
              © {year} {SITE.name}. All rights reserved.
            </p>
            <ul className="flex gap-6">
              {LEGAL_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={`${focusRing} inline-block py-1.5 transition-colors hover:text-cream`}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <BackToTop />
    </footer>
  );
}

function ShopBySpaceRow() {
  return (
    <section
      aria-labelledby="footer-spaces-heading"
      className="relative pt-10 lg:pb-7 lg:pt-6"
    >
      <div className="mx-auto max-w-7xl lg:grid lg:grid-cols-12 lg:gap-10 lg:px-10">
        <div className="px-6 lg:col-span-4 lg:self-end lg:px-0">
          <h2
            id="footer-spaces-heading"
            className="text-3xl font-light leading-[1.1] tracking-[-0.03em] lg:max-xl:text-2xl"
          >
            Where will <span className="font-semibold text-accent-200">yours live?</span>
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-cream/70">
            Pick a space to see the fragrance bags made for it.
          </p>
          <Link
            href="/discover#finder"
            className={`${focusRing} group mt-1 inline-flex items-center gap-2.5 py-1.5 text-sm font-semibold text-accent-200 transition-colors hover:text-cream`}
          >
            Not sure? Find your scent
            <ArrowRight
              aria-hidden="true"
              className="size-4 transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>
        <SpaceRail className="mt-8 lg:col-span-8 lg:mt-0" />
      </div>
    </section>
  );
}

function FooterNav() {
  return (
    <nav
      aria-label="Footer"
      className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4 lg:col-span-7 lg:max-xl:gap-x-3"
    >
      {FOOTER_GROUPS.map((group) => (
        <div key={group.heading}>
          <h3 className="text-sm font-semibold text-accent-200">{group.heading}</h3>
          <ul className="mt-1.5">
            {group.links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`${focusRing} inline-block py-1.5 text-sm text-cream/75 lg:max-xl:text-[13px] decoration-accent-400 underline-offset-[6px] transition-colors hover:text-cream hover:underline`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** Hidden until SITE.socials has real profiles. */
function Socials() {
  if (SITE.socials.length === 0) return null;

  return (
    <ul className="mt-5 flex gap-3">
      {SITE.socials.map(({ network, href }) => (
        <li key={network}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${SITE.name} on ${SOCIAL_LABELS[network]} (opens in a new tab)`}
            className="grid size-11 place-items-center rounded-full border border-cream/20 text-cream/75 transition-colors hover:border-accent-400 hover:bg-accent-400 hover:text-primary-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-300"
          >
            <SocialIcon network={network} />
          </a>
        </li>
      ))}
    </ul>
  );
}
