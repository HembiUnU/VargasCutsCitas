/** Validaciones de los datos del cliente. Sin dependencias (navegador y servidor). */

/**
 * Deja solo los dígitos. Si escribieron la lada de país (+52 / 52) con
 * un número de 10 dígitos, la quita.
 */
export function normalizarTelefono(valor: string): string {
  const digitos = valor.replace(/\D/g, "");
  if (digitos.length === 12 && digitos.startsWith("52")) return digitos.slice(2);
  return digitos;
}

export function validarTelefono(valor: string): string | null {
  const tel = normalizarTelefono(valor);
  if (!tel) return "Escribe tu teléfono.";
  if (!/^\d{10}$/.test(tel)) return "El teléfono debe tener 10 dígitos.";
  return null;
}

export function normalizarNombre(valor: string): string {
  return valor.trim().replace(/\s+/g, " ");
}

export function validarNombre(valor: string): string | null {
  const nombre = normalizarNombre(valor);
  if (nombre.length < 2) return "Escribe tu nombre.";
  if (nombre.length > 80) return "El nombre es demasiado largo.";
  if (!/\p{L}/u.test(nombre)) return "Escribe un nombre válido.";
  return null;
}

/** "9981234567" → "998 123 4567" */
export function formatearTelefono(tel: string): string {
  return tel.replace(/^(\d{3})(\d{3})(\d{4})$/, "$1 $2 $3");
}
