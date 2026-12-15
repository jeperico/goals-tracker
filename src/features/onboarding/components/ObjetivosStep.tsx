"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useId, useState } from "react";
import {
  addAreaKeyResult,
  addAreaObjective,
  editArea,
  editAreaKeyResult,
  rateAreaKeyResult,
  removeAreaKeyResult,
  removeAreaObjective,
  setAreaObjectiveTitle,
} from "../areaActions";
import {
  areaIssues,
  areaObjectivesOf,
  big3InArea,
  isLowConfidence,
  objectivesMissing,
  VOLUME_WARN_ABOVE,
  yearTotals,
} from "../areas";
import { AREA_META, PLAN_YEAR } from "../catalog";
import {
  CONFIDENCE_OK,
  confidenceQuestion,
  describeMetric,
  describeProgress,
  formatDeadline,
  objectiveIssues,
} from "../okr";
import { type AreaObjective, type LifeArea, MAX_KRS } from "../schema";
import { useOnboardingState } from "../store";
import { ConfidenceScale } from "./ConfidenceScale";
import { KrEditor } from "./KrEditor";
import { Big3Star, DoneMark } from "./marks";
import { StepPage } from "./StepPage";

export function ObjetivosStep() {
  const state = useOnboardingState();
  const list = state.lifeAreas.list;

  return (
    <StepPage
      step="objetivos"
      title={<>Em cada área, poucos objetivos que valham o ano.</>}
      lede={
        <p>
          Para cada área, escreva objetivos e, embaixo de cada um, de 1 a 3
          resultados-chave, com o mesmo rigor dos Big 3. Uma área pode ficar
          fora de {PLAN_YEAR} de propósito: o fogo apagado também é uma escolha.
        </p>
      }
      missing={objectivesMissing(state)}
      nextLabel="Concluir"
      nextHref="/onboarding/resumo"
    >
      <Totals />
      <div className="flex flex-col gap-6">
        {list.map((area) => (
          <AreaSection key={area.id} area={area} />
        ))}
      </div>
    </StepPage>
  );
}

