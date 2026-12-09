/**
 * Acceso del equipo. Solo Ger y Fran entran a la app interna y aprueban entregas
 * de clientes de agencia. El cliente nunca entra acá: ve sus resultados en /portal/<link>.
 *
 * Con OUTLIER_CLAVE definida, la app interna pide ingresar (nombre + clave) y la
 * cookie queda firmada con HMAC. Sin OUTLIER_CLAVE (uso local en tu PC) no pide
 * ingreso, pero igual solo deja aprobar como Ger o Fran.
 */

export const EQUIPO = ["Ger", "Fran"] as const;
export type Miembro = (typeof EQUIPO)[number];
export const COOKIE_SESION = "outlier_sesion";

export function esMiembro(nombre: string): nombre is Miembro {
  return (EQUIPO as readonly string[]).includes(nombre);
}

export function claveEquipo(): string | null {
  return process.env.OUTLIER_CLAVE?.trim() || null;
}

const codificador = new TextEncoder();

async function hmac(clave: string, texto: string) {
  const llave = await crypto.subtle.importKey("raw", codificador.encode(clave), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
  ]);
  const firma = await crypto.subtle.sign("HMAC", llave, codificador.encode(texto));
  return Array.from(new Uint8Array(firma), (b) => b.toString(16).padStart(2, "0")).join("");
}

function iguales(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export async function firmarSesion(nombre: Miembro, clave: string) {
  return `${nombre}.${await hmac(clave, `sesion:${nombre}`)}`;
}

/** Devuelve el miembro si la cookie es válida para la clave actual. */
export async function leerSesion(valor: string | undefined, clave: string): Promise<Miembro | null> {
  if (!valor) return null;
  const [nombre, firma] = valor.split(".");
  if (!nombre || !firma || !esMiembro(nombre)) return null;
  return iguales(firma, await hmac(clave, `sesion:${nombre}`)) ? nombre : null;
}

export async function claveCorrecta(intento: string, clave: string) {
  // Compara los HMAC para no filtrar el largo de la clave.
  return iguales(await hmac(clave, `clave:${intento}`), await hmac(clave, `clave:${clave}`));
}
