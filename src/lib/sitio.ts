/**
 * URL pública del sitio, para links absolutos (calendario, Telegram).
 * Orden: NEXT_PUBLIC_SITE_URL (si la defines, p. ej. con tu dominio propio)
 *      → dominio de producción que Vercel asigna automáticamente
 *      → localhost en desarrollo.
 */
export function urlSitio(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return "http://localhost:3000";
}

export function urlCita(token: string): string {
  return `${urlSitio()}/cita/${token}`;
}
