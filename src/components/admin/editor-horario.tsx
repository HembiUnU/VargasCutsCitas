"use client";

import { useState } from "react";
import { Loader2, Plus, X } from "lucide-react";
import { guardarHorario } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NOMBRES_DIA, ORDEN_SEMANA } from "@/lib/formato";
import { validarHorario, type RangoDia } from "@/lib/horario";
import type { Horario } from "@/types/db";
import { MensajeAccion, useAccion } from "./use-accion";

type Rango = { clave: number; inicio: string; fin: string };
type Semana = Record<number, Rango[]>;

let siguienteClave = 0;
const nuevoRango = (inicio: string, fin: string): Rango => ({ clave: siguienteClave++, inicio, fin });

function aSemana(horarios: Horario[]): Semana {
  const semana: Semana = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };
  for (const h of horarios) {
    semana[h.dia_semana].push(nuevoRango(h.hora_inicio.slice(0, 5), h.hora_fin.slice(0, 5)));
  }
  return semana;
}

/** Editor del horario semanal: varios rangos por día (para la hora de comida). */
export function EditorHorario({ horarios }: { horarios: Horario[] }) {
  const [semana, setSemana] = useState<Semana>(() => aSemana(horarios));
  const { pendiente, mensaje, ejecutar } = useAccion();
  const [errorLocal, setErrorLocal] = useState<string | null>(null);

  const actualizar = (dia: number, rangos: Rango[]) => setSemana((s) => ({ ...s, [dia]: rangos }));

  function guardar() {
    const rangos: RangoDia[] = Object.entries(semana).flatMap(([dia, lista]) =>
      lista.map((r) => ({ dia_semana: Number(dia), hora_inicio: r.inicio, hora_fin: r.fin })),
    );
    const error = validarHorario(rangos);
    setErrorLocal(error);
    if (!error) ejecutar(() => guardarHorario(rangos));
  }

  return (
    <div className="grid gap-3">
      {ORDEN_SEMANA.map((dia) => {
        const rangos = semana[dia];
        const abierto = rangos.length > 0;
        const ultimoFin = rangos.at(-1)?.fin ?? "10:00";

        return (
          <fieldset key={dia} className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center justify-between gap-3">
              <legend className="font-semibold">{NOMBRES_DIA[dia]}</legend>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={abierto}
                  onChange={(e) => actualizar(dia, e.target.checked ? [nuevoRango("10:00", "20:00")] : [])}
                  className="size-4 accent-primary"
                />
                {abierto ? "Abierto" : "Cerrado"}
              </label>
            </div>

            {abierto && (
              <ul className="mt-3 grid gap-2">
                {rangos.map((r, i) => (
                  <li key={r.clave} className="flex items-center gap-2">
                    <Input
                      type="time"
                      step={900}
                      value={r.inicio}
                      aria-label={`${NOMBRES_DIA[dia]}, rango ${i + 1}: abre`}
                      onChange={(e) => actualizar(dia, rangos.map((x) => (x.clave === r.clave ? { ...x, inicio: e.target.value } : x)))}
                      className="h-10 w-32"
                    />
                    <span className="text-muted-foreground">a</span>
                    <Input
                      type="time"
                      step={900}
                      value={r.fin}
                      aria-label={`${NOMBRES_DIA[dia]}, rango ${i + 1}: cierra`}
                      onChange={(e) => actualizar(dia, rangos.map((x) => (x.clave === r.clave ? { ...x, fin: e.target.value } : x)))}
                      className="h-10 w-32"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Quitar rango ${i + 1} del ${NOMBRES_DIA[dia]}`}
                      onClick={() => actualizar(dia, rangos.filter((x) => x.clave !== r.clave))}
                    >
                      <X className="size-4" />
                    </Button>
                  </li>
                ))}
                <li>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => actualizar(dia, [...rangos, nuevoRango(ultimoFin, "20:00")])}
                  >
                    <Plus className="size-3.5" aria-hidden />
                    Agregar rango (p. ej. después de comer)
                  </Button>
                </li>
              </ul>
            )}
          </fieldset>
        );
      })}

      <MensajeAccion mensaje={errorLocal ? { tipo: "error", texto: errorLocal } : mensaje} />

      <div className="sticky bottom-0 -mx-4 border-t border-border bg-background/95 px-4 py-3 backdrop-blur">
        <Button onClick={guardar} disabled={pendiente} className="h-11 w-full font-semibold sm:w-auto sm:px-8">
          {pendiente && <Loader2 className="size-4 animate-spin" aria-hidden />}
          Guardar horario
        </Button>
      </div>
    </div>
  );
}
