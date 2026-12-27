"use client";

import { Loader2, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";

/** Asks once more before deleting. `action` is a Server Action. */
export function ConfirmDelete({
  action,
  question,
  label = "Delete",
  subject,
}: {
  action: () => Promise<void>;
  question: string;
  label?: string;
  /** Names what is deleted for screen readers, where several buttons share a page. */
  subject?: string;
}) {
  const [asking, setAsking] = useState(false);
  const [pending, startTransition] = useTransition();

  if (!asking) {
    return (
      <button
        type="button"
        onClick={() => setAsking(true)}
        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-typography/65 transition hover:bg-primary-100 hover:text-[#9a3b2a] focus-visible:outline-2 focus-visible:outline-primary-700"
      >
        <Trash2 aria-hidden="true" className="size-4" />
        {label}
        {subject && <span className="sr-only"> {subject}</span>}
      </button>
    );
  }

  return (
    <div
      role="group"
      aria-label={question}
      onKeyDown={(e) => e.key === "Escape" && setAsking(false)}
      className="flex flex-wrap items-center gap-2 rounded-lg border border-[#9a3b2a]/30 bg-white py-1 pl-3 pr-1"
    >
      <span className="text-sm text-typography">{question}</span>
      <button
        type="button"
        autoFocus
        onClick={() => setAsking(false)}
        disabled={pending}
        className="rounded-md px-2.5 py-1.5 text-sm font-medium text-typography/75 transition hover:bg-primary-100 focus-visible:outline-2 focus-visible:outline-primary-700"
      >
        Keep
      </button>
      <button
        type="button"
        onClick={() => startTransition(action)}
        disabled={pending}
        className="inline-flex items-center gap-1.5 rounded-md bg-[#9a3b2a] px-2.5 py-1.5 text-sm font-semibold text-white transition hover:bg-[#7f2f21] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9a3b2a]"
      >
        {pending && <Loader2 aria-hidden="true" className="size-3.5 animate-spin" />}
        Delete
      </button>
    </div>
  );
}
