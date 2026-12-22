import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { Suspense } from "react";

import { AdminNav, AdminNavLinks } from "@/components/admin/admin-nav";
import { AdminUser } from "@/components/admin/admin-user";

/** The signed-in admin frame: sidebar on desktop, top bar on phones. */
export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-1 flex-col lg:flex-row">
      <aside className="z-40 flex shrink-0 flex-col gap-4 bg-ink px-4 py-4 text-cream lg:fixed lg:inset-y-0 lg:left-0 lg:w-60 lg:gap-8 lg:py-6">
        <div className="flex items-center justify-between gap-3 px-1">
          <Link
            href="/admin"
            className="flex items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-accent-400"
          >
            <span className="grid size-8 place-items-center rounded-full bg-primary-700 text-sm font-semibold italic">F</span>
            <span className="text-sm font-semibold tracking-[0.28em]">FURSD</span>
            <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-cream/70">
              Admin
            </span>
          </Link>
          <div className="lg:hidden">
            <Suspense>
              <AdminUser />
            </Suspense>
          </div>
        </div>

        <Suspense fallback={<AdminNavLinks pathname={null} />}>
          <AdminNav />
        </Suspense>

        <div className="mt-auto hidden space-y-2 border-t border-white/10 pt-4 lg:block">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-cream/70 transition hover:bg-white/5 hover:text-cream focus-visible:outline-2 focus-visible:outline-accent-400"
          >
            <ExternalLink aria-hidden="true" className="size-4" />
            View store
          </Link>
          <Suspense>
            <AdminUser />
          </Suspense>
        </div>
      </aside>

      <main className="flex-1 lg:pl-60">
        <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 lg:py-10">{children}</div>
      </main>
    </div>
  );
}
