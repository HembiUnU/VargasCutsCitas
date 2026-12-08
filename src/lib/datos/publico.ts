import { cacheLife, cacheTag } from "next/cache";
import { supabaseConfigurado } from "@/lib/supabase/env";
import { crearClientePublico } from "@/lib/supabase/server";
import type { Horario, Servicio } from "@/types/db";
import { HORARIOS_EJEMPLO, SERVICIOS_EJEMPLO } from "./ejemplo";

/** Etiquetas de caché: el panel admin las invalida al editar. */
export const TAG_SERVICIOS = "servicios";
export const TAG_HORARIOS = "horarios";

/**
 * Sin variables de Supabase (p. ej. recién clonado el proyecto) se muestran
 * los datos de ejemplo para poder ver la página. Con Supabase configurado,
 * cualquier error de la consulta se lanza normalmente.
 */
function usarEjemplo(que: string): boolean {
  if (supabaseConfigurado()) return false;
  console.warn(`[datos] Supabase no está configurado: mostrando ${que} de ejemplo.`);
  return true;
}

export async function getServicios(): Promise<Servicio[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAG_SERVICIOS);

  if (usarEjemplo("servicios")) return SERVICIOS_EJEMPLO;

  const { data, error } = await crearClientePublico()
    .from("servicios")
    .select("*")
    .eq("activo", true)
    .order("orden")
    .order("nombre");

  if (error) throw new Error(`No se pudieron leer los servicios: ${error.message}`);
  return data;
}

export async function getHorarios(): Promise<Horario[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAG_HORARIOS);

  if (usarEjemplo("horarios")) return HORARIOS_EJEMPLO;

  const { data, error } = await crearClientePublico()
    .from("horarios")
    .select("*")
    .order("dia_semana")
    .order("hora_inicio");

  if (error) throw new Error(`No se pudieron leer los horarios: ${error.message}`);
  return data;
}
