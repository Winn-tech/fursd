import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { ContactForm } from "@/components/contact/contact-form";
import { RichText } from "@/components/info/rich-text";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Write to FURSD about an order, a scent or a story you'd like to read in the Journal.",
  alternates: { canonical: "/contact" },
};

const SHORTCUTS = [
  { href: "/shipping-returns", label: "Delivery, returns and refunds" },
  { href: "/about#faq", label: "Questions and answers" },
  { href: "/discover#finder", label: "Help choosing a scent" },
];

/** A letter to FURSD, beside the answers that may save writing one. */
export default function ContactPage() {
  return (
    <main className="relative isolate flex-1 overflow-hidden bg-primary-200">
      <div aria-hidden="true" className="linen-texture absolute inset-0 -z-10" />
      <div className="mx-auto grid max-w-6xl gap-12 px-6 py-12 lg:grid-cols-12 lg:gap-16 lg:px-10 lg:py-20">
        <div className="lg:col-span-5">
          <h1 className="text-4xl font-extralight leading-[1.05] tracking-[-0.04em] text-typography sm:text-5xl lg:text-6xl">
            Write to us
          </h1>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-typography/85">
            About an order, a scent you’re unsure of, or a room you’d like us to write about.
          </p>

          <dl className="mt-9 space-y-5 text-base text-typography/85">
            <div>
              <dt className="text-sm font-semibold text-typography">Email</dt>
              <dd className="mt-1">
                <RichText>{"{email}"}</RichText>
              </dd>
            </div>
            <div>
              <dt className="text-sm font-semibold text-typography">When we’ll reply</dt>
              <dd className="mt-1">
                <RichText>{"Within {replyTime}"}</RichText>
              </dd>
            </div>
          </dl>

          <h2 className="mt-10 text-sm font-semibold text-typography">You may find it here</h2>
          <ul className="mt-2 max-w-md border-t border-primary-700/20">
            {SHORTCUTS.map(({ href, label }) => (
              <li key={href} className="border-b border-primary-700/20">
                <Link
                  href={href}
                  className="group flex items-center justify-between gap-4 py-3.5 text-base text-typography transition-colors hover:text-primary-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
                >
                  {label}
                  <ArrowUpRight
                    aria-hidden="true"
                    className="size-4 shrink-0 text-primary-700 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-7">
          <section
            aria-label="Send us a message"
            className="rounded-[1.75rem] bg-[#fbf8f2] p-6 shadow-[0_30px_60px_-30px_rgb(48_37_28/0.4)] sm:p-10"
          >
            <ContactForm />
          </section>
        </div>
      </div>
    </main>
  );
}
