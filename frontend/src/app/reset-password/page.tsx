import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/site/SiteHeader";
import { getSession } from "@/lib/session";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { ResetForm } from "./ResetForm";

export const metadata = { title: "New password" };

/** Reached from the reset email: /auth/callback has already signed the user in. */
export default async function ResetPasswordPage() {
  if (!isSupabaseConfigured()) redirect("/setup");
  const { user } = await getSession();
  if (!user) redirect("/login?mode=reset&error=reset_failed");
  return (
    <>
      <SiteHeader />
      <main className="relative flex min-h-[calc(100dvh-4rem)] items-center justify-center px-4 py-16">
        <div className="grid-bg pointer-events-none absolute inset-0" />
        <ResetForm email={user.email ?? ""} />
      </main>
    </>
  );
}
