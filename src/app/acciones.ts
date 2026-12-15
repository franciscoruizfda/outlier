"use server";

import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { decidir, ejecutar, encolarDesbloqueados, entregarResultado, estadoDelCiclo, iniciarConsulta, iniciarEntrega } from "@/engine/motor";
import { linkValido, piezasDesdeEntrega, traerGuionesAprobados, type EstadoPieza } from "@/engine/piezas";
import { claveCorrecta, claveEquipo, COOKIE_SESION, esMiembro, firmarSesion, leerSesion, type Miembro } from "@/core/sesion";

/**
 * Quién del equipo está usando la app. Las Server Actions se pueden llamar directo por POST,
 * así que cada una lo verifica (además del proxy).
 * Sin OUTLIER_CLAVE (uso local) no hay ingreso y devuelve null.
 */
async function miembroActual(): Promise<Miembro | null> {
  const clave = claveEquipo();
  if (!clave) return null;
  const m = await leerSesion((await cookies()).get(COOKIE_SESION)?.value, clave);
  if (!m) redirect("/ingresar");
  return m;
}

export async function ingresar(fd: FormData) {
  const clave = claveEquipo();
  const volver = texto(fd, "volver");
  const destino = volver.startsWith("/") && !volver.startsWith("//") ? volver : "/";
  if (!clave) redirect(destino);
  const nombre = texto(fd, "quien");
  if (!esMiembro(nombre) || !(await claveCorrecta(texto(fd, "clave"), clave))) {
    redirect(`/ingresar?error=1${volver ? `&volver=${encodeURIComponent(volver)}` : ""}`);
  }
  (await cookies()).set(COOKIE_SESION, await firmarSesion(nombre, clave), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  redirect(destino);
}

export async function salir() {
  (await cookies()).delete(COOKIE_SESION);
  redirect("/ingresar");
}

function mensaje(err: unknown) {
  return err instanceof Error ? err.message : String(err);
}

function texto(fd: FormData, k: string) {
  return String(fd.get(k) ?? "").trim();
}

export async function crearCliente(fd: FormData) {
  await miembroActual();
  const nombre = texto(fd, "nombre");
  if (!nombre) throw new Error("Falta el nombre");
  // Todos los clientes son de agencia: aprueban Ger o Fran y el cliente ve los resultados con su link.
  const modo = "agencia" as const;
  const foco = texto(fd, "foco") === "comunidad" ? "comunidad" : "ventas";
  const canales = texto(fd, "canales")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [plataforma, ...resto] = l.split(":");
      return { plataforma: plataforma.trim(), cuenta: resto.join(":").trim() };
    });
  const desdeCero = texto(fd, "punto") === "cero";
  const d = await db();
  const [c] = await d
    .insert(schema.clientes)
    .values({ nombre, modo, foco, nicho: texto(fd, "nicho"), descripcion: texto(fd, "descripcion"), canales, desdeCero })
    .returning({ id: schema.clientes.id });
  // Lo que se cuenta del arranque queda como material de contexto: lo leen todos los agentes.
  const arranque = [
    ["Punto de partida", texto(fd, "partida")],
    ["Recursos y límites", texto(fd, "recursos")],
    ["Referentes", texto(fd, "referentes")],
  ].filter(([, v]) => v);
  if (desdeCero && arranque.length)
    await d.insert(schema.materiales).values({
      clienteId: c.id,
      tipo: "contexto",
      titulo: "Punto de partida (arranca de cero)",
      contenido: arranque.map(([t, v]) => `## ${t}\n${v}`).join("\n\n"),
    });
  redirect(`/clientes/${c.id}`);
}

export async function agregarMaterial(fd: FormData) {
  await miembroActual();
  const clienteId = texto(fd, "clienteId");
  const contenido = texto(fd, "contenido");
  if (!contenido) return;
  const d = await db();
  await d.insert(schema.materiales).values({
    clienteId,
    tipo: texto(fd, "tipo") || "otro",
    titulo: texto(fd, "titulo") || "Sin título",
    contenido,
    agenteId: texto(fd, "agenteId") || null,
  });
  revalidatePath(`/clientes/${clienteId}`);
  const volver = texto(fd, "volver");
  if (volver.startsWith(`/clientes/${clienteId}/`)) redirect(volver);
}

export async function borrarMaterial(fd: FormData) {
  await miembroActual();
  const id = texto(fd, "id");
  const clienteId = texto(fd, "clienteId");
  const d = await db();
  await d.delete(schema.materiales).where(eq(schema.materiales.id, id));
  revalidatePath(`/clientes/${clienteId}`);
  const volver = texto(fd, "volver");
  if (volver.startsWith(`/clientes/${clienteId}/`)) redirect(volver);
}

