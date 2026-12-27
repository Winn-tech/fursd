"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";

import { JOURNAL_TAG } from "../journal/get-articles";
import { JournalCategoryInputSchema } from "../journal/schema";
import { firstErrors, invalid, type FormState } from "./form-state";
import { isInSiteMenu, readStoryForm } from "./journal-schema";
import {
  deleteAdminStory,
  deleteCategoryEntry,
  getAdminStory,
  getCategory,
  isStoryHandleTaken,
  moveCategoryEntry,
  saveAdminStory,
  saveCategoryEntry,
} from "./journal-store";
import { shortId } from "./product-schema";
import { requireAdmin } from "./session";

const CATEGORIES_PATH = "/admin/journal/categories";

function refreshJournal() {
  // Once stories are written to Shopify, this refreshes the storefront too.
  revalidateTag(JOURNAL_TAG, "max");
  revalidatePath("/admin", "layout");
}

export async function saveStory(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();

  const idField = formData.get("id");
  const id = typeof idField === "string" && idField ? idField : undefined;
  if (id && !(await getAdminStory(id))) return { error: "This story no longer exists." };

  const parsed = readStoryForm(formData);
  if (!parsed.success) return invalid(firstErrors(parsed.error));
  const { handle, categoryHandle } = parsed.data;
  if (await isStoryHandleTaken(handle, id)) return invalid({ handle: "Another story already uses this web address." });
  if (categoryHandle && !(await getCategory(categoryHandle))) {
    return invalid({ categoryHandle: "This category no longer exists. Choose another." });
  }

  const story = await saveAdminStory(parsed.data, id);
  refreshJournal();
  redirect(`/admin/journal/${shortId(story.id)}?${id ? "saved" : "created"}=1`);
}

export async function deleteStory(id: string) {
  await requireAdmin();
  await deleteAdminStory(String(id));
  refreshJournal();
  redirect("/admin/journal?deleted=1");
}

export async function saveCategory(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();

  // An existing category keeps its handle: stories and links point to it.
  const editing = String(formData.get("editing") ?? "");
  if (editing && !(await getCategory(editing))) return { error: "This category no longer exists." };

  const parsed = JournalCategoryInputSchema.safeParse({
    title: formData.get("title") ?? "",
    description: formData.get("description") ?? "",
    handle: editing || undefined,
  });
  if (!parsed.success) {
    const errors = firstErrors(parsed.error);
    // The form has no handle field, so a title without letters is reported on the title.
    return invalid(errors.handle ? { title: "Use at least one letter or number.", ...errors } : errors);
  }
  if (!editing && (await getCategory(parsed.data.handle))) {
    return invalid({ title: "There is already a category with this name." });
  }

  await saveCategoryEntry(parsed.data);
  refreshJournal();
  redirect(`${CATEGORIES_PATH}?saved=1`);
}

export async function moveCategory(handle: string, step: -1 | 1) {
  await requireAdmin();
  await moveCategoryEntry(String(handle), step === -1 ? -1 : 1);
  refreshJournal();
}

export async function deleteCategory(handle: string) {
  await requireAdmin();
  if (isInSiteMenu(handle)) return;
  await deleteCategoryEntry(String(handle));
  refreshJournal();
  redirect(`${CATEGORIES_PATH}?deleted=1`);
}
