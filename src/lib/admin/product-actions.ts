"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";

import { PRODUCTS_TAG } from "../shopify/client";
import { getAdminProduct, isHandleTaken, saveAdminProduct } from "./products-store";
import { readProductForm, shortId } from "./product-schema";
import { requireAdmin } from "./session";

export type SaveProductState = {
  error?: string;
  fieldErrors?: Record<string, string>;
};

export async function saveProduct(_previous: SaveProductState, formData: FormData): Promise<SaveProductState> {
  await requireAdmin();

  const idField = formData.get("id");
  const id = typeof idField === "string" && idField ? idField : undefined;
  if (id && !(await getAdminProduct(id))) return { error: "This product no longer exists." };

  const parsed = readProductForm(formData);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] ??= issue.message;
    }
    return { error: "Some fields need attention.", fieldErrors };
  }
  if (await isHandleTaken(parsed.data.handle, id)) {
    return { error: "Some fields need attention.", fieldErrors: { handle: "Another bag already uses this web address." } };
  }

  const product = await saveAdminProduct(parsed.data, id);
  // Once products are written to Shopify, this refreshes the storefront too.
  revalidateTag(PRODUCTS_TAG, "max");
  revalidatePath("/admin", "layout");
  // Redirecting re-renders the page with the saved values (and new pack ids).
  redirect(`/admin/products/${shortId(product.id)}?${id ? "saved" : "created"}=1`);
}
