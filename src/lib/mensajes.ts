/**
 * Textos de los avisos de Telegram para el barbero.
 * Texto plano (sin Markdown) para no tener que escapar caracteres.
 * Funciones puras: ver mensajes.test.ts.
 */
import { formatearFechaCorta, formatearHora } from "./fechas.ts";
import { formatearTelefono } from "./validaciones.ts";

export type DatosAviso = {
  clienteNombre: string;
  clienteTelefono: string;
  servicio: string;
  precio: number;
  /** YYYY-MM-DD (Cancún) */
  fecha: string;
  /** HH:MM (Cancún) */
  hora: string;
};

const precio = (n: number) => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;

function cuerpo(d: DatosAviso): string {
  return [
    `👤 ${d.clienteNombre} · ${formatearTelefono(d.clienteTelefono)}`,
    `💈 ${d.servicio} (${precio(d.precio)})`,
    `📅 ${formatearFechaCorta(d.fecha)} · ${formatearHora(d.hora)}`,
  ].join("\n");
}

export function mensajeNuevaCita(d: DatosAviso): string {
  return `✂️ Nueva cita\n${cuerpo(d)}`;
}

export function mensajeCitaCancelada(d: DatosAviso): string {
  return `❌ Cita cancelada por el cliente\n${cuerpo(d)}`;
}

export type CitaResumen = Omit<DatosAviso, "fecha">;

export function mensajeResumenDia(fecha: string, citas: CitaResumen[]): string {
  const titulo = `📋 Citas de hoy · ${formatearFechaCorta(fecha)}`;
  if (citas.length === 0) return `${titulo}\nNo hay citas agendadas. ☕`;

  const total = citas.reduce((suma, c) => suma + c.precio, 0);
  const lineas = citas.map(
    (c) =>
      `• ${formatearHora(c.hora)} · ${c.servicio}\n   ${c.clienteNombre} · ${formatearTelefono(c.clienteTelefono)}`,
  );
  const plural = citas.length === 1 ? "cita" : "citas";
  return `${titulo}\n\n${lineas.join("\n")}\n\n${citas.length} ${plural} · ${precio(total)} estimado`;
}
