import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { claveEquipo, COOKIE_SESION, EQUIPO, leerSesion } from "@/core/sesion";
import { eq } from "drizzle-orm";
import { ArrowLeft, Bot, Check, Eye, Zap, ClipboardPaste, Clapperboard, Code2, Loader2, MessageSquare, Terminal, Undo2, XCircle } from "lucide-react";
import { db, schema } from "@/db";
import { agente } from "@/agents/registry";
import { AREAS } from "@/core/types";
import { decidirEntrega, pegarResultado } from "@/app/acciones";
import { promptParaCopiar } from "@/engine/prompt";
import { estadoDelCiclo, quienesSeDesbloquean } from "@/engine/motor";
import { BotonCopiar } from "./copiar";
import { Borrador } from "@/app/borrador";
import { AREA_ESTILO, AvisoError, Boton, campo, Estado, IconoArea, Pildora, Tarjeta, TextoFormateado } from "@/app/ui";
import { Refrescar } from "../../refrescar";

import { SalidaAgente } from "@/app/vistas/salida";
export const dynamic = "force-dynamic";

export default async function EntregaPagina({ params, searchParams }: PageProps<"/clientes/[id]/entregas/[entregaId]">) {
  const { id, entregaId } = await params;
  const { error } = await searchParams;
  const d = await db();
  const [[e], [cliente]] = await Promise.all([
    d.select().from(schema.entregas).where(eq(schema.entregas.id, entregaId)),
    d.select().from(schema.clientes).where(eq(schema.clientes.id, id)),
  ]);
  if (!e || e.clienteId !== id || !cliente) notFound();
  const a = agente(e.agenteId);
  const E = AREA_ESTILO[a.area];
  const aprobadores: readonly string[] = cliente.modo === "agencia" ? EQUIPO : ["Usuario"];
  const clave = claveEquipo();
  const miembro = clave ? await leerSesion((await cookies()).get(COOKIE_SESION)?.value, clave) : null;
  const esRespuesta = e.tipo === "consulta";
  const respuesta = esRespuesta ? (e.salida as { titulo?: string; respuesta?: string } | null) : null;
  const siguientes = e.estado === "pendiente" && !esRespuesta ? quienesSeDesbloquean(await estadoDelCiclo(id), a.id).map((n) => n.agente.nombre) : [];
  const visibleParaCliente = cliente.modo === "agencia" && (a.area !== "comercial" || a.id === "gestor-cuenta");

  return (
    <div className="mx-auto max-w-4xl">
      {e.estado === "corriendo" && <Refrescar clienteId={id} />}
      <AvisoError error={error} />
      <Link
        href={`/clientes/${id}/agentes/${a.id}`}
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-tenue transition hover:text-texto"
      >
        <ArrowLeft className="size-4" /> {cliente.nombre} · {a.nombre}
      </Link>

      <div className={`relative mb-8 overflow-hidden rounded-3xl border ${E.borde} ${E.fondo} p-6`}>
        <div className={`absolute -right-16 -top-16 size-56 rounded-full opacity-20 blur-3xl ${E.barra}`} />
        <div className="relative flex flex-wrap items-start gap-5">
          <span className={`grid size-14 shrink-0 place-items-center rounded-2xl border ${E.borde} bg-fondo/70`}>
            <IconoArea area={a.area} className="size-7" />
          </span>
          <div className="min-w-0 flex-1">
            <div className={`text-xs font-semibold uppercase tracking-[0.2em] ${E.texto}`}>
              {AREAS.find((x) => x.id === a.area)!.nombre}
              {a.subarea ? ` · ${a.subarea}` : ""}
            </div>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-texto">
              {esRespuesta ? (respuesta?.titulo ?? "Respuesta del chat") : a.nombre}{" "}
              {!esRespuesta && <span className="text-tenue">v{e.version}</span>}
            </h1>
            {esRespuesta && <p className="mt-1 text-sm font-medium text-suave">Respuesta de {a.nombre} en el chat</p>}
            <p className="mt-2 max-w-2xl text-sm text-suave">{a.resumen}</p>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
              <Estado
                estado={
                  e.estado === "corriendo" && e.ejecutor === "cola" ? (a.estado === "externo" ? "externo-cola" : "en-cola") : e.estado
                }
              />
              {e.decididaPor && (
                <Pildora>
                  {e.estado === "aprobada" ? "Aprobó" : "Devolvió"} {e.decididaPor}
                </Pildora>
              )}
              {e.modelo && (
                <Pildora>
                  <Bot className="size-3" /> {e.modelo}
                </Pildora>
              )}
            </div>
          </div>
        </div>
      </div>

      {e.indicaciones && (
        <Aviso icono={MessageSquare} clase="border-sky-500/30 bg-sky-500/10 text-sky-100" titulo={esRespuesta ? "Lo que se le pidió" : "Indicaciones"}>
          {e.indicaciones}
        </Aviso>
      )}
      {e.comentarios && (
        <Aviso icono={Undo2} clase="border-rose-500/30 bg-rose-500/10 text-rose-100" titulo="Comentarios de la revisión">
          {e.comentarios}
        </Aviso>
      )}
      {e.error && (
        <Aviso icono={XCircle} clase="border-red-500/40 bg-red-500/10 text-red-200" titulo="Error">
          {e.error}
        </Aviso>
      )}

      {e.estado === "corriendo" && e.ejecutor === "cola" && a.estado === "listo" ? (
        <EsperandoAClaude entregaId={e.id} clienteId={id} prompt={promptParaCopiar(a, e.entrada)} />
      ) : e.estado === "corriendo" && a.estado === "externo" ? (
        <Tarjeta className="flex items-center gap-3 text-sm text-suave">
          <Clapperboard className="size-5 text-violet-300" />
          En la cola de edición. Cuando el puente de edición entregue el video, aparece acá para revisar.
        </Tarjeta>
      ) : e.estado === "corriendo" ? (
        <Tarjeta className="flex items-center gap-3 text-sm text-suave">
          <Loader2 className="size-5 animate-spin text-amber-300" />
          El agente está trabajando. Esta página se actualiza sola cuando termina.
        </Tarjeta>
      ) : esRespuesta && respuesta?.respuesta ? (
        <Tarjeta className="p-7">
          <TextoFormateado texto={respuesta.respuesta} />
        </Tarjeta>
      ) : e.salida ? (
        <Tarjeta className="p-7">
          <SalidaAgente agenteId={e.agenteId} salida={e.salida} />
        </Tarjeta>
      ) : null}

      {e.estado === "pendiente" && (
        <div className="mt-6 rounded-2xl border border-orange-500/40 bg-gradient-to-br from-orange-500/10 via-panel to-panel p-5">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-orange-200">
            <Check className="size-4" /> Tu revisión
          </div>
          {siguientes.length > 0 && (
            <p className="-mt-1 mb-2 flex items-center gap-1.5 text-xs text-sky-300">
              <Zap className="size-3.5" /> Al aprobar arrancan solos: {siguientes.join(", ")}.
            </p>
          )}
          {visibleParaCliente && (
            <p className="-mt-1 mb-3 flex items-center gap-1.5 text-xs text-tenue">
              <Eye className="size-3.5" /> Si la aprobás, el cliente la ve en su vista (sin respaldos ni descartes).
            </p>
          )}
          <form action={decidirEntrega} className="space-y-3">
            <input type="hidden" name="entregaId" value={e.id} />
            <input type="hidden" name="clienteId" value={id} />
            {miembro && cliente.modo === "agencia" ? (
              <p className="text-sm text-suave">
                Firmás como <b className="text-texto">{miembro}</b>.
              </p>
            ) : (
              <div className="flex items-center gap-3 text-sm">
                <span className="text-suave">Revisa</span>
                <select name="quien" className={`${campo} !w-40`}>
                  {aprobadores.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </div>
            )}
            <textarea
              name="comentarios"
              rows={3}
              placeholder="Comentarios. Obligatorios si la devolvés: decí qué corregir."
              className={campo}
            />
            <div className="flex flex-wrap gap-2">
              <Boton type="submit" name="decision" value="aprobar" variante="exito">
                <Check className="size-4" /> Aprobar y pasar al siguiente
              </Boton>
              <Boton type="submit" name="decision" value="devolver" variante="peligro">
                <Undo2 className="size-4" /> Devolver con comentarios
              </Boton>
              <span className="ml-auto self-center">
                <Borrador clave={`revision-${e.id}`} />
              </span>
            </div>
          </form>
        </div>
      )}

      <details className="mt-6">
        <summary className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-tenue transition hover:text-suave">
          <Code2 className="size-3.5" /> Ver lo que recibió el agente
        </summary>
        <pre className="mt-2 max-h-96 overflow-auto rounded-xl border border-borde bg-fondo p-4 text-xs text-suave">
          {JSON.stringify(e.entrada, null, 2)}
        </pre>
      </details>
    </div>
  );
}

function Aviso({
  icono: I,
  clase,
  titulo,
  children,
}: {
  icono: typeof Check;
  clase: string;
  titulo: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`mb-4 flex gap-3 rounded-2xl border p-4 text-sm ${clase}`}>
      <I className="mt-0.5 size-4 shrink-0" />
      <div className="whitespace-pre-wrap">
        <span className="font-semibold">{titulo}: </span>
        {children}
      </div>
    </div>
  );
}

