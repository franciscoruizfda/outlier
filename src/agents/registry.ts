import type { AgentDef, AreaId } from "@/core/types";
import { EXTERNOS } from "./catalogo";
import { AGENTES_INTELIGENCIA } from "./inteligencia";
import { AGENTES_PRODUCCION } from "./produccion";
import { AGENTES_PUBLICACION_GROWTH } from "./publicacion-growth";
import { AGENTES_COMERCIAL } from "./comercial";

/** Orden en que se muestran (sigue el Figma, Versión 2). */
const ORDEN = [
  "prospeccion", "diagnostico", "propuesta", "onboarding", "captacion", "contacto", "retencion", "gestor-cuenta",
  "audiencia", "competencia", "estadisticas", "tendencias", "estratega",
  "direccion-creativa", "planificador", "titulos", "guion-horizontal", "guion-vertical",
  "edicion-horizontal", "edicion-vertical", "reutilizacion", "miniaturas", "rrss", "branding", "copywriter", "control-calidad",
  "publicador",
  "medicion", "rendimiento", "experimentacion", "optimizacion", "comunidad",
];

const TODOS: AgentDef[] = [
  ...AGENTES_COMERCIAL,
  ...AGENTES_INTELIGENCIA,
  ...AGENTES_PRODUCCION,
  ...AGENTES_PUBLICACION_GROWTH,
  ...EXTERNOS,
] as AgentDef[];

const porId = new Map(TODOS.map((a) => [a.id, a]));

export const AGENTES: AgentDef[] = [
  ...ORDEN.filter((id) => porId.has(id)).map((id) => porId.get(id)!),
  ...TODOS.filter((a) => !ORDEN.includes(a.id)),
];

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

/** Orden de los pasos en la interfaz: Comercial va al final (reportes y renovación). */
export const ORDEN_CICLO: AreaId[] = ["inteligencia", "produccion", "publicacion", "growth", "comercial"];
