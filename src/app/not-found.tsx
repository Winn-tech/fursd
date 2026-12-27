import type { Metadata } from "next";

import { NotFoundPage } from "@/components/not-found/not-found-page";
import { StoreFrame } from "@/components/store-frame";

export const metadata: Metadata = { title: "Page not found" };

/** Any address that matches no page. It sits outside the store's layout, so it brings the frame. */
export default function NotFound() {
  return (
    <StoreFrame>
      <NotFoundPage />
    </StoreFrame>
  );
}
