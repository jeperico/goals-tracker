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
  return (
    <div
      role="tablist"
      aria-label={label}
      className="flex w-full rounded-full border border-line-strong bg-raised p-1"
    >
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
            className={`flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center rounded-full px-3 py-1.5 transition-colors sm:px-4 ${
              active
                ? "bg-ink text-surface"
                : "text-ink-muted hover:bg-high hover:text-ink"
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
