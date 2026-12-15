"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ReactNode, useEffect } from "react";
import { STEPS, type StepId } from "../catalog";
import { isStepReachable, resumeHref } from "../progress";
import { useOnboardingState } from "../store";

interface StepPageProps {
  step: StepId;
  eyebrow: string;
  title: ReactNode;
  lede: ReactNode;
  children: ReactNode;
  /** O que falta para avançar; vazio = pode avançar. */
  missing: string[];
  nextLabel?: string;
  nextHref: string;
  /** Executado antes de navegar no botão principal. */
  onNext?: () => void;
}

export function StepPage({
  step,
  eyebrow,
  title,
  lede,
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

  useEffect(() => {
    if (!reachable) router.replace(resumeHref(state));
  }, [reachable, router, state]);

  if (!reachable) return null;

  const canAdvance = missing.length === 0;

  return (
    <main className="flex flex-1 flex-col">
      <section className="animate-rise flex max-w-2xl flex-col gap-3 pt-10 pb-8 sm:pt-14">
        <p className="text-xs font-medium tracking-[0.18em] text-ember uppercase">
          {eyebrow}
        </p>
        <h1 className="font-display text-4xl leading-[1.05] tracking-tight text-balance sm:text-5xl">
          {title}
        </h1>
        <div className="text-base leading-relaxed text-pretty text-muted sm:text-lg">
          {lede}
        </div>
      </section>

      <div className="flex flex-1 flex-col gap-10">{children}</div>

      <footer className="sticky bottom-0 mt-12 -mx-5 flex flex-col-reverse gap-3 border-t border-line bg-background/90 px-5 py-4 backdrop-blur sm:-mx-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        {previous ? (
          <Link
            href={previous.href}
            className="shrink-0 self-start rounded-full px-3 py-2 text-sm whitespace-nowrap text-muted hover:text-foreground"
          >
            ← {previous.label}
          </Link>
        ) : (
          <span />
        )}
        <div className="flex min-w-0 flex-col items-stretch gap-2 sm:flex-row sm:items-center">
          {!canAdvance && (
            <p
              className="line-clamp-2 text-sm text-muted sm:text-right"
              id={`${step}-missing`}
            >
              Falta: {missing.join(", ")}.
            </p>
          )}
          <button
            type="button"
            disabled={!canAdvance}
            aria-describedby={canAdvance ? undefined : `${step}-missing`}
            onClick={() => {
              onNext?.();
              router.push(nextHref);
            }}
            className="shrink-0 rounded-full bg-foreground px-6 py-3 text-sm font-medium whitespace-nowrap text-background transition enabled:hover:bg-ember-strong disabled:cursor-not-allowed disabled:opacity-35"
          >
            {nextLabel} →
          </button>
        </div>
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
    <section className="flex flex-col gap-3 rounded-3xl border border-line bg-surface p-6 sm:p-8">
      <label
        htmlFor={id}
        className="font-display text-2xl leading-snug tracking-tight text-balance"
      >
        “{question}”
      </label>
      {hint && <p className="text-sm text-muted">{hint}</p>}
      <textarea
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={4}
        placeholder="Escreva com calma. Só você vai ler."
        className="mt-1 w-full resize-y rounded-2xl border border-line bg-background px-4 py-3 text-base leading-relaxed placeholder:text-muted/70 focus:border-ember focus:outline-none"
      />
    </section>
  );
}
