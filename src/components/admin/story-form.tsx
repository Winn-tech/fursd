"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";

import type { FormState } from "@/lib/admin/form-state";
import { saveStory } from "@/lib/admin/journal-actions";
import {
  EXCERPT_MAX,
  SEO_DESCRIPTION_MAX,
  SEO_TITLE_MAX,
  type AdminStory,
  type StoryStatus,
} from "@/lib/admin/journal-schema";
import { slugify, type JournalCategory } from "@/lib/journal/schema";

import { Card, ChoiceCards, Field, input, SaveBar } from "./form-parts";
import { submitKeepingValues } from "./submit-keeping-values";
import { StoryEditor, type LinkSuggestion } from "./story-editor";

const INITIAL: FormState = {};
const DEFAULT_AUTHOR = "FURSD Studio";

/** Write or edit a Journal story. */
export function StoryForm({
  story,
  categories,
  linkSuggestions,
  notice,
}: {
  story?: AdminStory;
  categories: JournalCategory[];
  linkSuggestions: LinkSuggestion[];
  notice?: string;
}) {
  const [state, action, pending] = useActionState(saveStory, INITIAL);
  const [dirty, setDirty] = useState(false);

  const [title, setTitle] = useState(story?.title ?? "");
  const [handle, setHandle] = useState(story?.handle ?? "");
  const [handleEdited, setHandleEdited] = useState(Boolean(story));
  const [excerpt, setExcerpt] = useState(story?.excerpt ?? "");
  const [html, setHtml] = useState(story?.html ?? "");
  const [status, setStatus] = useState<StoryStatus>(story?.status ?? "draft");
  const [publishDate, setPublishDate] = useState(story?.publishedAt?.slice(0, 10) ?? "");
  const [categoryHandle, setCategoryHandle] = useState(story?.categoryHandle ?? "");
  const [author, setAuthor] = useState(story ? story.author : DEFAULT_AUTHOR);
  const [seoTitle, setSeoTitle] = useState(story?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(story?.seoDescription ?? "");

  // Closing the tab or reloading with unsaved writing asks first.
  useEffect(() => {
    if (!dirty || pending) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, pending]);

  const errors = state.fieldErrors ?? {};
  const invalid = (name: string) => (errors[name] ? true : undefined);
  const describedBy = (name: string) => (errors[name] ? `${name}-error` : `${name}-hint`);

  return (
    <form onSubmit={submitKeepingValues(action)} onChange={() => setDirty(true)} className="pb-24" noValidate>
      {story && <input type="hidden" name="id" value={story.id} />}
      <input type="hidden" name="html" value={html} />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-5">
          <Card title="Story">
            <Field id="title" label="Title" error={errors.title}>
              <input
                id="title"
                name="title"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (!handleEdited) setHandle(slugify(e.target.value).slice(0, 100));
                }}
                maxLength={150}
                required
                aria-invalid={invalid("title")}
                aria-describedby={errors.title ? "title-error" : undefined}
                className={`${input} text-lg`}
              />
            </Field>
            <Field
              id="excerpt"
              label="Summary"
              hint={`Shown under the title and on story cards. Left empty, the opening of the story is used. ${excerpt.length}/${EXCERPT_MAX}`}
              error={errors.excerpt}
            >
              <textarea
                id="excerpt"
                name="excerpt"
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                rows={2}
                maxLength={EXCERPT_MAX}
                aria-invalid={invalid("excerpt")}
                aria-describedby={describedBy("excerpt")}
                className={`${input} resize-y leading-relaxed`}
              />
            </Field>
            <div>
              <p id="body-label" className="text-sm font-medium text-typography">
                Text
              </p>
              <div className="mt-1.5">
                <StoryEditor
                  initialHtml={html}
                  onChange={(value) => {
                    setHtml(value);
                    setDirty(true);
                  }}
                  labelId="body-label"
                  errorId={errors.html ? "html-error" : undefined}
                  linkSuggestions={linkSuggestions}
                />
              </div>
              {errors.html ? (
                <p id="html-error" className="mt-1 text-xs font-medium text-[#9a3b2a]">
                  {errors.html}
                </p>
              ) : (
                <p className="mt-1 text-xs text-typography/55">
                  Use two or more headings and readers get an “In this story” list beside the text.
                </p>
              )}
            </div>
          </Card>
        </div>

        <div className="space-y-5">
          <Card title="Publishing">
            <ChoiceCards
              name="status"
              legend="Status"
              value={status}
              onChange={setStatus}
              options={[
                ["published", "Published", "Shown in the Journal from its date."],
                ["draft", "Draft", "Only you can see it."],
              ]}
            />
            <Field
              id="publishDate"
              label="Date"
              hint="Empty means the moment you publish. A future date schedules the story."
              error={errors.publishDate}
            >
              <input
                id="publishDate"
                name="publishDate"
                type="date"
                value={publishDate}
                onChange={(e) => setPublishDate(e.target.value)}
                aria-invalid={invalid("publishDate")}
                aria-describedby={describedBy("publishDate")}
                className={input}
              />
            </Field>
          </Card>

          <Card title="Details">
            <Field
              id="categoryHandle"
              label="Category"
              hint="Its chapter in the Journal. Without one, it goes under “Notes”."
              error={errors.categoryHandle}
            >
              <select
                id="categoryHandle"
                name="categoryHandle"
                value={categoryHandle}
                onChange={(e) => setCategoryHandle(e.target.value)}
                aria-invalid={invalid("categoryHandle")}
                aria-describedby={describedBy("categoryHandle")}
                className={input}
              >
                <option value="">None</option>
                {categories.map((c) => (
                  <option key={c.handle} value={c.handle}>
                    {c.title}
                  </option>
                ))}
              </select>
            </Field>
            <p className="text-xs">
              <Link href="/admin/journal/categories" className="font-medium text-primary-700 hover:underline">
                Manage categories
              </Link>
            </p>
            <Field id="author" label="Author" error={errors.author}>
              <input
                id="author"
                name="author"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                maxLength={80}
                autoComplete="off"
                className={input}
              />
            </Field>
            <Field id="handle" label="Web address" hint={`fursd.com/journal/${handle || "…"}`} error={errors.handle}>
              <input
                id="handle"
                name="handle"
                value={handle}
                onChange={(e) => {
                  setHandle(e.target.value.toLowerCase());
                  setHandleEdited(true);
                }}
                maxLength={100}
                spellCheck={false}
                aria-invalid={invalid("handle")}
                aria-describedby={describedBy("handle")}
                className={`${input} font-mono text-[13px]`}
              />
            </Field>
          </Card>

          <Card title="Search listing" description="How the story appears on Google. Optional.">
            <Field id="seoTitle" label="Title" hint="Left empty, the story’s title is used." error={errors.seoTitle}>
              <input
                id="seoTitle"
                name="seoTitle"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                maxLength={SEO_TITLE_MAX}
                placeholder={title}
                aria-describedby={describedBy("seoTitle")}
                className={input}
              />
            </Field>
            <Field
              id="seoDescription"
              label="Description"
              hint={`Left empty, the summary is used. ${seoDescription.length}/${SEO_DESCRIPTION_MAX}`}
              error={errors.seoDescription}
            >
              <textarea
                id="seoDescription"
                name="seoDescription"
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                rows={3}
                maxLength={SEO_DESCRIPTION_MAX}
                aria-describedby={describedBy("seoDescription")}
                className={`${input} resize-y`}
              />
            </Field>
          </Card>

          <Card title="Cover photo">
            <p className="text-sm text-typography/65">
              Photo upload arrives with the Shopify connection. Until then stories use the illustrated linen cover.
            </p>
          </Card>
        </div>
      </div>

      <SaveBar
        error={state.error}
        notice={dirty ? undefined : notice}
        status={dirty ? "Unsaved changes" : story ? `Editing ${story.title}` : "New story"}
        cancelHref="/admin/journal"
        saveLabel={story ? "Save changes" : status === "published" ? "Publish story" : "Save draft"}
        pending={pending}
      />
    </form>
  );
}
