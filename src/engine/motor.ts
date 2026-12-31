import "server-only";
import { and, asc, desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import type { Entrega } from "@/db/schema";
import { AGENTES, agente } from "@/agents/registry";
import type { AgentDef } from "@/core/types";
import { validarEvidencia } from "@/core/evidencia";
import { correrConClaude } from "./claude";
import { armarPrompt } from "./prompt";
import {
  AGENTE_POR_FORMATO,
  SalidaEdicion,
  type EntradaEdicion,
  type FormatoEdicion,
  type TrabajoEdicion,
} from "@/agents/edicion/contrato";

/* ------------------------------------------------------------------ */
/* Estado del ciclo                                                    */
/* ------------------------------------------------------------------ */

export type EstadoNodo =
  | "no-aplica" // el agente no existe en el modo del cliente
  | "sin-razonamiento" // todavía no está escrito
  | "externo" // Edición (German)
  | "bloqueado" // faltan insumos aprobados
  | "disponible" // se puede correr
  | "corriendo" // la app está llamando a la API
  | "en-cola" // espera a Claude (skill / copiar y pegar) o al puente de edición
  | "pendiente"
  | "aprobada"
  | "devuelta"
  | "error";

export interface NodoCiclo {
  agente: AgentDef;
  estado: EstadoNodo;
  ultima: Entrega | null;
  faltan: string[];
}

async function entregasDelCliente(clienteId: string) {
  const d = await db();
  return d
    .select()
    .from(schema.entregas)
    .where(eq(schema.entregas.clienteId, clienteId))
    .orderBy(desc(schema.entregas.creadaEn));
}

function ultimaPorAgente(entregas: Entrega[]) {
  const m = new Map<string, Entrega>();
  for (const e of entregas) if (!m.has(e.agenteId)) m.set(e.agenteId, e);
  return m;
}

function ultimaAprobadaPorAgente(entregas: Entrega[]) {
  const m = new Map<string, Entrega>();
  for (const e of entregas) if (e.estado === "aprobada" && !m.has(e.agenteId)) m.set(e.agenteId, e);
  return m;
}

export async function estadoDelCiclo(clienteId: string): Promise<NodoCiclo[]> {
  const d = await db();
  const [cliente] = await d.select().from(schema.clientes).where(eq(schema.clientes.id, clienteId));
  if (!cliente) throw new Error("Cliente no encontrado");
  const entregas = await entregasDelCliente(clienteId);
  const ultimas = ultimaPorAgente(entregas);
  const aprobadas = ultimaAprobadaPorAgente(entregas);

  return AGENTES.map((a) => {
    const ultima = ultimas.get(a.id) ?? null;
    const faltan = a.insumos.filter((i) => !aprobadas.has(i));
    let estado: EstadoNodo;
    if (!a.modos.includes(cliente.modo)) estado = "no-aplica";
    else if (a.estado === "pendiente") estado = "sin-razonamiento";
    else if (ultima?.estado === "corriendo") estado = ultima.ejecutor === "cola" ? "en-cola" : "corriendo";
    else if (ultima?.estado === "pendiente" || ultima?.estado === "aprobada") estado = ultima.estado;
    else if (faltan.length) estado = "bloqueado";
    else if (!ultima) estado = a.estado === "externo" ? "externo" : "disponible";
    else estado = ultima.estado;
    return { agente: a, estado, ultima, faltan };
  });
}

/* ------------------------------------------------------------------ */
/* Armado de la entrada de cada agente                                 */
/* ------------------------------------------------------------------ */

export async function armarEntrada(clienteId: string, def: AgentDef, indicaciones: string) {
  const d = await db();
  const [cliente] = await d.select().from(schema.clientes).where(eq(schema.clientes.id, clienteId));
  if (!cliente) throw new Error("Cliente no encontrado");
  const entregas = await entregasDelCliente(clienteId);
  const aprobadas = ultimaAprobadaPorAgente(entregas);

  const faltan = def.insumos.filter((i) => !aprobadas.has(i));
  if (faltan.length) throw new Error(`Faltan aprobar: ${faltan.map((f) => agente(f).nombre).join(", ")}`);

  const insumos: Record<string, unknown> = {};
  for (const id of [...def.insumos, ...(def.insumosOpcionales ?? [])]) {
    const e = aprobadas.get(id);
    if (e) insumos[agente(id).nombre] = e.salida;
  }

  const ficha = (aprobadas.get("estratega")?.salida as { ficha?: unknown } | undefined)?.ficha ?? null;

  const mats = await d.select().from(schema.materiales).where(eq(schema.materiales.clienteId, clienteId));
  const materiales = mats
    .filter((m) => !def.materiales || def.materiales.includes(m.tipo as never) || m.tipo === "contexto")
    .map((m) => ({ tipo: m.tipo, titulo: m.titulo, contenido: m.contenido }));

  // Si la última entrega de este agente se devolvió, va con sus comentarios para corregir.
  const ultima = entregas.find((e) => e.agenteId === def.id);
  const devuelta =
    ultima?.estado === "devuelta" ? { salidaAnterior: ultima.salida, comentarios: ultima.comentarios } : undefined;

  return {
    cliente: {
      nombre: cliente.nombre,
      modo: cliente.modo,
      foco: cliente.foco,
      nicho: cliente.nicho,
      descripcion: cliente.descripcion,
      canales: cliente.canales,
    },
    responsable: cliente.modo === "agencia" ? def.responsable : undefined,
    fichaDelEstratega: def.id === "estratega" ? undefined : ficha,
    fichaAnterior: def.id === "estratega" ? ficha : undefined,
    insumosAprobados: insumos,
    materiales,
    indicacionesDeLaPersona: indicaciones || undefined,
    versionDevuelta: devuelta,
  };
}

/* ------------------------------------------------------------------ */
/* Correr y decidir                                                    */
/* ------------------------------------------------------------------ */

/** Crea la entrega en "corriendo" y devuelve su id. El trabajo real se hace en `ejecutar`. */
export async function iniciarEntrega(clienteId: string, agenteId: string, indicaciones: string) {
  const def = agente(agenteId);
  if (def.estado === "pendiente") throw new Error(`${def.nombre} todavía no se puede correr.`);
  const d = await db();
  const base = await armarEntrada(clienteId, def, indicaciones);
  const formato = Object.entries(AGENTE_POR_FORMATO).find(([, id]) => id === def.id)?.[0] as FormatoEdicion | undefined;
  const entrada = formato ? entradaEdicion(formato, base) : base;
  const [cliente] = await d.select().from(schema.clientes).where(eq(schema.clientes.id, clienteId));
  const ejecutor: "api" | "cola" = def.estado === "listo" && cliente.razonamiento === "api" ? "api" : "cola";
  const previas = await d
    .select({ version: schema.entregas.version })
    .from(schema.entregas)
    .where(and(eq(schema.entregas.clienteId, clienteId), eq(schema.entregas.agenteId, agenteId)))
    .orderBy(desc(schema.entregas.version))
    .limit(1);
  const [e] = await d
    .insert(schema.entregas)
    .values({
      clienteId,
      agenteId,
      version: (previas[0]?.version ?? 0) + 1,
      estado: "corriendo",
      ejecutor,
      indicaciones,
      entrada,
    })
    .returning({ id: schema.entregas.id });
  return { id: e.id, entrada, def, ejecutor };
}

export async function ejecutar(entregaId: string, def: AgentDef, entrada: unknown) {
  const d = await db();
  try {
    const r = await correrConClaude(def, entrada);
    await guardarSalida(entregaId, r.salida, r.modelo, r.uso);
  } catch (err) {
    await d
      .update(schema.entregas)
      .set({ estado: "error", error: err instanceof Error ? err.message : String(err) })
      .where(eq(schema.entregas.id, entregaId));
  }
}

async function guardarSalida(entregaId: string, salida: unknown, modelo: string, uso?: unknown) {
  const d = await db();
  const problemas = validarEvidencia(salida);
  await d
    .update(schema.entregas)
    .set({
      estado: problemas.length ? "error" : "pendiente",
      salida,
      modelo,
      uso: uso ?? null,
      error: problemas.length
        ? "No pasó la regla de respaldo:\n" + problemas.map((p) => `• ${p.ruta}: ${p.problema}`).join("\n")
        : null,
    })
    .where(eq(schema.entregas.id, entregaId));
  return problemas;
}

/* ------------------------------------------------------------------ */
/* Cola para Claude con suscripción (skill de Outlier o copiar/pegar)  */
/* ------------------------------------------------------------------ */

export async function trabajosClaude() {
  const d = await db();
  const filas = await d
    .select()
    .from(schema.entregas)
    .where(and(eq(schema.entregas.estado, "corriendo"), eq(schema.entregas.ejecutor, "cola")))
    .orderBy(asc(schema.entregas.creadaEn));
  return filas
    .filter((e) => agente(e.agenteId).estado === "listo")
    .map((e) => {
      const def = agente(e.agenteId);
      return {
        entregaId: e.id,
        agente: { id: def.id, nombre: def.nombre },
        version: e.version,
        ...armarPrompt(def, e.entrada),
      };
    });
}

/**
 * Recibe la salida de un agente que razonó fuera de la app (skill o copiar/pegar). Acepta el
 * objeto o el texto JSON tal cual lo devolvió Claude.
 */
export async function entregarResultado(entregaId: string, salidaCruda: unknown, origen: string) {
  const d = await db();
  const [e] = await d.select().from(schema.entregas).where(eq(schema.entregas.id, entregaId));
  if (!e) return { ok: false as const, status: 404, error: "Entrega no encontrada" };
  if (e.estado !== "corriendo" || e.ejecutor !== "cola")
    return { ok: false as const, status: 409, error: `La entrega no está esperando resultado (estado ${e.estado}).` };
  const def = agente(e.agenteId);
  if (!def.salida) return { ok: false as const, status: 400, error: "Este agente no recibe resultados por acá." };

  let valor = salidaCruda;
  if (typeof valor === "string") {
    const texto = valor.trim().replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "");
    try {
      valor = JSON.parse(texto);
    } catch {
      return { ok: false as const, status: 400, error: "La respuesta no es un JSON válido." };
    }
  }
  const r = def.salida.safeParse(valor);
  if (!r.success)
    return {
      ok: false as const,
      status: 400,
      error: "La respuesta no cumple el formato del agente.",
      detalle: r.error.issues.slice(0, 10).map((i) => `${i.path.join(".")}: ${i.message}`),
    };
  const problemas = await guardarSalida(entregaId, r.data, origen);
  return { ok: true as const, status: 200, estado: problemas.length ? "error" : "pendiente", problemas };
}

