/**
 * Copia del enchufe de Edición de la app (src/agents/edicion/contrato.ts y
 * src/core/evidencia.ts). El puente es un paquete aparte que corre en la PC de edición,
 * así que no importa código de la app: si el contrato cambia allá, se actualiza acá.
 * Outlier vuelve a validar todo al recibirlo (400 si no cumple el esquema, 422 si falta
 * respaldo), esta copia sirve para avisar antes de mandar.
 */
import { z } from "zod";

export type FormatoEdicion = "horizontal" | "vertical";

export const Respaldo = z.object({
  nivel: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  fuente: z.string(),
  datos: z.string(),
  adaptacion: z.string(),
  probarConExperimento: z.boolean(),
});
export type Respaldo = z.infer<typeof Respaldo>;

export const Decision = z.object({
  decision: z.string(),
  porQue: z.string(),
  respaldo: z.array(Respaldo),
});
export type Decision = z.infer<typeof Decision>;

export interface EntradaEdicion {
  formato: FormatoEdicion;
  cliente: { nombre: string; modo: string; foco: string; nicho: string };
  ficha: unknown;
  insumosAprobados: Record<string, unknown>;
  materiales: { tipo: string; titulo: string; contenido: string }[];
  indicaciones?: string;
  versionDevuelta?: { salidaAnterior: unknown; comentarios: string | null };
}

export interface TrabajoEdicion {
  entregaId: string;
  version: number;
  creadaEn: string;
  entrada: EntradaEdicion;
}

export const SalidaEdicion = z.object({
  videoUrl: z.string().url(),
  proyectoUrl: z.string().url().optional(),
  duracionSegundos: z.number().positive(),
  notasDeEdicion: z.string(),
  decisiones: z.array(Decision),
  marcas: z.array(z.object({ segundo: z.number(), etiqueta: z.string() })).default([]),
  musica: z.array(z.object({ tema: z.string(), licencia: z.string() })).default([]),
});
export type SalidaEdicion = z.infer<typeof SalidaEdicion>;

/** Misma regla que validarEvidencia de la app: toda decisión con respaldo completo. */
export function problemasDeRespaldo(decisiones: Decision[]): string[] {
  const problemas: string[] = [];
  decisiones.forEach((d, i) => {
    const ruta = `decisiones[${i}]`;
    if (d.respaldo.length === 0) problemas.push(`${ruta}: decisión sin respaldo.`);
    d.respaldo.forEach((r, j) => {
      if (!r.fuente.trim()) problemas.push(`${ruta}.respaldo[${j}]: sin fuente.`);
      if (!r.datos.trim()) problemas.push(`${ruta}.respaldo[${j}]: sin números.`);
      if (r.nivel === 3 && !r.adaptacion.trim())
        problemas.push(`${ruta}.respaldo[${j}]: nivel 3 sin explicar la adaptación al nicho.`);
    });
  });
  return problemas;
}
