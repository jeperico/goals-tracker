"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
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
import { gapOf, resumeHref } from "../progress";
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
          É a base para definir as metas. Dá para voltar e ajustar qualquer
          etapa quando quiser.
        </p>
      </section>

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
