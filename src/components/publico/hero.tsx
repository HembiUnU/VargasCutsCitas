import Image from "next/image";
import Link from "next/link";
import { CalendarCheck } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { NEGOCIO } from "@/config/negocio";
import { cn } from "@/lib/utils";

export function Hero() {
  return (
    <section
      aria-labelledby="titulo-hero"
      className="relative isolate overflow-hidden border-b border-border/60"
    >
      {/* Fondo: degradado con brillo dorado sutil */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,oklch(0.79_0.12_84/0.18),transparent_60%)]"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[repeating-linear-gradient(135deg,transparent_0_22px,oklch(1_0_0/0.025)_22px_23px)]"
      />

      <div className="mx-auto flex min-h-[calc(100svh-4rem)] max-w-3xl flex-col items-center justify-center px-4 py-20 text-center">
        <Image
          src={NEGOCIO.logo}
          alt={`Logo de ${NEGOCIO.nombre}`}
          width={144}
          height={144}
          priority
          className="size-28 sm:size-36"
        />
        <p className="mt-8 text-xs font-semibold tracking-[0.35em] text-primary uppercase">
          Barbería · {NEGOCIO.ciudad}
        </p>
        <h1 id="titulo-hero" className="mt-4 text-5xl font-bold tracking-tight sm:text-7xl">
          {NEGOCIO.nombre}
        </h1>
        <p className="mt-5 max-w-xl text-lg text-muted-foreground sm:text-xl">
          {NEGOCIO.eslogan}
        </p>

        <Link
          href="/agendar"
          className={cn(
            buttonVariants({ size: "lg" }),
            "mt-10 h-14 gap-2 rounded-full px-10 text-base font-semibold shadow-[0_0_40px_-8px_var(--primary)]",
          )}
        >
          <CalendarCheck className="size-5" aria-hidden />
          Agenda tu cita
        </Link>
        <a
          href="#servicios"
          className="mt-5 text-sm text-muted-foreground underline-offset-4 hover:text-primary hover:underline"
        >
          Ver servicios y precios
        </a>
      </div>
    </section>
  );
}
