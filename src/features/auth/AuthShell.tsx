import Link from "next/link";
import type { ReactNode } from "react";
import { Burner } from "@/features/onboarding/components/Burner";

/** Moldura das telas de entrada: marca, linha de quadra e um bloco do fogão. */
export function AuthShell({
  title,
  lede,
  children,
}: {
  title: string;
  lede?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-5 sm:px-8 lg:px-12">
      <header className="flex items-center gap-3 pt-6 pb-5 font-display text-body font-bold tracking-[-0.01em]">
        <Link href="/" className="flex items-center gap-3 rounded-lg">
          {/* biome-ignore lint/performance/noImgElement: SVG da marca */}
          <img
            src="/brand/perico-monograma.svg"
            alt=""
            width={32}
            height={32}
            className="size-8"
          />
          <span>
            Metas <span className="tabular">2027</span>
          </span>
        </Link>
      </header>
      <div
        aria-hidden
        className="relative h-0.5 before:absolute before:top-0 before:left-1/2 before:h-0.5 before:w-screen before:-translate-x-1/2 before:bg-court"
      />

      <main className="grid flex-1 grid-cols-[minmax(0,1fr)] items-start gap-12 py-12 sm:py-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <section className="flex max-w-md flex-col gap-8">
          <div className="flex flex-col gap-3">
            <h1 className="font-display text-display font-bold tracking-[-0.02em] text-balance">
              {title}
            </h1>
            {lede && <div className="text-body text-ink-muted">{lede}</div>}
          </div>
          {children}
        </section>

        <aside
          aria-hidden
          className="relative hidden overflow-hidden rounded-3xl bg-night text-on-night lg:block dark:ring-2 dark:ring-court-on-dark"
        >
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 size-full"
            preserveAspectRatio="none"
            viewBox="0 0 100 100"
          >
            <path
              d="M50 0 V100"
              stroke="var(--court-on-dark)"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d="M0 62 H100"
              stroke="var(--court-on-dark)"
              strokeWidth="6"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <div className="relative flex min-h-[440px] flex-col justify-between p-10">
            <div className="flex justify-center pt-6">
              <Burner flame="alto" size={220} />
            </div>
            <p className="max-w-sm font-display text-title font-semibold tracking-[-0.01em]">
              Planeje o ano. Escolha o que fica em fogo baixo.
            </p>
          </div>
        </aside>
      </main>
    </div>
  );
}
