"use server";

import { refresh, updateTag } from "next/cache";
import { getAdmin } from "@/lib/auth";
import { TAG_HORARIOS, TAG_SERVICIOS } from "@/lib/datos/publico";
import { aInstante, esFechaValida, esHoraValida, finDelDia } from "@/lib/fechas";
import { validarHorario, type RangoDia } from "@/lib/horario";
import type { EstadoCita } from "@/types/db";

/**
 * Acciones del panel. Cada una verifica la sesión de administrador y usa el
 * cliente del barbero (RLS). Después de cambiar algo, refresca la página.
 */

export type Resultado = { ok: true; aviso?: string } | { ok: false; error: string };

const SIN_SESION: Resultado = { ok: false, error: "Tu sesión expiró. Vuelve a entrar." };

// ---------------------------------------------------------------- Citas

const ESTADOS: EstadoCita[] = ["confirmada", "cancelada", "completada", "no_asistio"];

export async function cambiarEstadoCita(id: string, estado: EstadoCita): Promise<Resultado> {
  const admin = await getAdmin();
  if (!admin) return SIN_SESION;
  if (!ESTADOS.includes(estado)) return { ok: false, error: "Estado inválido." };

  const { error } = await admin.supabase.from("citas").update({ estado }).eq("id", id);
  if (error) {
    if (error.code === "23P01") {
      return { ok: false, error: "No se puede reactivar: ese horario ya lo ocupa otra cita." };
    }
    console.error("[cambiarEstadoCita]", error);
    return { ok: false, error: "No se pudo actualizar la cita." };
  }
  refresh();
  return { ok: true };
}

// ---------------------------------------------------------------- Bloqueos

export type DatosBloqueo =
  | { tipo: "horas"; fecha: string; horaInicio: string; horaFin: string; motivo: string }
  | { tipo: "dias"; desde: string; hasta: string; motivo: string };

export async function crearBloqueo(datos: DatosBloqueo): Promise<Resultado> {
  const admin = await getAdmin();
  if (!admin) return SIN_SESION;

  let inicio: Date;
  let fin: Date;
  if (datos.tipo === "horas") {
    if (!esFechaValida(datos.fecha) || !esHoraValida(datos.horaInicio) || !esHoraValida(datos.horaFin)) {
      return { ok: false, error: "Completa la fecha y las horas." };
    }
    inicio = aInstante(datos.fecha, datos.horaInicio);
    fin = aInstante(datos.fecha, datos.horaFin);
  } else {
    if (!esFechaValida(datos.desde) || !esFechaValida(datos.hasta)) {
      return { ok: false, error: "Completa las fechas." };
    }
    inicio = aInstante(datos.desde, "00:00");
    fin = finDelDia(datos.hasta);
  }
  if (fin <= inicio) return { ok: false, error: "El final debe ser después del inicio." };

  const motivo = datos.motivo.trim().slice(0, 120) || null;
  const { error } = await admin.supabase
    .from("bloqueos")
    .insert({ inicio: inicio.toISOString(), fin: fin.toISOString(), motivo });
  if (error) {
    console.error("[crearBloqueo]", error);
    return { ok: false, error: "No se pudo guardar el bloqueo." };
  }

  // Avisar si ya había citas en ese tiempo (no se cancelan solas).
  const { count } = await admin.supabase
    .from("citas")
    .select("id", { count: "exact", head: true })
    .eq("estado", "confirmada")
    .lt("inicio", fin.toISOString())
    .gt("fin", inicio.toISOString());

  refresh();
  return count
    ? {
        ok: true,
        aviso: `Ojo: hay ${count} cita(s) confirmada(s) en ese horario. Revísalas en la agenda; no se cancelan solas.`,
      }
    : { ok: true };
}

export async function eliminarBloqueo(id: string): Promise<Resultado> {
  const admin = await getAdmin();
  if (!admin) return SIN_SESION;

  const { error } = await admin.supabase.from("bloqueos").delete().eq("id", id);
  if (error) {
    console.error("[eliminarBloqueo]", error);
    return { ok: false, error: "No se pudo eliminar el bloqueo." };
  }
  refresh();
  return { ok: true };
}