/**
 * Agentes que se encadenan solos: después de aprobar una entrega, los agentes que la
 * usan como insumo y ya tienen todo aprobado (y nunca corrieron) pasan a trabajar.
 */
export function quienesSeDesbloquean(ciclo: NodoCiclo[], aprobadoId: string) {
  return ciclo.filter(
    (n) =>
      !n.ultima &&
      n.agente.estado !== "pendiente" &&
      n.estado !== "no-aplica" &&
      n.agente.insumos.includes(aprobadoId) &&
      n.faltan.every((f) => f === aprobadoId),
  );
}

export async function encolarDesbloqueados(clienteId: string, aprobadoId: string) {
  const ciclo = await estadoDelCiclo(clienteId);
  const listos = ciclo.filter((n) => (n.estado === "disponible" || n.estado === "externo") && quienesSeDesbloquean(ciclo, aprobadoId).includes(n));
  const iniciadas = [];
  for (const n of listos) iniciadas.push(await iniciarEntrega(clienteId, n.agente.id, ""));
  return iniciadas;
}

export async function decidir(entregaId: string, aprobada: boolean, comentarios: string, quien: string) {
  const d = await db();
  const [e] = await d.select().from(schema.entregas).where(eq(schema.entregas.id, entregaId));
  if (!e) throw new Error("Entrega no encontrada");
  if (e.estado !== "pendiente") throw new Error("Solo se puede decidir sobre una entrega pendiente.");
  if (!aprobada && !comentarios.trim()) throw new Error("Para devolver una entrega hace falta decir qué corregir.");
  await d
    .update(schema.entregas)
    .set({
      estado: aprobada ? "aprobada" : "devuelta",
      comentarios: comentarios || null,
      decididaPor: quien,
      decididaEn: new Date(),
    })
    .where(eq(schema.entregas.id, entregaId));
  return e;
}

