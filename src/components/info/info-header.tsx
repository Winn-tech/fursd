import type { InfoPage } from "@/lib/info/pages";
import { isDraft } from "@/lib/info/pages";

import { RichText } from "./rich-text";

/** Opening shared by the help and legal pages, with a notice while a page is a draft. */
export function InfoHeader({ page }: { page: InfoPage }) {
  return (
    <header className="relative isolate overflow-hidden bg-cream">
      <div aria-hidden="true" className="linen-texture absolute inset-0 -z-10" />
      <div className="mx-auto max-w-6xl px-6 pb-12 pt-12 lg:px-10 lg:pb-16 lg:pt-20">
        <h1 className="text-balance text-4xl font-extralight leading-[1.05] tracking-[-0.04em] text-typography sm:text-5xl lg:text-6xl">
          {page.title}
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-typography/80">
          <RichText>{page.intro}</RichText>
        </p>
        {isDraft(page) && (
          <p role="note" className="mt-7 max-w-xl rounded-xl bg-[#fbecc8] px-4 py-3 text-sm leading-relaxed text-typography">
            <strong className="font-semibold">Draft.</strong> FURSD is still confirming this page, so its details may change.
          </p>
        )}
      </div>
    </header>
  );
}
