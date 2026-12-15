import { z } from "zod";
import ptBR from "zod/v4/locales/pt-BR.js";
import {
  AREAS,
  type AreaId,
  BURNERS,
  type BurnerId,
  CRITERIA,
  type Criterion,
  FLAMES,
  PLAN_YEAR,
  SCORE_MAX,
} from "./catalog";

z.config(ptBR());

const flame = z.enum(FLAMES).nullable();
const score = z.number().int().min(0).max(SCORE_MAX).nullable();
const isoDate = z.iso.datetime();

const flagsSchema = z.object({
  gap: z.boolean(),
  alavanca: z.boolean(),
  momento: z.boolean(),
  vontade: z.boolean(),
}) satisfies z.ZodType<Record<Criterion, boolean>>;

export const KR_KINDS = ["numeric", "milestone"] as const;

const keyResultSchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  kind: z.enum(KR_KINDS),
  unit: z.string(),
  /** Onde você estava ao planejar (KR numérico). Fica fixo. */
  start: z.number().nullable(),
  /** Valor de hoje, atualizado ao longo do ano para controle. */
  current: z.number().nullable(),
  /** Níveis de atingimento (KR numérico). Piso e Target são obrigatórios. */
  floor: z.number().nullable(),
  target: z.number().nullable(),
  stretch: z.number().nullable(),
  moonshot: z.number().nullable(),
  /** YYYY-MM-DD, ou vazio se o campo de data foi limpo. */
  deadline: z.union([z.iso.date(), z.literal("")]),
  smart: z.object({
    specific: z.boolean(),
    achievable: z.boolean(),
    relevant: z.boolean(),
  }),
  confidence: score,
  firstConfidence: score,
  lowConfidenceNote: z.string(),
});

export const MAX_KRS = 3;

const objectiveSchema = z.object({
  area: z.enum(AREAS),
  /** Área da vida (tag) onde este Big 3 mora. */
  areaId: z.string().nullable(),
  title: z.string(),
  keyResults: z.array(keyResultSchema).min(1).max(MAX_KRS),
});

const lifeAreaSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  description: z.string(),
  group: z.string(),
  emptyByChoice: z.boolean(),
});

const areaObjectiveSchema = z.object({
  id: z.string().min(1),
  areaId: z.string().min(1),
  title: z.string(),
  keyResults: z.array(keyResultSchema).min(1).max(MAX_KRS),
});

export const onboardingSchema = z.object({
  schemaVersion: z.literal(5),
  year: z.literal(PLAN_YEAR),
  updatedAt: isoDate,
  stove: z.object({
    burners: z.record(z.enum(BURNERS), z.object({ past: flame, next: flame })),
    reflection: z.string(),
  }),
  wheel: z.object({
    scores: z.record(
      z.enum(AREAS),
      z.object({ current: score, desired: score }),
    ),
    reflection: z.string(),
  }),
  priorities: z.object({
    order: z
      .array(z.enum(AREAS))
      .length(AREAS.length)
      .refine((list) => new Set(list).size === AREAS.length, {
        message: "A ordem deve conter cada área exatamente uma vez.",
      })
      .nullable(),
    flags: z.record(z.enum(AREAS), flagsSchema),
    confirmedAt: isoDate.nullable(),
  }),
  big3: z.object({
    /** Por área, para o OKR sobreviver a mudanças nas Prioridades. */
    objectives: z.partialRecord(z.enum(AREAS), objectiveSchema),
  }),
  lifeAreas: z.object({
    list: z.array(lifeAreaSchema),
    objectives: z.array(areaObjectiveSchema),
  }),
});

export type OnboardingState = z.infer<typeof onboardingSchema>;
export type LifeArea = z.infer<typeof lifeAreaSchema>;
export type AreaObjective = z.infer<typeof areaObjectiveSchema>;
export type CriterionFlags = z.infer<typeof flagsSchema>;
export type KeyResult = z.infer<typeof keyResultSchema>;
export type KrKind = KeyResult["kind"];
export type Objective = z.infer<typeof objectiveSchema>;

function mapKeys<K extends string, V>(
  keys: readonly K[],
  make: (key: K) => V,
): Record<K, V> {
  return Object.fromEntries(keys.map((k) => [k, make(k)])) as Record<K, V>;
}

export function emptyFlags(): CriterionFlags {
  return mapKeys(CRITERIA, () => false);
}

