import type { EmailOtpType } from "@supabase/supabase-js";
import { type NextRequest, NextResponse } from "next/server";
import { safeNext } from "@/lib/supabase/env";
import { getServerSupabase } from "@/lib/supabase/server";

/**
 * Recebe o link do e-mail (recuperação de senha) e troca pelo login.
 * Aceita os dois formatos do Supabase: `?code=` (PKCE) e `?token_hash=&type=`.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const fallback = type === "recovery" || code ? "/nova-senha" : "/";
  const next = safeNext(searchParams.get("next") ?? fallback);

  const supabase = await getServerSupabase();
  let ok = false;
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    ok = !error;
  } else if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });
    ok = !error;
  }

  if (!ok) {
    return NextResponse.redirect(new URL("/entrar?erro=link", origin));
  }
  return NextResponse.redirect(new URL(next, origin));
}
