import "server-only";
import { existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type { AgentDef } from "@/core/types";
import { PRINCIPIOS } from "@/agents/principios";
import { INTRO_ENTRADA } from "./prompt";

export const MODELO_POR_DEFECTO = "claude-opus-5-5";

let cliente: Anthropic | null = null;
function anthropic() {
  cliente ??= new Anthropic();
  return cliente;
}

/**
 * Credenciales de Claude: ANTHROPIC_API_KEY, ANTHROPIC_AUTH_TOKEN o la sesión de `ant auth login`
 * (perfil guardado en ~/.config/anthropic). El SDK las encuentra solo, en ese orden.
 */
export function hayCredenciales() {
  if (process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN || process.env.ANTHROPIC_PROFILE) return true;
  const base = process.env.XDG_CONFIG_HOME ?? path.join(os.homedir(), ".config");
  return existsSync(path.join(base, "anthropic"));
}

export interface ResultadoClaude {
  salida: unknown;
  modelo: string;
  uso: unknown;
}

/**
 * Corre un agente: un pedido a Claude con los principios + las instrucciones del agente como
 * sistema, la entrada armada por el motor como mensaje, y salida estructurada con el esquema
 * del agente. Si el agente usa la web, maneja las pausas de la búsqueda (pause_turn).
 */
export async function correrConClaude(def: AgentDef, entrada: unknown): Promise<ResultadoClaude> {
  if (!def.salida || !def.instrucciones) throw new Error(`El agente ${def.id} todavía no tiene razonamiento escrito.`);

  if (!hayCredenciales()) throw new Error("Falta conectar Claude: corré `ant auth login` o poné ANTHROPIC_API_KEY en .env.local.");

  const modelo = def.modelo ?? MODELO_POR_DEFECTO;
  const messages: Anthropic.Beta.BetaMessageParam[] = [
    {
      role: "user",
      content:
`${INTRO_ENTRADA}\n\n${JSON.stringify(entrada, null, 2)}`,
    },
  ];

  for (let vuelta = 0; vuelta < 6; vuelta++) {
    const stream = anthropic().beta.messages.stream({
      model: modelo,
      max_tokens: 64000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      thinking: { type: "adaptive" },
      output_config: {
        effort: def.esfuerzo ?? "high",
        format: zodOutputFormat(def.salida),
      },
      system: [
        { type: "text", text: PRINCIPIOS },
        ...(def.conocimiento
          ? [
              { type: "text" as const, text: def.instrucciones },
              { type: "text" as const, text: def.conocimiento, cache_control: { type: "ephemeral" as const } },
            ]
          : [{ type: "text" as const, text: def.instrucciones, cache_control: { type: "ephemeral" as const } }]),
      ],
      tools: def.web ? [{ type: "web_search_20260318", name: "web_search", max_uses: 15 }] : undefined,
      messages,
    });
    const msg = await stream.finalMessage();

    if (msg.stop_reason === "pause_turn") {
      messages.push({ role: "assistant", content: msg.content as Anthropic.Beta.BetaContentBlockParam[] });
      continue;
    }
    if (msg.stop_reason === "refusal") {
      throw new Error(`Claude no quiso hacer esta entrega (${msg.stop_details?.category ?? "sin categoría"}).`);
    }
    if (msg.stop_reason === "max_tokens") {
      throw new Error("La salida quedó cortada por longitud. Probá con indicaciones más acotadas.");
    }
    const texto = msg.content
      .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === "text")
      .map((b) => b.text)
      .join("");
    const salida = def.salida.parse(JSON.parse(texto));
    return { salida, modelo: msg.model, uso: msg.usage };
  }
  throw new Error("La búsqueda web no terminó después de varias pausas.");
}
