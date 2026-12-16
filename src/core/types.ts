import type { z } from "zod";

/** Modo de uso de la app: la agencia (Ger y Fran trabajando para clientes) o un usuario final. */
export type Modo = "agencia" | "usuario";

/** Foco elegido para cada cliente. Todos los agentes orientan su trabajo a este foco. */
export type Foco = "ventas" | "comunidad";

export type AreaId =
  | "comercial"
  | "inteligencia"
  | "produccion"
  | "publicacion"
  | "growth";

export type EstadoAgente =
  /** Razonamiento escrito y listo para correr. */
  | "listo"
  /** Definido en el catálogo, falta escribir su razonamiento. */
  | "pendiente"
  /** Lo desarrolla otra persona (Edición: German). Outlier solo expone el contrato. */
  | "externo";

export interface AgentDef<Out extends z.ZodType = z.ZodType> {
  id: string;
  nombre: string;
  area: AreaId;
  /** Subárea dentro de Producción creativa (Dirección, Planificación, Guion, ...). */
  subarea?: string;
  /** Una línea: qué hace (sale del Figma, Versión 2). */
  resumen: string;
  /** En qué modos existe el agente. */
  modos: Modo[];
  estado: EstadoAgente;
  /**
   * Agentes cuyo último trabajo APROBADO recibe como insumo. El agente no se puede
   * correr hasta que todos estos estén aprobados (aprobación humana en cada paso).
   */
  insumos: string[];
  /** Insumos que suman si existen pero no bloquean. */
  insumosOpcionales?: string[];
  /**
   * Analiza lo que ya salió: no se habilita hasta que el cliente publicó por primera vez
   * (una pieza marcada "Publicada" o una entrega del Publicador aprobada). Growth y Comercial.
   */
  trasPublicar?: boolean;
  /**
   * Necesita el historial propio del cliente (sus estadísticas). Si el cliente arranca de cero, espera a la
   * primera publicación y los agentes que lo usan de insumo trabajan sin él.
   */
  necesitaHistorial?: boolean;
  /** Su evidencia tiene que ser de otras cuentas: no acepta respaldo nivel 1 (piezas del propio cliente). */
  sinNivel1?: boolean;
  /** A quién le pasa el trabajo una vez aprobado. */
  siguientes: string[];
  /** Tipos de material cargado por el humano que el agente necesita leer. */
  materiales?: TipoMaterial[];
  /** Si el agente puede buscar en la web (casos de nivel 2 y 3, tendencias, prospectos). */
  web?: boolean;
  /** Modelo de Claude. Por defecto claude-opus-5-5. */
  modelo?: string;
  esfuerzo?: "low" | "medium" | "high" | "xhigh" | "max";
  /** Instrucciones propias del agente: su rol, su método de razonamiento y criterios. */
  instrucciones?: string;
  /** Conocimiento de referencia (guías, clases) que va al final del prompt de sistema. Es criterio, no evidencia. */
  conocimiento?: string;
  /** Forma exacta de lo que entrega. */
  salida?: Out;
}

export type TipoMaterial =
  | "contexto"
  | "estadisticas"
  | "comentarios"
  | "competencia"
  | "referencias"
  | "marca"
  | "contenido"
  | "comercial"
  | "otro";

export const TIPOS_MATERIAL: { id: TipoMaterial; nombre: string; ayuda: string }[] = [
  { id: "contexto", nombre: "Contexto del cliente", ayuda: "Quién es, qué vende, a quién, objetivo." },
  { id: "estadisticas", nombre: "Estadísticas", ayuda: "Exportes de YouTube Studio, Instagram, TikTok: vistas, retención, CTR por pieza." },
  { id: "comentarios", nombre: "Comentarios y DMs", ayuda: "Comentarios, mensajes y preguntas de la audiencia." },
  { id: "competencia", nombre: "Competencia", ayuda: "Cuentas de la competencia y del nicho con sus números." },
  { id: "referencias", nombre: "Referencias", ayuda: "Casos de otros nichos, piezas que funcionaron, links con números." },
  { id: "marca", nombre: "Marca", ayuda: "Manual de marca, tono, logos, paleta, tipografías." },
  { id: "contenido", nombre: "Contenido", ayuda: "Transcripciones, guiones o piezas existentes del cliente." },
  { id: "comercial", nombre: "Comercial", ayuda: "Oferta, precios, embudo actual, ventas y leads." },
  { id: "otro", nombre: "Otro", ayuda: "Cualquier otra cosa útil." },
];

export const AREAS: { id: AreaId; nombre: string; descripcion: string }[] = [
  { id: "comercial", nombre: "Comercial y clientes", descripcion: "Captar, cerrar, retener y reportar." },
  { id: "inteligencia", nombre: "Inteligencia y estrategia", descripcion: "Audiencia, Competencia, Estadísticas y Formatos ganadores (en paralelo) → Estratega." },
  { id: "produccion", nombre: "Producción creativa", descripcion: "Dirección creativa coordina: Planificación → Guion → Edición + Diseño → Copy → Control de calidad." },
  { id: "publicacion", nombre: "Publicación", descripcion: "El puente entre Producción y Growth." },
  { id: "growth", nombre: "Growth y analítica", descripcion: "Medición → Rendimiento → Experimentación → Optimización (+ Comunidad) → vuelve al Estratega." },
];
