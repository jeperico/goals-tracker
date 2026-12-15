import { AREA_META, type AreaId, PLAN_YEAR } from "./catalog";
import type { KeyResult, Objective, OnboardingState } from "./schema";

export const CONFIDENCE_OK = 7;
export const DEFAULT_DEADLINE = `${PLAN_YEAR}-12-31`;
export const YEAR_START = `${PLAN_YEAR}-01-01`;

export function newKeyResult(): KeyResult {
  return {
    id: crypto.randomUUID(),
    title: "",
    kind: "numeric",
    unit: "",
    start: null,
    current: null,
    floor: null,
    target: null,
    stretch: null,
    moonshot: null,
    deadline: DEFAULT_DEADLINE,
    smart: { specific: false, achievable: false, relevant: false },
    confidence: null,
    firstConfidence: null,
    lowConfidenceNote: "",
  };
}

export function newObjective(area: AreaId): Objective {
  return { area, areaId: null, title: "", keyResults: [newKeyResult()] };
}

/** As 3 áreas de foco, na ordem das Prioridades. */
export function focusAreas(state: OnboardingState): AreaId[] {
  return state.priorities.order?.slice(0, 3) ?? [];
}

/** OKRs de áreas que saíram do top 3. */
export function orphanAreas(state: OnboardingState): AreaId[] {
  const focus = new Set(focusAreas(state));
  return (Object.keys(state.big3.objectives) as AreaId[]).filter(
    (area) => !focus.has(area),
  );
}

// ——— SMART ———

export function isMeasurable(kr: KeyResult): boolean {
  if (kr.kind === "milestone") return kr.title.trim().length > 0;
  return kr.start !== null && krDirection(kr) !== null && !startIssue(kr);
}

export function isTimeBound(kr: KeyResult): boolean {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(kr.deadline) &&
    kr.deadline >= YEAR_START &&
    kr.deadline <= DEFAULT_DEADLINE
  );
}

export function smartState(kr: KeyResult) {
  return {
    specific: kr.smart.specific,
    measurable: isMeasurable(kr),
    achievable: kr.smart.achievable,
    relevant: kr.smart.relevant,
    timeBound: isTimeBound(kr),
  };
}

/** O que falta para o KR estar completo; vazio = completo. */
export function krIssues(kr: KeyResult): string[] {
  const issues: string[] = [];
  if (!kr.title.trim()) issues.push("descrever o resultado");
  if (kr.kind === "numeric") {
    if (kr.start === null) issues.push("preencher a partida");
    if (kr.floor === null || kr.target === null) {
      issues.push("preencher piso e target");
    } else if (kr.floor === kr.target) {
      issues.push("o piso é igual ao target");
    } else if (levelsIssue(kr)) {
      issues.push(levelsIssue(kr) as string);
    } else if (startIssue(kr)) {
      issues.push(startIssue(kr) as string);
    }
  }
  if (!kr.deadline) issues.push("definir o prazo");
  else if (!isTimeBound(kr)) issues.push(`o prazo precisa ser em ${PLAN_YEAR}`);
  const unchecked = [
    !kr.smart.specific && "Específico",
    !kr.smart.achievable && "Atingível",
    !kr.smart.relevant && "Relevante",
  ].filter(Boolean);
  if (unchecked.length) issues.push(`confirmar ${unchecked.join(", ")}`);
  return issues;
}

// ——— Níveis ———

export const LEVELS = [
  {
    key: "floor",
    label: "Piso",
    meaning:
      "Ano difícil: o que você entrega mesmo com meses ruins e imprevistos.",
    required: true,
    rated: true,
  },
  {
    key: "target",
    label: "Target",
    meaning: "Ano normal, com altos e baixos. É o resultado esperado.",
    required: true,
    rated: false,
  },
  {
    key: "stretch",
    label: "Stretch",
    meaning: "Ano bom: tudo encaixa e você executa acima do plano.",
    required: false,
    rated: false,
  },
  {
    key: "moonshot",
    label: "Moonshot",
    meaning: "Ano excepcional. Muito ambicioso, mas não impossível.",
    required: false,
    rated: false,
  },
] as const satisfies readonly {
  key: keyof KeyResult;
  label: string;
  meaning: string;
  required: boolean;
  /** É o nível que a nota de confiança avalia. */
  rated: boolean;
}[];

export type LevelKey = (typeof LEVELS)[number]["key"];

/** Aumentar (piso < target) ou reduzir; null sem piso e target distintos. */
export function krDirection(kr: KeyResult): "up" | "down" | null {
  if (kr.floor === null || kr.target === null || kr.floor === kr.target) {
    return null;
  }
  return kr.target > kr.floor ? "up" : "down";
}

/**
 * Os níveis preenchidos seguem a direção, em ordem estrita, do piso ao
 * moonshot. Retorna o motivo, ou null se estiverem ok.
 */
