import { cn } from "@/lib/utils";
import { useId } from "react";

/**
 * Glossy "3D" flowers: every petal has a base-to-tip gradient, a specular
 * streak, and the head casts a soft colored shadow. Six species, one per
 * flowerType, so a course keeps its flower forever.
 */
export const SPECIES = [
  { name: "rosa", petals: 6, deep: "#d63384", main: "#ff8cc2", light: "#ffe3f0", heart: "#ffd166", heartDeep: "#f08c00" },
  { name: "glicina", petals: 5, deep: "#6d3fd6", main: "#b39aff", light: "#f0eaff", heart: "#ffe08a", heartDeep: "#e8a400" },
  { name: "durazno", petals: 8, deep: "#e8653a", main: "#ffb08a", light: "#fff1e8", heart: "#ff8fb8", heartDeep: "#d63384" },
  { name: "nomeolvides", petals: 5, deep: "#2f6fe0", main: "#8fc2ff", light: "#eaf4ff", heart: "#fff1a8", heartDeep: "#e8b400" },
  { name: "girasol", petals: 12, deep: "#e09600", main: "#ffd54f", light: "#fff7cf", heart: "#8a4b2a", heartDeep: "#4a2410" },
  { name: "menta", petals: 7, deep: "#10956c", main: "#7fe0bf", light: "#e8fff6", heart: "#ffc2dc", heartDeep: "#e0428f" },
] as const;

export function speciesOf(variant: number) {
  return SPECIES[((variant % SPECIES.length) + SPECIES.length) % SPECIES.length];
}

function petalPath(r: number) {
  return `M0 0 C ${-r * 0.48} ${-r * 0.22}, ${-r * 0.46} ${-r * 0.86}, 0 ${-r} C ${r * 0.46} ${-r * 0.86}, ${r * 0.48} ${-r * 0.22}, 0 0Z`;
}

