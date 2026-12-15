"use client";

import { getSupabase } from "@/lib/supabase/client";
import { type OnboardingState, parseState } from "./schema";

/**
 * Onde o plano vive. A fonte é o Supabase (tabela `plans`, uma linha por
 * usuário, protegida por RLS). O navegador guarda só o que existia antes do
 * login (origem da migração) e uma cópia de segurança.
 */

export type CloudLoad =
  | { kind: "empty" }
  | { kind: "ok"; state: OnboardingState; version: string }
  | { kind: "corrupt"; raw: string; error: string; version: string };

export type SaveResult =
  | { ok: true; version: string }
  | { ok: false; reason: "conflict" | "error" | "auth"; message?: string };

export interface PlanRepository {
  load(): Promise<CloudLoad>;
  /** Grava se a nuvem ainda está na `version` lida (null = ainda não existe). */
  save(state: OnboardingState, version: string | null): Promise<SaveResult>;
}

export class NotSignedInError extends Error {
  constructor() {
    super("Sessão expirada. Entre de novo.");
  }
}

async function currentUserId(): Promise<string> {
  const { data } = await getSupabase().auth.getUser();
  if (!data.user) throw new NotSignedInError();
  return data.user.id;
}

export const supabaseRepository: PlanRepository = {
  async load() {
    const userId = await currentUserId();
    const { data, error } = await getSupabase()
      .from("plans")
      .select("data, updated_at")
      .eq("user_id", userId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) return { kind: "empty" };
    const parsed = parseState(data.data);
    return parsed.ok
      ? { kind: "ok", state: parsed.state, version: data.updated_at }
      : {
          kind: "corrupt",
          raw: JSON.stringify(data.data, null, 2),
          error: parsed.error,
          version: data.updated_at,
        };
  },

  async save(state, version) {
    let userId: string;
    try {
      userId = await currentUserId();
    } catch {
      return { ok: false, reason: "auth" };
    }
    const row = { data: state, schema_version: state.schemaVersion };
    const plans = getSupabase().from("plans");

    if (version === null) {
      const { data, error } = await plans
        .insert({ user_id: userId, ...row })
        .select("updated_at")
        .single();
      if (error) {
        // Já existe uma linha: outra aba ou aparelho criou antes.
        if (error.code === "23505") return { ok: false, reason: "conflict" };
        return { ok: false, reason: "error", message: error.message };
      }
      return { ok: true, version: data.updated_at };
    }

    const { data, error } = await plans
      .update(row)
      .eq("user_id", userId)
      .eq("updated_at", version)
      .select("updated_at")
      .maybeSingle();
    if (error) return { ok: false, reason: "error", message: error.message };
    // Nenhuma linha com essa versão: alguém salvou depois da nossa leitura.
    if (!data) return { ok: false, reason: "conflict" };
    return { ok: true, version: data.updated_at };
  },
};

// ——— Navegador: origem da migração e cópia de segurança ———

const LOCAL_KEY = "goals-tracker:onboarding:2027";
const BACKUP_KEY = "goals-tracker:onboarding:2027:backup";

export type LocalLoad =
  | { kind: "empty" }
  | { kind: "ok"; state: OnboardingState; raw: string }
  | { kind: "corrupt"; raw: string; error: string };

export const localPlan = {
  load(): LocalLoad {
    const raw = window.localStorage.getItem(LOCAL_KEY);
    if (raw === null) return { kind: "empty" };
    try {
      const parsed = parseState(JSON.parse(raw));
      return parsed.ok
        ? { kind: "ok", state: parsed.state, raw }
        : { kind: "corrupt", raw, error: parsed.error };
    } catch {
      return { kind: "corrupt", raw, error: "O conteúdo salvo não é JSON." };
    }
  },
  /** Depois de migrar: guarda uma cópia de segurança e para de usar a chave antiga. */
  archive(raw: string) {
    window.localStorage.setItem(BACKUP_KEY, raw);
    window.localStorage.removeItem(LOCAL_KEY);
  },
};
