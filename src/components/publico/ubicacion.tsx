import { buttonVariants } from "@/components/ui/button";
import { comoLlegarUrl, mapaEmbedUrl, NEGOCIO } from "@/config/negocio";
import { cn } from "@/lib/utils";
import { Horarios } from "./horarios";
import { Redes } from "./redes";
import { TituloSeccion } from "./titulo-seccion";

/** Sección "Visítanos": horario, dirección, contacto y mapa. */
export function Ubicacion() {
  return (
    <section id="ubicacion" aria-labelledby="titulo-ubicacion" className="scroll-mt-20 px-4 py-20">
      <div className="mx-auto max-w-6xl">
        <TituloSeccion id="titulo-ubicacion" titulo="Visítanos" />

        <div className="grid gap-12 md:grid-cols-[20rem_1fr] md:gap-16">
          <div className="space-y-10">
            <Horarios />

            <div>
              <h3 className="font-heading text-sm font-bold tracking-wider text-primary uppercase">
                Dirección
              </h3>
              <p className="mt-3 text-lg">{NEGOCIO.direccion}</p>
              <a
                href={comoLlegarUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "mt-4 h-11 px-6 font-heading text-base font-bold tracking-wide uppercase hover:border-primary",
                )}
              >
                Cómo llegar
              </a>
            </div>

            <Redes />
          </div>

          <div className="relative min-h-96 border border-border">
            <iframe
              src={mapaEmbedUrl}
              title={`Mapa con la ubicación de ${NEGOCIO.nombre}`}
              className="absolute inset-0 size-full grayscale invert-[0.9] contrast-[0.9]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </div>
    </section>
  );
}
