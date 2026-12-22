import "server-only";

import { MOCK_PRODUCTS } from "../shopify/mock-products";
import { parseProduct } from "../shopify/schema";
import type { AdminProduct, ProductInput } from "./product-schema";

/**
 * DUMMY DATA. The admin's product store until the Shopify Admin API is
 * connected: seeded from the mock catalogue and kept in this server's memory,
 * so edits last until the server restarts. Replace these functions with Admin
 * API calls (productSet, inventorySetQuantities); their signatures stay.
 */
type Store = { products: Map<string, AdminProduct>; nextId: number };
const globalStore = globalThis as typeof globalThis & { __fursdAdminProducts?: Store };

// Stock to start with, so the screens show realistic states (low and sold out).
const SEED_STOCK = [42, 17, 3, 26, 0, 8, 55, 12, 4, 31];

function seed(): Store {
  const products = new Map<string, AdminProduct>();
  let n = 0;
  for (const raw of MOCK_PRODUCTS) {
    const p = parseProduct(raw);
    products.set(p.id, {
      id: p.id,
      title: p.title,
      handle: p.handle,
      description: p.description,
      status: "active",
      scentFamily: p.fragrance.scentFamily,
      notes: p.fragrance.notes,
      spaces: p.fragrance.spaces,
      longevity: p.fragrance.longevity,
      badge: p.badge,
      packs: p.variants.map((v) => ({
        id: v.id,
        title: v.title,
        price: v.price.amount,
        stock: v.availableForSale ? SEED_STOCK[n++ % SEED_STOCK.length] || 9 : 0,
      })),
      imageUrl: p.featuredImage?.url ?? null,
      updatedAt: new Date(Date.UTC(2026, 11, 1 + (n % 18))).toISOString(),
    });
  }
  const ids = [...products.keys()].map((id) => Number(id.split("/").pop()));
  return { products, nextId: Math.max(0, ...ids) + 1 };
}

function store(): Store {
  return (globalStore.__fursdAdminProducts ??= seed());
}

export async function listAdminProducts(): Promise<AdminProduct[]> {
  return [...store().products.values()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getAdminProduct(id: string): Promise<AdminProduct | null> {
  return store().products.get(id) ?? null;
}

export async function isHandleTaken(handle: string, exceptId?: string) {
  return [...store().products.values()].some((p) => p.handle === handle && p.id !== exceptId);
}

/** Creates (no id) or updates a product and returns it. */
export async function saveAdminProduct(input: ProductInput, id?: string): Promise<AdminProduct> {
  const s = store();
  const existing = id ? s.products.get(id) : undefined;
  if (id && !existing) throw new Error("Product not found");

  const productId = existing?.id ?? `gid://shopify/Product/${s.nextId++}`;
  const product: AdminProduct = {
    ...input,
    id: productId,
    packs: input.packs.map((pack) => ({
      id: pack.id || `gid://shopify/ProductVariant/${Number(productId.split("/").pop()) * 10 + s.nextId++}`,
      title: pack.title,
      price: Number(pack.price).toFixed(2),
      stock: pack.stock,
    })),
    imageUrl: existing?.imageUrl ?? null,
    updatedAt: new Date().toISOString(),
  };
  s.products.set(productId, product);
  return product;
}
