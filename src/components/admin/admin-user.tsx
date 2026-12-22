import { LogOut } from "lucide-react";

import { logout } from "@/lib/admin/auth-actions";
import { getAdmin } from "@/lib/admin/session";

/** Who is signed in, with a sign-out button. Streams in after the shell. */
export async function AdminUser() {
  const admin = await getAdmin();
  if (!admin) return null;

  return (
    <div className="flex items-center justify-between gap-3 lg:flex-col lg:items-stretch">
      <p className="hidden truncate text-xs text-cream/60 lg:block" title={admin.email}>
        {admin.email}
      </p>
      <form action={logout}>
        <button
          type="submit"
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-cream/70 transition hover:bg-white/5 hover:text-cream focus-visible:outline-2 focus-visible:outline-accent-400"
        >
          <LogOut aria-hidden="true" className="size-4" />
          Sign out
        </button>
      </form>
    </div>
  );
}
