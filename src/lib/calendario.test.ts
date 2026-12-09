// Pruebas de Google Calendar, .ics y la regla de cancelación. Ejecuta: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { generarIcs, urlGoogleCalendar, type EventoCalendario } from "./calendario.ts";
import { puedeCancelar } from "./cancelacion.ts";

const EVENTO: EventoCalendario = {
  id: "abc-123",
  titulo: "Fade / Corte clásico · Vargas Cuts",
  descripcion: "Precio: $170\nVer o cancelar: https://ejemplo.com/cita/xyz",
  ubicacion: "Av. Tulum 123, SM 5; Cancún",
  inicio: new Date("2026-12-10T22:00:00Z"), // 5:00 pm Cancún
  fin: new Date("2026-12-10T22:45:00Z"),
};

test("Google Calendar: fechas en UTC y textos codificados", () => {
  const url = new URL(urlGoogleCalendar(EVENTO));
  assert.equal(url.hostname, "calendar.google.com");
  assert.equal(url.searchParams.get("dates"), "20261210T220000Z/20261210T224500Z");
  assert.equal(url.searchParams.get("text"), EVENTO.titulo);
  assert.equal(url.searchParams.get("location"), EVENTO.ubicacion);
});

test(".ics: estructura válida, CRLF y caracteres escapados", () => {
  const ics = generarIcs(EVENTO, new Date("2026-12-01T00:00:00Z"));
  assert.ok(ics.startsWith("BEGIN:VCALENDAR\r\n"));
  assert.ok(ics.endsWith("END:VCALENDAR\r\n"));
  assert.ok(ics.includes("DTSTART:20261210T220000Z\r\n"));
  assert.ok(ics.includes("DTEND:20261210T224500Z\r\n"));
  assert.ok(ics.includes("UID:abc-123@vargascuts\r\n"));
  assert.ok(ics.includes("LOCATION:Av. Tulum 123\\, SM 5\\; Cancún\r\n"));
  assert.ok(ics.includes("DESCRIPTION:Precio: $170\\nVer o cancelar:"));
  assert.ok(!/[^\r]\n/.test(ics), "todas las líneas terminan en CRLF");
});

test(".ics: ninguna línea supera 75 bytes", () => {
  const largo = { ...EVENTO, descripcion: "ñ".repeat(200) };
  const lineas = generarIcs(largo).split("\r\n");
  for (const l of lineas) assert.ok(new TextEncoder().encode(l).length <= 75, l);
});

test("cancelación: solo si faltan más de 2 horas", () => {
  const inicio = "2026-12-10T22:00:00Z";
  assert.ok(puedeCancelar(inicio, new Date("2026-12-10T19:59:00Z"), 2));
  assert.ok(!puedeCancelar(inicio, new Date("2026-12-10T20:00:00Z"), 2));
  assert.ok(!puedeCancelar(inicio, new Date("2026-12-10T23:00:00Z"), 2));
});
