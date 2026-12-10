import "server-only";
import { and, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import type { Entrega } from "@/db/schema";

export const AGENTES_DE_GUION = { "guion-horizontal": "horizontal", "guion-vertical": "vertical" } as const;

export const ESTADOS_PIEZA = [
  { id: "guion", nombre: "Guion listo", ayuda: "Falta grabar o editar el video." },
  { id: "edicion", nombre: "En edición", ayuda: "El material está en Drive y se está editando." },
  { id: "revision", nombre: "Para revisar", ayuda: "El cliente ve el video y puede aprobarlo o pedir cambios." },
  { id: "cambios", nombre: "Cambios pedidos", ayuda: "El cliente pidió cambios: hay que subir una versión nueva." },
  { id: "aprobada", nombre: "Aprobada", ayuda: "El cliente la aprobó: lista para publicar." },
  { id: "publicada", nombre: "Publicada", ayuda: "Ya salió." },
] as const;
export type EstadoPieza = (typeof ESTADOS_PIEZA)[number]["id"];

type GuionH = { tituloElegido?: string };
type GuionV = { plataforma?: string; gancho?: { texto?: string } };

/**
 * Cuando se aprueba una entrega de guion, cada guion pasa a ser una pieza (sin duplicar si la
 * entrega ya se había convertido).
 */
export async function piezasDesdeEntrega(e: Entrega) {
  const formato = AGENTES_DE_GUION[e.agenteId as keyof typeof AGENTES_DE_GUION];
  if (!formato || e.estado !== "aprobada" || e.tipo !== "entrega") return 0;
  const guiones = ((e.salida as { guiones?: unknown[] } | null)?.guiones ?? []) as (GuionH & GuionV)[];
  const d = await db();
  let nuevas = 0;
  for (const [i, g] of guiones.entries()) {
    const [ya] = await d
      .select({ id: schema.piezas.id })
      .from(schema.piezas)
      .where(and(eq(schema.piezas.origenEntregaId, e.id), eq(schema.piezas.origenIndice, i)));
    if (ya) continue;
    const titulo =
      g.tituloElegido?.trim() || (g.gancho?.texto ? `“${g.gancho.texto.trim().slice(0, 90)}”` : `Guion ${i + 1} (v${e.version})`);
    await d.insert(schema.piezas).values({
      clienteId: e.clienteId,
      titulo,
      formato,
      plataforma: formato === "vertical" ? (g.plataforma ?? "") : "YouTube",
      guion: g,
      origenEntregaId: e.id,
      origenIndice: i,
    });
    nuevas++;
  }
  return nuevas;
}

/** Trae a piezas todos los guiones aprobados del cliente que todavía no lo son. */
export async function traerGuionesAprobados(clienteId: string) {
  const d = await db();
  const aprobadas = await d
    .select()
    .from(schema.entregas)
    .where(and(eq(schema.entregas.clienteId, clienteId), eq(schema.entregas.estado, "aprobada"), eq(schema.entregas.tipo, "entrega")));
  let n = 0;
  for (const e of aprobadas) if (e.agenteId in AGENTES_DE_GUION) n += await piezasDesdeEntrega(e);
  return n;
}

/** Un link de Drive u otro sitio: solo http(s), para no guardar cualquier cosa. */
export function linkValido(v: string) {
  const t = v.trim();
  if (!t) return "";
  try {
    const u = new URL(t);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch {
    return null;
  }
}
