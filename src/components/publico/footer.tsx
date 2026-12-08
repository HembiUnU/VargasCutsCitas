import Link from "next/link";
import { cacheLife } from "next/cache";
import { NEGOCIO } from "@/config/negocio";

export async function Footer() {
  "use cache";
  cacheLife("days");
  const anio = new Date().getFullYear();

  return (
    <footer className="border-t border-border/60 px-4 py-10 text-sm text-muted-foreground">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 text-center sm:flex-row sm:justify-between sm:text-left">
        <p>
          © {anio} {NEGOCIO.nombre} · {NEGOCIO.ciudad}
        </p>
        <nav aria-label="Pie de página" className="flex gap-5">
          <Link href="/agendar" className="hover:text-primary">
            Agendar cita
          </Link>
          <Link href="/#ubicacion" className="hover:text-primary">
            Ubicación
          </Link>
        </nav>
      </div>
    </footer>
  );
}
