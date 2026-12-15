"use client";

import type { AreaId } from "./catalog";
import {
  focusAreas,
  newKeyResult,
  newObjective,
  patchKeyResult,
  rateKeyResult,
} from "./okr";
import type { KeyResult, Objective, OnboardingState } from "./schema";
import { MAX_KRS } from "./schema";
import { updateOnboarding } from "./store";

function withObjective(
  state: OnboardingState,
  area: AreaId,
  recipe: (objective: Objective) => Objective,
): OnboardingState {
  const current = state.big3.objectives[area];
  if (!current) return state;
  return {
    ...state,
    big3: {
      ...state.big3,
      objectives: { ...state.big3.objectives, [area]: recipe(current) },
    },
  };
}

/** Cria objetivos vazios para áreas de foco que ainda não têm um. */
export function ensureFocusObjectives(state: OnboardingState): OnboardingState {
  const missing = focusAreas(state).filter((a) => !state.big3.objectives[a]);
  if (!missing.length) return state;
  const objectives = { ...state.big3.objectives };
  for (const area of missing) objectives[area] = newObjective(area);
  return { ...state, big3: { ...state.big3, objectives } };
}

export function setObjectiveTitle(area: AreaId, title: string) {
  updateOnboarding((s) => withObjective(s, area, (o) => ({ ...o, title })));
}

export function addKeyResult(area: AreaId) {
  updateOnboarding((s) =>
    withObjective(s, area, (o) =>
      o.keyResults.length >= MAX_KRS
        ? o
        : { ...o, keyResults: [...o.keyResults, newKeyResult()] },
    ),
  );
}

export function removeKeyResult(area: AreaId, id: string) {
  updateOnboarding((s) =>
    withObjective(s, area, (o) =>
      o.keyResults.length <= 1
        ? o
        : { ...o, keyResults: o.keyResults.filter((kr) => kr.id !== id) },
    ),
  );
}

function mapKeyResult(
  area: AreaId,
  id: string,
  recipe: (kr: KeyResult) => KeyResult,
) {
  updateOnboarding((s) =>
    withObjective(s, area, (o) => ({
      ...o,
      keyResults: o.keyResults.map((kr) => (kr.id === id ? recipe(kr) : kr)),
    })),
  );
}

/** Edita um KR; mudar a meta zera a nota de confiança. */
export function editKeyResult(
  area: AreaId,
  id: string,
  patch: Partial<KeyResult>,
) {
  mapKeyResult(area, id, (kr) => patchKeyResult(kr, patch));
}

export function rate(area: AreaId, id: string, confidence: number) {
  mapKeyResult(area, id, (kr) => rateKeyResult(kr, confidence));
}

export function setLowConfidenceNote(area: AreaId, id: string, note: string) {
  mapKeyResult(area, id, (kr) => ({ ...kr, lowConfidenceNote: note }));
}

export function discardObjective(area: AreaId) {
  updateOnboarding((s) => {
    const { [area]: _removed, ...rest } = s.big3.objectives;
    return { ...s, big3: { ...s.big3, objectives: rest } };
  });
}
