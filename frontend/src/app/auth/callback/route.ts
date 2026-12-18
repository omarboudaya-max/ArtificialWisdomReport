import { NextResponse } from "next/server";
import { callbackErrorFor, RESET_PATH, safeNext } from "@/lib/auth-redirect";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"));
  let errorCode: string | undefined;
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${next}`);
    errorCode = error.code;
    console.error("auth callback", error.code ?? error.name, error.message);
  }
  const login = new URL("/login", origin);
  login.searchParams.set("error", callbackErrorFor(code, next, errorCode));
  if (next === RESET_PATH) login.searchParams.set("mode", "reset");
  else login.searchParams.set("next", next);
  return NextResponse.redirect(login);
}
