import { FlowerBed, Wordmark } from "@/components/Bloom";
import { useAuth } from "@/_core/hooks/useAuth";
import { LOGIN_PATH, REGISTER_PATH } from "@/const";
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  CheckSquare,
  Code2,
  Flower2,
  type LucideIcon,
} from "lucide-react";
import { useEffect } from "react";
import { Link, useLocation } from "wouter";

const MODULES: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: BookOpen, title: "Cursos", text: "Pega el enlace del curso y CodeBloom completa el título y la descripción." },
  { icon: CheckSquare, title: "Tareas", text: "Prioridad, fecha límite y etiqueta: curso, proyecto o práctica." },
  { icon: CalendarDays, title: "Calendario", text: "Tu semana de estudio y tus entregas en una sola vista." },
  { icon: Code2, title: "Notas y snippets", text: "Guarda el código que no quieres volver a buscar." },
  { icon: BarChart3, title: "Estadísticas", text: "Horas estudiadas y racha de días, calculadas de tus sesiones reales." },
  { icon: Flower2, title: "Jardín", text: "Una flor por cada curso que terminas, con su nombre y su fecha." },
];

export default function Home() {
  const { isAuthenticated, loading } = useAuth();
  const [, navigate] = useLocation();

  useEffect(() => {
    if (!loading && isAuthenticated) navigate("/dashboard");
  }, [isAuthenticated, loading, navigate]);

  return (
    <div className="min-h-screen overflow-x-hidden bg-petal text-plum">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Wordmark />
        <nav className="flex items-center gap-2 text-sm font-semibold">
          <Link href={LOGIN_PATH} className="rounded-full px-4 py-2 hover:bg-petal-deep">
            Entrar
          </Link>
          <Link
            href={REGISTER_PATH}
            className="rounded-full bg-plum px-5 py-2.5 text-white transition-colors hover:bg-plum-soft"
          >
            Crear cuenta
          </Link>
        </nav>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-end gap-10 px-6 pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:pt-16">
          <div className="pb-6 lg:pb-20">
            <h1 className="text-[3.25rem] leading-[1.02] sm:text-7xl">
              Cada curso que terminas, florece.
            </h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
              CodeBloom organiza tus cursos de programación, tus tareas y tus notas.
              Cuando terminas uno, aparece una flor nueva en tu jardín.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                href={REGISTER_PATH}
                className="rounded-full bg-orchid px-7 py-3.5 font-bold text-white transition-colors hover:bg-[#a33a6b]"
              >
                Empezar mi jardín
              </Link>
              <Link
                href={LOGIN_PATH}
                className="rounded-full px-5 py-3.5 font-bold text-plum underline-offset-4 hover:underline"
              >
                Ya tengo cuenta
              </Link>
            </div>
          </div>

          <FlowerBed className="w-full" />
        </section>

        {/* The soil continues under the bed and carries the feature list. */}
        <section className="bg-plum text-white">
          <div className="mx-auto max-w-6xl px-6 pb-20 pt-6">
            <h2 className="font-display text-3xl text-blush">Todo lo que cabe en tu jardín</h2>
            <dl className="mt-10 grid gap-x-12 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
              {MODULES.map(({ icon: Icon, title, text }) => (
                <div key={title} className="flex gap-4">
                  <Icon className="mt-0.5 h-5 w-5 flex-shrink-0 text-pollen" strokeWidth={1.8} />
                  <div>
                    <dt className="font-bold">{title}</dt>
                    <dd className="mt-1 text-[15px] leading-relaxed text-white/70">{text}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>
          <footer className="border-t border-sidebar-border">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-6 py-6 text-sm text-white/60">
              <span>CodeBloom, hecho por Catalina Pineda</span>
              <a
                href="https://github.com/cataaap24/codebloom"
                className="hover:text-white"
                target="_blank"
                rel="noreferrer"
              >
                Código en GitHub
              </a>
            </div>
          </footer>
        </section>
      </main>
    </div>
  );
}
