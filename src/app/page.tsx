import { Encabezado } from "@/components/publico/encabezado";
import { Footer } from "@/components/publico/footer";
import { Galeria } from "@/components/publico/galeria";
import { Hero } from "@/components/publico/hero";
import { Horarios } from "@/components/publico/horarios";
import { Redes } from "@/components/publico/redes";
import { Servicios } from "@/components/publico/servicios";
import { Ubicacion } from "@/components/publico/ubicacion";
import { WhatsAppFlotante } from "@/components/publico/whatsapp-flotante";

export default function Inicio() {
  return (
    <>
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Saltar al contenido
      </a>
      <Encabezado />
      <main id="contenido" className="flex-1">
        <Hero />
        <Servicios />
        <Galeria />
        <Horarios />
        <Ubicacion />
        <Redes />
      </main>
      <Footer />
      <WhatsAppFlotante />
    </>
  );
}
