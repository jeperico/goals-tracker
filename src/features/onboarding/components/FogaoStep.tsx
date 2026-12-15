"use client";

import { useState } from "react";
import {
  BURNER_META,
  BURNERS,
  type BurnerId,
  FLAME_META,
  FLAMES,
  type Flame,
  PAST_YEAR,
  PLAN_YEAR,
} from "../catalog";
import { stoveMissing, stoveWarnings } from "../progress";
import { updateOnboarding, useOnboardingState } from "../store";
import { Burner } from "./Burner";
import { Reflection, StepPage } from "./StepPage";

type Which = "past" | "next";

const YEAR_TABS: { id: Which; year: number; caption: string }[] = [
  { id: "past", year: PAST_YEAR, caption: "como foi" },
  { id: "next", year: PLAN_YEAR, caption: "o que eu desejo" },
];

function setFlame(burner: BurnerId, which: Which, flame: Flame) {
  updateOnboarding((s) => ({
    ...s,
    stove: {
      ...s.stove,
      burners: {
        ...s.stove.burners,
        [burner]: { ...s.stove.burners[burner], [which]: flame },
      },
    },
  }));
}

export function FogaoStep() {
  const state = useOnboardingState();
  const burners = state.stove.burners;
  const pastDone = BURNERS.every((b) => burners[b].past);
  const [which, setWhich] = useState<Which>(pastDone ? "next" : "past");
  const warnings = stoveWarnings(state);

  return (
    <StepPage
      step="fogao"
      eyebrow="Etapa 1 · As quatro bocas"
      title={
        <>
          Nenhum fogão mantém <em className="text-ember">as quatro bocas</em> no
          máximo.
        </>
      }
      lede={
        <p>
          Família, amigos, saúde e trabalho disputam o mesmo gás. Marque como
          cada chama ficou em {PAST_YEAR} e como você quer que fique em{" "}
          {PLAN_YEAR}. Para uma subir, outra provavelmente vai precisar baixar.
        </p>
      }
      missing={stoveMissing(state)}
      nextHref="/onboarding/roda"
    >
      <div
        role="tablist"
        aria-label="Ano"
        className="flex w-full max-w-md self-start rounded-full border border-line bg-surface p-1"
      >
        {YEAR_TABS.map((tab) => {
          const active = tab.id === which;
          const filled = BURNERS.filter((b) => burners[b][tab.id]).length;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls="stove-panel"
              onClick={() => setWhich(tab.id)}
              className={`flex flex-1 flex-col items-center rounded-full px-4 py-2 transition ${
                active
                  ? "bg-foreground text-background"
                  : "text-muted hover:text-foreground"
              }`}
            >
              <span className="font-display text-lg leading-none tabular-nums">
                {tab.year}
              </span>
              <span className="text-xs opacity-80">
                {tab.caption} · {filled}/4
              </span>
            </button>
          );
        })}
      </div>

      <div
        id="stove-panel"
        role="tabpanel"
        className="rounded-[2rem] bg-[oklch(0.2_0.01_50)] p-4 shadow-[inset_0_1px_0_oklch(1_0_0/0.06),0_30px_60px_-30px_oklch(0.2_0.05_40/0.6)] sm:p-8"
      >
        <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 sm:gap-6">
          {BURNERS.map((burner) => (
            <BurnerCard
              key={burner}
              burner={burner}
              which={which}
              value={burners[burner][which]}
              other={burners[burner][which === "past" ? "next" : "past"]}
              onPick={(flame) => {
                setFlame(burner, which, flame);
                const pastWillBeDone =
                  which === "past" &&
                  BURNERS.every((b) => b === burner || burners[b].past);
                if (pastWillBeDone && !pastDone) setWhich("next");
              }}
            />
          ))}
        </div>
      </div>

      {warnings.length > 0 && (
        <div
          aria-live="polite"
          className="animate-rise flex gap-3 rounded-2xl border border-warn/40 bg-warn-soft px-5 py-4 text-sm"
        >
          <span aria-hidden className="text-lg leading-none">
            ⚠
          </span>
          <div className="flex flex-col gap-1">
            {warnings.map((w) => (
              <p key={w}>{w}</p>
            ))}
            <p className="text-muted">
              É só um lembrete: você pode seguir assim se fizer sentido.
            </p>
          </div>
        </div>
      )}

      <Comparison />

      <Reflection
        id="stove-reflection"
        question={`Qual boca eu deixei apagar sem perceber em ${PAST_YEAR}?`}
        hint="Não precisa ser a que ficou mais baixa: é a que saiu do radar."
        value={state.stove.reflection}
        onChange={(reflection) =>
          updateOnboarding((s) => ({ ...s, stove: { ...s.stove, reflection } }))
        }
      />
    </StepPage>
  );
}

