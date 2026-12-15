import { FLAME_META, type Flame } from "../catalog";

const TONGUES = 14;
const SCALE: Record<Flame, number> = {
  alto: 1,
  medio: 0.68,
  baixo: 0.42,
  apagado: 0,
};

/** Uma boca do fogão vista de cima, com a chama no tamanho da intensidade. */
export function Burner({
  flame,
  size = 160,
}: {
  flame: Flame | null;
  size?: number;
}) {
  const scale = flame ? SCALE[flame] : 0;
  const color = flame ? `var(--flame-${flame})` : "var(--flame-apagado)";
  const lit = scale > 0;

  return (
    <svg
      viewBox="-80 -80 160 160"
      width={size}
      height={size}
      role="img"
      aria-label={flame ? `Chama ${FLAME_META[flame].label}` : "Sem chama"}
      className="max-w-full"
    >
      <defs>
        <radialGradient id={`glow-${flame ?? "none"}`}>
          <stop offset="0%" stopColor={color} stopOpacity={0.45 * scale} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>

      {lit && <circle r={76} fill={`url(#glow-${flame})`} />}

      {/* grelha */}
      <circle r={58} fill="none" stroke="oklch(0.38 0.01 60)" strokeWidth={3} />
      {[0, 90, 180, 270].map((angle) => (
        <rect
          key={angle}
          x={-3}
          y={-70}
          width={6}
          height={30}
          rx={3}
          fill="oklch(0.38 0.01 60)"
          transform={`rotate(${angle + 45})`}
        />
      ))}

      {/* queimador */}
      <circle r={30} fill="oklch(0.27 0.01 60)" />
      <circle r={18} fill="oklch(0.33 0.01 60)" />

      {/* chamas */}
      <g
        style={{
          transform: `scale(${lit ? 1 : 0.6})`,
          opacity: lit ? 1 : 0,
          transition: "transform 400ms ease, opacity 300ms ease",
        }}
      >
        {Array.from({ length: TONGUES }, (_, i) => {
          const angle = (360 / TONGUES) * i;
          const h = 10 + 22 * scale;
          return (
            <g key={angle} transform={`rotate(${angle}) translate(0 -29)`}>
              <path
                className="animate-flicker"
                style={{
                  animationDelay: `${(i % 5) * -0.37}s`,
                  transition: "d 400ms ease",
                }}
                d={`M0,0 C -5,-${h * 0.3} -3.5,-${h * 0.7} 0,-${h} C 3.5,-${h * 0.7} 5,-${h * 0.3} 0,0 Z`}
                fill={color}
                opacity={0.9}
              />
              <path
                d={`M0,0 C -2.4,-${h * 0.25} -1.6,-${h * 0.5} 0,-${h * 0.62} C 1.6,-${h * 0.5} 2.4,-${h * 0.25} 0,0 Z`}
                fill="white"
                opacity={0.35}
              />
            </g>
          );
        })}
      </g>
    </svg>
  );
}
