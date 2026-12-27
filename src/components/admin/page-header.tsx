import type { ReactNode } from "react";

export function PageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-typography">{title}</h1>
        {description && <div className="mt-1 text-sm text-typography/65">{description}</div>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

const DUMMY_DATA_NOTES = {
  all: "These are sample products and orders. Changes last until the server restarts; real data appears once Shopify is connected.",
  orders:
    "These are sample orders with invented customers. Changes last until the server restarts; real orders appear once Shopify is connected.",
  products:
    "These are sample products. Changes last until the server restarts and don’t reach the storefront until Shopify is connected.",
  journal:
    "These are sample stories. Changes last until the server restarts and don’t reach the storefront until Shopify is connected, so keep a copy of anything you write.",
  live: "There’s no store connected yet. Changes show on the site straight away, but last only until the server restarts, so keep a copy.",
};

/** Says plainly that the admin is showing dummy data. */
export function DummyDataNote({ subject = "products" }: { subject?: keyof typeof DUMMY_DATA_NOTES }) {
  return (
    <p className="rounded-xl border border-dashed border-primary-700/25 bg-primary-50 px-4 py-2.5 text-xs text-typography/70">
      <span className="font-semibold text-typography">Demo data.</span> {DUMMY_DATA_NOTES[subject]}
    </p>
  );
}
