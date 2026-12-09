"use client";

import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { eliminarServicio, guardarServicio } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { Servicio } from "@/types/db";
import { MensajeAccion, useAccion } from "./use-accion";

type Props = {
  /** Sin servicio = formulario para crear uno nuevo. */
  servicio?: Servicio;
  ordenSugerido?: number;
};

export function FormServicio({ servicio, ordenSugerido = 0 }: Props) {
  const nuevo = !servicio;
  const [nombre, setNombre] = useState(servicio?.nombre ?? "");
  const [descripcion, setDescripcion] = useState(servicio?.descripcion ?? "");
  const [precio, setPrecio] = useState(String(servicio?.precio ?? ""));
  const [duracion, setDuracion] = useState(String(servicio?.duracion_min ?? 30));
  const [orden, setOrden] = useState(String(servicio?.orden ?? ordenSugerido));
  const [activo, setActivo] = useState(servicio?.activo ?? true);
  const { pendiente, mensaje, ejecutar } = useAccion();
  const id = servicio?.id ?? "nuevo";

  function guardar(e: React.FormEvent) {
    e.preventDefault();
    ejecutar(
      () =>
        guardarServicio({
          id: servicio?.id,
          nombre,
          descripcion,
          precio: Number(precio),
          duracion_min: Number(duracion),
          orden: Number(orden),
          activo,
        }),
      () => {
        if (nuevo) {
          setNombre("");
          setDescripcion("");
          setPrecio("");
        }
      },
    );
  }

  function eliminar() {
    if (servicio && confirm(`¿Eliminar "${servicio.nombre}"? Si ya tiene citas, mejor desactívalo.`)) {
      ejecutar(() => eliminarServicio(servicio.id));
    }
  }

  return (
    <form
      onSubmit={guardar}
      className={cn("grid gap-3 rounded-xl border bg-card p-4", nuevo ? "border-dashed border-primary/50" : "border-border", !activo && !nuevo && "opacity-75")}
    >
      <div className="grid gap-3 sm:grid-cols-[1fr_7rem_7rem]">
        <Campo id={`${id}-nombre`} etiqueta="Nombre">
          <Input id={`${id}-nombre`} value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={80} required className="h-10" />
        </Campo>
        <Campo id={`${id}-precio`} etiqueta="Precio ($)">
          <Input id={`${id}-precio`} type="number" inputMode="decimal" min={0} step="1" value={precio} onChange={(e) => setPrecio(e.target.value)} required className="h-10" />
        </Campo>
        <Campo id={`${id}-duracion`} etiqueta="Duración (min)">
          <Input id={`${id}-duracion`} type="number" inputMode="numeric" min={5} max={480} step={5} value={duracion} onChange={(e) => setDuracion(e.target.value)} required className="h-10" />
        </Campo>
      </div>

      <Campo id={`${id}-desc`} etiqueta="Descripción (opcional)">
        <Input id={`${id}-desc`} value={descripcion} onChange={(e) => setDescripcion(e.target.value)} maxLength={300} className="h-10" />
      </Campo>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-end gap-4">
          <Campo id={`${id}-orden`} etiqueta="Orden">
            <Input id={`${id}-orden`} type="number" step={1} value={orden} onChange={(e) => setOrden(e.target.value)} className="h-10 w-20" />
          </Campo>
          <label className="flex h-10 items-center gap-2 text-sm">
            <input type="checkbox" checked={activo} onChange={(e) => setActivo(e.target.checked)} className="size-4 accent-primary" />
            Visible para clientes
          </label>
        </div>
        <div className="flex gap-2">
          {!nuevo && (
            <Button type="button" variant="ghost" size="icon" onClick={eliminar} disabled={pendiente} aria-label={`Eliminar ${servicio.nombre}`}>
              <Trash2 className="size-4" />
            </Button>
          )}
          <Button type="submit" disabled={pendiente} className="h-10 px-4">
            {pendiente && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {nuevo ? "Agregar servicio" : "Guardar"}
          </Button>
        </div>
      </div>

      <MensajeAccion mensaje={mensaje} />
    </form>
  );
}

function Campo({ id, etiqueta, children }: { id: string; etiqueta: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{etiqueta}</Label>
      {children}
    </div>
  );
}
