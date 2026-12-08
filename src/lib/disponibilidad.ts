/**
 * Cálculo de horarios libres.
 *
 *   horas libres = horario laboral del día − bloqueos − citas confirmadas
 *
 * Se ofrecen inicios cada `intervaloMin` minutos (contados desde el inicio de
 * cada rango del horario) y solo si la cita COMPLETA cabe dentro del rango y
 * no choca con nada ocupado.
 *
 * Función pura (sin base de datos): fácil de probar. Ver disponibilidad.test.ts.
 */
import {
  aInstante,
  aMinutos,
  deMinutos,
  diaSemana,
  sumarDias,
  sumarMinutos,
} from "./fechas.ts";

export type RangoHorario = { dia_semana: number; hora_inicio: string; hora_fin: string };
export type Ocupado = { inicio: string | Date; fin: string | Date };

export type EntradaDisponibilidad = {
  /** Día en Cancún, "YYYY-MM-DD". */
  fecha: string;
  duracionMin: number;
  horarios: RangoHorario[];
  /** Bloqueos y citas confirmadas que tocan ese día. */
  ocupados: Ocupado[];
  ahora: Date;
  intervaloMin: number;
  /** No ofrecer horas que empiecen antes de ahora + anticipación. */
  anticipacionMin: number;
};

/** Devuelve las horas de inicio libres ("HH:MM", hora de Cancún), ordenadas. */
export function calcularHorasLibres(e: EntradaDisponibilidad): string[] {
  const dia = diaSemana(e.fecha);
  const limite = sumarMinutos(e.ahora, e.anticipacionMin).getTime();
  const ocupados = e.ocupados.map((o) => ({
    inicio: new Date(o.inicio).getTime(),
    fin: new Date(o.fin).getTime(),
  }));

  const libres = new Set<string>();

  for (const rango of e.horarios.filter((h) => h.dia_semana === dia)) {
    const desde = aMinutos(rango.hora_inicio);
    const hasta = aMinutos(rango.hora_fin);

    for (let min = desde; min + e.duracionMin <= hasta; min += e.intervaloMin) {
      const hora = deMinutos(min);
      const inicio = aInstante(e.fecha, hora).getTime();
      const fin = inicio + e.duracionMin * 60_000;

      if (inicio < limite) continue;
      const choca = ocupados.some((o) => o.inicio < fin && o.fin > inicio);
      if (!choca) libres.add(hora);
    }
  }

  return [...libres].sort();
}

/** ¿La fecha está entre hoy y hoy + diasMaximos (inclusive)? */
export function estaEnRango(fecha: string, hoy: string, diasMaximos: number): boolean {
  return fecha >= hoy && fecha <= sumarDias(hoy, diasMaximos);
}

/** Lista de fechas desde `hoy` hasta `hoy + diasMaximos`. */
export function fechasDelRango(hoy: string, diasMaximos: number): string[] {
  return Array.from({ length: diasMaximos + 1 }, (_, i) => sumarDias(hoy, i));
}
