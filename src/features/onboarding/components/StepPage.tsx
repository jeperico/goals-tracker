"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { playAdvance, playComplete } from "@/features/sound/sound";
import { STEPS, type StepId, SUMMARY_HREF } from "../catalog";
import { isStepReachable, resumeHref } from "../progress";
import { useOnboardingState } from "../store";
import { BLEED, GUTTER } from "./OnboardingShell";
import { SaveStatus } from "./SyncStatus";

interface StepPageProps {
  step: StepId;
  title: ReactNode;
  lede: ReactNode;
  /**
   * O instrumento da etapa (fogão, roda). Em tela larga fica à direita do
   * texto desde o topo; no celular vem logo depois de `controls`.
   */
  instrument?: ReactNode;
  /** Controles do instrumento (ex.: o ano): sob o texto, acima do instrumento. */
  controls?: ReactNode;
  /** Apoio ao instrumento (comparação, lista): à esquerda em tela larga, depois do instrumento no celular. */
  notes?: ReactNode;
  children?: ReactNode;
  /** O que falta para avançar; vazio = pode avançar. */
  missing: string[];
  nextLabel?: string;
  nextHref: string;
  /** Executado antes de navegar no botão principal. */
  onNext?: () => void;
}

export function StepPage({
  step,
  title,
  lede,
  instrument,
  controls,
  notes,
  children,
  missing,
  nextLabel = "Avançar",
  nextHref,
  onNext,
}: StepPageProps) {
  const state = useOnboardingState();
  const router = useRouter();
  const reachable = isStepReachable(state, step);
  const index = STEPS.findIndex((s) => s.id === step);
  const previous = index > 0 ? STEPS[index - 1] : null;

  const canAdvance = missing.length === 0;
  // A etapa acabou de ficar completa nesta visita: o botão acende e a seta dá um passo.
  const [justCompleted, setJustCompleted] = useState(false);
  const couldAdvance = useRef(canAdvance);
  useEffect(() => {
    if (canAdvance && !couldAdvance.current) setJustCompleted(true);
    if (!canAdvance) setJustCompleted(false);
    couldAdvance.current = canAdvance;
  }, [canAdvance]);

  useEffect(() => {
    if (!reachable) router.replace(resumeHref(state));
  }, [reachable, router, state]);

  if (!reachable) return null;

  return (
    <main className="flex flex-1 flex-col">
      {/*
       * Celular (ordem do DOM): texto, controles, instrumento, apoio.
       * Tela larga: texto, controles e apoio à esquerda; instrumento à direita, do topo.
       */}
      <div
        className={`grid grid-cols-[minmax(0,1fr)] items-start gap-8 pt-10 sm:pt-12 ${
          instrument
            ? "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-rows-[auto_auto_1fr] lg:gap-x-12"
            : ""
        }`}
      >
        <section className="flex max-w-3xl flex-col gap-4 lg:col-start-1 lg:row-start-1">
          <h1 className="font-display text-display font-bold tracking-[-0.02em] text-balance">
            {title}
          </h1>
          <div className="max-w-[62ch] text-body text-pretty text-ink-muted">
            {lede}
          </div>
        </section>
        {controls && (
          <div className="lg:col-start-1 lg:row-start-2">{controls}</div>
        )}
        {instrument && (
          <div className="lg:sticky lg:top-6 lg:col-start-2 lg:row-span-3 lg:row-start-1">
            {instrument}
          </div>
        )}
        {notes && (
          <div className="flex flex-col gap-8 lg:col-start-1 lg:row-start-3">
            {notes}
          </div>
        )}
      </div>

      {children && (
        <div className="mt-12 flex flex-1 flex-col gap-12">{children}</div>
      )}

      <footer
        className={`sticky bottom-0 z-20 mt-14 ${BLEED} border-t border-line bg-surface`}
      >
        <div
          className={`flex items-center justify-between gap-4 py-3 sm:py-4 ${GUTTER}`}
        >
          {previous ? (
            <Link
              href={previous.href}
              transitionTypes={["nav-back"]}
              className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full pr-4 pl-3 font-semibold text-ink-muted transition-colors hover:bg-high hover:text-ink"
            >
              <ArrowLeft aria-hidden className="size-[18px]" strokeWidth={2} />
              <span className="hidden sm:inline">{previous.label}</span>
              <span className="sm:hidden">Voltar</span>
            </Link>
          ) : (
            <span />
          )}
          <div className="hidden min-w-0 flex-1 sm:block">
            <SaveStatus />
          </div>
          <div className="flex min-w-0 items-center gap-4">
            {!canAdvance && (
              <p
                className="hidden line-clamp-2 text-right text-label text-ink-muted md:block"
                id={`${step}-missing`}
              >
                Falta: {missing.join(", ")}.
              </p>
            )}
            <button
              type="button"
              disabled={!canAdvance}
              aria-describedby={canAdvance ? undefined : `${step}-missing`}
              title={canAdvance ? undefined : `Falta: ${missing.join(", ")}.`}
              onClick={() => {
                onNext?.();
                if (nextHref === SUMMARY_HREF) playComplete();
                else playAdvance();
                router.push(nextHref, { transitionTypes: ["nav-forward"] });
              }}
              className={`group inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-cobalt px-7 font-semibold whitespace-nowrap text-on-cobalt transition-colors duration-300 enabled:hover:bg-cobalt-hover disabled:cursor-not-allowed disabled:bg-high disabled:text-ink-muted ${
                justCompleted ? "advance-ready" : ""
              }`}
            >
              {nextLabel}
              <ArrowRight
                aria-hidden
                className="advance-arrow size-[18px] transition-transform duration-200 ease-out-expo group-enabled:group-hover:translate-x-0.5"
                strokeWidth={2}
              />
            </button>
          </div>
        </div>
        {!canAdvance && (
          <p
            className={`-mt-1 pb-3 text-label text-ink-muted md:hidden ${GUTTER}`}
          >
            Falta: {missing.join(", ")}.
          </p>
        )}
      </footer>
    </main>
  );
}

export function Reflection({
  id,
  question,
  hint,
  value,
  onChange,
}: {
  id: string;
  question: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <section className="grid gap-x-12 gap-y-4 rounded-2xl border border-line bg-raised p-6 sm:p-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div className="flex flex-col gap-2">
        <label
          htmlFor={id}
          className="font-display text-title leading-[1.2] font-semibold tracking-[-0.01em] text-balance"
        >
          {question}
        </label>
        {hint && <p className="text-ink-muted">{hint}</p>}
      </div>
      <textarea
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={5}
        placeholder="Escreva com calma. Só você vai ler."
        className="w-full resize-y rounded-lg border border-line-strong bg-surface px-4 py-3 text-body leading-relaxed placeholder:text-ink-muted focus:border-cobalt focus:outline-none"
      />
    </section>
  );
}
