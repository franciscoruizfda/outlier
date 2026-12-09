"use server";

import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { decidir, ejecutar, entregarResultado, iniciarEntrega } from "@/engine/motor";

// TODO(auth): todavía no hay login. Antes de publicar la app hay que verificar la sesión
// en cada acción (las Server Actions se pueden llamar directo por POST).

function mensaje(err: unknown) {
  return err instanceof Error ? err.message : String(err);
}

function texto(fd: FormData, k: string) {
  return String(fd.get(k) ?? "").trim();
}

export async function crearCliente(fd: FormData) {
  const nombre = texto(fd, "nombre");
  if (!nombre) throw new Error("Falta el nombre");
  const modo = texto(fd, "modo") === "usuario" ? "usuario" : "agencia";
  const foco = texto(fd, "foco") === "comunidad" ? "comunidad" : "ventas";
  const canales = texto(fd, "canales")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [plataforma, ...resto] = l.split(":");
      return { plataforma: plataforma.trim(), cuenta: resto.join(":").trim() };
    });
  const d = await db();
  const [c] = await d
    .insert(schema.clientes)
    .values({ nombre, modo, foco, nicho: texto(fd, "nicho"), descripcion: texto(fd, "descripcion"), canales })
    .returning({ id: schema.clientes.id });
  redirect(`/clientes/${c.id}`);
}

export async function agregarMaterial(fd: FormData) {
  const clienteId = texto(fd, "clienteId");
  const contenido = texto(fd, "contenido");
  if (!contenido) return;
  const d = await db();
  await d.insert(schema.materiales).values({
    clienteId,
    tipo: texto(fd, "tipo") || "otro",
    titulo: texto(fd, "titulo") || "Sin título",
    contenido,
  });
  revalidatePath(`/clientes/${clienteId}`);
}

export async function borrarMaterial(fd: FormData) {
  const id = texto(fd, "id");
  const clienteId = texto(fd, "clienteId");
  const d = await db();
  await d.delete(schema.materiales).where(eq(schema.materiales.id, id));
  revalidatePath(`/clientes/${clienteId}`);
}

export async function correrAgente(fd: FormData) {
  const clienteId = texto(fd, "clienteId");
  let r: Awaited<ReturnType<typeof iniciarEntrega>>;
  try {
    r = await iniciarEntrega(clienteId, texto(fd, "agenteId"), texto(fd, "indicaciones"));
  } catch (err) {
    redirect(`/clientes/${clienteId}?error=${encodeURIComponent(mensaje(err))}`);
  }
  const { id, entrada, def, ejecutor } = r;
  // El agente trabaja después de responder: la página muestra "corriendo" y se actualiza sola.
  // Los de edición son externos: quedan en la cola hasta que el puente de edición entrega.
  if (ejecutor === "api") after(() => ejecutar(id, def, entrada));
  redirect(`/clientes/${clienteId}/entregas/${id}`);
}

export async function decidirEntrega(fd: FormData) {
  const entregaId = texto(fd, "entregaId");
  const aprobada = texto(fd, "decision") === "aprobar";
  const clienteId = texto(fd, "clienteId");
  let e: Awaited<ReturnType<typeof decidir>>;
  try {
    e = await decidir(entregaId, aprobada, texto(fd, "comentarios"), texto(fd, "quien") || "Sin nombre");
  } catch (err) {
    redirect(`/clientes/${clienteId}/entregas/${entregaId}?error=${encodeURIComponent(mensaje(err))}`);
  }
  revalidatePath(`/clientes/${e.clienteId}`);
  redirect(`/clientes/${e.clienteId}/entregas/${entregaId}`);
}

/** Modo manual: la persona pega la respuesta de Claude (claude.ai) para una entrega en cola. */
export async function pegarResultado(fd: FormData) {
  const entregaId = texto(fd, "entregaId");
  const clienteId = texto(fd, "clienteId");
  const r = await entregarResultado(entregaId, texto(fd, "respuesta"), "claude.ai (pegado a mano)");
  const destino = `/clientes/${clienteId}/entregas/${entregaId}`;
  if (!r.ok) {
    const det = "detalle" in r && r.detalle ? `\n${r.detalle.join("\n")}` : "";
    redirect(`${destino}?error=${encodeURIComponent(r.error + det)}`);
  }
  revalidatePath(`/clientes/${clienteId}`);
  redirect(destino);
}
