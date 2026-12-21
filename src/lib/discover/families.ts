import type { ScentFamily } from "../shopify/schema";

/** How each family feels. Notes, counts and spaces come from the catalogue. */
export const FAMILY_CHARACTER: Record<ScentFamily, { mood: string; text: string }> = {
  Floral: { mood: "Soft and romantic", text: "Petals and powder. Gentle enough for lingerie drawers and dressing tables." },
  Fresh: { mood: "Clean and airy", text: "Like linen just off the line. The easy choice for wardrobes and guest rooms." },
  Woody: { mood: "Grounded and warm", text: "Cedar, sandalwood and dry woods. Quietly classic among coats and knits." },
  Citrus: { mood: "Bright and lively", text: "Zest and sunshine. A lift for cars, entryways and busy rooms." },
  Amber: { mood: "Rich and cosy", text: "Vanilla, resin and warmth. Made for evenings and bedrooms." },
  Herbal: { mood: "Calm and green", text: "Lavender, chamomile and leaves. A slower, quieter kind of fresh." },
};
