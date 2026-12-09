/**
 * "Agregar a Google Calendar" y archivo .ics (Apple Calendar, Outlook, etc.).
 * Funciones puras: ver calendario.test.ts.
 */

export type EventoCalendario = {
  /** Identificador estable (se usa como UID del .ics). */
  id: string;
  titulo: string;
  descripcion: string;
  ubicacion: string;
  inicio: Date;
  fin: Date;
};

/** Date → "20261210T220000Z" (formato UTC de iCalendar y Google). */
function formatoUtc(d: Date): string {
  return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

export function urlGoogleCalendar(e: EventoCalendario): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: e.titulo,
    dates: `${formatoUtc(e.inicio)}/${formatoUtc(e.fin)}`,
    details: e.descripcion,
    location: e.ubicacion,
    ctz: "America/Cancun",
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

/** Escapa texto según RFC 5545. */
function escapar(texto: string): string {
  return texto
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/([,;])/g, "\\$1");
}

/** Corta líneas de más de 75 bytes (RFC 5545 §3.1). */
function plegar(linea: string): string {
  const bytes = new TextEncoder();
  if (bytes.encode(linea).length <= 75) return linea;

  const partes: string[] = [];
  let actual = "";
  for (const caracter of linea) {
    const limite = partes.length === 0 ? 75 : 74; // las continuaciones llevan un espacio
    if (bytes.encode(actual + caracter).length > limite) {
      partes.push(actual);
      actual = "";
    }
    actual += caracter;
  }
  partes.push(actual);
  return partes.join("\r\n ");
}

export function generarIcs(e: EventoCalendario, ahora = new Date()): string {
  const lineas = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Vargas Cuts//Citas//ES",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${e.id}@vargascuts`,
    `DTSTAMP:${formatoUtc(ahora)}`,
    `DTSTART:${formatoUtc(e.inicio)}`,
    `DTEND:${formatoUtc(e.fin)}`,
    `SUMMARY:${escapar(e.titulo)}`,
    `DESCRIPTION:${escapar(e.descripcion)}`,
    `LOCATION:${escapar(e.ubicacion)}`,
    "STATUS:CONFIRMED",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "DESCRIPTION:Recordatorio de tu cita",
    "TRIGGER:-PT1H",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lineas.map(plegar).join("\r\n") + "\r\n";
}
