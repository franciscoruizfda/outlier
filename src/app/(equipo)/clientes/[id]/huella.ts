"use server";

import { eq, sql } from "drizzle-orm";
import { db, schema } from "@/db";

/**
 * Una sola consulta liviana que cambia cuando cambia algo de las entregas del cliente
 * (una nueva, un cambio de estado, una respuesta de Claude). `Refrescar` la compara y solo
 * vuelve a pedir la página entera cuando cambió.
 */
export async function huellaCliente(clienteId: string): Promise<string> {
  const d = await db();
  const [fila] = await d
    .select({
      n: sql<number>`count(*)`,
      estados: sql<string>`coalesce(string_agg(${schema.entregas.estado}, ',' order by ${schema.entregas.id}), '')`,
      ultima: sql<string>`coalesce(max(greatest(${schema.entregas.creadaEn}, coalesce(${schema.entregas.decididaEn}, ${schema.entregas.creadaEn})))::text, '')`,
      conSalida: sql<number>`count(${schema.entregas.salida})`,
    })
    .from(schema.entregas)
    .where(eq(schema.entregas.clienteId, clienteId));
  return `${fila?.n}|${fila?.conSalida}|${fila?.ultima}|${fila?.estados}`;
}
