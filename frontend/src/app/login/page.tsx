import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/site/SiteHeader";
import { safeNext } from "@/lib/auth-redirect";
import { getSession } from "@/lib/session";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { AuthForm } from "./AuthForm";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ mode?: string; next?: string | string[]; error?: string }> }) {
  if (!isSupabaseConfigured()) redirect("/setup");
  const sp = await searchParams;
  const next = safeNext(sp.next);
  // Signed-in users may still need the reset form, for example after opening an expired reset link.
  if (sp.mode !== "reset" && (await getSession()).user) redirect(next);
  return (
    <>
      <SiteHeader />
      <main className="relative flex min-h-[calc(100dvh-4rem)] items-center justify-center px-4 py-16">
        <div className="grid-bg pointer-events-none absolute inset-0" />
        <AuthForm next={next} initialError={sp.error} />
      </main>
    </>
  );
}
