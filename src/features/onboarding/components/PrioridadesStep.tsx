"use client";

import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  type DragOverEvent,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useEffect, useState } from "react";
import {
  AREA_META,
  type AreaId,
  CRITERIA,
  CRITERION_META,
  type Criterion,
  PLAN_YEAR,
  ZONES,
  type ZoneId,
  zoneOf,
} from "../catalog";
import { gapOf, initialOrder, seedPriorities } from "../progress";
import type { CriterionFlags } from "../schema";
import { updateOnboarding, useOnboardingState } from "../store";
import { StepPage } from "./StepPage";

const ZONE_STYLE: Record<
  ZoneId,
  { bar: string; tag: string; caption: string }
> = {
  foco: {
    bar: "bg-ember",
    tag: "bg-ember text-white",
    caption: "Onde vai a maior parte da sua energia.",
  },
  manutencao: {
    bar: "bg-flame-medio",
    tag: "bg-ember-soft text-ember-strong",
    caption: "Continua aceso, sem ser prioridade.",
  },
  baixo: {
    bar: "bg-flame-baixo",
    tag: "bg-flame-baixo/15 text-flame-baixo",
    caption: "Você aceita deixar um pouco de lado em 2027.",
  },
};

function setOrder(order: AreaId[]) {
  updateOnboarding((s) => ({ ...s, priorities: { ...s.priorities, order } }));
}

function toggleFlag(area: AreaId, criterion: Criterion) {
  updateOnboarding((s) => {
    const flags = s.priorities.flags[area];
    return {
      ...s,
      priorities: {
        ...s.priorities,
        flags: {
          ...s.priorities.flags,
          [area]: { ...flags, [criterion]: !flags[criterion] },
        },
      },
    };
  });
}

