import type { Metadata } from "next";

import { BrandMark } from "@/components/brand-mark";
import { LoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = { title: "Sign in" };

/** Fully static: the form reads the page to return to when it is submitted. */
export default function LoginPage() {
  return (
    <main className="grid min-h-dvh flex-1 lg:grid-cols-2">
      <div className="luxe-backdrop relative hidden overflow-hidden lg:block">
        <div aria-hidden="true" className="linen-texture absolute inset-0 opacity-40" />
        <div className="relative flex h-full flex-col justify-between p-12 text-cream">
          <BrandMark tone="light" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-accent-300">Studio admin</p>
            <p className="mt-4 max-w-sm text-2xl font-light leading-snug tracking-[-0.02em]">
              Products, orders and stock for <span className="font-semibold">FURSD</span>, in one quiet place.
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center bg-cream px-6 py-16">
        <div className="w-full max-w-sm">
          <div className="lg:hidden">
            <BrandMark />
          </div>
          <h1 className="mt-10 text-2xl font-semibold tracking-[-0.02em] text-typography lg:mt-0">Sign in</h1>
          <p className="mt-1 text-sm text-typography/65">For the FURSD team only.</p>
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
