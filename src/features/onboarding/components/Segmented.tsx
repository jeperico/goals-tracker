"use client";

import type { ReactNode } from "react";

/**
 * Controle segmentado em pílula (abas). O segmento ativo é tinta cheia
 * (ink sobre surface), para não competir com a ação principal em cobalt.
 */
export function Segmented<T extends string>({
  label,
  value,
  onChange,
  options,
  controls,
}: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; title: ReactNode; caption?: ReactNode }[];
  controls?: string;
}) {
  const index = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );
  return (
    <div
      role="tablist"
      aria-label={label}
      className="relative flex w-full rounded-full border border-line-strong bg-raised p-1"
    >
      {/* A pílula ativa desliza até a opção escolhida. */}
      <span
        aria-hidden
        className="absolute inset-y-1 left-1 rounded-full bg-ink transition-transform duration-300 ease-out-expo motion-reduce:transition-none"
        style={{
          width: `calc((100% - 0.5rem) / ${options.length})`,
          transform: `translateX(${index * 100}%)`,
        }}
      />
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            aria-controls={controls}
            onClick={() => onChange(option.value)}
            className={`relative flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center rounded-full px-3 py-1.5 transition-colors duration-200 sm:px-4 ${
              active ? "text-surface" : "text-ink-muted hover:text-ink"
            }`}
          >
            <span className="font-display text-body leading-tight font-semibold tabular">
              {option.title}
            </span>
            {option.caption && (
              <span className="max-w-full truncate text-label leading-tight opacity-80">
                {option.caption}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
