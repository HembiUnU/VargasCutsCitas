// Pruebas del cálculo de horas libres. Ejecuta: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { calcularHorasLibres, estaEnRango, type EntradaDisponibilidad } from "./disponibilidad.ts";
import { aInstante, fechaCancun, formatearFechaCorta, horaCancun, sumarDias } from "./fechas.ts";
import { normalizarTelefono, validarTelefono } from "./validaciones.ts";

// Jueves 10 de diciembre de 2026
const FECHA = "2026-12-10";
const HORARIO_10_A_20 = [0, 1, 2, 3, 4, 5, 6].map((d) => ({
  dia_semana: d,
  hora_inicio: "10:00:00",
  hora_fin: "20:00:00",
}));

function entrada(cambios: Partial<EntradaDisponibilidad> = {}): EntradaDisponibilidad {
  return {
    fecha: FECHA,
    duracionMin: 30,
    horarios: HORARIO_10_A_20,
    ocupados: [],
    ahora: new Date("2026-12-01T12:00:00Z"),
    intervaloMin: 15,
    anticipacionMin: 30,
    ...cambios,
  };
}

const local = (hora: string) => aInstante(FECHA, hora).toISOString();

test("fechas: Cancún es UTC-5 y las conversiones son exactas", () => {
  assert.equal(aInstante("2026-12-10", "17:00").toISOString(), "2026-12-10T22:00:00.000Z");
  assert.equal(horaCancun(new Date("2026-12-10T22:00:00Z")), "17:00");
  // 02:00 UTC del 11 = 21:00 del 10 en Cancún
  assert.equal(fechaCancun(new Date("2026-12-11T02:00:00Z")), "2026-12-10");
  assert.equal(sumarDias("2026-12-31", 1), "2027-01-01");
  assert.equal(formatearFechaCorta("2026-12-10"), "Jueves 10 dic");
});

test("día completo libre: de 10:00 a 19:30 cada 15 min para 30 min", () => {
  const horas = calcularHorasLibres(entrada());
  assert.equal(horas[0], "10:00");
  assert.equal(horas.at(-1), "19:30");
  assert.equal(horas.length, 39); // 10:00 … 19:30
});

test("la cita completa debe caber antes del cierre", () => {
  const horas = calcularHorasLibres(entrada({ duracionMin: 45 }));
  assert.equal(horas.at(-1), "19:15");
  assert.ok(!horas.includes("19:30"));
});

test("una cita existente bloquea los inicios que se empalman", () => {
  const horas = calcularHorasLibres(
    entrada({ ocupados: [{ inicio: local("12:00"), fin: local("12:45") }] }),
  );
  // Con 30 min: 11:30 termina 12:00 (cabe justo); 11:45 chocaría.
  assert.ok(horas.includes("11:30"));
  assert.ok(!horas.includes("11:45"));
  assert.ok(!horas.includes("12:00"));
  assert.ok(!horas.includes("12:30"));
  assert.ok(horas.includes("12:45"));
});

test("los bloqueos funcionan igual (hora de comida)", () => {
  const horas = calcularHorasLibres(
    entrada({ ocupados: [{ inicio: local("14:00"), fin: local("15:00") }] }),
  );
  assert.ok(horas.includes("13:30"));
  assert.ok(!horas.includes("13:45"));
  assert.ok(!horas.includes("14:30"));
  assert.ok(horas.includes("15:00"));
});

test("varios rangos en un día (horario partido)", () => {
  const horarios = [
    { dia_semana: 4, hora_inicio: "10:00", hora_fin: "14:00" },
    { dia_semana: 4, hora_inicio: "15:00", hora_fin: "20:00" },
  ];
  const horas = calcularHorasLibres(entrada({ horarios }));
  assert.ok(horas.includes("13:30"));
  assert.ok(!horas.includes("13:45"));
  assert.ok(!horas.includes("14:30"));
  assert.ok(horas.includes("15:00"));
});

test("día cerrado (sin horario) no tiene horas", () => {
  const horarios = HORARIO_10_A_20.filter((h) => h.dia_semana !== 4); // sin jueves
  assert.deepEqual(calcularHorasLibres(entrada({ horarios })), []);
});

test("hoy: no ofrece horas pasadas ni dentro de la anticipación", () => {
  // Son las 13:05 en Cancún; con 30 min de anticipación, la primera es 13:45
  const horas = calcularHorasLibres(entrada({ ahora: aInstante(FECHA, "13:05") }));
  assert.equal(horas[0], "13:45");
});

test("bloqueo de varios días cubre todo el día", () => {
  const horas = calcularHorasLibres(
    entrada({
      ocupados: [{ inicio: aInstante("2026-12-09", "00:00"), fin: aInstante("2026-12-12", "00:00") }],
    }),
  );
  assert.deepEqual(horas, []);
});

test("rango de días permitido: hoy … hoy + 30", () => {
  assert.ok(estaEnRango("2026-12-08", "2026-12-08", 30));
  assert.ok(estaEnRango("2027-01-07", "2026-12-08", 30));
  assert.ok(!estaEnRango("2027-01-08", "2026-12-08", 30));
  assert.ok(!estaEnRango("2026-12-07", "2026-12-08", 30));
});

test("teléfono: 10 dígitos, acepta espacios y lada +52", () => {
  assert.equal(normalizarTelefono("998 123 4567"), "9981234567");
  assert.equal(normalizarTelefono("+52 998-123-4567"), "9981234567");
  assert.equal(validarTelefono("998123456"), "El teléfono debe tener 10 dígitos.");
  assert.equal(validarTelefono("9981234567"), null);
});
