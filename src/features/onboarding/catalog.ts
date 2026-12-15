export const PLAN_YEAR = 2027;
export const PAST_YEAR = PLAN_YEAR - 1;

export const FLAMES = ["alto", "medio", "baixo", "apagado"] as const;
export type Flame = (typeof FLAMES)[number];

export const FLAME_META: Record<
  Flame,
  { label: string; level: number; hint: string }
> = {
  alto: { label: "Alto", level: 3, hint: "Prioridade máxima, muita energia" },
  medio: { label: "Médio", level: 2, hint: "Atenção constante, sem excesso" },
  baixo: { label: "Baixo", level: 1, hint: "Mantendo aceso, o mínimo" },
  apagado: { label: "Apagado", level: 0, hint: "Fora do fogo por agora" },
};

export const BURNERS = ["familia", "amigos", "saude", "trabalho"] as const;
export type BurnerId = (typeof BURNERS)[number];

export const BURNER_META: Record<BurnerId, { label: string }> = {
  familia: { label: "Família" },
  amigos: { label: "Amigos" },
  saude: { label: "Saúde" },
  trabalho: { label: "Trabalho" },
};

export const AREAS = [
  "saude",
  "intelectual",
  "emocional",
  "proposito",
  "financeiro",
  "familia",
  "amoroso",
  "social",
  "criatividade",
  "plenitude",
] as const;
export type AreaId = (typeof AREAS)[number];

export const AREA_META: Record<AreaId, { label: string; short: string }> = {
  saude: { label: "Saúde e disposição", short: "Saúde" },
  intelectual: { label: "Desenvolvimento intelectual", short: "Intelecto" },
  emocional: { label: "Equilíbrio emocional", short: "Emocional" },
  proposito: { label: "Realização e propósito", short: "Propósito" },
  financeiro: { label: "Recursos financeiros", short: "Finanças" },
  familia: { label: "Família", short: "Família" },
  amoroso: { label: "Relacionamento amoroso", short: "Amor" },
  social: { label: "Vida social", short: "Social" },
  criatividade: {
    label: "Criatividade, hobbies e diversão",
    short: "Criatividade",
  },
  plenitude: { label: "Plenitude e felicidade", short: "Plenitude" },
};

export const CRITERIA = ["gap", "alavanca", "momento", "vontade"] as const;
export type Criterion = (typeof CRITERIA)[number];

export const CRITERION_META: Record<
  Criterion,
  { label: string; question: string }
> = {
  gap: {
    label: "Gap",
    question: "A distância até a nota que eu quero é grande.",
  },
  alavanca: {
    label: "Alavanca",
    question: "Melhorar esse setor puxa os outros.",
  },
  momento: {
    label: "Momento",
    question: `Faz sentido para a fase que eu quero viver em ${PLAN_YEAR}.`,
  },
  vontade: {
    label: "Vontade",
    question: "Eu quero isso de verdade, não só acho que deveria querer.",
  },
};

export const SCORE_MAX = 10;
export const GAP_PRESELECT_THRESHOLD = 3;

/** Posições (0-based) de cada zona na lista de prioridades. */
export const ZONES = [
  { id: "foco", label: `Foco ${PLAN_YEAR}`, from: 0, to: 3 },
  { id: "manutencao", label: "Manutenção", from: 3, to: 6 },
  { id: "baixo", label: "Fogo baixo", from: 6, to: 10 },
] as const;
export type ZoneId = (typeof ZONES)[number]["id"];

export function zoneOf(index: number): ZoneId {
  return ZONES.find((z) => index >= z.from && index < z.to)?.id ?? "baixo";
}

export const STEPS = [
  { id: "fogao", label: "Fogão", href: "/onboarding/fogao" },
  { id: "roda", label: "Roda da Vida", href: "/onboarding/roda" },
  { id: "prioridades", label: "Prioridades", href: "/onboarding/prioridades" },
  { id: "big3", label: "Big 3", href: "/onboarding/big3" },
  { id: "realidade", label: "Realidade", href: "/onboarding/realidade" },
  { id: "areas", label: "Áreas", href: "/onboarding/areas" },
  { id: "objetivos", label: "Objetivos", href: "/onboarding/objetivos" },
] as const;
export type StepId = (typeof STEPS)[number]["id"];
export const SUMMARY_HREF = "/onboarding/resumo";
