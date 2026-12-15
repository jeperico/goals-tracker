"use client";

import { MousePointerClick } from "lucide-react";
import { useState } from "react";
import {
  AREA_META,
  AREAS,
  type AreaId,
  PLAN_YEAR,
  SCORE_MAX,
} from "../catalog";
import { wheelMissing } from "../progress";
import { updateOnboarding, useOnboardingState } from "../store";
import { type Layer, LifeWheel, WheelLegend } from "./LifeWheel";
import { Segmented } from "./Segmented";
import { Reflection, StepPage } from "./StepPage";

function setScore(area: AreaId, layer: Layer, value: number) {
  updateOnboarding((s) => ({
    ...s,
    wheel: {
      ...s.wheel,
      scores: {
        ...s.wheel.scores,
        [area]: { ...s.wheel.scores[area], [layer]: value },
      },
    },
  }));
}

export function RodaStep() {
  const state = useOnboardingState();
  const scores = state.wheel.scores;
  const currentDone = AREAS.every((a) => scores[a].current !== null);
  const [layer, setLayer] = useState<Layer>(
    currentDone ? "desired" : "current",
  );
  const [active, setActive] = useState<AreaId | null>(null);
  const filled = (which: Layer) =>
    AREAS.filter((a) => scores[a][which] !== null).length;

  function change(area: AreaId, which: Layer, value: number) {
    setScore(area, which, value);
    if (which === "current" && !currentDone) {
      const willBeDone = AREAS.every(
        (a) => a === area || scores[a].current !== null,
      );
      if (willBeDone) setLayer("desired");
    }
  }

  return (
    <StepPage
      step="roda"
      title="Quão cheia está cada parte da sua vida?"
      lede={
        <p>
          Dê uma nota de 0 (centro) a 10 (borda) para a sua satisfação hoje em
          cada área. Depois, marque onde você quer chegar até o fim de{" "}
          {PLAN_YEAR}. Clique ou arraste dentro da fatia; pelo teclado, use as
          setas.
        </p>
      }
      missing={wheelMissing(state)}
      nextHref="/onboarding/prioridades"
      controls={
        <Segmented
          label="Nota que você está marcando"
          value={layer}
          onChange={setLayer}
          options={[
            {
              value: "current",
              title: "Hoje",
              caption: `atual · ${filled("current")}/10`,
            },
            {
              value: "desired",
              title: `Fim de ${PLAN_YEAR}`,
              caption: `meta · ${filled("desired")}/10`,
            },
          ]}
        />
      }
      instrument={
        <div className="flex flex-col gap-4">
          <LifeWheel
            scores={scores}
            layer={layer}
            onChange={change}
            active={active}
            onActiveChange={setActive}
            className="mx-auto w-full max-w-[600px]"
          />
          <WheelLegend />
        </div>
      }
      notes={
        <>
          <Readout area={active} />
          <ScoreList
            active={active}
            onActiveChange={setActive}
            onChange={change}
          />
        </>
      }
    >
      <Reflection
        id="wheel-reflection"
        question="Qual setor, se melhorasse, faria os outros melhorarem junto?"
        hint="Pense em efeito dominó: o que destrava o resto?"
        value={state.wheel.reflection}
        onChange={(reflection) =>
          updateOnboarding((s) => ({ ...s, wheel: { ...s.wheel, reflection } }))
        }
      />
    </StepPage>
  );
}

