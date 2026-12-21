"use server";

import { NewsletterFormSchema } from "@/lib/validation/forms";

export type NewsletterState = {
  status: "idle" | "success" | "error";
  message?: string;
  /** Echoed back so the field keeps its value after an error. */
  email?: string;
};

export async function subscribeToNewsletter(
  _previous: NewsletterState,
  formData: FormData,
): Promise<NewsletterState> {
  const email = String(formData.get("email") ?? "");
  const parsed = NewsletterFormSchema.safeParse({
    email,
    website: formData.get("website") ?? undefined,
  });

  if (!parsed.success) {
    // A filled honeypot means a bot: answer quietly so it learns nothing.
    if (parsed.error.issues.some((issue) => issue.path[0] === "website")) {
      return { status: "success" };
    }
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Please enter a valid email address.",
      email,
    };
  }

  // TODO: send parsed.data.email to the chosen email provider (for example
  // Shopify customer marketing, Klaviyo or Resend). Until then, say so
  // honestly rather than pretending the sign-up worked.
  return {
    status: "error",
    message: "Sign-up isn't connected yet. Please check back soon.",
    email,
  };
}
