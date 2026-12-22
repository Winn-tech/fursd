import type { ReactNode } from "react";

export function PageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-typography">{title}</h1>
        {description && <p className="mt-1 text-sm text-typography/65">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 gap-2">{actions}</div>}
    </div>
  );
}

/** Says plainly that the admin is showing dummy data. */
export function DummyDataNote({ subject = "products" }: { subject?: "products" | "orders" | "all" }) {
  return (
    <p className="rounded-xl border border-dashed border-primary-700/25 bg-primary-50 px-4 py-2.5 text-xs text-typography/70">
      <span className="font-semibold text-typography">Demo data.</span>{" "}
      {subject === "all"
        ? "These are sample products and orders. Changes last until the server restarts; real data appears once Shopify is connected."
        : subject === "orders"
        ? "These are sample orders with invented customers. Changes last until the server restarts; real orders appear once Shopify is connected."
        : "These are sample products. Changes last until the server restarts and don’t reach the storefront until Shopify is connected."}
    </p>
  );
}
