import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import { exigirSupabase } from "./env";

/**
 * Cliente con la SERVICE ROLE KEY: ignora RLS.
 * Solo para el servidor (Server Actions / Route Handlers). El import de
 * "server-only" hace que el build falle si algún componente del navegador
 * lo importa, así la llave nunca llega al cliente.
 */
export function crearClienteAdmin() {
  const { url } = exigirSupabase();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey) {
    throw new Error("Falta SUPABASE_SERVICE_ROLE_KEY en las variables de entorno.");
  }
  return createClient<Database>(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
