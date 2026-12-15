"use client";

import { type InputHTMLAttributes, useState } from "react";

function parse(text: string): number | null {
  // "1.234,5" → 1234.5; "7.5" (ponto decimal) também é aceito.
  const trimmed = text.trim();
  const normalized = trimmed.includes(",")
    ? trimmed.replace(/\./g, "").replace(",", ".")
    : trimmed;
  if (!normalized || normalized === "-") return null;
  const n = Number(normalized);
  return Number.isFinite(n) ? n : null;
}

function format(value: number | null): string {
  return value === null
    ? ""
    : value.toLocaleString("pt-BR", {
        maximumFractionDigits: 4,
        useGrouping: false,
      });
}

/**
 * Campo numérico que aceita vírgula decimal e mantém o texto enquanto você
 * digita (ex.: "7," não vira vazio no meio da digitação).
 */
export function NumberField({
  value,
  onValueChange,
  ...props
}: {
  value: number | null;
  onValueChange: (value: number | null) => void;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
  const [text, setText] = useState(format(value));
  const [seen, setSeen] = useState(value);

  // Sincroniza quando o valor muda por fora (ex.: importação).
  if (value !== seen) {
    setSeen(value);
    if (parse(text) !== value) setText(format(value));
  }

  return (
    <input
      {...props}
      type="text"
      inputMode="decimal"
      value={text}
      onChange={(event) => {
        const raw = event.target.value;
        setText(raw);
        const parsed = parse(raw);
        if (raw.trim() === "") onValueChange(null);
        else if (parsed !== null) onValueChange(parsed);
      }}
    />
  );
}
