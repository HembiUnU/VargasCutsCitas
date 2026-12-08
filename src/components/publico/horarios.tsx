import { getHorarios } from "@/lib/datos/publico";
import { formatearHora, NOMBRES_DIA, ORDEN_SEMANA } from "@/lib/formato";
import { TituloSeccion } from "./titulo-seccion";

export async function Horarios() {
  const horarios = await getHorarios();

  return (
    <section id="horarios" aria-labelledby="titulo-horarios" className="scroll-mt-16 px-4 py-20">
      <div className="mx-auto max-w-md">
        <TituloSeccion id="titulo-horarios" antetitulo="Horarios" titulo="Cuándo abrimos" />

        <dl className="divide-y divide-border rounded-xl border border-border bg-card">
          {ORDEN_SEMANA.map((dia) => {
            const rangos = horarios
              .filter((h) => h.dia_semana === dia)
              .sort((a, b) => a.hora_inicio.localeCompare(b.hora_inicio));

            return (
              <div key={dia} className="flex justify-between gap-4 px-5 py-3.5">
                <dt className="font-medium">{NOMBRES_DIA[dia]}</dt>
                <dd className="text-right text-muted-foreground">
                  {rangos.length === 0 ? (
                    <span className="text-destructive">Cerrado</span>
                  ) : (
                    rangos.map((r) => (
                      <span key={r.id} className="block">
                        {formatearHora(r.hora_inicio)} – {formatearHora(r.hora_fin)}
                      </span>
                    ))
                  )}
                </dd>
              </div>
            );
          })}
        </dl>
        <p className="mt-4 text-center text-xs text-muted-foreground">Hora de Cancún</p>
      </div>
    </section>
  );
}
