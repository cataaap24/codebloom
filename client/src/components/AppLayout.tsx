import { useAuth } from "@/_core/hooks/useAuth";
import { BloomMark, Wordmark } from "@/components/Bloom";
import { cn } from "@/lib/utils";
import {
  BookOpen,
  BarChart3,
  CalendarDays,
  CheckSquare,
  FileText,
  Flower2,
  Home,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

const navItems = [
  { href: "/dashboard", label: "Inicio", icon: Home },
  { href: "/courses", label: "Cursos", icon: BookOpen },
  { href: "/tasks", label: "Tareas", icon: CheckSquare },
  { href: "/calendar", label: "Calendario", icon: CalendarDays },
  { href: "/notes", label: "Notas", icon: FileText },
  { href: "/stats", label: "Estadísticas", icon: BarChart3 },
  { href: "/garden", label: "Jardín", icon: Flower2 },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, isAuthenticated } = useAuth({ redirectOnUnauthenticated: true });
  const [location] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: () => {
      toast.success("¡Hasta pronto! 🌸");
      window.location.href = "/";
    },
  });

  if (loading || !isAuthenticated) {
    // Unauthenticated visitors are sent to /entrar by useAuth.
    return (
      <div className="min-h-screen bg-petal flex items-center justify-center">
        <BloomMark className="w-12 h-12 animate-pulse-soft" />
      </div>
    );
  }

  const initials = user?.name
    ? user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "CB";

  const Sidebar = ({ mobile = false }: { mobile?: boolean }) => (
    <aside
      className={cn(
        "flex flex-col h-full bg-sidebar text-sidebar-foreground",
        mobile ? "w-72" : "w-64"
      )}
    >
      {/* Logo */}
      <div className="flex items-center px-6 pt-7 pb-8">
        <Link href="/dashboard" onClick={() => setSidebarOpen(false)}>
          <Wordmark light />
        </Link>
        {mobile && (
          <button
            onClick={() => setSidebarOpen(false)}
            className="ml-auto p-1.5 rounded-lg text-sidebar-foreground hover:bg-sidebar-accent"
            aria-label="Cerrar menú"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-4 space-y-1 overflow-y-auto" aria-label="Secciones">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = location === href || (href !== "/" && location.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 px-4 py-2.5 rounded-full text-[15px] font-semibold transition-colors group",
                active
                  ? "bg-blush text-plum"
                  : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-white"
              )}
            >
              <Icon
                className={cn(
                  "w-4.5 h-4.5 flex-shrink-0 transition-bloom",
                  active ? "text-plum" : "text-sidebar-foreground/60 group-hover:text-white"
                )}
                strokeWidth={active ? 2.2 : 1.8}
              />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* User */}
      <div className="px-4 py-5 border-t border-sidebar-border">
        <div className="flex items-center gap-3 px-2">
          <div className="w-9 h-9 rounded-full bg-pollen flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-extrabold text-plum">{initials}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white truncate">{user?.name || "Tu jardín"}</p>
            <p className="text-xs text-sidebar-foreground/60 truncate">{user?.email || ""}</p>
          </div>
          <button
            onClick={() => logoutMutation.mutate()}
            className="p-2 rounded-full text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-white transition-colors flex-shrink-0"
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
          >
            <LogOut className="w-4 h-4" strokeWidth={1.8} />
          </button>
        </div>
      </div>
    </aside>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Desktop sidebar */}
      <div className="hidden lg:flex flex-shrink-0">
        <Sidebar />
      </div>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="absolute inset-0 bg-black/30 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-10 h-full">
            <Sidebar mobile />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile header */}
        <header className="lg:hidden flex items-center gap-3 px-4 py-3 bg-sidebar">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-full text-white hover:bg-sidebar-accent"
            aria-label="Abrir menú"
          >
            <Menu className="w-5 h-5" strokeWidth={1.8} />
          </button>
          <Wordmark light compact />
          <div className="ml-auto w-8 h-8 rounded-full bg-pollen flex items-center justify-center">
            <span className="text-xs font-extrabold text-plum">{initials}</span>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
