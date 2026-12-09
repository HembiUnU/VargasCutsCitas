import "server-only";

/**
 * Envía un mensaje al barbero por su bot de Telegram.
 *
 * Nunca lanza errores: si Telegram falla (o no está configurado) solo se
 * registra en los logs y devuelve false. Así un problema con Telegram jamás
 * impide guardar o cancelar una cita.
 */
export async function notificarBarbero(mensaje: string): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    console.warn("[telegram] Falta TELEGRAM_BOT_TOKEN o TELEGRAM_CHAT_ID; aviso no enviado.");
    return false;
  }

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: mensaje, disable_web_page_preview: true }),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });

    if (!res.ok) {
      // La respuesta de Telegram no incluye el token, es seguro registrarla.
      console.error(`[telegram] Error ${res.status}: ${await res.text()}`);
      return false;
    }
    return true;
  } catch (error) {
    console.error("[telegram] No se pudo enviar el aviso:", error instanceof Error ? error.message : error);
    return false;
  }
}