/* ------------------------------------------------------------------ */
/* Edición: cola para los agentes externos                             */
/* ------------------------------------------------------------------ */

function entradaEdicion(formato: FormatoEdicion, base: Awaited<ReturnType<typeof armarEntrada>>): EntradaEdicion {
  return {
    formato,
    cliente: { nombre: base.cliente.nombre, modo: base.cliente.modo, foco: base.cliente.foco, nicho: base.cliente.nicho },
    ficha: (base.fichaDelEstratega ?? null) as EntradaEdicion["ficha"],
    insumosAprobados: base.insumosAprobados,
    materiales: base.materiales,
    indicaciones: base.indicacionesDeLaPersona,
    versionDevuelta: base.versionDevuelta,
  };
}

export async function trabajosEdicion(formato?: FormatoEdicion): Promise<TrabajoEdicion[]> {
  const d = await db();
  const ids = formato ? [AGENTE_POR_FORMATO[formato]] : Object.values(AGENTE_POR_FORMATO);
  const filas = await d
    .select()
    .from(schema.entregas)
    .where(eq(schema.entregas.estado, "corriendo"))
    .orderBy(asc(schema.entregas.creadaEn));
  return filas
    .filter((e) => ids.includes(e.agenteId))
    .map((e) => ({
      entregaId: e.id,
      version: e.version,
      creadaEn: e.creadaEn.toISOString(),
      entrada: e.entrada as EntradaEdicion,
    }));
}

export async function completarEdicion(entregaId: string, cuerpo: unknown) {
  const d = await db();
  const [e] = await d.select().from(schema.entregas).where(eq(schema.entregas.id, entregaId));
  if (!e || !Object.values(AGENTE_POR_FORMATO).includes(e.agenteId)) return { status: 404, error: "Trabajo no encontrado" };
  if (e.estado !== "corriendo") return { status: 409, error: `El trabajo está en estado ${e.estado}` };

  const errorExterno = (cuerpo as { error?: unknown } | null)?.error;
  if (typeof errorExterno === "string") {
    await d.update(schema.entregas).set({ estado: "error", error: errorExterno }).where(eq(schema.entregas.id, entregaId));
    return { status: 200, estado: "error" };
  }
  const r = SalidaEdicion.safeParse(cuerpo);
  if (!r.success) return { status: 400, error: "La salida no cumple el contrato", detalle: r.error.issues };
  const problemas = validarEvidencia(r.data);
  if (problemas.length) return { status: 422, error: "No pasó la regla de respaldo", detalle: problemas };
  await d
    .update(schema.entregas)
    .set({ estado: "pendiente", salida: r.data, modelo: "edición externa" })
    .where(eq(schema.entregas.id, entregaId));
  return { status: 200, estado: "pendiente" };
}