/** A área sob o ponteiro (ou em foco), em tamanho grande. */
function Readout({ area }: { area: AreaId | null }) {
  const state = useOnboardingState();
  if (!area) {
    return (
      <div className="flex min-h-[124px] items-center gap-3 rounded-2xl border border-dashed border-line-strong px-5 text-ink-muted">
        <MousePointerClick
          aria-hidden
          className="size-5 shrink-0"
          strokeWidth={2}
        />
        <p>Aponte para uma fatia da roda ou uma linha da lista.</p>
      </div>
    );
  }
  const { current, desired } = state.wheel.scores[area];
  const gap = current !== null && desired !== null ? desired - current : null;
  return (
    <div
      aria-live="polite"
      className="flex min-h-[124px] flex-col justify-center gap-2 rounded-2xl bg-night px-6 py-5 text-on-night dark:ring-2 dark:ring-court-on-dark"
    >
      <p className="font-display text-title font-semibold tracking-[-0.01em]">
        {AREA_META[area].label}
      </p>
      <p className="flex items-baseline gap-3 font-display tabular">
        <span className="text-display font-bold tracking-[-0.03em]">
          {current ?? "–"}
        </span>
        <span className="text-title text-night-muted">→</span>
        <span className="text-display font-bold tracking-[-0.03em] text-cobalt-on-night">
          {desired ?? "–"}
        </span>
        {gap !== null && gap !== 0 && (
          <span className="label ml-auto text-night-muted">
            {gap > 0 ? `+${gap} até ${PLAN_YEAR}` : `${gap}: aceito baixar`}
          </span>
        )}
      </p>
    </div>
  );
}

function ScoreList({
  active,
  onActiveChange,
  onChange,
}: {
  active: AreaId | null;
  onActiveChange: (area: AreaId | null) => void;
  onChange: (area: AreaId, layer: Layer, value: number) => void;
}) {
  const state = useOnboardingState();
  const scores = state.wheel.scores;

  return (
    <table className="w-full table-fixed overflow-hidden rounded-2xl border border-line bg-raised text-left">
      <thead>
        <tr className="border-b border-line">
          <th scope="col" className="label px-4 py-3 text-ink-muted">
            Área
          </th>
          <th
            scope="col"
            className="label w-[72px] py-3 text-center text-ink-muted"
          >
            Hoje
          </th>
          <th
            scope="col"
            className="label w-[84px] py-3 pr-4 text-center text-ink-muted"
          >
            {PLAN_YEAR}
          </th>
        </tr>
      </thead>
      <tbody>
        {AREAS.map((area) => {
          const { current, desired } = scores[area];
          const gap =
            current !== null && desired !== null ? desired - current : null;
          return (
            <tr
              key={area}
              onPointerEnter={() => onActiveChange(area)}
              onPointerLeave={() => onActiveChange(null)}
              className={`border-b border-line transition-colors last:border-b-0 ${
                active === area ? "bg-high" : ""
              }`}
            >
              <th scope="row" className="px-4 py-2 font-normal">
                <span className="block truncate">{AREA_META[area].label}</span>
                {gap !== null && (
                  <span
                    className={`block text-label tabular ${
                      gap > 0
                        ? "font-semibold text-cobalt-text"
                        : "text-ink-muted"
                    }`}
                  >
                    {gap > 0
                      ? `+${gap} até ${PLAN_YEAR}`
                      : gap < 0
                        ? `${gap}: aceito baixar`
                        : "manter"}
                  </span>
                )}
              </th>
              <td className="py-2 text-center">
                <ScoreInput
                  label={`${AREA_META[area].label}, nota de hoje`}
                  value={current}
                  onChange={(v) => onChange(area, "current", v)}
                  onFocus={() => onActiveChange(area)}
                />
              </td>
              <td className="py-2 pr-4 text-center">
                <ScoreInput
                  label={`${AREA_META[area].label}, nota desejada`}
                  value={desired}
                  onChange={(v) => onChange(area, "desired", v)}
                  onFocus={() => onActiveChange(area)}
                />
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function ScoreInput({
  label,
  value,
  onChange,
  onFocus,
}: {
  label: string;
  value: number | null;
  onChange: (value: number) => void;
  onFocus: () => void;
}) {
  return (
    <input
      type="number"
      inputMode="numeric"
      min={0}
      max={SCORE_MAX}
      step={1}
      aria-label={label}
      value={value ?? ""}
      placeholder="–"
      onFocus={onFocus}
      onChange={(event) => {
        const raw = event.target.value;
        if (raw === "") return;
        const n = Math.round(Number(raw));
        if (Number.isFinite(n)) onChange(Math.max(0, Math.min(SCORE_MAX, n)));
      }}
      className="h-10 w-14 rounded-lg border border-line-strong bg-surface text-center font-display text-body font-semibold tabular [appearance:textfield] placeholder:text-ink-muted focus:border-cobalt focus:outline-none [&::-webkit-inner-spin-button]:appearance-none"
    />
  );
}
