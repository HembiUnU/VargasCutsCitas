import { getHorarios } from "@/lib/datos/publico";
import { formatearHora, NOMBRES_DIA } from "@/lib/formato";
import { agruparHorario } from "@/lib/horario";

/** "Lunes", "Sábado y domingo", "Lunes a viernes". */
function nombreGrupo(dias: number[]): string {
  const primero = NOMBRES_DIA[dias[0]];
  if (dias.length === 1) return primero;
  const ultimo = NOMBRES_DIA[dias[dias.length - 1]].toLowerCase();
  return dias.length === 2 ? `${primero} y ${ultimo}` : `${primero} a ${ultimo}`;
}

/** Horario semanal (se edita desde el panel). Junta los días que abren igual. */
export async function Horarios() {
  const grupos = agruparHorario(await getHorarios());

  return (
    <div id="horarios" className="scroll-mt-24">
      <h3 className="font-heading text-sm font-bold tracking-wider text-primary uppercase">
        Horario
      </h3>
      <dl className="mt-3 space-y-3">
        {grupos.map((g) => (
          <div key={g.dias.join("-")}>
            <dt className="font-heading text-2xl font-bold uppercase">{nombreGrupo(g.dias)}</dt>
            <dd className="text-lg text-muted-foreground">
              {g.rangos.length === 0
                ? "Cerrado"
                : g.rangos.map(([ini, fin]) => (
                    <span key={ini} className="block">
                      {formatearHora(ini)} a {formatearHora(fin)}
                    </span>
                  ))}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-sm text-muted-foreground">Hora de Cancún.</p>
    </div>
  );
}
