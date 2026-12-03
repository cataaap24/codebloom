import { FlowerHead, Wordmark } from "@/components/Bloom";
import { useAuth } from "@/_core/hooks/useAuth";
import { login, register } from "@/lib/authApi";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Link, useLocation, useSearch } from "wouter";

type Mode = "login" | "registro";

export default function Login() {
  const search = useSearch();
  const [, navigate] = useLocation();
  const { isAuthenticated, loading } = useAuth();
  const utils = trpc.useUtils();

  const [mode, setMode] = useState<Mode>(
    new URLSearchParams(search).get("modo") === "registro" ? "registro" : "login"
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && isAuthenticated) navigate("/dashboard");
  }, [loading, isAuthenticated, navigate]);

  const isRegister = mode === "registro";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (isRegister) await register({ name, email, password });
      else await login({ email, password });
      await utils.auth.me.invalidate();
      navigate("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Algo falló. Vuelve a intentarlo.");
    } finally {
      setSubmitting(false);
    }
  }

  function switchMode(next: Mode) {
    setMode(next);
    setError(null);
  }

  const inputClass =
    "w-full rounded-xl border border-input bg-white px-4 py-3 text-[15px] text-plum placeholder:text-muted-foreground/70 transition-colors focus:border-orchid focus:outline-none focus:ring-4 focus:ring-orchid/15";

  return (
    <div className="min-h-screen grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] bg-petal">
      {/* Left: the soil */}
      <aside className="relative hidden lg:flex flex-col justify-between bg-plum text-white p-12 overflow-hidden">
        <Link href="/" className="self-start">
          <Wordmark light />
        </Link>

        <svg viewBox="-120 -120 240 240" className="absolute -right-24 top-1/2 -translate-y-1/2 w-[440px] opacity-95" aria-hidden="true">
          <FlowerHead variant={isRegister ? 3 : 0} r={110} />
        </svg>

        <div className="relative max-w-xs">
          <p className="font-display text-4xl leading-tight">
            {isRegister ? "Planta tu primera semilla." : "Tu jardín te estaba esperando."}
          </p>
          <p className="mt-4 text-[15px] text-white/70 leading-relaxed">
            Cada curso que terminas se convierte en una flor con su nombre.
          </p>
        </div>
      </aside>

      {/* Right: the form */}
      <main className="flex flex-col px-6 py-8 sm:px-12">
        <Link href="/" className="lg:hidden self-start mb-10">
          <Wordmark />
        </Link>

        <div className="m-auto w-full max-w-sm">
          <h1 className="text-4xl text-plum">{isRegister ? "Crea tu cuenta" : "Hola de nuevo"}</h1>
          <p className="mt-2 text-muted-foreground">
            {isRegister
              ? "Solo necesitas un correo y una contraseña."
              : "Entra para ver tus cursos, tareas y tu jardín."}
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4" noValidate>
            {isRegister && (
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-plum">Nombre</span>
                <input
                  className={inputClass}
                  value={name}
                  onChange={e => setName(e.target.value)}
                  autoComplete="name"
                  placeholder="Cómo quieres que te salude"
                />
              </label>
            )}
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-plum">Correo</span>
              <input
                className={inputClass}
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                autoComplete="email"
                required
                placeholder="tu@correo.com"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-plum">Contraseña</span>
              <input
                className={inputClass}
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete={isRegister ? "new-password" : "current-password"}
                required
                minLength={isRegister ? 8 : undefined}
                placeholder={isRegister ? "Mínimo 8 caracteres" : ""}
              />
            </label>

            {error && (
              <p role="alert" className="rounded-xl bg-orchid/10 px-4 py-3 text-sm font-medium text-orchid">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className={cn(
                "w-full inline-flex items-center justify-center gap-2 rounded-full bg-orchid px-6 py-3.5 font-bold text-white transition-colors hover:bg-[#a33a6b] disabled:opacity-60"
              )}
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isRegister ? "Crear cuenta" : "Entrar"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {isRegister ? "¿Ya tienes cuenta? " : "¿Primera vez aquí? "}
            <button
              type="button"
              onClick={() => switchMode(isRegister ? "login" : "registro")}
              className="font-bold text-orchid underline-offset-4 hover:underline"
            >
              {isRegister ? "Entra" : "Crea tu cuenta"}
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}
