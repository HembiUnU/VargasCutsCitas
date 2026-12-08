import Image from "next/image";
import { GALERIA } from "@/config/negocio";
import { TituloSeccion } from "./titulo-seccion";

export function Galeria() {
  return (
    <section
      id="galeria"
      aria-labelledby="titulo-galeria"
      className="scroll-mt-16 border-y border-border/60 bg-card/40 px-4 py-20"
    >
      <div className="mx-auto max-w-6xl">
        <TituloSeccion id="titulo-galeria" antetitulo="Galería" titulo="Nuestros cortes" />

        <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          {GALERIA.map((foto) => (
            <li
              key={foto.src}
              className="group relative aspect-[4/5] overflow-hidden rounded-lg border border-border"
            >
              <Image
                src={foto.src}
                alt={foto.alt}
                fill
                sizes="(min-width: 1024px) 33vw, 50vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
