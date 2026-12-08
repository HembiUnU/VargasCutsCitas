import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import type { Database } from "@/types/database";
import { exigirSupabase } from "./env";

/**
 * Cliente con la sesión del usuario (cookies). Para el panel /admin:
 * respeta RLS, así que solo ve lo que el barbero tiene permitido.
 * Créalo en cada petición; no lo reutilices.
 */
export async function crearClienteServidor() {
  const { url, anonKey } = exigirSupabase();
  const cookieStore = await cookies();

  return createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Llamado desde un Server Component: no puede escribir cookies.
          // No pasa nada, el proxy (src/proxy.ts) refresca la sesión.
        }
      },
    },
  });
}

/**
 * Cliente anónimo sin cookies, para leer datos públicos (servicios, horarios).
 * Al no depender de la petición, se puede usar dentro de "use cache".
 */
export function crearClientePublico() {
  const { url, anonKey } = exigirSupabase();
  return createClient<Database>(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
