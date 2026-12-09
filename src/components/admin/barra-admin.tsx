"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, Clock, Ban, LogOut, Scissors, ExternalLink } from "lucide-react";
import { cerrarSesion } from "@/actions/auth";
import { cn } from "@/lib/utils";

const ENLACES = [
  { href: "/admin", texto: "Agenda", Icono: CalendarDays },
  { href: "/admin/bloqueos", texto: "Bloqueos", Icono: Ban },
  { href: "/admin/servicios", texto: "Servicios", Icono: Scissors },
  { href: "/admin/horario", texto: "Horario", Icono: Clock },
];

export function BarraAdmin({ email }: { email: string }) {
  const ruta = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 pt-3">
        <div className="min-w-0">
          <p className="font-heading text-lg font-bold">Panel</p>
          <p className="truncate text-xs text-muted-foreground">{email}</p>
        </div>
        <div className="flex items-center gap-1">
          <Link
            href="/"
            target="_blank"
            className="rounded-md p-2 text-muted-foreground hover:text-foreground"
            aria-label="Ver sitio público"
          >
            <ExternalLink className="size-4" />
          </Link>
          <form action={cerrarSesion}>
            <button
              type="submit"
              className="flex items-center gap-1.5 rounded-md p-2 text-sm text-muted-foreground hover:text-foreground"
            >
              <LogOut className="size-4" aria-hidden />
              Salir
            </button>
          </form>
        </div>
      </div>
      <nav aria-label="Panel" className="mx-auto max-w-5xl overflow-x-auto px-2">
        <ul className="flex">
          {ENLACES.map(({ href, texto, Icono }) => {
            const activo = href === "/admin" ? ruta === "/admin" : ruta.startsWith(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={activo ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-1.5 border-b-2 px-3 py-3 text-sm whitespace-nowrap transition-colors",
                    activo
                      ? "border-primary text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Icono className="size-4" aria-hidden />
                  {texto}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
