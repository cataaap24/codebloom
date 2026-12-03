import { Flower3D, speciesOf } from "@/components/Bloom";
import type { ScenePlant } from "@/components/GardenScene";
import { RARITY_LABEL, rarityFor, type Rarity } from "@/lib/gardenLevels";
import { cn } from "@/lib/utils";
import { differenceInCalendarDays, format } from "date-fns";
import { es } from "date-fns/locale";
import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, X } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Link } from "wouter";

export type CardCourse = {
  category?: string | null;
  totalHours?: number | null;
  createdAt?: Date | string | null;
  courseLink?: string | null;
};

const FRAME: Record<Rarity, string> = {
  comun: "from-white via-white/70 to-white",
  rara: "from-violet-300 via-pink-200 to-sky-300",
  legendaria: "from-amber-200 via-pink-300 to-violet-400",
};

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white/55 px-3 py-2">
      <p className="text-[11px] font-semibold text-ink/55">{label}</p>
      <p className="truncate text-sm font-extrabold text-ink">{value}</p>
    </div>
  );
}

export function FlowerCard({
  plant,
  number,
  course,
  onClose,
}: {
  plant: ScenePlant | null;
  /** Position in the collection, shown like a card number. */
  number?: number;
  course?: CardCourse;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!plant) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [plant, onClose]);

  function onMove(e: PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    setTilt({ x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 });
  }

  return (
    <AnimatePresence>
      {plant && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2b1630]/30 p-4 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-label={plant.kind === "flower" ? `Carta de ${plant.courseName}` : `Brote de ${plant.name}`}
            initial={{ scale: 0.6, rotate: -8, y: 60, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, y: 0, opacity: 1 }}
            exit={{ scale: 0.8, y: 30, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            onClick={e => e.stopPropagation()}
            onPointerMove={onMove}
            onPointerLeave={() => setTilt({ x: 0, y: 0 })}
            style={{ perspective: 900 }}
            className="w-full max-w-[340px]"
          >
            {plant.kind === "flower" ? (
              <FlowerFace plant={plant} number={number} course={course} tilt={tilt} onClose={onClose} />
            ) : (
              <SproutFace plant={plant} tilt={tilt} onClose={onClose} />
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Shell({
  rarity,
  tilt,
  children,
  onClose,
}: {
  rarity: Rarity;
  tilt: { x: number; y: number };
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div
      className={cn("relative rounded-[2rem] bg-gradient-to-br p-[3px] shadow-[0_40px_80px_-30px_rgb(60_20_80/0.6)] [clip-path:inset(0_round_2rem)]", FRAME[rarity])}
      style={{
        transform: `rotateY(${tilt.x * 16}deg) rotateX(${-tilt.y * 16}deg)`,
        transition: "transform 0.15s ease-out",
      }}
    >
      <div className="relative isolate overflow-hidden rounded-[1.85rem] bg-[#fffafd] p-5 [clip-path:inset(0_round_1.85rem)]">
        <div
          className="holo absolute inset-0"
          style={{
            opacity: rarity === "comun" ? 0.25 : rarity === "rara" ? 0.55 : 0.8,
            backgroundPosition: `${50 + tilt.x * 80}% ${50 + tilt.y * 80}%`,
          }}
        />
        <button
          onClick={onClose}
          className="btn-glass absolute right-3 top-3 z-10 h-9 w-9 !p-0"
          aria-label="Cerrar carta"
        >
          <X className="h-4 w-4" />
        </button>
        <div className="relative">{children}</div>
      </div>
    </div>
  );
}

function FlowerFace({
  plant,
  number,
  course,
  tilt,
  onClose,
}: {
  plant: Extract<ScenePlant, { kind: "flower" }>;
  number?: number;
  course?: CardCourse;
  tilt: { x: number; y: number };
  onClose: () => void;
}) {
  const species = speciesOf(plant.flowerType - 1);
  const rarity = rarityFor(course?.totalHours);
  const bloomed = new Date(plant.bloomedAt);
  const days = course?.createdAt ? Math.max(1, differenceInCalendarDays(bloomed, new Date(course.createdAt))) : null;

  return (
    <Shell rarity={rarity} tilt={tilt} onClose={onClose}>
      <div className="flex items-center gap-2 pr-10">
        <span
          className={cn(
            "rounded-full px-3 py-1 text-xs font-extrabold",
            rarity === "legendaria" && "bg-gradient-to-r from-amber-300 to-pink-400 text-white",
            rarity === "rara" && "bg-gradient-to-r from-violet-400 to-sky-400 text-white",
            rarity === "comun" && "bg-white/80 text-ink/70"
          )}
        >
          {RARITY_LABEL[rarity]}
        </span>
        {number !== undefined && <span className="text-xs font-bold text-ink/50">N.º {String(number).padStart(2, "0")}</span>}
      </div>

      <div className="relative mx-auto my-3 flex h-48 w-48 items-center justify-center">
        <div className="absolute inset-6 rounded-full blur-2xl" style={{ background: species.main, opacity: 0.45 }} />
        <Flower3D variant={plant.flowerType - 1} size={180} className="relative animate-float-up" />
      </div>

      <p className="text-sm font-bold capitalize text-ink/55">{species.name}</p>
      <h2 className="mt-0.5 text-2xl font-bold leading-tight text-ink">{plant.courseName}</h2>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <Stat label="Floreció" value={format(bloomed, "d MMM yyyy", { locale: es })} />
        <Stat label="Horas de estudio" value={course?.totalHours != null ? `${course.totalHours} h` : "sin registrar"} />
        <Stat label="Tardó en florecer" value={days ? `${days} ${days === 1 ? "día" : "días"}` : "sin dato"} />
        <Stat label="Categoría" value={course?.category || "sin categoría"} />
      </div>

      <p className="mt-3 text-xs leading-relaxed text-ink/55">
        {rarity === "comun"
          ? "Registra más horas de estudio en tus cursos para que sus flores salgan raras o legendarias."
          : rarity === "rara"
            ? "Flor rara: este curso se llevó más de 6 horas de estudio."
            : "Flor legendaria: más de 20 horas de estudio."}
      </p>

      {course?.courseLink && (
        <a href={course.courseLink} target="_blank" rel="noreferrer" className="btn-gel mt-4 w-full px-5 py-3 text-sm">
          <ExternalLink className="h-4 w-4" />
          Abrir el curso
        </a>
      )}
    </Shell>
  );
}

function SproutFace({
  plant,
  tilt,
  onClose,
}: {
  plant: Extract<ScenePlant, { kind: "sprout" }>;
  tilt: { x: number; y: number };
  onClose: () => void;
}) {
  const p = Math.round(plant.progress);
  const r = 54;
  const c = 2 * Math.PI * r;
  return (
    <Shell rarity="comun" tilt={tilt} onClose={onClose}>
      <span className="rounded-full bg-emerald-100/90 px-3 py-1 text-xs font-extrabold text-emerald-700">Brote</span>
      <div className="relative mx-auto my-4 h-40 w-40">
        <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90">
          <defs>
            <linearGradient id="sprout-ring" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#34d399" />
              <stop offset="1" stopColor="#8b5cf6" />
            </linearGradient>
          </defs>
          <circle cx="64" cy="64" r={r} fill="none" stroke="white" strokeWidth="12" />
          <circle cx="64" cy="64" r={r} fill="none" stroke="url(#sprout-ring)" strokeWidth="12" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - p / 100)} />
        </svg>
        <span className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-4xl font-bold text-ink">{p}%</span>
          <span className="text-xs font-semibold text-ink/55">recorrido</span>
        </span>
      </div>
      <h2 className="text-2xl font-bold leading-tight text-ink">{plant.name}</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink/65">
        {p >= 60
          ? `Ya tiene botón. Le falta ${100 - p}% para florecer.`
          : `Le falta ${100 - p}% para florecer. Cuando lo completes, aparece su flor y su carta.`}
      </p>
      <Link href="/courses" className="btn-gel mt-5 w-full px-5 py-3 text-sm" onClick={onClose}>
        Actualizar progreso
      </Link>
    </Shell>
  );
}
