"use client";

import { type KeyboardEvent, type PointerEvent, useRef, useState } from "react";
import { playTick } from "@/features/sound/sound";
import { AREA_META, AREAS, type AreaId, SCORE_MAX } from "../catalog";

export type Layer = "current" | "desired";
type Scores = Record<
  AreaId,
  { current: number | null; desired: number | null }
>;

const RING = 15;
const R = RING * SCORE_MAX;
const SLICE = 360 / AREAS.length;
const LABEL_R = R + 22;
const PAD_X = 104;
const PAD_Y = 46;

function polar(radius: number, deg: number) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: radius * Math.cos(rad), y: radius * Math.sin(rad) };
}

/** Setor anelar entre os raios r0 e r1 e os ângulos a0 e a1 (graus, 0 = topo). */
function sectorPath(r0: number, r1: number, a0: number, a1: number) {
  const p1 = polar(r1, a0);
  const p2 = polar(r1, a1);
  const large = a1 - a0 > 180 ? 1 : 0;
  if (r0 <= 0) {
    return `M0 0 L${p1.x} ${p1.y} A${r1} ${r1} 0 ${large} 1 ${p2.x} ${p2.y} Z`;
  }
  const p3 = polar(r0, a1);
  const p4 = polar(r0, a0);
  return `M${p1.x} ${p1.y} A${r1} ${r1} 0 ${large} 1 ${p2.x} ${p2.y} L${p3.x} ${p3.y} A${r0} ${r0} 0 ${large} 0 ${p4.x} ${p4.y} Z`;
}

function arcPath(radius: number, a0: number, a1: number) {
  const p1 = polar(radius, a0);
  const p2 = polar(radius, a1);
  return `M${p1.x} ${p1.y} A${radius} ${radius} 0 0 1 ${p2.x} ${p2.y}`;
}

interface LifeWheelProps {
  scores: Scores;
  layer: Layer;
  onChange?: (area: AreaId, layer: Layer, value: number) => void;
  active?: AreaId | null;
  onActiveChange?: (area: AreaId | null) => void;
  readOnly?: boolean;
  className?: string;
}

/**
 * Roda da Vida: 10 fatias, 10 anéis. Hoje é a fatia cheia em cobalt; a meta
 * de 2027 é a linha de tinta; a distância entre as duas aparece como uma faixa
 * azul suave (o gap), e uma queda aceita aparece hachurada.
 */
