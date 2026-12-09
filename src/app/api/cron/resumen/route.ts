import { timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import { aInstante, fechaCancun, finDelDia, horaCancun } from "@/lib/fechas";
import { mensajeResumenDia } from "@/lib/mensajes";
import { crearClienteAdmin } from "@/lib/supabase/admin";
import { notificarBarbero } from "@/lib/telegram";

/**
 * GET /api/cron/resumen
 * Lo llama el cron de Vercel cada mañana (ver vercel.json). Manda al barbero
 * las citas del día. De paso hace una consulta diaria a Supabase, lo que evita
 * que el proyecto gratuito se pause por inactividad.
 *
 * Vercel envía el header "Authorization: Bearer <CRON_SECRET>".
 */
export async function GET(request: NextRequest) {
  if (!autorizado(request.headers.get("authorization"))) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }

  const hoy = fechaCancun(new Date());
  const { data, error } = await crearClienteAdmin()
    .from("citas")
    .select("inicio, precio, cliente_nombre, cliente_telefono, servicio:servicios(nombre)")
    .eq("estado", "confirmada")
    .gte("inicio", aInstante(hoy, "00:00").toISOString())
    .lt("inicio", finDelDia(hoy).toISOString())
    .order("inicio");

  if (error) {
    console.error("[cron/resumen]", error);
    return Response.json({ error: "Error al leer citas" }, { status: 500 });
  }

  const citas = data.map((c) => ({
    hora: horaCancun(new Date(c.inicio)),
    precio: c.precio,
    servicio: c.servicio?.nombre ?? "Servicio",
    clienteNombre: c.cliente_nombre,
    clienteTelefono: c.cliente_telefono,
  }));

  const telegram = await notificarBarbero(mensajeResumenDia(hoy, citas));
  return Response.json({ fecha: hoy, citas: citas.length, telegram });
}

function autorizado(header: string | null): boolean {
  const secreto = process.env.CRON_SECRET;
  if (!secreto || !header) return false;
  const esperado = Buffer.from(`Bearer ${secreto}`);
  const recibido = Buffer.from(header);
  return esperado.length === recibido.length && timingSafeEqual(esperado, recibido);
}
