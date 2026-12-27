import { z } from "zod";

/**
 * Questions and answers shown on the homepage and About page. In Shopify each
 * is a metaobject entry (type below); see docs/shopify-setup.md.
 */
export const QUESTION_TYPE = "fursd_question";

export const QUESTION_MAX = 140;
export const ANSWER_MAX = 1200;

export const FAQ_PLACES = ["home", "about"] as const;
export type FaqPlace = (typeof FAQ_PLACES)[number];
export const FAQ_PLACE_LABELS: Record<FaqPlace, string> = { home: "Homepage", about: "About page" };

export const QuestionInputSchema = z.object({
  question: z.string().trim().min(1, "Write the question.").max(QUESTION_MAX),
  /** Plain text. A blank line starts a paragraph; [label](/path) is a link. */
  answer: z
    .string()
    .trim()
    .min(1, "Write the answer.")
    .max(ANSWER_MAX)
    .refine((text) => !/\]\((?!\/(?!\/))/.test(text), "Links can only go to pages on this site, like [Contact us](/contact)."),
  /** Empty hides the question. */
  places: z.array(z.enum(FAQ_PLACES)),
});
export type QuestionInput = z.infer<typeof QuestionInputSchema>;

export type Question = QuestionInput & { id: string; sortOrder: number };

const RawQuestionSchema = z.object({
  id: z.string(),
  fields: z.array(z.object({ key: z.string(), value: z.string().nullable() })),
});

/** Converts a metaobject. An incomplete entry returns null and is left out. */
export function parseQuestion(input: unknown): Question | null {
  const raw = RawQuestionSchema.safeParse(input);
  if (!raw.success) return null;
  const field = (key: string) => raw.data.fields.find((f) => f.key === key)?.value ?? "";
  const parsed = QuestionInputSchema.safeParse({
    question: field("question"),
    answer: field("answer"),
    places: FAQ_PLACES.filter((place) => field(`show_on_${place}`) === "true"),
  });
  if (!parsed.success) return null;
  const sortOrder = Number(field("sort_order") || 0);
  return { ...parsed.data, id: raw.data.id, sortOrder: Number.isInteger(sortOrder) ? sortOrder : 0 };
}

export function paragraphs(answer: string): string[] {
  return answer
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}
