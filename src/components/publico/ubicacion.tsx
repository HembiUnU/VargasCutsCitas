import { MapPin, Navigation } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { comoLlegarUrl, mapaEmbedUrl, NEGOCIO } from "@/config/negocio";
import { cn } from "@/lib/utils";
import { TituloSeccion } from "./titulo-seccion";

export function Ubicacion() {
  return (
    <section
      id="ubicacion"
      aria-labelledby="titulo-ubicacion"
      className="scroll-mt-16 border-y border-border/60 bg-card/40 px-4 py-20"
    >
      <div className="mx-auto max-w-4xl">
        <TituloSeccion id="titulo-ubicacion" antetitulo="Ubicación" titulo="Visítanos" />

        <div className="overflow-hidden rounded-xl border border-border">
          <iframe
            src={mapaEmbedUrl}
            title={`Mapa con la ubicación de ${NEGOCIO.nombre}`}
            className="block aspect-[4/3] w-full grayscale-[30%] sm:aspect-[16/9]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>

        <div className="mt-6 flex flex-col items-center gap-4 text-center">
          <p className="inline-flex items-start gap-2 text-muted-foreground">
            <MapPin className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
            {NEGOCIO.direccion}
          </p>
          <a
            href={comoLlegarUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(buttonVariants({ size: "lg" }), "h-11 gap-2 px-8 font-semibold")}
          >
            <Navigation className="size-4" aria-hidden />
            Cómo llegar
          </a>
        </div>
      </div>
    </section>
  );
}
