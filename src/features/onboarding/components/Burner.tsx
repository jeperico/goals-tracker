import { FLAME_META, type Flame } from "../catalog";

const TONGUES = 16;
const SCALE: Record<Flame, number> = {
  alto: 1,
  medio: 0.66,
  baixo: 0.38,
  apagado: 0,
};

function tongue(h: number, w: number) {
  return `M0,0 C -${w},-${h * 0.3} -${w * 0.7},-${h * 0.72} 0,-${h} C ${w * 0.7},-${h * 0.72} ${w},-${h * 0.3} 0,0 Z`;
}

/**
 * Uma boca do fogão vista de cima, sobre o vidro escuro. A chama é de gás:
 * três camadas chapadas do próprio azul (borda cobalt, corpo claro, núcleo
 * quase branco), sem brilho nem degradê; a intensidade é o tamanho dela.
 */
export function Burner({
  flame,
  size = 160,
}: {
  flame: Flame | null;
  size?: number;
}) {
  const scale = flame ? SCALE[flame] : 0;
  const lit = scale > 0;
  const h = 10 + 24 * scale;

  return (
    <svg
      viewBox="-80 -80 160 160"
      width={size}
      height={size}
      role="img"
      aria-label={
        flame ? `Chama ${FLAME_META[flame].label}` : "Sem chama marcada"
      }
      className="max-w-full"
    >
      {/* grelha */}
      <circle r={62} fill="none" stroke="var(--night-high)" strokeWidth={3} />
      {[45, 135, 225, 315].map((angle) => (
        <rect
          key={angle}
          x={-3}
          y={-74}
          width={6}
          height={34}
          fill="var(--night-high)"
          transform={`rotate(${angle})`}
        />
      ))}

      {/* queimador */}
      <circle r={30} fill="var(--night-raised)" />
      <circle
        r={30}
        fill="none"
        stroke={lit ? "var(--cobalt)" : "var(--court-on-dark)"}
        strokeWidth={lit ? 2 : 1.5}
        strokeDasharray={lit ? "none" : "3 5"}
        style={{ transition: "stroke 300ms ease" }}
      />
      <circle r={17} fill="var(--night-high)" />

      {/* chama */}
      <g
        style={{
          transform: `scale(${lit ? 1 : 0.5})`,
          opacity: lit ? 1 : 0,
          // Acender passa um pouco do tamanho e assenta; apagar encolhe rápido.
          transition: lit
            ? "transform 360ms var(--ease-spring), opacity 200ms ease-out"
            : "transform 180ms ease-in, opacity 160ms ease-in",
        }}
      >
        {Array.from({ length: TONGUES }, (_, i) => {
          const angle = (360 / TONGUES) * i;
          return (
            <g key={angle} transform={`rotate(${angle}) translate(0 -29)`}>
              <g
                className="animate-flicker"
                style={{ animationDelay: `${(i % 6) * -0.33}s` }}
              >
                <path
                  d={tongue(h, 4.6)}
                  fill="var(--flame-edge)"
                  className="flame-tongue"
                />
                <path
                  d={tongue(h * 0.74, 3.2)}
                  fill="var(--flame-mid)"
                  className="flame-tongue"
                />
                <path
                  d={tongue(h * 0.4, 1.8)}
                  fill="var(--flame-core)"
                  className="flame-tongue"
                />
              </g>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
