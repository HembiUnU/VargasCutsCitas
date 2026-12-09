import { cn } from "@/lib/utils";
import type { EstadoCita } from "@/types/db";

const ESTILOS: Record<EstadoCita, { texto: string; clase: string }> = {
  confirmada: { texto: "Confirmada", clase: "bg-primary/15 text-primary" },
  completada: { texto: "Completada", clase: "bg-emerald-500/15 text-emerald-400" },
  no_asistio: { texto: "No asistió", clase: "bg-orange-500/15 text-orange-400" },
  cancelada: { texto: "Cancelada", clase: "bg-destructive/15 text-destructive" },
};

export function EstadoCitaBadge({ estado }: { estado: EstadoCita }) {
  const { texto, clase } = ESTILOS[estado];
  return (
    <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", clase)}>{texto}</span>
  );
}
