import { Wordmark } from "@/components/Bloom";
import { GardenBed } from "@/components/GardenBed";
import { REGISTER_PATH } from "@/const";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";

export default function PublicGarden({ params }: { params: { token: string } }) {
  const { data, isLoading, error } = trpc.garden.getPublic.useQuery(
    { shareToken: params.token },
    { retry: false }
  );

  return (
    <div className="min-h-screen bg-petal text-plum">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Link href="/">
          <Wordmark />
        </Link>
        <Link
          href={REGISTER_PATH}
          className="rounded-full bg-plum px-5 py-2.5 text-sm font-semibold text-white hover:bg-plum-soft"
        >
          Crear mi jardín
        </Link>
      </header>

      <main className="mx-auto max-w-6xl px-6 pb-16 pt-6">
        {isLoading ? (
          <div className="h-[340px] animate-pulse rounded-[2rem] bg-petal-deep" />
        ) : error || !data ? (
          <div className="py-24 text-center">
            <h1 className="text-4xl">Este jardín no existe</h1>
            <p className="mt-3 text-muted-foreground">El enlace está incompleto o su dueña dejó de compartirlo.</p>
          </div>
        ) : (
          <>
            <h1 className="text-4xl sm:text-5xl">El jardín de {data.ownerName}</h1>
            <p className="mt-3 text-muted-foreground">
              {data.flowers.length === 1
                ? "1 curso de programación terminado."
                : `${data.flowers.length} cursos de programación terminados.`}
            </p>
            <GardenBed className="mt-8" flowers={data.flowers} />
          </>
        )}
      </main>
    </div>
  );
}
