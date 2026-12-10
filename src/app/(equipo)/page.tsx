import Link from "next/link";
import { desc, eq, getTableColumns } from "drizzle-orm";
import { ArrowRight, CheckCircle2, Clock3, Hourglass, Plus, Users, type LucideIcon } from "lucide-react";
import { db, schema } from "@/db";
import { agente } from "@/agents/registry";
import { AREA_ESTILO, IconoArea, Pildora, Seccion, Tarjeta, Titulo } from "@/app/ui";

export const dynamic = "force-dynamic";

function Kpi({ titulo, valor, icono: I, color }: { titulo: string; valor: number; icono: LucideIcon; color: string }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-borde bg-panel/80 p-5">
      <div className={`absolute -right-8 -top-8 size-28 rounded-full opacity-25 blur-2xl ${color}`} />
      <div className="relative flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wider text-tenue">{titulo}</span>
        <span className={`grid size-9 place-items-center rounded-xl ${color}`}>
          <I className="size-4 text-white" />
        </span>
      </div>
      <div className="relative mt-3 text-4xl font-semibold tabular-nums">{valor}</div>
    </div>
  );
}

export default async function Inicio() {
  const d = await db();
  // En paralelo y sin la entrada de cada agente (pesada): con la base lejos, eso es lo que demora.
  const { entrada: _entrada, ...columnas } = getTableColumns(schema.entregas);
  void _entrada;
  const [clientes, entregas] = await Promise.all([
    d.select().from(schema.clientes).orderBy(desc(schema.clientes.creadoEn)),
    d
      .select({ e: columnas, c: schema.clientes })
      .from(schema.entregas)
      .innerJoin(schema.clientes, eq(schema.entregas.clienteId, schema.clientes.id))
      .orderBy(desc(schema.entregas.creadaEn)),
  ]);

  const pendientes = entregas.filter(({ e }) => e.estado === "pendiente");
  const enCola = entregas.filter(({ e }) => e.estado === "corriendo");
  const aprobadas = entregas.filter(({ e }) => e.estado === "aprobada");

  const porCliente = new Map<string, { pendientes: number; cola: number; aprobadas: Set<string> }>();
  for (const { e } of entregas) {
    const r = porCliente.get(e.clienteId) ?? { pendientes: 0, cola: 0, aprobadas: new Set<string>() };
    if (e.estado === "pendiente") r.pendientes++;
    if (e.estado === "corriendo") r.cola++;
    if (e.estado === "aprobada") r.aprobadas.add(e.agenteId);
    porCliente.set(e.clienteId, r);
  }

  return (
    <div className="mx-auto max-w-6xl">
      <Titulo
        eyebrow="Panel"
        sub="Cada agente entrega su trabajo pendiente de aprobación; el siguiente no arranca hasta que una persona lo aprueba."
        accion={
          <Link
            href="/clientes/nuevo"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-marca to-fuchsia-500 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-marca/25 hover:brightness-110"
          >
            <Plus className="size-4" /> Nuevo cliente
          </Link>
        }
      >
        Tu agencia de un vistazo
      </Titulo>

      <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi titulo="Clientes" valor={clientes.length} icono={Users} color="bg-marca" />
        <Kpi titulo="Para aprobar" valor={pendientes.length} icono={Clock3} color="bg-orange-500" />
        <Kpi titulo="Esperando a Claude" valor={enCola.length} icono={Hourglass} color="bg-amber-500" />
        <Kpi titulo="Aprobadas" valor={aprobadas.length} icono={CheckCircle2} color="bg-emerald-500" />
      </div>

      <Seccion titulo={`Para aprobar · ${pendientes.length}`}>
        {pendientes.length === 0 ? (
          <Tarjeta className="text-sm text-tenue">Nada pendiente. Cuando un agente entregue, aparece acá.</Tarjeta>
        ) : (
          <div className="space-y-2">
            {pendientes.map(({ e, c }) => {
              const a = agente(e.agenteId);
              return (
                <Link key={e.id} href={`/clientes/${c.id}/entregas/${e.id}`} className="group block">
                  <div className="flex items-center gap-4 rounded-2xl border border-borde bg-panel/80 p-4 transition group-hover:border-borde-fuerte group-hover:bg-panel-2">
                    <span className={`grid size-10 place-items-center rounded-xl ${AREA_ESTILO[a.area].fondo}`}>
                      <IconoArea area={a.area} className="size-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium">{a.nombre}</div>
                      <div className="text-xs text-tenue">
                        {c.nombre} · versión {e.version} · {e.creadaEn.toLocaleString("es-AR")}
                      </div>
                    </div>
                    <ArrowRight className="size-4 text-tenue transition group-hover:translate-x-0.5 group-hover:text-texto" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </Seccion>

      <Seccion titulo="Clientes">
        {clientes.length === 0 ? (
          <Link href="/clientes/nuevo" className="block">
            <div className="grid place-items-center rounded-2xl border border-dashed border-borde-fuerte p-12 text-sm text-suave transition hover:border-marca hover:text-texto">
              <Plus className="mb-2 size-6" />
              Creá tu primer cliente
            </div>
          </Link>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {clientes.map((c) => {
              const r = porCliente.get(c.id);
              return (
                <Link key={c.id} href={`/clientes/${c.id}`} className="group">
                  <div className="h-full rounded-2xl border border-borde bg-panel/80 p-5 transition group-hover:-translate-y-0.5 group-hover:border-marca/50 group-hover:shadow-xl group-hover:shadow-marca/10">
                    <div className="flex items-center gap-3">
                      <span className="grid size-11 place-items-center rounded-xl bg-gradient-to-br from-marca to-marca-2 text-lg font-bold text-white">
                        {c.nombre.trim().charAt(0).toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate font-semibold">{c.nombre}</div>
                        <div className="truncate text-xs text-tenue">{c.nicho || "Sin nicho"}</div>
                      </div>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Pildora className={c.foco === "ventas" ? "border-orange-500/30 text-orange-300" : "border-sky-500/30 text-sky-300"}>
                        {c.foco === "ventas" ? "Foco ventas" : "Foco comunidad"}
                      </Pildora>
                    </div>
                    <div className="mt-4 flex items-center gap-4 border-t border-borde pt-3 text-xs text-suave">
                      <span className="flex items-center gap-1">
                        <CheckCircle2 className="size-3.5 text-emerald-400" /> {r?.aprobadas.size ?? 0} aprobados
                      </span>
                      {!!r?.pendientes && (
                        <span className="flex items-center gap-1 text-orange-300">
                          <Clock3 className="size-3.5" /> {r.pendientes} para aprobar
                        </span>
                      )}
                      {!!r?.cola && (
                        <span className="flex items-center gap-1 text-amber-300">
                          <Hourglass className="size-3.5" /> {r.cola}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </Seccion>
    </div>
  );
}
