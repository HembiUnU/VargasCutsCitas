import { BARBERO_PRINCIPAL_ID, type Horario, type Servicio } from "@/types/db";

/**
 * Datos de ejemplo para ver la página sin base de datos.
 * Son los mismos que inserta supabase/seed.sql.
 */

export const SERVICIOS_EJEMPLO: Servicio[] = [
  {
    id: "ejemplo-1",
    nombre: "Corte básico",
    descripcion: "Corte a máquina y tijera, lavado y peinado.",
    precio: 135,
    duracion_min: 30,
    activo: true,
    orden: 1,
    created_at: "2026-01-01T00:00:00Z",
  },
  {
    id: "ejemplo-2",
    nombre: "Fade / Corte clásico",
    descripcion: "Degradado a detalle o corte clásico con acabado a navaja.",
    precio: 170,
    duracion_min: 45,
    activo: true,
    orden: 2,
    created_at: "2026-01-01T00:00:00Z",
  },
];

/** Lunes a domingo de 10:00 a 20:00. */
export const HORARIOS_EJEMPLO: Horario[] = [0, 1, 2, 3, 4, 5, 6].map((dia) => ({
  id: `ejemplo-${dia}`,
  barbero_id: BARBERO_PRINCIPAL_ID,
  dia_semana: dia,
  hora_inicio: "10:00:00",
  hora_fin: "20:00:00",
}));
