"use client";

import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { crearCita, type ResultadoCrearCita } from "@/actions/citas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { validarNombre, validarTelefono } from "@/lib/validaciones";
import type { Servicio } from "@/types/db";
import { ResumenCita } from "./resumen-cita";

type Props = {
  servicio: Servicio;
  fecha: string;
  hora: string;
  /** El horario se ocupó mientras el cliente llenaba sus datos. */
  onHorarioOcupado: (mensaje: string) => void;
};

type Errores = { nombre?: string; telefono?: string; general?: string };

export function PasoDatos({ servicio, fecha, hora, onHorarioOcupado }: Props) {
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [errores, setErrores] = useState<Errores>({});
  const [enviando, startTransition] = useTransition();

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    const locales = {
      nombre: validarNombre(nombre) ?? undefined,
      telefono: validarTelefono(telefono) ?? undefined,
    };
    setErrores(locales);
    if (locales.nombre || locales.telefono) return;

    startTransition(async () => {
      // Si todo sale bien, la acción redirige a la confirmación.
      const r: ResultadoCrearCita | undefined = await crearCita({
        servicioId: servicio.id,
        fecha,
        hora,
        nombre,
        telefono,
      });
      if (!r) return;
      if (r.horarioOcupado) return onHorarioOcupado(r.error);
      setErrores({ ...r.campos, general: r.campos ? undefined : r.error });
    });
  }

  return (
    <form onSubmit={enviar} noValidate className="grid gap-6">
      <ResumenCita servicio={servicio.nombre} fecha={fecha} hora={hora} precio={servicio.precio} />

      <div className="grid gap-2">
        <Label htmlFor="nombre">Nombre</Label>
        <Input
          id="nombre"
          name="nombre"
          autoComplete="name"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          aria-invalid={Boolean(errores.nombre)}
          aria-describedby={errores.nombre ? "error-nombre" : undefined}
          className="h-11"
          maxLength={80}
          required
        />
        {errores.nombre && (
          <p id="error-nombre" className="text-sm text-destructive">
            {errores.nombre}
          </p>
        )}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="telefono">Teléfono (10 dígitos)</Label>
        <Input
          id="telefono"
          name="telefono"
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          placeholder="998 123 4567"
          value={telefono}
          onChange={(e) => setTelefono(e.target.value)}
          aria-invalid={Boolean(errores.telefono)}
          aria-describedby={errores.telefono ? "error-telefono" : "ayuda-telefono"}
          className="h-11"
          maxLength={16}
          required
        />
        {errores.telefono ? (
          <p id="error-telefono" className="text-sm text-destructive">
            {errores.telefono}
          </p>
        ) : (
          <p id="ayuda-telefono" className="text-xs text-muted-foreground">
            Solo lo usa el barbero si necesita contactarte.
          </p>
        )}
      </div>

      {errores.general && (
        <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          {errores.general}
        </p>
      )}

      <Button type="submit" disabled={enviando} className="h-12 text-base font-semibold">
        {enviando ? (
          <>
            <Loader2 className="size-5 animate-spin" aria-hidden /> Confirmando…
          </>
        ) : (
          "Confirmar cita"
        )}
      </Button>
    </form>
  );
}
