import { getCatalogue } from "@/lib/shopify/client";

import { ScentFinderClient } from "./scent-finder-client";

/**
 * "Find your scent": loads the catalogue from Shopify on the server and hands
 * it to the interactive finder. Long text the finder never shows is dropped
 * to keep the page light. Hidden if the catalogue can't be loaded.
 */
export async function ScentFinder() {
  const catalogue = await getCatalogue();
  if (!catalogue || catalogue.length === 0) return null;

  const products = catalogue.map((product) => ({ ...product, description: "", descriptionHtml: "" }));
  return <ScentFinderClient catalogue={products} />;
}
