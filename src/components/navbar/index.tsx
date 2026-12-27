import { Suspense } from "react";

import { BagCount } from "@/components/cart/bag-count";

import { Navbar, NavbarWithPathname } from "./navbar";

/**
 * Reading the URL is request data under Cache Components, so the live header
 * sits in <Suspense>. The fallback is the same header without an active link,
 * which keeps every page's prerendered shell complete. The bag's count reads
 * a cookie, so it streams in on its own.
 */
export function SiteHeader() {
  const bagCount = (
    <Suspense>
      <BagCount />
    </Suspense>
  );

  return (
    <Suspense fallback={<Navbar pathname={null} />}>
      <NavbarWithPathname bagCount={bagCount} />
    </Suspense>
  );
}
