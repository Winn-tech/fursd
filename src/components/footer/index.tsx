import { ArrowUpRight, Sparkles } from "lucide-react";
import { cacheLife } from "next/cache";
import Link from "next/link";

import { BrandMark } from "@/components/brand-mark";
import { FOOTER_GROUPS, LEGAL_LINKS, SITE } from "@/lib/site";

import { BackToTop } from "./back-to-top";
import { FooterItem, FooterStagger, FooterWordmark } from "./footer-motion";
import { NewsletterForm } from "@/components/newsletter/newsletter-form";
import { SOCIAL_LABELS, SocialIcon } from "./social-icons";

const linkUnderline =
  "relative after:absolute after:-bottom-0.5 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-accent-300 after:transition-transform after:duration-300 hover:after:scale-x-100";

/** Cached daily, so pages can stay prerendered while the year stays current. */
async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export async function Footer() {
  const year = await currentYear();

  return (
    <footer className="w-full">
      <div className="luxe-backdrop relative isolate w-full overflow-hidden text-white">
        <div
          aria-hidden="true"
          className="luxe-grain pointer-events-none absolute inset-0 -z-10"
        />
        {/* Slow-drifting glows */}
        <div
          aria-hidden="true"
          className="glow-drift pointer-events-none absolute -left-32 -top-40 -z-10 h-[28rem] w-[28rem] rounded-full bg-primary-600/40 blur-[120px]"
        />
        <div
          aria-hidden="true"
          className="glow-drift glow-drift-alt pointer-events-none absolute -bottom-48 -right-24 -z-10 h-[26rem] w-[26rem] rounded-full bg-accent-500/20 blur-[120px]"
        />

        <div className="mx-auto max-w-7xl px-6 pt-16 sm:pt-20 lg:px-10">
          {/* Newsletter */}
          <FooterStagger className="grid gap-10 border-b border-white/10 pb-14 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-16">
            <FooterItem>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent-300">
                The scent list
              </p>
              <h2 className="mt-4 max-w-xl font-display text-4xl font-semibold leading-[1.02] tracking-tight sm:text-5xl lg:text-6xl">
                Fragrance worth{" "}
                <span className="font-accent font-normal italic text-accent-200">
                  lingering
                </span>{" "}
                over.
              </h2>
            </FooterItem>
            <FooterItem>
              <p className="mb-5 max-w-md text-sm leading-relaxed text-white/60">
                New scents, home fragrance tips and first access to limited
                releases. No noise; unsubscribe anytime.
              </p>
              <NewsletterForm />
            </FooterItem>
          </FooterStagger>

          {/* Brand + links */}
          <FooterStagger className="grid gap-12 py-14 lg:grid-cols-[1fr_2fr] lg:gap-16">
            <FooterItem>
              <BrandMark tone="light" />
              <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/60">
                {SITE.tagline}
              </p>

              {SITE.socials.length > 0 && (
                <>
                  <div className="mt-9">
                    <p className="font-accent text-lg italic text-accent-200">
                      Follow us
                    </p>
                    <p className="mt-1 text-xs text-white/50">
                      New releases, behind the scenes and scent notes.
                    </p>
                  </div>
                  <div className="mt-4 flex items-center gap-3">
                    {SITE.socials.map(({ network, href }) => (
                      <a
                        key={network}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${SITE.name} on ${SOCIAL_LABELS[network]} (opens in a new tab)`}
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/70 transition-all duration-300 hover:-translate-y-1 hover:border-accent-400 hover:bg-accent-400 hover:text-primary-950"
                      >
                        <SocialIcon network={network} />
                      </a>
                    ))}
                  </div>
                </>
              )}
            </FooterItem>

            <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3">
              {FOOTER_GROUPS.map((group) => (
                <FooterItem key={group.heading}>
                  <h3 className="font-accent text-lg italic text-accent-200">
                    {group.heading}
                  </h3>
                  <ul className="mt-4 space-y-3">
                    {group.links.map((link) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          className={`${linkUnderline} text-sm text-white/70 transition-colors hover:text-white`}
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </FooterItem>
              ))}

              <FooterItem className="col-span-2 sm:col-span-3">
                <Link
                  href="/discover#finder"
                  className="group flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 px-5 py-4 transition-colors duration-300 hover:border-accent-300/50 hover:bg-white/10"
                >
                  <span className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-300/15 text-accent-300">
                      <Sparkles size={16} aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold">
                        Not sure where to start?
                      </span>
                      <span className="block text-xs text-white/55">
                        Answer a few questions to find the right scent for your space
                      </span>
                    </span>
                  </span>
                  <ArrowUpRight
                    size={18}
                    aria-hidden="true"
                    className="shrink-0 text-accent-300 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </Link>
              </FooterItem>
            </div>
          </FooterStagger>
        </div>

        {/* Signature wordmark */}
        <div className="px-4">
          <FooterWordmark text={SITE.name} />
        </div>

        {/* Bottom bar */}
        {/* Extra bottom padding on mobile keeps the text clear of the back-to-top button. */}
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 border-t border-white/10 px-6 pt-6 pb-20 text-xs text-white/45 sm:flex-row sm:pb-6 lg:px-10">
          <div className="flex flex-col items-center gap-2 sm:flex-row sm:gap-5">
            <p>
              © {year} {SITE.name}. All rights reserved.
            </p>
            <ul className="flex gap-4">
              {LEGAL_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <p className="font-accent text-sm italic text-white/55">
            {SITE.signOff}
          </p>
        </div>
      </div>

      <BackToTop />
    </footer>
  );
}
