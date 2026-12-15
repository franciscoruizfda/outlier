import "server-only";
import { and, asc, desc, eq, getTableColumns } from "drizzle-orm";
import { db, schema } from "@/db";
import type { Cliente, Entrega } from "@/db/schema";
import { AGENTES, agente } from "@/agents/registry";
import type { AgentDef } from "@/core/types";
import { validarEvidencia } from "@/core/evidencia";
import { correrConClaude } from "./claude";
import { armarPrompt } from "./prompt";
import { defConsulta, resumenDe } from "./consulta";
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

/**
 * Lo que falta cuando un agente de Growth o Comercial espera a que el cliente publique.
 * Va en `faltan` junto a los ids de agentes: usá `nombreDeFalta` para mostrarlo.
 */
export const FALTA_PUBLICAR = "primera-publicacion";

export function nombreDeFalta(id: string) {
  return id === FALTA_PUBLICAR ? "la primera publicación" : agente(id).nombre;
}

/** Qué le falta a un agente para poder correr, dicho para la persona. */
export function avisoFaltan(faltan: string[]) {
  const agentes = faltan.filter((f) => f !== FALTA_PUBLICAR).map((f) => agente(f).nombre);
  const publicar = faltan.includes(FALTA_PUBLICAR);
  if (publicar && !agentes.length) return "Se habilita cuando publiques la primera pieza.";
  if (publicar) return `Se habilita cuando publiques la primera pieza. Además falta aprobar: ${agentes.join(", ")}.`;
  return `Falta aprobar: ${agentes.join(", ")}`;
}

/** Si el cliente ya publicó algo: una pieza marcada Publicada o una entrega del Publicador aprobada. */
export async function yaPublico(clienteId: string) {
  const d = await db();
  const [[pieza], [publicador]] = await Promise.all([
    d
      .select({ id: schema.piezas.id })
      .from(schema.piezas)
      .where(and(eq(schema.piezas.clienteId, clienteId), eq(schema.piezas.estado, "publicada")))
      .limit(1),
    d
      .select({ id: schema.entregas.id })
      .from(schema.entregas)
      .where(
        and(
          eq(schema.entregas.clienteId, clienteId),
          eq(schema.entregas.agenteId, "publicador"),
          eq(schema.entregas.tipo, "entrega"),
          eq(schema.entregas.estado, "aprobada"),
        ),
      )
      .limit(1),
  ]);
  return !!pieza || !!publicador;
}

export interface NodoCiclo {
  agente: AgentDef;
  estado: EstadoNodo;
  ultima: Entrega | null;
  faltan: string[];
}

/**
 * Columnas de entregas sin `entrada`: la entrada de cada agente es pesada (lleva todo lo que se le
 * pasó) y las pantallas no la muestran. Con la base lejos, traerla en cada listado hace lenta la app.
 */
const { entrada: _entrada, ...COLUMNAS_LIVIANAS } = getTableColumns(schema.entregas);
void _entrada;

/** Entregas de un cliente sin la entrada (queda en null), filtradas como se pida. */
export async function entregasLivianas(...condiciones: Parameters<typeof and>) {
  const d = await db();
  const filas = await d
    .select(COLUMNAS_LIVIANAS)
    .from(schema.entregas)
    .where(and(...condiciones))
    .orderBy(desc(schema.entregas.creadaEn));
  return filas.map((f) => ({ ...f, entrada: null }) as Entrega);
}

/** Las entregas del ciclo (sin las consultas del chat), de la más nueva a la más vieja. */
export function entregasDelCliente(clienteId: string) {
  return entregasLivianas(eq(schema.entregas.clienteId, clienteId), eq(schema.entregas.tipo, "entrega"));
}

/**
 * La biblioteca del cliente que pueden consultar todos los agentes: todo lo aprobado (entregas y
 * respuestas del chat) y los recursos cargados para cada agente. Va como índice con un extracto;
 * la skill puede pedir el contenido completo en /api/biblioteca/<id>.
 */
