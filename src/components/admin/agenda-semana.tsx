import Link from "next/link";
import type { CitaAdmin } from "@/lib/datos/admin";
import { fechaCancun, formatearFechaCorta, formatearHora } from "@/lib/fechas";
import { cn } from "@/lib/utils";
import type { Bloqueo } from "@/types/db";
import { EstadoCitaBadge } from "./estado-cita";

type Props = { dias: string[]; hoy: string; citas: CitaAdmin[]; bloqueos: Bloqueo[] };

/** Vista semanal compacta. Cada día lleva a su vista detallada. */
export function AgendaSemana({ dias, hoy, citas, bloqueos }: Props) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
      {dias.map((dia) => {
        const delDia = citas.filter((c) => c.fecha === dia);
        const activas = delDia.filter((c) => c.estado === "confirmada" || c.estado === "completada");
        const bloqueado = bloqueos.some((b) => tocaElDia(b, dia));

        return (
          <li key={dia}>
            <Link
              href={`/admin?vista=dia&fecha=${dia}`}
              className={cn(
                "flex h-full flex-col rounded-xl border bg-card p-3 transition-colors hover:border-primary",
                dia === hoy ? "border-primary" : "border-border",
              )}
            >
              <span className="flex items-baseline justify-between gap-2">
                <span className="font-semibold">{formatearFechaCorta(dia)}</span>
                <span className="text-xs text-muted-foreground">{activas.length}</span>
              </span>
              {bloqueado && <span className="mt-1 text-xs text-muted-foreground">Con bloqueos</span>}
              <ul className="mt-2 grid gap-1.5">
                {delDia.length === 0 && <li className="text-xs text-muted-foreground">Sin citas</li>}
                {delDia.map((c) => (
                  <li
                    key={c.id}
                    className={cn("text-xs", c.estado === "cancelada" && "line-through opacity-50")}
                  >
                    <span className="font-medium">{formatearHora(c.horaInicio)}</span>{" "}
                    <span className="text-muted-foreground">{c.clienteNombre.split(" ")[0]}</span>
                    {c.estado !== "confirmada" && c.estado !== "cancelada" && (
                      <span className="ml-1 inline-block">
                        <EstadoCitaBadge estado={c.estado} />
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** ¿El bloqueo cubre parte del día (en hora de Cancún)? */
function tocaElDia(b: Bloqueo, dia: string): boolean {
  const desde = fechaCancun(new Date(b.inicio));
  const hasta = fechaCancun(new Date(new Date(b.fin).getTime() - 1)); // fin exclusivo
  return desde <= dia && hasta >= dia;
}