export async function correrAgente(fd: FormData) {
  await miembroActual();
  const clienteId = texto(fd, "clienteId");
  let r: Awaited<ReturnType<typeof iniciarEntrega>>;
  try {
    r = await iniciarEntrega(clienteId, texto(fd, "agenteId"), texto(fd, "indicaciones") || texto(fd, "pregunta"));
  } catch (err) {
    redirect(`/clientes/${clienteId}?error=${encodeURIComponent(mensaje(err))}`);
  }
  const { id, entrada, def, ejecutor } = r;
  // El agente trabaja después de responder: la página muestra "corriendo" y se actualiza sola.
  // Los de edición son externos: quedan en la cola hasta que el puente de edición entrega.
  if (ejecutor === "api") after(() => ejecutar(id, def, entrada));
  const volver = texto(fd, "volver");
  redirect(volver.startsWith(`/clientes/${clienteId}/`) ? volver : `/clientes/${clienteId}/entregas/${id}`);
}

/** Pedidos de chat que en realidad piden rehacer la entrega del ciclo ("rehacé el análisis", "nueva versión"). */
const PIDE_NUEVA_VERSION =
  /\b(rehac[eé]|rehacer|rehac[eé]lo|rehaz|volv[eé] a (hacer|correr|armar|generar)|hac[eé]lo de nuevo|corr[eé]lo de nuevo|nueva versi[oó]n|otra versi[oó]n|una v\d)/i;

/** Chat con un agente: una pregunta o pedido libre que responde en su pantalla. */
export async function preguntarAgente(fd: FormData) {
  await miembroActual();
  const clienteId = texto(fd, "clienteId");
  const agenteId = texto(fd, "agenteId");
  const destino = `/clientes/${clienteId}/agentes/${agenteId}`;
  // Si el pedido es rehacer la entrega, va como nueva versión del ciclo (cuenta para desbloquear
  // a los siguientes y aparece en la tarjeta). Si no se puede (por ejemplo, hay una pendiente), queda como consulta.
  const pregunta = texto(fd, "pregunta");
  if (PIDE_NUEVA_VERSION.test(pregunta)) {
    let nueva: Awaited<ReturnType<typeof iniciarEntrega>> | null = null;
    try {
      const ciclo = await estadoDelCiclo(clienteId);
      const nodo = ciclo.find((n) => n.agente.id === agenteId);
      if (nodo && !["corriendo", "en-cola", "pendiente", "bloqueado", "no-aplica", "sin-razonamiento"].includes(nodo.estado))
        nueva = await iniciarEntrega(clienteId, agenteId, pregunta);
    } catch {
      nueva = null;
    }
    if (nueva) {
      if (nueva.ejecutor === "api") after(() => ejecutar(nueva.id, nueva.def, nueva.entrada));
      revalidatePath(`/clientes/${clienteId}`);
      redirect(`/clientes/${clienteId}/entregas/${nueva.id}`);
    }
  }
  let r: Awaited<ReturnType<typeof iniciarConsulta>>;
  try {
    r = await iniciarConsulta(clienteId, agenteId, texto(fd, "pregunta"));
  } catch (err) {
    redirect(`${destino}?error=${encodeURIComponent(mensaje(err))}`);
  }
  if (r.ejecutor === "api") after(() => ejecutar(r.id, r.def, r.entrada));
  revalidatePath(destino);
  redirect(`${destino}#ultimo`);
}