export async function bibliotecaParaAgentes(clienteId: string, excluir: string[] = []) {
  const d = await db();
  const [aprobadas, recursos] = await Promise.all([
    d
      .select(COLUMNAS_LIVIANAS)
      .from(schema.entregas)
      .where(and(eq(schema.entregas.clienteId, clienteId), eq(schema.entregas.estado, "aprobada")))
      .orderBy(desc(schema.entregas.decididaEn)),
    d.select().from(schema.materiales).where(eq(schema.materiales.clienteId, clienteId)),
  ]);
  return [
    ...aprobadas
      .filter((e) => !excluir.includes(e.id))
      .map((e) => ({
        id: e.id,
        tipo: e.tipo === "consulta" ? "respuesta del chat" : "entrega aprobada",
        agente: agente(e.agenteId).nombre,
        version: e.tipo === "entrega" ? e.version : undefined,
        fecha: e.decididaEn?.toISOString().slice(0, 10),
        extracto: resumenDe(e.salida),
      })),
    ...recursos
      .filter((m) => m.agenteId)
      .map((m) => ({
        id: m.id,
        tipo: "recurso cargado",
        agente: agente(m.agenteId!).nombre,
        fecha: m.creadoEn.toISOString().slice(0, 10),
        extracto: `${m.titulo}: ${m.contenido.slice(0, 280)}`,
      })),
  ];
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
  const [[cliente], entregas, publico] = await Promise.all([
    d.select().from(schema.clientes).where(eq(schema.clientes.id, clienteId)),
    entregasDelCliente(clienteId),
    yaPublico(clienteId),
  ]);
  if (!cliente) throw new Error("Cliente no encontrado");
  return cicloDesde(cliente, entregas, publico);
}

/** Si el cliente arranca de cero y todavía no publicó: no hay historial propio que analizar. */
export function sinHistorial(cliente: Pick<Cliente, "desdeCero">, publico: boolean) {
  return cliente.desdeCero && !publico;
}

/** Si el agente tiene que esperar a la primera publicación del cliente. */
export function esperaPublicar(def: AgentDef, cliente: Pick<Cliente, "desdeCero">, publico: boolean) {
  return (!!def.trasPublicar && !publico) || (!!def.necesitaHistorial && sinHistorial(cliente, publico));
}

/** Los insumos obligatorios del agente: sin historial, los que lo necesitan no se exigen. */
export function insumosRequeridos(def: AgentDef, cliente: Pick<Cliente, "desdeCero">, publico: boolean) {
  if (!sinHistorial(cliente, publico)) return def.insumos;
  return def.insumos.filter((i) => !agente(i).necesitaHistorial);
}

/**
 * El estado del ciclo a partir del cliente y sus entregas ya leídas (sin ir a la base).
 * `publico`: si el cliente ya publicó (ver `yaPublico`). Growth y Comercial esperan a eso.
 */
