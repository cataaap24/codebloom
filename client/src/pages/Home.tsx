import { Aurora, Flower3D, StemFlower, Wordmark } from "@/components/Bloom";
import { useAuth } from "@/_core/hooks/useAuth";
import { LOGIN_PATH, REGISTER_PATH } from "@/const";
import { IS_LOCAL } from "@/lib/mode";
import { cn } from "@/lib/utils";
import { BarChart3, BookOpen, CalendarDays, CheckSquare, Code2, Flame, Link2 } from "lucide-react";
import { useEffect } from "react";
import { Link, useLocation } from "wouter";

function Chip({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("glass glass-strong absolute flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-sm font-bold text-ink", className)}>
      {children}
    </div>
  );
}

/** Hero visual: a glass greenhouse card with floating status chips. */
function HeroGarden() {
  return (
    <div className="relative mx-auto aspect-[5/4] w-full max-w-[560px]">
      <div className="glass absolute inset-x-4 bottom-0 top-10 overflow-hidden rounded-[2.5rem] sm:inset-x-8">
        <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/60 to-transparent" />
        <svg viewBox="0 0 1000 160" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-28 w-full" aria-hidden="true">
          <defs>
            <linearGradient id="hero-hill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#c8f5df" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0.4" />
            </linearGradient>
          </defs>
          <path d="M0 60 C 220 10, 420 50, 560 36 S 860 10, 1000 50 V160 H0Z" fill="url(#hero-hill)" />
        </svg>
        <div className="absolute inset-x-0 bottom-14 flex origin-bottom scale-[0.62] items-end justify-center gap-2 sm:scale-100 sm:gap-6">
          <StemFlower variant={1} height={180} r={34} lean={-10} className="bed-flower" style={{ animationDelay: "0ms, 1s" }} />
          <StemFlower variant={0} height={250} r={44} lean={8} className="bed-flower" style={{ animationDelay: "120ms, 1.6s" }} />
          <StemFlower variant={4} height={200} r={36} lean={-6} className="bed-flower" style={{ animationDelay: "240ms, 2.2s" }} />
        </div>
      </div>

      <Chip className="left-0 top-16 animate-float-up sm:-left-4">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 to-orange-400 text-white">
          <Flame className="h-4 w-4" />
        </span>
        7 días de racha
      </Chip>
      <Chip className="right-0 top-2 sm:-right-2">
        <Flower3D variant={0} size={30} />
        <span>
          React con TypeScript
          <span className="block text-xs font-semibold text-ink/60">acaba de florecer</span>
        </span>
      </Chip>
      <Chip className="bottom-6 right-2 sm:-right-6">
        <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-[conic-gradient(#e0428f_0_75%,rgb(255_255_255/0.7)_75%)]">
          <span className="h-6 w-6 rounded-full bg-white/90" />
        </span>
        <span>
          Python desde cero
          <span className="block text-xs font-semibold text-ink/60">brote al 75%</span>
        </span>
      </Chip>
    </div>
  );
}

const FEATURES = [
  { icon: BookOpen, title: "Cursos", text: "Progreso, categoría, horas y el enlace de cada curso que estás tomando.", span: "lg:col-span-2", tint: "from-rose/40" },
  { icon: CheckSquare, title: "Tareas", text: "Prioridad, fecha límite y etiqueta.", span: "", tint: "from-violet/40" },
  { icon: CalendarDays, title: "Calendario", text: "Tu semana de estudio y tus entregas.", span: "", tint: "from-sky/50" },
  { icon: Code2, title: "Notas y snippets", text: "Guarda el código que no quieres volver a buscar.", span: "", tint: "from-peach/50" },
  { icon: BarChart3, title: "Progreso", text: "Horas y racha calculadas de tus sesiones reales.", span: "lg:col-span-2", tint: "from-mint/50" },
];

export default function Home() {
  const { isAuthenticated, loading } = useAuth();
  const [, navigate] = useLocation();

  useEffect(() => {
    if (!loading && isAuthenticated) navigate("/dashboard");
  }, [isAuthenticated, loading, navigate]);

  return (
    <div className="min-h-screen overflow-x-hidden text-ink">
      <Aurora />

      <header className="px-3 pt-3 sm:px-6 sm:pt-4">
        <nav className="glass mx-auto flex max-w-6xl items-center justify-between rounded-full py-2 pl-3 pr-2">
          <Wordmark compact />
          <div className="flex items-center gap-1.5 text-sm">
            {!IS_LOCAL && (
              <Link href={LOGIN_PATH} className="rounded-full px-4 py-2.5 font-bold hover:bg-white/60">
                Entrar
              </Link>
            )}
            <Link href={REGISTER_PATH} className="btn-gel px-5 py-2.5">
              {IS_LOCAL ? "Abrir mi jardín" : "Crear cuenta"}
            </Link>
          </div>
        </nav>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-14 sm:px-6 lg:grid-cols-2 lg:pt-20">
          <div>
            <p className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold text-ink/80">
              <Flower3D variant={3} size={18} />
              Para quien aprende a programar
            </p>
            <h1 className="mt-6 font-display text-[3.4rem] font-extrabold leading-[0.98] tracking-[-0.035em] sm:text-7xl">
              Cada curso que terminas, florece.
            </h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-ink/70">
              Organiza tus cursos de programación, tus tareas y tus notas. Cuando terminas uno, una flor nueva
              aparece en tu jardín con su nombre.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href={REGISTER_PATH} className="btn-gel px-7 py-4 text-base">
                Empezar mi jardín
              </Link>
              {!IS_LOCAL && (
                <Link href={LOGIN_PATH} className="btn-glass px-6 py-4 text-base">
                  Ya tengo cuenta
                </Link>
              )}
            </div>
            {IS_LOCAL && (
              <p className="mt-4 text-sm text-ink/60">Sin cuentas: tus datos se quedan en tu navegador.</p>
            )}
          </div>

          <HeroGarden />
        </section>

        <section className="mx-auto max-w-6xl px-5 pb-20 sm:px-6">
          <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Todo en un solo lugar</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map(({ icon: Icon, title, text, span, tint }) => (
              <article key={title} className={cn("glass overflow-hidden rounded-[2rem] p-6", span)}>
                <div className={cn("pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gradient-to-br to-transparent blur-2xl", tint)} />
                <span className="glass glass-strong relative flex h-11 w-11 items-center justify-center rounded-2xl">
                  <Icon className="h-5 w-5 text-violet-700" strokeWidth={2} />
                </span>
                <h3 className="relative mt-6 text-xl font-bold">{title}</h3>
                <p className="relative mt-1.5 text-[15px] leading-relaxed text-ink/70">{text}</p>
              </article>
            ))}
            <article className="glass relative overflow-hidden rounded-[2rem] p-6 pb-48 sm:col-span-2 sm:pb-6 lg:col-span-2">
              <div className="relative z-10 max-w-[15rem]">
                <span className="glass glass-strong flex h-11 w-11 items-center justify-center rounded-2xl">
                  <Link2 className="h-5 w-5 text-violet-700" strokeWidth={2} />
                </span>
                <h3 className="mt-6 text-xl font-bold">Jardín para compartir</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-ink/70">
                  Una flor por curso terminado, y un enlace para mostrarlo.
                </p>
              </div>
              <div className="absolute -bottom-2 right-4 flex items-end">
                <StemFlower variant={5} height={150} r={28} lean={-6} />
                <StemFlower variant={2} height={190} r={32} lean={6} />
              </div>
            </article>
          </div>
        </section>
      </main>

      <footer className="px-3 pb-6 sm:px-6">
        <div className="glass mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 rounded-full px-6 py-4 text-sm text-ink/70">
          <span>CodeBloom, hecho por Catalina Pineda</span>
          <a href="https://github.com/cataaap24/codebloom" className="font-semibold hover:text-ink" target="_blank" rel="noreferrer">
            Código en GitHub
          </a>
        </div>
      </footer>
    </div>
  );
}
