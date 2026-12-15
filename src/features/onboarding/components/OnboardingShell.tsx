"use client";

import { Download, RotateCcw } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, ViewTransition } from "react";
import { AccountMenu } from "@/features/auth/AccountMenu";
import { SoundToggle } from "@/features/sound/SoundToggle";
import { PLAN_YEAR, STEPS, SUMMARY_HREF } from "../catalog";
import { isStepComplete, isStepReachable } from "../progress";
import type { OnboardingState } from "../schema";
import { reloadFromCloud, resetOnboarding, useOnboarding } from "../store";
import { DataTools } from "./DataTools";
import { downloadText } from "./download";
import { SyncBanner } from "./SyncStatus";

/** Largura e respiro laterais compartilhados pelo cabeçalho, etapas e rodapé. */
export const GUTTER = "px-5 sm:px-8 lg:px-12";
export const BLEED = "-mx-5 sm:-mx-8 lg:-mx-12";

export function OnboardingShell({ children }: { children: ReactNode }) {
  const snap = useOnboarding();

  return (
    <div className={`mx-auto flex w-full max-w-6xl flex-1 flex-col ${GUTTER}`}>
      <header
        className="flex items-center justify-between gap-4 pt-6 pb-5"
        style={{ viewTransitionName: "site-header" }}
      >
        <Link
          href="/"
          className="flex items-center gap-3 rounded-lg font-display text-body font-bold tracking-[-0.01em] whitespace-nowrap"
        >
          {/* biome-ignore lint/performance/noImgElement: SVG da marca, sem otimização necessária */}
          <img
            src="/brand/perico-monograma.svg"
            alt=""
            width={32}
            height={32}
            className="size-8"
          />
          <span>
            Metas <span className="tabular">{PLAN_YEAR}</span>
          </span>
        </Link>
        <AccountMenu>
          <SoundToggle />
        </AccountMenu>
      </header>

      {snap.status === "ready" ? (
        <CourtSteps state={snap.state} />
      ) : (
        <div className="h-[58px] border-t-2 border-court" aria-hidden />
      )}

      <SyncBanner />

      {children}

      <div className="mt-16 mb-10">
        <DataTools />
      </div>
    </div>
  );
}

/**
 * As 7 etapas como estações numa linha de quadra, mais o Resumo como estação
 * final. A rede (2px) atravessa a tela de borda a borda; os trechos concluídos
 * ficam em cobalt fino, e a etapa atual é a única linha cheia de 6px, que
 * desliza até a próxima estação quando você avança.
 */
function CourtSteps({ state }: { state: OnboardingState }) {
  const pathname = usePathname();
  const allDone = STEPS.every((s) => isStepComplete(state, s.id));
  const stations = [
    ...STEPS.map((step, index) => ({
      key: step.id,
      href: step.href,
      label: step.label,
      mark: String(index + 1).padStart(2, "0"),
      done: isStepComplete(state, step.id),
      reachable: isStepReachable(state, step.id),
    })),
    {
      key: "resumo",
      href: SUMMARY_HREF,
      label: "Resumo",
      mark: "Fim",
      done: allDone,
      reachable: allDone,
    },
  ];
  const currentIndex = stations.findIndex((s) => s.href === pathname);
  const doneCount = STEPS.filter((s) => isStepComplete(state, s.id)).length;

  return (
    <nav
      aria-label="Etapas do planejamento"
      className="relative"
      style={{ viewTransitionName: "court-steps" }}
    >
      {/* A rede, de borda a borda da tela */}
      <div
        aria-hidden
        className="absolute top-0 left-1/2 h-0.5 w-screen -translate-x-1/2 bg-court"
      />
      <ol className="relative grid grid-cols-8">
        {stations.map((station, index) => {
          const current = index === currentIndex;
          const content = (
            <>
              {/* trecho da rede: cobalt fino quando concluído */}
              <span
                aria-hidden
                className={`absolute inset-x-0 top-0 h-0.5 origin-left bg-cobalt transition-transform duration-500 ease-out-expo motion-reduce:transition-none ${station.done ? "scale-x-100" : "scale-x-0"}`}
              />
              <span
                aria-hidden
                className={`absolute top-0 left-0 h-3 w-0.5 ${station.done ? "bg-cobalt" : "bg-court"}`}
              />
              <span
                className={`label tabular ${
                  current || station.done
                    ? "text-cobalt-text"
                    : "text-ink-muted"
                }`}
              >
                {station.mark}
              </span>
              <span
                className={`hidden truncate font-display text-label font-semibold md:block ${
                  current ? "text-ink" : "text-ink-muted"
                }`}
              >
                {station.label}
              </span>
              <span className="sr-only">
                {current ? ", etapa atual" : station.done ? ", concluída" : ""}
              </span>
            </>
          );
          const base =
            "relative flex min-w-0 flex-col gap-1 pt-4 pb-3 pl-2.5 pr-1 transition-colors";
          return (
            <li key={station.key} className="min-w-0">
              {station.reachable && !current ? (
                <Link
                  href={station.href}
                  transitionTypes={[
                    index > currentIndex ? "nav-forward" : "nav-back",
                  ]}
                  className={`${base} hover:bg-high`}
                >
                  {content}
                </Link>
              ) : (
                <span
                  aria-current={current ? "step" : undefined}
                  aria-disabled={!station.reachable || undefined}
                  className={base}
                >
                  {content}
                </span>
              )}
            </li>
          );
        })}
      </ol>
      {/* A etapa atual: a única linha cheia, que desliza */}
      {currentIndex >= 0 && (
        <div
          aria-hidden
          className="absolute top-[-2px] h-1.5 bg-cobalt transition-[left] duration-500 ease-out-expo"
          style={{
            left: `${(currentIndex / stations.length) * 100}%`,
            width: `${100 / stations.length}%`,
          }}
        />
      )}
      {currentIndex >= 0 && (
        <p className="label mt-1 text-ink-muted md:hidden">
          <span className="text-ink">{stations[currentIndex].label}</span>
          {currentIndex < STEPS.length && (
            <>
              {" "}
              · etapa {currentIndex + 1} de {STEPS.length}
            </>
          )}{" "}
          · {doneCount} concluída{doneCount === 1 ? "" : "s"}
        </p>
      )}
    </nav>
  );
}

