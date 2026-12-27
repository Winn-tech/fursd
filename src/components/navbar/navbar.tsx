"use client";

import { Menu, ShoppingBag, User, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { BrandMark } from "@/components/brand-mark";
import { NAV_LINKS, type NavLink } from "@/lib/site";

/** Reads the URL for active-link styling. Rendered inside <Suspense>. */
export function NavbarWithPathname({ bagCount }: { bagCount: ReactNode }) {
  return <Navbar pathname={usePathname()} bagCount={bagCount} />;
}

/**
 * Site header. `pathname` is null in the prerendered fallback, which renders
 * the same header without an active link. `bagCount` is the badge beside "Bag".
 */
export function Navbar({ pathname, bagCount }: { pathname: string | null; bagCount?: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeLabel, setActiveLabel] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isActive = (href: string) => {
    if (!pathname) return false;
    const path = href.split(/[?#]/)[0];
    return pathname === path || pathname.startsWith(`${path}/`);
  };
  const activeLink = NAV_LINKS.find((link) => link.label === activeLabel);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus when the route changes. Done during render (React's "adjust
  // state on prop change" pattern) so a stale open menu never paints.
  const [menuPathname, setMenuPathname] = useState(pathname);
  if (menuPathname !== pathname) {
    setMenuPathname(pathname);
    setActiveLabel(null);
    setMobileOpen(false);
  }

  // Keep the page still behind the mobile menu so swipes scroll the menu.
  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileOpen]);

  // Escape closes whichever menu is open.
  useEffect(() => {
    if (!activeLabel && !mobileOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setActiveLabel(null);
      setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeLabel, mobileOpen]);

  useEffect(
    () => () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    },
    [],
  );

  const openMenu = (label: string) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setActiveLabel(label);
  };

  const scheduleClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setActiveLabel(null), 120);
  };

  return (
    <header
      className={`sticky top-0 z-50 bg-cream/95 backdrop-blur-md transition-shadow duration-300 ${
        scrolled ? "shadow-[0_1px_0_0_rgba(28,22,20,0.08)]" : ""
      }`}
      onMouseLeave={scheduleClose}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3 md:py-4 lg:px-10">
        <BrandMark />

        <nav
          className="hidden items-center gap-1 md:flex"
          aria-label="Main navigation"
        >
          {NAV_LINKS.map((link) => (
            <div key={link.href} onMouseEnter={() => openMenu(link.label)}>
              <Link
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={`rounded-full px-4 py-2 text-[15px] font-medium transition-colors duration-200 ${
                  isActive(link.href) || activeLabel === link.label
                    ? "bg-primary-700 text-white"
                    : "text-typography hover:bg-primary-200/60"
                }`}
              >
                {link.label}
              </Link>
            </div>
          ))}
        </nav>

        <div
          className="hidden items-center gap-2 md:flex"
          onMouseEnter={scheduleClose}
        >
          <Link
            href="/account"
            aria-label="Your account"
            aria-current={isActive("/account") ? "page" : undefined}
            className="flex h-10 w-10 items-center justify-center rounded-full text-typography transition-colors duration-200 hover:bg-primary-200/60"
          >
            <User size={19} strokeWidth={1.75} aria-hidden="true" />
          </Link>
          <Link
            href="/cart"
            aria-current={isActive("/cart") ? "page" : undefined}
            className="inline-flex items-center gap-2 rounded-full border border-primary-700 px-5 py-2.5 text-[13.5px] font-semibold text-primary-700 transition-colors duration-200 hover:bg-primary-700 hover:text-white"
          >
            <ShoppingBag size={16} strokeWidth={1.75} aria-hidden="true" />
            Bag
            {bagCount}
          </Link>
        </div>

        <div className="flex items-center gap-1 md:hidden">
          <Link
            href="/cart"
            className="relative flex h-10 w-10 items-center justify-center rounded-full text-typography"
          >
            <ShoppingBag size={21} strokeWidth={1.75} aria-hidden="true" />
            <span className="sr-only">Shopping bag</span>
            <span className="absolute -right-1 -top-0.5">{bagCount}</span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            className="flex h-10 w-10 items-center justify-center rounded-full text-typography"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Desktop mega menu */}
      <div
        className={`absolute inset-x-0 top-full hidden overflow-hidden border-t border-primary-100 bg-cream shadow-[0_18px_34px_rgba(28,22,20,0.08)] transition-opacity duration-200 ease-out md:block ${
          activeLink ? "visible opacity-100" : "invisible opacity-0"
        }`}
        onMouseEnter={() => activeLink && openMenu(activeLink.label)}
      >
        {activeLink && (
          <MegaMenuContent key={activeLink.label} link={activeLink} />
        )}
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        // The header is sticky, so cap the menu at the viewport below the
        // header bar and let it scroll on its own.
        <div
          id="mobile-menu"
          className="max-h-[calc(100dvh-4.5rem)] overflow-y-auto overscroll-contain border-t border-primary-100 bg-cream px-6 pb-8 md:hidden"
        >
          <nav className="flex flex-col gap-1 pt-4" aria-label="Main navigation">
            {NAV_LINKS.map((link) => (
              <div key={link.href} className="flex flex-col gap-1">
                <Link
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  className={`rounded-xl px-3 py-2.5 text-base font-medium transition-colors ${
                    isActive(link.href)
                      ? "bg-primary-700 text-white"
                      : "text-typography hover:bg-primary-200/60"
                  }`}
                >
                  {link.label}
                </Link>
                <div className="ml-3 flex flex-col gap-1 border-l border-primary-100 pl-3">
                  {link.children.map((child) => (
                    <Link
                      key={child.href}
                      href={child.href}
                      onClick={() => setMobileOpen(false)}
                      className="py-1.5 text-sm text-primary-700 transition-colors hover:text-accent-700"
                    >
                      {child.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Link
                href="/account"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-primary-700 px-5 py-3 text-sm font-semibold text-primary-700"
              >
                <User size={16} strokeWidth={1.75} aria-hidden="true" />
                Account
              </Link>
              <Link
                href="/cart"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary-700 px-5 py-3 text-sm font-semibold text-white"
              >
                <ShoppingBag size={16} strokeWidth={1.75} aria-hidden="true" />
                Bag
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

function MegaMenuContent({ link }: { link: NavLink }) {
  // Remounted for each link (keyed by label), so `entered` starts false and
  // flips a frame later: the panel animates in on every hover.
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div
      className={`mx-auto grid max-w-7xl gap-10 px-6 py-10 transition-all duration-300 ease-out motion-reduce:transition-none lg:grid-cols-[1fr_2fr_0.85fr] lg:px-10 ${
        entered
          ? "translate-y-0 scale-100 opacity-100"
          : "-translate-y-3 scale-[0.98] opacity-0"
      }`}
    >
      <div className="flex flex-col justify-between lg:border-r lg:border-primary-100 lg:pr-10">
        <div>
          <p className="font-accent text-base italic text-accent-700">
            {link.eyebrow}
          </p>
          <p className="mt-2 max-w-xs font-display text-[26px] font-semibold leading-tight tracking-tight text-primary-950">
            {link.feature}
          </p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-primary-700">
            {link.description}
          </p>
        </div>
        <Link
          href={link.href}
          className="group mt-8 inline-flex w-fit items-center gap-2 text-sm font-semibold text-primary-950 transition-colors hover:text-accent-700"
        >
          Explore {link.label}
          <span
            aria-hidden="true"
            className="transition-transform duration-200 group-hover:translate-x-1"
          >
            &rarr;
          </span>
        </Link>
      </div>

      <nav aria-label={`${link.label} menu`} className="grid gap-3 sm:grid-cols-2">
        {link.children.map((child) => (
          <Link
            key={child.href}
            href={child.href}
            className="flex min-h-[88px] flex-col justify-end rounded-2xl border border-primary-100 bg-white/60 p-4 transition-colors duration-200 hover:border-accent-300 hover:bg-primary-50"
          >
            <span className="text-sm font-semibold text-typography">
              {child.label}
            </span>
            <span className="mt-1 text-xs text-primary-600">
              {child.description}
            </span>
          </Link>
        ))}
      </nav>

      <div className="luxe-backdrop relative isolate hidden min-h-[176px] flex-col justify-end overflow-hidden rounded-2xl p-6 text-white lg:flex">
        <div
          aria-hidden="true"
          className="luxe-grain pointer-events-none absolute inset-0 -z-10"
        />
        <span className="font-accent text-4xl italic leading-none text-accent-300">
          {link.word}
        </span>
        <span className="mt-3 text-xs leading-relaxed text-primary-200">
          Lasting freshness for the spaces you live in, every day.
        </span>
      </div>
    </div>
  );
}
