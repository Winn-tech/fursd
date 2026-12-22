"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

import { increment, peek } from "../chat/rate-limit";
import { findAdminAccount, getSessionSecret, isAdminConfigured } from "./config";
import { hashPassword, verifyPassword } from "./password";
import {
  createSessionToken,
  passwordFingerprint,
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
} from "./session-token";

export type LoginState = { error?: string; email?: string };

const LoginSchema = z.object({
  email: z.email().max(254),
  password: z.string().min(1).max(200),
  next: z.string().optional(),
});

const MAX_ATTEMPTS = 5;
const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;
const INCORRECT = "That email and password don't match.";
const TOO_MANY = "Too many attempts. Please wait 15 minutes and try again.";

// Compared against when the email is unknown, so a wrong email takes as long
// as a wrong password and response times don't reveal which accounts exist.
let decoyHash: Promise<string> | null = null;

/** Only same-site admin paths are allowed as the place to return to. */
function safeNext(next: string | undefined) {
  return next && /^\/admin(\/[\w\-/]*)?$/.test(next) && !next.startsWith("/admin/login") ? next : "/admin";
}

async function clientKey() {
  const h = await headers();
  const trusted = process.env.TRUSTED_IP_HEADER;
  const ip = (trusted && h.get(trusted)) || h.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "local";
  return ip;
}

export async function login(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = LoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next") ?? undefined,
  });
  const email = String(formData.get("email") ?? "").slice(0, 254);
  if (!parsed.success) return { error: "Enter your email and password.", email };

  if (!isAdminConfigured()) {
    return { error: "Admin sign-in isn't set up yet. See ADMIN_* in .env.example.", email };
  }

  // Failed attempts are counted per address and per account, so neither can
  // be guessed at speed. Successful sign-ins don't count against the owner.
  const keys = [
    `admin-login:ip:${await clientKey()}`,
    `admin-login:email:${parsed.data.email.toLowerCase()}`,
  ];
  const [byIp, byEmail] = await Promise.all(keys.map((key) => peek(key)));
  if (byIp >= MAX_ATTEMPTS * 4 || byEmail >= MAX_ATTEMPTS) return { error: TOO_MANY, email };

  const account = findAdminAccount(parsed.data.email);
  decoyHash ??= hashPassword("decoy-password-for-timing");
  const ok = await verifyPassword(parsed.data.password, account?.passwordHash ?? (await decoyHash));
  if (!account || !ok) {
    const [ipCount, emailCount] = await Promise.all(keys.map((key) => increment(key, ATTEMPT_WINDOW_MS)));
    const locked = ipCount >= MAX_ATTEMPTS * 4 || emailCount >= MAX_ATTEMPTS;
    return { error: locked ? TOO_MANY : INCORRECT, email };
  }

  const secret = getSessionSecret()!;
  const token = createSessionToken(
    {
      email: account.email,
      exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS,
      fp: passwordFingerprint(account.passwordHash, secret),
    },
    secret,
  );
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
  redirect(safeNext(parsed.data.next));
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/login");
}
