import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { asc, eq } from "drizzle-orm";
import { ArrowLeft, ExternalLink, Eye, FolderOpen, Image as ImagenIcono, Link2, Lock, Rocket, Save, Send, Trash2, User, Users, Video } from "lucide-react";
import { db, schema } from "@/db";
import { agente, existeAgente } from "@/agents/registry";
import { borrarPieza, cambiarEstadoPieza, comentarPieza, guardarLinks } from "@/app/acciones";
import { ESTADOS_PIEZA } from "@/engine/piezas";
import { claveEquipo, COOKIE_SESION, EQUIPO, leerSesion } from "@/core/sesion";
import { AvisoError, Boton, campo, Pildora, Valor } from "@/app/ui";
import { EstadoPiezaPill, NOMBRE_FORMATO } from "@/app/piezas-ui";
import { Borrador } from "@/app/borrador";

export const dynamic = "force-dynamic";

const fecha = (d: Date) =>
  d.toLocaleString("es-AR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "America/Argentina/Buenos_Aires" });

const CAMPOS_LINK = [
  { k: "crudo", nombre: "Material en bruto", ayuda: "Carpeta de Drive con lo grabado, para edición.", icono: FolderOpen },
  { k: "video", nombre: "Video editado", ayuda: "Link de Drive del video final. Es el que ve el cliente.", icono: Video },
  { k: "miniatura", nombre: "Miniatura", ayuda: "Link de Drive de la miniatura o portada.", icono: ImagenIcono },
  { k: "publicado", nombre: "Publicación", ayuda: "Link del video ya publicado en la red.", icono: Rocket },
] as const;

export default async function PiezaPagina({ params, searchParams }: PageProps<"/clientes/[id]/piezas/[piezaId]">) {
  const { id, piezaId } = await params;
  const { error } = await searchParams;
  const d = await db();
  const clave = claveEquipo();
  // Todo en paralelo: con la base lejos, cada consulta en fila suma su viaje de ida y vuelta.
  const [[fila], [cliente], comentarios, miembro] = await Promise.all([
    d
      .select({ p: schema.piezas, origen: { id: schema.entregas.id, agenteId: schema.entregas.agenteId, version: schema.entregas.version } })
      .from(schema.piezas)
      .leftJoin(schema.entregas, eq(schema.entregas.id, schema.piezas.origenEntregaId))
      .where(eq(schema.piezas.id, piezaId)),
    d.select().from(schema.clientes).where(eq(schema.clientes.id, id)),
    d.select().from(schema.comentariosPieza).where(eq(schema.comentariosPieza.piezaId, piezaId)).orderBy(asc(schema.comentariosPieza.creadoEn)),
    clave ? cookies().then((c) => leerSesion(c.get(COOKIE_SESION)?.value, clave)) : null,
  ]);
  const p = fila?.p;
  if (!p || p.clienteId !== id || !cliente) notFound();
  const origen = fila.origen ?? undefined;
  const guionManual = (p.guion as { texto?: string } | null)?.texto;
  const indiceEstado = ESTADOS_PIEZA.findIndex((e) => e.id === p.estado);

  return (
    <div className="mx-auto max-w-screen-2xl">
      <AvisoError error={error} />
      <Link href={`/clientes/${id}/piezas`} className="mb-6 inline-flex items-center gap-1.5 text-sm text-tenue transition hover:text-texto">
        <ArrowLeft className="size-4" /> Piezas de {cliente.nombre}
      </Link>

      <header className="mb-8 rounded-3xl border border-produccion/40 bg-produccion/10 p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap gap-2">
              <Pildora>{NOMBRE_FORMATO[p.formato]}</Pildora>
              {p.plataforma && <Pildora>{p.plataforma}</Pildora>}
              {origen && existeAgente(origen.agenteId) && (
                <Link href={`/clientes/${id}/entregas/${origen.id}`} className="text-xs text-tenue hover:text-texto">
                  Guion de {agente(origen.agenteId).nombre} v{origen.version}
                </Link>
              )}
            </div>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-texto sm:text-4xl">{p.titulo}</h1>
          </div>
          <EstadoPiezaPill estado={p.estado} grande />
        </div>

        {/* Camino de la pieza: cada paso es un botón para moverla. */}
        <ol className="mt-6 grid gap-2 sm:grid-cols-3 xl:grid-cols-6">
          {ESTADOS_PIEZA.map((e, i) => {
            const actual = e.id === p.estado;
            const hecho = i < indiceEstado;
            return (
              <li key={e.id}>
                <form action={cambiarEstadoPieza}>
                  <input type="hidden" name="clienteId" value={id} />
                  <input type="hidden" name="piezaId" value={p.id} />
                  <input type="hidden" name="estado" value={e.id} />
                  <button
                    disabled={actual}
                    title={e.ayuda}
                    className={`w-full cursor-pointer rounded-2xl border px-4 py-3 text-left transition disabled:cursor-default ${
                      actual
                        ? "border-produccion/60 bg-produccion/20"
                        : hecho
                          ? "border-borde bg-panel/70 hover:border-borde-fuerte"
                          : "border-borde/60 bg-fondo/40 hover:border-borde-fuerte"
                    }`}
                  >
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-tenue">Paso {i + 1}</span>
                    <span className={`block text-sm font-medium ${actual ? "text-produccion" : hecho ? "text-texto" : "text-suave"}`}>
                      {hecho ? "✓ " : ""}
                      {e.nombre}
                    </span>
                  </button>
                </form>
              </li>
            );
          })}
        </ol>
        <p className="mt-3 text-sm text-suave">{ESTADOS_PIEZA[indiceEstado]?.ayuda}</p>
      </header>

      <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_440px]">
        <div className="space-y-8">
          <section className="rounded-3xl border border-borde bg-panel/70 p-6 sm:p-8">
            <h2 className="mb-5 text-xl font-semibold text-texto">Guion</h2>
            {guionManual !== undefined ? (
              <p className="whitespace-pre-wrap text-base leading-relaxed text-suave">{guionManual}</p>
            ) : p.guion ? (
              <Valor valor={p.guion} ocultar={["ideaId"]} />
            ) : (
              <p className="text-base text-tenue">Esta pieza no tiene guion cargado.</p>
            )}
          </section>
            <section id="comentarios" className="scroll-mt-6 rounded-3xl border border-borde bg-panel/70 p-6 sm:p-8">
              <h2 className="mb-4 text-lg font-semibold text-texto">Feedback y comentarios</h2>
              {comentarios.length === 0 && <p className="mb-4 text-sm text-tenue">Todavía no hay comentarios.</p>}
              <ol className="mb-5 space-y-3">
                {comentarios.map((c) => (
                  <li
                    key={c.id}
                    className={`rounded-2xl border px-4 py-3 text-sm ${
                      c.deCliente
                        ? c.tipo === "cambios"
                          ? "border-rose-500/40 bg-rose-500/10"
                          : c.tipo === "aprobacion"
                            ? "border-emerald-500/40 bg-emerald-500/10"
                            : "border-amber-500/30 bg-amber-500/10"
                        : "border-borde bg-fondo/50"
                    }`}
                  >
                    <span className="mb-1 flex flex-wrap items-center gap-2 text-xs text-tenue">
                      {c.deCliente ? <User className="size-3.5" /> : <Users className="size-3.5" />}
                      <b className="text-texto">{c.autor}</b>
                      {c.deCliente && <span>(cliente)</span>}
                      {c.tipo === "cambios" && <span className="text-rose-300">pidió cambios</span>}
                      {c.tipo === "aprobacion" && <span className="text-emerald-300">aprobó</span>}
                      {!c.deCliente && !c.visibleCliente && (
                        <span className="inline-flex items-center gap-1">
                          <Lock className="size-3" /> interno
                        </span>
                      )}
                      <span className="ml-auto">{fecha(c.creadoEn)}</span>
                    </span>
                    <p className="whitespace-pre-wrap text-suave">{c.texto}</p>
                  </li>
                ))}
              </ol>
              <form action={comentarPieza} className="space-y-3">
                <input type="hidden" name="clienteId" value={id} />
                <input type="hidden" name="piezaId" value={p.id} />
                <textarea name="texto" rows={3} required placeholder="Comentario para el equipo o respuesta al cliente…" className={`${campo} text-sm`} />
                <div className="flex flex-wrap items-center gap-3 text-sm">
                  {!miembro && (
                    <select name="quien" aria-label="Quién comenta" className={`${campo} !w-auto !py-1.5 text-xs`}>
                      {EQUIPO.map((q) => (
                        <option key={q}>{q}</option>
                      ))}
                    </select>
                  )}
                  <label className="inline-flex cursor-pointer items-center gap-2 text-suave">
                    <input type="checkbox" name="visibleCliente" value="si" className="size-4 accent-violet-500" /> Que lo vea el cliente
                  </label>
                  <Boton type="submit" variante="secundario" className="ml-auto">
                    <Send className="size-4" /> Comentar
                  </Boton>
                </div>
                <Borrador clave={`pieza-${p.id}`} />
              </form>
            </section>
        </div>

        <aside className="space-y-6 xl:sticky xl:top-6">
          <section className="rounded-3xl border border-borde bg-panel/70 p-6">
            <h2 className="mb-1 flex items-center gap-2 text-lg font-semibold text-texto">
              <Link2 className="size-5 text-produccion" /> Links de Drive
            </h2>
            <p className="mb-4 text-sm text-tenue">Los archivos quedan en Drive; acá se pega el link para tenerlos a mano.</p>
            <form action={guardarLinks} className="space-y-4">
              <input type="hidden" name="clienteId" value={id} />
              <input type="hidden" name="piezaId" value={p.id} />
              {CAMPOS_LINK.map(({ k, nombre, ayuda, icono: I }) => (
                <label key={k} className="block">
                  <span className="mb-1 flex items-center justify-between gap-2 text-sm font-medium text-texto">
                    <span className="flex items-center gap-2">
                      <I className="size-4 text-tenue" /> {nombre}
                    </span>
                    {p.links[k] && (
                      <a href={p.links[k]} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-produccion hover:underline">
                        Abrir <ExternalLink className="size-3" />
                      </a>
                    )}
                  </span>
                  <input name={k} type="url" defaultValue={p.links[k] ?? ""} placeholder="https://drive.google.com/…" className={`${campo} text-sm`} />
                  <span className="mt-1 block text-xs text-tenue">{ayuda}</span>
                </label>
              ))}
              <Boton type="submit" variante="secundario">
                <Save className="size-4" /> Guardar links
              </Boton>
            </form>
            {p.links.video && (p.estado === "guion" || p.estado === "edicion" || p.estado === "cambios") && (
              <form action={cambiarEstadoPieza} className="mt-5 border-t border-borde pt-5">
                <input type="hidden" name="clienteId" value={id} />
                <input type="hidden" name="piezaId" value={p.id} />
                <input type="hidden" name="estado" value="revision" />
                <Boton type="submit" className="w-full">
                  <Eye className="size-4" /> Mandar al cliente para revisar
                </Boton>
                <p className="mt-2 text-xs text-tenue">El cliente lo ve en su vista y puede aprobarlo o pedir cambios.</p>
              </form>
            )}
          </section>

          <details className="rounded-2xl border border-rose-500/20 bg-rose-500/5">
            <summary className="flex cursor-pointer items-center gap-2 px-5 py-3 text-sm text-rose-300/80">
              <Trash2 className="size-4" /> Borrar pieza
            </summary>
            <form action={borrarPieza} className="border-t border-rose-500/20 px-5 py-4">
              <input type="hidden" name="clienteId" value={id} />
              <input type="hidden" name="piezaId" value={p.id} />
              <p className="mb-3 text-sm text-suave">Se borran la pieza y sus comentarios. El guion sigue en la entrega del agente.</p>
              <Boton type="submit" variante="peligro">
                <Trash2 className="size-4" /> Borrar
              </Boton>
            </form>
          </details>
        </aside>
      </div>
    </div>
  );
}
