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

export const onboardingSchema = z.object({
  schemaVersion: z.literal(1),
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
});

export type OnboardingState = z.infer<typeof onboardingSchema>;
export type CriterionFlags = z.infer<typeof flagsSchema>;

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
    schemaVersion: 1,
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
  };
}

export type ParseResult =
  | { ok: true; state: OnboardingState }
  | { ok: false; error: string };

export function parseState(raw: unknown): ParseResult {
  const result = onboardingSchema.safeParse(raw);
  if (result.success) return { ok: true, state: result.data };
  const first = result.error.issues[0];
  const where = first?.path.join(".") || "raiz";
  return {
    ok: false,
    error: `Formato inválido em "${where}": ${first?.message ?? "erro desconhecido"}`,
  };
}
