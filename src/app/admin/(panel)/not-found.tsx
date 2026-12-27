import Link from "next/link";

import { primaryButton } from "@/components/admin/form-parts";

/** An order, product or story that isn't in the admin. */
export default function AdminNotFound() {
  return (
    <div className="rounded-2xl border border-primary-700/10 bg-white px-6 py-16 text-center">
      <h1 className="text-xl font-semibold tracking-[-0.02em] text-typography">We can’t find that</h1>
      <p className="mx-auto mb-6 mt-2 max-w-sm text-sm leading-relaxed text-typography/70">
        It may have been deleted, or the address may be wrong.
      </p>
      <Link href="/admin" className={primaryButton}>
        Back to the dashboard
      </Link>
    </div>
  );
}
