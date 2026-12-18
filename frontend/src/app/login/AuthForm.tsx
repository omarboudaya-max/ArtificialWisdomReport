"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Mail } from "lucide-react";
import { RESET_PATH } from "@/lib/auth-redirect";
import { createClient } from "@/lib/supabase/client";
import { useT } from "@/lib/i18n/client";
import type { TKey } from "@/lib/i18n/dictionaries";
import { AuthMessage, authErrorMessage, type Message } from "@/components/ui/AuthMessage";
import { LogoMark } from "@/components/ui/Logo";

type Mode = "signin" | "signup" | "reset";

const LINK_MESSAGES: Record<string, Message> = {
  link_expired: { kind: "error", key: "auth.err.linkExpired", resend: true },
  other_browser: { kind: "ok", key: "auth.err.otherBrowser" },
  link_failed: { kind: "error", key: "auth.err.linkFailed" },
  reset_failed: { kind: "error", key: "auth.err.resetFailed" },
};
const TITLES: Record<Mode, TKey> = { signin: "auth.signin", signup: "auth.signup", reset: "auth.reset" };

export function AuthForm({ next, initialError }: { next: string; initialError?: string }) {
  const { t } = useT();
  const router = useRouter();
  // The URL is the single source for the mode, so header links such as "Start free" also switch the form.
  const params = useSearchParams();
  const urlMode = params.get("mode");
  const mode: Mode = urlMode === "signup" || urlMode === "reset" ? urlMode : "signin";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<(Message & { mode: Mode }) | null>(
    initialError ? { ...(Object.hasOwn(LINK_MESSAGES, initialError) ? LINK_MESSAGES[initialError] : LINK_MESSAGES.link_expired), mode } : null,
  );

  const callbackTo = (path: string) => `${window.location.origin}/auth/callback?next=${encodeURIComponent(path)}`;
  const show = (m: Message) => setMsg({ ...m, mode });

  function switchTo(m: Mode) {
    const q = new URLSearchParams();
    if (m !== "signin") q.set("mode", m);
    if (next !== "/app") q.set("next", next);
    const query = q.toString();
    window.history.replaceState(null, "", query ? `/login?${query}` : "/login");
    setMsg(null);
  }

  async function run(action: () => Promise<void>) {
    setBusy(true); setMsg(null);
    try { await action(); } catch (err) { show(authErrorMessage(err)); } finally { setBusy(false); }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    return run(async () => {
      const { auth } = createClient();
      if (mode === "reset") {
        const { error } = await auth.resetPasswordForEmail(email, { redirectTo: callbackTo(RESET_PATH) });
        if (error) throw error;
        return show({ kind: "ok", key: "auth.resetSent" });
      }
      if (mode === "signup") {
        const { data, error } = await auth.signUp({ email, password, options: { data: { full_name: name }, emailRedirectTo: callbackTo(next) } });
        if (error) throw error;
        // Supabase answers the same way for an address that already has an account, so the text covers both cases.
        if (!data.session) return show({ kind: "ok", key: "auth.checkEmail", resend: true });
      } else {
        const { error } = await auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      router.push(next); router.refresh();
    });
  }

  function magic() {
    if (!email) return show({ kind: "error", key: "auth.err.emailFirst" });
    return run(async () => {
      const { error } = await createClient().auth.signInWithOtp({ email, options: { emailRedirectTo: callbackTo(next) } });
      if (error) throw error;
      show({ kind: "ok", key: "auth.magicSent" });
    });
  }

  // Not a magic link: Supabase deletes an unconfirmed user's password when one is requested.
  function resend() {
    if (!email) return show({ kind: "error", key: "auth.err.emailFirst", resend: true });
    return run(async () => {
      const { error } = await createClient().auth.resend({ type: "signup", email, options: { emailRedirectTo: callbackTo(next) } });
      if (error) throw error;
      show({ kind: "ok", key: "auth.resent" });
    });
  }

  const shown = msg?.mode === mode ? msg : null;
  const link = "font-semibold text-brand-300 hover:text-fg";
  return (
    <div className="card relative w-full max-w-md animate-fade-up p-8">
      <div className="mb-6 flex flex-col items-center text-center">
        <LogoMark size={44} />
        <h1 className="h-display mt-4 text-2xl font-bold">{t(TITLES[mode])}</h1>
        <p className="mt-1 text-sm text-ink-400">{t("auth.subtitle")}</p>
      </div>
      <form onSubmit={submit} className="space-y-4">
        {mode === "signup" && (
          <div><label className="label" htmlFor="name">{t("auth.name")}</label><input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" /></div>
        )}
        <div><label className="label" htmlFor="email">{t("auth.email")}</label><input id="email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" /></div>
        {mode !== "reset" && (
          <div><label className="label" htmlFor="password">{t("auth.password")}</label><input id="password" type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} autoComplete={mode === "signup" ? "new-password" : "current-password"} /></div>
        )}
        <AuthMessage message={shown} />
        {shown?.resend && <button type="button" onClick={resend} disabled={busy} className={`text-sm ${link}`}>{t("auth.resend")}</button>}
        <button className="btn-primary w-full py-3" disabled={busy}>{busy && <Loader2 size={16} className="animate-spin" />}{t(mode === "reset" ? "auth.resetSend" : TITLES[mode])}</button>
      </form>
      {mode !== "reset" && <button type="button" onClick={magic} disabled={busy} className="btn-secondary mt-3 w-full"><Mail size={15} /> {t("auth.magic")}</button>}
      {mode !== "reset" && <p className="mt-4 text-center text-sm"><button type="button" className={link} onClick={() => switchTo("reset")}>{t("auth.forgot")}</button></p>}
      <p className="mt-4 text-center text-sm text-ink-400">
        {mode === "signin" ? t("auth.noAccount") : t("auth.haveAccount")}{" "}
        <button type="button" className={link} onClick={() => switchTo(mode === "signin" ? "signup" : "signin")}>
          {mode === "signin" ? t("auth.signup") : t("auth.signin")}
        </button>
      </p>
    </div>
  );
}
