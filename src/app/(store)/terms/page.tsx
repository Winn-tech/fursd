import { DocumentPage, infoMetadata } from "@/components/info/document-page";
import { TERMS } from "@/lib/info/pages";

export const metadata = infoMetadata(TERMS, "/terms");

/** The wording is in src/lib/info/pages.ts; business details are in details.ts. */
export default function TermsPage() {
  return <DocumentPage page={TERMS} />;
}
