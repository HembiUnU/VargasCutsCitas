/**
 * Tipos de la base de datos para el cliente de Supabase.
 * Escritos a mano a partir de supabase/schema.sql. Si cambias el esquema,
 * actualízalos (o genéralos con `npx supabase gen types typescript`).
 */
import type { Bloqueo, Cita, Horario, Servicio } from "./db";

type Tabla<Row, Requeridos extends keyof Row, Relaciones = []> = {
  Row: Row;
  Insert: Pick<Row, Requeridos> & Partial<Omit<Row, Requeridos>>;
  Update: Partial<Row>;
  Relationships: Relaciones;
};

type Barbero = { id: string; nombre: string; activo: boolean; created_at: string };
type Administrador = { user_id: string; created_at: string };

export type Database = {
  public: {
    Tables: {
      barberos: Tabla<Barbero, "nombre">;
      administradores: Tabla<Administrador, "user_id">;
      servicios: Tabla<Servicio, "nombre" | "precio" | "duracion_min">;
      horarios: Tabla<Horario, "dia_semana" | "hora_inicio" | "hora_fin">;
      bloqueos: Tabla<Bloqueo, "inicio" | "fin">;
      citas: Tabla<
        Cita,
        "servicio_id" | "cliente_nombre" | "cliente_telefono" | "precio" | "inicio" | "fin",
        [
          {
            foreignKeyName: "citas_servicio_id_fkey";
            columns: ["servicio_id"];
            isOneToOne: false;
            referencedRelation: "servicios";
            referencedColumns: ["id"];
          },
        ]
      >;
    };
    Views: Record<never, never>;
    Functions: {
      es_admin: { Args: Record<never, never>; Returns: boolean };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
