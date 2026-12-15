import Link from "next/link";
import { notFound } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { AlertTriangle, ArrowLeft, ArrowRight, Clapperboard, Clock3, Eye, FileText, HeartHandshake, History, Lock, MessageSquarePlus, MessagesSquare, Library, Play, Plus, RefreshCw, Send, ShoppingBag, Sprout, Trash2 } from "lucide-react";
import { db, schema } from "@/db";
import { agente, existeAgente, ORDEN_CICLO } from "@/agents/registry";
import { AREAS, TIPOS_MATERIAL } from "@/core/types";
import { avisoFaltan, cicloDesde, entregasDelCliente, FALTA_PUBLICAR, yaPublico, type NodoCiclo } from "@/engine/motor";
import { agregarMaterial, borrarCliente, borrarMaterial, cambiarDesdeCero, cambiarFoco, correrAgente, regenerarPortal } from "@/app/acciones";
import { AREA_ESTILO, AvisoError, Boton, campo, Estado, IconoArea, Pildora, Seccion, Tarjeta, Titulo, Valor } from "@/app/ui";
import { Refrescar } from "./refrescar";
import { AreasCiclo } from "./areas-ciclo";
import { LinkPortal } from "./link-portal";
import { Borrador } from "@/app/borrador";
import { GuiaDatos } from "@/app/guia-datos";

export const dynamic = "force-dynamic";

