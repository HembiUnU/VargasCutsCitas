import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { crearClienteServidor } from "@/lib/supabase/server";

export type SesionAdmin = {
  email: string;
  /** Cliente con la sesión del barbero (respeta RLS). */
  supabase: Awaited<ReturnType<typeof crearClienteServidor>>;
};

/**
 * Devuelve la sesión si el usuario está en la tabla `administradores`; si no, null.
 * `cache` evita repetir la consulta cuando layout y página la piden en la misma visita.
 */
export const getAdmin = cache(async (): Promise<SesionAdmin | null> => {
  const supabase = await crearClienteServidor();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) return null;

  const { data: esAdmin } = await supabase.rpc("es_admin");
  if (!esAdmin) return null;

  return { email: String(data.claims.email ?? ""), supabase };
});

/** Para páginas del panel: si no es admin, manda al login. */
export async function requerirAdmin(): Promise<SesionAdmin> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}
