import type { QuestionInput } from "./schema";

/** Starting questions until a store is connected. Figures stay on the pages that own them. */
export const SAMPLE_QUESTIONS: QuestionInput[] = [
  {
    question: "What is a fragrance bag?",
    answer:
      "A small fabric bag filled with fragrance beads that release their scent slowly. There’s no flame, plug or spray. You hang it, tuck it away or set it down, and it does the rest.",
    places: ["home", "about"],
  },
  {
    question: "How long does the scent last?",
    answer:
      "It depends on the space. Closed places such as drawers hold scent for longer, while heat, sun and moving air make it fade faster. Our tips on [making scent last](/discover#care) will help.",
    places: ["home", "about"],
  },
  {
    question: "Which scent should I choose?",
    answer:
      "Our [scent finder](/discover#finder) suggests a few bags after a few quick questions. You can also [browse by scent family](/discover#families).",
    places: ["home"],
  },
  {
    question: "Where can I put one?",
    answer:
      "In a closet, drawer, dresser or car, or anywhere at home that could use a little freshness. Our [placement guide](/discover#how-to-use) shows the best spot in each.",
    places: ["home"],
  },
  {
    question: "What are the scents made of?",
    answer:
      "Every bag’s page lists its scent notes. If you need to know about a particular ingredient, [ask us](/contact) before you buy.",
    places: ["about"],
  },
  {
    question: "How do I refresh the scent?",
    answer: "Give the bag a gentle squeeze. If that no longer brings the scent back, it’s time for a new one.",
    places: ["about"],
  },
  {
    question: "Can it touch my clothes?",
    answer:
      "Hang it beside your clothes or tuck it between folded items. Avoid resting it directly on silk or other delicate fabrics, which could mark.",
    places: ["about"],
  },
  {
    question: "Is it safe around children and pets?",
    answer:
      "Keep bags out of reach of both. The contents must not be eaten. If a child or pet swallows any, call a doctor, poison control or a vet straight away.\n\nIf anyone at home has allergies or asthma, ask a doctor first.",
    places: ["home", "about"],
  },
  {
    question: "How long will my order take, and can I return it?",
    answer: "Our [Shipping & returns](/shipping-returns) page has the current delivery times and explains how returns work.",
    places: ["home"],
  },
  {
    question: "How do I track my order?",
    answer: "Open the link in your order confirmation email. Tracking appears there once your parcel is on its way.",
    places: [],
  },
];
