"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useSyncExternalStore } from "react";
import { isSoundOn, playTick, setSoundOn, subscribeSound } from "./sound";

/** Liga e desliga os sons do app (preferência salva neste aparelho). */
export function SoundToggle() {
  const on = useSyncExternalStore(subscribeSound, isSoundOn, () => true);
  return (
    <button
      type="button"
      onClick={() => {
        setSoundOn(!on);
        if (!on) playTick(6);
      }}
      aria-pressed={on}
      aria-label={on ? "Desligar sons" : "Ligar sons"}
      title={on ? "Sons ligados" : "Sons desligados"}
      className="grid size-10 shrink-0 place-items-center rounded-full border border-line-strong text-ink-muted transition-colors hover:bg-high hover:text-ink"
    >
      {on ? (
        <Volume2 aria-hidden className="size-4" strokeWidth={2} />
      ) : (
        <VolumeX aria-hidden className="size-4" strokeWidth={2} />
      )}
    </button>
  );
}
