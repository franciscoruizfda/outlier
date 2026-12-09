import { completarEdicion } from "@/engine/motor";
import { autorizado } from "../../../autorizar";

/** POST /api/edicion/trabajos/{entregaId} con SalidaEdicion (o { error }) → queda pendiente de aprobación. */
export async function POST(req: Request, ctx: RouteContext<"/api/edicion/trabajos/[entregaId]">) {
  if (!autorizado(req, "EDICION_TOKEN")) return Response.json({ error: "No autorizado" }, { status: 401 });
  const { entregaId } = await ctx.params;
  let cuerpo: unknown;
  try {
    cuerpo = await req.json();
  } catch {
    return Response.json({ error: "El cuerpo tiene que ser JSON" }, { status: 400 });
  }
  const { status, ...resto } = await completarEdicion(entregaId, cuerpo);
  return Response.json(resto, { status });
}
