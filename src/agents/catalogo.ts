import type { AgentDef } from "@/core/types";

/**
 * Agentes externos: Edición horizontal y Edición vertical se desarrollan por fuera
 * (ver src/agents/edicion/contrato.ts). Acá solo ocupan su lugar en el ciclo.
 */
export const EXTERNOS: AgentDef[] = [
  {
    id: "edicion-horizontal",
    nombre: "Edición horizontal",
    area: "produccion",
    subarea: "Edición",
    resumen:
      "Edición senior de formato largo (YouTube y podcasts): edición persuasiva, retención, storytelling, B-roll, motion graphics y diseño sonoro. Lo desarrolla German.",
    modos: ["agencia", "usuario"],
    estado: "externo",
    insumos: ["guion-horizontal"],
    siguientes: ["reutilizacion", "copywriter"],
  },
  {
    id: "edicion-vertical",
    nombre: "Edición vertical",
    area: "produccion",
    subarea: "Edición",
    resumen:
      "Edición persuasiva y de alto impacto que frena el scroll; se adapta a vender o a contar una narrativa. Lo desarrolla German.",
    modos: ["agencia", "usuario"],
    estado: "externo",
    insumos: ["guion-vertical"],
    insumosOpcionales: ["reutilizacion"],
    siguientes: ["copywriter"],
  },
];
