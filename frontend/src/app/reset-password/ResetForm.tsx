"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useT } from "@/lib/i18n/client";
import { AuthMessage, authErrorMessage, type Message } from "@/components/ui/AuthMessage";
import { LogoMark } from "@/components/ui/Logo";

export function ResetForm({ email }: { email: string }) {
  const { t } = useT();
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Message | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg(null);
    try {
      const { error } = await createClient().auth.updateUser({ password });
      if (error) throw error;
      router.push("/app"); router.refresh();
    } catch (err) {
      setMsg(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card relative w-full max-w-md animate-fade-up p-8">
      <div className="mb-6 flex flex-col items-center text-center">
        <LogoMark size={44} />
        <h1 className="h-display mt-4 text-2xl font-bold">{t("auth.newPassword")}</h1>
        <p className="mt-1 text-sm text-ink-400" dir="ltr">{email}</p>
      </div>
      <form onSubmit={submit} className="space-y-4">
        <input type="hidden" name="username" autoComplete="username" value={email} readOnly />
        <div><label className="label" htmlFor="password">{t("auth.newPassword")}</label><input id="password" type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} autoComplete="new-password" /></div>
        <AuthMessage message={msg} />
        <button className="btn-primary w-full py-3" disabled={busy}>{busy && <Loader2 size={16} className="animate-spin" />}{t("auth.savePassword")}</button>
      </form>
    </div>
  );
}
