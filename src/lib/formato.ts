/** Utilidades de formato para mostrar datos en la UI (es-MX). */

const moneda = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  maximumFractionDigits: 0,
});

export function formatearPrecio(precio: number): string {
  return moneda.format(precio);
}

export function formatearDuracion(minutos: number): string {
  if (minutos < 60) return `${minutos} min`;
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

export { formatearHora } from "./fechas";

/** Índice = dia_semana (0 = domingo). */
export const NOMBRES_DIA = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
] as const;

/** Orden de la semana para mostrar: lunes primero. */
export const ORDEN_SEMANA = [1, 2, 3, 4, 5, 6, 0] as const;
