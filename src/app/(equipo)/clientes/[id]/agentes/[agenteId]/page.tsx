import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { and, desc, eq } from "drizzle-orm";
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Check,
  FileText,
  Library,
  Loader2,
  Lock,
  Plus,
  RefreshCw,
  Send,
  Trash2,
  User,
  X,
  XCircle,
} from "lucide-react";
import { db, schema } from "@/db";
import { agente, existeAgente } from "@/agents/registry";
import { AREAS, TIPOS_MATERIAL } from "@/core/types";
import type { Entrega } from "@/db/schema";
import { claveEquipo, COOKIE_SESION, EQUIPO, leerSesion } from "@/core/sesion";
import { avisoFaltan, cicloDesde, entregasDelCliente, entregasLivianas, yaPublico } from "@/engine/motor";
import { resumenDe } from "@/engine/consulta";
import { agregarMaterial, borrarMaterial, correrAgente, decidirEntrega, preguntarAgente } from "@/app/acciones";
import { AREA_ESTILO, AvisoError, Boton, campo, Estado, IconoArea, TextoFormateado } from "@/app/ui";
import { Borrador } from "@/app/borrador";
import { Refrescar } from "../../refrescar";

export const dynamic = "force-dynamic";

const fecha = (d: Date | null) =>
  d ? d.toLocaleString("es-AR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "America/Argentina/Buenos_Aires" }) : "";

export default async function AgentePagina({ params, searchParams }: PageProps<"/clientes/[id]/agentes/[agenteId]">) {
  const { id, agenteId } = await params;
  const { error } = await searchParams;
  if (!existeAgente(agenteId)) notFound();
  const d = await db();
  const clave = claveEquipo();
  // Todo en paralelo: con la base lejos, cada consulta en fila suma su viaje de ida y vuelta.
  const [[cliente], delCiclo, historialNuevoPrimero, recursos, miembro, publico] = await Promise.all([
    d.select().from(schema.clientes).where(eq(schema.clientes.id, id)),
    entregasDelCliente(id),
    entregasLivianas(eq(schema.entregas.clienteId, id), eq(schema.entregas.agenteId, agenteId)),
    d
      .select()
      .from(schema.materiales)
      .where(and(eq(schema.materiales.clienteId, id), eq(schema.materiales.agenteId, agenteId)))
      .orderBy(desc(schema.materiales.creadoEn)),
    clave ? cookies().then((c) => leerSesion(c.get(COOKIE_SESION)?.value, clave)) : null,
    yaPublico(id),
  ]);
  if (!cliente) notFound();
  const a = agente(agenteId);
  const E = AREA_ESTILO[a.area];
  const nodo = cicloDesde(cliente, delCiclo, publico).find((n) => n.agente.id === agenteId)!;
  const historial = [...historialNuevoPrimero].reverse();
  const aprobadores: readonly string[] = cliente.modo === "agencia" ? EQUIPO : ["Usuario"];
  const aqui = `/clientes/${id}/agentes/${agenteId}`;
  const hayChat = a.estado === "listo";
  const trabajando = historial.some((e) => e.estado === "corriendo");
  const sePuedeCorrer =
    a.estado !== "pendiente" && nodo.faltan.length === 0 && !["corriendo", "en-cola", "pendiente"].includes(nodo.estado);
  const entregasDelCiclo = historial.filter((e) => e.tipo === "entrega").reverse();
  const respuestasGuardadas = historial.filter((e) => e.tipo === "consulta" && e.estado === "aprobada").reverse();
  // La biblioteca del agente: sus informes del ciclo y las respuestas del chat que se guardaron, lo más nuevo primero.
  const informes = [...entregasDelCiclo, ...respuestasGuardadas].sort(
    (x, y) => (y.creadaEn?.getTime() ?? 0) - (x.creadaEn?.getTime() ?? 0),
  );
  // El chat queda solo para preguntas y respuestas: los informes viven en su biblioteca.
  const conversacion = historial.filter((e) => e.tipo === "consulta");

  const firma = (
    <>
      {miembro && cliente.modo === "agencia" ? null : (
        <select name="quien" aria-label="Quién aprueba" className={`${campo} !w-auto !py-1.5 text-xs`}>
          {aprobadores.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
      )}
    </>
  );

  return (
    <div className="mx-auto max-w-screen-2xl">
      {trabajando && <Refrescar clienteId={id} />}
      <AvisoError error={error} />
      <Link
        href={`/clientes/${id}?area=${a.area}#ciclo`}
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-tenue transition hover:text-texto"
      >
        <ArrowLeft className="size-4" /> {cliente.nombre} · {AREAS.find((x) => x.id === a.area)!.nombre}
      </Link>

      <header className={`relative mb-8 overflow-hidden rounded-3xl border ${E.borde} ${E.fondo} p-6 sm:p-8`}>
        <div className={`absolute -right-16 -top-16 size-64 rounded-full opacity-20 blur-3xl ${E.barra}`} />
        <div className="relative flex flex-wrap items-start gap-6">
          <span className={`grid size-16 shrink-0 place-items-center rounded-2xl border ${E.borde} bg-fondo/70`}>
            <IconoArea area={a.area} className="size-8" />
          </span>
          <div className="min-w-0 flex-1">
            <div className={`text-xs font-semibold uppercase tracking-[0.2em] ${E.texto}`}>
              {AREAS.find((x) => x.id === a.area)!.nombre}
              {a.subarea ? ` · ${a.subarea}` : ""}
            </div>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-texto sm:text-4xl">{a.nombre}</h1>
            <p className="mt-3 max-w-3xl text-base leading-relaxed text-suave">{a.resumen}</p>
            {(a.id === "audiencia" || a.id === "estadisticas") && (
              <Link
                href={`/clientes/${id}#guia-datos`}
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-inteligencia hover:underline"
              >
                <FileText className="size-4" /> Qué datos cargar antes de correrlo
              </Link>
            )}
            <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-sm">
              {a.insumos.length > 0 && (
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-tenue">Recibe de</dt>
                  <dd className="mt-1 text-suave">{a.insumos.filter(existeAgente).map((i) => agente(i).nombre).join(", ")}</dd>
                </div>
              )}
              {a.siguientes.length > 0 && (
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-tenue">Le pasa a</dt>
                  <dd className="mt-1 text-suave">{a.siguientes.filter(existeAgente).map((i) => agente(i).nombre).join(", ")}</dd>
                </div>
              )}
            </dl>
          </div>
          <Estado estado={nodo.estado === "en-cola" && a.estado === "externo" ? "externo-cola" : nodo.estado} />
        </div>
      </header>

      {/* -------------------------- Informes -------------------------- */}
      <section className="mb-8">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-semibold text-texto">
              <Library className={`size-5 ${E.texto}`} /> Sus informes
            </h2>
            <p className="mt-1 text-sm text-suave">Todo lo que armó para este cliente. Tocá uno para verlo completo.</p>
          </div>
          <span className="text-sm tabular-nums text-tenue">
            {entregasDelCiclo.length} {entregasDelCiclo.length === 1 ? "informe" : "informes"} · {respuestasGuardadas.length}{" "}
            {respuestasGuardadas.length === 1 ? "respuesta guardada" : "respuestas guardadas"}
          </span>
        </div>
        {informes.length ? (
          <ul className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
            {informes.map((e) => (
              <TarjetaInforme
                key={e.id}
                e={e}
                clienteId={id}
                ultimo={e.id === entregasDelCiclo[0]?.id}
                colorArea={E.texto}
                bordeArea={E.borde}
                fondoArea={E.fondo}
              />
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl border border-dashed border-borde p-8 text-center text-base text-suave">
            Todavía no armó ningún informe para este cliente.
          </p>
        )}
      </section>

      <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_400px]">
        {/* ---------------------------- Chat ---------------------------- */}
        <section className="rounded-3xl border border-borde bg-panel/70">
          <div className="flex items-center justify-between gap-3 border-b border-borde px-6 py-4">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-texto">
              <Bot className={`size-5 ${E.texto}`} /> Chat con {a.nombre}
            </h2>
            <span className="text-xs text-tenue">{conversacion.length} mensajes</span>
          </div>

          <ol className="space-y-6 px-4 py-6 sm:px-6">
            {conversacion.length === 0 && (
              <li className="rounded-2xl border border-dashed border-borde p-8 text-center text-base text-suave">
                Hacele una pregunta o pedile algo abajo. Sus informes quedan arriba, en su biblioteca.
              </li>
            )}
            {conversacion.map((e, i) => (
              <Turno
                key={e.id}
                e={e}
                ultimo={i === conversacion.length - 1}
                clienteId={id}
                aqui={aqui}
                colorArea={E.texto}
                bordeArea={E.borde}
                firma={firma}
              />
            ))}
          </ol>

          <div className="border-t border-borde p-4 sm:p-6">
            {hayChat ? (
              <form action={preguntarAgente} className="space-y-3">
                <input type="hidden" name="clienteId" value={id} />
                <input type="hidden" name="agenteId" value={agenteId} />
                <input type="hidden" name="volver" value={aqui} />
                <textarea
                  name="pregunta"
                  rows={4}
                  required
                  placeholder={`Pedile algo a ${a.nombre}: variantes, profundizar una parte, ideas extra o una pregunta sobre su trabajo…`}
                  className={`${campo} text-base`}
                />
                <div className="flex flex-wrap items-center gap-3">
                  <Boton type="submit" className="px-5 py-3 text-base">
                    <Send className="size-5" /> Enviar
                  </Boton>
                  {sePuedeCorrer ? (
                    <Boton type="submit" formAction={correrAgente} variante="secundario" className="px-5 py-3 text-base" formNoValidate>
                      <RefreshCw className="size-5" /> {nodo.ultima ? "Pedir nueva versión de la entrega" : "Hacer su entrega"}
                    </Boton>
                  ) : (
                    nodo.estado === "bloqueado" && (
                      <span className="flex items-center gap-1.5 text-sm text-tenue">
                        <Lock className="size-4" /> {avisoFaltan(nodo.faltan)}
                      </span>
                    )
                  )}
                  <span className="ml-auto">
                    <Borrador clave={`chat-${id}-${agenteId}`} />
                  </span>
                </div>
                <p className="text-xs text-tenue">
                  &quot;Enviar&quot; le hace una consulta y la respuesta queda en el chat. &quot;Nueva versión&quot; usa lo que
                  escribiste como indicaciones para rehacer su entrega del ciclo. Si en el chat le pedís que la rehaga
                  (&quot;rehacé el análisis…&quot;), también sale como nueva versión.
                </p>
              </form>
            ) : (
              <p className="text-sm text-suave">
                {a.estado === "externo"
                  ? "Este agente lo trabaja el equipo de edición: su chat se arma del lado del puente de edición."
                  : "Este agente todavía no tiene su razonamiento escrito."}
              </p>
            )}
          </div>
        </section>

        {/* ------------------------- Biblioteca ------------------------- */}
        <aside className="space-y-5 xl:sticky xl:top-6">
          <div className="rounded-3xl border border-borde bg-panel/70 p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-texto">
                <FileText className={`size-5 ${E.texto}`} /> Sus recursos
              </h2>
              <Link href={`/clientes/${id}/biblioteca`} className="text-xs text-tenue transition hover:text-texto">
                Biblioteca general →
              </Link>
            </div>

            {recursos.length === 0 && (
              <p className="mb-3 text-sm text-tenue">Material que cargues solo para este agente: referencias, ejemplos, transcripciones.</p>
            )}
            {recursos.length > 0 && (
              <ul className="mb-3 space-y-2">
                {recursos.map((m) => (
                  <li key={m.id} className="rounded-xl border border-borde bg-fondo/40 p-3 text-sm">
                    <div className="flex items-start justify-between gap-2">
                      <span className="flex min-w-0 items-center gap-2 font-medium text-texto">
                        <FileText className="size-4 shrink-0 text-tenue" />
                        <span className="truncate">{m.titulo}</span>
                      </span>
                      <form action={borrarMaterial}>
                        <input type="hidden" name="id" value={m.id} />
                        <input type="hidden" name="clienteId" value={id} />
                        <input type="hidden" name="volver" value={aqui} />
                        <button className="cursor-pointer rounded-lg p-1 text-tenue transition hover:text-rose-300" title="Borrar">
                          <Trash2 className="size-3.5" />
                        </button>
                      </form>
                    </div>
                    <p className="mt-1 line-clamp-3 whitespace-pre-wrap text-xs text-tenue">{m.contenido}</p>
                  </li>
                ))}
              </ul>
            )}
            <details className="group">
              <summary className="inline-flex cursor-pointer items-center gap-1.5 text-sm text-tenue transition hover:text-texto">
                <Plus className="size-4" /> Cargar un recurso para este agente
              </summary>
              <form action={agregarMaterial} className="mt-3 space-y-2">
                <input type="hidden" name="clienteId" value={id} />
                <input type="hidden" name="agenteId" value={agenteId} />
                <input type="hidden" name="volver" value={aqui} />
                <div className="grid grid-cols-2 gap-2">
                  <select name="tipo" className={`${campo} text-sm`} defaultValue="referencias">
                    {TIPOS_MATERIAL.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.nombre}
                      </option>
                    ))}
                  </select>
                  <input name="titulo" placeholder="Título" className={`${campo} text-sm`} />
                </div>
                <textarea
                  name="contenido"
                  rows={4}
                  required
                  placeholder="Guiones de referencia, transcripciones, ejemplos, links con números…"
                  className={`${campo} text-sm`}
                />
                <Boton type="submit" variante="secundario">
                  <Plus className="size-4" /> Guardar recurso
                </Boton>
              </form>
            </details>
          </div>
          <p className="px-2 text-xs leading-relaxed text-tenue">
            Todos los agentes de este cliente pueden consultar lo aprobado en la biblioteca y los recursos cargados.
          </p>
        </aside>
      </div>
    </div>
  );
}

function TarjetaInforme({
  e,
  clienteId,
  ultimo,
  colorArea,
  bordeArea,
  fondoArea,
}: {
  e: Entrega;
  clienteId: string;
  ultimo: boolean;
  colorArea: string;
  bordeArea: string;
  fondoArea: string;
}) {
  const respuesta = e.tipo === "consulta";
  const s = e.salida as { titulo?: string; respuesta?: string } | null;
  const titulo = respuesta ? (s?.titulo ?? "Respuesta del chat") : `Informe v${e.version}`;
  // En las respuestas del chat, el texto sin marcas de formato (el título ya va arriba).
  const resumen = respuesta
    ? (s?.respuesta ?? "")
        .replace(/^#+\s*/gm, "")
        .replace(/\*\*|__|`/g, "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 260)
    : e.salida
      ? resumenDe(e.salida, 260)
      : "";
  return (
    <li>
      <Link
        href={`/clientes/${clienteId}/entregas/${e.id}`}
        className={`group flex h-full flex-col rounded-2xl border p-5 transition hover:border-borde-fuerte ${
          ultimo ? `${bordeArea} ${fondoArea} ring-1 ring-inset ${bordeArea}` : "border-borde bg-panel/70 hover:bg-panel"
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className={`text-[11px] font-semibold uppercase tracking-wider ${ultimo ? colorArea : "text-tenue"}`}>
              {respuesta ? "Respuesta guardada" : ultimo ? "Último informe" : "Informe anterior"}
            </div>
            <h3 className="mt-1 text-lg font-semibold leading-snug text-texto">{titulo}</h3>
            <p className="mt-0.5 text-xs text-tenue">{fecha(e.creadaEn)}</p>
          </div>
          <Estado estado={e.estado === "corriendo" ? (e.ejecutor === "cola" ? "en-cola" : "corriendo") : e.estado} />
        </div>
        {e.estado === "corriendo" ? (
          <p className="mt-4 flex items-center gap-2 text-sm text-amber-200">
            <Loader2 className="size-4 animate-spin" /> Lo está armando.
          </p>
        ) : e.estado === "error" ? (
          <p className="mt-4 line-clamp-3 text-sm text-red-300">{e.error}</p>
        ) : (
          resumen && <p className="mt-4 line-clamp-4 text-sm leading-relaxed text-suave">{resumen}</p>
        )}
        {e.indicaciones && (
          <p className="mt-3 line-clamp-2 text-xs text-tenue">
            {respuesta ? "Pedido" : "Indicaciones"}: {e.indicaciones}
          </p>
        )}
        <span className={`mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-medium ${e.estado === "pendiente" ? "text-orange-300" : colorArea}`}>
          {e.estado === "pendiente" ? "Revisar y aprobar" : "Ver completo"}
          <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
        </span>
      </Link>
    </li>
  );
}

function Burbuja({ quien, children, color }: { quien: "persona" | "agente"; children: React.ReactNode; color?: string }) {
  const persona = quien === "persona";
  return (
    <div className={`flex gap-3 ${persona ? "flex-row-reverse" : ""}`}>
      <span
        className={`mt-1 grid size-9 shrink-0 place-items-center rounded-full ${
          persona ? "bg-marca/20 text-violet-200" : "border border-borde bg-fondo/70"
        }`}
      >
        {persona ? <User className="size-4" /> : <Bot className={`size-4 ${color ?? ""}`} />}
      </span>
      <div
        className={`min-w-0 max-w-[85%] rounded-2xl px-5 py-4 text-base ${
          persona ? "rounded-tr-md bg-marca/15 text-texto" : "rounded-tl-md border border-borde bg-fondo/60 text-suave"
        }`}
      >
        {children}
      </div>
    </div>
  );
}

function Turno({
  e,
  ultimo,
  clienteId,
  aqui,
  colorArea,
  bordeArea,
  firma,
}: {
  e: Entrega;
  ultimo: boolean;
  clienteId: string;
  aqui: string;
  colorArea: string;
  bordeArea: string;
  firma: React.ReactNode;
}) {
  const consulta = e.tipo === "consulta";
  const salida = e.salida as { titulo?: string; respuesta?: string; usoDeLaBiblioteca?: string[] } | null;
  const pedido = consulta
    ? e.indicaciones
    : e.indicaciones
      ? `Nueva versión de la entrega: ${e.indicaciones}`
      : e.version === 1
        ? "Hacé tu entrega del ciclo."
        : "Hacé una nueva versión de tu entrega.";
  return (
    <li id={ultimo ? "ultimo" : undefined} className="scroll-mt-6 space-y-4">
      <span id={`m-${e.id}`} className="block scroll-mt-6" />
      <Burbuja quien="persona">
        <p className="whitespace-pre-wrap">{pedido}</p>
        <span className="mt-2 block text-xs text-tenue">{fecha(e.creadaEn)}</span>
      </Burbuja>

      <Burbuja quien="agente" color={colorArea}>
        {e.estado === "corriendo" ? (
          <p className="flex items-center gap-2 text-amber-200">
            <Loader2 className="size-4 animate-spin" />
            {e.ejecutor === "cola" ? "Esperando a Claude: se responde cuando se procesa la cola." : "Pensando…"}
          </p>
        ) : e.estado === "error" ? (
          <p className="flex items-start gap-2 whitespace-pre-wrap text-red-300">
            <XCircle className="mt-1 size-4 shrink-0" /> {e.error}
          </p>
        ) : consulta ? (
          <>
            {salida?.titulo && <h3 className="mb-2 text-lg font-semibold text-texto">{salida.titulo}</h3>}
            <TextoFormateado texto={salida?.respuesta ?? ""} />
            {salida?.usoDeLaBiblioteca && salida.usoDeLaBiblioteca.length > 0 && (
              <p className="mt-3 text-xs text-tenue">Usó de la biblioteca: {salida.usoDeLaBiblioteca.join(" · ")}</p>
            )}
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-borde/60 pt-3">
              {e.estado === "pendiente" ? (
                <form action={decidirEntrega} className="flex flex-wrap items-center gap-2">
                  <input type="hidden" name="entregaId" value={e.id} />
                  <input type="hidden" name="clienteId" value={clienteId} />
                  <input type="hidden" name="volver" value={`${aqui}#m-${e.id}`} />
                  <input type="hidden" name="comentarios" value="" />
                  {firma}
                  <Boton type="submit" name="decision" value="aprobar" variante="exito" className="!py-1.5 text-xs">
                    <Check className="size-3.5" /> Guardar en la biblioteca
                  </Boton>
                </form>
              ) : (
                <Estado estado={e.estado === "aprobada" ? "aprobada" : e.estado} />
              )}
              {e.estado === "pendiente" && (
                <form action={decidirEntrega} className="flex items-center gap-2">
                  <input type="hidden" name="entregaId" value={e.id} />
                  <input type="hidden" name="clienteId" value={clienteId} />
                  <input type="hidden" name="volver" value={`${aqui}#m-${e.id}`} />
                  <input type="hidden" name="comentarios" value="No se guarda en la biblioteca." />
                  {firma}
                  <button
                    type="submit"
                    name="decision"
                    value="devolver"
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1.5 text-xs text-tenue transition hover:text-rose-300"
                  >
                    <X className="size-3.5" /> No guardar
                  </button>
                </form>
              )}
            </div>
          </>
        ) : (
          <>
            <p className="text-sm font-semibold uppercase tracking-wider text-tenue">Entrega v{e.version}</p>
            <p className="mt-2 text-texto">{resumenDe(e.salida, 420)}</p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Estado estado={e.estado} />
              <Link
                href={`/clientes/${clienteId}/entregas/${e.id}`}
                className={`inline-flex items-center gap-1.5 rounded-xl border ${bordeArea} px-3.5 py-2 text-sm font-medium ${colorArea} transition hover:bg-fondo/40`}
              >
                {e.estado === "pendiente" ? "Revisar y aprobar" : "Abrir entrega completa"} <ArrowRight className="size-4" />
              </Link>
            </div>
          </>
        )}
      </Burbuja>

      {e.estado === "devuelta" && e.comentarios && !consulta && (
        <Burbuja quien="persona">
          <p className="text-sm font-medium text-rose-200">Devuelta{e.decididaPor ? ` por ${e.decididaPor}` : ""}:</p>
          <p className="mt-1 whitespace-pre-wrap">{e.comentarios}</p>
        </Burbuja>
      )}
    </li>
  );
}
