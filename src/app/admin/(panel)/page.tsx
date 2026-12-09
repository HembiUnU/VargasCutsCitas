import { AgendaDia } from "@/components/admin/agenda-dia";
import { AgendaSemana } from "@/components/admin/agenda-semana";
import { NavegacionAgenda, type Vista } from "@/components/admin/navegacion-agenda";
import { requerirAdmin } from "@/lib/auth";
import { getBloqueosRango, getCitasRango } from "@/lib/datos/admin";
import { fechasDelRango } from "@/lib/disponibilidad";
import {
  aInstante,
  diaSemana,
  esFechaValida,
  fechaCancun,
  finDelDia,
  formatearFechaCorta,
  formatearFechaLarga,
  sumarDias,
} from "@/lib/fechas";

export const metadata = { title: "Agenda" };

export default async function Agenda({ searchParams }: PageProps<"/admin">) {
  const parametros = await searchParams;
  const admin = await requerirAdmin();

  const hoy = fechaCancun(new Date());
  const vista: Vista = parametros.vista === "semana" ? "semana" : "dia";
  const fecha =
    typeof parametros.fecha === "string" && esFechaValida(parametros.fecha) ? parametros.fecha : hoy;

  if (vista === "dia") {
    const desde = aInstante(fecha, "00:00");
    const hasta = finDelDia(fecha);
    const [citas, bloqueos] = await Promise.all([
      getCitasRango(admin, desde, hasta),
      getBloqueosRango(admin, desde, hasta),
    ]);
    const titulo = fecha === hoy ? `Hoy · ${formatearFechaLarga(fecha)}` : formatearFechaLarga(fecha);

    return (
      <>
        <NavegacionAgenda vista={vista} fecha={fecha} hoy={hoy} titulo={titulo} />
        <AgendaDia fecha={fecha} citas={citas} bloqueos={bloqueos} />
      </>
    );
  }

  // Semana de lunes a domingo que contiene `fecha`
  const lunes = sumarDias(fecha, -((diaSemana(fecha) + 6) % 7));
  const dias = fechasDelRango(lunes, 6);
  const desde = aInstante(lunes, "00:00");
  const hasta = finDelDia(dias[6]);
  const [citas, bloqueos] = await Promise.all([
    getCitasRango(admin, desde, hasta),
    getBloqueosRango(admin, desde, hasta),
  ]);

  return (
    <>
      <NavegacionAgenda
        vista={vista}
        fecha={fecha}
        hoy={hoy}
        titulo={`${formatearFechaCorta(lunes)} – ${formatearFechaCorta(dias[6])}`}
      />
      <AgendaSemana dias={dias} hoy={hoy} citas={citas} bloqueos={bloqueos} />
    </>
  );
}
