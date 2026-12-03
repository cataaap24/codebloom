import { Aurora, Wordmark } from "@/components/Bloom";
import { GardenBed, type BedFlower } from "@/components/GardenBed";
import { REGISTER_PATH } from "@/const";
import { IS_LOCAL } from "@/lib/mode";
import { unpackGarden } from "@/lib/sharedGarden";
import { trpc } from "@/lib/trpc";
import { useMemo } from "react";
import { Link } from "wouter";

function View({ data }: { data: { ownerName: string; flowers: BedFlower[] } | null; loading?: boolean }) {
  if (!data) {
    return (
      <div className="glass rounded-[2.25rem] py-20 text-center">
        <h1 className="text-4xl font-bold text-ink">Este jardín no existe</h1>
        <p className="mt-3 text-ink/70">El enlace está incompleto o ya no se comparte.</p>
      </div>
    );
  }
  const n = data.flowers.length;
  return (
    <>
      <h1 className="px-2 text-4xl text-ink sm:text-6xl">
        {data.ownerName ? `El jardín de ${data.ownerName}` : "Un jardín de CodeBloom"}
      </h1>
      <p className="mt-3 px-2 text-ink/70">
        {n === 1 ? "1 curso de programación terminado." : `${n} cursos de programación terminados.`}
      </p>
      <GardenBed className="mt-8" flowers={data.flowers} />
    </>
  );
}

function ServerGarden({ token }: { token: string }) {
  const { data, isLoading, error } = trpc.garden.getPublic.useQuery({ shareToken: token }, { retry: false });
  if (isLoading) return <div className="glass h-[380px] animate-pulse rounded-[2.25rem]" />;
  return <View data={error || !data ? null : data} />;
}

function LocalGarden({ token }: { token: string }) {
  const data = useMemo(() => unpackGarden(token), [token]);
  return <View data={data} />;
}

export default function PublicGarden({ params }: { params: { token: string } }) {
  return (
    <div className="min-h-screen text-ink">
      <Aurora />
      <header className="px-3 pt-3 sm:px-6 sm:pt-4">
        <div className="glass mx-auto flex max-w-6xl items-center justify-between rounded-full py-2 pl-3 pr-2">
          <Link href="/">
            <Wordmark compact />
          </Link>
          <Link href={REGISTER_PATH} className="btn-gel px-5 py-2.5 text-sm">
            Crear mi jardín
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-3 pb-16 pt-10 sm:px-6">
        {IS_LOCAL ? <LocalGarden token={params.token} /> : <ServerGarden token={params.token} />}
      </main>
    </div>
  );
}
