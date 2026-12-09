import Link from "next/link";
import { notFound } from "next/navigation";
import { and, desc, eq } from "drizzle-orm";
import { AlertTriangle, ArrowRight, Eye, FileText, HeartHandshake, Lock, Play, Plus, RefreshCw, Send, ShoppingBag, Trash2 } from "lucide-react";
import { db, schema } from "@/db";
import { agente, ORDEN_CICLO } from "@/agents/registry";
import { AREAS, TIPOS_MATERIAL } from "@/core/types";
import { estadoDelCiclo, type NodoCiclo } from "@/engine/motor";
import { agregarMaterial, borrarCliente, borrarMaterial, cambiarFoco, correrAgente, regenerarPortal } from "@/app/acciones";
import { AREA_ESTILO, AvisoError, Boton, campo, Estado, IconoArea, Pildora, Seccion, Tarjeta, Titulo, Valor } from "@/app/ui";
import { Refrescar } from "./refrescar";
import { LinkPortal } from "./link-portal";
import { Borrador } from "@/app/borrador";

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
  // La última ficha aprobada sigue vigente aunque el Estratega esté rehaciéndola.
  const [ultimaFicha] = await d
    .select({ salida: schema.entregas.salida })
    .from(schema.entregas)
    .where(and(eq(schema.entregas.clienteId, id), eq(schema.entregas.agenteId, "estratega"), eq(schema.entregas.estado, "aprobada")))
    .orderBy(desc(schema.entregas.decididaEn))
    .limit(1);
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

  return (
    <div className="mx-auto max-w-7xl">
      {hayCorriendo && <Refrescar />}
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
            {cliente.nicho && <Pildora>{cliente.nicho}</Pildora>}
            {cliente.canales.map((c, i) => (
              <Pildora key={i}>
                {c.plataforma}: {c.cuenta}
              </Pildora>
            ))}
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

      {cliente.modo === "agencia" && (
        <div className="mb-10 flex flex-wrap items-center gap-4 rounded-2xl border border-marca/30 bg-gradient-to-r from-marca/15 via-panel to-panel p-4">
          <span className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-marca to-fuchsia-500 shadow-lg shadow-marca/30">
              <Eye className="size-5 text-white" />
            </span>
            <span>
              <span className="block text-sm font-semibold text-texto">Vista del cliente</span>
              <span className="block text-xs text-suave">Ve solo lo que ustedes aprueban. Nada del proceso.</span>
            </span>
          </span>
          <LinkPortal ruta={`/portal/${cliente.portal}`} />
          <form action={regenerarPortal}>
            <input type="hidden" name="clienteId" value={id} />
            <button
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-2 py-2 text-xs text-tenue transition hover:text-texto"
              title="El link anterior deja de funcionar"
            >
              <RefreshCw className="size-3.5" /> Cambiar link
            </button>
          </form>
        </div>
      )}

      <Seccion titulo="Ciclo">
        <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-5">
          {ORDEN_CICLO.map((areaId) => {
            const nodos = ciclo.filter((n) => n.agente.area === areaId && n.estado !== "no-aplica");
            if (!nodos.length) return null;
            const E = AREA_ESTILO[areaId];
            const hechos = nodos.filter((n) => n.estado === "aprobada").length;
            return (
              <div key={areaId} className={`rounded-2xl border ${E.borde} ${E.fondo} p-3`}>
                <div className="mb-3 flex items-center justify-between px-1">
                  <span className="flex items-center gap-2">
                    <span className={`grid size-7 place-items-center rounded-lg border ${E.borde} bg-fondo/60`}>
                      <IconoArea area={areaId} className="size-4" />
                    </span>
                    <span className={`text-sm font-semibold ${E.texto}`}>{AREAS.find((a) => a.id === areaId)!.nombre}</span>
                  </span>
                  <span className="text-xs tabular-nums text-tenue">
                    {hechos}/{nodos.length}
                  </span>
                </div>
                <div className="space-y-2">
                  {nodos.map((n) => (
                    <NodoTarjeta key={n.agente.id} nodo={n} clienteId={id} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </Seccion>

      <div className="grid gap-6 lg:grid-cols-2">
        <Seccion titulo={`Material del cliente · ${materiales.length}`}>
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
    <div
      className={`relative overflow-hidden rounded-xl border border-borde bg-panel/90 p-3 pl-4 transition hover:border-borde-fuerte ${
        apagado ? "opacity-60" : ""
      }`}
    >
      <span className={`absolute inset-y-0 left-0 w-1 ${E.barra} ${apagado ? "opacity-30" : ""}`} />
      <div className="text-sm font-medium leading-snug text-texto">{a.nombre}</div>
      <div className="mt-2">
        <Estado estado={estado === "en-cola" && externo ? "externo-cola" : estado} />
      </div>
      {estado === "bloqueado" && (
        <p className="mt-2 flex gap-1.5 text-xs text-tenue">
          <Lock className="mt-0.5 size-3 shrink-0" />
          <span>Falta aprobar: {faltan.map((f) => agente(f).nombre).join(", ")}</span>
        </p>
      )}
      {ultima && (
        <Link
          href={`/clientes/${clienteId}/entregas/${ultima.id}`}
          className={`mt-2.5 inline-flex items-center gap-1 text-xs font-medium ${E.texto} hover:underline`}
        >
          Ver entrega v{ultima.version} <ArrowRight className="size-3" />
        </Link>
      )}
      {sePuedeCorrer && (
        <details className="group mt-2.5">
          <summary className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-marca/40 bg-marca/10 px-2.5 py-1 text-xs font-medium text-violet-200 transition hover:bg-marca/20">
            <IconoVerbo className="size-3" /> {verbo}
          </summary>
          <form action={correrAgente} className="mt-2 space-y-2">
            <input type="hidden" name="clienteId" value={clienteId} />
            <input type="hidden" name="agenteId" value={a.id} />
            <textarea name="indicaciones" rows={2} placeholder="Indicaciones (opcional)" className={`${campo} text-xs`} />
            <Boton type="submit" className="w-full">
              <IconoVerbo className="size-4" /> {verbo}
            </Boton>
          </form>
        </details>
      )}
    </div>
  );
}
