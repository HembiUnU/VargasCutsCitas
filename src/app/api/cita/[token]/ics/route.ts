import { generarIcs } from "@/lib/calendario";
import { eventoDeCita, getCitaPorToken } from "@/lib/datos/citas";

/** GET /api/cita/<token>/ics → descarga el archivo de calendario de la cita. */
export async function GET(_request: Request, { params }: RouteContext<"/api/cita/[token]/ics">) {
  const { token } = await params;
  const cita = await getCitaPorToken(token);

  if (!cita || cita.estado === "cancelada") {
    return new Response("Cita no encontrada", { status: 404 });
  }

  return new Response(generarIcs(eventoDeCita(cita)), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="cita-royalty-barbershop.ics"',
      "Cache-Control": "no-store",
    },
  });
}
