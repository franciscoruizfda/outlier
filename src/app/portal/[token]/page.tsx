import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { CalendarCheck, Check, ExternalLink, MessageCircleWarning, Send, Sparkles, Video } from "lucide-react";
import { db, schema } from "@/db";
import { agente, existeAgente, ORDEN_CICLO, agentesDeArea } from "@/agents/registry";
import { AREAS } from "@/core/types";
import { AREA_ESTILO, Boton, campo, IconoArea, Logo } from "@/app/ui";
import { EstadoPiezaPill, NOMBRE_FORMATO } from "@/app/piezas-ui";
import { SalidaAgente } from "@/app/vistas/salida";
import { feedbackDelCliente } from "../acciones";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Resultados · Outlier", robots: { index: false, follow: false } };

/**
 * Vista del cliente: solo lo que Ger o Fran ya aprobaron. Nada del proceso
 * (pendientes, devoluciones, comentarios, prompts, respaldos ni descartes).
 * Comercial queda afuera salvo el reporte del Gestor de cuenta, que es para el cliente.
 */
const VISIBLES_DE_COMERCIAL = new Set(["gestor-cuenta"]);
const OCULTAR = ["respaldo", "casoQueLaRespalda", "descartado"];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function Portal({ params, searchParams }: PageProps<"/portal/[token]">) {
  const { token } = await params;
  const { falta } = await searchParams;
  if (!UUID.test(token)) notFound();
  const d = await db();
  const [cliente] = await d.select().from(schema.clientes).where(eq(schema.clientes.portal, token));
  if (!cliente || cliente.modo !== "agencia") notFound();

  const aprobadas = await d
    .select()
    .from(schema.entregas)
    .where(and(eq(schema.entregas.clienteId, cliente.id), eq(schema.entregas.estado, "aprobada"), eq(schema.entregas.tipo, "entrega")))
    .orderBy(desc(schema.entregas.decididaEn));

  // La última versión aprobada de cada agente.
  const porAgente = new Map<string, (typeof aprobadas)[number]>();
  for (const e of aprobadas) if (!porAgente.has(e.agenteId) && existeAgente(e.agenteId)) porAgente.set(e.agenteId, e);

  const areas = ORDEN_CICLO.map((area) => ({
    area,
    items: agentesDeArea(area)
      .filter((a) => area !== "comercial" || VISIBLES_DE_COMERCIAL.has(a.id))
      .map((a) => porAgente.get(a.id))
      .filter((e) => e !== undefined),
  })).filter((g) => g.items.length);
  // Videos: lo que ya se mandó a revisar (nunca guiones en proceso ni comentarios internos).
  const videos = (
    await d.select().from(schema.piezas).where(eq(schema.piezas.clienteId, cliente.id)).orderBy(desc(schema.piezas.actualizadaEn))
  ).filter((p) => ["revision", "cambios", "aprobada", "publicada"].includes(p.estado));
  const charla = videos.length
    ? await d
        .select()
        .from(schema.comentariosPieza)
        .where(and(inArray(schema.comentariosPieza.piezaId, videos.map((v) => v.id)), eq(schema.comentariosPieza.visibleCliente, true)))
        .orderBy(asc(schema.comentariosPieza.creadoEn))
    : [];
  const paraRevisar = videos.filter((v) => v.estado === "revision").length;
  const total = areas.reduce((n, g) => n + g.items.length, 0) + videos.length;
  const fecha = (f: Date | null) =>
    f ? new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "long", year: "numeric" }).format(f) : "";

  return (
    <div className="min-h-screen">
      <header className="border-b border-borde bg-panel/60 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Logo />
          <span className="text-xs text-tenue">Resultados aprobados por el equipo</span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-12">
        <div className="relative mb-12 overflow-hidden rounded-3xl border border-marca/30 bg-gradient-to-br from-marca/20 via-panel to-marca-2/10 p-8">
          <div className="absolute -right-20 -top-20 size-64 rounded-full bg-fuchsia-500/20 blur-3xl" />
          <div className="relative">
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-200">Tu contenido</div>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight">{cliente.nombre}</h1>
            <p className="mt-3 max-w-2xl text-sm text-suave">
              Acá ves los resultados que ya revisamos y aprobamos: estrategia, guiones, videos, miniaturas, publicaciones,
              pruebas y reportes. Se actualiza a medida que avanzamos.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {areas.map(({ area, items }) => {
                const E = AREA_ESTILO[area];
                return (
                  <a
                    key={area}
                    href={`#${area}`}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${E.borde} ${E.fondo} ${E.texto}`}
                  >
                    <IconoArea area={area} className="size-3.5" />
                    {AREAS.find((x) => x.id === area)!.nombre} · {items.length}
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        {videos.length > 0 && (
          <section id="videos" className="mb-14 scroll-mt-6">
            <h2 className="mb-2 flex items-center gap-3 text-2xl font-semibold text-texto">
              <Video className="size-6 text-produccion" /> Tus videos
            </h2>
            <p className="mb-5 text-sm text-suave">
              {paraRevisar
                ? `Tenés ${paraRevisar} ${paraRevisar === 1 ? "video" : "videos"} para revisar. Miralo en Drive y aprobalo o contanos qué cambiar.`
                : "Acá están los videos que ya revisaste."}
            </p>
            <div className="space-y-4">
              {videos.map((v) => {
                const abierta = v.estado === "revision" || v.estado === "cambios";
                return (
                  <article key={v.id} id={`p-${v.id}`} className="scroll-mt-6 rounded-3xl border border-borde bg-panel/80 p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="text-xl font-semibold text-texto">{v.titulo}</h3>
                        <p className="mt-1 text-sm text-tenue">
                          {NOMBRE_FORMATO[v.formato]}
                          {v.plataforma ? ` · ${v.plataforma}` : ""}
                        </p>
                      </div>
                      <EstadoPiezaPill estado={v.estado} grande />
                    </div>
                    <div className="mt-4 flex flex-wrap gap-3">
                      {v.links.video && (
                        <a
                          href={v.links.video}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-marca to-fuchsia-500 px-5 py-3 text-base font-medium text-white shadow-lg shadow-marca/25"
                        >
                          <Video className="size-5" /> Ver el video <ExternalLink className="size-4" />
                        </a>
                      )}
                      {v.links.miniatura && (
                        <a href={v.links.miniatura} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-borde-fuerte px-4 py-3 text-sm text-texto">
                          Ver la miniatura <ExternalLink className="size-4" />
                        </a>
                      )}
                      {v.links.publicado && (
                        <a href={v.links.publicado} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-borde-fuerte px-4 py-3 text-sm text-texto">
                          Ver publicado <ExternalLink className="size-4" />
                        </a>
                      )}
                    </div>
                    {charla.some((c) => c.piezaId === v.id) && (
                      <ol className="mt-5 space-y-2">
                        {charla
                          .filter((c) => c.piezaId === v.id)
                          .map((c) => (
                            <li key={c.id} className={`rounded-2xl px-4 py-3 text-sm ${c.deCliente ? "bg-marca/10" : "bg-fondo/60"}`}>
                              <b className="text-texto">{c.deCliente ? c.autor : `${c.autor} (Outlier)`}</b>
                              {c.tipo === "cambios" && <span className="text-rose-300"> pidió cambios</span>}
                              {c.tipo === "aprobacion" && <span className="text-emerald-300"> aprobó</span>}
                              <p className="mt-1 whitespace-pre-wrap text-suave">{c.texto}</p>
                            </li>
                          ))}
                      </ol>
                    )}
                    {abierta && (
                      <form action={feedbackDelCliente} className="mt-5 space-y-3 border-t border-borde pt-5">
                        <input type="hidden" name="token" value={token} />
                        <input type="hidden" name="piezaId" value={v.id} />
                        <div className="grid gap-3 sm:grid-cols-[220px_1fr]">
                          <input name="nombre" placeholder="Tu nombre" className={campo} maxLength={80} />
                          <textarea
                            name="texto"
                            rows={3}
                            placeholder="¿Qué te pareció? Si querés cambios, contanos cuáles (minuto, texto, música…)."
                            className={campo}
                          />
                        </div>
                        {falta === v.id && <p className="text-sm text-rose-300">Para pedir cambios, contanos qué cambiar.</p>}
                        <div className="flex flex-wrap gap-2">
                          <Boton type="submit" name="decision" value="aprobar" variante="exito">
                            <Check className="size-4" /> Aprobar video
                          </Boton>
                          <Boton type="submit" name="decision" value="cambios" variante="peligro">
                            <MessageCircleWarning className="size-4" /> Pedir cambios
                          </Boton>
                          <Boton type="submit" name="decision" value="comentario" variante="secundario">
                            <Send className="size-4" /> Solo comentar
                          </Boton>
                        </div>
                      </form>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {total === 0 ? (
          <div className="flex flex-col items-center rounded-3xl border border-borde bg-panel/80 px-6 py-16 text-center">
            <span className="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-marca to-marca-2">
              <Sparkles className="size-6 text-white" />
            </span>
            <p className="mt-4 font-medium">Estamos trabajando en tu contenido</p>
            <p className="mt-1 max-w-md text-sm text-suave">Cuando aprobemos los primeros resultados, los vas a ver acá.</p>
          </div>
        ) : (
          <div className="space-y-12">
            {areas.map(({ area, items }) => {
              const E = AREA_ESTILO[area];
              return (
                <section key={area} id={area} className="scroll-mt-6">
                  <h2 className="mb-4 flex items-center gap-3">
                    <span className={`grid size-9 place-items-center rounded-xl border ${E.borde} ${E.fondo}`}>
                      <IconoArea area={area} />
                    </span>
                    <span className={`text-lg font-semibold ${E.texto}`}>{AREAS.find((x) => x.id === area)!.nombre}</span>
                  </h2>
                  <div className="space-y-3">
                    {items.map((e, i) => {
                      const a = agente(e.agenteId);
                      return (
                        <details
                          key={e.id}
                          open={i === 0}
                          className="group relative overflow-hidden rounded-2xl border border-borde bg-panel/80"
                        >
                          <span className={`absolute inset-y-0 left-0 w-1 ${E.barra}`} />
                          <summary className="flex cursor-pointer items-center justify-between gap-4 px-6 py-4">
                            <span>
                              <span className="block font-medium text-texto">{a.nombre}</span>
                              <span className="mt-0.5 block text-xs text-tenue">{a.resumen}</span>
                            </span>
                            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs text-emerald-300">
                              <CalendarCheck className="size-3.5" /> {fecha(e.decididaEn)}
                            </span>
                          </summary>
                          <div className="border-t border-borde px-6 py-6">
                            <SalidaAgente agenteId={e.agenteId} salida={e.salida} ocultar={OCULTAR} />
                          </div>
                        </details>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
