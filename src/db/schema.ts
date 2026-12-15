import { boolean, json, jsonb, pgTable, text, timestamp, uuid, integer } from "drizzle-orm/pg-core";

export const clientes = pgTable("clientes", {
  id: uuid("id").primaryKey().defaultRandom(),
  nombre: text("nombre").notNull(),
  modo: text("modo", { enum: ["agencia", "usuario"] }).notNull(),
  foco: text("foco", { enum: ["ventas", "comunidad"] }).notNull(),
  nicho: text("nicho").notNull().default(""),
  descripcion: text("descripcion").notNull().default(""),
  /** Plataformas y cuentas: [{ plataforma, cuenta }] */
  /** Quién razona: Claude con la suscripción (cola + skill / copiar y pegar) o la API. */
  razonamiento: text("razonamiento", { enum: ["suscripcion", "api"] }).notNull().default("suscripcion"),
  /** Link privado de la vista del cliente (/portal/<portal>). Se puede regenerar. */
  portal: uuid("portal").notNull().defaultRandom().unique(),
  canales: jsonb("canales").$type<{ plataforma: string; cuenta: string }[]>().notNull().default([]),
  /** Arranca de cero: todavía no publicó o no tiene estadísticas propias. Estadísticas espera a la primera publicación. */
  desdeCero: boolean("desde_cero").notNull().default(false),
  creadoEn: timestamp("creado_en", { withTimezone: true }).notNull().defaultNow(),
});

/** Material que carga el humano y que leen los agentes (estadísticas, comentarios, etc.). */
export const materiales = pgTable("materiales", {
  id: uuid("id").primaryKey().defaultRandom(),
  clienteId: uuid("cliente_id")
    .notNull()
    .references(() => clientes.id, { onDelete: "cascade" }),
  tipo: text("tipo").notNull(),
  titulo: text("titulo").notNull(),
  contenido: text("contenido").notNull(),
  /** Si es un recurso de la biblioteca de un agente, su id: lo recibe ese agente aunque no sea de los tipos que lee. */
  agenteId: text("agente_id"),
  creadoEn: timestamp("creado_en", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Cada vez que corre un agente queda una entrega. Estados:
 *  - corriendo: el agente está trabajando
 *  - pendiente: entregó y espera aprobación humana
 *  - aprobada / devuelta: decisión humana (devuelta lleva comentarios)
 *  - error: falló, o la salida no pasó la regla de respaldo
 */
export const entregas = pgTable("entregas", {
  id: uuid("id").primaryKey().defaultRandom(),
  clienteId: uuid("cliente_id")
    .notNull()
    .references(() => clientes.id, { onDelete: "cascade" }),
  agenteId: text("agente_id").notNull(),
  /** entrega: el trabajo del agente en el ciclo. consulta: una pregunta o pedido por el chat del agente. */
  tipo: text("tipo", { enum: ["entrega", "consulta"] }).notNull().default("entrega"),
  version: integer("version").notNull().default(1),
  estado: text("estado", { enum: ["corriendo", "pendiente", "aprobada", "devuelta", "error"] }).notNull(),
  /** api: la app llama a Claude. cola: espera que Claude (skill o copiar/pegar) o el puente de edición entregue. */
  ejecutor: text("ejecutor", { enum: ["api", "cola"] }).notNull().default("api"),
  indicaciones: text("indicaciones").notNull().default(""),
  entrada: json("entrada"),
  salida: json("salida"),
  error: text("error"),
  comentarios: text("comentarios"),
  decididaPor: text("decidida_por"),
  modelo: text("modelo"),
  uso: jsonb("uso"),
  creadaEn: timestamp("creada_en", { withTimezone: true }).notNull().defaultNow(),
  decididaEn: timestamp("decidida_en", { withTimezone: true }),
});

export type Cliente = typeof clientes.$inferSelect;
export type Material = typeof materiales.$inferSelect;
export type Entrega = typeof entregas.$inferSelect;

/**
 * Una pieza de contenido (un video): nace de un guion aprobado o se carga a mano, junta los links
 * de Drive (material, video editado, miniatura) y el feedback del cliente hasta que se publica.
 */
export const piezas = pgTable("piezas", {
  id: uuid("id").primaryKey().defaultRandom(),
  clienteId: uuid("cliente_id")
    .notNull()
    .references(() => clientes.id, { onDelete: "cascade" }),
  titulo: text("titulo").notNull(),
  formato: text("formato", { enum: ["horizontal", "vertical", "otro"] }).notNull(),
  plataforma: text("plataforma").notNull().default(""),
  /**
   * guion: hay guion y falta el video. edicion: se está editando. revision: el cliente la puede ver y
   * opinar. cambios: el cliente pidió cambios. aprobada: el cliente la aprobó. publicada: ya salió.
   */
  estado: text("estado", { enum: ["guion", "edicion", "revision", "cambios", "aprobada", "publicada"] })
    .notNull()
    .default("guion"),
  /** El guion: la salida del agente de guion para esta pieza, o { texto } si se cargó a mano. */
  guion: jsonb("guion"),
  /** De qué entrega de guion salió y en qué posición, para no duplicarla. */
  origenEntregaId: uuid("origen_entrega_id"),
  origenIndice: integer("origen_indice"),
  links: jsonb("links").$type<{ crudo?: string; video?: string; miniatura?: string; publicado?: string }>().notNull().default({}),
  creadaEn: timestamp("creada_en", { withTimezone: true }).notNull().defaultNow(),
  actualizadaEn: timestamp("actualizada_en", { withTimezone: true }).notNull().defaultNow(),
});

/** Comentarios de una pieza: del equipo (internos o visibles para el cliente) y del cliente. */
export const comentariosPieza = pgTable("comentarios_pieza", {
  id: uuid("id").primaryKey().defaultRandom(),
  piezaId: uuid("pieza_id")
    .notNull()
    .references(() => piezas.id, { onDelete: "cascade" }),
  autor: text("autor").notNull(),
  deCliente: boolean("de_cliente").notNull().default(false),
  visibleCliente: boolean("visible_cliente").notNull().default(false),
  /** comentario, cambios (el cliente pidió cambios) o aprobacion (el cliente aprobó). */
  tipo: text("tipo", { enum: ["comentario", "cambios", "aprobacion"] }).notNull().default("comentario"),
  texto: text("texto").notNull(),
  creadoEn: timestamp("creado_en", { withTimezone: true }).notNull().defaultNow(),
});

export type Pieza = typeof piezas.$inferSelect;
export type ComentarioPieza = typeof comentariosPieza.$inferSelect;
