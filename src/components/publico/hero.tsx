import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { NEGOCIO } from "@/config/negocio";
import { cn } from "@/lib/utils";

const fotoPortada = NEGOCIO.fotoPortada;

export function Hero() {
  return (
    <section aria-labelledby="titulo-hero" className="border-b border-border">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-10 pb-16 md:grid-cols-[1.15fr_1fr] md:gap-16 md:py-20">
        <div>
          {/* El logo tiene el mismo fondo negro que la página, así que se funde sin recuadro. */}
          <Image
            src={NEGOCIO.logo}
            alt={`Logo de ${NEGOCIO.nombre}`}
            width={NEGOCIO.logoAncho}
            height={NEGOCIO.logoAlto}
            priority
            sizes="(min-width: 768px) 460px, 85vw"
            className="w-[75%] max-w-[400px]"
          />

          <h1 id="titulo-hero" className="mt-6 text-4xl text-balance leading-[1.05] font-bold uppercase sm:text-5xl">
            <span className="sr-only">{NEGOCIO.nombre}: </span>
            {NEGOCIO.eslogan}
          </h1>
          <p className="mt-4 max-w-md text-lg text-muted-foreground">
            Fades, cortes clásicos y diseños en {NEGOCIO.ciudad}. Aparta tu lugar en línea y llega
            directo a la silla.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link
              href="/agendar"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-13 px-8 font-heading text-lg font-bold tracking-wide uppercase",
              )}
            >
              Agenda tu cita
            </Link>
            <a
              href="#servicios"
              className="font-heading text-lg font-semibold tracking-wide uppercase underline decoration-primary decoration-2 underline-offset-[6px] hover:text-primary"
            >
              Ver precios
            </a>
          </div>
        </div>

        <figure className="mx-auto w-full max-w-sm pr-3 sm:pr-4 md:max-w-none">
          <div className="relative">
            {/* Bloque rojo desplazado detrás de la foto. */}
            <div aria-hidden className="absolute inset-0 translate-x-3 translate-y-3 bg-primary sm:translate-x-4 sm:translate-y-4" />
            <div className="relative aspect-[4/5] overflow-hidden">
              <Image
                src={fotoPortada.src}
                alt={fotoPortada.alt}
                fill
                priority
                sizes="(min-width: 768px) 440px, 90vw"
                className="object-cover"
                style={{ objectPosition: `50% ${fotoPortada.enfoque}` }}
              />
            </div>
          </div>
          <figcaption className="mt-7 font-heading text-sm font-semibold tracking-wide text-muted-foreground uppercase">
            {fotoPortada.pie}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
