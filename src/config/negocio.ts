/**
 * Datos del negocio. Edita este archivo para cambiar textos, contacto,
 * redes sociales y reglas de la agenda sin tocar el resto del código.
 *
 * Los servicios y el horario semanal NO viven aquí: se leen de la base de datos
 * (tablas `servicios` y `horarios`) y se editan desde el panel /admin.
 */

export const NEGOCIO = {
  nombre: "Royalty Barbershop",
  /** Nombre corto para espacios reducidos (encabezado en móvil, avisos). */
  nombreCorto: "Royalty",
  eslogan: "Cortes con oficio, trato de rey.",
  descripcion:
    "Barbería en Cancún. Cortes, fades y acabados a navaja con atención personalizada.",

  logo: "/logo.png",
  /** Medidas reales del archivo del logo (para que no se deforme). */
  logoAncho: 722,
  logoAlto: 683,

  ciudad: "Cancún, Quintana Roo",
  // TODO: escribe la dirección exacta (calle, número, colonia/SM, C.P.).
  direccion: "Cancún, Quintana Roo, México",
  coordenadas: { lat: 21.1422957, lng: -86.8659601 },
  mapsUrl: "https://maps.app.goo.gl/VRJ3NnaHLGfX8RbE6",

  // Lada de país + 10 dígitos, sin "+", espacios ni guiones.
  whatsapp: "529984232960",
  mensajeWhatsApp: "Hola, quiero información sobre Royalty Barbershop.",

  // Deja "" para ocultar una red.
  redes: {
    instagram: "https://www.instagram.com/vargaas.barberr/",
    facebook: "",
    tiktok: "https://www.tiktok.com/@vargaas.barber",
  },

  /** Foto grande del inicio (a la derecha en computadora). */
  fotoPortada: {
    src: "/barbero.jpg",
    alt: "Eduardo Vargas, barbero de Royalty Barbershop",
    pie: "Eduardo Vargas · más de 4 años de experiencia",
    /** Recorte vertical (0% = arriba, 100% = abajo). */
    enfoque: "25%",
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

/**
 * Galería de cortes (archivos dentro de /public/galeria).
 * Para agregar una foto: cópiala a /public/galeria y añade una línea aquí.
 * `enfoque` mueve el recorte vertical de la foto (0% = arriba, 100% = abajo).
 */
export const GALERIA: { src: string; titulo: string; enfoque?: string }[] = [
  { src: "/galeria/burstfade.jpg", titulo: "Burst fade", enfoque: "15%" },
  { src: "/galeria/highfade.jpg", titulo: "High fade", enfoque: "5%" },
  { src: "/galeria/lowfade.jpg", titulo: "Low fade", enfoque: "55%" },
  { src: "/galeria/taperfade.jpg", titulo: "Taper fade", enfoque: "15%" },
  { src: "/galeria/mohicano.jpg", titulo: "Mohicano", enfoque: "25%" },
  { src: "/galeria/clasicofade.jpg", titulo: "Clásico con fade", enfoque: "65%" },
  { src: "/galeria/corteclasico.jpg", titulo: "Corte clásico", enfoque: "30%" },
  { src: "/galeria/corteescolar.jpg", titulo: "Corte escolar", enfoque: "20%" },
  { src: "/galeria/fadediseno.jpg", titulo: "Fade con diseño", enfoque: "38%" },
  { src: "/galeria/mulletdiseno.jpg", titulo: "Mullet con diseño", enfoque: "45%" },
];

// ---- Links derivados (no hace falta editarlos) ----

const { lat, lng } = NEGOCIO.coordenadas;

export const mapaEmbedUrl = `https://maps.google.com/maps?q=${lat},${lng}&z=16&hl=es&output=embed`;

export const comoLlegarUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

export const whatsappUrl = `https://wa.me/${NEGOCIO.whatsapp}?text=${encodeURIComponent(
  NEGOCIO.mensajeWhatsApp,
)}`;
