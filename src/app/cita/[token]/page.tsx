import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CalendarX, CircleCheck, Loader2 } from "lucide-react";
import { ResumenCita } from "@/components/agendar/resumen-cita";
import { AccionesCalendario } from "@/components/cita/acciones-calendario";
import { CancelarCita } from "@/components/cita/cancelar-cita";
import { Encabezado } from "@/components/publico/encabezado";
import { Footer } from "@/components/publico/footer";
import { IconoWhatsApp } from "@/components/publico/iconos-redes";
import { buttonVariants } from "@/components/ui/button";
import { NEGOCIO, REGLAS_AGENDA, whatsappUrl } from "@/config/negocio";
import { puedeCancelar } from "@/lib/cancelacion";
import { getCitaPorToken, type CitaPublica } from "@/lib/datos/citas";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Tu cita", robots: { index: false } };

export default function PaginaCita({ params }: PageProps<"/cita/[token]">) {
  return (
    <>
      <Encabezado />
      <main className="mx-auto w-full max-w-xl flex-1 px-4 py-10 sm:py-14">
        <Suspense
          fallback={
            <p className="flex justify-center py-20 text-muted-foreground" role="status">
              <Loader2 className="size-5 animate-spin" aria-label="Cargando" />
            </p>
          }
        >
          <Contenido params={params} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

async function Contenido({ params }: Pick<PageProps<"/cita/[token]">, "params">) {
  const { token } = await params;
  const cita = await getCitaPorToken(token);

  if (!cita) {
    return (
      <Aviso titulo="No encontramos tu cita" texto="Revisa que el enlace esté completo.">
        <Link href="/agendar" className={buttonVariants()}>
          Agendar una cita
        </Link>
      </Aviso>
    );
  }

  return (
    <div>
      <Estado cita={cita} />
      <ResumenCita
        servicio={cita.servicio}
        fecha={cita.fecha}
        hora={cita.hora}
        precio={cita.precio}
        direccion={NEGOCIO.direccion}
      />
      {cita.estado === "confirmada" && <AccionesConfirmada cita={cita} />}
      {cita.estado === "cancelada" && (
        <div className="mt-8 text-center">
          <Link href="/agendar" className={buttonVariants({ className: "h-11 px-8" })}>
            Agendar otra cita
          </Link>
        </div>
      )}
    </div>
  );
}

function Estado({ cita }: { cita: CitaPublica }) {
  const nombre = cita.clienteNombre.split(" ")[0];
  const estados = {
    confirmada: { Icono: CircleCheck, color: "text-primary", titulo: "Tu cita está confirmada", texto: `Te esperamos, ${nombre}.` },
    cancelada: { Icono: CalendarX, color: "text-destructive", titulo: "Cita cancelada", texto: "Esta cita fue cancelada." },
    completada: { Icono: CircleCheck, color: "text-muted-foreground", titulo: "Cita completada", texto: "¡Gracias por tu visita!" },
    no_asistio: { Icono: CalendarX, color: "text-muted-foreground", titulo: "Cita pasada", texto: "Esta cita ya pasó." },
  } as const;
  const { Icono, color, titulo, texto } = estados[cita.estado];

  return (
    <div className="mb-8 text-center">
      <Icono className={cn("mx-auto size-14", color)} aria-hidden />
      <h1 className="mt-4 text-3xl font-bold">{titulo}</h1>
      <p className="mt-2 text-muted-foreground">{texto}</p>
    </div>
  );
}

function AccionesConfirmada({ cita }: { cita: CitaPublica }) {
  const horas = REGLAS_AGENDA.horasMinimasCancelacion;
  const cancelable = puedeCancelar(cita.inicio, new Date(), horas);

  return (
    <div className="mt-6 grid gap-6">
      <AccionesCalendario cita={cita} />

      <section aria-labelledby="titulo-cancelar" className="rounded-xl border border-border p-4">
        <h2 id="titulo-cancelar" className="font-sans text-base font-semibold">
          ¿No puedes asistir?
        </h2>
        {cancelable ? (
          <>
            <p className="mt-1 mb-4 text-sm text-muted-foreground">
              Puedes cancelar en línea hasta {horas} horas antes. Para cambiar de horario,
              cancela y agenda de nuevo.
            </p>
            <CancelarCita token={cita.token} />
          </>
        ) : (
          <>
            <p className="mt-1 mb-4 text-sm text-muted-foreground">
              Faltan menos de {horas} horas para tu cita, ya no se puede cancelar en línea.
              Avísanos por WhatsApp.
            </p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants({ variant: "outline" }), "h-11 w-full gap-2")}
            >
              <IconoWhatsApp className="size-4" />
              Escribir por WhatsApp
            </a>
          </>
        )}
      </section>
    </div>
  );
}

function Aviso({ titulo, texto, children }: { titulo: string; texto: string; children: React.ReactNode }) {
  return (
    <div className="py-16 text-center">
      <h1 className="text-2xl font-bold">{titulo}</h1>
      <p className="mt-3 mb-6 text-muted-foreground">{texto}</p>
      {children}
    </div>
  );
}
