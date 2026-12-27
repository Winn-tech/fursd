"use server";

import { DETAILS, DETAILS_ARE_SAMPLES } from "@/lib/info/details";
import { ContactFormSchema } from "@/lib/validation/forms";

export type ContactValues = { name: string; email: string; orderNumber: string; message: string };
export type ContactState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<keyof ContactValues, string>>;
  /** Echoed back so nobody has to type their message twice. */
  values?: ContactValues;
};

export async function sendContactMessage(_previous: ContactState, formData: FormData): Promise<ContactState> {
  const text = (name: string) => String(formData.get(name) ?? "");
  const values: ContactValues = {
    name: text("name"),
    email: text("email"),
    orderNumber: text("orderNumber"),
    message: text("message"),
  };
  const parsed = ContactFormSchema.safeParse({ ...values, email: values.email.trim(), website: text("website") });

  if (!parsed.success) {
    // A filled honeypot means a bot: answer quietly so it learns nothing.
    if (parsed.error.issues.some((issue) => issue.path[0] === "website")) return { status: "success" };
    const fieldErrors: ContactState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) fieldErrors[issue.path[0] as keyof ContactValues] ??= issue.message;
    return { status: "error", message: "Please check the highlighted fields.", fieldErrors, values };
  }

  // TODO: send parsed.data to the chosen email provider (the same one as the
  // newsletter), with a limit per visitor. Until then, say so honestly rather
  // than losing someone's message.
  const email = DETAILS_ARE_SAMPLES ? "" : DETAILS.email.value.trim();
  return {
    status: "error",
    message: email
      ? `This form isn't connected yet, so your message wasn't sent. Please email us at ${email} instead.`
      : "This form isn't connected yet, so your message wasn't sent. Please check back soon.",
    values,
  };
}
