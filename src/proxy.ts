import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import {
  AUTH_ROUTES,
  SUPABASE_PUBLISHABLE_KEY,
  SUPABASE_URL,
} from "./lib/supabase/env";

/**
 * Renova a sessão do Supabase a cada requisição e protege as rotas do app:
 * sem sessão, o app leva a /entrar; com sessão, as telas de entrada levam ao app.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
        for (const [key, value] of Object.entries(headers ?? {})) {
          response.headers.set(key, value);
        }
      },
    },
  });

  // Valida o token (e renova se preciso) antes de decidir.
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims?.sub);
  const { pathname, search } = request.nextUrl;

  const redirectTo = (path: string, next?: string) => {
    const url = request.nextUrl.clone();
    url.pathname = path;
    url.search = "";
    if (next) url.searchParams.set("next", next);
    const redirect = NextResponse.redirect(url);
    // Mantém os cookies renovados no redirecionamento.
    for (const cookie of response.cookies.getAll()) {
      redirect.cookies.set(cookie);
    }
    return redirect;
  };

  const isAppRoute =
    pathname === "/" ||
    pathname.startsWith("/onboarding") ||
    pathname === "/nova-senha";

  if (!signedIn && isAppRoute) {
    return redirectTo(
      "/entrar",
      pathname === "/" ? undefined : pathname + search,
    );
  }

  if (signedIn && AUTH_ROUTES.includes(pathname)) {
    return redirectTo("/");
  }

  return response;
}

export const config = {
  matcher: [
    // Tudo, menos estáticos, imagens e a marca.
    "/((?!_next/static|_next/image|brand/|icon.svg|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
