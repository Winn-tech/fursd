import { z } from "zod";

/**
 * Form schemas. Use the same schema in the browser (instant feedback) and in
 * the server action or route handler (the check that actually counts).
 */

// Hidden field that people never fill in; bots often do.
const honeypot = z.string().max(0, "Invalid submission").optional();

export const ContactFormSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name").max(100),
  email: z.email("Please enter a valid email address"),
  orderNumber: z.string().trim().max(30).optional(),
  message: z
    .string()
    .trim()
    .min(10, "Please write at least 10 characters")
    .max(2000, "Please keep your message under 2000 characters"),
  website: honeypot,
});
export type ContactForm = z.infer<typeof ContactFormSchema>;

export const NewsletterFormSchema = z.object({
  email: z.email("Please enter a valid email address"),
  website: honeypot,
});
export type NewsletterForm = z.infer<typeof NewsletterFormSchema>;
