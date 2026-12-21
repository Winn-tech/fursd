import type { NextRequest } from "next/server";

import { cardsFor, MAX_CHAT_CARDS } from "@/lib/chat/cards";
import { getCatalogue } from "@/lib/shopify/client";

const HANDLE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Card details for the products a chat reply recommends:
 * GET /api/chat/products?handles=cedar-and-linen,fresh-cotton
 * Everything comes from Shopify, never from the AI, so a card can't show an
 * invented price. Handles that aren't in the catalogue are left out.
 */
export async function GET(request: NextRequest) {
  const handles = [
    ...new Set(
      (request.nextUrl.searchParams.get("handles") ?? "")
        .split(",")
        .map((h) => h.trim())
        .filter((h) => HANDLE.test(h)),
    ),
  ].slice(0, MAX_CHAT_CARDS);

  if (handles.length === 0) return Response.json({ products: [] });

  const catalogue = await getCatalogue();
  if (catalogue === null) {
    return Response.json({ error: "Products are unavailable right now." }, { status: 503 });
  }
  return Response.json({ products: cardsFor(catalogue, handles) });
}
