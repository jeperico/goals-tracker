"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { AREA_META, type AreaId } from "../catalog";
import {
  big3Later,
  CONFIDENCE_OK,
  confidenceQuestion,
  describeMetric,
  focusAreas,
  formatDeadline,
  goalChanged,
  isKrComplete,
  isObjectiveStarted,
  krIssues,
  type RealityStatus,
  realityMissing,
  realityStatus,
} from "../okr";
import { editKeyResult, rate, setLowConfidenceNote } from "../okrActions";
import type { KeyResult } from "../schema";
import { useOnboardingState } from "../store";
import { ConfidenceScale } from "./ConfidenceScale";
import { KrEditor } from "./KrEditor";
import { StepPage } from "./StepPage";

const STATUS_META: Record<RealityStatus, { label: string; className: string }> =
  {
    pending: {
      label: "Sem nota",
      className: "border border-line-strong text-ink-muted",
    },
    ok: { label: "Realista", className: "bg-cobalt text-on-cobalt" },
    low: { label: "Ajustar", className: "bg-ink text-surface" },
    kept: {
      label: "Mantido com justificativa",
      className: "bg-cobalt-soft text-cobalt-text",
    },
  };

export function RealidadeStep() {
  const state = useOnboardingState();
  const focus = focusAreas(state);

  return (
    <StepPage
      step="realidade"
      title={<>E se o mês for ruim?</>}
      lede={
        <p>
          Para cada KR, a pergunta é sobre o Piso, o seu ano difícil: mesmo com
          meses ruins, cansado, sem tempo e com imprevistos, você chega pelo
          menos lá? De {CONFIDENCE_OK} a 10, segue. Até {CONFIDENCE_OK - 1}, o
          Piso precisa caber na vida real: reduza o Piso e dê a nota de novo.
        </p>
      }
      missing={realityMissing(state)}
      nextHref="/onboarding/areas"
    >
      <LaterNotice />
      <div className="flex flex-col gap-10">
        {focus.map((area, index) => (
          <ObjectiveGroup key={area} area={area} rank={index + 1} />
        ))}
      </div>
    </StepPage>
  );
}

function ObjectiveGroup({ area, rank }: { area: AreaId; rank: number }) {
  const state = useOnboardingState();
  const objective = state.big3.objectives[area];
  // Só o que está completo passa pelo teste; o resto fica para depois.
  if (!isObjectiveStarted(objective)) return null;
  const rated = objective.keyResults
    .map((kr, index) => ({ kr, index }))
    .filter(({ kr }) => isKrComplete(kr));
  if (!rated.length) return null;

  return (
    <section className="flex flex-col gap-4">
      <header className="flex items-baseline gap-4">
        <span className="font-display text-display leading-none text-cobalt-text tabular-nums">
          {rank}
        </span>
        <div className="flex flex-col gap-0.5">
          <span className="label text-ink-muted">{AREA_META[area].label}</span>
          <h2 className="font-display text-title leading-snug text-balance">
            {objective.title}
          </h2>
        </div>
      </header>
      <div className="flex flex-col gap-3">
        {rated.map(({ kr, index }) => (
          <RealityCard key={kr.id} area={area} kr={kr} index={index} />
        ))}
      </div>
    </section>
  );
}

/** Quantos OKRs e KRs do Big 3 ainda estão incompletos e ficam sem nota por ora. */
function LaterNotice() {
  const state = useOnboardingState();
  const { objectives, keyResults } = big3Later(state);
  if (!objectives && !keyResults) return null;
  const parts = [
    objectives && `${objectives} OKR${objectives > 1 ? "s" : ""}`,
    keyResults && `${keyResults} KR${keyResults > 1 ? "s" : ""}`,
  ].filter(Boolean);
  return (
    <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-ink-muted">
      <span>
        {parts.join(" e ")}{" "}
        {objectives + keyResults > 1
          ? "incompletos ficam para depois"
          : "incompleto fica para depois"}
        . Quando você completar no Big 3, a nota é pedida aqui.
      </span>
      <Link
        href="/onboarding/big3"
        transitionTypes={["nav-back"]}
        className="font-semibold text-cobalt-text underline decoration-court underline-offset-4 hover:decoration-cobalt"
      >
        Completar no Big 3
      </Link>
    </p>
  );
}

