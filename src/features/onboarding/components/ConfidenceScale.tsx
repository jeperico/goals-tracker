"use client";

import { playConfidence } from "@/features/sound/sound";
import { CONFIDENCE_OK } from "../okr";

export const CONFIDENCE_QUESTION =
  "De 0 a 10, quão confiante eu estou de que consigo isso mesmo num mês ruim?";

/** Régua 0–10 de confiança; 0–6 em azul profundo (ajustar), 7–10 em cobalt (segue). */
export function ConfidenceScale({
  name,
  value,
  onChange,
  compact = false,
}: {
  name: string;
  value: number | null;
  onChange: (value: number) => void;
  compact?: boolean;
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend
        className={`mb-2 ${compact ? "text-label text-ink-muted" : "text-label"}`}
      >
        {CONFIDENCE_QUESTION}
      </legend>
      <div className="grid grid-cols-11 gap-1">
        {Array.from({ length: 11 }, (_, n) => {
          const selected = value === n;
          const okZone = n >= CONFIDENCE_OK;
          return (
            <label
              // biome-ignore lint/suspicious/noArrayIndexKey: a régua é fixa (0–10)
              key={n}
              className={`grid cursor-pointer place-items-center rounded-lg font-display font-semibold tabular-nums transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--cobalt-text)] ${
                compact ? "h-9 text-label" : "h-11 text-label"
              } ${
                selected
                  ? okZone
                    ? "bg-cobalt text-on-cobalt"
                    : "bg-deep text-on-night"
                  : `border ${okZone ? "border-cobalt/30" : "border-line"} hover:bg-cobalt-soft/60`
              }`}
            >
              <input
                type="radio"
                name={name}
                value={n}
                checked={selected}
                onChange={() => {
                  playConfidence(n);
                  onChange(n);
                }}
                className="sr-only"
              />
              {n}
            </label>
          );
        })}
      </div>
      {!compact && (
        <div className="grid grid-cols-11 text-label text-ink-muted">
          <span className="col-span-4">impossível</span>
          <span className="col-span-3 text-center">
            até {CONFIDENCE_OK - 1}: ajustar
          </span>
          <span className="col-span-4 text-right">certeza</span>
        </div>
      )}
    </fieldset>
  );
}
