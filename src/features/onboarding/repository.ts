import { type OnboardingState, parseState } from "./schema";

export type LoadResult =
  | { kind: "empty" }
  | { kind: "ok"; state: OnboardingState }
  | { kind: "corrupt"; raw: string; error: string };

/**
 * Onde o onboarding é persistido. Hoje é o localStorage; trocar por um banco
 * depois deve mexer só numa nova implementação desta interface.
 */
export interface OnboardingRepository {
  load(): LoadResult;
  save(state: OnboardingState): void;
  clear(): void;
  /** Avisa quando os dados mudam fora desta aba. */
  subscribeExternal(onChange: () => void): () => void;
}

const KEY = "goals-tracker:onboarding:2027";

export const localStorageRepository: OnboardingRepository = {
  load() {
    const raw = window.localStorage.getItem(KEY);
    if (raw === null) return { kind: "empty" };
    let json: unknown;
    try {
      json = JSON.parse(raw);
    } catch {
      return { kind: "corrupt", raw, error: "O conteúdo salvo não é JSON." };
    }
    const parsed = parseState(json);
    return parsed.ok
      ? { kind: "ok", state: parsed.state }
      : { kind: "corrupt", raw, error: parsed.error };
  },
  save(state) {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  },
  clear() {
    window.localStorage.removeItem(KEY);
  },
  subscribeExternal(onChange) {
    const handler = (event: StorageEvent) => {
      if (event.key === KEY || event.key === null) onChange();
    };
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  },
};
