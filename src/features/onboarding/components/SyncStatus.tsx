"use client";

import {
  Check,
  CloudOff,
  Info,
  LoaderCircle,
  RefreshCw,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  dismissNotice,
  reloadFromCloud,
  retrySave,
  useOnboarding,
} from "../store";

/** Indicador discreto do salvamento na nuvem. */
export function SaveStatus() {
  const snap = useOnboarding();
  if (snap.status !== "ready") return null;
  const { sync } = snap;

  if (sync === "error") {
    return (
      <span className="inline-flex items-center gap-2 text-label font-semibold">
        <CloudOff aria-hidden className="size-4" strokeWidth={2} />
        Não foi possível salvar.
        <button
          type="button"
          onClick={retrySave}
          className="text-cobalt-text underline decoration-court underline-offset-4 hover:decoration-cobalt"
        >
          Tentar de novo
        </button>
      </span>
    );
  }
  if (sync === "conflict") return null;
  return <SavedOrSaving saving={sync === "saving" || sync === "pending"} />;
}

/** "Salvando…" só aparece se demorar mais de 300ms; o check se desenha ao salvar. */
function SavedOrSaving({ saving: savingNow }: { saving: boolean }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!savingNow) {
      setSlow(false);
      return;
    }
    const timer = setTimeout(() => setSlow(true), 300);
    return () => clearTimeout(timer);
  }, [savingNow]);
  const saving = savingNow && slow;

  return (
    <span
      aria-live="polite"
      className="inline-flex items-center gap-1.5 text-label text-ink-muted"
    >
      {saving ? (
        <LoaderCircle
          aria-hidden
          className="size-4 animate-spin motion-reduce:animate-none"
          strokeWidth={2}
        />
      ) : (
        <Check
          aria-hidden
          className="check-draw size-4 text-cobalt-text"
          strokeWidth={2}
        />
      )}
      {saving ? "Salvando…" : "Salvo"}
    </span>
  );
}

/** Avisos de sincronização no topo do app (conflito, migração). */
export function SyncBanner() {
  const snap = useOnboarding();
  if (snap.status !== "ready") return null;

  if (snap.sync === "conflict") {
    return (
      <div
        role="alert"
        className="banner-in mt-6 flex flex-col gap-3 rounded-2xl border border-ink bg-raised p-5 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex gap-3">
          <RefreshCw
            aria-hidden
            className="mt-0.5 size-5 shrink-0 text-cobalt-text"
            strokeWidth={2}
          />
          <div>
            <p className="font-semibold">Seu plano mudou em outro aparelho.</p>
            <p className="text-label text-ink-muted">
              Para não sobrescrever nada, parei de salvar aqui. As mudanças
              desta tela desde então não foram salvas.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={reloadFromCloud}
          className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-cobalt px-5 font-semibold text-on-cobalt transition-colors hover:bg-cobalt-hover"
        >
          Carregar a versão mais recente
        </button>
      </div>
    );
  }

  if (snap.notice === "migrated") {
    return (
      <div
        aria-live="polite"
        className="banner-in mt-6 flex items-start justify-between gap-3 rounded-2xl bg-cobalt-soft p-4"
      >
        <div className="flex gap-3">
          <Info
            aria-hidden
            className="mt-0.5 size-5 shrink-0 text-cobalt-text"
            strokeWidth={2}
          />
          <p className="font-medium">
            Trouxemos o que estava neste navegador para a sua conta. Agora ele
            aparece em qualquer aparelho.
          </p>
        </div>
        <button
          type="button"
          onClick={dismissNotice}
          aria-label="Fechar aviso"
          className="grid size-8 shrink-0 place-items-center rounded-full text-ink-muted hover:bg-raised hover:text-ink"
        >
          <X aria-hidden className="size-4" strokeWidth={2} />
        </button>
      </div>
    );
  }
  return null;
}
