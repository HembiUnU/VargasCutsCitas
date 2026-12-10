import Image from "next/image";
import Link from "next/link";
import { cacheLife } from "next/cache";
import { NEGOCIO } from "@/config/negocio";

export async function Footer() {
  "use cache";
  cacheLife("days");
  const anio = new Date().getFullYear();

  return (
    <footer className="mt-auto bg-card">
      <div aria-hidden className="franja-barbero h-1" />
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Image src="/monograma.png" alt="" width={37} height={48} className="h-12 w-auto" />
          <div>
            <p className="font-gothic text-2xl leading-none font-bold">{NEGOCIO.nombre}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              © {anio} · {NEGOCIO.ciudad}
            </p>
          </div>
        </div>
        <nav aria-label="Pie de página">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 font-heading text-sm font-semibold tracking-wide uppercase">
            <li>
              <Link href="/agendar" className="hover:text-primary">
                Agendar cita
              </Link>
            </li>
            <li>
              <Link href="/#servicios" className="hover:text-primary">
                Precios
              </Link>
            </li>
            <li>
              <Link href="/#ubicacion" className="hover:text-primary">
                Ubicación
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
