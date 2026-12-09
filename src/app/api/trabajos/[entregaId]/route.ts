import { entregarResultado } from "@/engine/motor";
import { autorizado } from "../../autorizar";

/** POST /api/trabajos/{entregaId} con { salida } (objeto o texto JSON) → pendiente de aprobación. */
export async function POST(req: Request, ctx: RouteContext<"/api/trabajos/[entregaId]">) {
  if (!autorizado(req, "OUTLIER_TOKEN")) return Response.json({ error: "No autorizado" }, { status: 401 });
  const { entregaId } = await ctx.params;
  let cuerpo: { salida?: unknown; origen?: string };
  try {
    cuerpo = await req.json();
  } catch {
    return Response.json({ error: "El cuerpo tiene que ser JSON" }, { status: 400 });
  }
  if (cuerpo.salida === undefined) return Response.json({ error: "Falta 'salida'" }, { status: 400 });
  const { status, ...resto } = await entregarResultado(entregaId, cuerpo.salida, cuerpo.origen ?? "skill de Outlier");
  return Response.json(resto, { status });
}
