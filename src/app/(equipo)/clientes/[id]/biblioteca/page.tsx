import Link from "next/link";
import { notFound } from "next/navigation";
import { and, desc, eq, ne } from "drizzle-orm";
import { ArrowLeft, ArrowRight, Bot, Clapperboard, FileText, Library, MessageSquare, Package } from "lucide-react";
import { db, schema } from "@/db";
import { agente, AGENTES, existeAgente, ORDEN_CICLO } from "@/agents/registry";
import { AREAS, TIPOS_MATERIAL } from "@/core/types";
import { resumenDe } from "@/engine/consulta";
import { AREA_ESTILO, Estado, IconoArea, Titulo } from "@/app/ui";

export const dynamic = "force-dynamic";

const fecha = (d: Date | null) =>
  d ? d.toLocaleDateString("es-AR", { day: "numeric", month: "short", year: "numeric", timeZone: "America/Argentina/Buenos_Aires" }) : "";

type Item = {
  id: string;
  agenteId: string;
  clase: "entrega" | "respuesta" | "recurso";
  titulo: string;
  extracto: string;
  estado?: "pendiente" | "aprobada" | "devuelta";
  fecha: Date;
  href: string;
};

export default async function Biblioteca({ params, searchParams }: PageProps<"/clientes/[id]/biblioteca">) {
  const { id } = await params;
  const sp = await searchParams;
  const uno = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const area = uno(sp.area);
  const agenteFiltro = uno(sp.agente);
  const todo = uno(sp.todo);
  const d = await db();
  // Todas las consultas a la vez: con la base lejos, cada una en fila sumaba su demora.
  const [[cliente], entregas, materiales] = await Promise.all([
    d.select().from(schema.clientes).where(eq(schema.clientes.id, id)),
    d
      .select()
      .from(schema.entregas)
      .where(and(eq(schema.entregas.clienteId, id), ne(schema.entregas.estado, "corriendo"), ne(schema.entregas.estado, "error")))
      .orderBy(desc(schema.entregas.creadaEn)),
    d.select().from(schema.materiales).where(eq(schema.materiales.clienteId, id)).orderBy(desc(schema.materiales.creadoEn)),
  ]);
  if (!cliente) notFound();

  const verTodo = todo === "1";
  const items: Item[] = [
    ...entregas
      .filter((e) => existeAgente(e.agenteId) && (verTodo || e.estado === "aprobada"))
      .map((e): Item => {
        const s = e.salida as { titulo?: string } | null;
        return {
          id: e.id,
          agenteId: e.agenteId,
          clase: e.tipo === "consulta" ? "respuesta" : "entrega",
          titulo: e.tipo === "consulta" ? (s?.titulo ?? "Respuesta del chat") : `Entrega v${e.version}`,
          extracto: resumenDe(e.salida, 220),
          estado: e.estado as Item["estado"],
          fecha: e.decididaEn ?? e.creadaEn,
          href: e.tipo === "consulta" ? `/clientes/${id}/agentes/${e.agenteId}#m-${e.id}` : `/clientes/${id}/entregas/${e.id}`,
        };
      }),
    ...materiales
      .filter((m) => m.agenteId && existeAgente(m.agenteId))
      .map(
        (m): Item => ({
          id: m.id,
          agenteId: m.agenteId!,
          clase: "recurso",
          titulo: m.titulo,
          extracto: m.contenido.slice(0, 220),
          fecha: m.creadoEn,
          href: `/clientes/${id}/agentes/${m.agenteId}`,
        }),
      ),
  ];
  const materialGeneral = materiales.filter((m) => !m.agenteId);

  const areaElegida = ORDEN_CICLO.find((x) => x === area);
  const filtrados = items.filter(
    (it) => (!areaElegida || agente(it.agenteId).area === areaElegida) && (!agenteFiltro || it.agenteId === agenteFiltro),
  );
  const conItems = AGENTES.filter((a) => filtrados.some((it) => it.agenteId === a.id));
  const porArea = ORDEN_CICLO.map((ar) => ({ area: ar, agentes: conItems.filter((a) => a.area === ar) })).filter((g) => g.agentes.length);

  const filtro = (extra: Record<string, string | undefined>) => {
    const q = new URLSearchParams();
    const base = { area: areaElegida, agente: agenteFiltro, todo: verTodo ? "1" : undefined, ...extra };
    for (const [k, v] of Object.entries(base)) if (v) q.set(k, v);
    const s = q.toString();
    return s ? `?${s}` : "?";
  };
  const chip = (activo: boolean) =>
    `rounded-full border px-3.5 py-1.5 text-sm transition ${
      activo ? "border-marca/50 bg-marca/15 text-violet-200" : "border-borde bg-panel/60 text-suave hover:text-texto"
    }`;

  return (
    <div className="mx-auto max-w-screen-2xl">
      <Link href={`/clientes/${id}`} className="mb-6 inline-flex items-center gap-1.5 text-sm text-tenue transition hover:text-texto">
        <ArrowLeft className="size-4" /> {cliente.nombre}
      </Link>
      <Titulo eyebrow="Biblioteca" sub="Todo lo que produjeron los agentes para este cliente, ordenado por quién lo hizo. Los agentes consultan lo aprobado.">
        <span className="flex items-center gap-3">
          <Library className="size-8 text-violet-300" /> {cliente.nombre}
        </span>
      </Titulo>

      <Link
        href={`/clientes/${id}/piezas`}
        className="mb-8 flex items-center justify-between gap-4 rounded-2xl border border-produccion/30 bg-produccion/10 px-5 py-4 transition hover:border-produccion/60"
      >
        <span className="flex items-center gap-3">
          <Clapperboard className="size-6 text-produccion" />
          <span>
            <span className="block font-medium text-texto">Guiones y videos</span>
            <span className="block text-sm text-suave">Cada guion aprobado, sus links de Drive y lo que opina el cliente.</span>
          </span>
        </span>
        <ArrowRight className="size-5 text-tenue" />
      </Link>

      <div className="mb-8 space-y-3">
        <div className="flex flex-wrap gap-2">
          <Link href={filtro({ area: undefined, agente: undefined })} className={chip(!areaElegida && !agenteFiltro)}>
            Todas las áreas
          </Link>
          {ORDEN_CICLO.map((ar) => (
            <Link key={ar} href={filtro({ area: ar, agente: undefined })} className={chip(areaElegida === ar)}>
              <span className="inline-flex items-center gap-1.5">
                <IconoArea area={ar} className="size-4" /> {AREAS.find((x) => x.id === ar)!.nombre}
              </span>
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          <Link href={filtro({ todo: undefined })} className={chip(!verTodo)}>
            Solo lo aprobado
          </Link>
          <Link href={filtro({ todo: "1" })} className={chip(verTodo)}>
            También pendientes y devueltos
          </Link>
          {agenteFiltro && existeAgente(agenteFiltro) && (
            <Link href={filtro({ agente: undefined })} className={chip(true)}>
              {agente(agenteFiltro).nombre} ✕
            </Link>
          )}
        </div>
      </div>

      {porArea.length === 0 && (
        <p className="rounded-3xl border border-dashed border-borde p-10 text-center text-base text-suave">
          Todavía no hay nada {verTodo ? "" : "aprobado "}con este filtro.
        </p>
      )}

      <div className="space-y-10">
        {porArea.map(({ area: ar, agentes }) => {
          const E = AREA_ESTILO[ar];
          return (
            <section key={ar} className={`rounded-3xl border ${E.borde} ${E.fondo} p-5 sm:p-7`}>
              <h2 className={`mb-5 flex items-center gap-3 text-2xl font-semibold ${E.texto}`}>
                <IconoArea area={ar} className="size-6" /> {AREAS.find((x) => x.id === ar)!.nombre}
              </h2>
              <div className="grid gap-5 lg:grid-cols-2">
                {agentes.map((a) => (
                  <div key={a.id} className="rounded-2xl border border-borde bg-panel/95 p-5">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <Link href={filtro({ agente: a.id })} className="text-lg font-semibold text-texto hover:underline">
                        {a.nombre}
                      </Link>
                      <Link
                        href={`/clientes/${id}/agentes/${a.id}`}
                        className={`inline-flex items-center gap-1.5 text-sm ${E.texto} hover:underline`}
                      >
                        <Bot className="size-4" /> Abrir chat
                      </Link>
                    </div>
                    <ul className="space-y-2">
                      {filtrados
                        .filter((it) => it.agenteId === a.id)
                        .map((it) => {
                          const I = it.clase === "entrega" ? Package : it.clase === "respuesta" ? MessageSquare : FileText;
                          return (
                            <li key={it.id}>
                              <Link href={it.href} className="block rounded-xl border border-borde/70 bg-fondo/40 p-3.5 transition hover:border-borde-fuerte">
                                <span className="flex items-center justify-between gap-3">
                                  <span className="flex min-w-0 items-center gap-2 font-medium text-texto">
                                    <I className="size-4 shrink-0 text-tenue" />
                                    <span className="truncate">{it.titulo}</span>
                                  </span>
                                  <span className="flex shrink-0 items-center gap-2 text-xs text-tenue">
                                    {it.estado && it.estado !== "aprobada" && <Estado estado={it.estado} />}
                                    {it.clase === "recurso" ? "Recurso" : it.clase === "respuesta" ? "Chat" : "Entrega"} · {fecha(it.fecha)}
                                  </span>
                                </span>
                                {it.extracto && <span className="mt-1.5 line-clamp-2 block text-sm text-suave">{it.extracto}</span>}
                              </Link>
                            </li>
                          );
                        })}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      {!areaElegida && !agenteFiltro && materialGeneral.length > 0 && (
        <section className="mt-10 rounded-3xl border border-borde bg-panel/60 p-5 sm:p-7">
          <h2 className="mb-4 flex items-center gap-3 text-2xl font-semibold text-texto">
            <FileText className="size-6 text-inteligencia" /> Material del cliente
          </h2>
          <ul className="grid gap-3 lg:grid-cols-2">
            {materialGeneral.map((m) => (
              <li key={m.id} className="rounded-xl border border-borde/70 bg-fondo/40 p-3.5">
                <span className="flex items-center justify-between gap-3">
                  <span className="truncate font-medium text-texto">{m.titulo}</span>
                  <span className="shrink-0 text-xs text-tenue">
                    {TIPOS_MATERIAL.find((t) => t.id === m.tipo)?.nombre ?? m.tipo} · {fecha(m.creadoEn)}
                  </span>
                </span>
                <span className="mt-1.5 line-clamp-2 block text-sm text-suave">{m.contenido}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
