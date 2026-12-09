import { trabajosClaude } from "@/engine/motor";
import { autorizado } from "../autorizar";

/**
 * GET /api/trabajos → entregas esperando que Claude razone (skill de Outlier).
 * Cada trabajo trae: entregaId, agente, sistema (principios + instrucciones del agente),
 * mensaje (la entrada), esquema (JSON Schema de la salida) y usaWeb.
 */
export async function GET(req: Request) {
  if (!autorizado(req, "OUTLIER_TOKEN")) return Response.json({ error: "No autorizado" }, { status: 401 });
  return Response.json(await trabajosClaude());
}
