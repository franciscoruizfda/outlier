import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { agente, existeAgente } from "@/agents/registry";
import { autorizado } from "../../autorizar";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * GET /api/biblioteca/<id> → el contenido completo de un elemento de la biblioteca del cliente
 * (una entrega o respuesta aprobada, o un recurso cargado para un agente). Lo usa la skill de
 * Outlier cuando un agente necesita más que el extracto que recibe en "bibliotecaDelCliente".
 */
export async function GET(req: Request, ctx: RouteContext<"/api/biblioteca/[id]">) {
  if (!autorizado(req, "OUTLIER_TOKEN")) return Response.json({ error: "No autorizado" }, { status: 401 });
  const { id } = await ctx.params;
  if (!UUID.test(id)) return Response.json({ error: "No encontrado" }, { status: 404 });
  const d = await db();
  const [e] = await d.select().from(schema.entregas).where(eq(schema.entregas.id, id));
  if (e && e.estado === "aprobada" && existeAgente(e.agenteId))
    return Response.json({
      id: e.id,
      tipo: e.tipo,
      agente: agente(e.agenteId).nombre,
      version: e.version,
      pedido: e.indicaciones || undefined,
      aprobadaPor: e.decididaPor,
      fecha: e.decididaEn,
      contenido: e.salida,
    });
  const [m] = await d.select().from(schema.materiales).where(eq(schema.materiales.id, id));
  if (m && m.agenteId && existeAgente(m.agenteId))
    return Response.json({ id: m.id, tipo: "recurso", agente: agente(m.agenteId).nombre, titulo: m.titulo, contenido: m.contenido, fecha: m.creadoEn });
  return Response.json({ error: "No encontrado" }, { status: 404 });
}