export function createEmptyState(): OnboardingState {
  return {
    schemaVersion: 5,
    year: PLAN_YEAR,
    updatedAt: new Date().toISOString(),
    stove: {
      burners: mapKeys<BurnerId, { past: null; next: null }>(BURNERS, () => ({
        past: null,
        next: null,
      })),
      reflection: "",
    },
    wheel: {
      scores: mapKeys<AreaId, { current: null; desired: null }>(AREAS, () => ({
        current: null,
        desired: null,
      })),
      reflection: "",
    },
    priorities: {
      order: null,
      flags: mapKeys(AREAS, emptyFlags),
      confirmedAt: null,
    },
    big3: { objectives: {} },
    lifeAreas: { list: [], objectives: [] },
  };
}

export type ParseResult =
  | { ok: true; state: OnboardingState }
  | { ok: false; error: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

type Raw = Record<string, unknown>;

/** v2 → v3: degraus nos KRs, área nos Big 3, áreas da vida vazias. */
function v2toV3(data: Raw): Raw {
  const big3 = isRecord(data.big3) ? data.big3 : {};
  const objectives = isRecord(big3.objectives) ? big3.objectives : {};
  const migrated = Object.fromEntries(
    Object.entries(objectives).map(([key, objective]) => {
      if (!isRecord(objective)) return [key, objective];
      const krs = Array.isArray(objective.keyResults)
        ? objective.keyResults.map((kr) =>
            isRecord(kr) ? { steps: [], ...kr } : kr,
          )
        : objective.keyResults;
      return [key, { areaId: null, ...objective, keyResults: krs }];
    }),
  );
  return {
    ...data,
    schemaVersion: 3,
    big3: { ...big3, objectives: migrated },
    lifeAreas: { list: [], objectives: [] },
  };
}

/** Aplica `migrateKr` a todos os KRs (Big 3 e áreas) e muda a versão. */
function mapAllKeyResults(
  data: Raw,
  schemaVersion: number,
  migrateKr: (kr: Raw) => Raw,
): Raw {
  const mapObjective = (objective: unknown): unknown =>
    isRecord(objective) && Array.isArray(objective.keyResults)
      ? {
          ...objective,
          keyResults: objective.keyResults.map((kr) =>
            isRecord(kr) ? migrateKr(kr) : kr,
          ),
        }
      : objective;
  const big3 = isRecord(data.big3) ? data.big3 : {};
  const objectives = isRecord(big3.objectives) ? big3.objectives : {};
  const lifeAreas = isRecord(data.lifeAreas) ? data.lifeAreas : {};
  return {
    ...data,
    schemaVersion,
    big3: {
      ...big3,
      objectives: Object.fromEntries(
        Object.entries(objectives).map(([key, objective]) => [
          key,
          mapObjective(objective),
        ]),
      ),
    },
    lifeAreas: {
      ...lifeAreas,
      objectives: Array.isArray(lifeAreas.objectives)
        ? lifeAreas.objectives.map(mapObjective)
        : lifeAreas.objectives,
    },
  };
}

/** v3 → v4: o alvo vira Target; os degraus saem (a partida fica). */
function v3toV4(data: Raw): Raw {
  return mapAllKeyResults(data, 4, ({ steps: _steps, ...kr }) => ({
    floor: null,
    stretch: null,
    moonshot: null,
    ...kr,
  }));
}

/** v4 → v5: a partida volta (vazia se a v4 a tinha descartado) e entra o atual. */
function v4toV5(data: Raw): Raw {
  return mapAllKeyResults(data, 5, (kr) => ({
    start: null,
    current: null,
    ...kr,
  }));
}

const MIGRATIONS: Record<number, (data: Raw) => Raw> = {
  1: (data) => ({ ...data, schemaVersion: 2, big3: { objectives: {} } }),
  2: v2toV3,
  3: v3toV4,
  4: v4toV5,
};

/** Leva dados de versões anteriores para a versão atual, antes de validar. */
export function migrate(raw: unknown): unknown {
  if (!isRecord(raw)) return raw;
  let data: Raw = raw;
  while (
    typeof data.schemaVersion === "number" &&
    MIGRATIONS[data.schemaVersion]
  ) {
    data = MIGRATIONS[data.schemaVersion](data);
  }
  return data;
}

export function parseState(raw: unknown): ParseResult {
  const result = onboardingSchema.safeParse(migrate(raw));
  if (result.success) return { ok: true, state: result.data };
  const first = result.error.issues[0];
  const where = first?.path.join(".") || "raiz";
  return {
    ok: false,
    error: `Formato inválido em "${where}": ${first?.message ?? "erro desconhecido"}`,
  };
}