export function levelsIssue(kr: KeyResult): string | null {
  if (kr.kind !== "numeric") return null;
  const direction = krDirection(kr);
  if (!direction) return null;
  const up = direction === "up";
  const ladder = LEVELS.map((level) => kr[level.key]).filter(
    (value): value is number => value !== null,
  );
  const ordered = ladder.every(
    (value, i) =>
      i === 0 || (up ? value > ladder[i - 1] : value < ladder[i - 1]),
  );
  return ordered
    ? null
    : `os níveis precisam ${up ? "crescer" : "diminuir"} do piso ao moonshot`;
}

/** Objetivo dos Big 3 ou de uma área: título + 1 a 3 KRs. */
type ObjectiveLike = { title: string; keyResults: KeyResult[] };

export function objectiveIssues(
  objective: ObjectiveLike | undefined,
): string[] {
  if (!objective) return ["escrever o objetivo", "criar um KR"];
  const issues: string[] = [];
  if (!objective.title.trim()) issues.push("escrever o objetivo");
  const incomplete = objective.keyResults.filter(
    (kr) => krIssues(kr).length > 0,
  ).length;
  if (incomplete) issues.push(`completar ${incomplete} KR(s)`);
  return issues;
}

/** Sem a ordem das Prioridades não há áreas de foco: nada depois dela está pronto. */
const NO_FOCUS = ["confirmar as prioridades"];

export function isKrComplete(kr: KeyResult): boolean {
  return krIssues(kr).length === 0;
}

/** Objetivo com título escrito: já entra nas etapas seguintes. */
export function isObjectiveStarted<T extends ObjectiveLike>(
  objective: T | undefined,
): objective is T {
  return Boolean(objective?.title.trim());
}

/**
 * A etapa 4 fica pronta com o OKR nº 1 (objetivo + pelo menos um KR
 * completo). Os OKRs nº 2 e nº 3 e os KRs incompletos ficam para depois.
 */
export function big3Missing(state: OnboardingState): string[] {
  const [main] = focusAreas(state);
  if (!main) return NO_FOCUS;
  const objective = state.big3.objectives[main];
  const name = AREA_META[main].short;
  const missing: string[] = [];
  if (!isObjectiveStarted(objective)) {
    missing.push(`escrever o objetivo de ${name}`);
  }
  if (!objective?.keyResults.some(isKrComplete)) {
    missing.push(`completar um KR de ${name}`);
  }
  return missing;
}

/** OKRs e KRs do Big 3 que ainda estão incompletos (não travam o avanço). */
export function big3Later(state: OnboardingState): {
  objectives: number;
  keyResults: number;
} {
  let objectives = 0;
  let keyResults = 0;
  for (const area of focusAreas(state)) {
    const objective = state.big3.objectives[area];
    if (!isObjectiveStarted(objective)) {
      objectives++;
      continue;
    }
    keyResults += objective.keyResults.filter((kr) => !isKrComplete(kr)).length;
  }
  return { objectives, keyResults };
}

/** A partida precisa estar antes do Target, na direção do KR. */
export function startIssue(kr: KeyResult): string | null {
  const direction = krDirection(kr);
  if (kr.kind !== "numeric" || kr.start === null || !direction) return null;
  const reached =
    direction === "up"
      ? kr.start >= (kr.target as number)
      : kr.start <= (kr.target as number);
  return reached ? "a partida já atinge o target" : null;
}

// ——— Controle ———

export const ACHIEVEMENT = {
  below: "Não atingido",
  floor: "Atingimento mínimo",
  target: "Atingido",
  stretch: "Superado",
  moonshot: "Extraordinário",
} as const satisfies Record<"below" | LevelKey, string>;

export type Achievement = keyof typeof ACHIEVEMENT;

/** Maior nível que o valor atual alcançou; null sem atual ou sem direção. */
export function achievement(kr: KeyResult): Achievement | null {
  const direction = krDirection(kr);
  if (kr.kind !== "numeric" || kr.current === null || !direction) return null;
  const current = kr.current;
  const reached = (value: number | null) =>
    value !== null &&
    (direction === "up" ? current >= value : current <= value);
  let best: Achievement = "below";
  for (const level of LEVELS) {
    if (reached(kr[level.key])) best = level.key;
  }
  return best;
}

/** "Atual 2.000 R$ · Atingimento mínimo", ou null sem valor atual. */
export function describeProgress(kr: KeyResult): string | null {
  const level = achievement(kr);
  if (level === null || kr.current === null) return null;
  const unit = kr.unit.trim() ? ` ${kr.unit.trim()}` : "";
  return `Atual ${formatNumber(kr.current)}${unit} · ${ACHIEVEMENT[level]}`;
}

// ——— Métrica ———

export function formatNumber(value: number): string {
  return value.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
}

