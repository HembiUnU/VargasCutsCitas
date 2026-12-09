// Pruebas de la validación del horario semanal. Ejecuta: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { validarHorario } from "./horario.ts";

test("horario válido, incluyendo horario partido", () => {
  assert.equal(
    validarHorario([
      { dia_semana: 1, hora_inicio: "10:00", hora_fin: "14:00" },
      { dia_semana: 1, hora_inicio: "15:00", hora_fin: "20:00" },
      { dia_semana: 2, hora_inicio: "10:00:00", hora_fin: "20:00:00" },
    ]),
    null,
  );
});

test("semana sin rangos (todo cerrado) es válida", () => {
  assert.equal(validarHorario([]), null);
});

test("cierre antes de la apertura", () => {
  assert.match(
    validarHorario([{ dia_semana: 3, hora_inicio: "20:00", hora_fin: "10:00" }]) ?? "",
    /miércoles/,
  );
});

test("rangos empalmados el mismo día", () => {
  assert.match(
    validarHorario([
      { dia_semana: 6, hora_inicio: "10:00", hora_fin: "15:00" },
      { dia_semana: 6, hora_inicio: "14:00", hora_fin: "20:00" },
    ]) ?? "",
    /empalman/,
  );
});

test("hora vacía", () => {
  assert.match(validarHorario([{ dia_semana: 0, hora_inicio: "", hora_fin: "10:00" }]) ?? "", /vacía/);
});
