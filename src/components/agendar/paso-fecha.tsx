"use client";

import { es } from "react-day-picker/locale";
import { Calendar } from "@/components/ui/calendar";
import { sumarDias } from "@/lib/fechas";

type Props = {
  /** Hoy en Cancún (YYYY-MM-DD). */
  hoy: string;
  diasMaximos: number;
  /** Días de la semana con horario (0 = domingo). */
  diasAbiertos: number[];
  /** Fechas sin lugar (cerradas, de vacaciones o llenas). */
  diasSinLugar: string[];
  seleccionada: string | null;
  onElegir: (fecha: string) => void;
};

// El calendario trabaja con fechas locales del navegador: solo usamos año/mes/día.
const aTexto = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const aFecha = (s: string) => {
  const [a, m, d] = s.split("-").map(Number);
  return new Date(a, m - 1, d);
};

export function PasoFecha({ hoy, diasMaximos, diasAbiertos, diasSinLugar, seleccionada, onElegir }: Props) {
  const maximo = sumarDias(hoy, diasMaximos);
  const sinLugar = new Set(diasSinLugar);
  const abiertos = new Set(diasAbiertos);

  const deshabilitado = (d: Date) => {
    const f = aTexto(d);
    return f < hoy || f > maximo || !abiertos.has(d.getDay()) || sinLugar.has(f);
  };

  return (
    <div className="flex flex-col items-center">
      <Calendar
        mode="single"
        locale={es}
        weekStartsOn={1}
        selected={seleccionada ? aFecha(seleccionada) : undefined}
        onSelect={(d) => d && onElegir(aTexto(d))}
        disabled={deshabilitado}
        startMonth={aFecha(hoy)}
        endMonth={aFecha(maximo)}
        defaultMonth={seleccionada ? aFecha(seleccionada) : aFecha(hoy)}
        showOutsideDays={false}
        className="rounded-xl border border-border bg-card p-3 [--cell-size:--spacing(10)] sm:[--cell-size:--spacing(11)]"
      />
      <p className="mt-4 text-center text-sm text-muted-foreground">
        Puedes agendar hasta {diasMaximos} días antes. Los días en gris no tienen lugar.
      </p>
    </div>
  );
}
