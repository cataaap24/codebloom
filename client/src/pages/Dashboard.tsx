import { Flower3D, StemFlower } from "@/components/Bloom";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import { format, isPast, isToday, isTomorrow } from "date-fns";
import { es } from "date-fns/locale";
import { Check, Clock, Flame, Plus, Sprout } from "lucide-react";
import { toast } from "sonner";
import { Link } from "wouter";

const LABEL_NAMES = { course: "Curso", project: "Proyecto", practice: "Práctica" } as const;

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Buenos días";
  if (h < 19) return "Buenas tardes";
  return "Buenas noches";
}

function dueText(d: Date | string | null) {
  if (!d) return null;
  const date = new Date(d);
  if (isToday(date)) return "hoy";
  if (isTomorrow(date)) return "mañana";
  if (isPast(date)) return "atrasada";
  return format(date, "d MMM", { locale: es });
}

/** Circular progress with a gel gradient stroke. */
function Ring({ value, size = 56 }: { value: number; size?: number }) {
  const r = (size - 8) / 2;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90 flex-none" aria-hidden="true">
      <defs>
        <linearGradient id="ring-gel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff6fae" />
          <stop offset="1" stopColor="#8b5cf6" />
        </linearGradient>
      </defs>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="white" strokeOpacity="0.7" strokeWidth="7" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="url(#ring-gel)"
        strokeWidth="7"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - Math.min(100, Math.max(0, value)) / 100)}
        className="transition-[stroke-dashoffset] duration-700"
      />
    </svg>
  );
}

function Tile({ className, children }: { className?: string; children: React.ReactNode }) {
  return <section className={cn("glass rounded-[2rem] p-5 sm:p-6", className)}>{children}</section>;
}

