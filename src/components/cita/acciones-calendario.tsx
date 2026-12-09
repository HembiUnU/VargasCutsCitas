import { CalendarPlus, Download } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { urlGoogleCalendar } from "@/lib/calendario";
import { eventoDeCita, type CitaPublica } from "@/lib/datos/citas";
import { cn } from "@/lib/utils";

/** Botones "Agregar a Google Calendar" y "Descargar .ics". */
export function AccionesCalendario({ cita }: { cita: CitaPublica }) {
  const clases = cn(buttonVariants({ variant: "outline" }), "h-11 flex-1 gap-2");

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <a
        href={urlGoogleCalendar(eventoDeCita(cita))}
        target="_blank"
        rel="noopener noreferrer"
        className={clases}
      >
        <CalendarPlus className="size-4" aria-hidden />
        Agregar a Google Calendar
      </a>
      <a href={`/api/cita/${cita.token}/ics`} download className={clases}>
        <Download className="size-4" aria-hidden />
        Descargar .ics
      </a>
    </div>
  );
}
