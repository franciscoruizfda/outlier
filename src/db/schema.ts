import { json, jsonb, pgTable, text, timestamp, uuid, integer } from "drizzle-orm/pg-core";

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
