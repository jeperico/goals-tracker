"use client";

/**
 * Identidade sonora do app: uma família pequena de sons sintetizados (Web
 * Audio), todos da mesma escala pentatônica, curtos e baixos. Princípios:
 * silêncio é a regra; som só confirma algo importante, marca uma conquista ou
 * avisa um problema. Nada toca antes do primeiro clique (regra de autoplay),
 * com a aba em segundo plano ou com o som desligado.
 */

const PREF_KEY = "goals-tracker:sound";
const MASTER_GAIN = 0.16;

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noise: AudioBuffer | null = null;
let unlocked = false;
const listeners = new Set<() => void>();

// ——— Preferência (por aparelho) ———

export function isSoundOn(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(PREF_KEY) !== "off";
}

export function setSoundOn(on: boolean) {
  window.localStorage.setItem(PREF_KEY, on ? "on" : "off");
  if (!on && ctx) void ctx.suspend();
  for (const listener of listeners) listener();
}

export function subscribeSound(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// ——— Contexto de áudio ———

/** Libera o áudio no primeiro gesto do usuário (exigência dos navegadores). */
function unlockOnFirstGesture() {
  if (typeof window === "undefined" || unlocked) return;
  const unlock = () => {
    unlocked = true;
    window.removeEventListener("pointerdown", unlock, true);
    window.removeEventListener("keydown", unlock, true);
  };
  window.addEventListener("pointerdown", unlock, true);
  window.addEventListener("keydown", unlock, true);
}
unlockOnFirstGesture();

function audio(): AudioContext | null {
  if (!unlocked || !isSoundOn() || document.visibilityState === "hidden") {
    return null;
  }
  if (!ctx) {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = MASTER_GAIN;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

// ——— Blocos ———

/** Pentatônica maior a partir de Dó4 (C D E G A). */
const PENTATONIC = [0, 2, 4, 7, 9];
function note(step: number, baseMidi = 60): number {
  const octave = Math.floor(step / PENTATONIC.length);
  const degree =
    ((step % PENTATONIC.length) + PENTATONIC.length) % PENTATONIC.length;
  const midi = baseMidi + octave * 12 + PENTATONIC[degree];
  return 440 * 2 ** ((midi - 69) / 12);
}

function tone(
  c: AudioContext,
  freq: number,
  {
    at = 0,
    duration = 0.12,
    type = "sine" as OscillatorType,
    gain = 0.5,
    attack = 0.006,
    glideTo,
  }: {
    at?: number;
    duration?: number;
    type?: OscillatorType;
    gain?: number;
    attack?: number;
    glideTo?: number;
  } = {},
) {
  if (!master) return;
  const start = c.currentTime + at;
  const osc = c.createOscillator();
  const env = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (glideTo)
    osc.frequency.exponentialRampToValueAtTime(glideTo, start + duration);
  env.gain.setValueAtTime(0.0001, start);
  env.gain.exponentialRampToValueAtTime(gain, start + attack);
  env.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(env).connect(master);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

function hiss(
  c: AudioContext,
  { at = 0, duration = 0.18, gain = 0.3, cutoff = 1200 } = {},
) {
  if (!master) return;
  if (!noise) {
    noise = c.createBuffer(1, c.sampleRate * 0.5, c.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const start = c.currentTime + at;
  const src = c.createBufferSource();
  const filter = c.createBiquadFilter();
  const env = c.createGain();
  src.buffer = noise;
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(cutoff * 0.6, start);
  filter.frequency.exponentialRampToValueAtTime(cutoff, start + duration * 0.4);
  filter.Q.value = 0.9;
  env.gain.setValueAtTime(0.0001, start);
  env.gain.exponentialRampToValueAtTime(gain, start + 0.02);
  env.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  src.connect(filter).connect(env).connect(master);
  src.start(start);
  src.stop(start + duration + 0.02);
}

// ——— Os seis momentos ———

/** Fogão: ignição proporcional à intensidade (0 apagado … 3 alto). */
export function playFlame(level: number) {
  const c = audio();
  if (!c) return;
  if (level <= 0) {
    tone(c, 320, { duration: 0.09, gain: 0.35, glideTo: 170 });
    return;
  }
  hiss(c, {
    duration: 0.14 + level * 0.05,
    gain: 0.12 + level * 0.07,
    cutoff: 700 + level * 700,
  });
  tone(c, note(level - 1, 48), {
    at: 0.015,
    duration: 0.16,
    gain: 0.3,
    type: "triangle",
  });
}

let lastTick = 0;
/** Roda: um tique por nota, mais agudo quanto maior a nota (0–10). */
export function playTick(score: number) {
  const now = performance.now();
  if (now - lastTick < 60) return;
  const c = audio();
  if (!c) return;
  lastTick = now;
  tone(c, note(score, 60), {
    duration: 0.07,
    gain: 0.32,
    type: "triangle",
    attack: 0.003,
  });
}

/** Confiança: 7–10 dois tons subindo; 0–6 um tom neutro e grave (não é alarme). */
export function playConfidence(value: number) {
  const c = audio();
  if (!c) return;
  if (value >= 7) {
    tone(c, note(7), { duration: 0.12, gain: 0.32 });
    tone(c, note(9), { at: 0.075, duration: 0.16, gain: 0.3 });
  } else {
    tone(c, note(1, 48), { duration: 0.16, gain: 0.34, type: "triangle" });
  }
}

/** Avançar de etapa: dois tons subindo, junto com a linha da quadra. */
export function playAdvance() {
  const c = audio();
  if (!c) return;
  tone(c, note(5), { duration: 0.11, gain: 0.3, type: "triangle" });
  tone(c, note(8), { at: 0.085, duration: 0.18, gain: 0.28, type: "triangle" });
}

/** Concluir o ano: um acorde curto em arpejo, a única celebração do app. */
export function playComplete() {
  const c = audio();
  if (!c) return;
  [5, 7, 9, 10].forEach((step, i) => {
    tone(c, note(step), {
      at: i * 0.07,
      duration: 0.42 - i * 0.04,
      gain: 0.26,
    });
  });
}

/** Erro ao salvar ou conflito: dois tons graves suaves. */
export function playError() {
  const c = audio();
  if (!c) return;
  tone(c, note(2, 48), { duration: 0.14, gain: 0.34, type: "triangle" });
  tone(c, note(0, 48), {
    at: 0.11,
    duration: 0.18,
    gain: 0.32,
    type: "triangle",
  });
}