function EsperandoAClaude({ entregaId, clienteId, prompt }: { entregaId: string; clienteId: string; prompt: string }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="relative overflow-hidden rounded-2xl border border-marca/40 bg-gradient-to-br from-marca/20 via-panel to-panel p-5 text-sm">
        <span className="mb-3 grid size-10 place-items-center rounded-xl bg-gradient-to-br from-marca to-fuchsia-500 shadow-lg shadow-marca/30">
          <Terminal className="size-5 text-white" />
        </span>
        <p className="font-semibold text-texto">Con la skill de Outlier</p>
        <p className="mt-1.5 text-suave">
          En Claude Code o Cowork pedí <b className="text-violet-200">“procesá la cola de Outlier”</b>. Toma este trabajo y
          los demás que estén esperando, razona con tu suscripción y los devuelve acá. La página se actualiza sola.
        </p>
      </div>
      <Tarjeta className="text-sm">
        <span className="mb-3 grid size-10 place-items-center rounded-xl border border-borde-fuerte bg-panel-2">
          <ClipboardPaste className="size-5 text-suave" />
        </span>
        <p className="font-semibold text-texto">O a mano, en claude.ai</p>
        <ol className="mt-1.5 list-decimal space-y-0.5 pl-5 text-suave">
          <li>Copiá el prompt y pegalo en un chat nuevo de claude.ai (con búsqueda web activada si el agente la usa).</li>
          <li>Copiá la respuesta completa (el JSON) y pegala abajo.</li>
        </ol>
        <div className="mt-3 flex items-center gap-3">
          <BotonCopiar texto={prompt} />
          <span className="text-xs text-tenue">{Math.round(prompt.length / 1000)} mil caracteres</span>
        </div>
      </Tarjeta>
      <Tarjeta className="md:col-span-2">
        <form action={pegarResultado} className="space-y-3">
          <input type="hidden" name="entregaId" value={entregaId} />
          <input type="hidden" name="clienteId" value={clienteId} />
          <textarea
            name="respuesta"
            rows={8}
            required
            placeholder="Pegá acá la respuesta de Claude"
            className={`${campo} font-mono text-xs`}
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Boton type="submit">
              <ClipboardPaste className="size-4" /> Cargar respuesta
            </Boton>
            <Borrador clave={`respuesta-${entregaId}`} />
          </div>
        </form>
      </Tarjeta>
    </div>
  );
}
