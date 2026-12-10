import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CircleCheck, Loader2 } from "lucide-react";
import { ResumenCita } from "@/components/agendar/resumen-cita";
import { AccionesCalendario } from "@/components/cita/acciones-calendario";
import { EnlaceCita } from "@/components/cita/enlace-cita";
import { Encabezado } from "@/components/publico/encabezado";
import { Footer } from "@/components/publico/footer";
import { buttonVariants } from "@/components/ui/button";
import { NEGOCIO } from "@/config/negocio";
import { getCitaPorToken } from "@/lib/datos/citas";

export const metadata: Metadata = { title: "Cita confirmada", robots: { index: false } };

export default function Confirmacion({ searchParams }: PageProps<"/agendar/confirmacion">) {
  return (
    <>
      <Encabezado />
      <main className="mx-auto w-full max-w-xl flex-1 px-4 py-10 sm:py-14">
        <Suspense
          fallback={
            <p className="flex justify-center py-20 text-muted-foreground" role="status">
              <Loader2 className="size-5 animate-spin" aria-label="Cargando" />
            </p>
          }
        >
          <Contenido searchParams={searchParams} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

async function Contenido({ searchParams }: Pick<PageProps<"/agendar/confirmacion">, "searchParams">) {
  const { token } = await searchParams;
  const cita = typeof token === "string" ? await getCitaPorToken(token) : null;

  if (!cita) {
    return (
      <div className="py-16 text-center">
        <h1 className="text-2xl font-bold">No encontramos tu cita</h1>
        <p className="mt-3 text-muted-foreground">Revisa el enlace o agenda de nuevo.</p>
        <Link href="/agendar" className={buttonVariants({ className: "mt-6" })}>
          Agendar cita
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8 text-center">
        <CircleCheck className="mx-auto size-14 text-primary" aria-hidden />
        <h1 className="mt-4 font-gothic text-5xl font-bold">¡Cita confirmada!</h1>
        <p className="mt-2 text-muted-foreground">
          Gracias, {cita.clienteNombre.split(" ")[0]}. Te esperamos.
        </p>
      </div>

      <ResumenCita
        servicio={cita.servicio}
        fecha={cita.fecha}
        hora={cita.hora}
        precio={cita.precio}
        direccion={NEGOCIO.direccion}
      />

      <div className="mt-6 grid gap-4">
        <AccionesCalendario cita={cita} />
        <EnlaceCita token={cita.token} />
      </div>

      <div className="mt-8 text-center">
        <Link href="/" className={buttonVariants({ variant: "outline" })}>
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}
