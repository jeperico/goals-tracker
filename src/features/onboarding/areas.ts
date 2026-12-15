import { AREA_META, type AreaId } from "./catalog";
import {
  CONFIDENCE_OK,
  focusAreas,
  isKrComplete,
  isObjectiveStarted,
  objectiveIssues,
} from "./okr";
import type {
  AreaObjective,
  KeyResult,
  LifeArea,
  Objective,
  OnboardingState,
} from "./schema";

/** A partir de quantos objetivos numa área o aviso de volume aparece. */
export const VOLUME_WARN_ABOVE = 3;

export function normalizeName(name: string): string {
  return name.trim().toLocaleLowerCase("pt-BR");
}

export function newLifeArea(name: string, description = ""): LifeArea {
  return {
    id: crypto.randomUUID(),
    name: name.trim(),
    description: description.trim(),
    group: "",
    emptyByChoice: false,
  };
}

/** Já existe outra área com esse nome (sem diferenciar maiúsculas)? */
export function nameTaken(
  list: LifeArea[],
  name: string,
  exceptId?: string,
): boolean {
  const key = normalizeName(name);
  return list.some((a) => a.id !== exceptId && normalizeName(a.name) === key);
}

/**
 * Lê uma lista colada: uma área por linha, "Nome" ou "Nome — descrição"
 * (aceita —, – ou " - "). Ignora linhas vazias e nomes repetidos.
 */
export function parseAreaList(
  text: string,
  existing: LifeArea[],
): { areas: { name: string; description: string }[]; duplicates: string[] } {
  const seen = new Set(existing.map((a) => normalizeName(a.name)));
  const areas: { name: string; description: string }[] = [];
  const duplicates: string[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim().replace(/^[-*•]\s+/, "");
    if (!line) continue;
    const match = line.match(/^(.+?)\s+[—–-]\s+(.+)$/);
    const name = (match ? match[1] : line).trim();
    const description = match ? match[2].trim() : "";
    const key = normalizeName(name);
    if (seen.has(key)) {
      duplicates.push(name);
      continue;
    }
    seen.add(key);
    areas.push({ name, description });
  }
  return { areas, duplicates };
}

/** Áreas agrupadas pelo grupo, na ordem em que aparecem; sem grupo por último. */
export function groupAreas(
  list: LifeArea[],
): { group: string; areas: LifeArea[] }[] {
  const groups = new Map<string, LifeArea[]>();
  for (const area of list) {
    const key = area.group.trim();
    if (!key) continue;
    groups.set(key, [...(groups.get(key) ?? []), area]);
  }
  const result = [...groups].map(([group, areas]) => ({ group, areas }));
  const ungrouped = list.filter((a) => !a.group.trim());
  if (ungrouped.length) result.push({ group: "", areas: ungrouped });
  return result;
}

export function knownGroups(list: LifeArea[]): string[] {
  return [...new Set(list.map((a) => a.group.trim()).filter(Boolean))];
}

// ——— Big 3 dentro das áreas ———

/** Os objetivos dos Big 3 atuais (áreas de foco), na ordem das Prioridades. */
/** Objetivos dos Big 3 já escritos; os sem objetivo ficam para depois. */
export function big3Objectives(state: OnboardingState): Objective[] {
  return focusAreas(state)
    .map((area) => state.big3.objectives[area])
    .filter((o): o is Objective => isObjectiveStarted(o));
}

/** Áreas de foco cujo OKR ainda não tem objetivo escrito. */
export function big3Pending(state: OnboardingState): AreaId[] {
  return focusAreas(state).filter(
    (area) => !isObjectiveStarted(state.big3.objectives[area]),
  );
}

export function big3InArea(
  state: OnboardingState,
  areaId: string,
): Objective[] {
  return big3Objectives(state).filter((o) => o.areaId === areaId);
}

export function areaObjectivesOf(
  state: OnboardingState,
  areaId: string,
): AreaObjective[] {
  return state.lifeAreas.objectives.filter((o) => o.areaId === areaId);
}

// ——— Etapa 6: Áreas ———

export function areasMissing(state: OnboardingState): string[] {
  const missing: string[] = [];
  const list = state.lifeAreas.list;
  if (!list.length) missing.push("criar pelo menos uma área");
  if (list.some((a) => !a.name.trim()))
    missing.push("dar nome a todas as áreas");
  const ids = new Set(list.map((a) => a.id));
  const untagged = big3Objectives(state).filter(
    (o) => !o.areaId || !ids.has(o.areaId),
  );
  if (untagged.length) {
    missing.push(
      `escolher a área de ${untagged.map((o) => AREA_META[o.area].short).join(", ")}`,
    );
  }
  return missing;
}

// ——— Etapa 7: Objetivos por área ———

export function areaKeyResults(state: OnboardingState): KeyResult[] {
  return state.lifeAreas.objectives.flatMap((o) => o.keyResults);
}

/** O que falta numa área; vazio = completa. */
export function areaIssues(state: OnboardingState, area: LifeArea): string[] {
  if (area.emptyByChoice) return [];
  const objectives = areaObjectivesOf(state, area.id);
  const hasBig3 = big3InArea(state, area.id).length > 0;
  if (!objectives.length && !hasBig3) {
    return ["criar um objetivo ou marcar como fora de 2027"];
  }
  const issues: string[] = [];
  const incomplete = objectives.filter((o) => objectiveIssues(o).length).length;
  if (incomplete) issues.push(`completar ${incomplete} objetivo(s)`);
  const unrated = objectives
    .flatMap((o) => o.keyResults)
    .filter((kr) => kr.confidence === null).length;
  if (unrated) issues.push(`dar nota a ${unrated} KR(s)`);
  return issues;
}

export function objectivesMissing(state: OnboardingState): string[] {
  if (!state.lifeAreas.list.length) return ["criar áreas"];
  return state.lifeAreas.list
    .filter((area) => areaIssues(state, area).length)
    .map((area) => area.name || "área sem nome");
}

export function isLowConfidence(kr: KeyResult): boolean {
  return kr.confidence !== null && kr.confidence < CONFIDENCE_OK;
}

export function yearTotals(state: OnboardingState) {
  const big3 = big3Objectives(state);
  // KRs ainda incompletos ficam fora dos totais até serem completados.
  const big3Krs = big3.flatMap((o) => o.keyResults.filter(isKrComplete));
  const areaKrs = areaKeyResults(state);
  return {
    objectives: big3.length + state.lifeAreas.objectives.length,
    keyResults: big3Krs.length + areaKrs.length,
    lowConfidence: [...big3Krs, ...areaKrs].filter(isLowConfidence).length,
    areasPending: objectivesMissing(state).length,
  };
}

export function averageConfidence(krs: KeyResult[]): number | null {
  const rated = krs.filter((kr) => kr.confidence !== null);
  if (!rated.length) return null;
  return (
    rated.reduce((sum, kr) => sum + (kr.confidence ?? 0), 0) / rated.length
  );
}

/** Impacto de excluir uma área (para a confirmação). */
export function deletionImpact(state: OnboardingState, areaId: string) {
  const objectives = areaObjectivesOf(state, areaId);
  return {
    objectives: objectives.length,
    keyResults: objectives.reduce((n, o) => n + o.keyResults.length, 0),
    big3: big3InArea(state, areaId).length,
  };
}
