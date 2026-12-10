import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { getServicios } from "@/lib/datos/publico";
import { formatearDuracion, formatearPrecio } from "@/lib/formato";
import { cn } from "@/lib/utils";
import { TituloSeccion } from "./titulo-seccion";

export async function Servicios() {
  const servicios = await getServicios();

  return (
    <section id="servicios" aria-labelledby="titulo-servicios" className="scroll-mt-20 px-4 py-20">
      <div className="mx-auto max-w-6xl">
        <TituloSeccion
          id="titulo-servicios"
          titulo="Servicios"
          descripcion="Precios en pesos mexicanos. Pago en el local."
        />

        <div className="grid gap-12 md:grid-cols-[1fr_16rem] md:gap-20">
          {servicios.length === 0 ? (
            <p className="text-muted-foreground">Pronto publicaremos nuestros servicios.</p>
          ) : (
            <ul className="divide-y divide-border">
              {servicios.map((s) => (
                <li key={s.id} className="py-6 first:pt-0">
                  {/* Nombre ······ precio, como en la lista de precios de una barbería. */}
                  <div className="flex items-baseline gap-3">
                    <h3 className="text-2xl font-bold uppercase sm:text-3xl">{s.nombre}</h3>
                    <span aria-hidden className="mb-1.5 min-w-6 flex-1 border-b-2 border-dotted border-foreground/25" />
                    <p className="font-heading text-2xl font-bold text-primary sm:text-3xl">
                      {formatearPrecio(s.precio)}
                    </p>
                  </div>
                  <p className="mt-1.5 text-muted-foreground">
                    {s.descripcion && <>{s.descripcion} · </>}
                    <span className="whitespace-nowrap">{formatearDuracion(s.duracion_min)}</span>
                  </p>
                </li>
              ))}
            </ul>
          )}

          <aside className="border-l-4 border-primary bg-card p-6 md:self-start">
            <p className="font-heading text-xl font-bold uppercase">¿Listo para tu corte?</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Elige servicio, día y hora. Te toma menos de un minuto y no necesitas crear cuenta.
            </p>
            <Link
              href="/agendar"
              className={cn(
                buttonVariants({ size: "lg" }),
                "mt-5 h-11 w-full font-heading text-base font-bold tracking-wide uppercase",
              )}
            >
              Agendar cita
            </Link>
          </aside>
        </div>
      </div>
    </section>
  );
}
