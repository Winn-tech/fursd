import { describe, expect, it } from "vitest";

import { hashPassword, verifyPassword } from "./password";
import { createSessionToken, passwordFingerprint, readSessionToken } from "./session-token";

const SECRET = "a".repeat(40);
const exp = Math.floor(Date.now() / 1000) + 60;

describe("session tokens", () => {
  it("round-trips a genuine token", () => {
    const token = createSessionToken({ email: "owner@fursd.com", exp, fp: "x" }, SECRET);
    expect(readSessionToken(token, SECRET)).toEqual({ email: "owner@fursd.com", exp, fp: "x" });
  });

  it("rejects tampering, the wrong secret, expiry and junk", () => {
    const token = createSessionToken({ email: "owner@fursd.com", exp, fp: "x" }, SECRET);
    const [body, sig] = token.split(".");
    const forged = Buffer.from(JSON.stringify({ email: "evil@x.com", exp, fp: "x" })).toString("base64url");
    expect(readSessionToken(`${forged}.${sig}`, SECRET)).toBeNull();
    expect(readSessionToken(token, "b".repeat(40))).toBeNull();
    expect(readSessionToken(token, SECRET, (exp + 1) * 1000)).toBeNull();
    expect(readSessionToken(`${body}.${sig}.x`, SECRET)).toBeNull();
    expect(readSessionToken("nonsense", SECRET)).toBeNull();
    expect(readSessionToken(undefined, SECRET)).toBeNull();
  });

  it("fingerprints change with the password hash", () => {
    expect(passwordFingerprint("h1", SECRET)).not.toBe(passwordFingerprint("h2", SECRET));
  });
});

describe("passwords", () => {
  it("verifies the right password only", async () => {
    const hash = await hashPassword("correct horse");
    expect(hash.startsWith("scrypt:")).toBe(true);
    expect(await verifyPassword("correct horse", hash)).toBe(true);
    expect(await verifyPassword("wrong", hash)).toBe(false);
    expect(await verifyPassword("correct horse", "not-a-hash")).toBe(false);
  });
});
