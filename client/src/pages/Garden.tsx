import { GardenBed } from "@/components/GardenBed";
import { trpc } from "@/lib/trpc";
import { Link2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Link } from "wouter";

export default function Garden() {
  const { data: flowers, isLoading } = trpc.garden.flowers.useQuery();
  const { data: courses } = trpc.courses.list.useQuery();

  const shareMutation = trpc.garden.share.useMutation({
    onSuccess: async data => {
      const url = `${window.location.origin}/jardin/${data.shareToken}`;
      try {
        await navigator.clipboard.writeText(url);
        toast.success("Enlace copiado", { description: url });
      } catch {
        toast.success("Este es el enlace de tu jardín", { description: url });
      }
    },
    onError: () => toast.error("No se pudo crear el enlace. Vuelve a intentarlo."),
  });

  const sprouts = (courses ?? [])
    .filter(c => c.status !== "completed")
    .map(c => ({ id: c.id, name: c.name, progress: c.progress }));
  const flowerCount = flowers?.length ?? 0;
  const empty = !isLoading && flowerCount === 0 && sprouts.length === 0;

  return (
    <div className="mx-auto max-w-7xl p-6 lg:p-8">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl text-plum">Tu jardín</h1>
          <p className="mt-2 max-w-prose text-muted-foreground">
            {flowerCount === 1 ? "1 flor" : `${flowerCount} flores`}, una por cada curso terminado.
            {sprouts.length > 0 &&
              ` Los brotes son tus ${sprouts.length === 1 ? "curso" : `${sprouts.length} cursos`} en marcha: crecen con tu progreso.`}
          </p>
        </div>
        {flowerCount > 0 && (
          <button
            onClick={() => shareMutation.mutate()}
            disabled={shareMutation.isPending}
            className="inline-flex items-center gap-2 rounded-full border-2 border-plum px-5 py-2.5 text-sm font-bold text-plum transition-colors hover:bg-plum hover:text-white disabled:opacity-60"
          >
            {shareMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Link2 className="h-4 w-4" />}
            Copiar enlace público
          </button>
        )}
      </header>

      {isLoading ? (
        <div className="h-[340px] animate-pulse rounded-[2rem] bg-petal-deep" />
      ) : empty ? (
        <div className="rounded-[2rem] bg-petal-deep px-8 py-16 text-center">
          <p className="font-display text-3xl text-plum">Aquí todavía no crece nada</p>
          <p className="mx-auto mt-3 max-w-md text-muted-foreground">
            Agrega un curso y aparecerá como brote. Cuando lo marques como completado, florece.
          </p>
          <Link
            href="/courses"
            className="mt-7 inline-flex rounded-full bg-orchid px-6 py-3 font-bold text-white hover:bg-[#a33a6b]"
          >
            Agregar un curso
          </Link>
        </div>
      ) : (
        <GardenBed flowers={flowers ?? []} sprouts={sprouts} />
      )}

      {!empty && !isLoading && (
        <p className="mt-6 text-sm text-muted-foreground">
          Para que un brote florezca, abre{" "}
          <Link href="/courses" className="font-semibold text-orchid underline-offset-4 hover:underline">
            Cursos
          </Link>{" "}
          y marca el curso como completado.
        </p>
      )}
    </div>
  );
}
