import { Aurora, StemFlower, Wordmark } from "@/components/Bloom";
import { useAuth } from "@/_core/hooks/useAuth";
import { login, register } from "@/lib/authApi";
import { setLocalProfile } from "@/lib/localDb";
import { IS_LOCAL } from "@/lib/mode";
import { trpc } from "@/lib/trpc";
import { Loader2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Link, useLocation, useSearch } from "wouter";

type Mode = "login" | "registro";

const inputClass =
  "w-full rounded-2xl border border-white/80 bg-white/70 px-4 py-3.5 text-[15px] text-ink shadow-[inset_0_1px_2px_rgb(110_40_120/0.08)] placeholder:text-ink/40 transition focus:border-violet-400 focus:bg-white/90 focus:outline-none focus:ring-4 focus:ring-violet-300/30";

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
    if (IS_LOCAL) {
      const clean = name.trim();
      if (!clean) return setError("Escribe tu nombre para empezar.");
      setLocalProfile({ name: clean.slice(0, 40) });
      await utils.auth.me.invalidate();
      navigate("/dashboard");
      return;
    }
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

  const title = IS_LOCAL ? "Empieza tu jardín" : isRegister ? "Crea tu cuenta" : "Hola de nuevo";
  const subtitle = IS_LOCAL
    ? "Solo necesitamos tu nombre. Todo se guarda en este navegador, sin cuentas ni contraseñas."
    : isRegister
      ? "Solo necesitas un correo y una contraseña."
      : "Entra para ver tus cursos, tareas y tu jardín.";

  return (
    <div className="flex min-h-screen flex-col px-4 py-4 sm:px-6">
      <Aurora />
      <Link href="/" className="self-start">
        <Wordmark compact />
      </Link>

      <div className="relative m-auto w-full max-w-md py-10">
        {/* flowers peeking from behind the card */}
        <StemFlower variant={1} height={170} r={34} lean={-10} className="absolute -left-10 -top-24 hidden -rotate-12 sm:block" />
        <StemFlower variant={0} height={210} r={40} lean={12} className="absolute -right-12 -top-32 rotate-6" />

        <div className="glass glass-strong relative rounded-[2.25rem] p-7 sm:p-9">
          <h1 className="text-4xl font-bold text-ink">{title}</h1>
          <p className="mt-2 text-[15px] leading-relaxed text-ink/70">{subtitle}</p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
            {(IS_LOCAL || isRegister) && (
              <label className="block">
                <span className="mb-1.5 block text-sm font-bold text-ink">Tu nombre</span>
                <input
                  className={inputClass}
                  value={name}
                  onChange={e => setName(e.target.value)}
                  autoComplete="given-name"
                  autoFocus={IS_LOCAL}
                  placeholder="Cómo quieres que te salude"
                />
              </label>
            )}
            {!IS_LOCAL && (
              <>
                <label className="block">
                  <span className="mb-1.5 block text-sm font-bold text-ink">Correo</span>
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
                  <span className="mb-1.5 block text-sm font-bold text-ink">Contraseña</span>
                  <input
                    className={inputClass}
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    autoComplete={isRegister ? "new-password" : "current-password"}
                    required
                    placeholder={isRegister ? "Mínimo 8 caracteres" : ""}
                  />
                </label>
              </>
            )}

            {error && (
              <p role="alert" className="rounded-2xl bg-rose-100/80 px-4 py-3 text-sm font-semibold text-rose-700">
                {error}
              </p>
            )}

            <button type="submit" disabled={submitting} className="btn-gel w-full px-6 py-3.5">
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {IS_LOCAL ? "Entrar a mi jardín" : isRegister ? "Crear cuenta" : "Entrar"}
            </button>
          </form>

          {!IS_LOCAL && (
            <p className="mt-6 text-center text-sm text-ink/70">
              {isRegister ? "¿Ya tienes cuenta? " : "¿Primera vez aquí? "}
              <button
                type="button"
                onClick={() => {
                  setMode(isRegister ? "login" : "registro");
                  setError(null);
                }}
                className="font-bold text-violet-700 underline-offset-4 hover:underline"
              >
                {isRegister ? "Entra" : "Crea tu cuenta"}
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
