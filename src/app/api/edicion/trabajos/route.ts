import { trabajosEdicion } from "@/engine/motor";
import { autorizado } from "../../autorizar";

/** GET /api/edicion/trabajos?formato=horizontal|vertical → trabajos de edición esperando. */
export async function GET(req: Request) {
  if (!autorizado(req, "EDICION_TOKEN")) return Response.json({ error: "No autorizado" }, { status: 401 });
  const formato = new URL(req.url).searchParams.get("formato");
  if (formato === "horizontal" || formato === "vertical") return Response.json(await trabajosEdicion(formato));
  if (formato) return Response.json({ error: "formato debe ser horizontal o vertical" }, { status: 400 });
  return Response.json(await trabajosEdicion());
}
