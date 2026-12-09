import Link from "next/link";
import { Ban } from "lucide-react";
import type { CitaAdmin } from "@/lib/datos/admin";
import { fechaCancun, formatearHora, horaCancun } from "@/lib/fechas";
import { formatearPrecio } from "@/lib/formato";
import type { Bloqueo } from "@/types/db";
import { TarjetaCita } from "./tarjeta-cita";

type Props = { fecha: string; citas: CitaAdmin[]; bloqueos: Bloqueo[] };

export function AgendaDia({ fecha, citas, bloqueos }: Props) {
  const confirmadas = citas.filter((c) => c.estado !== "cancelada" && c.estado !== "no_asistio");
  const total = confirmadas.reduce((suma, c) => suma + c.precio, 0);

  return (
    <div className="grid gap-4">
      <p className="text-sm text-muted-foreground">
        {confirmadas.length} cita(s) · {formatearPrecio(total)} estimado
      </p>

      {bloqueos.length > 0 && (
        <ul className="grid gap-2">
          {bloqueos.map((b) => (
            <li
              key={b.id}
              className="flex items-center gap-2 rounded-lg border border-dashed border-border px-3 py-2 text-sm text-muted-foreground"
            >
              <Ban className="size-4 shrink-0" aria-hidden />
              <span>
                Bloqueado {rangoDelDia(b, fecha)}
                {b.motivo && ` · ${b.motivo}`}
              </span>
            </li>
          ))}
        </ul>
      )}

      {citas.length === 0 ? (
        <div className="rounded-xl border border-border py-12 text-center text-muted-foreground">
          <p>No hay citas este día.</p>
          <Link href="/admin/bloqueos" className="mt-2 inline-block text-sm text-primary underline">
            Bloquear horario
          </Link>
        </div>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {citas.map((c) => (
            <TarjetaCita key={c.id} cita={c} />
          ))}
        </ul>
      )}
    </div>
  );
}

/** "14:00 – 15:00", o "todo el día" si el bloqueo cubre la fecha completa. */
function rangoDelDia(b: Bloqueo, fecha: string): string {
  const inicio = new Date(b.inicio);
  const fin = new Date(b.fin);
  const empiezaAntes = fechaCancun(inicio) < fecha;
  const terminaDespues = fechaCancun(fin) > fecha;
  const desde = empiezaAntes ? null : horaCancun(inicio);
  const hasta = terminaDespues ? null : horaCancun(fin);
  if (!desde && !hasta) return "todo el día";
  return `${desde ? formatearHora(desde) : "inicio del día"} – ${hasta ? formatearHora(hasta) : "fin del día"}`;
}
