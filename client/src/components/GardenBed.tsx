import { StemFlower } from "@/components/Bloom";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export type BedFlower = { id: number; courseName: string; flowerType: number; bloomedAt: Date | string };
export type BedSprout = { id: number; name: string; progress: number };

/** Stable pseudo-random number per id, so a flower keeps its height between visits. */
function seeded(id: number) {
  const x = Math.sin(id * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

function Sprout({ progress }: { progress: number }) {
  // Grows with the course: a seedling at 0%, a closed bud from 60%.
  const h = 30 + Math.round(progress * 0.9);
  return (
    <svg viewBox={`0 0 60 ${h}`} width={60} height={h} overflow="visible" aria-hidden="true">
      <defs>
        <linearGradient id="sprout-stem" gradientUnits="userSpaceOnUse" x1="0" y1={h} x2="0" y2="0">
          <stop offset="0" stopColor="#1f7a52" />
          <stop offset="1" stopColor="#6fd3a1" />
        </linearGradient>
        <linearGradient id="sprout-bud" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#d63384" />
          <stop offset="1" stopColor="#ffd0e6" />
        </linearGradient>
      </defs>
      <path d={`M30 ${h} V 16`} stroke="url(#sprout-stem)" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M30 24 q -14 -2 -18 -12 q 12 -1 18 12z" fill="#6fd3a1" />
      <path d="M30 20 q 14 -2 18 -12 q -12 -1 -18 12z" fill="#3fb47f" />
      {progress >= 60 && <path d="M30 18 C 22 10, 24 0, 30 -4 C 36 0, 38 10, 30 18Z" fill="url(#sprout-bud)" />}
    </svg>
  );
}

function Label({ title, detail, dashed }: { title: string; detail: string; dashed?: boolean }) {
  return (
    <div
      className={cn(
        "glass mt-3 flex h-[62px] w-[128px] flex-col justify-center rounded-2xl px-3 py-2 text-center",
        dashed && "!bg-white/25 [border-style:dashed]"
      )}
      title={title}
    >
      <p className="line-clamp-2 text-[12.5px] font-bold leading-tight text-ink">{title}</p>
      <p className="mt-0.5 truncate text-[11px] font-medium text-muted-foreground">{detail}</p>
    </div>
  );
}

/**
 * The garden as a glass greenhouse: finished courses are glossy flowers,
 * courses in progress are sprouts whose height follows their progress.
 */
export function GardenBed({
  flowers,
  sprouts = [],
  className,
}: {
  flowers: BedFlower[];
  sprouts?: BedSprout[];
  className?: string;
}) {
  return (
    <div className={cn("glass overflow-hidden rounded-[2.25rem]", className)}>
      {/* soft light from above, like a greenhouse roof */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-white/50 to-transparent" />
      <ul
        className="relative flex min-h-[380px] items-end gap-1 overflow-x-auto px-6 pb-6 pt-12 sm:px-10"
        aria-label={`${flowers.length} flores y ${sprouts.length} brotes`}
      >
        {/* the hill the plants grow from */}
        <li aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[118px]">
          <svg viewBox="0 0 1000 118" preserveAspectRatio="none" className="h-full w-full">
            <defs>
              <linearGradient id="hill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#c8f5df" stopOpacity="0.95" />
                <stop offset="1" stopColor="#ffffff" stopOpacity="0.35" />
              </linearGradient>
            </defs>
            <path d="M0 40 C 200 0, 380 30, 520 22 S 820 0, 1000 30 V118 H0Z" fill="url(#hill)" />
            <path d="M0 40 C 200 0, 380 30, 520 22 S 820 0, 1000 30" fill="none" stroke="#fff" strokeOpacity="0.9" strokeWidth="2" />
          </svg>
        </li>

        {flowers.map((f, i) => {
          const height = 150 + Math.round(seeded(f.id) * 90);
          return (
            <li key={`f${f.id}`} className="relative flex w-[136px] flex-none flex-col items-center">
              <StemFlower
                variant={f.flowerType - 1}
                height={height}
                r={34}
                lean={(seeded(f.id + 3) - 0.5) * 18}
                className="bed-flower"
                style={{ animationDelay: `${i * 90}ms, ${1 + (i % 5) * 0.6}s` }}
              />
              <Label
                title={f.courseName}
                detail={format(new Date(f.bloomedAt), "d MMM yyyy", { locale: es })}
              />
            </li>
          );
        })}
        {sprouts.map(s => (
          <li key={`s${s.id}`} className="relative flex w-[136px] flex-none flex-col items-center">
            <Sprout progress={s.progress} />
            <Label title={s.name} detail={`brote al ${Math.round(s.progress)}%`} dashed />
          </li>
        ))}
      </ul>
    </div>
  );
}
