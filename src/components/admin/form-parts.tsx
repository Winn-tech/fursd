import Link from "next/link";
import { Check, Loader2 } from "lucide-react";
import type { ReactNode } from "react";

/** Pieces shared by the admin's editors. */
export const input =
  "w-full rounded-lg border border-primary-700/20 bg-white px-3 py-2 text-sm text-typography outline-none transition placeholder:text-typography/35 focus:border-primary-700 focus:ring-2 focus:ring-primary-700/15 aria-[invalid=true]:border-[#9a3b2a]";

export const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-typography px-4 py-2 text-sm font-semibold text-cream transition hover:bg-primary-800 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700";

export const secondaryButton =
  "inline-flex items-center justify-center gap-1.5 rounded-lg border border-primary-700/20 bg-white px-3.5 py-2 text-sm font-medium text-typography transition hover:bg-primary-50 focus-visible:outline-2 focus-visible:outline-primary-700";

export function Card({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-primary-700/10 bg-white p-5 sm:p-6">
      <h2 className="text-sm font-semibold text-typography">{title}</h2>
      {description && <p className="mt-0.5 text-xs text-typography/60">{description}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

export function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-typography">
        {label}
      </label>
      <div className="mt-1.5">{children}</div>
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-xs font-medium text-[#9a3b2a]">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1 text-xs text-typography/55">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** Radio cards, e.g. Live / Draft. */
export function ChoiceCards<T extends string>({
  name,
  legend,
  value,
  onChange,
  options,
}: {
  name: string;
  legend: string;
  value: T;
  onChange: (value: T) => void;
  options: readonly (readonly [value: T, label: string, hint: string])[];
}) {
  return (
    <fieldset>
      <legend className="sr-only">{legend}</legend>
      <div className="space-y-2">
        {options.map(([option, label, hint]) => (
          <label
            key={option}
            className="flex cursor-pointer items-start gap-3 rounded-xl border border-primary-700/15 p-3 transition has-[:checked]:border-primary-700 has-[:checked]:bg-primary-50 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary-700"
          >
            <input
              type="radio"
              name={name}
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
              className="mt-0.5 accent-primary-700"
            />
            <span>
              <span className="block text-sm font-medium text-typography">{label}</span>
              <span className="block text-xs text-typography/60">{hint}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Fixed to the bottom of an editor: what happened, Cancel and Save. */
export function SaveBar({
  error,
  notice,
  status,
  cancelHref,
  saveLabel,
  pending,
}: {
  error?: string;
  notice?: string;
  status: string;
  cancelHref: string;
  saveLabel: string;
  pending: boolean;
}) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-primary-700/10 bg-white/95 backdrop-blur lg:left-60">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
        <div aria-live="polite" className="min-w-0 text-sm">
          {error ? (
            <p role="alert" className="font-medium text-[#9a3b2a]">
              {error}
            </p>
          ) : notice ? (
            <p className="flex items-center gap-1.5 font-medium text-[#3f5a2c]">
              <Check aria-hidden="true" className="size-4" />
              {notice}
            </p>
          ) : (
            <p className="truncate text-typography/55">{status}</p>
          )}
        </div>
        <div className="flex shrink-0 gap-2">
          <Link
            href={cancelHref}
            className="rounded-lg px-3.5 py-2 text-sm font-medium text-typography/75 transition hover:bg-primary-100 focus-visible:outline-2 focus-visible:outline-primary-700"
          >
            Cancel
          </Link>
          <button type="submit" disabled={pending} className={primaryButton}>
            {pending && <Loader2 aria-hidden="true" className="size-4 animate-spin" />}
            {pending ? "Saving…" : saveLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
