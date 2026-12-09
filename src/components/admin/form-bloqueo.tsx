"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { crearBloqueo } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { MensajeAccion, useAccion } from "./use-accion";

type Tipo = "horas" | "dias";

const MOTIVOS = ["Comida", "Vacaciones", "Imprevisto", "Día festivo"];

export function FormBloqueo({ hoy }: { hoy: string }) {
  const [tipo, setTipo] = useState<Tipo>("horas");
  const [fecha, setFecha] = useState(hoy);
  const [horaInicio, setHoraInicio] = useState("14:00");
  const [horaFin, setHoraFin] = useState("15:00");
  const [desde, setDesde] = useState(hoy);
  const [hasta, setHasta] = useState(hoy);
  const [motivo, setMotivo] = useState("");
  const { pendiente, mensaje, ejecutar } = useAccion();

  function guardar(e: React.FormEvent) {
    e.preventDefault();
    ejecutar(
      () =>
        crearBloqueo(
          tipo === "horas" ? { tipo, fecha, horaInicio, horaFin, motivo } : { tipo, desde, hasta, motivo },
        ),
      () => setMotivo(""),
    );
  }

  return (
    <form onSubmit={guardar} className="grid gap-4 rounded-xl border border-border bg-card p-4">
      <fieldset className="grid grid-cols-2 gap-1 rounded-lg border border-border p-1">
        <legend className="sr-only">Tipo de bloqueo</legend>
        {(
          [
            ["horas", "Unas horas"],
            ["dias", "Días completos"],
          ] as const
        ).map(([valor, texto]) => (
          <label
            key={valor}
            className={cn(
              "cursor-pointer rounded-md py-2 text-center text-sm has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
              tipo === valor ? "bg-primary text-primary-foreground" : "text-muted-foreground",
            )}
          >
            <input
              type="radio"
              name="tipo"
              value={valor}
              checked={tipo === valor}
              onChange={() => setTipo(valor)}
              className="sr-only"
            />
            {texto}
          </label>
        ))}
      </fieldset>

      {tipo === "horas" ? (
        <div className="grid gap-3 sm:grid-cols-3">
          <Campo id="b-fecha" etiqueta="Día">
            <Input id="b-fecha" type="date" min={hoy} value={fecha} onChange={(e) => setFecha(e.target.value)} required className="h-10" />
          </Campo>
          <Campo id="b-ini" etiqueta="Desde">
            <Input id="b-ini" type="time" step={900} value={horaInicio} onChange={(e) => setHoraInicio(e.target.value)} required className="h-10" />
          </Campo>
          <Campo id="b-fin" etiqueta="Hasta">
            <Input id="b-fin" type="time" step={900} value={horaFin} onChange={(e) => setHoraFin(e.target.value)} required className="h-10" />
          </Campo>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          <Campo id="b-desde" etiqueta="Desde el día">
            <Input id="b-desde" type="date" min={hoy} value={desde} onChange={(e) => { setDesde(e.target.value); if (e.target.value > hasta) setHasta(e.target.value); }} required className="h-10" />
          </Campo>
          <Campo id="b-hasta" etiqueta="Hasta el día (incluido)">
            <Input id="b-hasta" type="date" min={desde} value={hasta} onChange={(e) => setHasta(e.target.value)} required className="h-10" />
          </Campo>
        </div>
      )}

      <Campo id="b-motivo" etiqueta="Motivo (opcional)">
        <Input id="b-motivo" value={motivo} onChange={(e) => setMotivo(e.target.value)} maxLength={120} list="motivos" className="h-10" />
        <datalist id="motivos">
          {MOTIVOS.map((m) => (
            <option key={m} value={m} />
          ))}
        </datalist>
      </Campo>

      <MensajeAccion mensaje={mensaje} />

      <Button type="submit" disabled={pendiente} className="h-10 font-semibold">
        {pendiente && <Loader2 className="size-4 animate-spin" aria-hidden />}
        Bloquear
      </Button>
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
