"use client";

import { useState, useTransition } from "react";
import type { Resultado } from "@/actions/admin";
import { cn } from "@/lib/utils";

type Mensaje = { tipo: "ok" | "error"; texto: string } | null;

/** Ejecuta una acción del panel mostrando "cargando" y el resultado. */
export function useAccion() {
  const [pendiente, startTransition] = useTransition();
  const [mensaje, setMensaje] = useState<Mensaje>(null);

  function ejecutar(accion: () => Promise<Resultado>, alTerminar?: () => void) {
    setMensaje(null);
    startTransition(async () => {
      const r = await accion();
      if (r.ok) {
        if (r.aviso) setMensaje({ tipo: "ok", texto: r.aviso });
        alTerminar?.();
      } else {
        setMensaje({ tipo: "error", texto: r.error });
      }
    });
  }

  return { pendiente, mensaje, ejecutar, limpiar: () => setMensaje(null) };
}

export function MensajeAccion({ mensaje, className }: { mensaje: Mensaje; className?: string }) {
  if (!mensaje) return null;
  return (
    <p
      role={mensaje.tipo === "error" ? "alert" : "status"}
      className={cn(
        "rounded-lg border p-2.5 text-sm",
        mensaje.tipo === "error"
          ? "border-destructive/40 bg-destructive/10 text-destructive"
          : "border-primary/40 bg-primary/10",
        className,
      )}
    >
      {mensaje.texto}
    </p>
  );
}
