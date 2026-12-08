import { whatsappUrl } from "@/config/negocio";
import { IconoWhatsApp } from "./iconos-redes";

/** Botón fijo de WhatsApp en la esquina inferior derecha. */
export function WhatsAppFlotante() {
  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escríbenos por WhatsApp"
      className="fixed right-4 bottom-4 z-50 flex size-14 items-center justify-center rounded-full bg-[#25D366] text-black shadow-lg transition-transform hover:scale-105 focus-visible:ring-4 focus-visible:ring-ring/50 focus-visible:outline-none motion-reduce:transition-none"
    >
      <IconoWhatsApp className="size-7" />
    </a>
  );
}
