"use server";

import { eq, sql } from "drizzle-orm";
import { db, schema } from "@/db";

/**
 * Una huella chiquita del estado de las entregas de un cliente: cuántas hay, en qué estado y cuándo
 * cambiaron por última vez. La pantalla la consulta seguido y solo se recarga entera si cambió.
 */
export async function huellaCliente(clienteId: string): Promise<string> {
  if (!/^[0-9a-f-]{36}$/i.test(clienteId)) return "";
  const d = await db();
  const [f] = await d
    .select({
      n: sql<number>`count(*)`,
      estados: sql<string>`coalesce(string_agg(${schema.entregas.estado}, ',' order by ${schema.entregas.id}), '')`,
      creada: sql<string>`coalesce(max(${schema.entregas.creadaEn})::text, '')`,
      decidida: sql<string>`coalesce(max(${schema.entregas.decididaEn})::text, '')`,
    })
    .from(schema.entregas)
    .where(eq(schema.entregas.clienteId, clienteId));
  return `${f.n}|${f.creada}|${f.decidida}|${f.estados}`;
}