function Totals() {
  const state = useOnboardingState();
  const totals = yearTotals(state);
  const items = [
    { label: "objetivos no ano", value: totals.objectives },
    { label: "KRs no ano", value: totals.keyResults },
    {
      label: "com confiança baixa",
      value: totals.lowConfidence,
      warn: totals.lowConfidence > 0,
    },
    {
      label: "áreas pendentes",
      value: totals.areasPending,
      warn: totals.areasPending > 0,
    },
  ];
  return (
    <dl className="grid grid-cols-2 md:sticky md:top-2 md:z-10 gap-2 rounded-2xl border border-line bg-raised p-3 sm:grid-cols-4 sm:p-4">
      {items.map((item) => (
        <div key={item.label} className="flex flex-col px-2">
          <dt className="order-2 text-label text-ink-muted">{item.label}</dt>
          <dd
            className={`order-1 font-display text-title tabular-nums ${item.warn ? "text-cobalt-text" : ""}`}
          >
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function AreaSection({ area }: { area: LifeArea }) {
  const state = useOnboardingState();
  const id = useId();
  const objectives = areaObjectivesOf(state, area.id);
  const big3 = big3InArea(state, area.id);
  const issues = areaIssues(state, area);
  const [open, setOpen] = useState(issues.length > 0);
  const krs = objectives.flatMap((o) => o.keyResults);
  const low = krs.filter(isLowConfidence).length;

  return (
    <section
      aria-labelledby={`${id}-title`}
      className="overflow-hidden rounded-2xl border border-line bg-raised"
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-body`}
        onClick={() => setOpen(!open)}
        className="flex w-full flex-col gap-2 px-5 py-4 text-left transition hover:bg-cobalt-soft/30 sm:flex-row sm:items-center sm:justify-between sm:px-6"
      >
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="flex flex-wrap items-baseline gap-2">
            <span id={`${id}-title`} className="font-display text-title">
              {area.name}
            </span>
            {area.group && (
              <span className="rounded-full bg-cobalt-soft px-2 py-0.5 text-label text-cobalt-text">
                {area.group}
              </span>
            )}
          </span>
          {area.description && (
            <span className="truncate text-label text-ink-muted">
              {area.description}
            </span>
          )}
        </span>
        <span className="flex shrink-0 items-center gap-3 text-label text-ink-muted">
          {area.emptyByChoice ? (
            <span>fora de {PLAN_YEAR}</span>
          ) : (
            <>
              {big3.length > 0 && (
                <span className="inline-flex items-center gap-1 font-semibold text-cobalt-text">
                  <Big3Star className="size-3.5" />
                  {big3.length}
                  <span className="sr-only">dos Big 3</span>
                </span>
              )}
              <span className="tabular-nums">
                {objectives.length} obj · {krs.length} KR
              </span>
              {low > 0 && (
                <span className="text-cobalt-text">{low} baixa(s)</span>
              )}
            </>
          )}
          {issues.length ? (
            <span className="text-ink-muted">pendente</span>
          ) : (
            <DoneMark>ok</DoneMark>
          )}
          <ChevronDown
            aria-hidden
            className={`size-5 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
            strokeWidth={2}
          />
        </span>
      </button>

      {open && (
        <div
          id={`${id}-body`}
          className="flex flex-col gap-5 border-t border-line px-5 py-5 sm:px-6"
        >
          {issues.length > 0 && (
            <p className="text-label text-ink-muted">
              Falta: {issues.join(", ")}.
            </p>
          )}

          {big3.map((objective) => (
            <div
              key={objective.area}
              className="flex flex-col gap-2 rounded-2xl bg-night p-4 text-on-night"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-col">
                  <span className="label inline-flex items-center gap-1.5 text-cobalt-on-night">
                    <Big3Star className="size-3.5" />
                    Big 3 · {AREA_META[objective.area].label}
                  </span>
                  <span className="font-display text-title leading-snug">
                    {objective.title}
                  </span>
                </div>
                <Link
                  href="/onboarding/big3"
                  className="shrink-0 text-label text-night-muted hover:text-on-night"
                >
                  Editar nos Big 3
                </Link>
              </div>
              <ul className="flex flex-col gap-1 text-label">
                {objective.keyResults.map((kr) => (
                  <li key={kr.id} className="flex flex-wrap gap-x-2">
                    <span>{kr.title}</span>
                    <span className="text-night-muted first-letter:uppercase">
                      · {describeMetric(kr)} · até {formatDeadline(kr.deadline)}
                      {describeProgress(kr) && ` · ${describeProgress(kr)}`}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {area.emptyByChoice ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-line-strong px-4 py-3 text-label text-ink-muted">
              <span>
                Fora de {PLAN_YEAR} de propósito: sem objetivos nesta área.
              </span>
              <button
                type="button"
                onClick={() => editArea(area.id, { emptyByChoice: false })}
                className="rounded-full border border-line-strong px-3 py-1 text-label hover:bg-surface"
              >
                Desfazer
              </button>
            </div>
          ) : (
            <>
              {objectives.map((objective, index) => (
                <ObjectiveEditor
                  key={objective.id}
                  objective={objective}
                  index={index}
                />
              ))}

              {objectives.length > VOLUME_WARN_ABOVE && (
                <p
                  aria-live="polite"
                  className="rounded-2xl bg-cobalt-soft px-4 py-3 text-label"
                >
                  Muitas frentes numa área só costumam virar metas esquecidas.
                  Quais destas são mesmo para {PLAN_YEAR}?
                </p>
              )}

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => addAreaObjective(area.id)}
                  className="rounded-full border border-dashed border-line-strong px-4 py-2 text-label text-ink-muted transition hover:border-cobalt hover:text-ink"
                >
                  + Novo objetivo
                </button>
                {objectives.length === 0 && big3.length === 0 && (
                  <button
                    type="button"
                    onClick={() => editArea(area.id, { emptyByChoice: true })}
                    className="rounded-full px-4 py-2 text-label text-ink-muted hover:text-ink"
                  >
                    Sem objetivos em {PLAN_YEAR}
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
}

function ObjectiveEditor({
  objective,
  index,
}: {
  objective: AreaObjective;
  index: number;
}) {
  const id = useId();
  const issues = objectiveIssues(objective);
  const canAdd = objective.keyResults.length < MAX_KRS;

  function remove() {
    const hasContent =
      objective.title.trim() ||
      objective.keyResults.some((kr) => kr.title.trim());
    if (
      !hasContent ||
      window.confirm(
        `Excluir o objetivo "${objective.title || "sem título"}" e seus KRs?`,
      )
    ) {
      removeAreaObjective(objective.id);
    }
  }

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface/40 p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={`${id}-title`} className="label text-ink-muted">
          Objetivo {index + 1}
        </label>
        <div className="flex items-center gap-3">
          <span className="text-label text-ink-muted">
            {issues.length ? `Falta: ${issues.join(", ")}` : <DoneMark />}
          </span>
          <button
            type="button"
            onClick={remove}
            className="rounded-full px-2 py-1 text-label text-ink-muted hover:bg-cobalt-soft hover:text-ink"
          >
            Excluir
          </button>
        </div>
      </div>
      <textarea
        id={`${id}-title`}
        rows={2}
        value={objective.title}
        onChange={(e) => setAreaObjectiveTitle(objective.id, e.target.value)}
        placeholder="Aonde você quer chegar nesta área? (qualitativo, sem números)"
        className="w-full resize-none rounded-lg border border-line-strong bg-raised px-4 py-3 [field-sizing:content] font-display text-body leading-snug placeholder:font-sans placeholder:text-label placeholder:text-ink-muted/70 focus:border-cobalt focus:outline-none"
      />

      <div className="flex flex-col gap-3">
        {objective.keyResults.map((kr, krIndex) => (
          <KrEditor
            key={kr.id}
            kr={kr}
            index={krIndex}
            onPatch={(patch) => editAreaKeyResult(objective.id, kr.id, patch)}
            onRemove={
              objective.keyResults.length > 1
                ? () => removeAreaKeyResult(objective.id, kr.id)
                : undefined
            }
            footer={
              <div className="flex flex-col gap-2 border-t border-line pt-4">
                <ConfidenceScale
                  compact
                  name={`${id}-${kr.id}-confidence`}
                  question={confidenceQuestion(kr)}
                  value={kr.confidence}
                  onChange={(value) =>
                    rateAreaKeyResult(objective.id, kr.id, value)
                  }
                />
                {kr.confidence !== null && kr.confidence < CONFIDENCE_OK && (
                  <p className="text-label text-cobalt-text">
                    Considere reduzir o Piso até ele caber num ano com meses
                    ruins.
                  </p>
                )}
              </div>
            }
          />
        ))}
        <button
          type="button"
          onClick={() => addAreaKeyResult(objective.id)}
          disabled={!canAdd}
          className="self-start rounded-full border border-dashed border-line-strong px-4 py-2 text-label text-ink-muted transition hover:border-cobalt hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
        >
          + Adicionar KR ({objective.keyResults.length}/{MAX_KRS})
        </button>
      </div>
    </div>
  );
}
