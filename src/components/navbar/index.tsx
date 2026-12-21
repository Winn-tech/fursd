import { Suspense } from "react";

import { Navbar, NavbarWithPathname } from "./navbar";

/**
 * Reading the URL is request data under Cache Components, so the live header
 * sits in <Suspense>. The fallback is the same header without an active link,
 * which keeps every page's prerendered shell complete.
 */
export function SiteHeader() {
  return (
    <Suspense fallback={<Navbar pathname={null} />}>
      <NavbarWithPathname />
    </Suspense>
  );
}
