import Link from "next/link";
import { notFound } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { agente, ORDEN_CICLO } from "@/agents/registry";
import { AREAS, TIPOS_MATERIAL } from "@/core/types";
import { estadoDelCiclo, type NodoCiclo } from "@/engine/motor";
import { agregarMaterial, borrarMaterial, correrAgente } from "@/app/acciones";
import { Boton, campo, Estado, Pildora, Tarjeta, Titulo, Valor } from "@/app/ui";
import { AvisoError } from "@/app/ui";
import { Refrescar } from "./refrescar";

export const dynamic = "force-dynamic";

export default async function Cliente({ params, searchParams }: PageProps<"/clientes/[id]">) {
  const { id } = await params;
  const { error } = await searchParams;
  const d = await db();
  const [cliente] = await d.select().from(schema.clientes).where(eq(schema.clientes.id, id));
  if (!cliente) notFound();
  const ciclo = await estadoDelCiclo(id);
  const materiales = await d
    .select()
    .from(schema.materiales)
    .where(eq(schema.materiales.clienteId, id))
    .orderBy(desc(schema.materiales.creadoEn));
  const estratega = ciclo.find((n) => n.agente.id === "estratega");
  const fichaAprobada = estratega?.ultima?.estado === "aprobada" ? (estratega.ultima.salida as { ficha: unknown }).ficha : null;
  const hayCorriendo = ciclo.some((n) => n.estado === "corriendo" || n.estado === "en-cola");

  return (
    <div className="max-w-6xl">
      {hayCorriendo && <Refrescar />}
      <AvisoError error={error} />
      <Titulo
        sub={
          <span className="flex flex-wrap gap-2">
            <Pildora>{cliente.modo === "agencia" ? "Agencia" : "Usuario"}</Pildora>
            <Pildora>Foco: {cliente.foco}</Pildora>
            {cliente.nicho && <Pildora>{cliente.nicho}</Pildora>}
            {cliente.canales.map((c, i) => (
              <Pildora key={i}>
                {c.plataforma}: {c.cuenta}
              </Pildora>
            ))}
          </span>
        }
      >
        {cliente.nombre}
      </Titulo>

      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500">Ciclo</h2>
      <div className="grid gap-4 lg:grid-cols-5">
        {ORDEN_CICLO.map((areaId) => {
          const nodos = ciclo.filter((n) => n.agente.area === areaId && n.estado !== "no-aplica");
          if (!nodos.length) return null;
          return (
            <div key={areaId}>
              <h3 className="mb-2 text-sm font-semibold">{AREAS.find((a) => a.id === areaId)!.nombre}</h3>
              <div className="space-y-2">
                {nodos.map((n) => (
                  <NodoTarjeta key={n.agente.id} nodo={n} clienteId={id} />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500">Material del cliente</h2>
          <Tarjeta className="mb-3">
            <form action={agregarMaterial} className="space-y-3">
              <input type="hidden" name="clienteId" value={id} />
              <div className="grid grid-cols-2 gap-3">
                <select name="tipo" className={campo}>
                  {TIPOS_MATERIAL.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.nombre}
                    </option>
                  ))}
                </select>
                <input name="titulo" placeholder="Título" className={campo} />
              </div>
              <textarea
                name="contenido"
                rows={5}
                placeholder="Pegá acá estadísticas exportadas, comentarios, cuentas de competencia con números, etc."
                className={campo}
              />
              <Boton type="submit" variante="secundario">
                Agregar material
              </Boton>
            </form>
          </Tarjeta>
          <div className="space-y-2">
            {materiales.map((m) => (
              <Tarjeta key={m.id} className="text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span>
                    <Pildora>{TIPOS_MATERIAL.find((t) => t.id === m.tipo)?.nombre ?? m.tipo}</Pildora>{" "}
                    <b>{m.titulo}</b>
                  </span>
                  <form action={borrarMaterial}>
                    <input type="hidden" name="id" value={m.id} />
                    <input type="hidden" name="clienteId" value={id} />
                    <button className="text-xs text-zinc-400 hover:text-red-600">Borrar</button>
                  </form>
                </div>
                <p className="mt-1 line-clamp-3 whitespace-pre-wrap text-xs text-zinc-500">{m.contenido}</p>
              </Tarjeta>
            ))}
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500">Ficha del Estratega</h2>
          <Tarjeta>
            {fichaAprobada ? (
              <Valor valor={fichaAprobada} />
            ) : (
              <p className="text-sm text-zinc-500">
                Todavía no hay ficha aprobada. Se arma al terminar Inteligencia y la consultan todos los agentes de
                Producción.
              </p>
            )}
          </Tarjeta>
        </section>
      </div>
    </div>
  );
}

function NodoTarjeta({ nodo, clienteId }: { nodo: NodoCiclo; clienteId: string }) {
  const { agente: a, estado, ultima, faltan } = nodo;
  const sePuedeCorrer = a.estado !== "pendiente" && faltan.length === 0 && estado !== "corriendo" && estado !== "en-cola" && estado !== "pendiente";
  const verbo = a.estado === "externo" ? "Enviar a edición" : ultima ? "Correr de nuevo" : "Correr";
  return (
    <Tarjeta className="p-3">
      <div className="text-sm font-medium leading-snug">{a.nombre}</div>
      <div className="mt-1.5">
        <Estado estado={estado === "en-cola" && a.estado === "externo" ? "externo-cola" : estado} />
      </div>
      {estado === "bloqueado" && (
        <p className="mt-1.5 text-xs text-zinc-500">Falta aprobar: {faltan.map((f) => agente(f).nombre).join(", ")}</p>
      )}
      {ultima && (
        <Link
          href={`/clientes/${clienteId}/entregas/${ultima.id}`}
          className="mt-2 block text-xs font-medium underline underline-offset-2"
        >
          Ver entrega v{ultima.version}
        </Link>
      )}
      {sePuedeCorrer && (
        <details className="mt-2">
          <summary className="cursor-pointer text-xs font-medium text-sky-700">
            {verbo}
          </summary>
          <form action={correrAgente} className="mt-2 space-y-2">
            <input type="hidden" name="clienteId" value={clienteId} />
            <input type="hidden" name="agenteId" value={a.id} />
            <textarea name="indicaciones" rows={2} placeholder="Indicaciones (opcional)" className={`${campo} text-xs`} />
            <Boton type="submit" className="w-full">
              {verbo}
            </Boton>
          </form>
        </details>
      )}
    </Tarjeta>
  );
}
