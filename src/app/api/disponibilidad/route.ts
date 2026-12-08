import type { NextRequest } from "next/server";
import { REGLAS_AGENDA } from "@/config/negocio";
import { getHorasLibres } from "@/lib/datos/agenda";
import { getServicios } from "@/lib/datos/publico";
import { estaEnRango } from "@/lib/disponibilidad";
import { esFechaValida, fechaCancun } from "@/lib/fechas";

/**
 * GET /api/disponibilidad?servicio=<id>&fecha=YYYY-MM-DD
 * → { horas: ["10:00", "10:15", …] }  (hora de Cancún)
 */
export async function GET(request: NextRequest) {
  const servicioId = request.nextUrl.searchParams.get("servicio") ?? "";
  const fecha = request.nextUrl.searchParams.get("fecha") ?? "";

  if (!esFechaValida(fecha)) {
    return responder({ error: "Fecha inválida." }, 400);
  }
  if (!estaEnRango(fecha, fechaCancun(new Date()), REGLAS_AGENDA.diasMaximos)) {
    return responder({ horas: [] });
  }

  const servicio = (await getServicios()).find((s) => s.id === servicioId);
  if (!servicio) {
    return responder({ error: "Servicio no encontrado." }, 404);
  }

  try {
    const horas = await getHorasLibres(fecha, servicio.duracion_min);
    return responder({ horas });
  } catch (error) {
    console.error("[disponibilidad]", error);
    return responder({ error: "No pudimos consultar los horarios." }, 500);
  }
}

function responder(cuerpo: object, status = 200) {
  return Response.json(cuerpo, { status, headers: { "Cache-Control": "no-store" } });
}
