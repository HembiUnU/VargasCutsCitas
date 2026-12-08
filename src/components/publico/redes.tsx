import type { ComponentType, SVGProps } from "react";
import { buttonVariants } from "@/components/ui/button";
import { NEGOCIO, whatsappUrl } from "@/config/negocio";
import { cn } from "@/lib/utils";
import { IconoFacebook, IconoInstagram, IconoTikTok, IconoWhatsApp } from "./iconos-redes";
import { TituloSeccion } from "./titulo-seccion";

type Red = { nombre: string; url: string; Icono: ComponentType<SVGProps<SVGSVGElement>> };

const REDES: Red[] = [
  { nombre: "Instagram", url: NEGOCIO.redes.instagram, Icono: IconoInstagram },
  { nombre: "Facebook", url: NEGOCIO.redes.facebook, Icono: IconoFacebook },
  { nombre: "TikTok", url: NEGOCIO.redes.tiktok, Icono: IconoTikTok },
];

export function Redes() {
  const redes = REDES.filter((r) => r.url);

  return (
    <section id="redes" aria-labelledby="titulo-redes" className="scroll-mt-16 px-4 py-20">
      <div className="mx-auto max-w-xl text-center">
        <TituloSeccion
          id="titulo-redes"
          antetitulo="Síguenos"
          titulo="Redes sociales"
          descripcion="Mira nuestros trabajos más recientes o escríbenos."
        />

        <ul className="flex justify-center gap-4">
          {redes.map(({ nombre, url, Icono }) => (
            <li key={nombre}>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${nombre} de ${NEGOCIO.nombre}`}
                className="flex size-14 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-primary hover:text-primary"
              >
                <Icono className="size-6" />
              </a>
            </li>
          ))}
        </ul>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            buttonVariants({ size: "lg" }),
            "mt-8 h-12 gap-2 rounded-full bg-[#25D366] px-8 font-semibold text-black hover:bg-[#25D366]/85",
          )}
        >
          <IconoWhatsApp className="size-5" />
          Escríbenos por WhatsApp
        </a>
      </div>
    </section>
  );
}
