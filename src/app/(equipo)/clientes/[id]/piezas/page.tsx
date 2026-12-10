import Link from "next/link";
import { notFound } from "next/navigation";
import { desc, eq, inArray } from "drizzle-orm";
import { ArrowLeft, ArrowRight, Clapperboard, Download, FolderOpen, Image as ImagenIcono, MessageSquare, Plus, Video } from "lucide-react";
import { db, schema } from "@/db";
import { crearPieza, traerGuiones } from "@/app/acciones";
import { ESTADOS_PIEZA } from "@/engine/piezas";
import { AvisoError, Boton, campo, Pildora, Titulo } from "@/app/ui";
import { EstadoPiezaPill, NOMBRE_FORMATO } from "@/app/piezas-ui";
import { Borrador } from "@/app/borrador";

export const dynamic = "force-dynamic";

export default async function Piezas({ params, searchParams }: PageProps<"/clientes/[id]/piezas">) {
  const { id } = await params;
  const sp = await searchParams;
  const uno = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const filtro = uno(sp.estado);
  const traidas = uno(sp.traidas);
  const d = await db();
  // Todo en paralelo: con la base lejos, cada consulta en fila suma su viaje de ida y vuelta.
  const [[cliente], piezas, comentarios] = await Promise.all([
    d.select().from(schema.clientes).where(eq(schema.clientes.id, id)),
    d.select().from(schema.piezas).where(eq(schema.piezas.clienteId, id)).orderBy(desc(schema.piezas.actualizadaEn)),
    d
      .select()
      .from(schema.comentariosPieza)
      .where(
        inArray(
          schema.comentariosPieza.piezaId,
          d.select({ id: schema.piezas.id }).from(schema.piezas).where(eq(schema.piezas.clienteId, id)),
        ),
      )
      .orderBy(desc(schema.comentariosPieza.creadoEn)),
  ]);
  if (!cliente) notFound();
  const orden = ESTADOS_PIEZA.map((e) => e.id as string);
  const visibles = piezas
    .filter((p) => !filtro || p.estado === filtro)
    .sort((a, b) => orden.indexOf(a.estado) - orden.indexOf(b.estado));
  const chip = (activo: boolean) =>
    `inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition ${
      activo ? "border-marca/50 bg-marca/15 text-violet-100" : "border-borde bg-panel/60 text-suave hover:text-texto"
    }`;

  return (
    <div className="mx-auto max-w-screen-2xl">
      <AvisoError error={sp.error} />
      <Link href={`/clientes/${id}`} className="mb-6 inline-flex items-center gap-1.5 text-sm text-tenue transition hover:text-texto">
        <ArrowLeft className="size-4" /> {cliente.nombre}
      </Link>
      <Titulo
        eyebrow="Piezas"
        sub="Cada video desde el guion hasta que se publica: los links de Drive, la revisión del cliente y su feedback."
        accion={
          <form action={traerGuiones}>
            <input type="hidden" name="clienteId" value={id} />
            <Boton type="submit" variante="secundario">
              <Download className="size-4" /> Traer guiones aprobados
            </Boton>
          </form>
        }
      >
        <span className="flex items-center gap-3">
          <Clapperboard className="size-8 text-produccion" /> {cliente.nombre}
        </span>
      </Titulo>

      {traidas !== undefined && (
        <p className="mb-6 rounded-2xl border border-sky-500/30 bg-sky-500/10 px-4 py-3 text-sm text-sky-200">
          {traidas === "0" ? "No había guiones aprobados nuevos." : `Se sumaron ${traidas} piezas de guiones aprobados.`}
        </p>
      )}

      <nav className="mb-8 flex flex-wrap gap-2" aria-label="Filtrar por estado">
        <Link href="?" className={chip(!filtro)}>
          Todas <span className="tabular-nums text-tenue">{piezas.length}</span>
        </Link>
        {ESTADOS_PIEZA.map((e) => (
          <Link key={e.id} href={`?estado=${e.id}`} className={chip(filtro === e.id)} title={e.ayuda}>
            {e.nombre} <span className="tabular-nums text-tenue">{piezas.filter((p) => p.estado === e.id).length}</span>
          </Link>
        ))}
      </nav>

      {visibles.length === 0 ? (
        <div className="mb-8 rounded-3xl border border-dashed border-borde p-10 text-center text-base text-suave">
          {piezas.length === 0
            ? "Todavía no hay piezas. Cuando aprueben un guion, cada guion aparece acá solo. También podés cargar una a mano."
            : "No hay piezas en este estado."}
        </div>
      ) : (
        <div className="mb-10 grid gap-5 lg:grid-cols-2 2xl:grid-cols-3">
          {visibles.map((p) => {
            const coms = comentarios.filter((c) => c.piezaId === p.id);
            const ultimoCliente = coms.find((c) => c.deCliente);
            return (
              <Link
                key={p.id}
                href={`/clientes/${id}/piezas/${p.id}`}
                className="group flex flex-col rounded-3xl border border-borde bg-panel/90 p-6 transition hover:border-borde-fuerte"
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-xl font-semibold leading-snug text-texto">{p.titulo}</h3>
                  <EstadoPiezaPill estado={p.estado} />
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Pildora>{NOMBRE_FORMATO[p.formato]}</Pildora>
                  {p.plataforma && <Pildora>{p.plataforma}</Pildora>}
                </div>
                <div className="mt-4 flex flex-wrap gap-4 text-sm text-tenue">
                  <span className={`inline-flex items-center gap-1.5 ${p.links.crudo ? "text-texto" : ""}`}>
                    <FolderOpen className="size-4" /> Material {p.links.crudo ? "✓" : "—"}
                  </span>
                  <span className={`inline-flex items-center gap-1.5 ${p.links.video ? "text-texto" : ""}`}>
                    <Video className="size-4" /> Video {p.links.video ? "✓" : "—"}
                  </span>
                  <span className={`inline-flex items-center gap-1.5 ${p.links.miniatura ? "text-texto" : ""}`}>
                    <ImagenIcono className="size-4" /> Miniatura {p.links.miniatura ? "✓" : "—"}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MessageSquare className="size-4" /> {coms.length}
                  </span>
                </div>
                {ultimoCliente && (
                  <p className="mt-4 line-clamp-2 rounded-xl bg-fondo/50 px-4 py-3 text-sm text-suave">
                    <b className="text-texto">{ultimoCliente.autor}:</b> {ultimoCliente.texto}
                  </p>
                )}
                <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-medium text-produccion group-hover:underline">
                  Abrir pieza <ArrowRight className="size-4" />
                </span>
              </Link>
            );
          })}
        </div>
      )}

      <details className="rounded-3xl border border-borde bg-panel/60">
        <summary className="flex cursor-pointer items-center gap-2 px-6 py-5 text-base font-medium text-texto">
          <Plus className="size-5" /> Cargar una pieza a mano
        </summary>
        <form action={crearPieza} className="space-y-3 border-t border-borde px-6 py-5">
          <input type="hidden" name="clienteId" value={id} />
          <div className="grid gap-3 md:grid-cols-[2fr_1fr_1fr]">
            <input name="titulo" required placeholder="Título de la pieza" className={campo} />
            <select name="formato" className={campo} defaultValue="vertical">
              <option value="vertical">Vertical</option>
              <option value="horizontal">Horizontal</option>
              <option value="otro">Otro formato</option>
            </select>
            <input name="plataforma" placeholder="Plataforma (Instagram, YouTube…)" className={campo} />
          </div>
          <textarea name="guion" rows={6} placeholder="Guion (opcional)" className={campo} />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Boton type="submit">
              <Plus className="size-4" /> Crear pieza
            </Boton>
            <Borrador clave={`pieza-nueva-${id}`} />
          </div>
        </form>
      </details>
    </div>
  );
}
