import "server-only";

/**
 * Admin sign-in settings, all server-only:
 *   ADMIN_EMAIL           the owner's sign-in email
 *   ADMIN_PASSWORD_HASH   from `npm run admin:hash` (never the password itself)
 *   ADMIN_SESSION_SECRET  32+ random characters that sign session cookies
 * One account for now. More staff accounts need a place to store them (a
 * database), which this function is the seam for.
 */
export type AdminAccount = { email: string; passwordHash: string };

export function getSessionSecret(): string | null {
  const secret = process.env.ADMIN_SESSION_SECRET;
  return secret && secret.length >= 32 ? secret : null;
}

export function findAdminAccount(email: string): AdminAccount | null {
  const configured = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const passwordHash = process.env.ADMIN_PASSWORD_HASH?.trim();
  if (!configured || !passwordHash) return null;
  return email.trim().toLowerCase() === configured ? { email: configured, passwordHash } : null;
}

export function isAdminConfigured() {
  return Boolean(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD_HASH && getSessionSecret());
}
