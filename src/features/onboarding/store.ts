"use client";

import { useSyncExternalStore } from "react";
import {
  localStorageRepository,
  type OnboardingRepository,
} from "./repository";
import { createEmptyState, type OnboardingState } from "./schema";

export type Snapshot =
  | { status: "loading" }
  | { status: "ready"; state: OnboardingState }
  | { status: "corrupt"; raw: string; error: string };

const LOADING: Snapshot = { status: "loading" };

const repo: OnboardingRepository = localStorageRepository;
let snapshot: Snapshot = LOADING;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function loadFromRepo() {
  const result = repo.load();
  snapshot =
    result.kind === "ok"
      ? { status: "ready", state: result.state }
      : result.kind === "empty"
        ? { status: "ready", state: createEmptyState() }
        : { status: "corrupt", raw: result.raw, error: result.error };
}

let unsubscribeExternal: (() => void) | null = null;

function subscribe(listener: () => void) {
  if (snapshot.status === "loading") {
    loadFromRepo();
    queueMicrotask(emit);
  }
  listeners.add(listener);
  if (!unsubscribeExternal) {
    unsubscribeExternal = repo.subscribeExternal(() => {
      loadFromRepo();
      emit();
    });
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && unsubscribeExternal) {
      unsubscribeExternal();
      unsubscribeExternal = null;
    }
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
  repo.save(state);
  snapshot = { status: "ready", state };
  emit();
}

/** Aplica uma alteração imutável ao estado e salva na hora. */
export function updateOnboarding(
  recipe: (state: OnboardingState) => OnboardingState,
) {
  if (snapshot.status !== "ready") return;
  commit({ ...recipe(snapshot.state), updatedAt: new Date().toISOString() });
}

/** Substitui tudo (importação), mantendo o arquivo exatamente como veio. */
export function replaceOnboarding(state: OnboardingState) {
  commit(state);
}

export function resetOnboarding() {
  repo.clear();
  snapshot = { status: "ready", state: createEmptyState() };
  emit();
}
