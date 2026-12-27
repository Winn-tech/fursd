import type { ZodError } from "zod";

/** What an admin form gets back when it couldn't be saved. */
export type FormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
};

export function invalid(fieldErrors: Record<string, string>): FormState {
  return { error: "Some fields need attention.", fieldErrors };
}

/** The first message for each field. */
export function firstErrors(error: ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) errors[String(issue.path[0] ?? "form")] ??= issue.message;
  return errors;
}
