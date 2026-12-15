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
  start: z.number().nullable(),
  target: z.number().nullable(),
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
  title: z.string(),
  keyResults: z.array(keyResultSchema).min(1).max(MAX_KRS),
});

export const onboardingSchema = z.object({
  schemaVersion: z.literal(2),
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
});

export type OnboardingState = z.infer<typeof onboardingSchema>;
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
    schemaVersion: 2,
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
  };
}

export type ParseResult =
  | { ok: true; state: OnboardingState }
  | { ok: false; error: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Leva dados de versões anteriores para a versão atual, antes de validar. */
export function migrate(raw: unknown): unknown {
  if (!isRecord(raw)) return raw;
  let data = raw;
  if (data.schemaVersion === 1) {
    data = { ...data, schemaVersion: 2, big3: { objectives: {} } };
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
