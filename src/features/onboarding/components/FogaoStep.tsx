"use client";

import { ArrowDownRight, ArrowUpRight, Equal, Info } from "lucide-react";
import { useState } from "react";
import { playFlame } from "@/features/sound/sound";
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
import { Segmented } from "./Segmented";
import { Reflection, StepPage } from "./StepPage";

type Which = "past" | "next";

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
  const count = (w: Which) => BURNERS.filter((b) => burners[b][w]).length;

  return (
    <StepPage
      step="fogao"
      title="Nenhum fogão mantém as quatro bocas no máximo."
      lede={
        <p>
          Família, amigos, saúde e trabalho disputam o mesmo gás. Marque como
          cada chama ficou em {PAST_YEAR} e como você quer que fique em{" "}
          {PLAN_YEAR}. Para uma subir, outra vai precisar baixar.
        </p>
      }
      missing={stoveMissing(state)}
      nextHref="/onboarding/roda"
      controls={
        <Segmented
          label="Ano que você está marcando"
          value={which}
          onChange={setWhich}
          controls="stove-panel"
          options={[
            {
              value: "past",
              title: String(PAST_YEAR),
              caption: `como foi · ${count("past")}/4`,
            },
            {
              value: "next",
              title: String(PLAN_YEAR),
              caption: `o que eu desejo · ${count("next")}/4`,
            },
          ]}
        />
      }
      instrument={
        <Stove
          which={which}
          onPick={(burner, flame) => {
            playFlame(FLAME_META[flame].level);
            setFlame(burner, which, flame);
            const pastWillBeDone =
              which === "past" &&
              BURNERS.every((b) => b === burner || burners[b].past);
            if (pastWillBeDone && !pastDone) setWhich("next");
          }}
        />
      }
      notes={
        <>
          <Comparison />
          {warnings.length > 0 && (
            <div
              aria-live="polite"
              className="flex gap-3 rounded-2xl bg-cobalt-soft p-5"
            >
              <Info
                aria-hidden
                className="mt-0.5 size-5 shrink-0 text-cobalt-text"
                strokeWidth={2}
              />
              <div className="flex flex-col gap-1.5">
                {warnings.map((w) => (
                  <p key={w} className="font-medium">
                    {w}
                  </p>
                ))}
                <p className="text-label text-ink-muted">
                  É só um lembrete: dá para seguir assim se fizer sentido.
                </p>
              </div>
            </div>
          )}
        </>
      }
    >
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

/**
 * O vidro do fogão: as linhas de quadra dividem o tampo em quatro zonas, uma
 * boca em cada, como uma quadra vista de cima.
 */
function Stove({
  which,
  onPick,
  className = "",
}: {
  className?: string;
  which: Which;
  onPick: (burner: BurnerId, flame: Flame) => void;
}) {
  const state = useOnboardingState();
  const burners = state.stove.burners;

  return (
    <div
      id="stove-panel"
      role="tabpanel"
      aria-label={`Fogão em ${which === "past" ? PAST_YEAR : PLAN_YEAR}`}
      className={`relative overflow-hidden rounded-3xl bg-night text-on-night dark:ring-2 dark:ring-court-on-dark ${className}`}
    >
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full"
        preserveAspectRatio="none"
        viewBox="0 0 100 100"
      >
        <rect
          className="hidden min-[520px]:inline"
          x="3"
          y="3"
          width="94"
          height="94"
          fill="none"
          stroke="var(--court-on-dark)"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
        <path
          className="hidden min-[520px]:inline"
          d="M50 0 V100"
          stroke="var(--court-on-dark)"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
        <path
          className="hidden min-[520px]:inline"
          d="M0 50 H100"
          stroke="var(--court-on-dark)"
          strokeWidth="6"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className="relative grid grid-cols-1 min-[520px]:grid-cols-2">
        {BURNERS.map((burner) => (
          <BurnerZone
            key={burner}
            burner={burner}
            which={which}
            value={burners[burner][which]}
            other={burners[burner][which === "past" ? "next" : "past"]}
            onPick={(flame) => onPick(burner, flame)}
          />
        ))}
      </div>
    </div>
  );
}

function BurnerZone({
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
    <fieldset className="flex flex-col items-center gap-2 border-t-2 border-court-on-dark px-5 pt-5 pb-5 first:border-t-0 min-[520px]:border-t-0 sm:px-6">
      <legend className="sr-only">
        {label}, {which === "past" ? PAST_YEAR : PLAN_YEAR}
      </legend>
      <div className="flex w-full items-baseline justify-between gap-2">
        <span className="font-display text-title font-semibold tracking-[-0.01em]">
          {label}
        </span>
        <span className="label text-night-muted">
          {otherYear} · {other ? FLAME_META[other].label : "—"}
        </span>
      </div>
      <Burner flame={value} size={148} />
      <div className="flex w-full gap-0.5 rounded-full bg-night-raised p-1">
        {FLAMES.map((flame) => {
          const checked = value === flame;
          return (
            <label
              key={flame}
              title={FLAME_META[flame].hint}
              className={`flex-1 cursor-pointer rounded-full px-1.5 py-2 text-center whitespace-nowrap font-display text-label font-semibold transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--cobalt-on-night)] ${
                checked
                  ? "bg-cobalt text-on-cobalt"
                  : "text-night-muted hover:bg-night-high hover:text-on-night"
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

  return (
    <table className="w-full text-left">
      <caption className="label mb-3 text-left text-ink-muted">
        {PAST_YEAR} → {PLAN_YEAR}
      </caption>
      <thead className="sr-only">
        <tr>
          <th scope="col">Boca</th>
          <th scope="col">{PAST_YEAR}</th>
          <th scope="col">{PLAN_YEAR}</th>
          <th scope="col">Mudança</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => {
          const delta =
            row.past && row.next
              ? FLAME_META[row.next].level - FLAME_META[row.past].level
              : null;
          const Icon =
            delta === null
              ? null
              : delta > 0
                ? ArrowUpRight
                : delta < 0
                  ? ArrowDownRight
                  : Equal;
          return (
            <tr key={row.id} className="border-t border-line">
              <th
                scope="row"
                className="py-3 pr-3 font-display text-body font-semibold"
              >
                {BURNER_META[row.id].label}
              </th>
              <td className="py-3 pr-2 text-ink-muted">
                {row.past ? FLAME_META[row.past].label : "—"}
              </td>
              <td className="py-3 pr-2 font-medium">
                {row.next ? FLAME_META[row.next].label : "—"}
              </td>
              <td className="py-3 text-right">
                {Icon && (
                  <span
                    className={`inline-flex items-center gap-1 text-label ${
                      delta && delta > 0
                        ? "font-semibold text-cobalt-text"
                        : "text-ink-muted"
                    }`}
                  >
                    <Icon aria-hidden className="size-4" strokeWidth={2} />
                    {delta && delta > 0
                      ? "sobe"
                      : delta && delta < 0
                        ? "baixa"
                        : "mantém"}
                  </span>
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
