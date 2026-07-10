/**
 * The Chakra motif is LokSaarthi's signature visual element: a 24-spoke
 * dashed wheel, restrained enough to read as an abstract instrument dial
 * rather than a literal flag graphic. It appears ambiently in the hero
 * background and functionally wherever the platform is "thinking" — the
 * pipeline visualizer's processing state and the mic's listening state —
 * so marketing and product share one visual language.
 */
export function ChakraMotif({
  size = 400,
  color = "#f59e0b",
  opacity = 0.18,
  spin = true,
  strokeWidth = 1.5,
}: {
  size?: number;
  color?: string;
  opacity?: number;
  spin?: boolean;
  strokeWidth?: number;
}) {
  const spokes = Array.from({ length: 24 }, (_, i) => i * (360 / 24));
  const r = size / 2;
  const inner = r * 0.32;
  const outer = r * 0.94;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      aria-hidden="true"
      className={spin ? "chakra-spin" : undefined}
      style={{ opacity }}
    >
      <circle cx={r} cy={r} r={outer} fill="none" stroke={color} strokeWidth={strokeWidth} />
      <circle cx={r} cy={r} r={inner} fill="none" stroke={color} strokeWidth={strokeWidth} />
      {spokes.map((deg) => (
        <line
          key={deg}
          x1={r + inner * Math.cos((deg * Math.PI) / 180)}
          y1={r + inner * Math.sin((deg * Math.PI) / 180)}
          x2={r + outer * Math.cos((deg * Math.PI) / 180)}
          y2={r + outer * Math.sin((deg * Math.PI) / 180)}
          stroke={color}
          strokeWidth={strokeWidth}
        />
      ))}
    </svg>
  );
}
