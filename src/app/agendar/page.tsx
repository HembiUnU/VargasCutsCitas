import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { AsistenteAgenda } from "@/components/agendar/asistente-agenda";
import { Encabezado } from "@/components/publico/encabezado";
import { Footer } from "@/components/publico/footer";
import { REGLAS_AGENDA } from "@/config/negocio";
import { getDiasSinLugar } from "@/lib/datos/agenda";
import { getHorarios, getServicios } from "@/lib/datos/publico";

export const metadata: Metadata = { title: "Agenda tu cita" };

export default function Agendar() {
  return (
    <>
      <Encabezado />
      <main className="mx-auto w-full max-w-xl flex-1 px-4 py-10 sm:py-14">
        <h1 className="mb-8 text-center font-gothic text-5xl font-bold sm:text-6xl">Agenda tu cita</h1>
        <Suspense fallback={<Cargando />}>
          <Asistente />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

/** Lee los datos en cada visita (la disponibilidad cambia todo el tiempo). */
async function Asistente() {
  await connection();
  const [servicios, horarios, { hoy, dias }] = await Promise.all([
    getServicios(),
    getHorarios(),
    getDiasSinLugar(),
  ]);

  return (
    <AsistenteAgenda
      servicios={servicios}
      hoy={hoy}
      diasMaximos={REGLAS_AGENDA.diasMaximos}
      diasAbiertos={[...new Set(horarios.map((h) => h.dia_semana))]}
      diasSinLugar={dias}
    />
  );
}

function Cargando() {
  return (
    <p className="flex items-center justify-center gap-2 py-20 text-muted-foreground" role="status">
      <Loader2 className="size-5 animate-spin" aria-hidden />
      Cargando agenda…
    </p>
  );
}
