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

export type GrupoHorario = {
  /** Días seguidos con el mismo horario, en orden de la semana (lunes primero). */
  dias: number[];
  /** Rangos ordenados ["HH:MM", "HH:MM"]; vacío = cerrado. */
  rangos: [string, string][];
};

const ORDEN = [1, 2, 3, 4, 5, 6, 0];

/**
 * Junta los días consecutivos que tienen exactamente el mismo horario,
 * para mostrar "Lunes a viernes" en lugar de cinco renglones iguales.
 */
export function agruparHorario(rangos: RangoDia[]): GrupoHorario[] {
  const grupos: GrupoHorario[] = [];
  let claveAnterior = "";
  for (const dia of ORDEN) {
    const delDia = rangos
      .filter((r) => r.dia_semana === dia)
      .map((r) => [r.hora_inicio.slice(0, 5), r.hora_fin.slice(0, 5)] as [string, string])
      .sort((a, b) => a[0].localeCompare(b[0]));
    const clave = JSON.stringify(delDia);
    const ultimo = grupos.at(-1);
    if (ultimo && clave === claveAnterior) ultimo.dias.push(dia);
    else grupos.push({ dias: [dia], rangos: delDia });
    claveAnterior = clave;
  }
  return grupos;
}
