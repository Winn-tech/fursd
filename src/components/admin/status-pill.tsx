import { STATUS_LABELS, type AdminProduct } from "@/lib/admin/product-schema";

export function StatusPill({ status }: { status: AdminProduct["status"] }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ${
        status === "active" ? "bg-[#e7efe0] text-[#3f5a2c]" : "bg-primary-100 text-typography/70"
      }`}
    >
      <span aria-hidden="true" className={`size-1.5 rounded-full ${status === "active" ? "bg-[#5d8a3e]" : "bg-typography/40"}`} />
      {STATUS_LABELS[status]}
    </span>
  );
}

export function StockText({ stock, low }: { stock: number; low: number }) {
  if (stock === 0) return <span className="font-medium text-[#9a3b2a]">Sold out</span>;
  if (stock <= low) return <span className="font-medium text-[#9a6a1a]">{stock} left</span>;
  return <span className="tabular-nums">{stock} in stock</span>;
}
