"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { resumeHref } from "../progress";
import { useOnboarding } from "../store";

/** Leva para a primeira etapa incompleta, ou para o resumo. */
export function ResumeRedirect() {
  const snap = useOnboarding();
  const router = useRouter();
  const target =
    snap.status === "ready"
      ? resumeHref(snap.state)
      : snap.status === "corrupt" || snap.status === "failed"
        ? "/onboarding/fogao"
        : null;

  useEffect(() => {
    if (target) router.replace(target);
  }, [target, router]);

  return (
    <main className="flex flex-1 items-center justify-center">
      <p className="font-display text-body text-ink-muted" aria-live="polite">
        Acendendo o fogão…
      </p>
    </main>
  );
}