export function cicloDesde(cliente: Cliente, entregas: Entrega[], publico: boolean): NodoCiclo[] {
  const ultimas = ultimaPorAgente(entregas);
  const aprobadas = ultimaAprobadaPorAgente(entregas);

  return AGENTES.map((a) => {
    const ultima = ultimas.get(a.id) ?? null;
    const faltan = insumosRequeridos(a, cliente, publico).filter((i) => !aprobadas.has(i));
    if (esperaPublicar(a, cliente, publico)) faltan.unshift(FALTA_PUBLICAR);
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

export async function armarEntrada(
  clienteId: string,
  def: AgentDef,
  indicaciones: string,
  opciones: { sinExigirInsumos?: boolean } = {},
) {
  const d = await db();
  // Todo en paralelo: con la base lejos, cada consulta en fila suma su viaje de ida y vuelta.
  const [[cliente], entregas, mats, biblioteca] = await Promise.all([
    d.select().from(schema.clientes).where(eq(schema.clientes.id, clienteId)),
    entregasDelCliente(clienteId),
    d.select().from(schema.materiales).where(eq(schema.materiales.clienteId, clienteId)),
    bibliotecaParaAgentes(clienteId),
  ]);
  if (!cliente) throw new Error("Cliente no encontrado");
  const aprobadas = ultimaAprobadaPorAgente(entregas);
  const publico = cliente.desdeCero ? await yaPublico(clienteId) : true;

  const faltan = insumosRequeridos(def, cliente, publico).filter((i) => !aprobadas.has(i));
  if (faltan.length && !opciones.sinExigirInsumos) throw new Error(`Faltan aprobar: ${faltan.map((f) => agente(f).nombre).join(", ")}`);

  const insumos: Record<string, unknown> = {};
  const usadas: string[] = [];
  for (const id of [...def.insumos, ...(def.insumosOpcionales ?? [])]) {
    const e = aprobadas.get(id);
    if (e) {
      insumos[agente(id).nombre] = e.salida;
      usadas.push(e.id);
    }
  }

  const ficha = (aprobadas.get("estratega")?.salida as { ficha?: unknown } | undefined)?.ficha ?? null;

  const materiales = mats
    .filter((m) => (m.agenteId ? m.agenteId === def.id : !def.materiales || def.materiales.includes(m.tipo as never) || m.tipo === "contexto"))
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
      ...(sinHistorial(cliente, publico) && {
        arrancaDeCero:
          "Este cliente arranca de cero: todavía no publicó o no tiene estadísticas propias. No hay respaldo de nivel 1 ni análisis de estadísticas; trabajá con el nicho (nivel 2) y otros nichos (nivel 3).",
      }),
    },
    fichaDelEstratega: def.id === "estratega" ? undefined : ficha,
    fichaAnterior: def.id === "estratega" ? ficha : undefined,
    insumosAprobados: insumos,
    materiales,
    indicacionesDeLaPersona: indicaciones || undefined,
    versionDevuelta: devuelta,
    // Lo que ya va completo en insumosAprobados no se repite en la biblioteca.
    bibliotecaDelCliente: biblioteca.filter((b) => !usadas.includes(b.id)),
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
  const [base, [cliente], previas, publico] = await Promise.all([
    armarEntrada(clienteId, def, indicaciones),
    d.select().from(schema.clientes).where(eq(schema.clientes.id, clienteId)),
    d
      .select({ version: schema.entregas.version })
      .from(schema.entregas)
      .where(and(eq(schema.entregas.clienteId, clienteId), eq(schema.entregas.agenteId, agenteId)))
      .orderBy(desc(schema.entregas.version))
      .limit(1),
    def.trasPublicar || def.necesitaHistorial ? yaPublico(clienteId) : true,
  ]);
  if (esperaPublicar(def, cliente, publico))
    throw new Error(`${def.nombre} analiza lo que ya salió: se habilita cuando publiques la primera pieza.`);
  const formato = Object.entries(AGENTE_POR_FORMATO).find(([, id]) => id === def.id)?.[0] as FormatoEdicion | undefined;
  const entrada = formato ? entradaEdicion(formato, base) : base;
  const ejecutor: "api" | "cola" = def.estado === "listo" && cliente.razonamiento === "api" ? "api" : "cola";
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

/**
 * Chat con un agente: una pregunta o pedido libre. Responde con su rol, lo que sabe del cliente,
 * su última entrega y la conversación anterior. Queda "pendiente" hasta que Ger o Fran la aprueban
 * para la biblioteca.
 */
export async function iniciarConsulta(clienteId: string, agenteId: string, pregunta: string) {
  const def = agente(agenteId);
  if (def.estado !== "listo") throw new Error(`${def.nombre} no tiene chat todavía.`);
  if (!pregunta.trim()) throw new Error("Escribí qué querés pedirle.");
  const d = await db();
  const [base, delAgente, [cliente]] = await Promise.all([
    armarEntrada(clienteId, def, "", { sinExigirInsumos: true }),
    entregasLivianas(eq(schema.entregas.clienteId, clienteId), eq(schema.entregas.agenteId, agenteId)),
    d.select().from(schema.clientes).where(eq(schema.clientes.id, clienteId)),
  ]);
  const ultimaEntrega = delAgente.find((e) => e.tipo === "entrega" && (e.estado === "aprobada" || e.estado === "pendiente"));
  const conversacion = delAgente
    .filter((e) => e.tipo === "consulta" && e.salida)
    .slice(0, 8)
    .reverse()
    .map((e) => ({ pregunta: e.indicaciones, respuesta: (e.salida as { respuesta?: string }).respuesta, estado: e.estado }));
  const entrada = {
    ...base,
    tuUltimaEntrega: ultimaEntrega ? { version: ultimaEntrega.version, estado: ultimaEntrega.estado, salida: ultimaEntrega.salida } : undefined,
    conversacionAnterior: conversacion.length ? conversacion : undefined,
    pedidoDeLaPersona: pregunta.trim(),
  };
  const ejecutor: "api" | "cola" = cliente.razonamiento === "api" ? "api" : "cola";
  const n = delAgente.filter((e) => e.tipo === "consulta").length;
  const [e] = await d
    .insert(schema.entregas)
    .values({ clienteId, agenteId, tipo: "consulta", version: n + 1, estado: "corriendo", ejecutor, indicaciones: pregunta.trim(), entrada })
    .returning({ id: schema.entregas.id });
  return { id: e.id, entrada, def: defConsulta(def), ejecutor };
}

export async function ejecutar(entregaId: string, def: AgentDef, entrada: unknown) {
  const d = await db();
  try {
    const r = await correrConClaude(def, entrada);
    await guardarSalida(entregaId, def, r.salida, r.modelo, r.uso);
  } catch (err) {
    await d
      .update(schema.entregas)
      .set({ estado: "error", error: err instanceof Error ? err.message : String(err) })
      .where(eq(schema.entregas.id, entregaId));
  }
}

async function guardarSalida(entregaId: string, def: AgentDef, salida: unknown, modelo: string, uso?: unknown) {
  const d = await db();
  const problemas = validarEvidencia(salida, "salida", { sinNivel1: def.sinNivel1 });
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
      const def = e.tipo === "consulta" ? defConsulta(agente(e.agenteId)) : agente(e.agenteId);
      return {
        entregaId: e.id,
        tipo: e.tipo,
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
  const def = e.tipo === "consulta" ? defConsulta(agente(e.agenteId)) : agente(e.agenteId);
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
  const problemas = await guardarSalida(entregaId, def, r.data, origen);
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