function TileTitle({ children, href, action }: { children: React.ReactNode; href?: string; action?: string }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="text-lg font-bold text-ink">{children}</h2>
      {href && (
        <Link href={href} className="rounded-full px-3 py-1 text-sm font-semibold text-violet-700 hover:bg-white/60">
          {action ?? "Ver todo"}
        </Link>
      )}
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const utils = trpc.useUtils();
  const { data: stats } = trpc.stats.dashboard.useQuery();
  const { data: courses } = trpc.courses.list.useQuery();
  const { data: tasks } = trpc.tasks.list.useQuery();
  const { data: flowers } = trpc.garden.flowers.useQuery();
  const { data: achievements } = trpc.stats.achievements.useQuery();

  const completeTask = trpc.tasks.update.useMutation({
    onSuccess: () => {
      utils.tasks.list.invalidate();
      utils.stats.dashboard.invalidate();
      toast.success("Tarea completada");
    },
  });

  const active = (courses ?? []).filter(c => c.status === "active");
  const pending = (tasks ?? [])
    .filter(t => t.status !== "completed")
    .sort((a, b) => (a.dueDate ? new Date(a.dueDate).getTime() : Infinity) - (b.dueDate ? new Date(b.dueDate).getTime() : Infinity));
  const name = user?.name?.split(" ")[0] || "";
  const latestFlower = flowers?.[flowers.length - 1];

  return (
    <div className="mx-auto max-w-7xl px-3 pt-6 sm:px-6">
      <div className="grid auto-rows-min gap-4 lg:grid-cols-12">
        {/* Hero */}
        <Tile className="relative overflow-hidden lg:col-span-7 lg:row-span-2 lg:p-9">
          <div className="relative z-10 max-w-md">
            <p className="text-sm font-semibold text-muted-foreground">
              {format(new Date(), "EEEE d 'de' MMMM", { locale: es })}
            </p>
            <h1 className="mt-2 text-4xl text-ink sm:text-5xl">
              {greeting()}
              {name && `, ${name}`}
            </h1>
            <p className="mt-4 text-[15px] leading-relaxed text-ink/70">
              {pending.length === 0 && active.length === 0
                ? "Tu jardín está listo para su primera semilla. Agrega el curso que estás tomando."
                : `Tienes ${pending.length} ${pending.length === 1 ? "tarea pendiente" : "tareas pendientes"} y ${active.length} ${active.length === 1 ? "curso" : "cursos"} creciendo.`}
            </p>
            <div className="mt-7 flex flex-wrap gap-2">
              <Link href="/courses" className="btn-gel px-5 py-3 text-sm">
                <Plus className="h-4 w-4" strokeWidth={2.6} />
                Nuevo curso
              </Link>
              <Link href="/stats" className="btn-glass px-5 py-3 text-sm">
                <Clock className="h-4 w-4" />
                Registrar estudio
              </Link>
            </div>
          </div>
          <Flower3D
            variant={latestFlower ? latestFlower.flowerType - 1 : 0}
            size={300}
            className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 animate-float-up opacity-90 sm:-bottom-16 sm:-right-4 sm:top-auto sm:h-[300px] sm:w-[300px] sm:opacity-95 lg:-bottom-10"
          />
        </Tile>

        {/* Small stat tiles */}
        <div className="grid grid-cols-2 gap-4 lg:col-span-5 lg:row-span-2">
          <Tile className="flex flex-col justify-between">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 to-orange-400 text-white shadow-inner">
              <Flame className="h-5 w-5" />
            </span>
            <div className="mt-6">
              <p className="font-display text-5xl font-bold text-ink">{stats?.streak ?? 0}</p>
              <p className="text-sm font-semibold text-muted-foreground">
                {stats?.streak === 1 ? "día de racha" : "días de racha"}
              </p>
            </div>
          </Tile>
          <Tile className="flex flex-col justify-between">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-300 to-violet-400 text-white shadow-inner">
              <Clock className="h-5 w-5" />
            </span>
            <div className="mt-6">
              <p className="font-display text-5xl font-bold text-ink">
                {stats?.totalHours ?? 0}
                <span className="text-2xl">h</span>
              </p>
              <p className="text-sm font-semibold text-muted-foreground">estudiadas</p>
            </div>
          </Tile>
          <Tile className="flex flex-col justify-between">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-300 to-teal-500 text-white shadow-inner">
              <Sprout className="h-5 w-5" />
            </span>
            <div className="mt-6">
              <p className="font-display text-5xl font-bold text-ink">{stats?.activeCourses ?? 0}</p>
              <p className="text-sm font-semibold text-muted-foreground">cursos en marcha</p>
            </div>
          </Tile>
          <Tile className="relative flex flex-col justify-between overflow-hidden">
            <Flower3D variant={2} size={44} />
            <div className="mt-6">
              <p className="font-display text-5xl font-bold text-gel">{flowers?.length ?? 0}</p>
              <p className="text-sm font-semibold text-muted-foreground">
                {flowers?.length === 1 ? "flor en el jardín" : "flores en el jardín"}
              </p>
            </div>
          </Tile>
        </div>

        {/* Courses */}
        <Tile className="lg:col-span-7">
          <TileTitle href="/courses">Creciendo ahora</TileTitle>
          {active.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Cuando agregues un curso, aquí verás cuánto le falta para florecer.
            </p>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2">
              {active.slice(0, 4).map(c => (
                <li key={c.id} className="flex items-center gap-4 rounded-3xl bg-white/45 p-3 pr-4">
                  <div className="relative">
                    <Ring value={c.progress} />
                    <span className="absolute inset-0 flex items-center justify-center text-xs font-extrabold text-ink">
                      {Math.round(c.progress)}%
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-bold text-ink">{c.name}</p>
                    <p className="truncate text-sm text-muted-foreground">{c.category || "Sin categoría"}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Tile>

        {/* Tasks */}
        <Tile className="lg:col-span-5">
          <TileTitle href="/tasks">Para hacer</TileTitle>
          {pending.length === 0 ? (
            <p className="text-sm text-muted-foreground">No tienes tareas pendientes.</p>
          ) : (
            <ul className="space-y-2">
              {pending.slice(0, 5).map(t => {
                const due = dueText(t.dueDate);
                return (
                  <li key={t.id} className="flex items-center gap-3 rounded-2xl bg-white/45 px-3 py-2.5">
                    <button
                      onClick={() => completeTask.mutate({ id: t.id, status: "completed" })}
                      className="flex h-6 w-6 flex-none items-center justify-center rounded-full border-2 border-violet-300 bg-white/70 text-transparent transition-colors hover:border-violet-500 hover:text-violet-500"
                      aria-label={`Completar ${t.title}`}
                    >
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                    </button>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15px] font-semibold text-ink">{t.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {LABEL_NAMES[t.label]}
                        {due && (
                          <span className={cn("ml-2 font-semibold", due === "atrasada" || due === "hoy" ? "text-rose-600" : "text-violet-700")}>
                            {due}
                          </span>
                        )}
                      </p>
                    </div>
                    {t.priority === "high" && <span className="h-2 w-2 flex-none rounded-full bg-rose-500" title="Prioridad alta" />}
                  </li>
                );
              })}
            </ul>
          )}
        </Tile>

        {/* Garden preview */}
        <Tile className="relative overflow-hidden lg:col-span-8">
          <TileTitle href="/garden" action="Abrir jardín">
            Tu jardín
          </TileTitle>
          {(flowers ?? []).length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Marca un curso como completado y su flor aparecerá aquí.
            </p>
          ) : (
            <div className="-mx-2 flex items-end gap-1 overflow-x-auto pb-1">
              {(flowers ?? []).slice(-7).map((f, i) => (
                <div key={f.id} className="flex w-24 flex-none flex-col items-center" title={f.courseName}>
                  <StemFlower variant={f.flowerType - 1} height={90 + ((f.id * 37) % 40)} r={22} lean={i % 2 ? 6 : -6} />
                  <p className="mt-1 w-full truncate text-center text-xs font-semibold text-ink/80">{f.courseName}</p>
                </div>
              ))}
            </div>
          )}
        </Tile>

        {/* Achievements */}
        <Tile className="lg:col-span-4">
          <TileTitle href="/stats">Logros</TileTitle>
          {(achievements ?? []).length === 0 ? (
            <p className="text-sm text-muted-foreground">Tu primer logro llega al terminar un curso.</p>
          ) : (
            <ul className="space-y-2">
              {(achievements ?? []).slice(0, 3).map(a => (
                <li key={a.id} className="flex items-center gap-3 rounded-2xl bg-white/45 px-3 py-2.5">
                  <span className="text-xl" aria-hidden="true">{a.icon}</span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-ink">{a.description ?? a.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(a.earnedAt), "d 'de' MMMM", { locale: es })}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Tile>
      </div>
    </div>
  );
}
