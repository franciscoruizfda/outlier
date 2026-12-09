/**
 * CONTRATO DE EDICIÓN (Edición horizontal y Edición vertical)
 *
 * Los agentes de edición se desarrollan por fuera de este código (carpetas /editing y
 * /bridge). Outlier no los implementa: arma lo que reciben, espera lo que devuelven y lo
 * pone "pendiente de aprobación" como cualquier otra entrega.
 *
 * Cómo se conectan (cola por HTTP, pensada para un puente que corre en la PC de edición):
 *
 *   1. En la app, alguien aprueba el guion y aprieta "Enviar a edición". Outlier crea una
 *      entrega en estado "corriendo" con una `EntradaEdicion` como entrada.
 *   2. El puente pide trabajos:   GET  /api/edicion/trabajos?formato=horizontal|vertical
 *      → `TrabajoEdicion[]` (las entregas de edición en "corriendo").
 *   3. Cuando termina, entrega:   POST /api/edicion/trabajos/{entregaId}
 *      con un `SalidaEdicion` en el cuerpo (JSON).  → 200 { estado: "pendiente" }
 *      Si algo falla:            POST /api/edicion/trabajos/{entregaId}  { "error": "motivo" }
 *   4. Outlier valida la salida (incluida la regla de respaldo en `decisiones`) y la deja
 *      pendiente de aprobación. Si se devuelve, el siguiente trabajo trae `versionDevuelta`.
 *
 * Autenticación: header `Authorization: Bearer <EDICION_TOKEN>` (variable de entorno).
 */
import { z } from "zod";
import { Decision } from "@/core/evidencia";
import type { FichaCliente } from "@/core/ficha";
import type { Foco, Modo } from "@/core/types";

export type FormatoEdicion = "horizontal" | "vertical";

export const AGENTE_POR_FORMATO: Record<FormatoEdicion, string> = {
  horizontal: "edicion-horizontal",
  vertical: "edicion-vertical",
};

export interface EntradaEdicion {
  formato: FormatoEdicion;
  cliente: { nombre: string; modo: Modo; foco: Foco; nicho: string };
  /** Ficha aprobada del Estratega (público, tono, pilares, KPI). */
  ficha: FichaCliente | null;
  /**
   * Salidas aprobadas que le sirven a edición, por nombre de agente: brief de Dirección
   * creativa, guion (horizontal o vertical), títulos y empaquetado y, en vertical, los clips
   * sugeridos por Reutilización.
   */
  insumosAprobados: Record<string, unknown>;
  /** Material cargado en la app (marca, referencias, links a brutos). */
  materiales: { tipo: string; titulo: string; contenido: string }[];
  /** Indicaciones de la persona que mandó a editar. */
  indicaciones?: string;
  /** Si la versión anterior se devolvió: lo que se entregó y qué corregir. */
  versionDevuelta?: { salidaAnterior: unknown; comentarios: string | null };
}

export interface TrabajoEdicion {
  entregaId: string;
  version: number;
  creadaEn: string;
  entrada: EntradaEdicion;
}

export const SalidaEdicion = z.object({
  /** URL al video exportado (o carpeta con los exportes por plataforma). */
  videoUrl: z.string().url(),
  /** URL al proyecto de Premiere / After Effects, para retoques humanos. */
  proyectoUrl: z.string().url().optional(),
  duracionSegundos: z.number().positive(),
  /** Notas de edición: ritmo, ganchos, recursos usados. */
  notasDeEdicion: z.string(),
  /** Decisiones creativas con su respaldo (nivel 1-3), igual que el resto de los agentes. */
  decisiones: z.array(Decision),
  /** Marcas de tiempo para capítulos (Publicación) y momentos fuertes (Reutilización). */
  marcas: z.array(z.object({ segundo: z.number(), etiqueta: z.string() })).default([]),
  /** Música y efectos con su licencia: lo revisa Control de calidad. */
  musica: z.array(z.object({ tema: z.string(), licencia: z.string() })).default([]),
});
export type SalidaEdicion = z.infer<typeof SalidaEdicion>;