export async function decidirEntrega(fd: FormData) {
  const entregaId = texto(fd, "entregaId");
  const aprobada = texto(fd, "decision") === "aprobar";
  const clienteId = texto(fd, "clienteId");
  const miembro = await miembroActual();
  let e: Awaited<ReturnType<typeof decidir>>;
  try {
    const d = await db();
    const [cliente] = await d.select().from(schema.clientes).where(eq(schema.clientes.id, clienteId));
    if (!cliente) throw new Error("Cliente no encontrado");
    const [entrega] = await d.select().from(schema.entregas).where(eq(schema.entregas.id, entregaId));
    if (!entrega || entrega.clienteId !== clienteId) throw new Error("La entrega no es de este cliente.");
    // En clientes de agencia solo aprueban Ger o Fran. Con ingreso activo, firma quien ingresó.
    const quien = cliente.modo === "agencia" ? (miembro ?? texto(fd, "quien")) : texto(fd, "quien") || "Usuario";
    if (cliente.modo === "agencia" && !esMiembro(quien)) throw new Error("Solo Ger o Fran pueden aprobar o devolver.");
    e = await decidir(entregaId, aprobada, texto(fd, "comentarios"), quien);
  } catch (err) {
    redirect(`/clientes/${clienteId}/entregas/${entregaId}?error=${encodeURIComponent(mensaje(err))}`);
  }
  // Al aprobar, los agentes que solo esperaban esta entrega arrancan solos (las respuestas del chat no encadenan).
  if (aprobada && e.tipo === "entrega") {
    // Cada guion aprobado pasa a ser una pieza en "Piezas".
    try {
      await piezasDesdeEntrega({ ...e, estado: "aprobada" });
    } catch (err) {
      console.error("No se pudieron crear las piezas del guion:", err);
    }
    try {
      const nuevas = await encolarDesbloqueados(e.clienteId, e.agenteId);
      for (const n of nuevas) if (n.ejecutor === "api") after(() => ejecutar(n.id, n.def, n.entrada));
    } catch (err) {
      console.error("No se pudieron encadenar los agentes siguientes:", err);
    }
  }
  revalidatePath(`/clientes/${e.clienteId}`);
  const volver = texto(fd, "volver");
  redirect(volver.startsWith(`/clientes/${e.clienteId}/`) ? volver : `/clientes/${e.clienteId}/entregas/${entregaId}`);
}

