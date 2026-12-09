/** Validación del horario semanal. Sin dependencias (navegador, servidor y pruebas). */
import { aMinutos, esHoraValida } from "./fechas.ts";

export type RangoDia = { dia_semana: number; hora_inicio: string; hora_fin: string };

const NOMBRES = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

/** Devuelve el primer error encontrado, o null si todo está bien. */
export function validarHorario(rangos: RangoDia[]): string | null {
  for (const r of rangos) {
    const dia = NOMBRES[r.dia_semana];
    if (dia === undefined) return "Día inválido.";
    const ini = r.hora_inicio.slice(0, 5);
    const fin = r.hora_fin.slice(0, 5);
    if (!esHoraValida(ini) || !esHoraValida(fin)) return `Hay una hora vacía o inválida el ${dia}.`;
    if (aMinutos(fin) <= aMinutos(ini)) return `El ${dia}, la hora de cierre debe ser después de la de apertura.`;
  }

  for (let d = 0; d < 7; d++) {
    const delDia = rangos
      .filter((r) => r.dia_semana === d)
      .map((r) => [aMinutos(r.hora_inicio), aMinutos(r.hora_fin)])
      .sort((a, b) => a[0] - b[0]);
    for (let i = 1; i < delDia.length; i++) {
      if (delDia[i][0] < delDia[i - 1][1]) return `El ${NOMBRES[d]} tiene rangos que se empalman.`;
    }
  }
  return null;
}