export function LifeWheel({
  scores,
  layer,
  onChange,
  active = null,
  onActiveChange,
  readOnly = false,
  className,
}: LifeWheelProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const dragArea = useRef<AreaId | null>(null);
  const [focused, setFocused] = useState<AreaId | null>(null);
  const highlighted = focused ?? active;
  /** Fatia que acabou de mudar (pulso curto de contorno). */
  const [pulse, setPulse] = useState<{ area: AreaId; key: number } | null>(
    null,
  );

  /** Aplica a nota só quando ela muda: um tique por nota, sem repetir no arraste. */
  function commit(area: AreaId, value: number) {
    if (!onChange || scores[area][layer] === value) return;
    playTick(value);
    setPulse({ area, key: Date.now() });
    onChange(area, layer, value);
  }

  function pointToScore(event: PointerEvent<SVGSVGElement>) {
    const svg = svgRef.current;
    const ctm = svg?.getScreenCTM();
    if (!svg || !ctm) return null;
    const pt = new DOMPoint(event.clientX, event.clientY).matrixTransform(
      ctm.inverse(),
    );
    const radius = Math.hypot(pt.x, pt.y);
    const angle =
      ((((Math.atan2(pt.y, pt.x) * 180) / Math.PI + 90) % 360) + 360) % 360;
    const index = Math.floor(angle / SLICE) % AREAS.length;
    const score = Math.max(0, Math.min(SCORE_MAX, Math.ceil(radius / RING)));
    return { area: AREAS[index], score, radius };
  }

  function handlePointerDown(event: PointerEvent<SVGSVGElement>) {
    if (readOnly || !onChange) return;
    const hit = pointToScore(event);
    if (!hit || hit.radius > R + 8) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragArea.current = hit.area;
    onActiveChange?.(hit.area);
    commit(hit.area, hit.score);
  }

  function handlePointerMove(event: PointerEvent<SVGSVGElement>) {
    const hit = pointToScore(event);
    if (!hit) return;
    if (dragArea.current && onChange) {
      commit(dragArea.current, hit.score);
      return;
    }
    if (!readOnly) onActiveChange?.(hit.radius <= R + 8 ? hit.area : null);
  }

  function endDrag() {
    dragArea.current = null;
  }

  function handleKey(event: KeyboardEvent<SVGGElement>, area: AreaId) {
    if (!onChange) return;
    const value = scores[area][layer];
    const base = value ?? 0;
    let next: number | null = null;
    if (event.key === "ArrowUp" || event.key === "ArrowRight") next = base + 1;
    else if (event.key === "ArrowDown" || event.key === "ArrowLeft")
      next = base - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = SCORE_MAX;
    else if (/^[0-9]$/.test(event.key)) next = Number(event.key);
    if (next === null) return;
    event.preventDefault();
    commit(area, Math.max(0, Math.min(SCORE_MAX, next)));
  }

  const editingDesired = layer === "desired" && !readOnly;

  return (
    <svg
      ref={svgRef}
      viewBox={`${-R - PAD_X} ${-R - PAD_Y} ${(R + PAD_X) * 2} ${(R + PAD_Y) * 2}`}
      className={`touch-none select-none ${readOnly ? "" : "cursor-crosshair"} ${className ?? ""}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerLeave={() => {
        if (!dragArea.current) onActiveChange?.(null);
      }}
    >
      <title>Roda da Vida</title>
      <defs>
        <pattern
          id="wheel-drop"
          width="5"
          height="5"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="5"
            stroke="var(--ink-muted)"
            strokeWidth="1.2"
          />
        </pattern>
      </defs>

      <circle r={R} fill="var(--raised)" />

      {AREAS.map((area, i) => {
        const a0 = i * SLICE;
        const a1 = a0 + SLICE;
        const { current, desired } = scores[area];
        const isHi = highlighted === area;
        const gapUp = current !== null && desired !== null && desired > current;
        const gapDown =
          current !== null && desired !== null && desired < current;
        return (
          <g key={area}>
            {isHi && <path d={sectorPath(0, R, a0, a1)} fill="var(--high)" />}
            {gapUp && (
              <path
                d={sectorPath(current * RING, desired * RING, a0, a1)}
                fill="var(--cobalt-soft)"
              />
            )}
            {current !== null && current > 0 && (
              <path
                d={sectorPath(0, current * RING, a0, a1)}
                fill="var(--cobalt)"
                style={{ transition: "d 200ms cubic-bezier(0.16, 1, 0.3, 1)" }}
              />
            )}
            {gapDown && (
              <path
                d={sectorPath(desired * RING, current * RING, a0, a1)}
                fill="url(#wheel-drop)"
              />
            )}
            {desired !== null && (
              <path
                d={arcPath(Math.max(desired * RING, 1.5), a0, a1)}
                fill="none"
                stroke="var(--ink)"
                strokeWidth={editingDesired ? 4 : 3}
                style={{ transition: "d 200ms cubic-bezier(0.16, 1, 0.3, 1)" }}
              />
            )}
          </g>
        );
      })}

      {/* pulso de contorno na fatia que acabou de mudar */}
      {pulse &&
        (() => {
          const i = AREAS.indexOf(pulse.area);
          const value = scores[pulse.area][layer] ?? 0;
          return (
            <path
              key={pulse.key}
              d={sectorPath(
                0,
                Math.max(value * RING, 1.5),
                i * SLICE,
                (i + 1) * SLICE,
              )}
              fill="none"
              stroke="var(--cobalt-text)"
              strokeWidth={2.5}
              strokeLinejoin="round"
              className="wheel-pulse"
              pointerEvents="none"
              onAnimationEnd={() => setPulse(null)}
            />
          );
        })()}

      {/* anéis (linhas de quadra) */}
      {Array.from({ length: SCORE_MAX }, (_, k) => (k + 1) * RING).map((r) => (
        <circle
          key={r}
          r={r}
          fill="none"
          stroke="var(--court)"
          strokeWidth={r === R ? 2 : r === R / 2 ? 1.4 : 0.6}
          opacity={r === R || r === R / 2 ? 1 : 0.8}
          pointerEvents="none"
        />
      ))}
      {AREAS.map((area, i) => {
        const p = polar(R, i * SLICE);
        return (
          <line
            key={area}
            x1={0}
            y1={0}
            x2={p.x}
            y2={p.y}
            stroke="var(--raised)"
            strokeWidth={1.6}
            pointerEvents="none"
          />
        );
      })}
      {AREAS.map((area, i) => {
        const p = polar(R, i * SLICE);
        return (
          <line
            key={area}
            x1={0}
            y1={0}
            x2={p.x}
            y2={p.y}
            stroke="var(--court)"
            strokeWidth={0.6}
            pointerEvents="none"
          />
        );
      })}

      {/* escala */}
      {[5, 10].map((n) => (
        <text
          key={n}
          x={3}
          y={-n * RING + 10}
          fontSize={8}
          fontFamily="var(--font-display)"
          fontWeight={600}
          fill="var(--ink-muted)"
          pointerEvents="none"
        >
          {n}
        </text>
      ))}

      {/* alvos de teclado */}
      {!readOnly &&
        AREAS.map((area, i) => {
          const value = scores[area][layer];
          return (
            <g
              key={area}
              tabIndex={0}
              role="slider"
              aria-label={`${AREA_META[area].label}, nota ${layer === "current" ? "de hoje" : "desejada"}`}
              aria-valuemin={0}
              aria-valuemax={SCORE_MAX}
              aria-valuenow={value ?? undefined}
              aria-valuetext={value === null ? "sem nota" : `${value} de 10`}
              onFocus={(e) => {
                if (e.currentTarget.matches(":focus-visible")) setFocused(area);
              }}
              onBlur={() => setFocused(null)}
              onKeyDown={(e) => handleKey(e, area)}
              className="outline-none"
            >
              <path
                d={sectorPath(0, R, i * SLICE, (i + 1) * SLICE)}
                fill="transparent"
                stroke={focused === area ? "var(--cobalt-text)" : "none"}
                strokeWidth={2}
              />
            </g>
          );
        })}

      {/* rótulos: nome e notas */}
      {AREAS.map((area, i) => {
        const p = polar(LABEL_R, i * SLICE + SLICE / 2);
        const anchor =
          Math.abs(p.x) < 12 ? "middle" : p.x > 0 ? "start" : "end";
        const isHi = highlighted === area;
        const { current, desired } = scores[area];
        const values =
          current === null && desired === null
            ? "–"
            : `${current ?? "–"} → ${desired ?? "–"}`;
        return (
          <text
            key={area}
            x={p.x}
            y={p.y - 4}
            textAnchor={anchor}
            fontFamily="var(--font-display)"
            pointerEvents="none"
            aria-hidden
          >
            <tspan
              fontSize={11.5}
              fontWeight={isHi ? 700 : 600}
              fill={isHi ? "var(--ink)" : "var(--ink-muted)"}
            >
              {AREA_META[area].short}
            </tspan>
            <tspan
              x={p.x}
              dy={13}
              fontSize={10.5}
              fontWeight={600}
              fill="var(--cobalt-text)"
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              {values}
            </tspan>
          </text>
        );
      })}
    </svg>
  );
}

/** Legenda da roda (hoje, meta, gap, queda aceita). */
export function WheelLegend() {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2 text-label text-ink-muted">
      <li className="flex items-center gap-2">
        <span aria-hidden className="size-3 bg-cobalt" />
        Hoje
      </li>
      <li className="flex items-center gap-2">
        <span aria-hidden className="h-[3px] w-4 bg-ink" />
        Meta de 2027
      </li>
      <li className="flex items-center gap-2">
        <span aria-hidden className="size-3 bg-cobalt-soft ring-1 ring-court" />
        Gap até a meta
      </li>
      <li className="flex items-center gap-2">
        <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12">
          <path
            d="M0 12 L12 0 M-3 9 L9 -3 M3 15 L15 3"
            stroke="var(--ink-muted)"
            strokeWidth="1.5"
          />
        </svg>
        Queda aceita
      </li>
    </ul>
  );
}