export function describeMetric(kr: KeyResult): string | null {
  if (kr.kind === "milestone") return "Marco: feito ou não feito";
  const direction = krDirection(kr);
  if (!direction) return null;
  const verb = direction === "up" ? "aumentar" : "reduzir";
  const unit = kr.unit.trim() ? ` ${kr.unit.trim()}` : "";
  const levels = LEVELS.flatMap((level) => {
    const value = kr[level.key];
    return value === null ? [] : [`${level.label} ${formatNumber(value)}`];
  });
  const from =
    kr.start === null ? "" : ` a partir de ${formatNumber(kr.start)}`;
  return `${verb}${from} · ${levels.join(" · ")}${unit}`;
}

export function formatDeadline(deadline: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(deadline)) return "sem prazo";
  const [y, m, d] = deadline.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("pt-BR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// ——— Tarefa × resultado ———

const TASK_VERBS = [
  "ir",
  "fazer",
  "treinar",
  "estudar",
  "praticar",
  "malhar",
  "frequentar",
  "tentar",
  "comecar",
  "continuar",
  "manter o habito",
];

const FREQUENCY_PATTERNS = [
  /\b(todo|toda|todos os|todas as) (dia|dias|semana|semanas|mes|meses|manha|manhas|noite|noites)\b/,
  /\b\d+\s*x\s*(por|na|no|ao)\s*(dia|semana|mes)\b/,
  /\bvezes (por|na|no|ao) (dia|semana|mes)\b/,
  /\b(diariamente|semanalmente)\b/,
];

function normalize(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

/** Heurística: o texto parece tarefa ou hábito, e não um resultado. */
export function looksLikeTask(title: string): boolean {
  const text = normalize(title);
  if (!text) return false;
  if (TASK_VERBS.some((verb) => text === verb || text.startsWith(`${verb} `))) {
    return true;
  }
  return FREQUENCY_PATTERNS.some((pattern) => pattern.test(text));
}

// ——— Teste de realidade ———

/** A pergunta de confiança: sobre o Piso (numérico) ou sobre concluir o marco. */
export function confidenceQuestion(kr: KeyResult): string {
  if (kr.kind === "milestone") {
    return "Mesmo com meses ruins, quão confiante você está de concluir este marco?";
  }
  const unit = kr.unit.trim() ? ` ${kr.unit.trim()}` : "";
  const value = kr.floor === null ? "" : ` (${formatNumber(kr.floor)}${unit})`;
  return `Mesmo com meses ruins, quão confiante você está de chegar pelo menos ao Piso${value}?`;
}

export type RealityStatus = "pending" | "ok" | "low" | "kept";

export function realityStatus(kr: KeyResult): RealityStatus {
  if (kr.confidence === null) return "pending";
  if (kr.confidence >= CONFIDENCE_OK) return "ok";
  return kr.lowConfidenceNote.trim() ? "kept" : "low";
}

/** KRs do Big 3 que passam pelo teste de realidade: completos, de objetivos escritos. */
export function focusKeyResults(state: OnboardingState): KeyResult[] {
  return focusAreas(state).flatMap((area) => {
    const objective = state.big3.objectives[area];
    return isObjectiveStarted(objective)
      ? objective.keyResults.filter(isKrComplete)
      : [];
  });
}

export function realityMissing(state: OnboardingState): string[] {
  if (focusAreas(state).length === 0) return NO_FOCUS;
  const krs = focusKeyResults(state);
  const pending = krs.filter((kr) => realityStatus(kr) === "pending").length;
  const low = krs.filter((kr) => realityStatus(kr) === "low").length;
  const missing: string[] = [];
  if (pending) missing.push(`dar nota a ${pending} KR(s)`);
  if (low) missing.push(`ajustar ou justificar ${low} KR(s) com nota até 6`);
  return missing;
}

/**
 * Campos que mudam a meta avaliada: editá-los zera a confiança dada antes.
 * A nota mede o Piso (o ano difícil) a partir da partida; Target, Stretch e
 * Moonshot são os cenários melhores e o atual é controle, então não entram.
 */
const GOAL_FIELDS = [
  "title",
  "kind",
  "unit",
  "start",
  "floor",
  "deadline",
] as const satisfies readonly (keyof KeyResult)[];

/** O compromisso mudou de `before` para `after`. */
export function goalChanged(before: KeyResult, after: KeyResult): boolean {
  return GOAL_FIELDS.some((field) => before[field] !== after[field]);
}

export function patchKeyResult(
  kr: KeyResult,
  patch: Partial<KeyResult>,
): KeyResult {
  const next = { ...kr, ...patch };
  const goalChanged = GOAL_FIELDS.some(
    (field) => field in patch && patch[field] !== kr[field],
  );
  if (goalChanged && kr.confidence !== null) {
    next.confidence = null;
    next.lowConfidenceNote = "";
  }
  return next;
}

export function rateKeyResult(kr: KeyResult, confidence: number): KeyResult {
  return {
    ...kr,
    confidence,
    firstConfidence: kr.firstConfidence ?? confidence,
    lowConfidenceNote: confidence >= CONFIDENCE_OK ? "" : kr.lowConfidenceNote,
  };
}
