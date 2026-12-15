"use client";

import { useSyncExternalStore } from "react";
import { playError } from "@/features/sound/sound";
import {
  localPlan,
  NotSignedInError,
  type PlanRepository,
  supabaseRepository,
} from "./repository";
import { createEmptyState, type OnboardingState } from "./schema";

/** Estado do salvamento na nuvem. */
export type SyncStatus = "saved" | "pending" | "saving" | "error" | "conflict";

export type Snapshot =
  | { status: "loading" }
  | {
      status: "ready";
      state: OnboardingState;
      sync: SyncStatus;
      /** Aviso único (ex.: dados trazidos do navegador). */
      notice: "migrated" | null;
    }
  | { status: "corrupt"; raw: string; error: string }
  | { status: "failed"; message: string; signedOut: boolean };

const LOADING: Snapshot = { status: "loading" };
const SAVE_DELAY = 600;

const repo: PlanRepository = supabaseRepository;
let snapshot: Snapshot = LOADING;
let started = false;
/** Versão (updated_at) da nuvem que esta aba leu por último; null = sem linha. */
let version: string | null = null;
let saveTimer: ReturnType<typeof setTimeout> | null = null;
let saving = false;
let dirtyWhileSaving = false;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function setReady(
  state: OnboardingState,
  sync: SyncStatus,
  notice = readyNotice(),
) {
  snapshot = { status: "ready", state, sync, notice };
  emit();
}

function readyNotice() {
  return snapshot.status === "ready" ? snapshot.notice : null;
}

function setSync(sync: SyncStatus) {
  if (snapshot.status !== "ready") return;
  snapshot = { ...snapshot, sync };
  emit();
}

async function load() {
  try {
    const cloud = await repo.load();
    if (cloud.kind === "ok") {
      version = cloud.version;
      setReady(cloud.state, "saved", null);
      return;
    }
    if (cloud.kind === "corrupt") {
      version = cloud.version;
      snapshot = { status: "corrupt", raw: cloud.raw, error: cloud.error };
      emit();
      return;
    }
    // Conta vazia: traz o que estiver neste navegador (primeiro login).
    version = null;
    const local = localPlan.load();
    if (local.kind === "ok") {
      setReady(local.state, "pending", "migrated");
      const result = await saveNow();
      if (result) localPlan.archive(local.raw);
      return;
    }
    setReady(createEmptyState(), "saved", null);
  } catch (error) {
    snapshot = {
      status: "failed",
      message:
        error instanceof Error
          ? error.message
          : "Não consegui carregar o plano.",
      signedOut: error instanceof NotSignedInError,
    };
    emit();
  }
}

/** Grava o estado atual. Retorna true se gravou. */
async function saveNow(): Promise<boolean> {
  if (snapshot.status !== "ready") return false;
  if (saving) {
    dirtyWhileSaving = true;
    return false;
  }
  saving = true;
  dirtyWhileSaving = false;
  setSync("saving");
  const result = await repo.save(snapshot.state, version);
  saving = false;
  if (result.ok) {
    version = result.version;
    if (dirtyWhileSaving) {
      scheduleSave(0);
    } else {
      setSync("saved");
    }
    return true;
  }
  if (result.reason === "conflict") {
    playError();
    setSync("conflict");
  } else if (result.reason === "auth") {
    window.location.assign(
      `/entrar?next=${encodeURIComponent(window.location.pathname)}`,
    );
  } else {
    // Só avisa na primeira falha, não a cada nova tentativa.
    if (snapshot.status === "ready" && snapshot.sync !== "error") playError();
    setSync("error");
  }
  return false;
}

function scheduleSave(delay = SAVE_DELAY) {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveTimer = null;
    void saveNow();
  }, delay);
}

function flushOnLeave() {
  if (snapshot.status === "ready" && snapshot.sync === "pending") {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = null;
    void saveNow();
  }
}

function warnBeforeUnload(event: BeforeUnloadEvent) {
  if (
    snapshot.status === "ready" &&
    (snapshot.sync === "pending" || snapshot.sync === "saving")
  ) {
    event.preventDefault();
  }
}

function subscribe(listener: () => void) {
  if (!started) {
    started = true;
    void load();
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") flushOnLeave();
    });
    window.addEventListener("beforeunload", warnBeforeUnload);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const getSnapshot = () => snapshot;
const getServerSnapshot = () => LOADING;

export function useOnboarding(): Snapshot {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** Para componentes renderizados dentro do <OnboardingGate>, onde o estado já carregou. */
export function useOnboardingState(): OnboardingState {
  const snap = useOnboarding();
  if (snap.status !== "ready") {
    throw new Error("useOnboardingState usado fora do OnboardingGate.");
  }
  return snap.state;
}

function commit(state: OnboardingState) {
  // Em conflito, não grava nada até a pessoa carregar a versão mais recente.
  const blocked = snapshot.status === "ready" && snapshot.sync === "conflict";
  setReady(state, blocked ? "conflict" : "pending");
  if (!blocked) scheduleSave();
}

/** Aplica uma alteração imutável ao estado e agenda o salvamento. */
export function updateOnboarding(
  recipe: (state: OnboardingState) => OnboardingState,
) {
  if (snapshot.status !== "ready") return;
  commit({ ...recipe(snapshot.state), updatedAt: new Date().toISOString() });
}

/** Substitui tudo (importação), mantendo o arquivo exatamente como veio. */
export function replaceOnboarding(state: OnboardingState) {
  if (snapshot.status === "corrupt") {
    setReady(state, "pending", null);
    scheduleSave(0);
    return;
  }
  commit(state);
}

/** Recomeça do zero (recuperação de dados corrompidos). */
export function resetOnboarding() {
  setReady(createEmptyState(), "pending", null);
  scheduleSave(0);
}

/** Tenta salvar de novo depois de um erro. */
export function retrySave() {
  void saveNow();
}

/** Descarta o que não foi salvo e carrega a versão mais recente da nuvem. */
export function reloadFromCloud() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = null;
  snapshot = LOADING;
  emit();
  void load();
}

export function dismissNotice() {
  if (snapshot.status !== "ready") return;
  snapshot = { ...snapshot, notice: null };
  emit();
}
