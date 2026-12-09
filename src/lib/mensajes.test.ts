// Pruebas de los avisos de Telegram. Ejecuta: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { mensajeCitaCancelada, mensajeNuevaCita, mensajeResumenDia } from "./mensajes.ts";

const DATOS = {
  clienteNombre: "Juan Pérez",
  clienteTelefono: "9981234567",
  servicio: "Fade / Corte clásico",
  precio: 170,
  fecha: "2026-12-10",
  hora: "17:00",
};

test("aviso de nueva cita con el formato acordado", () => {
  assert.equal(
    mensajeNuevaCita(DATOS),
    [
      "✂️ Nueva cita",
      "👤 Juan Pérez · 998 123 4567",
      "💈 Fade / Corte clásico ($170)",
      "📅 Jueves 10 dic · 5:00 pm",
    ].join("\n"),
  );
});

test("aviso de cancelación", () => {
  const m = mensajeCitaCancelada(DATOS);
  assert.ok(m.startsWith("❌ Cita cancelada"));
  assert.ok(m.includes("📅 Jueves 10 dic · 5:00 pm"));
});

test("resumen del día con citas y sin citas", () => {
  const conCitas = mensajeResumenDia("2026-12-10", [
    { ...DATOS, hora: "10:00", precio: 135, servicio: "Corte básico" },
    { ...DATOS, hora: "17:00" },
  ]);
  assert.ok(conCitas.startsWith("📋 Citas de hoy · Jueves 10 dic"));
  assert.ok(conCitas.includes("• 10:00 am · Corte básico"));
  assert.ok(conCitas.includes("2 citas · $305 estimado"));

  assert.ok(mensajeResumenDia("2026-12-10", []).includes("No hay citas agendadas"));
});
