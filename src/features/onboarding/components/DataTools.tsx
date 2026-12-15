"use client";

import { type ChangeEvent, useRef, useState } from "react";
import { PLAN_YEAR } from "../catalog";
import { type OnboardingState, parseState } from "../schema";
import { replaceOnboarding, useOnboarding } from "../store";
import { downloadText } from "./download";
import { SaveStatus } from "./SyncStatus";

export function exportOnboarding(state: OnboardingState) {
  downloadText(
    `goals-tracker-onboarding-${PLAN_YEAR}.json`,
    JSON.stringify(state, null, 2),
  );
}

type Message = { kind: "error" | "ok"; text: string };

/** Rodapé com exportar/importar, disponível em todas as telas do onboarding. */
export function DataTools() {
  const snap = useOnboarding();
  const inputRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<Message | null>(null);

  async function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    let json: unknown;
    try {
      json = JSON.parse(await file.text());
    } catch {
      setMessage({ kind: "error", text: "O arquivo não é um JSON válido." });
      return;
    }
    const parsed = parseState(json);
    if (!parsed.ok) {
      setMessage({ kind: "error", text: parsed.error });
      return;
    }
    if (
      !window.confirm(
        "Importar este arquivo vai substituir tudo o que está salvo agora. Continuar?",
      )
    ) {
      return;
    }
    replaceOnboarding(parsed.state);
    setMessage({ kind: "ok", text: "Dados importados." });
  }

  const linkClass =
    "underline decoration-line-strong underline-offset-4 hover:text-ink hover:decoration-cobalt disabled:opacity-40";

  return (
    <div className="flex flex-col gap-2 border-t border-line pt-6 text-label text-ink-muted sm:flex-row sm:items-center sm:justify-between">
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
        Tudo fica salvo na sua conta, automaticamente.
        <SaveStatus />
      </p>
      <div className="flex items-center gap-4">
        <button
          type="button"
          disabled={snap.status !== "ready"}
          onClick={() =>
            snap.status === "ready" && exportOnboarding(snap.state)
          }
          className={linkClass}
        >
          Exportar JSON
        </button>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className={linkClass}
        >
          Importar JSON
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="application/json,.json"
          onChange={handleImport}
          className="hidden"
          aria-hidden="true"
          tabIndex={-1}
          data-testid="import-input"
        />
      </div>
      {message && (
        <p
          aria-live="polite"
          className={`sm:basis-full ${message.kind === "error" ? "text-cobalt-text" : "text-cobalt-text"}`}
        >
          {message.text}
        </p>
      )}
    </div>
  );
}
