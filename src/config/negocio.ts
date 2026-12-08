/**
 * Datos del negocio. Edita este archivo para cambiar textos, contacto,
 * redes sociales y reglas de la agenda sin tocar el resto del código.
 *
 * Los servicios y el horario semanal NO viven aquí: se leen de la base de datos
 * (tablas `servicios` y `horarios`) y se editan desde el panel /admin.
 */

export const NEGOCIO = {
  nombre: "Vargas Cuts",
  eslogan: "Estilo clásico, filo moderno.",
  descripcion:
    "Barbería en Cancún. Cortes, fades y acabados a navaja con atención personalizada.",

  // TODO: reemplaza por /logo.png cuando tengas el logo real.
  logo: "/logo.svg",

  ciudad: "Cancún, Quintana Roo",
  // TODO: escribe la dirección exacta (calle, número, colonia/SM, C.P.).
  direccion: "Cancún, Quintana Roo, México",
  coordenadas: { lat: 21.1422957, lng: -86.8659601 },
  mapsUrl: "https://maps.app.goo.gl/VRJ3NnaHLGfX8RbE6",

  // TODO: número real con lada de país, sin "+", espacios ni guiones (52 + 10 dígitos).
  whatsapp: "529981234567",
  mensajeWhatsApp: "Hola, quiero información sobre Vargas Cuts.",

  // TODO: cambia por los perfiles reales. Deja "" para ocultar una red.
  redes: {
    instagram: "https://instagram.com/vargascuts",
    facebook: "https://facebook.com/vargascuts",
    tiktok: "https://tiktok.com/@vargascuts",
  },

  zonaHoraria: "America/Cancun",
} as const;

/** Reglas de la agenda. */
export const REGLAS_AGENDA = {
  /** Máximo de días hacia adelante para agendar. */
  diasMaximos: 30,
  /** Cada cuántos minutos se ofrece un horario de inicio. */
  intervaloMin: 15,
  /** Minutos mínimos entre "ahora" y la cita (para que el barbero alcance a ver el aviso). */
  anticipacionMinutos: 30,
  /** Horas mínimas de anticipación para que el cliente pueda cancelar. */
  horasMinimasCancelacion: 2,
} as const;

/** Imágenes de la galería (archivos dentro de /public/galeria). */
export const GALERIA: { src: string; alt: string }[] = [
  { src: "/galeria/corte-1.svg", alt: "Fade bajo con textura arriba" },
  { src: "/galeria/corte-2.svg", alt: "Corte clásico con raya lateral" },
  { src: "/galeria/corte-3.svg", alt: "Fade medio con diseño" },
  { src: "/galeria/corte-4.svg", alt: "Arreglo de barba a navaja" },
  { src: "/galeria/corte-5.svg", alt: "Corte texturizado crop" },
  { src: "/galeria/corte-6.svg", alt: "Pompadour con fade" },
];

// ---- Links derivados (no hace falta editarlos) ----

const { lat, lng } = NEGOCIO.coordenadas;

export const mapaEmbedUrl = `https://maps.google.com/maps?q=${lat},${lng}&z=16&hl=es&output=embed`;

export const comoLlegarUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

export const whatsappUrl = `https://wa.me/${NEGOCIO.whatsapp}?text=${encodeURIComponent(
  NEGOCIO.mensajeWhatsApp,
)}`;
