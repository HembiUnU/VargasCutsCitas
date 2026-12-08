import { Clock } from "lucide-react";
import { formatearDuracion, formatearPrecio } from "@/lib/formato";
import { cn } from "@/lib/utils";
import type { Servicio } from "@/types/db";

type Props = {
  servicios: Servicio[];
  seleccionado: string | null;
  onElegir: (servicio: Servicio) => void;
};

export function PasoServicio({ servicios, seleccionado, onElegir }: Props) {
  if (servicios.length === 0) {
    return <p className="text-muted-foreground">Por ahora no hay servicios disponibles.</p>;
  }

  return (
    <ul className="grid gap-3">
      {servicios.map((s) => {
        const activo = s.id === seleccionado;
        return (
          <li key={s.id}>
            <button
              type="button"
              onClick={() => onElegir(s)}
              aria-pressed={activo}
              className={cn(
                "flex w-full items-center justify-between gap-4 rounded-xl border bg-card p-5 text-left transition-colors hover:border-primary/70 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                activo ? "border-primary ring-1 ring-primary" : "border-border",
              )}
            >
              <span>
                <span className="block font-semibold">{s.nombre}</span>
                {s.descripcion && (
                  <span className="mt-1 block text-sm text-muted-foreground">{s.descripcion}</span>
                )}
                <span className="mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="size-3.5" aria-hidden />
                  {formatearDuracion(s.duracion_min)}
                </span>
              </span>
              <span className="shrink-0 font-heading text-xl font-bold text-primary">
                {formatearPrecio(s.precio)}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
