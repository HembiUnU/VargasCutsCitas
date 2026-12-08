/** Tipos de las tablas de Supabase (ver supabase/schema.sql). */

/** Id del único barbero actual (ver schema.sql). */
export const BARBERO_PRINCIPAL_ID = "00000000-0000-0000-0000-000000000001";

export type Servicio = {
  id: string;
  nombre: string;
  descripcion: string | null;
  precio: number;
  duracion_min: number;
  activo: boolean;
  orden: number;
  created_at: string;
};

export type Horario = {
  id: string;
  barbero_id: string;
  /** 0 = domingo … 6 = sábado (igual que Date.getDay()). */
  dia_semana: number;
  /** "HH:MM:SS" en hora local de Cancún. */
  hora_inicio: string;
  hora_fin: string;
};

export type Bloqueo = {
  id: string;
  barbero_id: string;
  inicio: string; // ISO UTC
  fin: string; // ISO UTC
  motivo: string | null;
  created_at: string;
};

export type EstadoCita = "confirmada" | "cancelada" | "completada" | "no_asistio";

export type Cita = {
  id: string;
  barbero_id: string;
  servicio_id: string;
  cliente_nombre: string;
  cliente_telefono: string;
  /** Precio al momento de agendar. */
  precio: number;
  inicio: string; // ISO UTC
  fin: string; // ISO UTC
  estado: EstadoCita;
  token_cancelacion: string;
  created_at: string;
};
