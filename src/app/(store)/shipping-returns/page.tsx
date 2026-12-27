import { DocumentPage, infoMetadata } from "@/components/info/document-page";
import { SHIPPING_RETURNS } from "@/lib/info/pages";

export const metadata = infoMetadata(SHIPPING_RETURNS, "/shipping-returns");

/** The wording is in src/lib/info/pages.ts; business details are in details.ts. */
export default function ShippingReturnsPage() {
  return <DocumentPage page={SHIPPING_RETURNS} />;
}
