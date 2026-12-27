"use client";

import Link from "next/link";
import { useActionState, useState } from "react";

import type { FormState } from "@/lib/admin/form-state";
import { saveCategory } from "@/lib/admin/journal-actions";
import { CATEGORY_DESCRIPTION_MAX, CATEGORY_TITLE_MAX, type JournalCategory } from "@/lib/journal/schema";

import { Field, input, primaryButton } from "./form-parts";

const INITIAL: FormState = {};

/** Add a Journal category, or edit one in its place in the list. */
export function CategoryForm({ category }: { category?: JournalCategory }) {
  const [state, action, pending] = useActionState(saveCategory, INITIAL);
  const [title, setTitle] = useState(category?.title ?? "");
  const [description, setDescription] = useState(category?.description ?? "");
  const errors = state.fieldErrors ?? {};
  const id = category ? `edit-${category.handle}` : "new-category";

  return (
    <form action={action} className="space-y-4" noValidate>
      {category && <input type="hidden" name="editing" value={category.handle} />}
      <Field id={`${id}-title`} label="Name" error={errors.title}>
        <input
          id={`${id}-title`}
          name="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={CATEGORY_TITLE_MAX}
          autoFocus={Boolean(category)}
          aria-invalid={errors.title ? true : undefined}
          aria-describedby={errors.title ? `${id}-title-error` : undefined}
          className={input}
        />
      </Field>
      <Field
        id={`${id}-description`}
        label="Description"
        hint={`Shown beneath the chapter’s name. ${description.length}/${CATEGORY_DESCRIPTION_MAX}`}
        error={errors.description}
      >
        <textarea
          id={`${id}-description`}
          name="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          maxLength={CATEGORY_DESCRIPTION_MAX}
          aria-describedby={errors.description ? `${id}-description-error` : `${id}-description-hint`}
          className={`${input} resize-y`}
        />
      </Field>
      {state.error && !state.fieldErrors && (
        <p role="alert" className="text-sm font-medium text-[#9a3b2a]">
          {state.error}
        </p>
      )}
      <div className="flex gap-2">
        <button type="submit" disabled={pending} className={primaryButton}>
          {pending ? "Saving…" : category ? "Save category" : "Add category"}
        </button>
        {category && (
          <Link
            href="/admin/journal/categories"
            className="rounded-lg px-3.5 py-2 text-sm font-medium text-typography/75 transition hover:bg-primary-100 focus-visible:outline-2 focus-visible:outline-primary-700"
          >
            Cancel
          </Link>
        )}
      </div>
    </form>
  );
}
