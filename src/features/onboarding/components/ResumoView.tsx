"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  areaObjectivesOf,
  averageConfidence,
  big3InArea,
  groupAreas,
} from "../areas";
import {
  AREA_META,
  BURNER_META,
  BURNERS,
  FLAME_META,
  PAST_YEAR,
  PLAN_YEAR,
  STEPS,
  ZONES,
} from "../catalog";
import {
  CONFIDENCE_OK,
  describeMetric,
  describeProgress,
  focusAreas,
  formatDeadline,
  isKrComplete,
  isObjectiveStarted,
} from "../okr";
import { gapOf, resumeHref } from "../progress";
import type { KeyResult } from "../schema";
import { useOnboardingState } from "../store";
import { Burner } from "./Burner";
import { exportOnboarding } from "./DataTools";
import { LifeWheel } from "./LifeWheel";
import { Big3Star } from "./marks";

/** O Resumo entra em sequência só na primeira visita desta sessão. */
let resumoRevealed = false;

export function ResumoView() {
  const state = useOnboardingState();
  const router = useRouter();
  const target = resumeHref(state);
  const done = target === "/onboarding/resumo";
  const [reveal] = useState(() => !resumoRevealed);

  useEffect(() => {
    if (!done) router.replace(target);
  }, [done, target, router]);

  useEffect(() => {
    if (done) resumoRevealed = true;
  }, [done]);

  if (!done || !state.priorities.order) return null;
  const order = state.priorities.order;

  return (
    <main
      className={`flex flex-col gap-12 pt-10 sm:pt-14 ${reveal ? "stagger-in" : ""}`}
    >
      <section className="flex max-w-2xl flex-col gap-3">
        <h1 className="font-display text-display leading-[1.06] font-bold tracking-[-0.02em] text-balance">
          Seu {PLAN_YEAR} em três focos.
        </h1>
        <p className="text-body leading-relaxed text-ink-muted">
          Os Big 3 são o centro do seu ano. Dá para voltar e ajustar qualquer
          etapa quando quiser.
        </p>
      </section>

      <Big3Summary />

      <AreasSummary />

      {/* Zonas */}
      <section className="grid gap-4 md:grid-cols-3">
        {ZONES.map((zone) => {
          const areas = order.slice(zone.from, zone.to);
          const isFocus = zone.id === "foco";
          return (
            <div
              key={zone.id}
              className={`flex flex-col gap-4 rounded-2xl p-6 ${
                isFocus
                  ? "bg-night text-on-night"
                  : "border border-line bg-raised"
              }`}
            >
              <h2
                className={`label ${isFocus ? "text-cobalt-on-night" : "text-ink-muted"}`}
              >
                {zone.label}
              </h2>
              <ol className="flex flex-col gap-3">
                {areas.map((area) => {
                  const gap = gapOf(state, area);
                  const { current, desired } = state.wheel.scores[area];
                  return (
                    <li key={area} className="flex items-baseline gap-3">
                      <span
                        className={`font-display tabular-nums ${isFocus ? "text-title" : "text-title opacity-60"}`}
                      >
                        {order.indexOf(area) + 1}
                      </span>
                      <span className="flex flex-col">
                        <span
                          className={
                            isFocus ? "font-display text-title" : "text-body"
                          }
                        >
                          {AREA_META[area].label}
                        </span>
                        <span className="text-label tabular-nums opacity-70">
                          {current} → {desired}
                          {gap !== 0 && ` (${gap > 0 ? "+" : ""}${gap})`}
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>
          );
        })}
      </section>

      {/* Fogão + Roda */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="flex flex-col gap-4 rounded-2xl border border-line bg-raised p-6">
          <SectionHeader title="Fogão" href={STEPS[0].href} />
          <div className="grid grid-cols-2 gap-0.5 overflow-hidden rounded-2xl bg-night-high">
            {BURNERS.map((b) => {
              const { past, next } = state.stove.burners[b];
              return (
                <div
                  key={b}
                  className="flex flex-col items-center gap-2 bg-night p-4 text-on-night"
                >
                  <span className="font-display">{BURNER_META[b].label}</span>
                  <Burner flame={next} size={92} />
                  <span className="text-center text-label text-night-muted">
                    {past ? FLAME_META[past].label : "—"} ({PAST_YEAR}) →{" "}
                    <span className="font-semibold text-on-night">
                      {next ? FLAME_META[next].label : "—"}
                    </span>
                  </span>
                </div>
              );
            })}
          </div>
          <Quote
            question={`Qual boca deixei apagar sem perceber em ${PAST_YEAR}?`}
            answer={state.stove.reflection}
          />
        </div>

        <div className="flex flex-col gap-4 rounded-2xl border border-line bg-raised p-6">
          <SectionHeader title="Roda da Vida" href={STEPS[1].href} />
          <LifeWheel
            scores={state.wheel.scores}
            layer="current"
            readOnly
            className="mx-auto w-full max-w-md"
          />
          <p className="flex justify-center gap-5 text-label text-ink-muted">
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm bg-cobalt" /> Hoje
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-[3px] w-4 bg-ink" /> Fim de {PLAN_YEAR}
            </span>
          </p>
          <Quote
            question="Qual setor, se melhorasse, faria os outros melhorarem junto?"
            answer={state.wheel.reflection}
          />
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <Link
          href={STEPS[2].href}
          className="rounded-full border border-line-strong px-4 py-2 text-label hover:bg-raised"
        >
          Ajustar prioridades
        </Link>
        <button
          type="button"
          onClick={() => exportOnboarding(state)}
          className="rounded-full border border-line-strong px-4 py-2 text-label hover:bg-raised"
        >
          Exportar JSON
        </button>
      </div>
    </main>
  );
}

function Big3Summary() {
  const state = useOnboardingState();
  const areas = focusAreas(state);

  return (
    <section
      aria-labelledby="big3-title"
      className="flex flex-col gap-4 rounded-3xl bg-night p-5 text-on-night sm:p-8 dark:ring-2 dark:ring-court-on-dark"
    >
      <div className="flex items-baseline justify-between">
        <h2
          id="big3-title"
          className="font-display text-title font-bold tracking-[-0.01em]"
        >
          Big 3
        </h2>
        <Link
          href={STEPS[3].href}
          className="text-label text-night-muted hover:text-on-night"
        >
          Editar
        </Link>
      </div>
      <ol className="flex flex-col divide-y divide-court-on-dark">
        {areas.map((area, index) => {
          const objective = state.big3.objectives[area];
          if (!isObjectiveStarted(objective)) {
            return (
              <li key={area} className="flex gap-4 py-6 first:pt-2 last:pb-0">
                <span className="font-display text-display leading-none font-bold tracking-[-0.03em] text-night-muted tabular-nums">
                  {index + 1}
                </span>
                <div className="flex flex-col gap-1">
                  <span className="label text-night-muted">
                    {AREA_META[area].label}
                  </span>
                  <Link
                    href={STEPS[3].href}
                    className="font-display text-title leading-snug text-night-muted underline decoration-court-on-dark underline-offset-4 hover:text-on-night"
                  >
                    A completar no Big 3
                  </Link>
                </div>
              </li>
            );
          }
          return (
            <li
              key={area}
              className="grid gap-4 py-6 first:pt-2 last:pb-0 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-8"
            >
              <div className="flex gap-4">
                <span className="font-display text-display leading-none font-bold tracking-[-0.03em] text-cobalt-on-night tabular-nums">
                  {index + 1}
                </span>
                <div className="flex flex-col gap-1">
                  <span className="label text-night-muted">
                    {AREA_META[area].label}
                  </span>
                  <p className="font-display text-title leading-snug text-balance">
                    {objective.title}
                  </p>
                </div>
              </div>
              <ul className="flex flex-col gap-3">
                {objective.keyResults.map((kr) => (
                  <KrLine key={kr.id} kr={kr} />
                ))}
              </ul>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function KrLine({ kr }: { kr: KeyResult }) {
  const confident = (kr.confidence ?? 0) >= CONFIDENCE_OK;
  if (!isKrComplete(kr)) {
    return (
      <li className="flex items-start justify-between gap-4 rounded-2xl border border-dashed border-court-on-dark px-4 py-3">
        <span className="min-w-0 text-night-muted">
          {kr.title.trim() || "KR sem descrição"}
        </span>
        <span className="shrink-0 text-label text-night-muted">Rascunho</span>
      </li>
    );
  }
  return (
    <li className="flex items-start justify-between gap-4 rounded-2xl bg-night-raised px-4 py-3">
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="font-medium">{kr.title}</span>
        <span className="text-label text-night-muted first-letter:uppercase">
          {describeMetric(kr)} · até {formatDeadline(kr.deadline)}
          {describeProgress(kr) && ` · ${describeProgress(kr)}`}
        </span>
        {!confident && kr.lowConfidenceNote && (
          <span className="text-label text-night-muted italic">
            Mantido: {kr.lowConfidenceNote}
          </span>
        )}
      </div>
      <span
        title="Confiança num mês ruim"
        className={`shrink-0 rounded-full px-2.5 py-1 text-label font-medium tabular-nums ${
          confident ? "bg-cobalt text-on-cobalt" : "bg-deep text-on-night"
        }`}
      >
        {kr.confidence ?? "–"}/10
      </span>
    </li>
  );
}

function AreasSummary() {
  const state = useOnboardingState();
  const groups = groupAreas(state.lifeAreas.list);
  if (!state.lifeAreas.list.length) return null;

  return (
    <section aria-labelledby="areas-title" className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between">
        <h2
          id="areas-title"
          className="font-display text-title font-bold tracking-[-0.01em]"
        >
          Áreas
        </h2>
        <Link
          href={STEPS[6].href}
          className="text-label text-ink-muted hover:text-ink"
        >
          Editar
        </Link>
      </div>
      {groups.map(({ group, areas }) => (
        <div key={group || "__none"} className="flex flex-col gap-3">
          {groups.length > 1 && (
            <h3 className="label text-ink-muted">{group || "Sem grupo"}</h3>
          )}
          <div className="grid gap-3 md:grid-cols-2">
            {areas.map((area) => {
              const objectives = areaObjectivesOf(state, area.id);
              const big3 = big3InArea(state, area.id);
              const krs = [
                ...big3.flatMap((o) => o.keyResults),
                ...objectives.flatMap((o) => o.keyResults),
              ];
              const avg = averageConfidence(krs);
              return (
                <article
                  key={area.id}
                  className={`flex flex-col gap-3 rounded-2xl border border-line p-5 ${
                    area.emptyByChoice
                      ? "bg-transparent opacity-60"
                      : "bg-raised"
                  }`}
                >
                  <header className="flex items-start justify-between gap-3">
                    <div className="flex flex-col">
                      <span className="font-display text-title">
                        {area.name}
                      </span>
                      {area.description && (
                        <span className="text-label text-ink-muted">
                          {area.description}
                        </span>
                      )}
                    </div>
                    <span className="shrink-0 text-right text-label text-ink-muted tabular-nums">
                      {area.emptyByChoice ? (
                        `fora de ${PLAN_YEAR}`
                      ) : (
                        <>
                          {krs.length} KR
                          {avg !== null && (
                            <>
                              <br />
                              confiança{" "}
                              {avg.toLocaleString("pt-BR", {
                                maximumFractionDigits: 1,
                              })}
                            </>
                          )}
                        </>
                      )}
                    </span>
                  </header>
                  {!area.emptyByChoice && (
                    <ul className="flex flex-col gap-1.5 text-label">
                      {big3.map((o) => (
                        <li key={o.area} className="flex gap-2">
                          <span className="mt-0.5 text-cobalt-text">
                            <Big3Star className="size-3.5" />
                          </span>
                          <span className="sr-only">Big 3:</span>
                          <span className="font-medium">{o.title}</span>
                        </li>
                      ))}
                      {objectives.map((o) => (
                        <li key={o.id} className="flex gap-2">
                          <span aria-hidden className="text-ink-muted">
                            ·
                          </span>
                          <span>
                            {o.title}{" "}
                            <span className="text-label text-ink-muted">
                              ({o.keyResults.length} KR)
                            </span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      ))}
    </section>
  );
}

function SectionHeader({ title, href }: { title: string; href: string }) {
  return (
    <div className="flex items-baseline justify-between">
      <h2 className="font-display text-title font-semibold tracking-[-0.01em]">
        {title}
      </h2>
      <Link href={href} className="text-label text-ink-muted hover:text-ink">
        Editar
      </Link>
    </div>
  );
}

function Quote({ question, answer }: { question: string; answer: string }) {
  return (
    <figure className="flex flex-col gap-1.5 border-t border-line pt-4">
      <figcaption className="text-label text-ink-muted">{question}</figcaption>
      <blockquote className="font-display text-body leading-snug whitespace-pre-line">
        {answer}
      </blockquote>
    </figure>
  );
}
