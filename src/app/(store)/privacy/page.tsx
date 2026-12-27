import { DocumentPage, infoMetadata } from "@/components/info/document-page";
import { PRIVACY } from "@/lib/info/pages";

export const metadata = infoMetadata(PRIVACY, "/privacy");

/** The wording is in src/lib/info/pages.ts; business details are in details.ts. */
export default function PrivacyPage() {
  return <DocumentPage page={PRIVACY} />;
}
