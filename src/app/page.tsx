import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { agente } from "@/agents/registry";
import { hayCredenciales } from "@/engine/claude";
import { Enlace, Pildora, Tarjeta, Titulo } from "./ui";

export const dynamic = "force-dynamic";

export default async function Inicio() {
  const d = await db();
  const clientes = await d.select().from(schema.clientes).orderBy(desc(schema.clientes.creadoEn));
  const pendientes = await d
    .select({ e: schema.entregas, c: schema.clientes })
    .from(schema.entregas)
    .innerJoin(schema.clientes, eq(schema.entregas.clienteId, schema.clientes.id))
    .where(eq(schema.entregas.estado, "pendiente"))
    .orderBy(desc(schema.entregas.creadaEn));

  return (
    <div className="max-w-5xl">
      <Titulo sub="Cada agente entrega su trabajo pendiente de aprobación; el siguiente no arranca hasta que se aprueba.">
        Inicio
      </Titulo>

      {!hayCredenciales() && (
        <Tarjeta className="mb-6 border-amber-300 bg-amber-50 text-sm">
          Falta conectar Claude para que los agentes trabajen: corré <code>ant auth login</code> en la terminal, o
          agregá <code>ANTHROPIC_API_KEY</code> en <code>.env.local</code>.
        </Tarjeta>
      )}

      <section className="mb-10">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500">
          Esperando aprobación ({pendientes.length})
        </h2>
        {pendientes.length === 0 ? (
          <p className="text-sm text-zinc-500">Nada pendiente.</p>
        ) : (
          <div className="space-y-2">
            {pendientes.map(({ e, c }) => (
              <Link key={e.id} href={`/clientes/${c.id}/entregas/${e.id}`} className="block">
                <Tarjeta className="flex items-center justify-between hover:border-zinc-400">
                  <span className="text-sm">
                    <b>{agente(e.agenteId).nombre}</b> · v{e.version} · {c.nombre}
                  </span>
                  <span className="text-xs text-zinc-500">{e.creadaEn.toLocaleString("es-AR")}</span>
                </Tarjeta>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">Clientes</h2>
          <Enlace href="/clientes/nuevo">Nuevo cliente</Enlace>
        </div>
        {clientes.length === 0 ? (
          <p className="text-sm text-zinc-500">Todavía no hay clientes.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {clientes.map((c) => (
              <Link key={c.id} href={`/clientes/${c.id}`}>
                <Tarjeta className="hover:border-zinc-400">
                  <div className="font-medium">{c.nombre}</div>
                  <div className="mt-2 flex gap-2">
                    <Pildora>{c.modo === "agencia" ? "Agencia" : "Usuario"}</Pildora>
                    <Pildora>Foco: {c.foco}</Pildora>
                    {c.nicho && <Pildora>{c.nicho}</Pildora>}
                  </div>
                </Tarjeta>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
