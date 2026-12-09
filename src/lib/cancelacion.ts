/** Regla de cancelación en línea. Sin dependencias (servidor, navegador y pruebas). */

/** true si faltan MÁS de `horasMinimas` horas para la cita. */
export function puedeCancelar(inicio: string | Date, ahora: Date, horasMinimas: number): boolean {
  const faltanMs = new Date(inicio).getTime() - ahora.getTime();
  return faltanMs > horasMinimas * 60 * 60 * 1000;
}
