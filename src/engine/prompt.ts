import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { PRINCIPIOS } from "@/agents/principios";
import type { AgentDef } from "@/core/types";

export const INTRO_ENTRADA =
  "Este es tu insumo para esta entrega (JSON). Trabajá sobre él siguiendo tu método y respondé con la salida pedida.";

/** El esquema JSON de la salida de un agente (el mismo que usa la salida estructurada de la API). */
export function esquemaDeSalida(def: AgentDef) {
  if (!def.salida) throw new Error(`El agente ${def.id} no tiene salida definida.`);
  return zodOutputFormat(def.salida).schema;
}

/**
 * El pedido completo de un agente, independiente de quién lo ejecute: la API, la skill de
 * Outlier en Claude Code / Cowork, o una persona que lo copia y pega en claude.ai.
 */
export function armarPrompt(def: AgentDef, entrada: unknown) {
  if (!def.instrucciones) throw new Error(`El agente ${def.id} todavía no tiene razonamiento escrito.`);
  return {
    sistema: [PRINCIPIOS, def.instrucciones, def.conocimiento].filter(Boolean).join("\n\n"),
    mensaje: `${INTRO_ENTRADA}\n\n${JSON.stringify(entrada, null, 2)}`,
    esquema: esquemaDeSalida(def),
    usaWeb: Boolean(def.web),
  };
}

/** Versión en un solo texto, para copiar y pegar en claude.ai. */
export function promptParaCopiar(def: AgentDef, entrada: unknown) {
  const p = armarPrompt(def, entrada);
  return [
    p.sistema,
    p.usaWeb ? "Podés y conviene buscar en la web para encontrar casos con números (nivel 2 y 3)." : "",
    "FORMATO DE RESPUESTA: respondé únicamente con un objeto JSON válido (sin texto antes ni después, sin ```), que cumpla exactamente este esquema JSON:",
    JSON.stringify(p.esquema),
    "---",
    p.mensaje,
  ]
    .filter(Boolean)
    .join("\n\n");
}
