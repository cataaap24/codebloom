import { GardenBed } from "@/components/GardenBed";
import { useAuth } from "@/_core/hooks/useAuth";
import { IS_LOCAL } from "@/lib/mode";
import { packGarden } from "@/lib/sharedGarden";
import { trpc } from "@/lib/trpc";
import { Link2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Link } from "wouter";

async function copyLink(url: string) {
  try {
    await navigator.clipboard.writeText(url);
    toast.success("Enlace copiado", { description: "Pégalo donde quieras compartir tu jardín." });
  } catch {
    toast.success("Este es el enlace de tu jardín", { description: url });
  }
}

export default function Garden() {
  const { user } = useAuth();
  const { data: flowers, isLoading } = trpc.garden.flowers.useQuery();
  const { data: courses } = trpc.courses.list.useQuery();

  const shareMutation = trpc.garden.share.useMutation({
    onSuccess: data => copyLink(`${window.location.origin}/jardin/${data.shareToken}`),
    onError: () => toast.error("No se pudo crear el enlace. Vuelve a intentarlo."),
  });

  function share() {
    if (!IS_LOCAL) return shareMutation.mutate();
    // No server: the link itself carries the garden.
    const base = `${window.location.origin}${window.location.pathname}`;
    copyLink(`${base}#/jardin/${packGarden(user?.name ?? "", flowers ?? [])}`);
  }

  const sprouts = (courses ?? [])
    .filter(c => c.status !== "completed")
    .map(c => ({ id: c.id, name: c.name, progress: c.progress }));
  const flowerCount = flowers?.length ?? 0;
  const empty = !isLoading && flowerCount === 0 && sprouts.length === 0;

  return (
    <div className="mx-auto max-w-7xl px-3 pt-8 sm:px-6">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4 px-2">
        <div>
          <h1 className="text-4xl text-ink sm:text-5xl">Tu jardín</h1>
          <p className="mt-2 max-w-prose text-ink/70">
            {flowerCount === 1 ? "1 flor" : `${flowerCount} flores`}, una por cada curso terminado.
            {sprouts.length > 0 && " Los brotes son los cursos que llevas en marcha y crecen con tu progreso."}
          </p>
        </div>
        {flowerCount > 0 && (
          <button onClick={share} disabled={shareMutation.isPending} className="btn-glass px-5 py-3 text-sm">
            {shareMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Link2 className="h-4 w-4" />}
            Copiar enlace para compartir
          </button>
        )}
      </header>

      {isLoading ? (
        <div className="glass h-[380px] animate-pulse rounded-[2.25rem]" />
      ) : empty ? (
        <div className="glass rounded-[2.25rem] px-8 py-20 text-center">
          <p className="font-display text-3xl font-bold text-ink">Aquí todavía no crece nada</p>
          <p className="mx-auto mt-3 max-w-md text-ink/70">
            Agrega un curso y aparecerá como brote. Cuando lo marques como completado, florece.
          </p>
          <Link href="/courses" className="btn-gel mt-7 px-6 py-3">
            Agregar un curso
          </Link>
        </div>
      ) : (
        <GardenBed flowers={flowers ?? []} sprouts={sprouts} />
      )}

      {!empty && !isLoading && (
        <p className="mt-5 px-2 text-sm text-ink/70">
          Para que un brote florezca, abre{" "}
          <Link href="/courses" className="font-bold text-violet-700 underline-offset-4 hover:underline">
            Cursos
          </Link>{" "}
          y marca el curso como completado.
        </p>
      )}
    </div>
  );
}