function RealityCard({
  area,
  kr,
  index,
}: {
  area: AreaId;
  kr: KeyResult;
  index: number;
}) {
  const id = useId();
  const status = realityStatus(kr);
  const metric = describeMetric(kr);
  const needsAction = status === "low" || status === "kept";

  return (
    <article
      aria-labelledby={`${id}-title`}
      className={`flex flex-col gap-5 rounded-2xl border bg-raised p-5 transition-colors sm:p-6 ${
        status === "low" ? "border-cobalt" : "border-line"
      }`}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <span className="label text-ink-muted">KR {index + 1}</span>
          <h3 id={`${id}-title`} className="text-body font-medium">
            {kr.title}
          </h3>
          <p className="text-label text-ink-muted first-letter:uppercase">
            {metric} · até {formatDeadline(kr.deadline)}
          </p>
        </div>
        <span
          className={`self-start rounded-full px-3 py-1 text-label font-medium whitespace-nowrap ${STATUS_META[status].className}`}
        >
          {STATUS_META[status].label}
        </span>
      </div>

      <ConfidenceScale
        name={`${id}-confidence`}
        question={confidenceQuestion(kr)}
        value={kr.confidence}
        onChange={(value) => rate(area, kr.id, value)}
      />

      <Evolution kr={kr} />

      {needsAction && <LowConfidencePanel key={kr.id} area={area} kr={kr} />}
    </article>
  );
}

function Evolution({ kr }: { kr: KeyResult }) {
  if (kr.firstConfidence === null) return null;
  if (kr.confidence === null) {
    return (
      <p className="text-label text-ink-muted">
        A meta mudou. Antes a nota era {kr.firstConfidence}; dê a nota de novo.
      </p>
    );
  }
  if (kr.confidence === kr.firstConfidence) return null;
  return (
    <p className="text-label">
      <span className="tabular-nums text-ink-muted">
        {kr.firstConfidence} →{" "}
        <strong className="text-ink">{kr.confidence}</strong>
      </span>{" "}
      <span className="text-ink-muted">depois do ajuste</span>
    </p>
  );
}

type Mode = "adjust" | "keep";

function LowConfidencePanel({ area, kr }: { area: AreaId; kr: KeyResult }) {
  const id = useId();
  const [mode, setMode] = useState<Mode>(
    kr.lowConfidenceNote.trim() ? "keep" : "adjust",
  );
  const [draft, setDraft] = useState<KeyResult>(kr);
  const draftIssues = krIssues(draft);
  const changed = goalChanged(kr, draft);

  return (
    <div className="flex flex-col gap-4 rounded-2xl bg-cobalt-soft/60 p-4 sm:p-5">
      <p className="text-label font-medium">
        Reduza o Piso até ele caber num ano com meses ruins.
      </p>
      <div
        role="tablist"
        aria-label="O que fazer com este KR"
        className="flex w-full max-w-sm rounded-full border border-line bg-raised p-1 text-label"
      >
        {(
          [
            ["adjust", "Ajustar o piso"],
            ["keep", "Manter assim mesmo"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={mode === value}
            aria-controls={`${id}-panel`}
            onClick={() => setMode(value)}
            className={`flex-1 rounded-full px-3 py-1.5 transition ${
              mode === value
                ? "bg-ink text-surface"
                : "text-ink-muted hover:bg-high hover:text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div id={`${id}-panel`} role="tabpanel">
        {mode === "adjust" ? (
          <div className="flex flex-col gap-3">
            <KrEditor
              kr={draft}
              index={0}
              onPatch={(patch) => setDraft((d) => ({ ...d, ...patch }))}
              showStatus={false}
            />
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={!changed || draftIssues.length > 0}
                onClick={() => editKeyResult(area, kr.id, draft)}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-cobalt px-6 font-semibold text-on-cobalt transition-colors enabled:hover:bg-cobalt-hover disabled:cursor-not-allowed disabled:bg-high disabled:text-ink-muted"
              >
                Salvar ajuste e dar nova nota
              </button>
              <span className="text-label text-ink-muted">
                {!changed
                  ? "Mude o piso, o prazo ou o texto para salvar."
                  : draftIssues.length
                    ? `Falta: ${draftIssues.join(", ")}.`
                    : "Ao salvar, a nota zera e a pergunta volta."}
              </span>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <label htmlFor={`${id}-note`} className="text-label">
              Por que manter este KR mesmo com nota baixa?
            </label>
            <textarea
              id={`${id}-note`}
              rows={3}
              value={kr.lowConfidenceNote}
              onChange={(e) =>
                setLowConfidenceNote(area, kr.id, e.target.value)
              }
              placeholder="Ex.: é desconfortável de propósito; aceito o risco porque…"
              className="w-full resize-y rounded-lg border border-line-strong bg-raised px-4 py-3 text-body placeholder:text-ink-muted focus:border-cobalt focus:outline-none"
            />
          </div>
        )}
      </div>
    </div>
  );
}
