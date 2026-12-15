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
import {
  Check,
  ChevronDown,
  ChevronUp,
  GripVertical,
  Info,
} from "lucide-react";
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
  { dot: string; number: string; tag: string; caption: string }
> = {
  foco: {
    dot: "bg-cobalt",
    number: "text-cobalt-text",
    tag: "bg-cobalt text-on-cobalt",
    caption: "Onde vai a maior parte da sua energia.",
  },
  manutencao: {
    dot: "bg-cobalt-soft ring-1 ring-cobalt",
    number: "text-ink",
    tag: "bg-cobalt-soft text-cobalt-text",
    caption: "Continua aceso, sem ser prioridade.",
  },
  baixo: {
    dot: "bg-court",
    number: "text-ink-muted",
    tag: "border border-line-strong text-ink-muted",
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
  /** Última área movida: fica destacada por ~1,2s para o olho achar onde ela parou. */
  const [moved, setMoved] = useState<{ area: AreaId; key: number } | null>(
    null,
  );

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
    setMoved({ area, key: Date.now() });
  }

  function handleDragOver(event: DragOverEvent) {
    setOverId((event.over?.id as AreaId | undefined) ?? null);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveId(null);
    setOverId(null);
    if (!over || active.id === over.id) return;
    setMoved({ area: active.id as AreaId, key: Date.now() });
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
      title="Escolher o foco é escolher o que fica para depois."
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

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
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
                  movedKey={moved?.area === area ? moved.key : null}
                  onFlashEnd={() => setMoved(null)}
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
    <dl className="grid gap-x-8 gap-y-4 border-y border-line py-5 sm:grid-cols-2 lg:grid-cols-4">
      {CRITERIA.map((c) => (
        <div key={c} className="flex flex-col gap-1">
          <dt className="font-display text-body font-semibold">
            {CRITERION_META[c].label}
          </dt>
          <dd className="leading-snug text-ink-muted">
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
  movedKey,
  onFlashEnd,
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
  movedKey: number | null;
  onFlashEnd: () => void;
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
        className={`relative flex rounded-2xl border bg-raised transition-colors ${
          isDragging
            ? "border-cobalt outline-2 outline-offset-2 outline-cobalt"
            : zone === "foco"
              ? "border-cobalt/40"
              : "border-line"
        }`}
      >
        {movedKey !== null && !isDragging && (
          <span
            key={movedKey}
            aria-hidden
            onAnimationEnd={onFlashEnd}
            className="moved-flash pointer-events-none absolute -inset-px rounded-2xl border-2 border-cobalt"
          />
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-3 p-3 sm:flex-row sm:items-center sm:gap-4 sm:p-4">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button
              type="button"
              ref={setActivatorNodeRef}
              {...attributes}
              {...listeners}
              aria-label={`Arrastar ${meta.label}`}
              className="grid h-11 w-8 shrink-0 cursor-grab touch-none place-items-center rounded-lg text-ink-muted transition-colors hover:bg-high hover:text-ink active:cursor-grabbing"
            >
              <GripVertical aria-hidden className="size-5" strokeWidth={2} />
            </button>
            <span
              className={`w-9 shrink-0 font-display text-title leading-none font-bold tracking-[-0.03em] tabular ${ZONE_STYLE[zone].number}`}
            >
              {index + 1}
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="truncate font-display text-body font-semibold">
                {meta.label}
              </span>
              <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-label text-ink-muted tabular">
                <span
                  className={`rounded-full px-2.5 py-0.5 font-display text-label font-semibold tracking-[0.02em] ${ZONE_STYLE[zone].tag}`}
                >
                  {zoneMeta?.label}
                </span>
                <span>
                  {current ?? "–"} → {desired ?? "–"}
                  {gap !== 0 && (
                    <span
                      className={
                        gap > 0 ? "text-cobalt-text" : "text-ink-muted"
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
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-3 py-1.5 font-display text-label font-semibold tracking-[0.02em] transition-colors select-none has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--cobalt-text)] ${
                    flags[c]
                      ? "border-transparent bg-cobalt-soft text-cobalt-text"
                      : "border-line-strong text-ink-muted hover:bg-high hover:text-ink"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={flags[c]}
                    onChange={() => toggleFlag(area, c)}
                    className="sr-only"
                  />
                  {flags[c] && (
                    <Check aria-hidden className="size-3.5" strokeWidth={2} />
                  )}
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
                className="grid size-8 place-items-center rounded-lg text-ink-muted transition-colors hover:bg-high hover:text-ink disabled:pointer-events-none disabled:opacity-30"
              >
                <ChevronUp aria-hidden className="size-5" strokeWidth={2} />
              </button>
              <button
                type="button"
                onClick={() => onMove(1)}
                disabled={isLast}
                aria-label={`Descer ${meta.label}`}
                className="grid size-8 place-items-center rounded-lg text-ink-muted transition-colors hover:bg-high hover:text-ink disabled:pointer-events-none disabled:opacity-30"
              >
                <ChevronDown aria-hidden className="size-5" strokeWidth={2} />
              </button>
            </div>
          </div>
        </div>
      </div>
      {nudge && !isDragging && (
        <p className="mt-2 ml-4 flex items-start gap-2 text-label text-cobalt-text">
          <Info
            aria-hidden
            className="mt-0.5 size-4 shrink-0"
            strokeWidth={2}
          />
          {nudge}
        </p>
      )}
    </li>
  );
}

function ZoneSummary({ order }: { order: AreaId[] }) {
  return (
    <aside className="flex flex-col divide-y divide-line rounded-2xl border border-line bg-raised lg:sticky lg:top-6">
      {ZONES.map((zone) => (
        <section key={zone.id} className="flex flex-col gap-2 p-5">
          <h2 className="label flex items-center gap-2 text-ink">
            <span
              aria-hidden
              className={`size-2.5 rounded-sm ${ZONE_STYLE[zone.id].dot}`}
            />
            {zone.label}
            <span className="ml-auto text-ink-muted tabular">
              {zone.from + 1}–{zone.to}
            </span>
          </h2>
          <p className="text-label text-ink-muted">
            {ZONE_STYLE[zone.id].caption}
          </p>
          <ul className="flex flex-col gap-1 text-label">
            {order.slice(zone.from, zone.to).map((area) => (
              <li
                key={area}
                className={`truncate ${zone.id === "foco" ? "font-display text-body font-semibold" : ""}`}
              >
                {AREA_META[area].label}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </aside>
  );
}
