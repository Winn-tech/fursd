import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Signed admin session tokens: base64url(JSON payload) + "." + HMAC-SHA256.
 * No server storage is needed. The payload carries a short fingerprint of the
 * account's password hash, so changing the password signs everyone out.
 * Pure functions (no Next.js imports) so the proxy and tests can use them.
 */
export const SESSION_COOKIE = "fursd_admin";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 8;

export type SessionPayload = { email: string; exp: number; fp: string };

function sign(data: string, secret: string) {
  return createHmac("sha256", secret).update(data).digest("base64url");
}

/** A short, non-reversible tag of the password hash. */
export function passwordFingerprint(passwordHash: string, secret: string) {
  return sign(`fp:${passwordHash}`, secret).slice(0, 16);
}

export function createSessionToken(payload: SessionPayload, secret: string): string {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${sign(body, secret)}`;
}

/** The payload when the token is genuine and unexpired, otherwise null. */
export function readSessionToken(token: string | undefined, secret: string, now = Date.now()): SessionPayload | null {
  if (!token) return null;
  const [body, signature, extra] = token.split(".");
  if (!body || !signature || extra !== undefined) return null;

  const expected = Buffer.from(sign(body, secret));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;

  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString()) as Partial<SessionPayload>;
    if (typeof payload.email !== "string" || typeof payload.exp !== "number" || typeof payload.fp !== "string") {
      return null;
    }
    if (payload.exp * 1000 <= now) return null;
    return { email: payload.email, exp: payload.exp, fp: payload.fp };
  } catch {
    return null;
  }
}
