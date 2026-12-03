import { FlowerHead, speciesOf } from "@/components/Bloom";
import { unlocked, type TimeOfDay } from "@/lib/gardenLevels";
import { cn } from "@/lib/utils";
import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";

export type SceneFlower = { id: number; courseName: string; flowerType: number; bloomedAt: Date | string; courseId?: number };
export type SceneSprout = { id: number; name: string; progress: number };
export type ScenePlant =
  | ({ kind: "flower" } & SceneFlower)
  | ({ kind: "sprout" } & SceneSprout);

const W = 1200;
const H = 640;
/** The scene is drawn on 1200x640 but only the lower part is shown: less empty sky. */
const VIEW_Y = 150;

/** Stable pseudo-random number in [0,1) per seed. */
function rnd(seed: number) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

// ─── Layout: rows of planting spots, front-center first ─────────────────────

const ROWS = [
  { y: 615, s: 1.05, step: 150 },
  { y: 552, s: 0.88, step: 128 },
  { y: 498, s: 0.74, step: 108 },
  { y: 454, s: 0.62, step: 92 },
  { y: 420, s: 0.52, step: 78 },
];

function spots(avoidPond: boolean) {
  const out: { x: number; y: number; s: number }[] = [];
  ROWS.forEach((row, r) => {
    const n = Math.floor((W - 160) / row.step);
    const start = (W - (n - 1) * row.step) / 2;
    const xs = Array.from({ length: n }, (_, i) => start + i * row.step + (r % 2 ? row.step / 2 : 0))
      .filter(x => x > 70 && x < W - 70)
      .sort((a, b) => Math.abs(a - W / 2) - Math.abs(b - W / 2));
    xs.forEach((x, i) => {
      const jx = (rnd(r * 31 + i) - 0.5) * row.step * 0.3;
      const jy = (rnd(r * 17 + i * 3) - 0.5) * 12;
      const px = x + jx;
      const py = row.y + jy;
      if (avoidPond && Math.abs(px - 985) < 175 && py > 535) return;
      out.push({ x: px, y: py, s: row.s });
    });
  });
  return out;
}

// ─── Pieces ──────────────────────────────────────────────────────────────────

function FlowerPlant({ variant, seed }: { variant: number; seed: number }) {
  const stem = 120 + Math.round(rnd(seed) * 80);
  const lean = (rnd(seed + 5) - 0.5) * 30 || 6;
  const head = -stem;
  const leafY1 = -stem * 0.35;
  const leafY2 = -stem * 0.6;
  return (
    <g className="garden-sway" style={{ animationDelay: `${-rnd(seed + 9) * 6}s` }}>
      <path d={`M0 0 C ${-lean} ${-stem * 0.45}, ${lean} ${-stem * 0.7}, 0 ${head}`} fill="none" stroke="#2a8f5f" strokeWidth="5" strokeLinecap="round" />
      <path d={`M-1 -4 C ${-lean - 1} ${-stem * 0.45}, ${lean - 1} ${-stem * 0.7}, -1 ${head + 6}`} fill="none" stroke="#8ff0bf" strokeWidth="1.4" strokeLinecap="round" opacity="0.8" />
      <path d={`M0 ${leafY1} q -30 -2 -38 -24 q 26 -2 38 24z`} fill="url(#leaf)" />
      <path d={`M0 ${leafY2} q 28 -2 34 -22 q -24 -2 -34 22z`} fill="url(#leaf)" />
      <g transform={`translate(0 ${head})`}>
        <FlowerHead variant={variant} r={34} />
      </g>
    </g>
  );
}

