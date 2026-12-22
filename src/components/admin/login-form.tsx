"use client";

import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useActionState, useState } from "react";

import { login, type LoginState } from "@/lib/admin/auth-actions";

const INITIAL: LoginState = {};

export function LoginForm() {
  const [state, action, pending] = useActionState(login, INITIAL);
  const [show, setShow] = useState(false);

  return (
    <form
      action={(formData) => {
        // Return to the admin page that sent the user here (checked again on the server).
        const next = new URLSearchParams(window.location.search).get("next");
        if (next) formData.set("next", next);
        action(formData);
      }}
      className="mt-8 space-y-5"
      noValidate
    >
      <div>
        <label htmlFor="email" className="text-sm font-medium text-typography">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          defaultValue={state.email}
          key={state.email}
          aria-describedby={state.error ? "login-error" : undefined}
          className="mt-1.5 w-full rounded-xl border border-primary-700/20 bg-white px-3.5 py-2.5 text-sm text-typography outline-none transition focus:border-primary-700 focus:ring-2 focus:ring-primary-700/15"
        />
      </div>
      <div>
        <label htmlFor="password" className="text-sm font-medium text-typography">
          Password
        </label>
        <div className="relative mt-1.5">
          <input
            id="password"
            name="password"
            type={show ? "text" : "password"}
            autoComplete="current-password"
            required
            aria-describedby={state.error ? "login-error" : undefined}
            className="w-full rounded-xl border border-primary-700/20 bg-white py-2.5 pr-11 pl-3.5 text-sm text-typography outline-none transition focus:border-primary-700 focus:ring-2 focus:ring-primary-700/15"
          />
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? "Hide password" : "Show password"}
            aria-pressed={show}
            className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-xl text-typography/55 hover:text-typography focus-visible:outline-2 focus-visible:outline-primary-700"
          >
            {show ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
          </button>
        </div>
      </div>

      {state.error && (
        <p id="login-error" role="alert" className="rounded-xl bg-primary-100 px-3.5 py-2.5 text-sm text-primary-900">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-typography px-4 py-2.5 text-sm font-semibold text-cream transition hover:bg-primary-800 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
      >
        {pending && <Loader2 aria-hidden="true" className="size-4 animate-spin" />}
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