export default async function Cliente({ params, searchParams }: PageProps<"/clientes/[id]">) {
  const { id } = await params;
  const { error, area: areaPedida } = await searchParams;
  const d = await db();
  // Todo en paralelo: con la base lejos, cada consulta en fila suma su viaje de ida y vuelta.
  const [[cliente], entregas, materiales, publico] = await Promise.all([
    d.select().from(schema.clientes).where(eq(schema.clientes.id, id)),
    entregasDelCliente(id),
    d.select().from(schema.materiales).where(eq(schema.materiales.clienteId, id)).orderBy(desc(schema.materiales.creadoEn)),
    yaPublico(id),
  ]);
  if (!cliente) notFound();
  const ciclo = cicloDesde(cliente, entregas, publico);
  const estratega = ciclo.find((n) => n.agente.id === "estratega");
  // La última ficha aprobada sigue vigente aunque el Estratega esté rehaciéndola.
  const ultimaFicha = entregas
    .filter((e) => e.agenteId === "estratega" && e.estado === "aprobada")
    .sort((a, b) => (b.decididaEn?.getTime() ?? 0) - (a.decididaEn?.getTime() ?? 0))[0];
  const fichaAprobada = ultimaFicha ? (ultimaFicha.salida as { ficha: unknown }).ficha : null;
  const fichaFoco = (fichaAprobada as { objetivo?: { foco?: string } } | null)?.objetivo?.foco;
  const focoDesfasado = !!fichaFoco && fichaFoco !== cliente.foco;
  const estrategaOcupado = ["corriendo", "en-cola", "pendiente"].includes(estratega?.estado ?? "");
  const NOMBRE_FOCO = { ventas: "aumentar ventas", comunidad: "aumentar comunidad" } as Record<string, string>;
  const hayCorriendo = ciclo.some((n) => n.estado === "corriendo" || n.estado === "en-cola");

  const activos = ciclo.filter((n) => n.estado !== "no-aplica");
  const aprobados = activos.filter((n) => n.estado === "aprobada").length;
  const avance = activos.length ? Math.round((aprobados / activos.length) * 100) : 0;
  const inicial = cliente.nombre.trim().charAt(0).toUpperCase() || "?";

  // Una pantalla por área. Si no eligieron una, se abre donde hay algo para hacer.
  const areas = ORDEN_CICLO.map((areaId) => {
    const nodos = ciclo.filter((n) => n.agente.area === areaId && n.estado !== "no-aplica");
    // Growth y Comercial analizan lo que ya salió: esperan a la primera publicación.
    const esperanPublicar = nodos.filter((n) => n.faltan.includes(FALTA_PUBLICAR)).length;
    return {
      id: areaId,
      esperanPublicar,
      cerrada: esperanPublicar > 0 && esperanPublicar === nodos.length,
      info: AREAS.find((a) => a.id === areaId)!,
      nodos,
      hechos: nodos.filter((n) => n.estado === "aprobada").length,
      paraAprobar: nodos.filter((n) => n.estado === "pendiente").length,
      listos: nodos.filter((n) => n.estado === "disponible" || n.estado === "externo" || n.estado === "devuelta").length,
    };
  }).filter((a) => a.nodos.length);
  const areaElegida =
    areas.find((a) => a.id === areaPedida) ??
    areas.find((a) => a.paraAprobar) ??
    areas.find((a) => a.listos) ??
    areas.find((a) => a.hechos < a.nodos.length) ??
    areas[0];

  return (
    <div className="mx-auto max-w-screen-2xl">
      {hayCorriendo && <Refrescar clienteId={id} />}
      <AvisoError error={error} />

      <Titulo
        eyebrow={
          <Link href="/" className="hover:text-suave">
            Clientes
          </Link>
        }
        sub={
          <span className="flex flex-wrap gap-2">
            <form action={cambiarFoco} className="inline-flex items-center gap-1 rounded-full border border-borde bg-panel-2 p-0.5 text-xs">
              <input type="hidden" name="clienteId" value={id} />
              <span className="px-2 text-tenue">Foco</span>
              {(
                [
                  { valor: "ventas", texto: "Ventas", icono: ShoppingBag, activo: "bg-comercial/20 text-comercial ring-1 ring-comercial/40" },
                  { valor: "comunidad", texto: "Comunidad", icono: HeartHandshake, activo: "bg-growth/20 text-growth ring-1 ring-growth/40" },
                ] as const
              ).map(({ valor, texto, icono: I, activo }) =>
                cliente.foco === valor ? (
                  <span key={valor} className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-medium ${activo}`}>
                    <I className="size-3" /> {texto}
                  </span>
                ) : (
                  <button
                    key={valor}
                    name="foco"
                    value={valor}
                    title={`Cambiar el foco a ${texto.toLowerCase()}`}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-0.5 text-tenue transition hover:bg-panel hover:text-texto"
                  >
                    <I className="size-3" /> {texto}
                  </button>
                ),
              )}
            </form>
            <form action={cambiarDesdeCero} className="inline-flex items-center gap-1 rounded-full border border-borde bg-panel-2 p-0.5 text-xs">
              <input type="hidden" name="clienteId" value={id} />
              <span className="px-2 text-tenue">Punto de partida</span>
              {(
                [
                  { valor: "historial", texto: "Con historial", icono: History, activo: "bg-inteligencia/20 text-inteligencia ring-1 ring-inteligencia/40" },
                  { valor: "cero", texto: "Desde cero", icono: Sprout, activo: "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40" },
                ] as const
              ).map(({ valor, texto, icono: I, activo }) =>
                (valor === "cero") === cliente.desdeCero ? (
                  <span key={valor} className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-medium ${activo}`}>
                    <I className="size-3" /> {texto}
                  </span>
                ) : (
                  <button
                    key={valor}
                    name="punto"
                    value={valor}
                    title={valor === "cero" ? "Todavía no publicó o no tiene estadísticas propias" : "Ya tiene contenido y estadísticas"}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-0.5 text-tenue transition hover:bg-panel hover:text-texto"
                  >
                    <I className="size-3" /> {texto}
                  </button>
                ),
              )}
            </form>
            {cliente.modo === "agencia" && (
              <span className="inline-flex flex-wrap items-center gap-1.5 rounded-full border border-marca/30 bg-marca/10 py-0.5 pl-2.5 pr-1 text-xs">
                <Eye className="size-3.5 text-violet-300" />
                <span className="text-violet-200" title="Ve solo lo que ustedes aprueban. Nada del proceso.">
                  Vista del cliente
                </span>
                <LinkPortal ruta={`/portal/${cliente.portal}`} compacto />
                <form action={regenerarPortal}>
                  <input type="hidden" name="clienteId" value={id} />
                  <button
                    className="inline-flex cursor-pointer items-center rounded-full p-1 text-tenue transition hover:text-texto"
                    title="Cambiar link: el anterior deja de funcionar"
                  >
                    <RefreshCw className="size-3" />
                  </button>
                </form>
              </span>
            )}
            <Link
              href={`/clientes/${id}/biblioteca`}
              className="inline-flex items-center gap-1.5 rounded-full border border-borde bg-panel-2 px-2.5 py-0.5 text-xs font-medium text-texto transition hover:border-borde-fuerte"
            >
              <Library className="size-3.5 text-violet-300" /> Biblioteca
            </Link>
            <Link
              href={`/clientes/${id}/piezas`}
              className="inline-flex items-center gap-1.5 rounded-full border border-borde bg-panel-2 px-2.5 py-0.5 text-xs font-medium text-texto transition hover:border-borde-fuerte"
            >
              <Clapperboard className="size-3.5 text-produccion" /> Guiones y videos
            </Link>
          </span>
        }
        accion={
          <div className="w-64 rounded-2xl border border-borde bg-panel/80 p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium uppercase tracking-wider text-tenue">Avance del ciclo</span>
              <span className="font-semibold tabular-nums text-texto">{avance}%</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-panel-2">
              <div
                className="h-full rounded-full bg-gradient-to-r from-comercial via-produccion to-growth"
                style={{ width: `${avance}%` }}
              />
            </div>
            <div className="mt-2 text-xs text-tenue">
              {aprobados} de {activos.length} agentes aprobados
            </div>
          </div>
        }
      >
        <span className="flex items-center gap-4">
          <span className="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-marca via-fuchsia-500 to-marca-2 text-xl font-bold text-white shadow-lg shadow-marca/30">
            {inicial}
          </span>
          {cliente.nombre}
        </span>
      </Titulo>

      {focoDesfasado && (
        <div className="mb-6 flex flex-wrap items-center gap-4 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4">
          <AlertTriangle className="size-5 shrink-0 text-amber-300" />
          <p className="min-w-0 flex-1 text-sm text-amber-100">
            El foco ahora es <b>{NOMBRE_FOCO[cliente.foco]}</b>, pero la ficha del Estratega está armada para{" "}
            <b>{NOMBRE_FOCO[fichaFoco!] ?? fichaFoco}</b>. Los agentes ya siguen el foco nuevo; conviene rehacer la ficha para
            que el objetivo, los KPI y los pilares acompañen.
          </p>
          {estrategaOcupado ? (
            <span className="text-xs text-amber-200">El Estratega ya está trabajando o espera revisión.</span>
          ) : (
            <form action={correrAgente}>
              <input type="hidden" name="clienteId" value={id} />
              <input type="hidden" name="agenteId" value="estratega" />
              <input
                type="hidden"
                name="indicaciones"
                value={`El foco del cliente cambió de ${NOMBRE_FOCO[fichaFoco!] ?? fichaFoco} a ${NOMBRE_FOCO[cliente.foco]}. Rehacé la ficha para el foco nuevo: objetivo, KPI, pilares y formatos.`}
              />
              <Boton type="submit">
                <RefreshCw className="size-4" /> Rehacer la ficha con el Estratega
              </Boton>
            </form>
          )}
        </div>
      )}

      <section id="ciclo" className="mb-12 scroll-mt-6">
        <AreasCiclo
          inicial={areaElegida.id}
          areas={areas.map((a, i) => {
            const E = AREA_ESTILO[a.id];
            const anterior = areas[i - 1];
            const siguiente = areas[i + 1];
            const nav = (activa: boolean) => (
              <span
                className={`group relative block h-full rounded-2xl border p-4 transition ${
                  activa ? `${E.borde} ${E.fondo} ring-1 ring-inset ${E.borde}` : "border-borde bg-panel/60 hover:border-borde-fuerte hover:bg-panel"
                } ${a.cerrada && !activa ? "opacity-60" : ""}`}
              >
                <span className="flex items-center gap-3">
                  <span className={`grid size-10 shrink-0 place-items-center rounded-xl border ${E.borde} bg-fondo/60`}>
                    <IconoArea area={a.id} className="size-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-tenue">Paso {i + 1}</span>
                    <span className={`block truncate text-base font-semibold ${activa ? E.texto : "text-texto"}`}>{a.info.nombre}</span>
                  </span>
                </span>
                <span className="mt-3 block h-1.5 overflow-hidden rounded-full bg-panel-2">
                  <span className={`block h-full rounded-full ${E.barra}`} style={{ width: `${(a.hechos / a.nodos.length) * 100}%` }} />
                </span>
                <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                  {a.cerrada ? (
                    <span className="inline-flex items-center gap-1 text-tenue">
                      <Lock className="size-3" /> Se habilita al publicar
                    </span>
                  ) : (
                    <span className="tabular-nums text-suave">
                      {a.hechos}/{a.nodos.length} aprobados
                    </span>
                  )}
                  {a.paraAprobar > 0 && (
                    <span className="inline-flex items-center gap-1 font-medium text-orange-300">
                      <Clock3 className="size-3" /> {a.paraAprobar} para aprobar
                    </span>
                  )}
                  {a.listos > 0 && (
                    <span className="inline-flex items-center gap-1 font-medium text-sky-300">
                      <Play className="size-3" /> {a.listos} {a.listos === 1 ? "listo" : "listos"}
                    </span>
                  )}
                </span>
              </span>
            );
            const panel = (
              <div className={`min-h-[70vh] rounded-3xl border ${E.borde} ${E.fondo} p-5 sm:p-8`}>
                <header className="mb-8 flex flex-wrap items-center justify-between gap-6">
                  <div className="flex items-center gap-4">
                    <span className={`grid size-14 place-items-center rounded-2xl border ${E.borde} bg-fondo/60`}>
                      <IconoArea area={a.id} className="size-7" />
                    </span>
                    <div>
                      <h2 className={`text-2xl font-semibold tracking-tight sm:text-3xl ${E.texto}`}>{a.info.nombre}</h2>
                      <p className="mt-1 text-base text-suave">{a.info.descripcion}</p>
                    </div>
                  </div>
                  <div className="w-full max-w-xs">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-suave">Avance del área</span>
                      <span className="font-semibold tabular-nums text-texto">
                        {a.hechos} de {a.nodos.length}
                      </span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-fondo/60">
                      <div className={`h-full rounded-full ${E.barra}`} style={{ width: `${(a.hechos / a.nodos.length) * 100}%` }} />
                    </div>
                  </div>
                </header>

                {a.esperanPublicar > 0 && (
                  <div className="mb-8 flex gap-4 rounded-2xl border border-borde bg-fondo/50 p-5">
                    <Lock className="mt-0.5 size-5 shrink-0 text-tenue" />
                    <div className="text-base">
                      <p className="font-medium text-texto">
                        {a.cerrada ? "Esta área se habilita cuando publiques la primera pieza." : "Algunos agentes de esta área se habilitan cuando publiques la primera pieza."}
                      </p>
                      <p className="mt-1 text-suave">
                        Analiza lo que ya salió, así que va después de Publicación. Se abre sola cuando marques una pieza como Publicada en{" "}
                        <Link href={`/clientes/${id}/piezas`} className="text-texto underline underline-offset-2 hover:text-marca">
                          Guiones y videos
                        </Link>{" "}
                        o cuando aprueben la entrega del Publicador.
                      </p>
                    </div>
                  </div>
                )}

                <div className="grid items-start gap-6 lg:grid-cols-2">
                  {a.nodos.map((n) => (
                    <NodoTarjeta key={n.agente.id} nodo={n} clienteId={id} />
                  ))}
                </div>

                <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-borde/60 pt-6">
                  {anterior ? (
                    <a
                      href={`?area=${anterior.id}#ciclo`}
                      data-area={anterior.id}
                      data-subir="1"
                      className="inline-flex items-center gap-2 rounded-xl border border-borde bg-panel/70 px-4 py-2.5 text-sm text-suave transition hover:border-borde-fuerte hover:text-texto"
                    >
                      <ArrowLeft className="size-4" /> {anterior.info.nombre}
                    </a>
                  ) : (
                    <span />
                  )}
                  {siguiente && (
                    <a
                      href={`?area=${siguiente.id}#ciclo`}
                      data-area={siguiente.id}
                      data-subir="1"
                      className="inline-flex items-center gap-2 rounded-xl border border-borde bg-panel/70 px-4 py-2.5 text-sm text-suave transition hover:border-borde-fuerte hover:text-texto"
                    >
                      Siguiente: {siguiente.info.nombre} <ArrowRight className="size-4" />
                    </a>
                  )}
                </footer>
              </div>
            );
            return { id: a.id, navActiva: nav(true), navInactiva: nav(false), panel };
          })}
        />
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Seccion titulo={`Material del cliente · ${materiales.length}`}>
          <GuiaDatos desdeCero={cliente.desdeCero && !publico} />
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
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Boton type="submit" variante="secundario">
                  <Plus className="size-4" /> Agregar material
                </Boton>
                <Borrador clave={`material-${id}`} />
              </div>
            </form>
          </Tarjeta>
          <div className="space-y-2">
            {materiales.map((m) => (
              <Tarjeta key={m.id} className="p-4 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-inteligencia/15">
                      <FileText className="size-3.5 text-inteligencia" />
                    </span>
                    <span className="truncate font-medium text-texto">{m.titulo || "Sin título"}</span>
                    <Pildora>{TIPOS_MATERIAL.find((t) => t.id === m.tipo)?.nombre ?? m.tipo}</Pildora>
                  </span>
                  <form action={borrarMaterial}>
                    <input type="hidden" name="id" value={m.id} />
                    <input type="hidden" name="clienteId" value={id} />
                    <button
                      className="grid size-7 cursor-pointer place-items-center rounded-lg text-tenue transition hover:bg-rose-500/10 hover:text-rose-300"
                      title="Borrar"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </form>
                </div>
                <p className="mt-2 line-clamp-3 whitespace-pre-wrap text-xs text-tenue">{m.contenido}</p>
              </Tarjeta>
            ))}
          </div>
        </Seccion>

        <Seccion titulo="Ficha del Estratega">
          <Tarjeta className={fichaAprobada ? "border-inteligencia/30" : ""}>
            {fichaAprobada ? (
              <Valor valor={fichaAprobada} />
            ) : (
              <div className="flex gap-3 text-sm text-suave">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-inteligencia/15">
                  <IconoArea area="inteligencia" />
                </span>
                <p>
                  Todavía no hay ficha aprobada. Se arma al terminar Inteligencia y la consultan todos los agentes de
                  Producción.
                </p>
              </div>
            )}
          </Tarjeta>
        </Seccion>
      </div>

      <details className="mt-4 rounded-2xl border border-rose-500/20 bg-rose-500/5">
        <summary className="flex cursor-pointer items-center gap-2 px-5 py-4 text-sm text-rose-300/80 transition hover:text-rose-200">
          <Trash2 className="size-4" /> Borrar cliente
        </summary>
        <form action={borrarCliente} className="space-y-3 border-t border-rose-500/20 px-5 py-4">
          <input type="hidden" name="clienteId" value={id} />
          <p className="text-sm text-suave">
            Se borran el cliente, su material y todas sus entregas, y su link deja de funcionar.{" "}
            <b className="text-rose-200">No se puede deshacer.</b> Para confirmar, escribí{" "}
            <b className="text-texto">{cliente.nombre}</b>.
          </p>
          <div className="flex flex-wrap gap-2">
            <input name="confirmacion" required autoComplete="off" placeholder={cliente.nombre} className={`${campo} max-w-sm`} />
            <Boton type="submit" variante="peligro">
              <Trash2 className="size-4" /> Borrar para siempre
            </Boton>
          </div>
        </form>
      </details>
    </div>
  );
}