export function PrioridadesStep() {
  const state = useOnboardingState();
  const stored = state.priorities.order;
  const order = stored ?? initialOrder(state);
  const [overId, setOverId] = useState<AreaId | null>(null);
  const [activeId, setActiveId] = useState<AreaId | null>(null);

  useEffect(() => {
    if (!stored) updateOnboarding(seedPriorities);
  }, [stored]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 150, tolerance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  /** Ordem "prevista" durante o arraste, para as zonas mudarem ao vivo. */
  const projected =
    activeId && overId && activeId !== overId
      ? arrayMove(order, order.indexOf(activeId), order.indexOf(overId))
      : order;

  function move(area: AreaId, delta: number) {
    const from = order.indexOf(area);
    const to = from + delta;
    if (to < 0 || to >= order.length) return;
    setOrder(arrayMove(order, from, to));
  }

  function handleDragOver(event: DragOverEvent) {
    setOverId((event.over?.id as AreaId | undefined) ?? null);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveId(null);
    setOverId(null);
    if (!over || active.id === over.id) return;
    setOrder(
      arrayMove(
        order,
        order.indexOf(active.id as AreaId),
        order.indexOf(over.id as AreaId),
      ),
    );
  }

  return (
    <StepPage
      step="prioridades"
      eyebrow="Etapa 3 · Prioridades"
      title={
        <>
          Escolher o foco é escolher{" "}
          <em className="text-ember">o que fica para depois</em>.
        </>
      }
      lede={
        <p>
          Arraste as dez áreas da mais para a menos prioritária. As três
          primeiras são o seu foco em {PLAN_YEAR}; as quatro últimas, o que você
          aceita deixar em fogo baixo. Os critérios ajudam a decidir: marque o
          que for verdade para cada área.
        </p>
      }
      missing={[]}
      nextLabel="Confirmar ordem"
      nextHref="/onboarding/big3"
      onNext={() =>
        updateOnboarding((s) => ({
          ...s,
          priorities: {
            ...s.priorities,
            order: s.priorities.order ?? order,
            confirmedAt: new Date().toISOString(),
          },
        }))
      }
    >
      <CriteriaLegend />

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={(e) => setActiveId(e.active.id as AreaId)}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
          onDragCancel={() => {
            setActiveId(null);
            setOverId(null);
          }}
          accessibility={{
            screenReaderInstructions: {
              draggable:
                "Para mover, pressione espaço ou enter, use as setas para cima e para baixo e pressione espaço ou enter de novo para soltar. Esc cancela.",
            },
            announcements: {
              onDragStart: ({ active }) =>
                `Movendo ${AREA_META[active.id as AreaId].label}.`,
              onDragOver: ({ active, over }) =>
                over
                  ? `${AREA_META[active.id as AreaId].label} na posição ${order.indexOf(over.id as AreaId) + 1}.`
                  : "",
              onDragEnd: ({ active, over }) =>
                over
                  ? `${AREA_META[active.id as AreaId].label} solto na posição ${order.indexOf(over.id as AreaId) + 1}.`
                  : "Movimento cancelado.",
              onDragCancel: () => "Movimento cancelado.",
            },
          }}
        >
          <SortableContext items={order} strategy={verticalListSortingStrategy}>
            <ol className="flex flex-col gap-2">
              {order.map((area, index) => (
                <PriorityItem
                  key={area}
                  area={area}
                  index={index}
                  zone={zoneOf(projected.indexOf(area))}
                  flags={state.priorities.flags[area]}
                  current={state.wheel.scores[area].current}
                  desired={state.wheel.scores[area].desired}
                  gap={gapOf(state, area)}
                  onMove={(delta) => move(area, delta)}
                  isFirst={index === 0}
                  isLast={index === order.length - 1}
                />
              ))}
            </ol>
          </SortableContext>
        </DndContext>

        <ZoneSummary order={projected} />
      </div>
    </StepPage>
  );
}

function CriteriaLegend() {
  return (
    <dl className="grid gap-3 rounded-3xl border border-line bg-surface p-5 sm:grid-cols-2 lg:grid-cols-4">
      {CRITERIA.map((c) => (
        <div key={c} className="flex flex-col gap-1">
          <dt className="text-sm font-medium">{CRITERION_META[c].label}</dt>
          <dd className="text-sm leading-snug text-muted">
            {CRITERION_META[c].question}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function PriorityItem({
  area,
  index,
  zone,
  flags,
  current,
  desired,
  gap,
  onMove,
  isFirst,
  isLast,
}: {
  area: AreaId;
  index: number;
  zone: ZoneId;
  flags: CriterionFlags;
  current: number | null;
  desired: number | null;
  gap: number;
  onMove: (delta: number) => void;
  isFirst: boolean;
  isLast: boolean;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: area });
  const meta = AREA_META[area];
  const zoneMeta = ZONES.find((z) => z.id === zone);
  const allFour = CRITERIA.every((c) => flags[c]);
  const evaluated = CRITERIA.some((c) => flags[c]);
  const nudge =
    zone === "foco" && evaluated && !flags.vontade
      ? "Está no foco sem Vontade marcada. É uma meta sua, ou uma que você acha que deveria ter?"
      : zone === "baixo" && allFour
        ? "Marcou os quatro critérios e está em fogo baixo. Tem certeza?"
        : null;
  const zoneStarts = ZONES.some((z) => z.from === index);

  return (
    <li
      ref={setNodeRef}
      style={{
        transform: CSS.Translate.toString(transform),
        transition,
      }}
      className={`relative ${zoneStarts && index > 0 ? "mt-4" : ""} ${isDragging ? "z-10" : ""}`}
    >
      <div
        className={`flex overflow-hidden rounded-2xl border bg-surface transition-shadow ${
          isDragging
            ? "border-ember shadow-[0_20px_40px_-20px_oklch(0.3_0.1_40/0.5)]"
            : "border-line"
        }`}
      >
        <span
          aria-hidden
          className={`w-1.5 shrink-0 transition-colors ${ZONE_STYLE[zone].bar}`}
        />
        <div className="flex min-w-0 flex-1 flex-col gap-3 p-3 sm:flex-row sm:items-center sm:gap-4 sm:p-4">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button
              type="button"
              ref={setActivatorNodeRef}
              {...attributes}
              {...listeners}
              aria-label={`Arrastar ${meta.label}`}
              className="grid h-10 w-7 shrink-0 cursor-grab touch-none place-items-center rounded-lg text-muted hover:bg-ember-soft/60 hover:text-foreground active:cursor-grabbing"
            >
              <svg
                width="10"
                height="16"
                viewBox="0 0 10 16"
                aria-hidden="true"
              >
                {[2, 8, 14].flatMap((y) =>
                  [2, 8].map((x) => (
                    <circle
                      key={`${x}-${y}`}
                      cx={x}
                      cy={y}
                      r={1.5}
                      fill="currentColor"
                    />
                  )),
                )}
              </svg>
            </button>
            <span className="w-8 shrink-0 font-display text-3xl leading-none tabular-nums">
              {index + 1}
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="truncate font-medium">{meta.label}</span>
              <span className="flex flex-wrap items-center gap-x-2 text-xs text-muted tabular-nums">
                <span
                  className={`rounded-full px-2 py-0.5 text-[0.7rem] font-medium ${ZONE_STYLE[zone].tag}`}
                >
                  {zoneMeta?.label}
                </span>
                <span>
                  {current ?? "–"} → {desired ?? "–"}
                  {gap !== 0 && (
                    <span
                      className={
                        gap > 0 ? "text-ember-strong" : "text-flame-baixo"
                      }
                    >
                      {" "}
                      ({gap > 0 ? `+${gap}` : gap})
                    </span>
                  )}
                </span>
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 sm:justify-end">
            <fieldset className="flex flex-wrap gap-1.5">
              <legend className="sr-only">Critérios para {meta.label}</legend>
              {CRITERIA.map((c) => (
                <label
                  key={c}
                  title={CRITERION_META[c].question}
                  className={`cursor-pointer rounded-full border px-2.5 py-1 text-xs font-medium transition select-none has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[var(--ember)] ${
                    flags[c]
                      ? "border-foreground bg-foreground text-background"
                      : "border-line-strong text-muted hover:border-foreground hover:text-foreground"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={flags[c]}
                    onChange={() => toggleFlag(area, c)}
                    className="sr-only"
                  />
                  {CRITERION_META[c].label}
                </label>
              ))}
            </fieldset>
            <div className="flex shrink-0 flex-col">
              <button
                type="button"
                onClick={() => onMove(-1)}
                disabled={isFirst}
                aria-label={`Subir ${meta.label}`}
                className="rounded-md px-1.5 text-muted hover:text-foreground disabled:opacity-25"
              >
                ▲
              </button>
              <button
                type="button"
                onClick={() => onMove(1)}
                disabled={isLast}
                aria-label={`Descer ${meta.label}`}
                className="rounded-md px-1.5 text-muted hover:text-foreground disabled:opacity-25"
              >
                ▼
              </button>
            </div>
          </div>
        </div>
      </div>
      {nudge && !isDragging && (
        <p className="mt-1 ml-4 text-xs text-warn">{nudge}</p>
      )}
    </li>
  );
}

function ZoneSummary({ order }: { order: AreaId[] }) {
  return (
    <aside className="flex flex-col gap-4 rounded-3xl border border-line bg-surface p-5 lg:sticky lg:top-6">
      {ZONES.map((zone) => (
        <section key={zone.id} className="flex flex-col gap-2">
          <h2 className="flex items-center gap-2 text-sm font-medium">
            <span
              aria-hidden
              className={`size-2 rounded-full ${ZONE_STYLE[zone.id].bar}`}
            />
            {zone.label}
            <span className="text-xs font-normal text-muted">
              {zone.from + 1}–{zone.to}
            </span>
          </h2>
          <p className="text-xs text-muted">{ZONE_STYLE[zone.id].caption}</p>
          <ul className="flex flex-col gap-1 text-sm">
            {order.slice(zone.from, zone.to).map((area) => (
              <li key={area} className="truncate">
                {AREA_META[area].label}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </aside>
  );
}
