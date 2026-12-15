"use client";

import Link from "next/link";
import { useEffect, useId } from "react";
import {
  AREA_META,
  type AreaId,
  CRITERIA,
  CRITERION_META,
  PLAN_YEAR,
} from "../catalog";
import {
  big3Missing,
  focusAreas,
  isKrComplete,
  isObjectiveStarted,
  objectiveIssues,
  orphanAreas,
} from "../okr";
import {
  addKeyResult,
  discardObjective,
  editKeyResult,
  ensureFocusObjectives,
  removeKeyResult,
  setObjectiveTitle,
} from "../okrActions";
import { MAX_KRS } from "../schema";
import { updateOnboarding, useOnboardingState } from "../store";
import { KrEditor } from "./KrEditor";
import { DoneMark } from "./marks";
import { StepPage } from "./StepPage";

export function Big3Step() {
  const state = useOnboardingState();
  const focus = focusAreas(state);
  const needsSeed = focus.some((area) => !state.big3.objectives[area]);
  const orphans = orphanAreas(state);

  useEffect(() => {
    if (needsSeed) updateOnboarding(ensureFocusObjectives);
  }, [needsSeed]);

  return (
    <StepPage
      step="big3"
      title={<>Para cada foco, um resultado que você consiga provar.</>}
      lede={
        <p>
          Cada foco vira um OKR: um <strong>objetivo</strong> (aonde você quer
          chegar, em palavras) e de 1 a 3 <strong>resultados-chave</strong> (os
          números que provam que você chegou). Resultado não é tarefa: "ir à
          academia" é o caminho; "correr 5 km sem parar" é o resultado. Para
          avançar, basta o nº 1 com um KR completo; o resto você completa
          depois.
        </p>
      }
      missing={big3Missing(state)}
      nextHref="/onboarding/realidade"
    >
      {orphans.length > 0 && <OrphanNotice areas={orphans} />}

      <div className="flex flex-col gap-8">
        {focus.map((area, index) => (
          <ObjectiveBlock key={area} area={area} rank={index + 1} />
        ))}
      </div>
    </StepPage>
  );
}

function ObjectiveBlock({ area, rank }: { area: AreaId; rank: number }) {
  const state = useOnboardingState();
  const id = useId();
  const objective = state.big3.objectives[area];
  const { current, desired } = state.wheel.scores[area];
  const flags = state.priorities.flags[area];
  const marked = CRITERIA.filter((c) => flags[c]);

  if (!objective) {
    return <div className="h-64 animate-pulse rounded-2xl bg-high" />;
  }

  const issues = objectiveIssues(objective);
  // Só o nº 1 trava o avanço, e só até ter objetivo e um KR completo.
  const blocking =
    rank === 1 &&
    (!isObjectiveStarted(objective) ||
      !objective.keyResults.some(isKrComplete));
  const canAdd = objective.keyResults.length < MAX_KRS;

  return (
    <section
      aria-labelledby={`${id}-area`}
      className="overflow-hidden rounded-2xl border border-line bg-raised"
    >
      <header className="flex flex-col gap-3 border-b border-line px-5 py-5 sm:flex-row sm:items-end sm:justify-between sm:px-8">
        <div className="flex items-baseline gap-4">
          <span className="font-display text-display leading-none text-cobalt-text tabular-nums">
            {rank}
          </span>
          <div className="flex flex-col gap-1">
            <h2 id={`${id}-area`} className="font-display text-title">
              {AREA_META[area].label}
            </h2>
            <p className="flex flex-wrap gap-x-3 gap-y-1 text-label text-ink-muted">
              <span className="tabular-nums">
                Roda: {current ?? "–"} → {desired ?? "–"}
              </span>
              {marked.length > 0 && (
                <span>
                  {marked.map((c) => CRITERION_META[c].label).join(" · ")}
                </span>
              )}
            </p>
          </div>
        </div>
        <span className="text-label text-ink-muted">
          {!issues.length ? (
            <DoneMark>OKR completo</DoneMark>
          ) : blocking ? (
            `Falta: ${issues.join(", ")}`
          ) : (
            `Para depois: ${issues.join(", ")}`
          )}
        </span>
      </header>

      <div className="flex flex-col gap-6 px-5 py-6 sm:px-8">
        <div className="flex flex-col gap-2">
          <label htmlFor={`${id}-objective`} className="text-label font-medium">
            Objetivo
          </label>
          <textarea
            id={`${id}-objective`}
            rows={2}
            value={objective.title}
            onChange={(e) => setObjectiveTitle(area, e.target.value)}
            placeholder={`Aonde você quer chegar em ${PLAN_YEAR}? Ex.: Ter energia para viver o ano inteiro`}
            className="w-full resize-none rounded-lg border border-line-strong bg-surface px-4 py-3 [field-sizing:content] font-display text-title leading-snug placeholder:font-sans placeholder:text-body placeholder:text-ink-muted/70 focus:border-cobalt focus:outline-none"
          />
          <p className="text-label text-ink-muted">
            Uma frase qualitativa e inspiradora, sem números. Os números ficam
            nos KRs.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          {objective.keyResults.map((kr, index) => (
            <KrEditor
              key={kr.id}
              kr={kr}
              index={index}
              onPatch={(patch) => editKeyResult(area, kr.id, patch)}
              onRemove={
                objective.keyResults.length > 1
                  ? () => removeKeyResult(area, kr.id)
                  : undefined
              }
            />
          ))}
          <button
            type="button"
            onClick={() => addKeyResult(area)}
            disabled={!canAdd}
            className="self-start rounded-full border border-dashed border-line-strong px-4 py-2 text-label text-ink-muted transition hover:border-cobalt hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
          >
            + Adicionar KR ({objective.keyResults.length}/{MAX_KRS})
          </button>
        </div>
      </div>
    </section>
  );
}

function OrphanNotice({ areas }: { areas: AreaId[] }) {
  return (
    <div
      aria-live="polite"
      className="flex flex-col gap-3 rounded-2xl border border-cobalt/30 bg-cobalt-soft px-5 py-4 text-label"
    >
      {areas.map((area) => (
        <div
          key={area}
          className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
        >
          <p>
            Você tem um OKR para <strong>{AREA_META[area].label}</strong>, que
            saiu do top 3 das Prioridades.
          </p>
          <div className="flex gap-2">
            <Link
              href="/onboarding/prioridades"
              className="rounded-full border border-line-strong px-3 py-1.5 text-label hover:bg-raised"
            >
              Voltar às Prioridades
            </Link>
            <button
              type="button"
              onClick={() => {
                if (
                  window.confirm(
                    `Descartar o OKR de ${AREA_META[area].label}? Não dá para desfazer.`,
                  )
                ) {
                  discardObjective(area);
                }
              }}
              className="inline-flex h-9 items-center rounded-full border border-line-strong bg-raised px-4 text-label font-semibold transition-colors hover:bg-high"
            >
              Descartar
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
