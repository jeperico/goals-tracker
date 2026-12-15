"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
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
  focusAreas,
  formatDeadline,
} from "../okr";
import { gapOf, resumeHref } from "../progress";
import type { KeyResult } from "../schema";
import { useOnboardingState } from "../store";
import { Burner } from "./Burner";
import { exportOnboarding } from "./DataTools";
import { LifeWheel } from "./LifeWheel";

export function ResumoView() {
  const state = useOnboardingState();
  const router = useRouter();
  const target = resumeHref(state);
  const done = target === "/onboarding/resumo";

  useEffect(() => {
    if (!done) router.replace(target);
  }, [done, target, router]);

  if (!done || !state.priorities.order) return null;
  const order = state.priorities.order;

  return (
    <main className="flex flex-col gap-12 pt-10 sm:pt-14">
      <section className="animate-rise flex max-w-2xl flex-col gap-3">
        <p className="text-xs font-medium tracking-[0.18em] text-ember uppercase">
          Resumo · ponto de partida
        </p>
        <h1 className="font-display text-4xl leading-[1.05] tracking-tight text-balance sm:text-5xl">
          Seu {PLAN_YEAR} em <em className="text-ember">três focos</em>.
        </h1>
        <p className="text-lg leading-relaxed text-muted">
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
              className={`flex flex-col gap-4 rounded-3xl p-6 ${
                isFocus
                  ? "bg-foreground text-background"
                  : "border border-line bg-surface"
              }`}
            >
              <h2
                className={`text-xs font-medium tracking-[0.16em] uppercase ${isFocus ? "text-ember" : "text-muted"}`}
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
                        className={`font-display tabular-nums ${isFocus ? "text-3xl" : "text-xl opacity-60"}`}
                      >
                        {order.indexOf(area) + 1}
                      </span>
                      <span className="flex flex-col">
                        <span
                          className={
                            isFocus ? "font-display text-xl" : "text-base"
                          }
                        >
                          {AREA_META[area].label}
                        </span>
                        <span className="text-xs tabular-nums opacity-70">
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
        <div className="flex flex-col gap-4 rounded-3xl border border-line bg-surface p-6">
          <SectionHeader title="Fogão" href={STEPS[0].href} />
          <div className="grid grid-cols-2 gap-3">
            {BURNERS.map((b) => {
              const { past, next } = state.stove.burners[b];
              return (
                <div
                  key={b}
                  className="flex flex-col items-center gap-2 rounded-2xl bg-[oklch(0.22_0.01_50)] p-3 text-[oklch(0.94_0.01_80)]"
                >
                  <span className="font-display">{BURNER_META[b].label}</span>
                  <Burner flame={next} size={92} />
                  <span className="text-xs text-[oklch(0.72_0.015_70)]">
                    {past ? FLAME_META[past].label : "—"} ({PAST_YEAR}) →{" "}
                    <span className="text-[oklch(0.94_0.01_80)]">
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

        <div className="flex flex-col gap-4 rounded-3xl border border-line bg-surface p-6">
          <SectionHeader title="Roda da Vida" href={STEPS[1].href} />
          <LifeWheel
            scores={state.wheel.scores}
            layer="current"
            readOnly
            className="mx-auto w-full max-w-md"
          />
          <p className="flex justify-center gap-5 text-xs text-muted">
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm bg-ember" /> Hoje
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-0.5 w-3 rounded-full bg-foreground" /> Fim de{" "}
              {PLAN_YEAR}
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
          className="rounded-full border border-line-strong px-4 py-2 text-sm hover:bg-surface"
        >
          Ajustar prioridades
        </Link>
        <button
          type="button"
          onClick={() => exportOnboarding(state)}
          className="rounded-full border border-line-strong px-4 py-2 text-sm hover:bg-surface"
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
      className="flex flex-col gap-4 rounded-[2rem] bg-foreground p-5 text-background sm:p-8"
    >
      <div className="flex items-baseline justify-between">
        <h2 id="big3-title" className="font-display text-3xl">
          Big 3
        </h2>
        <Link
          href={STEPS[3].href}
          className="text-sm text-background/60 hover:text-background"
        >
          Editar
        </Link>
      </div>
      <ol className="flex flex-col divide-y divide-background/10">
        {areas.map((area, index) => {
          const objective = state.big3.objectives[area];
          if (!objective) return null;
          return (
            <li
              key={area}
              className="grid gap-4 py-6 first:pt-2 last:pb-0 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-8"
            >
              <div className="flex gap-4">
                <span className="font-display text-5xl leading-none text-ember tabular-nums">
                  {index + 1}
                </span>
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-medium tracking-[0.14em] text-background/60 uppercase">
                    {AREA_META[area].label}
                  </span>
                  <p className="font-display text-2xl leading-snug text-balance">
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
  return (
    <li className="flex items-start justify-between gap-4 rounded-2xl bg-background/[0.06] px-4 py-3">
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="font-medium">{kr.title}</span>
        <span className="text-xs text-background/60 first-letter:uppercase">
          {describeMetric(kr)} · até {formatDeadline(kr.deadline)}
        </span>
        {!confident && kr.lowConfidenceNote && (
          <span className="text-xs text-background/60 italic">
            Mantido: {kr.lowConfidenceNote}
          </span>
        )}
      </div>
      <span
        title="Confiança num mês ruim"
        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium tabular-nums ${
          confident ? "bg-calm text-white" : "bg-warn text-white"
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
        <h2 id="areas-title" className="font-display text-3xl">
          Áreas
        </h2>
        <Link
          href={STEPS[6].href}
          className="text-sm text-muted hover:text-foreground"
        >
          Editar
        </Link>
      </div>
      {groups.map(({ group, areas }) => (
        <div key={group || "__none"} className="flex flex-col gap-3">
          {groups.length > 1 && (
            <h3 className="text-xs font-medium tracking-[0.16em] text-muted uppercase">
              {group || "Sem grupo"}
            </h3>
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
                  className={`flex flex-col gap-3 rounded-3xl border border-line p-5 ${
                    area.emptyByChoice
                      ? "bg-transparent opacity-60"
                      : "bg-surface"
                  }`}
                >
                  <header className="flex items-start justify-between gap-3">
                    <div className="flex flex-col">
                      <span className="font-display text-xl">{area.name}</span>
                      {area.description && (
                        <span className="text-xs text-muted">
                          {area.description}
                        </span>
                      )}
                    </div>
                    <span className="shrink-0 text-right text-xs text-muted tabular-nums">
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
                    <ul className="flex flex-col gap-1.5 text-sm">
                      {big3.map((o) => (
                        <li key={o.area} className="flex gap-2">
                          <span aria-hidden className="text-ember">
                            ★
                          </span>
                          <span className="sr-only">Big 3:</span>
                          <span className="font-medium">{o.title}</span>
                        </li>
                      ))}
                      {objectives.map((o) => (
                        <li key={o.id} className="flex gap-2">
                          <span aria-hidden className="text-muted">
                            ·
                          </span>
                          <span>
                            {o.title}{" "}
                            <span className="text-xs text-muted">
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
      <h2 className="font-display text-2xl">{title}</h2>
      <Link href={href} className="text-sm text-muted hover:text-foreground">
        Editar
      </Link>
    </div>
  );
}

function Quote({ question, answer }: { question: string; answer: string }) {
  return (
    <figure className="flex flex-col gap-1 border-l-2 border-ember pl-4">
      <figcaption className="text-xs text-muted">{question}</figcaption>
      <blockquote className="font-display text-lg leading-snug whitespace-pre-line">
        {answer}
      </blockquote>
    </figure>
  );
}
