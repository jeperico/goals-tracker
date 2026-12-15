"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { PLAN_YEAR, STEPS, SUMMARY_HREF } from "../catalog";
import { isStepComplete, isStepReachable } from "../progress";
import type { OnboardingState } from "../schema";
import { resetOnboarding, useOnboarding } from "../store";
import { DataTools } from "./DataTools";
import { downloadText } from "./download";

export function OnboardingShell({ children }: { children: ReactNode }) {
  const snap = useOnboarding();

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-5 pb-16 sm:px-8">
      <header className="flex flex-col gap-5 border-b border-line py-6 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/"
          className="font-display text-lg tracking-tight whitespace-nowrap text-foreground"
        >
          Metas <span className="text-ember">{PLAN_YEAR}</span>
        </Link>
        {snap.status === "ready" && <StepProgress state={snap.state} />}
        {snap.status === "loading" && (
          <div className="h-8 w-72 animate-pulse rounded-full bg-line/60" />
        )}
      </header>

      {children}

      <div className="mt-10">
        <DataTools />
      </div>
    </div>
  );
}

/**
 * Cada página renderiza seu conteúdo dentro deste portão: ele mostra o
 * esqueleto enquanto o estado carrega do navegador e a recuperação se o
 * conteúdo salvo estiver corrompido. Fica na página, e não no layout, para o
 * layout sempre renderizar {children} (exigência da validação de navegação
 * instantânea do Next com Cache Components).
 */
export function OnboardingGate({ children }: { children: ReactNode }) {
  const snap = useOnboarding();
  if (snap.status === "loading") return <LoadingSkeleton />;
  if (snap.status === "corrupt") {
    return <CorruptState raw={snap.raw} error={snap.error} />;
  }
  return children;
}

function StepProgress({ state }: { state: OnboardingState }) {
  const pathname = usePathname();
  const allDone = STEPS.every((s) => isStepComplete(state, s.id));

  return (
    <nav aria-label="Etapas do onboarding">
      <ol className="flex flex-wrap items-center gap-y-2 text-sm sm:gap-x-1">
        {STEPS.map((step, index) => {
          const current = pathname === step.href;
          const done = isStepComplete(state, step.id);
          const reachable = isStepReachable(state, step.id);
          const badge = (
            <span
              className={`grid size-6 place-items-center rounded-full text-xs font-medium tabular-nums transition-colors ${
                current
                  ? "bg-ember text-white"
                  : done
                    ? "bg-ember-soft text-ember-strong"
                    : "border border-line-strong text-muted"
              }`}
            >
              {done && !current ? "✓" : index + 1}
            </span>
          );
          const label = (
            <span
              className={`whitespace-nowrap ${current ? "hidden font-medium text-foreground sm:inline" : "hidden text-muted lg:inline"}`}
            >
              {step.label}
            </span>
          );
          return (
            <li key={step.id} className="flex items-center gap-1">
              {index > 0 && (
                <span
                  aria-hidden
                  className="mx-0.5 h-px w-2 bg-line-strong sm:mx-1 sm:w-4"
                />
              )}
              {reachable && !current ? (
                <Link
                  href={step.href}
                  className="flex items-center gap-2 rounded-full py-1 pr-2 pl-1 hover:bg-ember-soft/60"
                >
                  {badge}
                  {label}
                </Link>
              ) : (
                <span
                  aria-current={current ? "step" : undefined}
                  className={`flex items-center gap-2 py-1 pr-2 pl-1 ${reachable ? "" : "opacity-50"}`}
                >
                  {badge}
                  {label}
                </span>
              )}
            </li>
          );
        })}
        {allDone && (
          <li className="ml-1 sm:ml-2">
            <Link
              href={SUMMARY_HREF}
              className={`rounded-full px-3 py-1.5 text-sm ${
                pathname === SUMMARY_HREF
                  ? "bg-foreground text-background"
                  : "border border-line-strong hover:bg-ember-soft/60"
              }`}
            >
              Resumo
            </Link>
          </li>
        )}
      </ol>
    </nav>
  );
}

function LoadingSkeleton() {
  return (
    <div className="flex flex-col gap-4 pt-12" aria-busy="true">
      <span className="sr-only">Carregando…</span>
      <div className="h-4 w-32 animate-pulse rounded bg-line/70" />
      <div className="h-10 w-2/3 animate-pulse rounded bg-line/70" />
      <div className="h-4 w-1/2 animate-pulse rounded bg-line/70" />
      <div className="mt-8 h-72 animate-pulse rounded-3xl bg-line/50" />
    </div>
  );
}

function CorruptState({ raw, error }: { raw: string; error: string }) {
  return (
    <div
      role="alert"
      className="mt-12 flex max-w-xl flex-col gap-4 rounded-3xl border border-warn/40 bg-warn-soft p-6"
    >
      <h1 className="font-display text-2xl">Não consegui ler seus dados</h1>
      <p className="text-sm text-muted">
        O que está salvo neste navegador não está no formato esperado. Antes de
        recomeçar, baixe uma cópia do conteúdo original.
      </p>
      <code className="rounded-lg bg-surface px-3 py-2 text-xs text-muted">
        {error}
      </code>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() =>
            downloadText("goals-tracker-backup-bruto.json", raw, "text/plain")
          }
          className="rounded-full border border-line-strong px-4 py-2 text-sm hover:bg-surface"
        >
          Baixar conteúdo original
        </button>
        <button
          type="button"
          onClick={() => {
            if (window.confirm("Apagar os dados salvos e recomeçar do zero?")) {
              resetOnboarding();
            }
          }}
          className="rounded-full bg-foreground px-4 py-2 text-sm text-background"
        >
          Recomeçar
        </button>
      </div>
    </div>
  );
}
