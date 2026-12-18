"use client";
import { useT } from "@/lib/i18n/client";
import type { TKey } from "@/lib/i18n/dictionaries";

export type Message = { kind: "error" | "ok"; key?: TKey; text?: string; resend?: boolean };

const KNOWN_ERRORS: Record<string, TKey> = {
  invalid_credentials: "auth.err.credentials",
  email_not_confirmed: "auth.err.notConfirmed",
  over_email_send_rate_limit: "auth.err.emailRate",
  same_password: "auth.err.samePassword",
};

/** Translated text for the errors people actually meet; Supabase's own message for the rest. */
export function authErrorMessage(err: unknown): Message {
  const { code, message } = err as { code?: string; message?: string };
  return code && Object.hasOwn(KNOWN_ERRORS, code) ? { kind: "error", key: KNOWN_ERRORS[code], resend: code === "email_not_confirmed" } : { kind: "error", text: message || String(err) };
}

export function AuthMessage({ message }: { message: Message | null }) {
  const { t } = useT();
  if (!message) return null;
  const error = message.kind === "error";
  return (
    <div role={error ? "alert" : "status"} className={`rounded-xl border px-3 py-2.5 text-sm ${error ? "border-red-500/30 bg-red-500/10 text-red-200" : "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"}`}>
      {message.key ? t(message.key) : message.text}
    </div>
  );
}
