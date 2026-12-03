import { Aurora, BloomMark, Wordmark } from "@/components/Bloom";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { IS_LOCAL } from "@/lib/mode";
import { hardNavigate } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  CheckSquare,
  FileText,
  Flower2,
  Home,
  LogOut,
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";

const NAV = [
  { href: "/dashboard", label: "Inicio", icon: Home },
  { href: "/courses", label: "Cursos", icon: BookOpen },
  { href: "/tasks", label: "Tareas", icon: CheckSquare },
  { href: "/calendar", label: "Calendario", icon: CalendarDays },
  { href: "/notes", label: "Notas", icon: FileText },
  { href: "/stats", label: "Progreso", icon: BarChart3 },
  { href: "/garden", label: "Jardín", icon: Flower2 },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, isAuthenticated } = useAuth({ redirectOnUnauthenticated: true });
  const [location] = useLocation();
  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: () => {
      toast.success("Hasta pronto");
      hardNavigate("/");
    },
  });

  if (loading || !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Aurora />
        <BloomMark className="h-14 w-14 animate-pulse-soft" />
      </div>
    );
  }

  const initial = (user?.name?.trim()[0] ?? "C").toUpperCase();

  return (
    <div className="glass-app min-h-screen">
      <Aurora />

      {/* Top bar */}
      <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-4">
        <div className="glass mx-auto flex max-w-7xl items-center gap-3 rounded-full py-2 pl-2 pr-2 sm:pl-3">
          <Link href="/dashboard" aria-label="Ir al inicio">
            <Wordmark compact />
          </Link>
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden text-sm font-semibold text-ink sm:inline">{user?.name}</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-rose to-violet text-sm font-extrabold text-white shadow-inner">
              {initial}
            </span>
            <button
              onClick={() => logoutMutation.mutate()}
              className="btn-glass h-9 w-9 !p-0"
              title={IS_LOCAL ? "Cambiar de nombre" : "Cerrar sesión"}
              aria-label={IS_LOCAL ? "Cambiar de nombre" : "Cerrar sesión"}
            >
              <LogOut className="h-4 w-4" strokeWidth={2} />
            </button>
          </div>
        </div>
      </header>

      <main className="pb-32">{children}</main>

      {/* Floating dock */}
      <nav
        aria-label="Secciones"
        className="fixed inset-x-0 bottom-4 z-40 flex justify-center px-3 sm:bottom-6"
      >
        <ul className="glass flex max-w-full items-center gap-1 overflow-x-auto rounded-[1.75rem] p-1.5">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = location === href || location.startsWith(`${href}/`);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group relative flex items-center gap-2 rounded-[1.35rem] px-3 py-2.5 text-sm font-bold transition-all duration-300",
                    active
                      ? "btn-gel !rounded-[1.35rem] px-4 text-white"
                      : "text-ink/70 hover:-translate-y-0.5 hover:bg-white/60 hover:text-ink"
                  )}
                >
                  <Icon className="h-5 w-5 flex-none" strokeWidth={active ? 2.3 : 1.9} />
                  <span className={cn(active ? "hidden sm:inline" : "hidden lg:inline")}>{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
