import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { and, desc, eq } from "drizzle-orm";
import { CalendarCheck, Sparkles } from "lucide-react";
import { db, schema } from "@/db";
import { agente, existeAgente, ORDEN_CICLO, agentesDeArea } from "@/agents/registry";
import { AREAS } from "@/core/types";
import { AREA_ESTILO, IconoArea, Logo, Valor } from "@/app/ui";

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

export default async function Portal({ params }: PageProps<"/portal/[token]">) {
  const { token } = await params;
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
  const total = areas.reduce((n, g) => n + g.items.length, 0);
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
                            <Valor valor={e.salida} ocultar={OCULTAR} />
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