function SproutPlant({ progress }: { progress: number }) {
  const h = 26 + progress * 0.75;
  return (
    <g className="garden-sway">
      <ellipse cx="0" cy="2" rx="26" ry="7" fill="#6b4a3a" opacity="0.35" />
      <path d={`M0 0 V ${-h}`} stroke="#2a8f5f" strokeWidth="4" strokeLinecap="round" />
      <path d={`M0 ${-h + 10} q -20 -2 -26 -18 q 18 -2 26 18z`} fill="url(#leaf)" />
      <path d={`M0 ${-h + 6} q 20 -2 26 -18 q -18 -2 -26 18z`} fill="#3fb47f" />
      {progress >= 60 && <path d={`M0 ${-h + 4} C -9 ${-h - 6}, -6 ${-h - 18}, 0 ${-h - 24} C 6 ${-h - 18}, 9 ${-h - 6}, 0 ${-h + 4}Z`} fill="url(#bud)" />}
    </g>
  );
}

function Butterfly({ path, dur, color, delay }: { path: string; dur: number; color: string; delay: number }) {
  return (
    <g>
      <animateMotion dur={`${dur}s`} begin={`${delay}s`} repeatCount="indefinite" path={path} rotate="0" />
      <g>
        <animateTransform attributeName="transform" type="scale" values="1 1;0.25 1;1 1" dur="0.32s" repeatCount="indefinite" />
        <ellipse cx="-7" cy="-3" rx="8" ry="10" fill={color} opacity="0.95" />
        <ellipse cx="7" cy="-3" rx="8" ry="10" fill={color} opacity="0.95" />
        <ellipse cx="-5" cy="7" rx="5" ry="6" fill={color} opacity="0.8" />
        <ellipse cx="5" cy="7" rx="5" ry="6" fill={color} opacity="0.8" />
        <ellipse cx="-8" cy="-5" rx="3" ry="4" fill="#fff" opacity="0.6" />
        <ellipse cx="8" cy="-5" rx="3" ry="4" fill="#fff" opacity="0.6" />
      </g>
      <rect x="-1.5" y="-9" width="3" height="18" rx="1.5" fill="#3a2440" />
    </g>
  );
}

function Lantern({ x, y, glow }: { x: number; y: number; glow: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-3" y="-80" width="6" height="80" rx="3" fill="#5b4250" />
      <path d="M-14 -80 h28 l-4 -26 h-20z" fill={glow ? "#ffe6a3" : "#fff6e6"} stroke="#5b4250" strokeWidth="2.5" />
      <path d="M-17 -106 h34 l-17 -12z" fill="#5b4250" />
    </g>
  );
}

// ─── Scene ───────────────────────────────────────────────────────────────────

const SKY: Record<TimeOfDay, [string, string, string]> = {
  amanecer: ["#ffc2d8", "#ffd9c9", "#fff0d6"],
  dia: ["#9fd0ff", "#cfe6ff", "#ffeef8"],
  atardecer: ["#7b5cff", "#ff8fa3", "#ffd08f"],
  noche: ["#120d33", "#2a1d5c", "#4c2f73"],
};

const SUN: Record<TimeOfDay, { x: number; y: number; color: string; moon?: boolean }> = {
  amanecer: { x: 220, y: 370, color: "#ffb36b" },
  dia: { x: 980, y: 235, color: "#ffd84d" },
  atardecer: { x: 300, y: 350, color: "#ff7a59" },
  noche: { x: 960, y: 235, color: "#f4f1ff", moon: true },
};

type Burst = { id: number; x: number; y: number };

