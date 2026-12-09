"use client";

import { Trash2 } from "lucide-react";
import { eliminarBloqueo } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import { fechaCancun, formatearFechaCorta, formatearHora, horaCancun } from "@/lib/fechas";
import type { Bloqueo } from "@/types/db";
import { MensajeAccion, useAccion } from "./use-accion";

export function ListaBloqueos({ bloqueos }: { bloqueos: Bloqueo[] }) {
  if (bloqueos.length === 0) {
    return <p className="text-sm text-muted-foreground">No hay bloqueos próximos.</p>;
  }
  return (
    <ul className="grid gap-2">
      {bloqueos.map((b) => (
        <FilaBloqueo key={b.id} bloqueo={b} />
      ))}
    </ul>
  );
}

function FilaBloqueo({ bloqueo }: { bloqueo: Bloqueo }) {
  const { pendiente, mensaje, ejecutar } = useAccion();

  function eliminar() {
    if (confirm("¿Eliminar este bloqueo? Esas horas volverán a estar disponibles.")) {
      ejecutar(() => eliminarBloqueo(bloqueo.id));
    }
  }

  return (
    <li className="rounded-lg border border-border bg-card px-4 py-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium">{describir(bloqueo)}</p>
          {bloqueo.motivo && <p className="text-xs text-muted-foreground">{bloqueo.motivo}</p>}
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={eliminar}
          disabled={pendiente}
          aria-label="Eliminar bloqueo"
        >
          <Trash2 className="size-4" />
        </Button>
      </div>
      <MensajeAccion mensaje={mensaje} className="mt-2" />
    </li>
  );
}

/** "Jueves 24 dic · 2:00 pm – 3:00 pm" o "Jueves 24 dic – Viernes 25 dic (días completos)". */
function describir(b: Bloqueo): string {
  const inicio = new Date(b.inicio);
  const fin = new Date(b.fin);
  const ultimoInstante = new Date(fin.getTime() - 1);
  const diaIni = fechaCancun(inicio);
  const diaFin = fechaCancun(ultimoInstante);
  const diasCompletos = horaCancun(inicio) === "00:00" && horaCancun(fin) === "00:00";

  if (diasCompletos) {
    return diaIni === diaFin
      ? `${formatearFechaCorta(diaIni)} (todo el día)`
      : `${formatearFechaCorta(diaIni)} – ${formatearFechaCorta(diaFin)} (días completos)`;
  }
  if (diaIni === diaFin) {
    return `${formatearFechaCorta(diaIni)} · ${formatearHora(horaCancun(inicio))} – ${formatearHora(horaCancun(fin))}`;
  }
  return `${formatearFechaCorta(diaIni)} ${formatearHora(horaCancun(inicio))} – ${formatearFechaCorta(diaFin)} ${formatearHora(horaCancun(fin))}`;
}
