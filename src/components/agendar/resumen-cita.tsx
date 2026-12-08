import { Calendar, Clock, MapPin, Scissors } from "lucide-react";
import { formatearFechaLarga, formatearHora } from "@/lib/fechas";
import { formatearPrecio } from "@/lib/formato";

type Props = {
  servicio: string;
  fecha: string;
  hora: string;
  precio: number;
  direccion?: string;
};

/** Resumen de una cita. Sirve en el asistente y en la confirmación. */
export function ResumenCita({ servicio, fecha, hora, precio, direccion }: Props) {
  return (
    <dl className="divide-y divide-border rounded-xl border border-border bg-card text-sm">
      <Fila icono={<Scissors />} etiqueta="Servicio">
        {servicio} · <span className="font-semibold text-primary">{formatearPrecio(precio)}</span>
      </Fila>
      <Fila icono={<Calendar />} etiqueta="Día">
        {formatearFechaLarga(fecha)}
      </Fila>
      <Fila icono={<Clock />} etiqueta="Hora">
        {formatearHora(hora)} <span className="text-muted-foreground">(hora de Cancún)</span>
      </Fila>
      {direccion && (
        <Fila icono={<MapPin />} etiqueta="Dirección">
          {direccion}
        </Fila>
      )}
    </dl>
  );
}

function Fila({
  icono,
  etiqueta,
  children,
}: {
  icono: React.ReactNode;
  etiqueta: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 px-4 py-3">
      <span className="mt-0.5 text-primary [&_svg]:size-4" aria-hidden>
        {icono}
      </span>
      <div>
        <dt className="text-xs text-muted-foreground">{etiqueta}</dt>
        <dd className="mt-0.5">{children}</dd>
      </div>
    </div>
  );
}
