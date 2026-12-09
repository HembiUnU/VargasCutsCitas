import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { sumarDias } from "@/lib/fechas";
import { cn } from "@/lib/utils";

export type Vista = "dia" | "semana";

type Props = { vista: Vista; fecha: string; hoy: string; titulo: string };

const url = (vista: Vista, fecha: string) => `/admin?vista=${vista}&fecha=${fecha}`;

/** Cambiar entre día/semana y moverse en el tiempo. */
export function NavegacionAgenda({ vista, fecha, hoy, titulo }: Props) {
  const paso = vista === "dia" ? 1 : 7;

  return (
    <div className="mb-6 grid gap-3">
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex rounded-lg border border-border p-0.5" role="group" aria-label="Vista">
          {(["dia", "semana"] as const).map((v) => (
            <Link
              key={v}
              href={url(v, fecha)}
              aria-current={vista === v ? "true" : undefined}
              className={cn(
                "rounded-md px-3 py-1.5 text-sm",
                vista === v ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {v === "dia" ? "Día" : "Semana"}
            </Link>
          ))}
        </div>
        <Link href={url(vista, hoy)} className={buttonVariants({ variant: "outline", size: "sm" })}>
          Hoy
        </Link>
      </div>

      <div className="flex items-center justify-between gap-2">
        <Link
          href={url(vista, sumarDias(fecha, -paso))}
          className={buttonVariants({ variant: "ghost", size: "icon" })}
          aria-label={vista === "dia" ? "Día anterior" : "Semana anterior"}
        >
          <ChevronLeft className="size-5" />
        </Link>
        <h1 className="text-center text-xl font-bold sm:text-2xl">{titulo}</h1>
        <Link
          href={url(vista, sumarDias(fecha, paso))}
          className={buttonVariants({ variant: "ghost", size: "icon" })}
          aria-label={vista === "dia" ? "Día siguiente" : "Semana siguiente"}
        >
          <ChevronRight className="size-5" />
        </Link>
      </div>
    </div>
  );
}
