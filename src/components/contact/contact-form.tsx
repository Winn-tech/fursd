"use client";

import { ArrowRight, Check } from "lucide-react";
import { useActionState } from "react";

import { sendContactMessage, type ContactState, type ContactValues } from "./actions";

const INITIAL: ContactState = { status: "idle" };

const field =
  "mt-2 w-full rounded-xl border border-primary-700/25 bg-white px-4 py-3 text-base text-typography outline-none transition focus:border-primary-700 focus:ring-2 focus:ring-primary-700/15 aria-[invalid=true]:border-red-800";

/** Write to FURSD. Works without JavaScript; the server checks every field. */
export function ContactForm() {
  const [state, action, pending] = useActionState(sendContactMessage, INITIAL);

  if (state.status === "success") {
    return (
      <div role="status" className="flex items-start gap-4 py-6">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-700 text-cream">
          <Check aria-hidden="true" className="size-5" />
        </span>
        <div>
          <p className="text-xl font-light text-typography">Thank you. Your message is on its way.</p>
          <p className="mt-1 text-base text-typography/75">We’ll reply by email.</p>
        </div>
      </div>
    );
  }

  const props = (name: keyof ContactValues) => ({
    id: `contact-${name}`,
    name,
    defaultValue: state.values?.[name],
    "aria-invalid": state.fieldErrors?.[name] ? true : undefined,
    "aria-describedby": state.fieldErrors?.[name] ? `contact-${name}-error` : undefined,
    className: field,
  });
  const error = (name: keyof ContactValues) =>
    state.fieldErrors?.[name] && (
      <p id={`contact-${name}-error`} className="mt-1.5 text-sm text-red-800">
        {state.fieldErrors[name]}
      </p>
    );
  const label = "text-sm font-semibold text-typography";

  return (
    <form action={action} noValidate className="space-y-5">
      {/* Honeypot: hidden from people, often filled in by bots. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className={label}>
            Your name
          </label>
          <input {...props("name")} required maxLength={100} autoComplete="name" />
          {error("name")}
        </div>
        <div>
          <label htmlFor="contact-email" className={label}>
            Email
          </label>
          <input {...props("email")} type="email" required autoComplete="email" />
          {error("email")}
        </div>
      </div>
      <div>
        <label htmlFor="contact-orderNumber" className={label}>
          Order number <span className="font-normal text-typography/70">(if it’s about an order)</span>
        </label>
        <input {...props("orderNumber")} maxLength={30} autoComplete="off" />
        {error("orderNumber")}
      </div>
      <div>
        <label htmlFor="contact-message" className={label}>
          Message
        </label>
        <textarea {...props("message")} required rows={6} maxLength={2000} className={`${field} resize-y leading-relaxed`} />
        {error("message")}
      </div>
      {state.status === "error" && (
        <p role="alert" className="text-sm font-medium text-red-800">
          {state.message}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="group inline-flex items-center gap-2.5 rounded-full bg-primary-700 px-7 py-3.5 text-sm font-semibold text-cream transition-colors hover:bg-primary-900 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
      >
        {pending ? "Sending…" : "Send message"}
        <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
      </button>
    </form>
  );
}
