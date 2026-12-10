import type { ComponentType, SVGProps } from "react";
import { NEGOCIO, whatsappUrl } from "@/config/negocio";
import { IconoFacebook, IconoInstagram, IconoTikTok, IconoWhatsApp } from "./iconos-redes";

type Red = { nombre: string; url: string; Icono: ComponentType<SVGProps<SVGSVGElement>> };

const REDES: Red[] = [
  { nombre: "Instagram", url: NEGOCIO.redes.instagram, Icono: IconoInstagram },
  { nombre: "Facebook", url: NEGOCIO.redes.facebook, Icono: IconoFacebook },
  { nombre: "TikTok", url: NEGOCIO.redes.tiktok, Icono: IconoTikTok },
];

/** WhatsApp y redes sociales (bloque dentro de "Visítanos"). */
export function Redes() {
  const redes = REDES.filter((r) => r.url);

  return (
    <div id="redes">
      <h3 className="font-heading text-sm font-bold tracking-wider text-primary uppercase">
        Contacto
      </h3>
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-flex items-center gap-2 font-heading text-2xl font-bold uppercase hover:text-primary"
      >
        <IconoWhatsApp className="size-6 text-[#25D366]" />
        Escríbenos por WhatsApp
      </a>

      {redes.length > 0 && (
        <ul className="mt-4 flex gap-2">
          {redes.map(({ nombre, url, Icono }) => (
            <li key={nombre}>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${nombre} de ${NEGOCIO.nombre}`}
                className="flex size-11 items-center justify-center border border-border text-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
              >
                <Icono className="size-5" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
