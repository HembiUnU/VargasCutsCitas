import "server-only";
import { fechaCancun, horaCancun } from "@/lib/fechas";
import { crearClienteAdmin } from "@/lib/supabase/admin";
import type { EstadoCita } from "@/types/db";

export type CitaPublica = {
  id: string;
  token: string;
  servicio: string;
  precio: number;
  /** Instantes UTC */
  inicio: string;
  fin: string;
  /** Día y hora en Cancún, listos para mostrar */
  fecha: string;
  hora: string;
  estado: EstadoCita;
  clienteNombre: string;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Busca una cita por su token de cancelación. Devuelve null si no existe. */
export async function getCitaPorToken(token: string): Promise<CitaPublica | null> {
  if (!UUID.test(token)) return null;

  const { data, error } = await crearClienteAdmin()
    .from("citas")
    .select("id, token_cancelacion, precio, inicio, fin, estado, cliente_nombre, servicio:servicios(nombre)")
    .eq("token_cancelacion", token)
    .maybeSingle();

  if (error) throw new Error(`Error al leer la cita: ${error.message}`);
  if (!data) return null;

  const inicio = new Date(data.inicio);
  return {
    id: data.id,
    token: data.token_cancelacion,
    servicio: data.servicio?.nombre ?? "Servicio",
    precio: data.precio,
    inicio: data.inicio,
    fin: data.fin,
    fecha: fechaCancun(inicio),
    hora: horaCancun(inicio),
    estado: data.estado,
    clienteNombre: data.cliente_nombre,
  };
}
