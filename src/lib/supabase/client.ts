import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/types/database";
import { exigirSupabase } from "./env";

/** Cliente para componentes del navegador (usa la anon key y respeta RLS). */
export function crearClienteNavegador() {
  const { url, anonKey } = exigirSupabase();
  return createBrowserClient<Database>(url, anonKey);
}