// ---------------------------------------------------------------- Servicios

export type DatosServicio = {
  id?: string;
  nombre: string;
  descripcion: string;
  precio: number;
  duracion_min: number;
  activo: boolean;
  orden: number;
};

function validarServicio(s: DatosServicio): string | null {
  const nombre = s.nombre.trim();
  if (nombre.length < 2 || nombre.length > 80) return "El nombre debe tener entre 2 y 80 caracteres.";
  if (s.descripcion.length > 300) return "La descripción es demasiado larga (máx. 300).";
  if (!Number.isFinite(s.precio) || s.precio < 0) return "Precio inválido.";
  if (!Number.isInteger(s.duracion_min) || s.duracion_min < 5 || s.duracion_min > 480) {
    return "La duración debe estar entre 5 y 480 minutos.";
  }
  if (!Number.isInteger(s.orden)) return "El orden debe ser un número entero.";
  return null;
}

export async function guardarServicio(datos: DatosServicio): Promise<Resultado> {
  const admin = await getAdmin();
  if (!admin) return SIN_SESION;

  const error = validarServicio(datos);
  if (error) return { ok: false, error };

  const fila = {
    nombre: datos.nombre.trim(),
    descripcion: datos.descripcion.trim() || null,
    precio: datos.precio,
    duracion_min: datos.duracion_min,
    activo: datos.activo,
    orden: datos.orden,
  };

  const { error: errorDb } = datos.id
    ? await admin.supabase.from("servicios").update(fila).eq("id", datos.id)
    : await admin.supabase.from("servicios").insert(fila);

  if (errorDb) {
    console.error("[guardarServicio]", errorDb);
    return { ok: false, error: "No se pudo guardar el servicio." };
  }
  updateTag(TAG_SERVICIOS);
  refresh();
  return { ok: true, aviso: "Servicio guardado." };
}

export async function eliminarServicio(id: string): Promise<Resultado> {
  const admin = await getAdmin();
  if (!admin) return SIN_SESION;

  const { error } = await admin.supabase.from("servicios").delete().eq("id", id);
  if (error) {
    if (error.code === "23503") {
      return { ok: false, error: "Este servicio tiene citas registradas. Mejor desactívalo." };
    }
    console.error("[eliminarServicio]", error);
    return { ok: false, error: "No se pudo eliminar el servicio." };
  }
  updateTag(TAG_SERVICIOS);
  refresh();
  return { ok: true };
}

// ---------------------------------------------------------------- Horario

/** Reemplaza el horario semanal completo. */
export async function guardarHorario(rangos: RangoDia[]): Promise<Resultado> {
  const admin = await getAdmin();
  if (!admin) return SIN_SESION;

  const error = validarHorario(rangos);
  if (error) return { ok: false, error };

  const { supabase } = admin;
  const { data: anterior, error: errorLectura } = await supabase
    .from("horarios")
    .select("dia_semana, hora_inicio, hora_fin");
  if (errorLectura) return { ok: false, error: "No se pudo leer el horario actual." };

  // Borra y vuelve a insertar. Si la inserción falla, restaura el anterior.
  const { error: errorBorrado } = await supabase.from("horarios").delete().gte("dia_semana", 0);
  if (errorBorrado) return { ok: false, error: "No se pudo actualizar el horario." };

  const nuevas = rangos.map((r) => ({
    dia_semana: r.dia_semana,
    hora_inicio: r.hora_inicio,
    hora_fin: r.hora_fin,
  }));
  const { error: errorInsercion } = nuevas.length
    ? await supabase.from("horarios").insert(nuevas)
    : { error: null };

  if (errorInsercion) {
    console.error("[guardarHorario]", errorInsercion);
    if (anterior.length) await supabase.from("horarios").insert(anterior);
    return { ok: false, error: "No se pudo guardar el horario; se mantuvo el anterior." };
  }

  updateTag(TAG_HORARIOS);
  refresh();
  return { ok: true, aviso: "Horario guardado." };
}
