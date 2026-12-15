"use client";

import { useId, useState } from "react";
import { AREA_META, type AreaId } from "../catalog";
import {
  CONFIDENCE_OK,
  describeMetric,
  focusAreas,
  formatDeadline,
  krIssues,
  type RealityStatus,
  realityMissing,
  realityStatus,
} from "../okr";
import { editKeyResult, rate, setLowConfidenceNote } from "../okrActions";
import type { KeyResult } from "../schema";
import { useOnboardingState } from "../store";
import { KrEditor } from "./KrEditor";
import { StepPage } from "./StepPage";

const QUESTION =
  "De 0 a 10, quão confiante eu estou de que consigo isso mesmo num mês ruim?";

const STATUS_META: Record<RealityStatus, { label: string; className: string }> =
  {
    pending: {
      label: "Sem nota",
      className: "border border-line-strong text-muted",
    },
    ok: { label: "✓ Realista", className: "bg-calm/15 text-calm" },
    low: { label: "Ajustar", className: "bg-warn-soft text-warn" },
    kept: {
      label: "Mantido com justificativa",
      className: "bg-warn-soft text-warn",
    },
  };

export function RealidadeStep() {
  const state = useOnboardingState();
  const focus = focusAreas(state);

  return (
    <StepPage
      step="realidade"
      eyebrow="Etapa 5 · Teste de realidade"
      title={
        <>
          E se o mês for <em className="text-ember">ruim</em>?
        </>
      }
      lede={
        <p>
          Para cada KR, seja honesto: num mês ruim, cansado, sem tempo e com
          imprevistos, quão confiante você está de que consegue? De{" "}
          {CONFIDENCE_OK} a 10, segue. Até {CONFIDENCE_OK - 1}, a meta precisa
          caber na vida real: reduza o KR e dê a nota de novo.
        </p>
      }
      missing={realityMissing(state)}
      nextLabel="Concluir"
      nextHref="/onboarding/resumo"
    >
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
  if (!objective) return null;

  return (
    <section className="flex flex-col gap-4">
      <header className="flex items-baseline gap-4">
        <span className="font-display text-4xl leading-none text-ember tabular-nums">
          {rank}
        </span>
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-medium tracking-[0.14em] text-muted uppercase">
            {AREA_META[area].label}
          </span>
          <h2 className="font-display text-2xl leading-snug text-balance">
            {objective.title}
          </h2>
        </div>
      </header>
      <div className="flex flex-col gap-3">
        {objective.keyResults.map((kr, index) => (
          <RealityCard key={kr.id} area={area} kr={kr} index={index} />
        ))}
      </div>
    </section>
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
      className={`flex flex-col gap-5 rounded-3xl border bg-surface p-5 transition-colors sm:p-6 ${
        status === "low" ? "border-warn/50" : "border-line"
      }`}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium tracking-[0.14em] text-muted uppercase">
            KR {index + 1}
          </span>
          <h3 id={`${id}-title`} className="text-lg font-medium">
            {kr.title}
          </h3>
          <p className="text-sm text-muted first-letter:uppercase">
            {metric} · até {formatDeadline(kr.deadline)}
          </p>
        </div>
        <span
          className={`self-start rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap ${STATUS_META[status].className}`}
        >
          {STATUS_META[status].label}
        </span>
      </div>

      <ConfidenceScale
        name={`${id}-confidence`}
        value={kr.confidence}
        onChange={(value) => rate(area, kr.id, value)}
      />

      <Evolution kr={kr} />

      {needsAction && <LowConfidencePanel key={kr.id} area={area} kr={kr} />}
    </article>
  );
}

function ConfidenceScale({
  name,
  value,
  onChange,
}: {
  name: string;
  value: number | null;
  onChange: (value: number) => void;
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm">{QUESTION}</legend>
      <div className="grid grid-cols-11 gap-1">
        {Array.from({ length: 11 }, (_, n) => {
          const selected = value === n;
          const okZone = n >= CONFIDENCE_OK;
          return (
            <label
              // biome-ignore lint/suspicious/noArrayIndexKey: a régua é fixa (0–10)
              key={n}
              className={`grid h-11 cursor-pointer place-items-center rounded-xl text-sm font-medium tabular-nums transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[var(--ember)] ${
                selected
                  ? okZone
                    ? "bg-calm text-white"
                    : "bg-warn text-white"
                  : `border ${okZone ? "border-calm/30" : "border-line"} hover:bg-ember-soft/60`
              }`}
            >
              <input
                type="radio"
                name={name}
                value={n}
                checked={selected}
                onChange={() => onChange(n)}
                className="sr-only"
              />
              {n}
            </label>
          );
        })}
      </div>
      <div className="grid grid-cols-11 text-[0.7rem] text-muted">
        <span className="col-span-4">impossível</span>
        <span className="col-span-3 text-center">
          até {CONFIDENCE_OK - 1}: ajustar
        </span>
        <span className="col-span-4 text-right">certeza</span>
      </div>
    </fieldset>
  );
}

function Evolution({ kr }: { kr: KeyResult }) {
  if (kr.firstConfidence === null) return null;
  if (kr.confidence === null) {
    return (
      <p className="text-sm text-muted">
        A meta mudou. Antes a nota era {kr.firstConfidence}; dê a nota de novo.
      </p>
    );
  }
  if (kr.confidence === kr.firstConfidence) return null;
  return (
    <p className="text-sm">
      <span className="tabular-nums text-muted">
        {kr.firstConfidence} →{" "}
        <strong className="text-foreground">{kr.confidence}</strong>
      </span>{" "}
      <span className="text-muted">depois do ajuste</span>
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
  const changed =
    draft.title !== kr.title ||
    draft.kind !== kr.kind ||
    draft.unit !== kr.unit ||
    draft.start !== kr.start ||
    draft.target !== kr.target ||
    draft.deadline !== kr.deadline;

  return (
    <div className="flex flex-col gap-4 rounded-2xl bg-warn-soft/60 p-4 sm:p-5">
      <p className="text-sm font-medium">
        Reduza a meta até ela caber num mês ruim.
      </p>
      <div
        role="tablist"
        aria-label="O que fazer com este KR"
        className="flex w-full max-w-sm rounded-full border border-line bg-surface p-1 text-sm"
      >
        {(
          [
            ["adjust", "Ajustar a meta"],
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
                ? "bg-foreground text-background"
                : "text-muted hover:text-foreground"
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
                className="rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background transition enabled:hover:bg-ember-strong disabled:cursor-not-allowed disabled:opacity-35"
              >
                Salvar ajuste e dar nova nota
              </button>
              <span className="text-xs text-muted">
                {!changed
                  ? "Mude o alvo, o prazo ou o texto para salvar."
                  : draftIssues.length
                    ? `Falta: ${draftIssues.join(", ")}.`
                    : "Ao salvar, a nota zera e a pergunta volta."}
              </span>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <label htmlFor={`${id}-note`} className="text-sm">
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
              className="w-full resize-y rounded-2xl border border-line bg-surface px-4 py-3 text-sm leading-relaxed placeholder:text-muted/60 focus:border-ember focus:outline-none"
            />
          </div>
        )}
      </div>
    </div>
  );
}
