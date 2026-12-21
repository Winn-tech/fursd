/**
 * Placeholder catalogue in the exact Storefront API response shape, used until
 * a Shopify store is connected. Names, scents, prices and badges are
 * placeholders. There are deliberately no photos (cards show the illustrated
 * bag) and no ratings: reviews must only ever come from real customers.
 */

type MockPack = { label: string; price: string; available?: boolean };

type MockSpec = {
  id: number;
  handle: string;
  title: string;
  description: string;
  scentFamily: string;
  notes: string;
  /** Shopify list format: a JSON array string. */
  spaces: string[];
  packs: MockPack[];
  /** Card badge, set in Shopify as a product tag. */
  badge?: string;
};

function buildProduct(spec: MockSpec) {
  const variants = spec.packs.map((pack, i) => ({
    id: `gid://shopify/ProductVariant/${spec.id * 10 + i}`,
    title: pack.label,
    availableForSale: pack.available ?? true,
    price: { amount: pack.price, currencyCode: "USD" },
    selectedOptions: [{ name: "Pack", value: pack.label }],
    image: null,
  }));
  const minPrice = variants.reduce((min, v) =>
    Number(v.price.amount) < Number(min.price.amount) ? v : min,
  ).price;

  return {
    id: `gid://shopify/Product/${spec.id}`,
    handle: spec.handle,
    title: spec.title,
    description: spec.description,
    descriptionHtml: `<p>${spec.description}</p>`,
    vendor: "FURSD",
    productType: "Fragrance Bag",
    tags: [spec.scentFamily, ...(spec.badge ? [spec.badge] : [])],
    availableForSale: variants.some((v) => v.availableForSale),
    priceRange: { minVariantPrice: minPrice },
    featuredImage: null,
    images: { nodes: [] },
    options: [{ name: "Pack", values: variants.map((v) => v.title) }],
    variants: { nodes: variants },
    fragranceMetafields: [
      { key: "scent_family", value: spec.scentFamily },
      { key: "scent_notes", value: spec.notes },
      { key: "spaces", value: JSON.stringify(spec.spaces) },
      // Longevity left empty: only FURSD can state how long a bag lasts.
      null,
    ],
    reviewMetafields: [null, null],
  };
}

const SINGLE_AND_SET = (single: string, set: string): MockPack[] => [
  { label: "Single bag", price: single },
  { label: "Set of 3", price: set },
];

export const MOCK_PRODUCTS: unknown[] = [
  buildProduct({
    id: 101,
    handle: "cedar-and-linen",
    title: "Cedar & Linen",
    description: "Clean cotton and soft cedarwood, made for wardrobes and folded linens.",
    scentFamily: "Woody",
    notes: "Cedarwood, Fresh Linen, White Musk",
    spaces: ["Closets", "Drawers"],
    packs: SINGLE_AND_SET("18.00", "48.00"),
    badge: "Bestseller",
  }),
  buildProduct({
    id: 102,
    handle: "lavender-dusk",
    title: "Lavender Dusk",
    description: "Calming lavender with a soft herbal finish for drawers and dressers.",
    scentFamily: "Herbal",
    notes: "Lavender, Chamomile, Sage",
    spaces: ["Drawers", "Dressers", "Every room"],
    packs: SINGLE_AND_SET("16.00", "42.00"),
    badge: "Bestseller",
  }),
  buildProduct({
    id: 103,
    handle: "vanilla-amber",
    title: "Vanilla Amber",
    description: "Warm vanilla and amber for the car and every corner of the home.",
    scentFamily: "Amber",
    notes: "Vanilla, Amber, Tonka Bean",
    spaces: ["Cars", "Every room"],
    packs: [
      { label: "Single bag", price: "18.00" },
      { label: "Set of 3", price: "48.00", available: false },
    ],
  }),
  buildProduct({
    id: 104,
    handle: "fresh-cotton",
    title: "Fresh Cotton",
    description: "Sun-dried cotton and a breath of air for closets and linen cupboards.",
    scentFamily: "Fresh",
    notes: "Cotton Flower, Ozone, Soft Musk",
    spaces: ["Closets", "Every room"],
    packs: SINGLE_AND_SET("16.00", "42.00"),
    badge: "New",
  }),
  buildProduct({
    id: 105,
    handle: "rose-petal",
    title: "Rose Petal",
    description: "Soft rose and peony that leaves dressers and drawers gently floral.",
    scentFamily: "Floral",
    notes: "Rose, Peony, Pink Pepper",
    spaces: ["Dressers", "Drawers"],
    packs: SINGLE_AND_SET("18.00", "48.00"),
  }),
  buildProduct({
    id: 106,
    handle: "citrus-grove",
    title: "Citrus Grove",
    description: "Bright bergamot and orange blossom to lift the car and entryway.",
    scentFamily: "Citrus",
    notes: "Bergamot, Orange Blossom, Petitgrain",
    spaces: ["Cars", "Every room"],
    packs: [{ label: "Car bag", price: "14.00" }],
    badge: "New scent",
  }),
  buildProduct({
    id: 107,
    handle: "sandalwood-haze",
    title: "Sandalwood Haze",
    description: "Creamy sandalwood and smoked vanilla for a slow, cosy evening scent.",
    scentFamily: "Woody",
    notes: "Sandalwood, Smoked Vanilla, Cardamom",
    spaces: ["Closets", "Every room"],
    packs: SINGLE_AND_SET("20.00", "54.00"),
    badge: "Limited edition",
  }),
  buildProduct({
    id: 108,
    handle: "white-tea-and-fig",
    title: "White Tea & Fig",
    description: "Delicate white tea and green fig, quietly fresh in any drawer.",
    scentFamily: "Fresh",
    notes: "White Tea, Green Fig, Bamboo",
    spaces: ["Drawers", "Dressers"],
    packs: SINGLE_AND_SET("16.00", "42.00"),
  }),
];
