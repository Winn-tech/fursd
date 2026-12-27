"use client";

import Link from "next/link";
import { useActionState, useRef, useState } from "react";

import { saveQuestion } from "@/lib/admin/faq-actions";
import type { FormState } from "@/lib/admin/form-state";
import { ANSWER_MAX, FAQ_PLACE_LABELS, FAQ_PLACES, QUESTION_MAX, type FaqPlace, type Question } from "@/lib/faq/schema";

import { Field, input, primaryButton } from "./form-parts";
import type { LinkSuggestion } from "./story-editor";
import { submitKeepingValues } from "./submit-keeping-values";

const INITIAL: FormState = {};

/** Add a question, or edit one in its place in the list. */
export function QuestionForm({ question, pages }: { question?: Question; pages: LinkSuggestion[] }) {
  const [state, action, pending] = useActionState(saveQuestion, INITIAL);
  const [text, setText] = useState(question?.question ?? "");
  const [answer, setAnswer] = useState(question?.answer ?? "");
  const [places, setPlaces] = useState<FaqPlace[]>(question?.places ?? [...FAQ_PLACES]);
  const answerRef = useRef<HTMLTextAreaElement>(null);
  const errors = state.fieldErrors ?? {};
  const id = question ? `edit-${question.id}` : "new";

  /** Puts a link at the cursor, using any selected words as its text. */
  function insertLink(href: string) {
    const field = answerRef.current;
    const page = pages.find((p) => p.href === href);
    if (!field || !page) return;
    const { selectionStart: start, selectionEnd: end } = field;
    const link = `[${answer.slice(start, end).trim() || page.label}](${href})`;
    setAnswer(answer.slice(0, start) + link + answer.slice(end));
    field.focus();
  }

  return (
    <form onSubmit={submitKeepingValues(action)} className="space-y-4" noValidate>
      {question && <input type="hidden" name="id" value={question.id} />}
      <Field id={`${id}-question`} label="Question" error={errors.question}>
        <input
          id={`${id}-question`}
          name="question"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={QUESTION_MAX}
          autoFocus={Boolean(question)}
          aria-invalid={errors.question ? true : undefined}
          aria-describedby={errors.question ? `${id}-question-error` : undefined}
          className={input}
        />
      </Field>
      <Field
        id={`${id}-answer`}
        label="Answer"
        hint={`Leave a blank line to start a new paragraph. ${answer.length}/${ANSWER_MAX}`}
        error={errors.answer}
      >
        <textarea
          ref={answerRef}
          id={`${id}-answer`}
          name="answer"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          rows={6}
          maxLength={ANSWER_MAX}
          aria-invalid={errors.answer ? true : undefined}
          aria-describedby={errors.answer ? `${id}-answer-error` : `${id}-answer-hint`}
          className={`${input} resize-y leading-relaxed`}
        />
      </Field>
      <Field id={`${id}-link`} label="Add a link to the answer" hint="Goes in at the cursor. Select words first to turn them into the link.">
        <select
          id={`${id}-link`}
          value=""
          onChange={(e) => insertLink(e.target.value)}
          aria-describedby={`${id}-link-hint`}
          className={input}
        >
          <option value="">Choose a page…</option>
          {pages.map((p) => (
            <option key={p.href} value={p.href}>
              {p.label}
            </option>
          ))}
        </select>
      </Field>
      <fieldset>
        <legend className="text-sm font-medium text-typography">Show on</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {FAQ_PLACES.map((place) => (
            <label
              key={place}
              className="flex cursor-pointer items-center gap-2 rounded-full border border-primary-700/20 bg-white px-3 py-1.5 text-sm text-typography/80 transition has-[:checked]:border-primary-700 has-[:checked]:bg-primary-100 has-[:checked]:text-typography has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary-700"
            >
              <input
                type="checkbox"
                name="places"
                value={place}
                checked={places.includes(place)}
                onChange={(e) =>
                  setPlaces((all) => (e.target.checked ? [...all, place] : all.filter((p) => p !== place)))
                }
                className="size-3.5 accent-primary-700"
              />
              {FAQ_PLACE_LABELS[place]}
            </label>
          ))}
        </div>
        <p className="mt-1.5 text-xs text-typography/60">Choose neither to keep it hidden.</p>
      </fieldset>
      {state.error && !state.fieldErrors && (
        <p role="alert" className="text-sm font-medium text-[#9a3b2a]">
          {state.error}
        </p>
      )}
      <div className="flex gap-2">
        <button type="submit" disabled={pending} className={primaryButton}>
          {pending ? "Saving…" : question ? "Save question" : "Add question"}
        </button>
        {question && (
          <Link
            href="/admin/faq"
            className="rounded-lg px-3.5 py-2 text-sm font-medium text-typography/75 transition hover:bg-primary-100 focus-visible:outline-2 focus-visible:outline-primary-700"
          >
            Cancel
          </Link>
        )}
      </div>
    </form>
  );
}
