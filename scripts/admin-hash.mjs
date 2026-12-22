// Prints an ADMIN_PASSWORD_HASH for .env.local. Usage: npm run admin:hash -- "your password"
// Uses the same scrypt settings as src/lib/admin/password.ts.
import { randomBytes, scryptSync } from "node:crypto";

const password = process.argv[2];
if (!password || password.length < 12) {
  console.error('Give a password of at least 12 characters: npm run admin:hash -- "your password"');
  process.exit(1);
}
const salt = randomBytes(16);
const hash = scryptSync(password, salt, 64, { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
console.log(["scrypt", 2 ** 15, 8, 1, salt.toString("base64url"), hash.toString("base64url")].join(":"));
console.log("\nAlso set ADMIN_SESSION_SECRET to:", randomBytes(32).toString("base64url"));
