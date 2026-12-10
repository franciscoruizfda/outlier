"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const t = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

/**
 * Feedback del cliente desde su vista: aprobar un video o pedir cambios. Se autoriza con el link
 * privado del cliente, y solo sobre piezas suyas que estén para revisar.
 */
export async function feedbackDelCliente(fd: FormData) {
  const token = t(fd, "token");
  const piezaId = t(fd, "piezaId");
  const decision = t(fd, "decision");
  const comentario = t(fd, "texto").slice(0, 4000);
  const nombre = t(fd, "nombre").slice(0, 80) || "Cliente";
  if (!UUID.test(token) || !UUID.test(piezaId)) redirect("/");
  const destino = `/portal/${token}#p-${piezaId}`;
  const d = await db();
  const [cliente] = await d.select().from(schema.clientes).where(eq(schema.clientes.portal, token));
  const [pieza] = await d.select().from(schema.piezas).where(eq(schema.piezas.id, piezaId));
  if (!cliente || !pieza || pieza.clienteId !== cliente.id) redirect(`/portal/${token}`);
  if (!["revision", "cambios", "aprobada"].includes(pieza.estado)) redirect(destino);
  if (decision === "cambios" && !comentario) redirect(`/portal/${token}?falta=${piezaId}#p-${piezaId}`);
  if (decision !== "aprobar" && !comentario) redirect(destino);

  await d.insert(schema.comentariosPieza).values({
    piezaId,
    autor: nombre,
    deCliente: true,
    visibleCliente: true,
    tipo: decision === "aprobar" ? "aprobacion" : decision === "cambios" ? "cambios" : "comentario",
    texto: comentario || "Aprobado.",
  });
  if (decision === "aprobar" || decision === "cambios")
    await d
      .update(schema.piezas)
      .set({ estado: decision === "aprobar" ? "aprobada" : "cambios", actualizadaEn: new Date() })
      .where(eq(schema.piezas.id, piezaId));
  revalidatePath(`/portal/${token}`);
  redirect(destino);
}
