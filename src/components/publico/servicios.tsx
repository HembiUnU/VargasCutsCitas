import Link from "next/link";
import { Clock } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { getServicios } from "@/lib/datos/publico";
import { formatearDuracion, formatearPrecio } from "@/lib/formato";
import { cn } from "@/lib/utils";
import { TituloSeccion } from "./titulo-seccion";

export async function Servicios() {
  const servicios = await getServicios();

  return (
    <section id="servicios" aria-labelledby="titulo-servicios" className="scroll-mt-16 px-4 py-20">
      <div className="mx-auto max-w-3xl">
        <TituloSeccion
          id="titulo-servicios"
          antetitulo="Servicios"
          titulo="Servicios y precios"
          descripcion="Precios en pesos mexicanos. Pago en el local."
        />

        {servicios.length === 0 ? (
          <p className="text-center text-muted-foreground">Pronto publicaremos nuestros servicios.</p>
        ) : (
          <ul className="divide-y divide-border rounded-xl border border-border bg-card">
            {servicios.map((s) => (
              <li key={s.id} className="flex items-start justify-between gap-4 p-5 sm:p-6">
                <div>
                  <h3 className="text-lg font-semibold">{s.nombre}</h3>
                  {s.descripcion && (
                    <p className="mt-1 text-sm text-muted-foreground">{s.descripcion}</p>
                  )}
                  <p className="mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="size-3.5" aria-hidden />
                    {formatearDuracion(s.duracion_min)}
                  </p>
                </div>
                <p className="shrink-0 font-heading text-2xl font-bold text-primary">
                  {formatearPrecio(s.precio)}
                </p>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-8 text-center">
          <Link
            href="/agendar"
            className={cn(buttonVariants({ size: "lg" }), "h-11 px-8 font-semibold")}
          >
            Agenda tu cita
          </Link>
        </div>
      </div>
    </section>
  );
}
