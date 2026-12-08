import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const PASOS = ["Servicio", "Día", "Hora", "Tus datos"];

/** Indicador de pasos del asistente (1 a 4). */
export function Progreso({ paso }: { paso: number }) {
  return (
    <ol className="mb-8 grid grid-cols-4 gap-2" aria-label="Pasos para agendar">
      {PASOS.map((nombre, i) => {
        const numero = i + 1;
        const hecho = numero < paso;
        const actual = numero === paso;
        return (
          <li
            key={nombre}
            aria-current={actual ? "step" : undefined}
            className="flex flex-col items-center gap-1.5 text-center"
          >
            <span
              className={cn(
                "flex size-8 items-center justify-center rounded-full border text-sm font-semibold",
                hecho && "border-primary bg-primary text-primary-foreground",
                actual && "border-primary text-primary",
                !hecho && !actual && "border-border text-muted-foreground",
              )}
            >
              {hecho ? <Check className="size-4" aria-hidden /> : numero}
            </span>
            <span className={cn("text-xs", actual ? "text-foreground" : "text-muted-foreground")}>
              {nombre}
              {hecho && <span className="sr-only"> (completado)</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
