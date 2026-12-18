/** Error codes /auth/callback may put in /login?error=. The login page maps them to text and never prints the raw value. */
export type AuthErrorCode = "link_expired" | "other_browser" | "link_failed" | "reset_failed";

export const RESET_PATH = "/reset-password";
const HOME = "/app";

/** Returns `next` only if it is a path on this site; anything that could leave it becomes /app. */
export function safeNext(next: string | string[] | null | undefined): string {
  if (typeof next !== "string" || !next.startsWith("/")) return HOME;
  const base = "http://internal.invalid";
  let u: URL;
  try { u = new URL(next, base); } catch { return HOME; }
  // Checked after parsing: browsers treat "\" as "/", drop tabs and newlines, and collapse "/./".
  if (u.origin !== base || u.pathname.startsWith("//")) return HOME;
  return u.pathname + u.search + u.hash;
}

/**
 * Supabase only adds a `code` once it has accepted the email link, which also confirms the address.
 * No code means the link was expired or already used.
 */
export function callbackErrorFor(code: string | null, next: string, errorCode?: string): AuthErrorCode {
  if (next === RESET_PATH) return "reset_failed";
  if (!code) return "link_expired";
  return errorCode === "pkce_code_verifier_not_found" ? "other_browser" : "link_failed";
}
