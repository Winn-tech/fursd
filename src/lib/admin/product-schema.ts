import { z } from "zod";

import { BADGES, SCENT_FAMILIES, SPACES } from "../shopify/schema";

/**
 * The product as the admin edits it. Mirrors what will be written to Shopify:
 * core fields, the fursd.* fragrance metafields, a badge tag and the packs
 * (variants) with price and stock.
 */
export const PRODUCT_STATUSES = ["active", "draft"] as const;
export const STATUS_LABELS = { active: "Live", draft: "Draft" } as const;
export const MAX_PACKS = 6;
export const MAX_NOTES = 8;
export const LOW_STOCK = 5;

const optionalChoice = <T extends readonly [string, ...string[]]>(values: T) =>
  z.preprocess((v) => (v === "" || v == null ? null : v), z.enum(values).nullable());

export const PackInputSchema = z.object({
  id: z.string().regex(/^(gid:\/\/shopify\/ProductVariant\/\d+)?$/).optional(),
  title: z.string().trim().min(1, "Name every pack.").max(60),
  price: z
    .string()
    .trim()
    .regex(/^\d{1,5}(\.\d{1,2})?$/, "Prices are numbers like 18 or 18.50."),
  stock: z.coerce.number().int("Stock is a whole number.").min(0, "Stock can't be negative.").max(100000),
});

export const ProductInputSchema = z.object({
  title: z.string().trim().min(1, "Give the bag a name.").max(120),
  handle: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase words joined by hyphens, like cedar-and-linen."),
  description: z.string().trim().max(5000),
  status: z.enum(PRODUCT_STATUSES),
  scentFamily: optionalChoice(SCENT_FAMILIES),
  notes: z
    .string()
    .transform((s) => [...new Set(s.split(",").map((n) => n.trim()).filter(Boolean))])
    .pipe(z.array(z.string().max(40, "Keep each note short.")).max(MAX_NOTES, `Up to ${MAX_NOTES} notes.`)),
  spaces: z.array(z.enum(SPACES)),
  longevity: z.string().trim().max(60).transform((s) => s || null),
  badge: optionalChoice(BADGES),
  packs: z.array(PackInputSchema).min(1, "Add at least one pack.").max(MAX_PACKS),
});
export type ProductInput = z.infer<typeof ProductInputSchema>;

export type AdminPack = { id: string; title: string; price: string; stock: number };
export type AdminProduct = Omit<ProductInput, "packs"> & {
  id: string;
  packs: AdminPack[];
  imageUrl: string | null;
  updatedAt: string;
};

/** "gid://shopify/Product/12" -> "12", for short admin URLs. */
export function shortId(gid: string) {
  return gid.split("/").pop() ?? gid;
}

/** Reads the editor form. Packs arrive as parallel lists of fields. */
export function readProductForm(formData: FormData) {
  const all = (name: string) => formData.getAll(name).map(String);
  const titles = all("packTitle");
  const ids = all("packId");
  const prices = all("packPrice");
  const stocks = all("packStock");
  return ProductInputSchema.safeParse({
    title: formData.get("title") ?? "",
    handle: formData.get("handle") ?? "",
    description: formData.get("description") ?? "",
    status: formData.get("status"),
    scentFamily: formData.get("scentFamily"),
    notes: formData.get("notes") ?? "",
    spaces: all("spaces"),
    longevity: formData.get("longevity") ?? "",
    badge: formData.get("badge"),
    packs: titles.map((title, i) => ({
      id: ids[i] || undefined,
      title,
      price: prices[i] ?? "",
      stock: stocks[i] ?? "",
    })),
  });
}
