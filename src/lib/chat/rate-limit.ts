import "server-only";

import { ChatError } from "./errors";

/**
 * Counts requests per key in a fixed window.
 *
 * With UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN set, the count is
 * shared by every server instance (needed once the site runs on more than one,
 * as on Vercel). Without them it falls back to this server's memory, which is
 * fine in development but resets on restart and isn't shared between instances.
 */
export async function rateLimit(key: string, limit: number, windowMs: number) {
  const count = await increment(key, windowMs);
  if (count > limit) {
    throw new ChatError(429, "You've sent a lot of messages. Please try again in a few minutes.");
  }
}

/** Adds one hit to key and returns the count in the current window. */
export async function increment(key: string, windowMs: number): Promise<number> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) return incrementUpstash(url, token, `fursd:rl:${key}`, windowMs);
  return incrementMemory(key, windowMs);
}

async function incrementUpstash(url: string, token: string, key: string, windowMs: number) {
  const res = await fetch(`${url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify([
      ["INCR", key],
      ["PEXPIRE", key, String(windowMs), "NX"],
    ]),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Rate limiter unavailable: ${res.status}`);
  const [incr] = (await res.json()) as [{ result: number }];
  return incr.result;
}

const windows = new Map<string, { count: number; resetAt: number }>();

/** The current count for key without adding to it (0 when none). */
export async function peek(key: string, now = Date.now()): Promise<number> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    const res = await fetch(`${url}/get/${encodeURIComponent(`fursd:rl:${key}`)}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Rate limiter unavailable: ${res.status}`);
    const { result } = (await res.json()) as { result: string | null };
    return Number(result ?? 0);
  }
  const current = windows.get(key);
  return current && current.resetAt > now ? current.count : 0;
}

export function incrementMemory(key: string, windowMs: number, now = Date.now()) {
  // Drop expired entries now and then so the map can't grow without bound.
  if (windows.size > 10_000) {
    for (const [k, w] of windows) if (w.resetAt <= now) windows.delete(k);
  }
  const current = windows.get(key);
  if (!current || current.resetAt <= now) {
    windows.set(key, { count: 1, resetAt: now + windowMs });
    return 1;
  }
  current.count++;
  return current.count;
}

/**
 * The visitor's IP address. Behind a proxy, set TRUSTED_IP_HEADER to the header
 * it sets (e.g. x-real-ip); otherwise the last x-forwarded-for hop is used, the
 * one added by the closest proxy, which a visitor can't fake.
 */
export function clientIp(request: Request) {
  const trustedHeader = process.env.TRUSTED_IP_HEADER?.trim().toLowerCase();
  const trusted = trustedHeader ? request.headers.get(trustedHeader)?.split(",")[0]?.trim() : undefined;
  if (trusted) return trusted;
  const hops = request.headers
    .get("x-forwarded-for")
    ?.split(",")
    .map((hop) => hop.trim())
    .filter(Boolean);
  return hops?.at(-1) || "unknown";
}
