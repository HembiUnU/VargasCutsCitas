import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { NEGOCIO } from "@/config/negocio";
import { cn } from "@/lib/utils";

const ENLACES = [
  { href: "/#servicios", texto: "Servicios" },
  { href: "/#galeria", texto: "Galería" },
  { href: "/#horarios", texto: "Horario" },
  { href: "/#ubicacion", texto: "Ubicación" },
];

export function Encabezado() {
  return (
    <header className="sticky top-0 z-40 bg-background">
      <div aria-hidden className="franja-barbero h-1" />
      <div className="border-b border-border">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
          <Link href="/" className="flex items-center gap-2.5" aria-label={`${NEGOCIO.nombre}, inicio`}>
            <Image src="/monograma.png" alt="" width={31} height={40} className="h-10 w-auto" />
            <span className="font-heading text-lg leading-none font-bold tracking-wide uppercase">
              {NEGOCIO.nombreCorto}
              <span className="hidden text-primary sm:inline"> Barbershop</span>
            </span>
          </Link>

          <nav aria-label="Secciones" className="hidden md:block">
            <ul className="flex gap-7 font-heading text-[0.95rem] font-semibold tracking-wide uppercase">
              {ENLACES.map((e) => (
                <li key={e.href}>
                  <Link
                    href={e.href}
                    className="text-muted-foreground underline-offset-[6px] transition-colors hover:text-foreground hover:underline hover:decoration-primary hover:decoration-2"
                  >
                    {e.texto}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <Link
            href="/agendar"
            className={cn(
              buttonVariants(),
              "h-10 px-5 font-heading text-base font-bold tracking-wide uppercase",
            )}
          >
            Agendar
          </Link>
        </div>
      </div>
    </header>
  );
}
