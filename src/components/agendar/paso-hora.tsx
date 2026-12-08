import { Loader2 } from "lucide-react";
import { formatearHora } from "@/lib/fechas";
import { cn } from "@/lib/utils";

type Props = {
  /** null = cargando */
  horas: string[] | null;
  error: string | null;
  seleccionada: string | null;
  onElegir: (hora: string) => void;
  onReintentar: () => void;
  onCambiarDia: () => void;
};

export function PasoHora({ horas, error, seleccionada, onElegir, onReintentar, onCambiarDia }: Props) {
  if (error) {
    return (
      <div className="text-center" role="alert">
        <p className="text-destructive">{error}</p>
        <button type="button" onClick={onReintentar} className="mt-3 text-sm text-primary underline">
          Reintentar
        </button>
      </div>
    );
  }

  if (horas === null) {
    return (
      <p className="flex items-center justify-center gap-2 py-10 text-muted-foreground" role="status">
        <Loader2 className="size-5 animate-spin" aria-hidden />
        Buscando horarios libres…
      </p>
    );
  }

  if (horas.length === 0) {
    return (
      <div className="py-8 text-center">
        <p className="text-muted-foreground">Ya no hay horarios libres este día.</p>
        <button type="button" onClick={onCambiarDia} className="mt-3 text-sm text-primary underline">
          Elegir otro día
        </button>
      </div>
    );
  }

  return (
    <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4" aria-label="Horarios libres">
      {horas.map((hora) => {
        const activa = hora === seleccionada;
        return (
          <li key={hora}>
            <button
              type="button"
              onClick={() => onElegir(hora)}
              aria-pressed={activa}
              className={cn(
                "h-11 w-full rounded-lg border text-sm font-medium transition-colors hover:border-primary focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                activa
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card",
              )}
            >
              {formatearHora(hora)}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
