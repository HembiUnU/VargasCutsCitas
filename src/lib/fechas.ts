/**
 * Fechas y horas en la zona de Cancún.
 *
 * Cancún usa UTC-5 todo el año (sin horario de verano), así que convertir
 * hora local ↔ UTC es exacto con un desfase fijo.
 *
 * Convenciones:
 *  - "fecha" = "YYYY-MM-DD" (día en Cancún)
 *  - "hora"  = "HH:MM" en 24 h (hora en Cancún)
 *  - Los instantes (Date / ISO) siempre están en UTC.
 *
 * Archivo sin dependencias: lo usan el servidor, el navegador y las pruebas.
 */

export const ZONA_HORARIA = "America/Cancun";
export const DESFASE_CANCUN = "-05:00";

const formatoFecha = new Intl.DateTimeFormat("en-CA", {
  timeZone: ZONA_HORARIA,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const formatoHora = new Intl.DateTimeFormat("en-GB", {
  timeZone: ZONA_HORARIA,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** Día (YYYY-MM-DD) en Cancún de un instante. */
export function fechaCancun(instante: Date): string {
  return formatoFecha.format(instante);
}

/** Hora (HH:MM) en Cancún de un instante. */
export function horaCancun(instante: Date): string {
  return formatoHora.format(instante);
}

/** Fecha + hora de Cancún → instante UTC. Acepta "HH:MM" o "HH:MM:SS". */
export function aInstante(fecha: string, hora: string): Date {
  return new Date(`${fecha}T${hora.slice(0, 5)}:00${DESFASE_CANCUN}`);
}

/** Inicio del día siguiente (00:00 en Cancún) como instante UTC. */
export function finDelDia(fecha: string): Date {
  return aInstante(sumarDias(fecha, 1), "00:00");
}

export function sumarDias(fecha: string, dias: number): string {
  const [a, m, d] = fecha.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1, d + dias)).toISOString().slice(0, 10);
}

/** 0 = domingo … 6 = sábado. */
export function diaSemana(fecha: string): number {
  const [a, m, d] = fecha.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1, d)).getUTCDay();
}

export function sumarMinutos(instante: Date, minutos: number): Date {
  return new Date(instante.getTime() + minutos * 60_000);
}

/** "HH:MM[:SS]" → minutos desde medianoche. */
export function aMinutos(hora: string): number {
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + m;
}

/** Minutos desde medianoche → "HH:MM". */
export function deMinutos(minutos: number): string {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function esFechaValida(fecha: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false;
  return sumarDias(fecha, 0) === fecha; // descarta 2026-02-30, etc.
}

export function esHoraValida(hora: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(hora);
}

// ---- Formato para mostrar ----

/** "13:30" → "1:30 pm" */
export function formatearHora(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const sufijo = h >= 12 ? "pm" : "am";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${sufijo}`;
}

const formatoFechaLarga = new Intl.DateTimeFormat("es-MX", {
  timeZone: "UTC",
  weekday: "long",
  day: "numeric",
  month: "long",
});

const formatoFechaCorta = new Intl.DateTimeFormat("es-MX", {
  timeZone: "UTC",
  weekday: "long",
  day: "numeric",
  month: "short",
});

function fechaComoUtc(fecha: string): Date {
  return new Date(`${fecha}T12:00:00Z`);
}

const capitalizar = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** "2026-12-10" → "Jueves 10 de diciembre" */
export function formatearFechaLarga(fecha: string): string {
  return capitalizar(formatoFechaLarga.format(fechaComoUtc(fecha)));
}

/** "2026-12-10" → "Jueves 10 dic" */
export function formatearFechaCorta(fecha: string): string {
  const partes = formatoFechaCorta.formatToParts(fechaComoUtc(fecha));
  const valor = (tipo: string) =>
    partes.find((p) => p.type === tipo)?.value.replace(".", "") ?? "";
  return capitalizar(`${valor("weekday")} ${valor("day")} ${valor("month")}`);
}
