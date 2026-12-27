"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";

import { FAQ_TAG } from "../faq/get-questions";
import { QuestionInputSchema } from "../faq/schema";
import { deleteQuestionEntry, moveQuestionEntry, saveQuestionEntry } from "./faq-store";
import { firstErrors, invalid, type FormState } from "./form-state";
import { requireAdmin } from "./session";

export async function saveQuestion(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = QuestionInputSchema.safeParse({
    question: formData.get("question") ?? "",
    answer: String(formData.get("answer") ?? "").replace(/\r\n/g, "\n"),
    places: formData.getAll("places"),
  });
  if (!parsed.success) return invalid(firstErrors(parsed.error));

  const id = String(formData.get("id") ?? "") || undefined;
  if (!(await saveQuestionEntry(parsed.data, id))) return { error: "This question no longer exists." };
  updateTag(FAQ_TAG);
  redirect("/admin/faq?saved=1");
}

export async function moveQuestion(id: string, step: -1 | 1) {
  await requireAdmin();
  await moveQuestionEntry(String(id), step === -1 ? -1 : 1);
  updateTag(FAQ_TAG);
}

export async function deleteQuestion(id: string) {
  await requireAdmin();
  await deleteQuestionEntry(String(id));
  updateTag(FAQ_TAG);
  redirect("/admin/faq?deleted=1");
}
