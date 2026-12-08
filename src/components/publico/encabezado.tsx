import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { NEGOCIO } from "@/config/negocio";
import { cn } from "@/lib/utils";

const ENLACES = [
  { href: "/#servicios", texto: "Servicios" },
  { href: "/#galeria", texto: "Galería" },
  { href: "/#horarios", texto: "Horarios" },
  { href: "/#ubicacion", texto: "Ubicación" },
];

export function Encabezado() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-2" aria-label={`${NEGOCIO.nombre}, inicio`}>
          <Image src={NEGOCIO.logo} alt="" width={36} height={36} className="size-9" />
          <span className="font-heading text-lg font-bold tracking-wide">{NEGOCIO.nombre}</span>
        </Link>

        <nav aria-label="Secciones" className="hidden md:block">
          <ul className="flex gap-6 text-sm text-muted-foreground">
            {ENLACES.map((e) => (
              <li key={e.href}>
                <Link href={e.href} className="transition-colors hover:text-primary">
                  {e.texto}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <Link href="/agendar" className={cn(buttonVariants(), "h-9 px-4 font-semibold")}>
          Agendar
        </Link>
      </div>
    </header>
  );
}