export function GardenScene({
  flowers,
  sprouts = [],
  time,
  onSelect,
  className,
  children,
}: {
  flowers: SceneFlower[];
  sprouts?: SceneSprout[];
  time: TimeOfDay;
  onSelect?: (plant: ScenePlant) => void;
  className?: string;
  /** Overlay content, e.g. the empty-state card. */
  children?: React.ReactNode;
}) {
  const reduced = useReducedMotion();
  const svgRef = useRef<SVGSVGElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // On narrow screens the scene scrolls sideways; start in the middle of it.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
  }, []);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [hover, setHover] = useState<string | null>(null);
  const [bursts, setBursts] = useState<Burst[]>([]);

  const has = useMemo(() => unlocked(flowers.length), [flowers.length]);
  const night = time === "noche";

  const plants = useMemo(() => {
    const all: ScenePlant[] = [
      ...flowers.map(f => ({ kind: "flower" as const, ...f })),
      ...sprouts.map(s => ({ kind: "sprout" as const, ...s })),
    ];
    const places = spots(has.has("estanque"));
    return all
      .slice(0, places.length)
      .map((p, i) => ({ plant: p, key: `${p.kind}-${p.id}`, ...places[i] }))
      .sort((a, b) => a.y - b.y);
  }, [flowers, sprouts, has]);

  const hovered = plants.find(p => p.key === hover);

  function onMove(e: PointerEvent<HTMLDivElement>) {
    if (reduced || e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    setTilt({ x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 });
  }

  function onGroundClick(e: React.MouseEvent<SVGRectElement>) {
    const svg = svgRef.current;
    const ctm = svg?.getScreenCTM();
    if (!svg || !ctm) return;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    const id = Date.now() + Math.random();
    setBursts(b => [...b, { id, x: pt.x, y: pt.y }]);
    setTimeout(() => setBursts(b => b.filter(x => x.id !== id)), 1000);
  }

  const layer = (depth: number) => ({
    transform: `translate(${-tilt.x * depth * 26}px, ${-tilt.y * depth * 10}px)`,
    transition: "transform 0.6s cubic-bezier(0.23, 1, 0.32, 1)",
  });

  const sun = SUN[time];

  return (
    <div
      className={cn("glass relative overflow-hidden rounded-[2.25rem] p-0", className)}
      onPointerMove={onMove}
      onPointerLeave={() => setTilt({ x: 0, y: 0 })}
    >
      <div ref={scrollRef} className="overflow-x-auto">
        <svg
          ref={svgRef}
          viewBox={`0 ${VIEW_Y} ${W} ${H - VIEW_Y}`}
          className={cn("garden-scene block w-full min-w-[860px]", `garden-${time}`)}
          role="img"
          aria-label={`Jardín con ${flowers.length} flores y ${sprouts.length} brotes`}
        >
          <defs>
            {(Object.keys(SKY) as TimeOfDay[]).map(t => (
              <linearGradient key={t} id={`sky-${t}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={SKY[t][0]} />
                <stop offset="0.55" stopColor={SKY[t][1]} />
                <stop offset="1" stopColor={SKY[t][2]} />
              </linearGradient>
            ))}
            <radialGradient id="sunGlow">
              <stop offset="0" stopColor={sun.color} stopOpacity="0.9" />
              <stop offset="0.4" stopColor={sun.color} stopOpacity="0.35" />
              <stop offset="1" stopColor={sun.color} stopOpacity="0" />
            </radialGradient>
            <radialGradient id="lanternGlow">
              <stop offset="0" stopColor="#ffe38a" stopOpacity="0.85" />
              <stop offset="1" stopColor="#ffb84d" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="fireflyGlow">
              <stop offset="0" stopColor="#fffbc2" />
              <stop offset="0.4" stopColor="#f6ff7a" stopOpacity="0.7" />
              <stop offset="1" stopColor="#f6ff7a" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" className="g-ground1" />
              <stop offset="1" className="g-ground2" />
            </linearGradient>
            <linearGradient id="leaf" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#b2f5d2" />
              <stop offset="1" stopColor="#2f9e6c" />
            </linearGradient>
            <linearGradient id="bud" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stopColor="#d63384" />
              <stop offset="1" stopColor="#ffd0e6" />
            </linearGradient>
            <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#9fd8ff" />
              <stop offset="1" stopColor="#5aa7f0" />
            </linearGradient>
          </defs>

          {/* sky: four layers crossfade when the time changes */}
          {(Object.keys(SKY) as TimeOfDay[]).map(t => (
            <rect key={t} width={W} height={H} fill={`url(#sky-${t})`} className="fade" style={{ opacity: t === time ? 1 : 0 }} />
          ))}

          {/* stars */}
          <g className="fade" style={{ opacity: night ? 1 : 0 }}>
            {Array.from({ length: 46 }, (_, i) => (
              <circle
                key={i}
                cx={rnd(i + 1) * W}
                cy={VIEW_Y + rnd(i + 101) * 230}
                r={rnd(i + 51) * 1.6 + 0.6}
                fill="#fff"
                className="twinkle"
                style={{ animationDelay: `${-rnd(i + 7) * 4}s` }}
              />
            ))}
          </g>

          {/* sun or moon */}
          <g style={{ transform: `translate(${sun.x}px, ${sun.y}px)`, transition: "transform 1.4s cubic-bezier(0.23, 1, 0.32, 1)" }}>
            <circle r="120" fill="url(#sunGlow)" />
            <circle r={sun.moon ? 34 : 44} fill={sun.color} />
            {sun.moon && <circle r="30" cx="12" cy="-8" fill={SKY.noche[1]} opacity="0.95" />}
          </g>

          {/* rainbow (unlocked at level 5) */}
          {has.has("arcoiris") && !night && (
            <g opacity="0.45" style={layer(0.2)}>
              {["#ff8fb5", "#ffb48f", "#ffe08a", "#a8e6cf", "#a9cfff", "#c9b3ff"].map((c, i) => (
                <path key={c} d={`M ${170 + i * 14} 460 A ${430 - i * 14} ${330 - i * 14} 0 0 1 ${1030 - i * 14} 460`} fill="none" stroke={c} strokeWidth="14" />
              ))}
            </g>
          )}

          {/* clouds */}
          {!night && (
            <g opacity={time === "dia" ? 0.95 : 0.7}>
              {[
                { y: 200, s: 0.9, d: 70, o: -20 },
                { y: 265, s: 0.65, d: 95, o: -55 },
                { y: 175, s: 0.5, d: 120, o: -90 },
              ].map((c, i) => (
                <g key={i}>
                  {!reduced && (
                    <animateTransform
                      attributeName="transform"
                      type="translate"
                      from={`-260 ${c.y}`}
                      to={`${W + 60} ${c.y}`}
                      dur={`${c.d}s`}
                      begin={`${c.o}s`}
                      repeatCount="indefinite"
                    />
                  )}
                  <g transform={`translate(${reduced ? 200 + i * 350 : 0} ${reduced ? c.y : 0}) scale(${c.s})`}>
                    <path d="M0 40 q 0 -30 34 -30 q 10 -26 44 -18 q 22 -22 56 0 q 40 -4 40 30 q 26 6 18 30 H 4 q -26 -2 -4 -12z" fill="#fff" />
                  </g>
                </g>
              ))}
            </g>
          )}

          {/* far and mid hills, with parallax */}
          <path style={layer(0.25)} className="g-hill-far" d="M-60 420 C 120 330, 300 360, 460 330 S 780 300, 920 340 S 1180 320, 1280 350 V 640 H -60Z" />
          <path style={layer(0.5)} className="g-hill-mid" d="M-60 440 C 160 380, 360 410, 560 385 S 900 370, 1060 395 S 1220 380, 1280 390 V 640 H -60Z" />

          {/* meadow */}
          <g style={layer(0.8)}>
            <path d="M-60 425 C 200 400, 420 420, 640 408 S 1040 400, 1280 418 V 680 H -60Z" fill="url(#ground)" />
            <rect x="-60" y="400" width={W + 120} height={H - 380} fill="transparent" onClick={onGroundClick} className="cursor-pointer" />
            {/* grass tufts */}
            {Array.from({ length: 60 }, (_, i) => {
              const x = rnd(i + 300) * W;
              const y = 430 + rnd(i + 400) * 200;
              const s = 0.4 + ((y - 430) / 200) * 0.7;
              return (
                <path
                  key={i}
                  transform={`translate(${x} ${y}) scale(${s})`}
                  d="M0 0 q -4 -14 -10 -18 q 8 4 10 12 q 1 -12 -2 -22 q 6 10 4 22 q 4 -10 12 -14 q -6 8 -6 20z"
                  className="g-tuft pointer-events-none"
                />
              );
            })}

            {/* fence */}
            {has.has("cerca") && (
              <g className="pointer-events-none">
                <path d="M 40 402 C 300 392, 700 398, 1160 396" stroke="#e9cdb0" strokeWidth="5" fill="none" />
                <path d="M 40 386 C 300 376, 700 382, 1160 380" stroke="#e9cdb0" strokeWidth="5" fill="none" />
                {Array.from({ length: 23 }, (_, i) => (
                  <rect key={i} x={40 + i * 51} y={366 - Math.sin(i / 3) * 3} width="9" height="46" rx="3" fill="#f3dcc4" stroke="#c9a27e" strokeWidth="1.5" />
                ))}
              </g>
            )}

            {/* pond */}
            {has.has("estanque") && (
              <g className="pointer-events-none">
                <ellipse cx="985" cy="590" rx="150" ry="40" fill="url(#water)" />
                <ellipse cx="985" cy="586" rx="150" ry="40" fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="3" />
                <ellipse cx="940" cy="582" rx="46" ry="6" fill="#fff" opacity="0.45" className="ripple" />
                <ellipse cx="1040" cy="598" rx="30" ry="4" fill="#fff" opacity="0.35" className="ripple" style={{ animationDelay: "-2s" }} />
                <ellipse cx="1030" cy="584" rx="22" ry="8" fill="#3fb47f" />
                <g transform="translate(1030 578)">
                  <FlowerHead variant={0} r={11} />
                </g>
                <ellipse cx="920" cy="600" rx="16" ry="6" fill="#59c28f" />
              </g>
            )}

            {/* lanterns */}
            {has.has("faroles") && (
              <g className="pointer-events-none">
                <Lantern x={60} y={590} glow={night || time === "atardecer"} />
                <Lantern x={1150} y={520} glow={night || time === "atardecer"} />
              </g>
            )}
          </g>

          {/* plants, back to front */}
          <g style={layer(0.9)}>
            {plants.map(({ plant, key, x, y, s }) => {
              const label =
                plant.kind === "flower"
                  ? `${plant.courseName}, ${speciesOf(plant.flowerType - 1).name}. Abrir carta`
                  : `${plant.name}, brote al ${Math.round(plant.progress)}%. Abrir carta`;
              return (
                <g key={key} transform={`translate(${x} ${y}) scale(${s})`}>
                  <g
                    className="garden-plant"
                    role="button"
                    tabIndex={0}
                    aria-label={label}
                    onClick={() => onSelect?.(plant)}
                    onKeyDown={e => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelect?.(plant);
                      }
                    }}
                    onPointerEnter={() => setHover(key)}
                    onPointerLeave={() => setHover(h => (h === key ? null : h))}
                    onFocus={() => setHover(key)}
                    onBlur={() => setHover(h => (h === key ? null : h))}
                  >
                    {/* generous invisible hit area */}
                    <rect x="-48" y={plant.kind === "flower" ? -230 : -110} width="96" height={plant.kind === "flower" ? 240 : 120} fill="transparent" />
                    <ellipse cx="0" cy="3" rx="28" ry="7" fill="#1f3d2c" opacity="0.18" />
                    <g className={plant.kind === "flower" ? "bed-flower" : undefined}>
                      {plant.kind === "flower" ? (
                        <FlowerPlant variant={plant.flowerType - 1} seed={plant.id} />
                      ) : (
                        <SproutPlant progress={plant.progress} />
                      )}
                    </g>
                  </g>
                </g>
              );
            })}
          </g>

          {/* evening and night tint over everything grown */}
          <rect width={W} height={H} fill="#1b1446" className="fade pointer-events-none" style={{ opacity: night ? 0.32 : time === "atardecer" ? 0.08 : 0 }} />

          {/* lantern light sits above the tint */}
          {has.has("faroles") && (night || time === "atardecer") && (
            <g className="pointer-events-none" style={layer(0.8)}>
              <circle cx="60" cy="498" r="60" fill="url(#lanternGlow)" className="lantern-glow" />
              <circle cx="1150" cy="428" r="60" fill="url(#lanternGlow)" className="lantern-glow" />
            </g>
          )}

          {/* creatures */}
          {!reduced && has.has("mariposas") && !night && (
            <g className="pointer-events-none">
              <Butterfly color="#ff9ccb" dur={22} delay={0} path="M 100 360 C 300 220, 500 420, 700 300 S 1000 200, 1150 330 S 700 480, 400 380 S 120 420, 100 360" />
              <Butterfly color="#b9a0ff" dur={28} delay={-9} path="M 1100 300 C 900 420, 700 250, 520 360 S 200 300, 160 420 S 600 520, 900 430 S 1180 380, 1100 300" />
              {flowers.length >= 4 && (
                <Butterfly color="#ffd166" dur={19} delay={-4} path="M 600 280 C 760 200, 900 360, 760 420 S 420 460, 380 330 S 480 240, 600 280" />
              )}
            </g>
          )}
          {!reduced && night && (
            <g className="pointer-events-none">
              {Array.from({ length: 18 }, (_, i) => {
                const x = 80 + rnd(i + 700) * (W - 160);
                const y = 360 + rnd(i + 800) * 220;
                const dx = (rnd(i + 900) - 0.5) * 120;
                const dy = (rnd(i + 950) - 0.5) * 60;
                return (
                  <g key={i}>
                    <animateMotion dur={`${6 + rnd(i) * 6}s`} repeatCount="indefinite" path={`M ${x} ${y} q ${dx} ${dy} ${dx * 1.4} ${-dy} T ${x} ${y}`} />
                    <circle r="10" fill="url(#fireflyGlow)">
                      <animate attributeName="opacity" values="0;1;0.2;1;0" dur={`${3 + rnd(i + 3) * 3}s`} repeatCount="indefinite" />
                    </circle>
                  </g>
                );
              })}
            </g>
          )}
          {!reduced && (time === "dia" || time === "amanecer") && (
            <g className="pointer-events-none">
              {Array.from({ length: 7 }, (_, i) => (
                <ellipse
                  key={i}
                  rx="5"
                  ry="3"
                  fill={["#ffb3d6", "#ffd1e6", "#e6d9ff"][i % 3]}
                  className="petal-fall"
                  style={{
                    ["--x" as string]: `${rnd(i + 60) * W}px`,
                    animationDuration: `${12 + rnd(i + 61) * 10}s`,
                    animationDelay: `${-rnd(i + 62) * 20}s`,
                  }}
                />
              ))}
            </g>
          )}

          {/* click bursts */}
          {bursts.map(b => (
            <g key={b.id} transform={`translate(${b.x} ${b.y})`} className="pointer-events-none">
              {Array.from({ length: 9 }, (_, i) => {
                const a = (i / 9) * Math.PI * 2;
                return (
                  <ellipse
                    key={i}
                    rx="5"
                    ry="3"
                    fill={["#ff9ccb", "#b9a0ff", "#ffe08a", "#a8e6cf"][i % 4]}
                    className="burst"
                    style={{ ["--dx" as string]: `${Math.cos(a) * 46}px`, ["--dy" as string]: `${Math.sin(a) * 34 - 20}px` }}
                  />
                );
              })}
            </g>
          ))}

          {/* hover name tag */}
          {hovered && (
            <g transform={`translate(${hovered.x} ${hovered.y - (hovered.plant.kind === "flower" ? 250 : 125) * hovered.s - 10})`} className="pointer-events-none tag-in">
              <rect x="-95" y="-26" width="190" height="44" rx="16" fill="#fff" opacity="0.92" />
              <text textAnchor="middle" y="-5" fontFamily="Figtree, sans-serif" fontWeight="800" fontSize="14" fill="#2b1630">
                {(hovered.plant.kind === "flower" ? hovered.plant.courseName : hovered.plant.name).slice(0, 24)}
              </text>
              <text textAnchor="middle" y="11" fontFamily="Figtree, sans-serif" fontWeight="600" fontSize="11.5" fill="#6e5a73">
                {hovered.plant.kind === "flower"
                  ? `${speciesOf(hovered.plant.flowerType - 1).name}, toca para ver su carta`
                  : `brote al ${Math.round(hovered.plant.progress)}%`}
              </text>
            </g>
          )}
        </svg>
      </div>
      {children}
    </div>
  );
}
