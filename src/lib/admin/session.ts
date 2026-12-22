import "server-only";

import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { findAdminAccount, getSessionSecret } from "./config";
import { passwordFingerprint, readSessionToken, SESSION_COOKIE } from "./session-token";

export type Admin = { email: string };

/**
 * The signed-in admin, or null. Checks the signature, expiry, that the
 * account still exists and that its password hasn't changed since sign-in.
 */
export async function getAdmin(): Promise<Admin | null> {
  const secret = getSessionSecret();
  if (!secret) return null;
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  // Checking expiry reads the clock: tell Next.js this is request-time work.
  await io();
  const payload = readSessionToken(token, secret);
  if (!payload) return null;
  const account = findAdminAccount(payload.email);
  if (!account || passwordFingerprint(account.passwordHash, secret) !== payload.fp) return null;
  return { email: account.email };
}

/**
 * Data Access Layer guard. Every admin page and Server Action calls this:
 * the proxy's redirect is only a fast first check, never the protection.
 */
export async function requireAdmin(): Promise<Admin> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}
