import Image from "next/image";
import { GALERIA, NEGOCIO } from "@/config/negocio";
import { TituloSeccion } from "./titulo-seccion";

export function Galeria() {
  return (
    <section
      id="galeria"
      aria-labelledby="titulo-galeria"
      className="scroll-mt-20 border-y border-border bg-card px-4 py-20"
    >
      <div className="mx-auto max-w-6xl">
        <TituloSeccion
          id="titulo-galeria"
          titulo="Galería"
          descripcion="Trabajos reales hechos en la silla de la barbería."
        />

        <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-5">
          {GALERIA.map((foto, i) => (
            <li key={foto.src}>
              <figure>
                <div className="relative aspect-[3/4] overflow-hidden bg-muted">
                  <Image
                    src={foto.src}
                    alt={`${foto.titulo}, corte hecho en ${NEGOCIO.nombre}`}
                    fill
                    sizes="(min-width: 1024px) 220px, (min-width: 640px) 33vw, 50vw"
                    className="object-cover"
                    style={{ objectPosition: `50% ${foto.enfoque ?? "50%"}` }}
                  />
                </div>
                <figcaption className="mt-2.5 flex items-baseline gap-2 border-t-2 border-primary pt-2">
                  <span className="font-heading text-sm font-bold text-primary tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="font-heading text-lg leading-tight font-semibold uppercase">
                    {foto.titulo}
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
