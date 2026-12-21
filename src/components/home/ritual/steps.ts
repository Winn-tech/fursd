export type RitualStepId = "choose" | "place" | "wake" | "renew";

export type RitualStep = { id: RitualStepId; title: string; text: string };

/** How a fragrance bag is used, in order. */
export const RITUAL_STEPS: RitualStep[] = [
  {
    id: "choose",
    title: "Choose your scent",
    text: "Woody, fresh, floral or warm: pick the notes that suit the space and the season.",
  },
  {
    id: "place",
    title: "Hang or place it",
    text: "Loop it over a hanger, tuck it into a drawer or hang it from the rear-view mirror.",
  },
  {
    id: "wake",
    title: "Wake the scent",
    text: "A gentle squeeze now and then releases a fresh breath of fragrance.",
  },
  {
    id: "renew",
    title: "Renew",
    text: "When the scent softens, swap in a fresh bag and keep the space feeling new.",
  },
];
