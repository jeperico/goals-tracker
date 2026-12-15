"use client";

import { newLifeArea } from "./areas";
import type { AreaId } from "./catalog";
import { newKeyResult, patchKeyResult, rateKeyResult } from "./okr";
import type {
  AreaObjective,
  KeyResult,
  LifeArea,
  OnboardingState,
} from "./schema";
import { MAX_KRS } from "./schema";
import { updateOnboarding } from "./store";

type LifeAreas = OnboardingState["lifeAreas"];

function withLifeAreas(recipe: (lifeAreas: LifeAreas) => LifeAreas) {
  updateOnboarding((s) => ({ ...s, lifeAreas: recipe(s.lifeAreas) }));
}

// ——— Áreas ———

export function addAreas(items: { name: string; description: string }[]) {
  withLifeAreas((la) => ({
    ...la,
    list: [
      ...la.list,
      ...items.map((item) => newLifeArea(item.name, item.description)),
    ],
  }));
}

export function editArea(id: string, patch: Partial<LifeArea>) {
  withLifeAreas((la) => ({
    ...la,
    list: la.list.map((a) => (a.id === id ? { ...a, ...patch } : a)),
  }));
}

export function moveArea(id: string, delta: number) {
  withLifeAreas((la) => {
    const from = la.list.findIndex((a) => a.id === id);
    const to = from + delta;
    if (from < 0 || to < 0 || to >= la.list.length) return la;
    const list = [...la.list];
    const [item] = list.splice(from, 1);
    list.splice(to, 0, item);
    return { ...la, list };
  });
}

/** Exclui a área, os objetivos dela e tira a área dos Big 3 que moravam nela. */
export function deleteArea(id: string) {
  updateOnboarding((s) => {
    const objectives = Object.fromEntries(
      Object.entries(s.big3.objectives).map(([key, o]) => [
        key,
        o && o.areaId === id ? { ...o, areaId: null } : o,
      ]),
    );
    return {
      ...s,
      big3: { ...s.big3, objectives },
      lifeAreas: {
        list: s.lifeAreas.list.filter((a) => a.id !== id),
        objectives: s.lifeAreas.objectives.filter((o) => o.areaId !== id),
      },
    };
  });
}

export function setBig3Area(focus: AreaId, areaId: string | null) {
  updateOnboarding((s) => {
    const objective = s.big3.objectives[focus];
    if (!objective) return s;
    return {
      ...s,
      big3: {
        ...s.big3,
        objectives: { ...s.big3.objectives, [focus]: { ...objective, areaId } },
      },
    };
  });
}

// ——— Objetivos das áreas ———

function mapObjective(
  id: string,
  recipe: (objective: AreaObjective) => AreaObjective,
) {
  withLifeAreas((la) => ({
    ...la,
    objectives: la.objectives.map((o) => (o.id === id ? recipe(o) : o)),
  }));
}

export function addAreaObjective(areaId: string) {
  withLifeAreas((la) => ({
    list: la.list.map((a) =>
      a.id === areaId ? { ...a, emptyByChoice: false } : a,
    ),
    objectives: [
      ...la.objectives,
      {
        id: crypto.randomUUID(),
        areaId,
        title: "",
        keyResults: [newKeyResult()],
      },
    ],
  }));
}

export function removeAreaObjective(id: string) {
  withLifeAreas((la) => ({
    ...la,
    objectives: la.objectives.filter((o) => o.id !== id),
  }));
}

export function setAreaObjectiveTitle(id: string, title: string) {
  mapObjective(id, (o) => ({ ...o, title }));
}

export function addAreaKeyResult(objectiveId: string) {
  mapObjective(objectiveId, (o) =>
    o.keyResults.length >= MAX_KRS
      ? o
      : { ...o, keyResults: [...o.keyResults, newKeyResult()] },
  );
}

export function removeAreaKeyResult(objectiveId: string, krId: string) {
  mapObjective(objectiveId, (o) =>
    o.keyResults.length <= 1
      ? o
      : { ...o, keyResults: o.keyResults.filter((kr) => kr.id !== krId) },
  );
}

function mapAreaKr(
  objectiveId: string,
  krId: string,
  recipe: (kr: KeyResult) => KeyResult,
) {
  mapObjective(objectiveId, (o) => ({
    ...o,
    keyResults: o.keyResults.map((kr) => (kr.id === krId ? recipe(kr) : kr)),
  }));
}

export function editAreaKeyResult(
  objectiveId: string,
  krId: string,
  patch: Partial<KeyResult>,
) {
  mapAreaKr(objectiveId, krId, (kr) => patchKeyResult(kr, patch));
}

export function rateAreaKeyResult(
  objectiveId: string,
  krId: string,
  confidence: number,
) {
  mapAreaKr(objectiveId, krId, (kr) => rateKeyResult(kr, confidence));
}