/** Flower head centered on (0,0), for use inside another <svg>. */
export function FlowerHead({ variant, r = 30 }: { variant: number; r?: number }) {
  const uid = useId().replace(/:/g, "");
  const s = speciesOf(variant);
  const n = s.petals;
  const outerR = n > 8 ? r * 0.98 : r;
  const innerR = outerR * 0.68;

  return (
    <g filter={`url(#sh${uid})`}>
      <defs>
        <linearGradient id={`po${uid}`} x1="0.5" y1="1" x2="0.5" y2="0">
          <stop offset="0" stopColor={s.deep} />
          <stop offset="0.55" stopColor={s.main} />
          <stop offset="1" stopColor={s.light} />
        </linearGradient>
        <linearGradient id={`pi${uid}`} x1="0.5" y1="1" x2="0.5" y2="0">
          <stop offset="0" stopColor={s.main} />
          <stop offset="1" stopColor="#ffffff" />
        </linearGradient>
        <radialGradient id={`h${uid}`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fffbe6" />
          <stop offset="0.35" stopColor={s.heart} />
          <stop offset="1" stopColor={s.heartDeep} />
        </radialGradient>
        <filter id={`sh${uid}`} x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="0" dy={r * 0.12} stdDeviation={r * 0.12} floodColor={s.deep} floodOpacity="0.35" />
        </filter>
      </defs>

      {Array.from({ length: n }, (_, i) => (
        <g key={`o${i}`} transform={`rotate(${(360 / n) * i})`}>
          <path d={petalPath(outerR)} fill={`url(#po${uid})`} />
          <ellipse cx={-outerR * 0.13} cy={-outerR * 0.6} rx={outerR * 0.05} ry={outerR * 0.2} fill="#fff" opacity="0.55" />
        </g>
      ))}
      {n <= 8 &&
        Array.from({ length: n }, (_, i) => (
          <path
            key={`i${i}`}
            d={petalPath(innerR)}
            fill={`url(#pi${uid})`}
            opacity="0.85"
            transform={`rotate(${(360 / n) * (i + 0.5)})`}
          />
        ))}

      <circle r={r * 0.26} fill={`url(#h${uid})`} />
      {Array.from({ length: 10 }, (_, i) => {
        const a = (Math.PI * 2 * i) / 10;
        return <circle key={`d${i}`} cx={Math.cos(a) * r * 0.17} cy={Math.sin(a) * r * 0.17} r={r * 0.025} fill={s.heartDeep} opacity="0.55" />;
      })}
      <ellipse cx={-r * 0.08} cy={-r * 0.1} rx={r * 0.08} ry={r * 0.05} fill="#fff" opacity="0.85" />
    </g>
  );
}

/** A complete standalone flower head as its own <svg>. */
export function Flower3D({ variant, size = 120, className }: { variant: number; size?: number; className?: string }) {
  return (
    <svg viewBox="-50 -50 100 100" width={size} height={size} className={className} aria-hidden="true" overflow="visible">
      <FlowerHead variant={variant} r={40} />
    </svg>
  );
}

export function BloomMark({ className }: { className?: string }) {
  return (
    <span className={cn("glass inline-flex h-10 w-10 items-center justify-center rounded-2xl", className)}>
      <Flower3D variant={0} size={28} />
    </span>
  );
}

export function Wordmark({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <BloomMark className={compact ? "h-9 w-9" : undefined} />
      <span className={cn("font-display font-bold tracking-tight text-ink", compact ? "text-lg" : "text-xl")}>
        CodeBloom
      </span>
    </span>
  );
}

/** Fixed pastel aurora behind every screen. */
export function Aurora() {
  return (
    <div className="aurora" aria-hidden="true">
      <div className="aurora__blob aurora__blob--1" />
      <div className="aurora__blob aurora__blob--2" />
      <div className="aurora__blob aurora__blob--3" />
      <div className="aurora__blob aurora__blob--4" />
    </div>
  );
}

/** Stem, two leaves and a head, standing on the bottom edge. */
export function StemFlower({
  variant,
  height = 180,
  r = 30,
  lean = 0,
  className,
  style,
}: {
  variant: number;
  height?: number;
  r?: number;
  lean?: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  const uid = useId().replace(/:/g, "");
  const w = r * 3;
  const cx = w / 2;
  const top = r + 4;
  return (
    <svg
      viewBox={`0 0 ${w} ${height}`}
      width={w}
      height={height}
      overflow="visible"
      aria-hidden="true"
      className={className}
      style={style}
    >
      <defs>
        <linearGradient id={`st${uid}`} gradientUnits="userSpaceOnUse" x1="0" y1={height} x2="0" y2={top}>
          <stop offset="0" stopColor="#1f7a52" />
          <stop offset="1" stopColor="#6fd3a1" />
        </linearGradient>
        <linearGradient id={`lf${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#a6f2cb" />
          <stop offset="1" stopColor="#2f9e6c" />
        </linearGradient>
      </defs>
      <path
        d={`M${cx} ${height} C ${cx - lean} ${height - (height - top) * 0.45}, ${cx + lean} ${top + (height - top) * 0.35}, ${cx} ${top}`}
        fill="none"
        stroke={`url(#st${uid})`}
        strokeWidth={Math.max(3, r * 0.13)}
        strokeLinecap="round"
      />
      <path
        d={`M${cx} ${top + (height - top) * 0.7} q ${-r * 0.9} ${-r * 0.1} ${-r * 1.1} ${-r * 0.75} q ${r * 0.75} ${-r * 0.05} ${r * 1.1} ${r * 0.75}z`}
        fill={`url(#lf${uid})`}
      />
      <path
        d={`M${cx} ${top + (height - top) * 0.45} q ${r * 0.85} ${-r * 0.05} ${r * 1.0} ${-r * 0.7} q ${-r * 0.7} ${-r * 0.05} ${-r * 1.0} ${r * 0.7}z`}
        fill={`url(#lf${uid})`}
      />
      <g transform={`translate(${cx} ${top})`}>
        <FlowerHead variant={variant} r={r} />
      </g>
    </svg>
  );
}
