import type { AgentDef, AreaId } from "@/core/types";
import { PENDIENTES } from "./catalogo";
import { AGENTES_INTELIGENCIA } from "./inteligencia";

/** Todos los agentes de Outlier. Los "listo" sobrescriben su entrada del catálogo. */
const LISTOS: AgentDef[] = [...AGENTES_INTELIGENCIA] as AgentDef[];

const porId = new Map<string, AgentDef>();
for (const a of PENDIENTES) porId.set(a.id, a);
for (const a of LISTOS) porId.set(a.id, a);

export const AGENTES: AgentDef[] = [...porId.values()];

export function agente(id: string): AgentDef {
  const a = porId.get(id);
  if (!a) throw new Error(`Agente desconocido: ${id}`);
  return a;
}

export function existeAgente(id: string) {
  return porId.has(id);
}

export function agentesDeArea(area: AreaId) {
  return AGENTES.filter((a) => a.area === area);
}

/** Orden del ciclo para mostrar en la interfaz. */
export const ORDEN_CICLO: AreaId[] = ["comercial", "inteligencia", "produccion", "publicacion", "growth"];
