"use client";

import { ArrowRight, X } from "lucide-react";
import { type ReactNode, useId, useState } from "react";
import { PLAN_YEAR } from "../catalog";
import {
  DEFAULT_DEADLINE,
  describeMetric,
  krIssues,
  looksLikeTask,
  smartState,
  stepsIssue,
  YEAR_START,
} from "../okr";
import { type KeyResult, type KrKind, MAX_STEPS } from "../schema";
import { DoneMark } from "./marks";
import { NumberField } from "./NumberField";

/**
 * Degraus intermediários da escada de alvos (ex.: 4 → 6 → 8 → 10 antes do
 * alvo 12). O alvo continua sendo o último degrau.
 */
function StepsEditor({
  steps,
  onChange,
}: {
  steps: number[];
  onChange: (steps: number[]) => void;
}) {
  const id = useId();
  // Rascunho com vazios, para dar para adicionar um degrau antes de digitar.
  const [draft, setDraft] = useState<(number | null)[]>(steps);
  const [seen, setSeen] = useState(steps);
  if (steps !== seen) {
    setSeen(steps);
    const committed = draft.filter((v): v is number => v !== null);
    if (committed.join() !== steps.join()) setDraft(steps);
  }

  function update(next: (number | null)[]) {
    setDraft(next);
    onChange(next.filter((v): v is number => v !== null));
  }

  if (draft.length === 0) {
    return (
      <button
        type="button"
        onClick={() => setDraft([null])}
        className="self-start text-label text-ink-muted underline decoration-line-strong underline-offset-4 hover:text-ink hover:decoration-cobalt"
      >
        + Adicionar degraus (escada de alvos)
      </button>
    );
  }

  return (
    <fieldset className="flex flex-col gap-2 rounded-lg border border-dashed border-line-strong p-3">
      <legend className="px-1 text-label text-ink-muted">
        Degraus antes do alvo (até {MAX_STEPS})
      </legend>
      <div className="flex flex-wrap items-center gap-2">
        {draft.map((value, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: a posição é a identidade do degrau
          <div key={i} className="flex items-center gap-1">
            <NumberField
              aria-label={`Degrau ${i + 1}`}
              id={`${id}-step-${i}`}
              value={value}
              onValueChange={(v) =>
                update(draft.map((old, j) => (j === i ? v : old)))
              }
              placeholder={`${i + 1}º`}
              className="w-20 rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-label tabular-nums placeholder:text-ink-muted/70 focus:border-cobalt focus:outline-none"
            />
            <button
              type="button"
              aria-label={`Remover degrau ${i + 1}`}
              onClick={() => update(draft.filter((_, j) => j !== i))}
              className="grid size-8 place-items-center rounded-full text-ink-muted transition-colors hover:bg-high hover:text-ink"
            >
              <X aria-hidden className="size-4" strokeWidth={2} />
            </button>
          </div>
        ))}
        {draft.length < MAX_STEPS && (
          <button
            type="button"
            onClick={() => setDraft([...draft, null])}
            className="rounded-full border border-dashed border-line-strong px-3 py-1.5 text-label text-ink-muted hover:border-cobalt hover:text-ink"
          >
            + degrau
          </button>
        )}
      </div>
    </fieldset>
  );
}

const KINDS: { id: KrKind; label: string; hint: string }[] = [
  { id: "numeric", label: "Numérico", hint: "De um número a outro" },
  { id: "milestone", label: "Marco", hint: "Feito ou não feito" },
];

const SMART = [
  {
    key: "specific",
    letter: "S",
    label: "Específico",
    question: "Alguém de fora entenderia exatamente o que é?",
    auto: false,
  },
  {
    key: "measurable",
    letter: "M",
    label: "Mensurável",
    question: "Marcado sozinho quando a métrica está preenchida.",
    auto: true,
  },
  {
    key: "achievable",
    letter: "A",
    label: "Atingível",
    question: "É desafiador, mas possível com a vida que você tem?",
    auto: false,
  },
  {
    key: "relevant",
    letter: "R",
    label: "Relevante",
    question: "Faz o objetivo avançar de verdade?",
    auto: false,
  },
  {
    key: "timeBound",
    letter: "T",
    label: "Temporal",
    question: `Marcado sozinho quando há um prazo em ${PLAN_YEAR}.`,
    auto: true,
  },
] as const;

function SmartBox({ letter, checked }: { letter: string; checked: boolean }) {
  return (
    <span
      aria-hidden
      className={`grid size-7 shrink-0 place-items-center rounded-lg font-display text-label transition ${
        checked
          ? "bg-cobalt text-on-cobalt"
          : "border border-line-strong text-ink-muted"
      }`}
    >
      {letter}
    </span>
  );
}

function SmartText({ item }: { item: (typeof SMART)[number] }) {
  return (
    <span className="flex min-w-0 flex-col">
      <span className="text-label font-medium">
        {item.label}
        {item.auto && (
          <span className="font-normal text-ink-muted"> · auto</span>
        )}
      </span>
      <span className="text-label leading-snug text-ink-muted sm:hidden">
        {item.question}
      </span>
    </span>
  );
}

const fieldClass =
  "w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-label placeholder:text-ink-muted/70 focus:border-cobalt focus:outline-none";

