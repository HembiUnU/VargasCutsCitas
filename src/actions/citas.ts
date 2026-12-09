"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import { REGLAS_AGENDA } from "@/config/negocio";
import { puedeCancelar } from "@/lib/cancelacion";
import { getHorasLibres } from "@/lib/datos/agenda";
import { getCitaPorToken } from "@/lib/datos/citas";
import { estaEnRango } from "@/lib/disponibilidad";
import { aInstante, esFechaValida, esHoraValida, fechaCancun, sumarMinutos } from "@/lib/fechas";
import { mensajeCitaCancelada, mensajeNuevaCita } from "@/lib/mensajes";
import { crearClienteAdmin } from "@/lib/supabase/admin";
import { notificarBarbero } from "@/lib/telegram";
import {
  normalizarNombre,
  normalizarTelefono,
  validarNombre,
  validarTelefono,
} from "@/lib/validaciones";

export type DatosNuevaCita = {
  servicioId: string;
  fecha: string;
  hora: string;
  nombre: string;
  telefono: string;
};

export type ResultadoCrearCita = {
  error: string;
  /** El horario ya no está disponible: el cliente debe elegir otro. */
  horarioOcupado?: boolean;
  campos?: { nombre?: string; telefono?: string };
};

const HORARIO_OCUPADO = "Ese horario se acaba de ocupar, elige otro.";

/**
 * Crea una cita. Todo se valida de nuevo en el servidor (nunca se confía en
 * el navegador). Si todo sale bien, redirige a la confirmación.
 */
export async function crearCita(datos: DatosNuevaCita): Promise<ResultadoCrearCita> {
  // 1. Datos del cliente
  const errorNombre = validarNombre(datos.nombre);
  const errorTelefono = validarTelefono(datos.telefono);
  if (errorNombre || errorTelefono) {
    return {
      error: "Revisa tus datos.",
      campos: { nombre: errorNombre ?? undefined, telefono: errorTelefono ?? undefined },
    };
  }

  // 2. Fecha y hora
  const { fecha, hora } = datos;
  if (!esFechaValida(fecha) || !esHoraValida(hora)) {
    return { error: "Fecha u hora inválida." };
  }
  if (!estaEnRango(fecha, fechaCancun(new Date()), REGLAS_AGENDA.diasMaximos)) {
    return { error: "Esa fecha no está disponible.", horarioOcupado: true };
  }

  const supabase = crearClienteAdmin();

  // 3. Servicio (activo) y su duración/precio actuales
  const { data: servicio } = await supabase
    .from("servicios")
    .select("id, nombre, duracion_min, precio")
    .eq("id", datos.servicioId)
    .eq("activo", true)
    .maybeSingle();
  if (!servicio) return { error: "Ese servicio ya no está disponible." };

  // 4. La hora debe seguir libre (horario, bloqueos, citas, anticipación)
  const libres = await getHorasLibres(fecha, servicio.duracion_min);
  if (!libres.includes(hora)) return { error: HORARIO_OCUPADO, horarioOcupado: true };

  // 5. Guardar. El exclusion constraint evita empalmes si dos personas
  //    confirman el mismo horario al mismo tiempo.
  const inicio = aInstante(fecha, hora);
  const nombre = normalizarNombre(datos.nombre);
  const telefono = normalizarTelefono(datos.telefono);
  const { data: cita, error } = await supabase
    .from("citas")
    .insert({
      servicio_id: servicio.id,
      cliente_nombre: nombre,
      cliente_telefono: telefono,
      precio: servicio.precio,
      inicio: inicio.toISOString(),
      fin: sumarMinutos(inicio, servicio.duracion_min).toISOString(),
    })
    .select("id, token_cancelacion")
    .single();

  if (error) {
    if (error.code === "23P01") return { error: HORARIO_OCUPADO, horarioOcupado: true };
    console.error("[crearCita]", error);
    return { error: "No pudimos guardar tu cita. Intenta de nuevo en un momento." };
  }

  // 6. Avisar al barbero DESPUÉS de responder: si Telegram falla, la cita ya
  //    quedó guardada y el cliente no espera ni ve ningún error.
  after(() =>
    notificarBarbero(
      mensajeNuevaCita({
        clienteNombre: nombre,
        clienteTelefono: telefono,
        servicio: servicio.nombre,
        precio: servicio.precio,
        fecha,
        hora,
      }),
    ),
  );

  redirect(`/agendar/confirmacion?token=${cita.token_cancelacion}`);
}

export type ResultadoCancelar = { ok: true } | { ok: false; error: string };

/** Cancela una cita con su token, solo si faltan más de N horas. */
export async function cancelarCita(token: string): Promise<ResultadoCancelar> {
  const cita = await getCitaPorToken(token);
  if (!cita) return { ok: false, error: "No encontramos tu cita." };
  if (cita.estado !== "confirmada") return { ok: false, error: "Esta cita ya no está activa." };

  const horas = REGLAS_AGENDA.horasMinimasCancelacion;
  if (!puedeCancelar(cita.inicio, new Date(), horas)) {
    return {
      ok: false,
      error: `Faltan menos de ${horas} horas para tu cita: ya no se puede cancelar en línea. Escríbenos por WhatsApp.`,
    };
  }

  // La condición estado = 'confirmada' evita cancelar dos veces.
  const { data, error } = await crearClienteAdmin()
    .from("citas")
    .update({ estado: "cancelada" })
    .eq("token_cancelacion", token)
    .eq("estado", "confirmada")
    .select("id");

  if (error) {
    console.error("[cancelarCita]", error);
    return { ok: false, error: "No pudimos cancelar tu cita. Intenta de nuevo." };
  }
  if (data.length === 0) return { ok: false, error: "Esta cita ya no está activa." };

  after(() => notificarBarbero(mensajeCitaCancelada(cita)));

  return { ok: true };
}
