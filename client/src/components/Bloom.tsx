import { cn } from "@/lib/utils";

/** Petal palettes drawn from the garden tokens (index.css). */
export const BLOOM_PALETTES = [
  { petal: "#F7B6CF", edge: "#E58AB0", heart: "#F2C94C" }, // rosa
  { petal: "#CBB8F0", edge: "#A88FE0", heart: "#F2C94C" }, // glicina
  { petal: "#FFFFFF", edge: "#EBD3DD", heart: "#F2C94C" }, // margarita
  { petal: "#F2C94C", edge: "#DCA92A", heart: "#8A4B2A" }, // girasol
  { petal: "#9CC3E6", edge: "#6E9FCC", heart: "#FBEDC0" }, // nomeolvides
  { petal: "#B8437A", edge: "#93305F", heart: "#FBEDC0" }, // orquídea
] as const;

type FlowerHeadProps = {
  /** Selects petal count + palette, so each course keeps a stable look. */
  variant: number;
  r?: number;
};

/** Just the flower head, centered on (0,0). Meant to sit inside another <svg>. */
export function FlowerHead({ variant, r = 22 }: FlowerHeadProps) {
  const palette = BLOOM_PALETTES[Math.abs(variant) % BLOOM_PALETTES.length];
  const petals = [5, 6, 8, 12, 5, 7][Math.abs(variant) % 6];
  const petalRy = petals > 8 ? r * 0.55 : r * 0.62;
  const petalRx = petals > 8 ? r * 0.18 : r * 0.32;

  return (
    <g>
      {Array.from({ length: petals }, (_, i) => (
        <ellipse
          key={i}
          rx={petalRx}
          ry={petalRy}
          fill={palette.petal}
          stroke={palette.edge}
          strokeWidth={1.2}
          transform={`rotate(${(360 / petals) * i}) translate(0 ${-r * 0.5})`}
        />
      ))}
      <circle r={r * 0.28} fill={palette.heart} />
      <circle r={r * 0.28} fill="none" stroke="#3A1F3D" strokeOpacity={0.12} strokeWidth={1.5} />
    </g>
  );
}

/** Small square logo mark. */
export function BloomMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn("w-9 h-9", className)} aria-hidden="true">
      <rect width="40" height="40" rx="12" fill="#3A1F3D" />
      <g transform="translate(20 17)">
        <FlowerHead variant={0} r={14} />
      </g>
      <path d="M20 26v8" stroke="#7FB592" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function Wordmark({
  className,
  light = false,
  compact = false,
}: {
  className?: string;
  light?: boolean;
  compact?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <BloomMark className={compact ? "w-7 h-7" : undefined} />
      <span
        className={cn(
          "font-display",
          compact ? "text-xl" : "text-2xl",
          light ? "text-white" : "text-plum"
        )}
      >
        CodeBloom
      </span>
    </span>
  );
}

const BED = [
  { x: 70, h: 150, variant: 0, tag: "Python" },
  { x: 175, h: 205, variant: 3, tag: "React" },
  { x: 280, h: 125, variant: 4, tag: "SQL" },
  { x: 385, h: 180, variant: 1, tag: "Git" },
  { x: 490, h: 140, variant: 5, tag: "CSS" },
];

/**
 * Landing hero: a flower bed where every flower carries a plant marker with
 * the name of a finished course. It is the whole product idea in one picture.
 */
export function FlowerBed({ className }: { className?: string }) {
  const ground = 300;
  return (
    <svg
      viewBox="0 0 560 340"
      overflow="visible"
      className={className}
      role="img"
      aria-label="Un cantero con cinco flores; cada una tiene un cartel con un curso terminado: Python, React, SQL, Git y CSS."
    >
      {/* soil */}
      <path
        d={`M-2400 ${ground} H0 Q140 ${ground - 14} 280 ${ground} T560 ${ground} H2400 V340 H-2400 Z`}
        fill="#3A1F3D"
      />
      <path
        d={`M0 ${ground + 14} Q140 ${ground} 280 ${ground + 14} T560 ${ground + 12}`}
        fill="none"
        stroke="#5B3A5E"
        strokeWidth="2"
        strokeDasharray="2 9"
        strokeLinecap="round"
      />

      {BED.map((f, i) => {
        const top = ground - f.h;
        return (
          <g key={f.tag}>
            {/* plant marker, planted in front of the stem */}
            <g transform={`translate(${f.x + 26} ${ground - 46})`}>
              <rect x="-2" y="18" width="4" height="34" rx="2" fill="#C9A27E" />
              <rect
                x="-30"
                y="0"
                width="60"
                height="22"
                rx="5"
                fill="#FDF6F8"
                stroke="#C9A27E"
                strokeWidth="1.5"
                transform={`rotate(${i % 2 ? 4 : -4})`}
              />
              <text
                x="0"
                y="15"
                textAnchor="middle"
                fontFamily="Figtree, sans-serif"
                fontWeight="700"
                fontSize="12"
                fill="#3A1F3D"
                transform={`rotate(${i % 2 ? 4 : -4})`}
              >
                {f.tag}
              </text>
            </g>

            <g className="bed-flower" style={{ animationDelay: `${i * 120}ms, ${1 + i * 0.4}s` }}>
              <path
                d={`M${f.x} ${ground} C ${f.x - 8} ${ground - f.h * 0.4}, ${f.x + 8} ${top + f.h * 0.4}, ${f.x} ${top}`}
                fill="none"
                stroke="#3F7D5C"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <ellipse
                cx={f.x - 14}
                cy={ground - f.h * 0.38}
                rx="15"
                ry="6"
                fill="#6FAE86"
                transform={`rotate(-30 ${f.x - 14} ${ground - f.h * 0.38})`}
              />
              <ellipse
                cx={f.x + 13}
                cy={ground - f.h * 0.58}
                rx="13"
                ry="5"
                fill="#6FAE86"
                transform={`rotate(28 ${f.x + 13} ${ground - f.h * 0.58})`}
              />
              <g transform={`translate(${f.x} ${top})`}>
                <FlowerHead variant={f.variant} r={30} />
              </g>
            </g>
          </g>
        );
      })}

      {/* one sprout still growing: the course you are taking now */}
      <g transform={`translate(540 ${ground})`}>
        <path d="M0 0 V-26" stroke="#3F7D5C" strokeWidth="3" strokeLinecap="round" />
        <ellipse cx="-7" cy="-24" rx="8" ry="4" fill="#6FAE86" transform="rotate(-35 -7 -24)" />
        <ellipse cx="7" cy="-28" rx="8" ry="4" fill="#6FAE86" transform="rotate(35 7 -28)" />
      </g>
    </svg>
  );
}
