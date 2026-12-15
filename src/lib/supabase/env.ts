/**
 * Configuração pública do Supabase. A chave publicável é segura no navegador:
 * quem protege os dados é o RLS no banco. Nenhuma chave secreta entra no app.
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

/** Rotas públicas de autenticação (quem já está logado é levado ao app). */
export const AUTH_ROUTES = ["/entrar", "/criar-conta", "/esqueci-senha"];

/**
 * Aceita só caminhos internos como destino depois do login, para não virar
 * redirecionamento aberto (ex.: `//evil.com` ou `/\\evil.com`).
 */
export function safeNext(next: string | null | undefined): string {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return "/";
  if (next.includes("\\") || next.includes("\n") || next.includes("\r")) {
    return "/";
  }
  return next;
}