function BurnerCard({
  burner,
  which,
  value,
  other,
  onPick,
}: {
  burner: BurnerId;
  which: Which;
  value: Flame | null;
  other: Flame | null;
  onPick: (flame: Flame) => void;
}) {
  const label = BURNER_META[burner].label;
  const otherYear = which === "past" ? PLAN_YEAR : PAST_YEAR;

  return (
    <fieldset className="flex flex-col items-center gap-4 rounded-3xl bg-[oklch(0.24_0.01_50)] px-4 pt-5 pb-4 text-[oklch(0.94_0.01_80)]">
      <legend className="sr-only">
        {label}, {which === "past" ? PAST_YEAR : PLAN_YEAR}
      </legend>
      <div className="flex w-full items-baseline justify-between px-1">
        <span className="font-display text-xl">{label}</span>
        <span className="text-xs text-[oklch(0.7_0.015_70)]">
          {other
            ? `${otherYear}: ${FLAME_META[other].label}`
            : `${otherYear}: —`}
        </span>
      </div>
      <Burner flame={value} size={150} />
      <div className="grid w-full grid-cols-4 gap-1 rounded-full bg-[oklch(0.17_0.01_50)] p-1">
        {FLAMES.map((flame) => {
          const checked = value === flame;
          return (
            <label
              key={flame}
              title={FLAME_META[flame].hint}
              className={`relative cursor-pointer rounded-full px-1 py-2 text-center text-xs font-medium transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[var(--ember)] ${
                checked
                  ? "bg-[oklch(0.94_0.01_80)] text-[oklch(0.2_0.01_50)]"
                  : "text-[oklch(0.75_0.015_70)] hover:text-white"
              }`}
            >
              <input
                type="radio"
                name={`${burner}-${which}`}
                value={flame}
                checked={checked}
                onChange={() => onPick(flame)}
                className="sr-only"
              />
              <span
                aria-hidden
                className="mr-1 inline-block size-1.5 rounded-full align-middle"
                style={{ background: `var(--flame-${flame})` }}
              />
              {FLAME_META[flame].label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function Comparison() {
  const state = useOnboardingState();
  const rows = BURNERS.map((b) => ({ id: b, ...state.stove.burners[b] }));
  if (!rows.some((r) => r.past || r.next)) return null;

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-sm font-medium text-muted">
        {PAST_YEAR} → {PLAN_YEAR}
      </h2>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {rows.map((row) => {
          const delta =
            row.past && row.next
              ? FLAME_META[row.next].level - FLAME_META[row.past].level
              : null;
          return (
            <li
              key={row.id}
              className="flex flex-col gap-1 rounded-2xl border border-line bg-surface px-4 py-3"
            >
              <span className="text-sm font-medium">
                {BURNER_META[row.id].label}
              </span>
              <span className="flex items-center gap-1.5 text-sm text-muted">
                <FlameDot flame={row.past} />
                {row.past ? FLAME_META[row.past].label : "—"}
                <span aria-hidden>→</span>
                <FlameDot flame={row.next} />
                <span className="text-foreground">
                  {row.next ? FLAME_META[row.next].label : "—"}
                </span>
              </span>
              {delta !== null && (
                <span
                  className={`text-xs ${delta > 0 ? "text-ember-strong" : delta < 0 ? "text-flame-baixo" : "text-muted"}`}
                >
                  {delta > 0
                    ? "aumenta o fogo"
                    : delta < 0
                      ? "baixa o fogo"
                      : "mantém"}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function FlameDot({ flame }: { flame: Flame | null }) {
  return (
    <span
      aria-hidden
      className="inline-block size-2 rounded-full"
      style={{
        background: flame ? `var(--flame-${flame})` : "var(--line-strong)",
      }}
    />
  );
}
