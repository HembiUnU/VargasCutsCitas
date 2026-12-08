import "server-only";
import { REGLAS_AGENDA } from "@/config/negocio";
import { calcularHorasLibres, fechasDelRango, type Ocupado } from "@/lib/disponibilidad";
import { aInstante, fechaCancun, finDelDia } from "@/lib/fechas";
import { crearClienteAdmin } from "@/lib/supabase/admin";
import { getHorarios } from "./publico";

/**
 * Consultas privadas de la agenda (bloqueos y citas). Usan la service role
 * porque el público no tiene acceso a esas tablas; solo devuelven rangos de
 * tiempo, nunca datos de clientes.
 */
export async function getOcupados(desde: Date, hasta: Date): Promise<Ocupado[]> {
  const supabase = crearClienteAdmin();
  const [bloqueos, citas] = await Promise.all([
    supabase
      .from("bloqueos")
      .select("inicio, fin")
      .lt("inicio", hasta.toISOString())
      .gt("fin", desde.toISOString()),
    supabase
      .from("citas")
      .select("inicio, fin")
      .eq("estado", "confirmada")
      .lt("inicio", hasta.toISOString())
      .gt("fin", desde.toISOString()),
  ]);

  if (bloqueos.error) throw new Error(`Error al leer bloqueos: ${bloqueos.error.message}`);
  if (citas.error) throw new Error(`Error al leer citas: ${citas.error.message}`);
  return [...bloqueos.data, ...citas.data];
}

/** Horas libres de un día para un servicio de cierta duración. */
export async function getHorasLibres(fecha: string, duracionMin: number): Promise<string[]> {
  const [horarios, ocupados] = await Promise.all([
    getHorarios(),
    getOcupados(aInstante(fecha, "00:00"), finDelDia(fecha)),
  ]);

  return calcularHorasLibres({
    fecha,
    duracionMin,
    horarios,
    ocupados,
    ahora: new Date(),
    intervaloMin: REGLAS_AGENDA.intervaloMin,
    anticipacionMin: REGLAS_AGENDA.anticipacionMinutos,
  });
}

/**
 * Fechas del rango (hoy … hoy + diasMaximos) en las que no cabe ni el turno
 * más corto: días cerrados, de vacaciones o completamente llenos.
 * El calendario las muestra deshabilitadas.
 */
export async function getDiasSinLugar(): Promise<{ hoy: string; dias: string[] }> {
  const ahora = new Date();
  const hoy = fechaCancun(ahora);
  const fechas = fechasDelRango(hoy, REGLAS_AGENDA.diasMaximos);

  const [horarios, ocupados] = await Promise.all([
    getHorarios(),
    getOcupados(aInstante(hoy, "00:00"), finDelDia(fechas.at(-1)!)),
  ]);

  const dias = fechas.filter(
    (fecha) =>
      calcularHorasLibres({
        fecha,
        duracionMin: REGLAS_AGENDA.intervaloMin,
        horarios,
        ocupados,
        ahora,
        intervaloMin: REGLAS_AGENDA.intervaloMin,
        anticipacionMin: REGLAS_AGENDA.anticipacionMinutos,
      }).length === 0,
  );

  return { hoy, dias };
}