/** Modo manual: la persona pega la respuesta de Claude (claude.ai) para una entrega en cola. */
export async function pegarResultado(fd: FormData) {
  await miembroActual();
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

/** Cambia el link privado del cliente: el anterior deja de funcionar. */
export async function regenerarPortal(fd: FormData) {
  await miembroActual();
  const clienteId = texto(fd, "clienteId");
  const d = await db();
  await d.update(schema.clientes).set({ portal: crypto.randomUUID() }).where(eq(schema.clientes.id, clienteId));
  revalidatePath(`/clientes/${clienteId}`);
  redirect(`/clientes/${clienteId}`);
}

/** Cambia el foco del cliente. Los agentes que corran desde ahora lo toman. */
export async function cambiarFoco(fd: FormData) {
  await miembroActual();
  const clienteId = texto(fd, "clienteId");
  const foco = texto(fd, "foco") === "comunidad" ? "comunidad" : "ventas";
  const d = await db();
  await d.update(schema.clientes).set({ foco }).where(eq(schema.clientes.id, clienteId));
  revalidatePath(`/clientes/${clienteId}`);
  redirect(`/clientes/${clienteId}`);
}

/** Marca si el cliente arranca de cero (sin publicaciones ni estadísticas propias) o ya tiene historial. */
export async function cambiarDesdeCero(fd: FormData) {
  await miembroActual();
  const clienteId = texto(fd, "clienteId");
  const desdeCero = texto(fd, "punto") === "cero";
  const d = await db();
  await d.update(schema.clientes).set({ desdeCero }).where(eq(schema.clientes.id, clienteId));
  revalidatePath(`/clientes/${clienteId}`);
  redirect(`/clientes/${clienteId}`);
}

/** Borra el cliente con su material y sus entregas (en cascada). Pide escribir el nombre para confirmar. */
export async function borrarCliente(fd: FormData) {
  await miembroActual();
  const clienteId = texto(fd, "clienteId");
  const d = await db();
  const [cliente] = await d.select().from(schema.clientes).where(eq(schema.clientes.id, clienteId));
  if (!cliente) redirect("/");
  if (texto(fd, "confirmacion") !== cliente.nombre.trim()) {
    redirect(`/clientes/${clienteId}?error=${encodeURIComponent("Para borrar el cliente escribí su nombre exacto.")}`);
  }
  await d.delete(schema.clientes).where(eq(schema.clientes.id, clienteId));
  revalidatePath("/");
  redirect("/");
}

/* ------------------------------------------------------------------ */
/* Piezas: guiones, links de Drive y feedback                          */
/* ------------------------------------------------------------------ */

async function piezaDelCliente(piezaId: string, clienteId: string) {
  const d = await db();
  const [p] = await d.select().from(schema.piezas).where(eq(schema.piezas.id, piezaId));
  if (!p || p.clienteId !== clienteId) throw new Error("La pieza no es de este cliente.");
  return p;
}

export async function crearPieza(fd: FormData) {
  await miembroActual();
  const clienteId = texto(fd, "clienteId");
  const titulo = texto(fd, "titulo");
  if (!titulo) redirect(`/clientes/${clienteId}/piezas?error=${encodeURIComponent("Ponele un título a la pieza.")}`);
  const formato = (["horizontal", "vertical", "otro"].includes(texto(fd, "formato")) ? texto(fd, "formato") : "otro") as
    | "horizontal"
    | "vertical"
    | "otro";
  const guion = texto(fd, "guion");
  const d = await db();
  const [p] = await d
    .insert(schema.piezas)
    .values({ clienteId, titulo, formato, plataforma: texto(fd, "plataforma"), guion: guion ? { texto: guion } : null })
    .returning({ id: schema.piezas.id });
  redirect(`/clientes/${clienteId}/piezas/${p.id}`);
}

export async function traerGuiones(fd: FormData) {
  await miembroActual();
  const clienteId = texto(fd, "clienteId");
  const n = await traerGuionesAprobados(clienteId);
  revalidatePath(`/clientes/${clienteId}/piezas`);
  redirect(`/clientes/${clienteId}/piezas?traidas=${n}`);
}

export async function guardarLinks(fd: FormData) {
  await miembroActual();
  const clienteId = texto(fd, "clienteId");
  const piezaId = texto(fd, "piezaId");
  const destino = `/clientes/${clienteId}/piezas/${piezaId}`;
  try {
    const p = await piezaDelCliente(piezaId, clienteId);
    const links: Record<string, string> = {};
    for (const k of ["crudo", "video", "miniatura", "publicado"] as const) {
      const v = linkValido(texto(fd, k));
      if (v === null) throw new Error("Revisá los links: tienen que empezar con https://");
      if (v) links[k] = v;
    }
    // Si llega el material crudo y la pieza recién tenía guion, pasa a edición.
    const estado = p.estado === "guion" && links.crudo ? "edicion" : p.estado;
    const d = await db();
    await d.update(schema.piezas).set({ links, estado, actualizadaEn: new Date() }).where(eq(schema.piezas.id, piezaId));
  } catch (err) {
    redirect(`${destino}?error=${encodeURIComponent(mensaje(err))}`);
  }
  revalidatePath(destino);
  redirect(destino);
}

export async function cambiarEstadoPieza(fd: FormData) {
  await miembroActual();
  const clienteId = texto(fd, "clienteId");
  const piezaId = texto(fd, "piezaId");
  const estado = texto(fd, "estado") as EstadoPieza;
  const destino = `/clientes/${clienteId}/piezas/${piezaId}`;
  try {
    const p = await piezaDelCliente(piezaId, clienteId);
    if (!["guion", "edicion", "revision", "cambios", "aprobada", "publicada"].includes(estado)) throw new Error("Estado desconocido.");
    if (estado === "revision" && !p.links.video) throw new Error("Para mandarla al cliente primero cargá el link del video.");
    if (estado === "publicada" && !p.links.publicado) throw new Error("Cargá el link de la publicación para marcarla como publicada.");
    const d = await db();
    await d.update(schema.piezas).set({ estado, actualizadaEn: new Date() }).where(eq(schema.piezas.id, piezaId));
  } catch (err) {
    redirect(`${destino}?error=${encodeURIComponent(mensaje(err))}`);
  }
  revalidatePath(destino);
  redirect(destino);
}

export async function comentarPieza(fd: FormData) {
  const miembro = await miembroActual();
  const clienteId = texto(fd, "clienteId");
  const piezaId = texto(fd, "piezaId");
  const destino = `/clientes/${clienteId}/piezas/${piezaId}`;
  const comentario = texto(fd, "texto");
  if (!comentario) redirect(destino);
  await piezaDelCliente(piezaId, clienteId);
  const d = await db();
  await d.insert(schema.comentariosPieza).values({
    piezaId,
    autor: miembro ?? (esMiembro(texto(fd, "quien")) ? texto(fd, "quien") : "Equipo"),
    visibleCliente: texto(fd, "visibleCliente") === "si",
    texto: comentario,
  });
  revalidatePath(destino);
  redirect(`${destino}#comentarios`);
}

export async function borrarPieza(fd: FormData) {
  await miembroActual();
  const clienteId = texto(fd, "clienteId");
  const piezaId = texto(fd, "piezaId");
  await piezaDelCliente(piezaId, clienteId);
  const d = await db();
  await d.delete(schema.piezas).where(eq(schema.piezas.id, piezaId));
  revalidatePath(`/clientes/${clienteId}/piezas`);
  redirect(`/clientes/${clienteId}/piezas`);
}
