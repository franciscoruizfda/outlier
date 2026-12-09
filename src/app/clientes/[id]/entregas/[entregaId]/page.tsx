import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { agente } from "@/agents/registry";
import { decidirEntrega } from "@/app/acciones";
import { Boton, campo, Estado, Tarjeta, Titulo, Valor } from "@/app/ui";
import { AvisoError } from "@/app/ui";
import { Refrescar } from "../../refrescar";

export const dynamic = "force-dynamic";

export default async function EntregaPagina({ params, searchParams }: PageProps<"/clientes/[id]/entregas/[entregaId]">) {
  const { id, entregaId } = await params;
  const { error } = await searchParams;
  const d = await db();
  const [e] = await d.select().from(schema.entregas).where(eq(schema.entregas.id, entregaId));
  if (!e || e.clienteId !== id) notFound();
  const [cliente] = await d.select().from(schema.clientes).where(eq(schema.clientes.id, id));
  const a = agente(e.agenteId);
  const aprobadores = cliente.modo === "agencia" ? ["Ger", "Fran"] : ["Usuario"];

  return (
    <div className="max-w-4xl">
      {e.estado === "corriendo" && <Refrescar />}
      <AvisoError error={error} />
      <Link href={`/clientes/${id}`} className="text-sm text-zinc-500 hover:text-zinc-900">
        ← {cliente.nombre}
      </Link>
      <Titulo sub={a.resumen}>
        {a.nombre} · v{e.version}
      </Titulo>
      <div className="mb-6 flex items-center gap-3 text-sm">
        <Estado estado={e.estado} />
        {e.decididaPor && (
          <span className="text-zinc-500">
            {e.estado === "aprobada" ? "Aprobó" : "Devolvió"} {e.decididaPor}
          </span>
        )}
        {e.modelo && <span className="text-xs text-zinc-400">{e.modelo}</span>}
      </div>

      {e.indicaciones && (
        <Tarjeta className="mb-4 text-sm">
          <b>Indicaciones:</b> {e.indicaciones}
        </Tarjeta>
      )}
      {e.comentarios && (
        <Tarjeta className="mb-4 border-rose-200 bg-rose-50 text-sm">
          <b>Comentarios de la revisión:</b> {e.comentarios}
        </Tarjeta>
      )}
      {e.error && (
        <Tarjeta className="mb-4 whitespace-pre-wrap border-red-200 bg-red-50 text-sm text-red-800">{e.error}</Tarjeta>
      )}

      {e.estado === "corriendo" ? (
        <Tarjeta className="text-sm text-zinc-600">
          El agente está trabajando. Esta página se actualiza sola cuando termina.
        </Tarjeta>
      ) : e.salida ? (
        <Tarjeta>
          <Valor valor={e.salida} />
        </Tarjeta>
      ) : null}

      {e.estado === "pendiente" && (
        <Tarjeta className="mt-6">
          <form action={decidirEntrega} className="space-y-3">
            <input type="hidden" name="entregaId" value={e.id} />
            <input type="hidden" name="clienteId" value={id} />
            <div className="flex items-center gap-3 text-sm">
              <span className="font-medium">Revisa:</span>
              <select name="quien" className={`${campo} w-40`}>
                {aprobadores.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </div>
            <textarea
              name="comentarios"
              rows={3}
              placeholder="Comentarios. Obligatorios si la devolvés: decí qué corregir."
              className={campo}
            />
            <div className="flex gap-2">
              <Boton type="submit" name="decision" value="aprobar">
                Aprobar y pasar al siguiente
              </Boton>
              <Boton type="submit" name="decision" value="devolver" variante="peligro">
                Devolver con comentarios
              </Boton>
            </div>
          </form>
        </Tarjeta>
      )}

      <details className="mt-6">
        <summary className="cursor-pointer text-xs text-zinc-500">Ver lo que recibió el agente</summary>
        <pre className="mt-2 max-h-96 overflow-auto rounded-lg bg-zinc-900 p-3 text-xs text-zinc-100">
          {JSON.stringify(e.entrada, null, 2)}
        </pre>
      </details>
    </div>
  );
}
