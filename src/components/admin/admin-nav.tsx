"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Boxes, CircleQuestionMark, LayoutDashboard, Megaphone, Package, ReceiptText } from "lucide-react";

const LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/orders", label: "Orders", icon: ReceiptText },
  { href: "/admin/journal", label: "Journal", icon: BookOpen },
  { href: "/admin/faq", label: "FAQ", icon: CircleQuestionMark },
  { href: "/admin/announcement", label: "Announcement bar", icon: Megaphone },
] as const;

const SOON = [
  { label: "Stock", icon: Boxes },
] as const;

/** Admin sections. Built ones link; upcoming ones are listed but inactive. */
export function AdminNav() {
  return <AdminNavLinks pathname={usePathname()} />;
}

/** The links without the current page marked: the static shell before the path is known. */
export function AdminNavLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label="Admin" className="flex gap-1 overflow-x-auto lg:flex-col">
      {LINKS.map(({ href, label, icon: Icon, ...rest }) => {
        const active = pathname !== null && ("exact" in rest ? pathname === href : pathname.startsWith(href));
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className="flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-cream/70 transition hover:bg-white/5 hover:text-cream aria-[current=page]:bg-white/10 aria-[current=page]:text-cream focus-visible:outline-2 focus-visible:outline-accent-400"
          >
            <Icon aria-hidden="true" className="size-4" />
            {label}
          </Link>
        );
      })}
      {SOON.map(({ label, icon: Icon }) => (
        <span
          key={label}
          className="flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-cream/35"
        >
          <Icon aria-hidden="true" className="size-4" />
          {label}
          <span className="rounded-full border border-cream/15 px-1.5 py-px text-[10px] uppercase tracking-wider">
            Soon
          </span>
        </span>
      ))}
    </nav>
  );
}
