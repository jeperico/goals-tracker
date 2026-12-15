import { areasMissing, objectivesMissing } from "./areas";
import {
  AREAS,
  type AreaId,
  BURNERS,
  GAP_PRESELECT_THRESHOLD,
  STEPS,
  type StepId,
  SUMMARY_HREF,
  ZONES,
  type ZoneId,
} from "./catalog";
import { big3Missing, realityMissing } from "./okr";
import type { OnboardingState } from "./schema";

export function stoveMissing(state: OnboardingState): string[] {
  const missing: string[] = [];
  const pastLeft = BURNERS.filter((b) => !state.stove.burners[b].past).length;
  const nextLeft = BURNERS.filter((b) => !state.stove.burners[b].next).length;
  if (pastLeft) missing.push(`${pastLeft} boca(s) em 2026`);
  if (nextLeft) missing.push(`${nextLeft} boca(s) em 2027`);
  if (!state.stove.reflection.trim()) missing.push("a reflexão");
  return missing;
}

export function wheelMissing(state: OnboardingState): string[] {
  const missing: string[] = [];
  const cur = AREAS.filter((a) => state.wheel.scores[a].current === null);
  const des = AREAS.filter((a) => state.wheel.scores[a].desired === null);
  if (cur.length) missing.push(`${cur.length} nota(s) atual(is)`);
  if (des.length) missing.push(`${des.length} nota(s) desejada(s)`);
  if (!state.wheel.reflection.trim()) missing.push("a reflexão");
  return missing;
}

export function isStepComplete(state: OnboardingState, step: StepId): boolean {
  switch (step) {
    case "fogao":
      return stoveMissing(state).length === 0;
    case "roda":
      return wheelMissing(state).length === 0;
    case "prioridades":
      return state.priorities.confirmedAt !== null;
    case "big3":
      return big3Missing(state).length === 0;
    case "realidade":
      return realityMissing(state).length === 0;
    case "areas":
      return areasMissing(state).length === 0;
    case "objetivos":
      return objectivesMissing(state).length === 0;
  }
}

/** Uma etapa só pode ser aberta se todas as anteriores estiverem completas. */
export function isStepReachable(state: OnboardingState, step: StepId): boolean {
  const index = STEPS.findIndex((s) => s.id === step);
  return STEPS.slice(0, index).every((s) => isStepComplete(state, s.id));
}

export function resumeHref(state: OnboardingState): string {
  const next = STEPS.find((s) => !isStepComplete(state, s.id));
  return next ? next.href : SUMMARY_HREF;
}

export function gapOf(state: OnboardingState, area: AreaId): number {
  const { current, desired } = state.wheel.scores[area];
  if (current === null || desired === null) return 0;
  return desired - current;
}

/** Ordem inicial das prioridades: maior gap primeiro (empate mantém a ordem da roda). */
export function initialOrder(state: OnboardingState): AreaId[] {
  return [...AREAS].sort((a, b) => gapOf(state, b) - gapOf(state, a));
}

/** Primeira visita às prioridades: define a ordem pelo gap e pré-marca Gap. */
export function seedPriorities(state: OnboardingState): OnboardingState {
  if (state.priorities.order) return state;
  const flags = { ...state.priorities.flags };
  for (const area of AREAS) {
    if (gapOf(state, area) >= GAP_PRESELECT_THRESHOLD) {
      flags[area] = { ...flags[area], gap: true };
    }
  }
  return {
    ...state,
    priorities: { ...state.priorities, order: initialOrder(state), flags },
  };
}

export function areasInZone(order: AreaId[], zone: ZoneId): AreaId[] {
  const z = ZONES.find((item) => item.id === zone);
  return z ? order.slice(z.from, z.to) : [];
}

export function stoveWarnings(state: OnboardingState): string[] {
  const next = BURNERS.map((b) => state.stove.burners[b].next);
  if (next.some((f) => f === null)) return [];
  const warnings: string[] = [];
  const high = next.filter((f) => f === "alto").length;
  if (high > 2) {
    warnings.push(
      `${high} bocas no fogo alto. Dá para sustentar isso o ano inteiro?`,
    );
  }
  if (!next.some((f) => f === "baixo" || f === "apagado")) {
    warnings.push(
      "Nenhuma boca vai ceder em 2027. Toda escolha de foco tem um custo: qual chama você aceita baixar?",
    );
  }
  return warnings;
}
