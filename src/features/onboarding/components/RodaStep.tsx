"use client";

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
import { type Layer, LifeWheel } from "./LifeWheel";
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

const LAYERS: { id: Layer; label: string; caption: string }[] = [
  { id: "current", label: "Hoje", caption: "satisfação atual" },
  {
    id: "desired",
    label: `${PLAN_YEAR}`,
    caption: `onde quero chegar até o fim de ${PLAN_YEAR}`,
  },
];

export function RodaStep() {
  const state = useOnboardingState();
  const scores = state.wheel.scores;
  const currentDone = AREAS.every((a) => scores[a].current !== null);
  const [layer, setLayer] = useState<Layer>(
    currentDone ? "desired" : "current",
  );
  const [active, setActive] = useState<AreaId | null>(null);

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
      eyebrow="Etapa 2 · Roda da Vida"
      title={
        <>
          Quão <em className="text-ember">cheia</em> está cada parte da sua
          vida?
        </>
      }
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
    >
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-12">
        <div className="flex flex-col items-center gap-4 lg:sticky lg:top-6">
          <div
            role="tablist"
            aria-label="Camada que está sendo editada"
            className="flex w-full max-w-md rounded-full border border-line bg-surface p-1"
          >
            {LAYERS.map((item) => {
              const selected = item.id === layer;
              const filled = AREAS.filter(
                (a) => scores[a][item.id] !== null,
              ).length;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setLayer(item.id)}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2 text-sm transition ${
                    selected
                      ? "bg-foreground text-background"
                      : "text-muted hover:text-foreground"
                  }`}
                >
                  <LayerSwatch layer={item.id} />
                  <span className="font-medium">{item.label}</span>
                  <span className="text-xs opacity-75 tabular-nums">
                    {filled}/10
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-sm text-muted">
            Editando:{" "}
            <span className="font-medium text-foreground">
              {LAYERS.find((l) => l.id === layer)?.caption}
            </span>
          </p>
          <LifeWheel
            scores={scores}
            layer={layer}
            onChange={change}
            active={active}
            onActiveChange={setActive}
            className="w-full max-w-[560px]"
          />
        </div>

        <ScoreList
          active={active}
          onActiveChange={setActive}
          onChange={change}
        />
      </div>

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

function LayerSwatch({ layer }: { layer: Layer }) {
  return layer === "current" ? (
    <span aria-hidden className="size-2.5 rounded-sm bg-ember" />
  ) : (
    <span aria-hidden className="h-0.5 w-3 rounded-full bg-current" />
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
    <div className="overflow-hidden rounded-3xl border border-line bg-surface">
      <div className="grid grid-cols-[1fr_auto_auto] items-center gap-x-3 border-b border-line px-5 py-3 text-xs font-medium tracking-wide text-muted uppercase">
        <span>Área</span>
        <span className="flex w-16 items-center justify-center gap-1.5">
          <LayerSwatch layer="current" /> Hoje
        </span>
        <span className="flex w-16 items-center justify-center gap-1.5">
          <LayerSwatch layer="desired" /> {PLAN_YEAR}
        </span>
      </div>
      <ul>
        {AREAS.map((area) => {
          const { current, desired } = scores[area];
          const gap =
            current !== null && desired !== null ? desired - current : null;
          return (
            <li
              key={area}
              onPointerEnter={() => onActiveChange(area)}
              onPointerLeave={() => onActiveChange(null)}
              className={`grid grid-cols-[1fr_auto_auto] items-center gap-x-3 border-b border-line px-5 py-2.5 last:border-b-0 transition-colors ${
                active === area ? "bg-ember-soft/60" : ""
              }`}
            >
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-sm">
                  {AREA_META[area].label}
                </span>
                {gap !== null && (
                  <span
                    className={`text-xs tabular-nums ${
                      gap > 0
                        ? "text-ember-strong"
                        : gap < 0
                          ? "text-flame-baixo"
                          : "text-muted"
                    }`}
                  >
                    {gap > 0
                      ? `+${gap} até ${PLAN_YEAR}`
                      : gap < 0
                        ? `${gap}: aceito baixar`
                        : "manter"}
                  </span>
                )}
              </span>
              <ScoreInput
                label={`${AREA_META[area].label}, nota de hoje`}
                value={current}
                onChange={(v) => onChange(area, "current", v)}
                onFocus={() => onActiveChange(area)}
              />
              <ScoreInput
                label={`${AREA_META[area].label}, nota desejada`}
                value={desired}
                onChange={(v) => onChange(area, "desired", v)}
                onFocus={() => onActiveChange(area)}
              />
            </li>
          );
        })}
      </ul>
    </div>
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
      className="w-16 rounded-xl border border-line bg-background px-2 py-1.5 text-center text-sm tabular-nums [appearance:textfield] placeholder:text-muted/60 focus:border-ember focus:outline-none [&::-webkit-inner-spin-button]:appearance-none"
    />
  );
}
