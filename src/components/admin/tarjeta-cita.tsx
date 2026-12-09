"use client";

import { Phone, Undo2 } from "lucide-react";
import { cambiarEstadoCita } from "@/actions/admin";
import { IconoWhatsApp } from "@/components/publico/iconos-redes";
import { Button } from "@/components/ui/button";
import type { CitaAdmin } from "@/lib/datos/admin";
import { formatearHora } from "@/lib/fechas";
import { formatearPrecio } from "@/lib/formato";
import { cn } from "@/lib/utils";
import { formatearTelefono } from "@/lib/validaciones";
import type { EstadoCita } from "@/types/db";
import { EstadoCitaBadge } from "./estado-cita";
import { MensajeAccion, useAccion } from "./use-accion";

/** Una cita en la agenda del día, con sus acciones. */
export function TarjetaCita({ cita }: { cita: CitaAdmin }) {
  const { pendiente, mensaje, ejecutar } = useAccion();
  const cambiar = (estado: EstadoCita) => ejecutar(() => cambiarEstadoCita(cita.id, estado));

  function cancelar() {
    if (confirm(`¿Cancelar la cita de ${cita.clienteNombre} a las ${formatearHora(cita.horaInicio)}?`)) {
      cambiar("cancelada");
    }
  }

  const activa = cita.estado === "confirmada";

  return (
    <li
      className={cn(
        "rounded-xl border border-border bg-card p-4",
        !activa && "opacity-70",
        pendiente && "animate-pulse",
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-heading text-xl font-bold">
            {formatearHora(cita.horaInicio)}
            <span className="ml-1 font-sans text-sm font-normal text-muted-foreground">
              – {formatearHora(cita.horaFin)}
            </span>
          </p>
          <p className="mt-1 font-semibold">{cita.clienteNombre}</p>
          <p className="text-sm text-muted-foreground">
            {cita.servicio} · {formatearPrecio(cita.precio)}
          </p>
        </div>
        <EstadoCitaBadge estado={cita.estado} />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <a
          href={`tel:+52${cita.clienteTelefono}`}
          className="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 text-sm hover:border-primary"
        >
          <Phone className="size-3.5" aria-hidden />
          {formatearTelefono(cita.clienteTelefono)}
        </a>
        <a
          href={`https://wa.me/52${cita.clienteTelefono}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`WhatsApp de ${cita.clienteNombre}`}
          className="inline-flex items-center rounded-md border border-border p-1.5 hover:border-primary"
        >
          <IconoWhatsApp className="size-4" />
        </a>
      </div>

      <div className="mt-3 flex flex-wrap gap-2 border-t border-border pt-3">
        {activa ? (
          <>
            <Button size="sm" disabled={pendiente} onClick={() => cambiar("completada")}>
              Completada
            </Button>
            <Button size="sm" variant="outline" disabled={pendiente} onClick={() => cambiar("no_asistio")}>
              No asistió
            </Button>
            <Button size="sm" variant="destructive" disabled={pendiente} onClick={cancelar}>
              Cancelar
            </Button>
          </>
        ) : (
          <Button size="sm" variant="ghost" disabled={pendiente} onClick={() => cambiar("confirmada")}>
            <Undo2 className="size-3.5" aria-hidden />
            Volver a confirmada
          </Button>
        )}
      </div>

      <MensajeAccion mensaje={mensaje} className="mt-3" />
    </li>
  );
}
