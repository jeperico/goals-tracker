"use client";

import { LogOut } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase/client";

/** E-mail da conta, ações extras (ex.: som) e "Sair", no canto do cabeçalho. */
export function AccountMenu({ children }: { children?: ReactNode }) {
  const [email, setEmail] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    getSupabase()
      .auth.getUser()
      .then(({ data }) => setEmail(data.user?.email ?? null));
  }, []);

  async function signOut() {
    setLeaving(true);
    await getSupabase().auth.signOut();
    window.location.assign("/entrar");
  }

  return (
    <div className="flex min-w-0 items-center gap-2">
      {email && (
        <span
          className="hidden max-w-[16rem] truncate text-label text-ink-muted sm:block"
          title={email}
        >
          {email}
        </span>
      )}
      {children}
      <button
        type="button"
        onClick={signOut}
        disabled={leaving}
        className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full border border-line-strong px-4 text-label font-semibold transition-colors hover:bg-high disabled:opacity-50"
      >
        <LogOut aria-hidden className="size-4" strokeWidth={2} />
        Sair
      </button>
    </div>
  );
}
