import type { ScentFamily } from "@/lib/shopify/schema";

/**
 * A soft backdrop for each scent family, used behind product art. Kept pale
 * so dark text and the bronze ribbon stay readable on every one.
 */
export const SCENT_TONES: Record<ScentFamily | "default", { from: string; to: string }> = {
  Woody: { from: "#f2e8d8", to: "#e3d2b6" },
  Herbal: { from: "#eceadc", to: "#d9d9c3" },
  Amber: { from: "#f4e6cf", to: "#e6cba3" },
  Fresh: { from: "#f1f2ee", to: "#dfe2db" },
  Floral: { from: "#f5e8e2", to: "#e9d3c8" },
  Citrus: { from: "#f6eed6", to: "#ebdcad" },
  default: { from: "#f1e9dd", to: "#e9ddc9" },
};

export function scentTone(family: ScentFamily | null) {
  return SCENT_TONES[family ?? "default"];
}