/**
 * Cada página renderiza seu conteúdo dentro deste portão: ele mostra o
 * esqueleto enquanto o estado carrega do navegador e a recuperação se o
 * conteúdo salvo estiver corrompido. Fica na página, e não no layout, para o
 * layout sempre renderizar {children} (exigência da validação de navegação
 * instantânea do Next com Cache Components).
 */
export function OnboardingGate({ children }: { children: ReactNode }) {
  const snap = useOnboarding();
  // Avançar desliza a etapa para a esquerda; voltar, para a direita.
  // Sem tipo (salvar, recarregar), nada se move.
  return (
    <ViewTransition
      enter={{
        "nav-forward": "nav-forward",
        "nav-back": "nav-back",
        default: "none",
      }}
      exit={{
        "nav-forward": "nav-forward",
        "nav-back": "nav-back",
        default: "none",
      }}
      default="none"
    >
      <GateContent snap={snap}>{children}</GateContent>
    </ViewTransition>
  );
}

function GateContent({
  snap,
  children,
}: {
  snap: ReturnType<typeof useOnboarding>;
  children: ReactNode;
}) {
  if (snap.status === "loading") return <LoadingSkeleton />;
  if (snap.status === "corrupt") {
    return <CorruptState raw={snap.raw} error={snap.error} />;
  }
  if (snap.status === "failed") {
    return <LoadFailed message={snap.message} signedOut={snap.signedOut} />;
  }
  return children;
}

function LoadFailed({
  message,
  signedOut,
}: {
  message: string;
  signedOut: boolean;
}) {
  return (
    <div
      role="alert"
      className="mt-14 flex max-w-xl flex-col gap-4 rounded-2xl border border-line bg-raised p-6 sm:p-8"
    >
      <h1 className="font-display text-title font-bold tracking-[-0.01em]">
        {signedOut
          ? "Sua sessão terminou"
          : "Não consegui carregar o seu plano"}
      </h1>
      <p className="text-ink-muted">
        {signedOut
          ? "Entre de novo para continuar de onde parou."
          : "Confira a conexão e tente de novo. Nada do que está salvo na sua conta foi perdido."}
      </p>
      {!signedOut && (
        <code className="rounded-lg bg-high px-3 py-2 text-label text-ink-muted">
          {message}
        </code>
      )}
      <div>
        <button
          type="button"
          onClick={() =>
            signedOut
              ? window.location.assign(
                  `/entrar?next=${encodeURIComponent(window.location.pathname)}`,
                )
              : reloadFromCloud()
          }
          className="inline-flex h-12 items-center gap-2 rounded-full bg-cobalt px-6 font-semibold text-on-cobalt transition-colors hover:bg-cobalt-hover"
        >
          {signedOut ? "Entrar de novo" : "Tentar de novo"}
        </button>
      </div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="flex flex-col gap-4 pt-14" aria-busy="true">
      <span className="sr-only">Carregando…</span>
      <div className="h-4 w-32 animate-pulse rounded bg-high" />
      <div className="h-12 w-2/3 animate-pulse rounded bg-high" />
      <div className="h-5 w-1/2 animate-pulse rounded bg-high" />
      <div className="mt-8 h-80 animate-pulse rounded-3xl bg-high" />
    </div>
  );
}

function CorruptState({ raw, error }: { raw: string; error: string }) {
  return (
    <div
      role="alert"
      className="mt-14 flex max-w-xl flex-col gap-4 rounded-2xl border border-line bg-raised p-6 sm:p-8"
    >
      <h1 className="font-display text-title leading-tight font-bold tracking-[-0.01em]">
        Não consegui ler seus dados
      </h1>
      <p className="text-ink-muted">
        O que está salvo neste navegador não está no formato esperado. Antes de
        recomeçar, baixe uma cópia do conteúdo original.
      </p>
      <code className="rounded-lg bg-high px-3 py-2 text-label text-ink-muted">
        {error}
      </code>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() =>
            downloadText("goals-tracker-backup-bruto.json", raw, "text/plain")
          }
          className="inline-flex h-12 items-center gap-2 rounded-full border border-line-strong bg-raised px-6 font-semibold transition-colors hover:bg-high"
        >
          <Download aria-hidden className="size-4" strokeWidth={2} />
          Baixar conteúdo original
        </button>
        <button
          type="button"
          onClick={() => {
            if (window.confirm("Apagar os dados salvos e recomeçar do zero?")) {
              resetOnboarding();
            }
          }}
          className="inline-flex h-12 items-center gap-2 rounded-full bg-cobalt px-6 font-semibold text-on-cobalt transition-colors hover:bg-cobalt-hover"
        >
          <RotateCcw aria-hidden className="size-4" strokeWidth={2} />
          Recomeçar
        </button>
      </div>
    </div>
  );
}