function NodoTarjeta({ nodo, clienteId }: { nodo: NodoCiclo; clienteId: string }) {
  const { agente: a, estado, ultima, faltan } = nodo;
  const E = AREA_ESTILO[a.area];
  const sePuedeCorrer =
    a.estado !== "pendiente" && faltan.length === 0 && estado !== "corriendo" && estado !== "en-cola" && estado !== "pendiente";
  const externo = a.estado === "externo";
  const verbo = externo ? "Enviar a edición" : ultima ? "Correr de nuevo" : "Correr";
  const IconoVerbo = externo ? Send : Play;
  const apagado = estado === "bloqueado" || estado === "sin-razonamiento";
  return (
    <article
      className={`relative flex min-h-64 flex-col overflow-hidden rounded-3xl border border-borde bg-panel/95 p-7 pl-9 shadow-lg shadow-black/20 transition hover:border-borde-fuerte ${
        apagado ? "opacity-70" : ""
      }`}
    >
      <span className={`absolute inset-y-0 left-0 w-2 ${E.barra} ${apagado ? "opacity-30" : ""}`} />
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h3 className="text-2xl font-semibold leading-tight tracking-tight text-texto">
          <Link href={`/clientes/${clienteId}/agentes/${a.id}`} className="hover:underline">
            {a.nombre}
          </Link>
        </h3>
        <Estado estado={estado === "en-cola" && externo ? "externo-cola" : estado} />
      </div>
      <p className="mt-3 text-base leading-relaxed text-suave">{a.resumen}</p>
      {(a.insumos.length > 0 || a.siguientes.length > 0) && (
        <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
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
      )}
      {estado === "bloqueado" && (
        <p className="mt-4 flex gap-2 rounded-xl bg-fondo/50 px-4 py-3 text-base text-tenue">
          <Lock className="mt-0.5 size-4 shrink-0" />
          <span>{avisoFaltan(faltan)}</span>
        </p>
      )}
      {(a.estado === "listo" || ultima || sePuedeCorrer) && (
        <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-borde/60 pt-5 [&:not(:first-child)]:mt-6">
          {a.estado === "listo" && (
            <Link
              href={`/clientes/${clienteId}/agentes/${a.id}`}
              className="inline-flex items-center gap-2 rounded-xl border border-borde-fuerte bg-panel-2 px-5 py-3 text-base font-medium text-texto transition hover:border-suave/50"
            >
              <MessagesSquare className="size-5" /> Abrir chat
            </Link>
          )}
          {ultima && (
            <Link
              href={`/clientes/${clienteId}/entregas/${ultima.id}`}
              className={`inline-flex items-center gap-2 rounded-xl border ${E.borde} px-5 py-3 text-base font-medium ${E.texto} transition hover:bg-fondo/40`}
            >
              {estado === "pendiente" ? "Revisar entrega" : "Ver entrega"} v{ultima.version} <ArrowRight className="size-4" />
            </Link>
          )}
          {sePuedeCorrer && (
            <form action={correrAgente} className="contents">
              <input type="hidden" name="clienteId" value={clienteId} />
              <input type="hidden" name="agenteId" value={a.id} />
              <Boton type="submit" className="px-5 py-3 text-base">
                <IconoVerbo className="size-5" /> {verbo}
              </Boton>
              <details className="w-full">
                <summary className="inline-flex cursor-pointer items-center gap-1.5 text-base text-tenue transition hover:text-texto">
                  <MessageSquarePlus className="size-4" /> Agregar indicaciones
                </summary>
                <textarea
                  name="indicaciones"
                  rows={3}
                  placeholder="Qué querés que tenga en cuenta esta vez (opcional)"
                  className={`${campo} mt-2`}
                />
              </details>
            </form>
          )}
        </div>
      )}
    </article>
  );
}
