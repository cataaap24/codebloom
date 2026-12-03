import { Flower3D, SPECIES } from "@/components/Bloom";
import { FlowerCard } from "@/components/FlowerCard";
import { GardenScene, type ScenePlant } from "@/components/GardenScene";
import { TimeSwitch, useGardenTime } from "@/components/TimeSwitch";
import { useAuth } from "@/_core/hooks/useAuth";
import { gardenLevel, nextUnlock, UNLOCKS } from "@/lib/gardenLevels";
import { IS_LOCAL } from "@/lib/mode";
import { packGarden } from "@/lib/sharedGarden";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import { Link2, Loader2, Lock } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Link } from "wouter";

async function copyLink(url: string) {
  try {
    await navigator.clipboard.writeText(url);
    toast.success("Enlace copiado", { description: "Pégalo donde quieras mostrar tu jardín." });
  } catch {
    toast.success("Este es el enlace de tu jardín", { description: url });
  }
}

function LevelPanel({ flowers }: { flowers: number }) {
  const level = gardenLevel(flowers);
  const unlock = nextUnlock(flowers);
  return (
    <section className="glass flex flex-wrap items-center gap-x-8 gap-y-4 rounded-[2rem] px-6 py-5">
      <div className="flex items-center gap-4">
        <div className="relative flex h-16 w-16 items-center justify-center rounded-[1.4rem] bg-gradient-to-br from-rose to-violet shadow-[inset_0_2px_0_rgb(255_255_255/0.6),0_10px_24px_-10px_rgb(140_60_200/0.7)]">
          <span className="font-display text-3xl font-extrabold text-white drop-shadow">{level.number}</span>
        </div>
        <div>
          <p className="text-xs font-bold text-ink/55">Nivel del jardín</p>
          <p className="font-display text-2xl font-bold text-ink">{level.name}</p>
        </div>
      </div>

      <div className="min-w-[220px] flex-1">
        <div className="flex justify-between text-xs font-bold text-ink/60">
          <span>{flowers === 1 ? "1 flor" : `${flowers} flores`}</span>
          {level.next && <span>Siguiente: {level.next.name}</span>}
        </div>
        <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-white/70 shadow-inner">
          <div
            className="h-full rounded-full bg-[image:var(--gel)] transition-[width] duration-700"
            style={{ width: `${Math.max(6, level.progress * 100)}%` }}
          />
        </div>
        <p className="mt-2 text-sm text-ink/70">
          {unlock
            ? `Termina ${unlock.missing === 1 ? "1 curso más" : `${unlock.missing} cursos más`} para desbloquear ${unlock.label}.`
            : "Desbloqueaste todo el jardín."}
        </p>
      </div>

      <ul className="flex flex-wrap gap-1.5" aria-label="Decoraciones">
        {UNLOCKS.map(u => {
          const on = flowers >= u.at;
          return (
            <li
              key={u.key}
              className={cn(
                "flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold",
                on ? "bg-white/75 text-ink" : "bg-white/30 text-ink/40"
              )}
              title={on ? "Desbloqueado" : `Se desbloquea con ${u.at} flores`}
            >
              {!on && <Lock className="h-3 w-3" />}
              {(n => n[0].toUpperCase() + n.slice(1))(u.label.replace(/^(las|la|el|los) /, ""))}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default function Garden() {
  const { user } = useAuth();
  const { data: flowers, isLoading } = trpc.garden.flowers.useQuery();
  const { data: courses } = trpc.courses.list.useQuery();
  const [time, setTime] = useGardenTime();
  const [selected, setSelected] = useState<ScenePlant | null>(null);

  const shareMutation = trpc.garden.share.useMutation({
    onSuccess: data => copyLink(`${window.location.origin}/jardin/${data.shareToken}`),
    onError: () => toast.error("No se pudo crear el enlace. Vuelve a intentarlo."),
  });

  function share() {
    if (!IS_LOCAL) return shareMutation.mutate();
    const base = `${window.location.origin}${window.location.pathname}`;
    copyLink(`${base}#/jardin/${packGarden(user?.name ?? "", flowers ?? [])}`);
  }

  const list = flowers ?? [];
  const sprouts = (courses ?? [])
    .filter(c => c.status !== "completed")
    .map(c => ({ id: c.id, name: c.name, progress: c.progress }));
  const courseFor = (courseId?: number) => courses?.find(c => c.id === courseId);
  const empty = !isLoading && list.length === 0 && sprouts.length === 0;

  const found = SPECIES.map((s, i) => ({
    species: s,
    items: list.filter(f => (f.flowerType - 1) % SPECIES.length === i),
  }));

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-3 pt-8 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4 px-2">
        <div>
          <h1 className="text-4xl text-ink sm:text-5xl">Tu jardín</h1>
          <p className="mt-2 max-w-prose text-ink/70">
            Cada curso que terminas se vuelve una flor. Tócala para ver su carta.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <TimeSwitch value={time} onChange={setTime} />
          {list.length > 0 && (
            <button onClick={share} disabled={shareMutation.isPending} className="btn-glass px-4 py-2.5 text-sm">
              {shareMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Link2 className="h-4 w-4" />}
              Compartir
            </button>
          )}
        </div>
      </header>

      <LevelPanel flowers={list.length} />

      {isLoading ? (
        <div className="glass aspect-[1200/490] animate-pulse rounded-[2.25rem]" />
      ) : (
        <GardenScene flowers={list} sprouts={sprouts} time={time} onSelect={setSelected}>
          {empty && (
            <div className="absolute inset-0 flex items-center justify-center p-6">
              <div className="glass glass-strong max-w-sm rounded-[2rem] p-7 text-center">
                <p className="font-display text-2xl font-bold text-ink">El jardín espera su primera semilla</p>
                <p className="mt-2 text-sm text-ink/70">
                  Agrega un curso: aparece como brote y crece con tu progreso. Al terminarlo, florece.
                </p>
                <Link href="/courses" className="btn-gel mt-5 px-6 py-3 text-sm">
                  Plantar un curso
                </Link>
              </div>
            </div>
          )}
        </GardenScene>
      )}

      <p className="px-2 text-sm text-ink/60">
        Pasa el cursor por las flores, toca el pasto, y cambia la hora del día: de noche salen las luciérnagas.
      </p>

      {/* Herbarium */}
      <section className="glass rounded-[2rem] p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-2xl font-bold text-ink">Herbario</h2>
          <p className="text-sm font-semibold text-ink/60">
            {found.filter(f => f.items.length > 0).length} de {SPECIES.length} especies descubiertas
          </p>
        </div>
        <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {found.map(({ species, items }, i) => {
            const known = items.length > 0;
            return (
              <li key={species.name}>
                <button
                  disabled={!known}
                  onClick={() => known && setSelected({ kind: "flower", ...items[items.length - 1] })}
                  className={cn(
                    "group flex w-full flex-col items-center rounded-[1.5rem] px-3 pb-4 pt-3 text-center transition-all",
                    known ? "bg-white/55 hover:-translate-y-1 hover:bg-white/80" : "bg-white/20"
                  )}
                >
                  <span className="relative flex h-24 w-24 items-center justify-center">
                    {known && <span className="absolute inset-3 rounded-full blur-xl" style={{ background: species.main, opacity: 0.5 }} />}
                    <Flower3D
                      variant={i}
                      size={84}
                      className={cn("relative transition-transform", known ? "group-hover:rotate-12" : "opacity-20 brightness-0")}
                    />
                  </span>
                  <span className={cn("mt-1 font-bold capitalize", known ? "text-ink" : "text-ink/40")}>
                    {known ? species.name : "???"}
                  </span>
                  <span className="text-xs font-semibold text-ink/50">
                    {known ? `${items.length} en tu jardín` : "Por descubrir"}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <FlowerCard
        plant={selected}
        number={selected?.kind === "flower" ? list.findIndex(f => f.id === selected.id) + 1 : undefined}
        course={selected?.kind === "flower" ? courseFor(selected.courseId) : undefined}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}
