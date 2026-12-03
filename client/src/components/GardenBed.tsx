import { FlowerHead } from "@/components/Bloom";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export type BedFlower = { id: number; courseName: string; flowerType: number; bloomedAt: Date | string };
export type BedSprout = { id: number; name: string; progress: number };

const SOIL = 84; // px of plum soil under the plants, where the markers are planted

/** Stable pseudo-random number per id, so a flower keeps its height between visits. */
function seeded(id: number) {
  const x = Math.sin(id * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

function Flower({ flower, index }: { flower: BedFlower; index: number }) {
  const stem = 120 + Math.round(seeded(flower.id) * 80);
  const h = stem + 40;
  const lean = (seeded(flower.id + 7) - 0.5) * 14;

  return (
    <li className="flex w-[124px] flex-none flex-col items-center">
      <svg
        viewBox={`0 0 120 ${h}`}
        width={120}
        height={h}
        overflow="visible"
        aria-hidden="true"
        className="bed-flower"
        style={{ animationDelay: `${index * 90}ms, ${1 + (index % 5) * 0.5}s` }}
      >
        <path
          d={`M60 ${h} C ${60 - lean} ${h - stem * 0.45}, ${60 + lean} ${40 + stem * 0.3}, 60 40`}
          fill="none"
          stroke="#3F7D5C"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <ellipse cx="46" cy={h - stem * 0.35} rx="15" ry="6" fill="#6FAE86" transform={`rotate(-30 46 ${h - stem * 0.35})`} />
        <ellipse cx="73" cy={h - stem * 0.6} rx="13" ry="5" fill="#6FAE86" transform={`rotate(28 73 ${h - stem * 0.6})`} />
        <g transform="translate(60 40)">
          <FlowerHead variant={flower.flowerType - 1} r={32} />
        </g>
      </svg>
      <Marker title={flower.courseName} detail={format(new Date(flower.bloomedAt), "d MMM yyyy", { locale: es })} tilt={index % 2 ? 3 : -3} />
    </li>
  );
}

function Sprout({ sprout, index }: { sprout: BedSprout; index: number }) {
  // A sprout grows with the course: 0% is a seed, 99% is almost a flower.
  const stem = 18 + Math.round(sprout.progress * 0.9);
  const h = stem + 16;
  return (
    <li className="flex w-[124px] flex-none flex-col items-center">
      <svg viewBox={`0 0 60 ${h}`} width={60} height={h} overflow="visible" aria-hidden="true">
        <path d={`M30 ${h} V 16`} stroke="#3F7D5C" strokeWidth="3" strokeLinecap="round" />
        <ellipse cx="22" cy="16" rx="10" ry="4.5" fill="#6FAE86" transform="rotate(-35 22 16)" />
        <ellipse cx="38" cy="12" rx="10" ry="4.5" fill="#6FAE86" transform="rotate(35 38 12)" />
        {sprout.progress >= 60 && <ellipse cx="30" cy="8" rx="5" ry="8" fill="#F7B6CF" stroke="#E58AB0" />}
      </svg>
      <Marker title={sprout.name} detail={`${Math.round(sprout.progress)}% recorrido`} tilt={index % 2 ? -3 : 3} dashed />
    </li>
  );
}

function Marker({ title, detail, tilt, dashed }: { title: string; detail: string; tilt: number; dashed?: boolean }) {
  return (
    <div className="flex flex-col items-center" style={{ height: SOIL }}>
      <div
        className={cn(
          "mt-3 w-[116px] rounded-lg bg-petal px-2.5 py-1.5 text-center shadow-sm",
          dashed ? "border border-dashed border-[#C9A27E]" : "border border-[#C9A27E]"
        )}
        style={{ transform: `rotate(${tilt}deg)` }}
        title={title}
      >
        <p className="line-clamp-2 text-[12px] font-bold leading-tight text-plum">{title}</p>
        <p className="mt-0.5 text-[11px] text-muted-foreground">{detail}</p>
      </div>
    </div>
  );
}

/**
 * The garden: finished courses are flowers, courses in progress are sprouts
 * whose height follows their progress. Scrolls sideways when it grows.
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
    <div className={cn("overflow-hidden rounded-[2rem] bg-petal-deep", className)}>
      <ul
        className="flex min-h-[340px] items-end gap-2 overflow-x-auto px-6 pt-10 sm:px-10"
        style={{ background: `linear-gradient(to top, var(--plum) ${SOIL}px, transparent ${SOIL}px)` }}
        aria-label={`${flowers.length} flores y ${sprouts.length} brotes`}
      >
        {flowers.map((f, i) => (
          <Flower key={`f${f.id}`} flower={f} index={i} />
        ))}
        {sprouts.map((s, i) => (
          <Sprout key={`s${s.id}`} sprout={s} index={i} />
        ))}
      </ul>
    </div>
  );
}
