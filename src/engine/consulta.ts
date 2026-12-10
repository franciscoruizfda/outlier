import { z } from "zod";
import type { AgentDef } from "@/core/types";

/** Lo que devuelve un agente cuando le hablan por su chat. */
export const SalidaConsulta = z.object({
  titulo: z.string().describe("Título corto para guardarlo en la biblioteca (máximo 8 palabras)."),
  respuesta: z
    .string()
    .describe(
      "La respuesta completa, lista para usar y fácil de leer. Si das varias ideas u opciones, una sección por cada una que empiece con '## ' y su nombre; debajo, una o dos líneas de qué es, un párrafo que empiece con '**Por qué:**' y otro con '**Respaldo:**' (nivel, título del video, creador y link). Podés usar listas con guiones y **negritas**.",
    ),
  usoDeLaBiblioteca: z
    .array(z.string())
    .describe("Qué elementos de la biblioteca del cliente usaste (agente y título o fecha). Vacío si ninguno."),
});

const MODO_CHAT = `

Modo chat: ahora no estás haciendo tu entrega del ciclo. Ger o Fran te hablan directamente por tu chat para pedirte algo más: variantes, profundizar una parte, corregir algo puntual, ideas extra o una pregunta sobre tu trabajo.
- Respondé exactamente lo que piden, desde tu rol y con tu método. No rehagas la entrega completa salvo que lo pidan.
- Usá lo que ya sabés del cliente: su ficha, los insumos, tu última entrega ("tuUltimaEntrega"), la conversación anterior y la biblioteca del cliente ("bibliotecaDelCliente"), donde está todo lo que aprobaron los demás agentes.
- Las reglas de respaldo siguen valiendo: nada de números, cuentas ni casos inventados. Si falta un dato, decilo.
- Ordená la respuesta para leerla de un vistazo: arrancá con una línea que resuma, después una sección "## " por idea (ordenadas de la más fuerte a la más débil), cada una con qué es en una o dos oraciones, "**Por qué:**" en una oración y "**Respaldo:**" con el título del video, el creador y el link. Nada de bloques largos sin separar.
- Si el pedido cambia algo que tendría que estar en tu entrega oficial, sugerí al final pedir una nueva versión.`;

/** El mismo agente, con las instrucciones y la salida del modo chat. */
export function defConsulta(def: AgentDef): AgentDef {
  return {
    ...def,
    instrucciones: def.instrucciones ? def.instrucciones + MODO_CHAT : def.instrucciones,
    salida: SalidaConsulta,
  } as AgentDef;
}

/** Un extracto corto de cualquier salida, para el índice de la biblioteca. */
export function resumenDe(salida: unknown, largo = 280): string {
  if (!salida || typeof salida !== "object") return "";
  const o = salida as Record<string, unknown>;
  const texto =
    (typeof o.titulo === "string" && typeof o.respuesta === "string" && `${o.titulo}: ${o.respuesta}`) ||
    (typeof o.resumen === "string" && o.resumen) ||
    textosDe(salida, largo).join(" · ");
  return texto.length > largo ? texto.slice(0, largo - 1) + "…" : texto;
}

/** Los primeros textos que aparecen en una salida, para mostrarla sin JSON crudo. */
function textosDe(v: unknown, largo: number, acc: string[] = []): string[] {
  if (acc.join(" · ").length >= largo) return acc;
  if (typeof v === "string") {
    if (v.trim().length > 3) acc.push(v.trim());
  } else if (Array.isArray(v)) {
    for (const x of v) textosDe(x, largo, acc);
  } else if (v && typeof v === "object") {
    for (const [k, x] of Object.entries(v)) if (!["respaldo", "descartado", "id"].includes(k)) textosDe(x, largo, acc);
  }
  return acc;
}
