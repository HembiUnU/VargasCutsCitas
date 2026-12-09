import "server-only";
import type { SesionAdmin } from "@/lib/auth";
import { fechaCancun, horaCancun } from "@/lib/fechas";
import type { Bloqueo, EstadoCita, Horario, Servicio } from "@/types/db";

/**
 * Lecturas del panel. Usan el cliente con la sesión del barbero, así que las
 * políticas RLS (es_admin) se aplican también aquí.
 */

export type CitaAdmin = {
  id: string;
  servicio: string;
  precio: number;
  clienteNombre: string;
  clienteTelefono: string;
  estado: EstadoCita;
  inicio: string;
  fin: string;
  /** Día y horas en Cancún */
  fecha: string;
  horaInicio: string;
  horaFin: string;
};

export async function getCitasRango(
  { supabase }: SesionAdmin,
  desde: Date,
  hasta: Date,
): Promise<CitaAdmin[]> {
  const { data, error } = await supabase
    .from("citas")
    .select("id, precio, cliente_nombre, cliente_telefono, estado, inicio, fin, servicio:servicios(nombre)")
    .gte("inicio", desde.toISOString())
    .lt("inicio", hasta.toISOString())
    .order("inicio");
  if (error) throw new Error(`Error al leer citas: ${error.message}`);

  return data.map((c) => ({
    id: c.id,
    servicio: c.servicio?.nombre ?? "Servicio",
    precio: c.precio,
    clienteNombre: c.cliente_nombre,
    clienteTelefono: c.cliente_telefono,
    estado: c.estado,
    inicio: c.inicio,
    fin: c.fin,
    fecha: fechaCancun(new Date(c.inicio)),
    horaInicio: horaCancun(new Date(c.inicio)),
    horaFin: horaCancun(new Date(c.fin)),
  }));
}

/** Bloqueos que se cruzan con el rango [desde, hasta). */
export async function getBloqueosRango(
  { supabase }: SesionAdmin,
  desde: Date,
  hasta: Date,
): Promise<Bloqueo[]> {
  const { data, error } = await supabase
    .from("bloqueos")
    .select("*")
    .lt("inicio", hasta.toISOString())
    .gt("fin", desde.toISOString())
    .order("inicio");
  if (error) throw new Error(`Error al leer bloqueos: ${error.message}`);
  return data;
}

export async function getBloqueosVigentes(sesion: SesionAdmin): Promise<Bloqueo[]> {
  const { data, error } = await sesion.supabase
    .from("bloqueos")
    .select("*")
    .gt("fin", new Date().toISOString())
    .order("inicio");
  if (error) throw new Error(`Error al leer bloqueos: ${error.message}`);
  return data;
}

/** Todos los servicios, incluidos los inactivos. */
export async function getTodosServicios({ supabase }: SesionAdmin): Promise<Servicio[]> {
  const { data, error } = await supabase.from("servicios").select("*").order("orden").order("nombre");
  if (error) throw new Error(`Error al leer servicios: ${error.message}`);
  return data;
}

export async function getHorarioSemanal({ supabase }: SesionAdmin): Promise<Horario[]> {
  const { data, error } = await supabase
    .from("horarios")
    .select("*")
    .order("dia_semana")
    .order("hora_inicio");
  if (error) throw new Error(`Error al leer el horario: ${error.message}`);
  return data;
}