export function KrEditor({
  kr,
  index,
  onPatch,
  onRemove,
  showStatus = true,
  footer,
}: {
  kr: KeyResult;
  index: number;
  onPatch: (patch: Partial<KeyResult>) => void;
  onRemove?: () => void;
  showStatus?: boolean;
  /** Conteúdo extra no fim do cartão (ex.: régua de confiança nas áreas). */
  footer?: ReactNode;
}) {
  const id = useId();
  const issues = krIssues(kr);
  const metric = describeMetric(kr);
  const smart = smartState(kr);
  const task = looksLikeTask(kr.title);
  const stepError = stepsIssue(kr);

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface/60 p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <span className="text-label font-medium tracking-[0.14em] text-ink-muted uppercase">
          KR {index + 1}
        </span>
        <div className="flex items-center gap-3">
          {showStatus && (
            <span className="text-label text-ink-muted">
              {issues.length ? "Incompleto" : <DoneMark />}
            </span>
          )}
          {onRemove && (
            <button
              type="button"
              onClick={onRemove}
              className="rounded-full px-2 py-1 text-label text-ink-muted hover:bg-cobalt-soft hover:text-ink"
            >
              Remover
            </button>
          )}
        </div>
      </div>

      {/* Resultado */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-title`} className="text-label font-medium">
          Resultado
        </label>
        <input
          id={`${id}-title`}
          value={kr.title}
          onChange={(e) => onPatch({ title: e.target.value })}
          placeholder="O que vai estar verdadeiro quando der certo? Ex.: Correr 5 km sem parar"
          className={fieldClass}
        />
        {task && (
          <p className="rounded-lg bg-cobalt-soft px-3 py-2 text-label text-ink">
            Isso parece uma <strong>tarefa</strong>. Que resultado ela produz?
            "Ir à academia" é tarefa; "correr 5 km sem parar" é resultado.
          </p>
        )}
      </div>

      {/* Tipo + métrica */}
      <div className="flex flex-col gap-3">
        <fieldset className="flex flex-wrap items-center gap-2">
          <legend className="sr-only">Tipo de KR</legend>
          {KINDS.map((kind) => (
            <label
              key={kind.id}
              className={`cursor-pointer rounded-full border px-3 py-1.5 text-label transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[var(--cobalt-text)] ${
                kr.kind === kind.id
                  ? "border-transparent bg-cobalt-soft text-cobalt-text"
                  : "border-line-strong text-ink-muted hover:text-ink"
              }`}
            >
              <input
                type="radio"
                name={`${id}-kind`}
                checked={kr.kind === kind.id}
                onChange={() => onPatch({ kind: kind.id })}
                className="sr-only"
              />
              <span className="font-medium">{kind.label}</span>
              <span className="opacity-70"> · {kind.hint}</span>
            </label>
          ))}
        </fieldset>

        {kr.kind === "numeric" && (
          <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2 sm:grid-cols-[8rem_auto_8rem_1fr]">
            <div className="flex flex-col gap-1">
              <label
                htmlFor={`${id}-start`}
                className="text-label text-ink-muted"
              >
                Partida
              </label>
              <NumberField
                id={`${id}-start`}
                value={kr.start}
                onValueChange={(start) => onPatch({ start })}
                placeholder="0"
                className={`${fieldClass} tabular-nums`}
              />
            </div>
            <ArrowRight
              aria-hidden
              className="mb-3 size-4 text-ink-muted"
              strokeWidth={2}
            />
            <div className="flex flex-col gap-1">
              <label
                htmlFor={`${id}-target`}
                className="text-label text-ink-muted"
              >
                Alvo
              </label>
              <NumberField
                id={`${id}-target`}
                value={kr.target}
                onValueChange={(target) => onPatch({ target })}
                placeholder="5"
                className={`${fieldClass} tabular-nums`}
              />
            </div>
            <div className="col-span-3 flex flex-col gap-1 sm:col-span-1">
              <label
                htmlFor={`${id}-unit`}
                className="text-label text-ink-muted"
              >
                Unidade
              </label>
              <input
                id={`${id}-unit`}
                value={kr.unit}
                onChange={(e) => onPatch({ unit: e.target.value })}
                placeholder="km, kg, livros, R$…"
                className={fieldClass}
              />
            </div>
          </div>
        )}
        {kr.kind === "numeric" && (
          <StepsEditor
            steps={kr.steps}
            onChange={(steps) => onPatch({ steps })}
          />
        )}
        {metric && (
          <p className="text-label text-cobalt-text first-letter:uppercase">
            {metric}
          </p>
        )}
        {stepError && (
          <p className="text-label text-cobalt-text">{stepError}.</p>
        )}
      </div>

      {/* Prazo */}
      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
        <label htmlFor={`${id}-deadline`} className="text-label font-medium">
          Prazo
        </label>
        <input
          id={`${id}-deadline`}
          type="date"
          min={YEAR_START}
          max={DEFAULT_DEADLINE}
          value={kr.deadline}
          onChange={(e) => onPatch({ deadline: e.target.value })}
          className={`${fieldClass} sm:w-48`}
        />
      </div>

      {/* SMART */}
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-label font-medium">Checklist SMART</legend>
        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-5">
          {SMART.map((item) => {
            const checked = smart[item.key];
            return item.auto ? (
              <div
                key={item.key}
                title={item.question}
                className="flex items-center gap-2 rounded-lg px-2 py-1.5"
              >
                <SmartBox letter={item.letter} checked={checked} />
                <SmartText item={item} />
                <span className="sr-only">
                  {checked ? "atendido" : "não atendido"}
                </span>
              </div>
            ) : (
              <label
                key={item.key}
                title={item.question}
                className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-cobalt-soft/50 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[var(--cobalt-text)]"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() =>
                    onPatch({
                      smart: { ...kr.smart, [item.key]: !checked },
                    })
                  }
                  className="sr-only"
                />
                <SmartBox letter={item.letter} checked={checked} />
                <SmartText item={item} />
              </label>
            );
          })}
        </div>
      </fieldset>

      {showStatus && issues.length > 0 && (
        <p className="text-label text-ink-muted">Falta: {issues.join(", ")}.</p>
      )}

      {footer}
    </div>
  );
}
