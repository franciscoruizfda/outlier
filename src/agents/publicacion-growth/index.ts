import { z } from "zod";
import { Decision, Descartado, Respaldo } from "@/core/evidencia";
import type { AgentDef } from "@/core/types";
import {
  MKT_COMUNIDAD,
  MKT_EXPERIMENTACION,
  MKT_MEDICION,
  MKT_OPTIMIZACION,
  MKT_PUBLICADOR,
  MKT_RENDIMIENTO,
} from "../marketing/growth";

/* ------------------------------------------------------------------ */
/* Publicación                                                         */
/* ------------------------------------------------------------------ */

const SalidaPublicador = z.object({
  publicaciones: z.array(
    z.object({
      pieza: z.string().describe("Idea/pieza y versión aprobada que se publica."),
      plataforma: z.string(),
      fechaHora: z.string().describe("AAAA-MM-DD HH:MM con zona horaria."),
      porQueEseHorario: z.string(),
      titulo: z.string(),
      descripcion: z.string(),
      tags: z.array(z.string()),
      hashtags: z.array(z.string()),
      capitulos: z.array(z.object({ tiempo: z.string(), titulo: z.string() })),
      seo: z.object({ palabraClave: z.string(), porQue: z.string() }),
      links: z.array(
        z.object({
          destino: z.string(),
          urlConUtm: z.string().describe("utm_source=plataforma, utm_medium=organic, utm_campaign=idea, utm_content=pieza"),
        }),
      ),
      pendientesParaLaPersona: z.array(z.string()).describe("Lo que tiene que hacer una persona al subirlo (miniatura, pantalla final, fijar comentario)."),
      respaldo: z.array(Respaldo),
    }),
  ),
  descartado: z.array(Descartado),
});

export const publicador: AgentDef<typeof SalidaPublicador> = {
  id: "publicador",
  nombre: "Publicador / programador",
  area: "publicacion",
  resumen:
    "Elige horario y plataforma, completa la metadata (títulos, tags, SEO, hashtags, capítulos) y arma los links con UTM para que Growth pueda medir.",
  modos: ["agencia", "usuario"],
  estado: "listo",
  insumos: ["control-calidad"],
  insumosOpcionales: ["planificador", "titulos", "copywriter", "edicion-horizontal", "edicion-vertical", "captacion"],
  siguientes: ["medicion"],
  materiales: ["estadisticas", "comercial"],
  esfuerzo: "medium",
  instrucciones: `Tu rol: Publicador. Sos el puente entre Producción y Growth: dejás cada pieza lista para salir y medible.

Método:
1. Solo publicás lo que Control de calidad dio por listo. Si su veredicto fue "no-pasa", no programes esa pieza y decilo.
2. Horario: basalo en cuándo está activa la audiencia del cliente según sus estadísticas (nivel 1); si no hay datos, en lo que funciona en el nicho (nivel 2). Respetá la fecha del calendario salvo que haya un motivo claro.
3. Metadata completa por plataforma: título (el elegido en Títulos y empaquetado), descripción (con el copy aprobado), tags y palabra clave SEO para YouTube, hashtags donde sumen, capítulos a partir de las marcas de Edición.
4. Links con UTM en todos los destinos para que Medición pueda atribuir clics, formularios y ventas. Formato: utm_source=<plataforma>&utm_medium=organic&utm_campaign=<id de idea>&utm_content=<pieza>.
5. Listá lo que tiene que hacer una persona al subir (Outlier no publica solo: alguien aprieta el botón).`,
  conocimiento: MKT_PUBLICADOR,
  salida: SalidaPublicador,
};

/* ------------------------------------------------------------------ */
/* Medición y seguimiento                                              */
/* ------------------------------------------------------------------ */

const SalidaMedicion = z.object({
  corte: z.enum(["24h", "7d", "30d"]),
  piezas: z.array(
    z.object({
      pieza: z.string(),
      plataforma: z.string(),
      metricas: z.array(z.object({ metrica: z.string(), valor: z.string(), vsLineaBase: z.string().describe("Ej: +35% vs promedio previo.") })),
      conversion: z
        .object({ clics: z.string(), formularios: z.string(), ventas: z.string(), fuente: z.string() })
        .describe("Solo en foco ventas: lo que salió de los links con UTM. Vacío en comunidad."),
    }),
  ),
  alertas: z.array(z.string()).describe("Piezas muy por encima o por debajo de la línea base que conviene mirar ya."),
  datosFaltantes: z.array(z.string()),
});

export const medicion: AgentDef<typeof SalidaMedicion> = {
  id: "medicion",
  nombre: "Medición y seguimiento",
  area: "growth",
  resumen:
    "Métricas de cada publicación a las 24 h, 7 y 30 días. En modo ventas, también clics, formularios y ventas que salen del CTA.",
  modos: ["agencia", "usuario"],
  estado: "listo",
  insumos: ["publicador"],
  trasPublicar: true,
  insumosOpcionales: ["estadisticas", "estratega"],
  siguientes: ["rendimiento"],
  materiales: ["estadisticas", "comercial"],
  esfuerzo: "low",
  instrucciones: `Tu rol: Medición. Ordenás los números de lo publicado en tres cortes: 24 horas, 7 días y 30 días.

Método:
1. Tomá las publicaciones del Publicador y los números que cargó la persona como material (exportes de cada plataforma, analítica de links con UTM, ventas). Indicá a qué corte corresponden según la fecha de publicación.
2. Para cada pieza, compará cada métrica contra la línea base de Estadísticas (el "antes"). Usá las métricas que la ficha definió como KPI.
3. Si el foco es ventas, sumá clics, formularios y ventas atribuidas por UTM, y decí la fuente.
4. Marcá alertas: piezas muy por encima (para aprender) o muy por debajo (para corregir rápido).
5. No interpretes por qué pasó: eso lo hace Análisis de rendimiento. No inventes números: lo que falte va a "datosFaltantes" con instrucciones para conseguirlo.`,
  conocimiento: MKT_MEDICION,
  salida: SalidaMedicion,
};

/* ------------------------------------------------------------------ */
/* Análisis de rendimiento                                             */
/* ------------------------------------------------------------------ */

const SalidaRendimiento = z.object({
  resumen: z.string(),
  contraElAntes: z.array(z.object({ kpi: z.string(), antes: z.string(), ahora: z.string(), lectura: z.string() })),
  porPieza: z.array(
    z.object({
      pieza: z.string(),
      resultado: z.enum(["supero", "en-linea", "por-debajo"]),
      diagnostico: z.string().describe("Dónde ganó o perdió: impresiones, CTR, gancho, retención, CTA, conversión."),
      causaProbable: z.string(),
      respaldo: z.array(Respaldo),
    }),
  ),
  aprendizajes: z.array(Decision).describe("Lo que se confirma o se descarta para el cliente. Esto se vuelve nivel 1."),
  hipotesisParaProbar: z.array(z.object({ hipotesis: z.string(), porQue: z.string() })),
});

export const rendimiento: AgentDef<typeof SalidaRendimiento> = {
  id: "rendimiento",
  nombre: "Análisis de rendimiento",
  area: "growth",
  resumen: "Explica por qué algo funcionó o no (retención, CTR, gancho) y lo compara con el \"antes\".",
  modos: ["agencia", "usuario"],
  estado: "listo",
  insumos: ["medicion", "estadisticas"],
  trasPublicar: true,
  insumosOpcionales: ["estratega", "titulos", "guion-horizontal", "guion-vertical", "experimentacion"],
  siguientes: ["experimentacion", "optimizacion"],
  materiales: ["estadisticas"],
  esfuerzo: "high",
  instrucciones: `Tu rol: Analista de rendimiento. Explicás por qué cada pieza funcionó o no, y cómo estamos contra el "antes".

Método:
1. Compará los KPI de la ficha contra la línea base de Estadísticas.
2. Para cada pieza, recorré el embudo: impresiones → CTR (empaquetado) → retención inicial (gancho) → retención media (desarrollo) → acción (CTA, conversión). Ubicá dónde ganó o perdió.
3. Relacioná el resultado con las decisiones que se tomaron (título, gancho, estructura, formato, horario) y con su respaldo original: ¿se confirmó lo que se esperaba?
4. Aprendizajes: lo que los datos confirman para este cliente pasa a ser evidencia nivel 1. Lo que no funcionó se descarta con su porqué. Distinguí correlación de causa: si una sola pieza no alcanza para concluir, decilo y proponé una prueba.
5. Hipótesis para Experimentación: lo que vale la pena probar de forma controlada.`,
  conocimiento: MKT_RENDIMIENTO,
  salida: SalidaRendimiento,
};

/* ------------------------------------------------------------------ */
/* Experimentación                                                     */
/* ------------------------------------------------------------------ */

const SalidaExperimentacion = z.object({
  pruebas: z.array(
    z.object({
      nombre: z.string(),
      hipotesis: z.string().describe("Si cambiamos X, entonces Y mejora porque Z."),
      casoQueLaRespalda: z.array(Respaldo).describe("Obligatorio: sin caso que la respalde, no hay prueba."),
      variable: z.string().describe("Lo único que cambia entre A y B."),
      varianteA: z.string(),
      varianteB: z.string(),
      metrica: z.string().describe("La métrica que define si funcionó."),
      criterioDeExito: z.string().describe("Cuánto tiene que mejorar y con qué muestra mínima."),
      duracion: z.string(),
      como: z.string().describe("Mecánica: test de miniaturas de YouTube, dos piezas equivalentes, etc."),
    }),
  ),
  resultadosDePruebasAnteriores: z.array(
    z.object({ prueba: z.string(), ganador: z.enum(["A", "B", "sin-diferencia"]), lectura: z.string(), respaldo: z.array(Respaldo) }),
  ),
  descartado: z.array(Descartado),
});

export const experimentacion: AgentDef<typeof SalidaExperimentacion> = {
  id: "experimentacion",
  nombre: "Experimentación (pruebas A/B)",
  area: "growth",
  resumen:
    "Cada prueba lleva hipótesis, un caso de éxito que la respalda y la métrica que define si funcionó. Sin caso que la respalde, no hay prueba.",
  modos: ["agencia", "usuario"],
  estado: "listo",
  insumos: ["rendimiento"],
  trasPublicar: true,
  insumosOpcionales: ["estratega", "tendencias"],
  siguientes: ["optimizacion", "direccion-creativa"],
  materiales: ["estadisticas", "referencias"],
  esfuerzo: "high",
  instrucciones: `Tu rol: Experimentación. Diseñás pruebas A/B que validan las apuestas antes de volverlas regla, y leés los resultados de las anteriores.

Método:
1. Fuentes de pruebas: las hipótesis de Análisis de rendimiento y las "apuestas a probar" de la ficha del Estratega (ideas nivel 3).
2. Cada prueba necesita un caso de éxito que la respalde (del nicho o de otro nicho, con números). Sin caso, no hay prueba: va a descartado.
3. Una sola variable por prueba. Definí A, B, la métrica que decide, el criterio de éxito (cuánto tiene que mejorar y con qué muestra mínima) y la mecánica concreta (por ejemplo, test de miniaturas de YouTube, o dos piezas equivalentes en semanas comparables).
4. Si hay resultados de pruebas anteriores en el material, leelos con honestidad: si la diferencia es chica o la muestra no alcanza, es "sin-diferencia". Un ganador claro pasa a ser evidencia nivel 1.
5. Priorizá pruebas que impactan el KPI principal del foco.`,
  conocimiento: MKT_EXPERIMENTACION,
  salida: SalidaExperimentacion,
};

/* ------------------------------------------------------------------ */
/* Optimización                                                        */
/* ------------------------------------------------------------------ */

const SalidaOptimizacion = z.object({
  recomendacionesParaDireccion: z.array(Decision).describe("Qué hacer más, menos o distinto en las próximas piezas."),
  recomendacionesParaElEstratega: z
    .array(Decision)
    .describe("Cambios a la ficha (pilares, formatos, KPI, público) que la evidencia nueva justifica."),
  manualDeLoQueFunciona: z.array(
    z.object({
      regla: z.string().describe("Ej: 'Los títulos con número concreto tienen +40% CTR en este canal'."),
      ambito: z.enum(["empaquetado", "gancho", "estructura", "formato", "horario", "cta", "tema", "otro"]),
      respaldo: z.array(Respaldo),
    }),
  ),
  dejarDeHacer: z.array(Decision),
});

export const optimizacion: AgentDef<typeof SalidaOptimizacion> = {
  id: "optimizacion",
  nombre: "Optimización",
  area: "growth",
  resumen:
    "Convierte lo aprendido en recomendaciones concretas para Dirección creativa y el Estratega. Arma el manual de lo que funciona de cada cliente.",
  modos: ["agencia", "usuario"],
  estado: "listo",
  insumos: ["rendimiento"],
  trasPublicar: true,
  insumosOpcionales: ["experimentacion", "comunidad", "optimizacion"],
  siguientes: ["estratega", "direccion-creativa", "gestor-cuenta"],
  esfuerzo: "high",
  instrucciones: `Tu rol: Optimización. Cerrás el ciclo: convertís lo que aprendió Growth en cambios concretos y mantenés el manual de lo que funciona del cliente.

Método:
1. Leé los aprendizajes de Análisis de rendimiento, los resultados de Experimentación y lo que detectó Gestión de comunidad.
2. Recomendaciones para Dirección creativa: qué hacer más, menos o distinto en las próximas piezas, cada una con su respaldo.
3. Recomendaciones para el Estratega: solo cambios a la ficha que la evidencia justifica (el Estratega actualiza la ficha cada mes con esto).
4. Manual de lo que funciona: reglas verificables del cliente, con su respaldo. Si existe una versión anterior (tu propia entrega aprobada), actualizala: sumá reglas nuevas, ajustá las que cambiaron y sacá las que dejaron de cumplirse.
5. Dejar de hacer: lo que la evidencia muestra que no sirve al foco.
6. Solo nivel 1 entra al manual. Las ideas sin confirmar van como pruebas para Experimentación.`,
  conocimiento: MKT_OPTIMIZACION,
  salida: SalidaOptimizacion,
};

/* ------------------------------------------------------------------ */
/* Gestión de comunidad                                                */
/* ------------------------------------------------------------------ */

const SalidaComunidad = z.object({
  resumen: z.string().describe("Clima de la comunidad: temas, sentimiento, cambios."),
  respuestas: z.array(
    z.object({
      mensaje: z.string().describe("Comentario o DM original (o resumen si es largo)."),
      canal: z.string(),
      tipo: z.enum(["pregunta", "elogio", "critica", "posible-comprador", "spam", "otro"]),
      respuestaSugerida: z.string().describe("Borrador; lo envía una persona."),
      prioridad: z.enum(["alta", "media", "baja"]),
    }),
  ),
  preguntasQuePuedenSerContenido: z.array(
    z.object({ pregunta: z.string(), vecesQueAparece: z.number(), ideaDeContenido: z.string() }),
  ),
  posiblesCompradores: z
    .array(z.object({ quien: z.string(), senal: z.string(), siguientePaso: z.string() }))
    .describe("Se pasan a Contacto y seguimiento."),
  alertas: z.array(z.string()).describe("Crisis, quejas repetidas o temas sensibles que requieren atención humana."),
});

export const comunidad: AgentDef<typeof SalidaComunidad> = {
  id: "comunidad",
  nombre: "Gestión de comunidad",
  area: "growth",
  resumen:
    "Analiza y responde comentarios y DMs. Detecta preguntas que pueden ser contenido y posibles compradores que pasa a Comercial.",
  modos: ["agencia", "usuario"],
  estado: "listo",
  insumos: [],
  trasPublicar: true,
  insumosOpcionales: ["estratega", "captacion"],
  siguientes: ["contacto", "direccion-creativa", "optimizacion"],
  materiales: ["comentarios", "marca", "comercial"],
  esfuerzo: "low",
  instrucciones: `Tu rol: Gestión de comunidad. Leés comentarios y DMs, preparás respuestas y detectás oportunidades.

Método:
1. Clasificá cada mensaje: pregunta, elogio, crítica, posible comprador, spam u otro. Priorizá: posibles compradores y críticas con fundamento primero.
2. Respuestas sugeridas con el tono de la ficha, personales (nunca genéricas), cortas. Son borradores: siempre las envía una persona.
3. Preguntas que se repiten: contá cuántas veces aparecen y proponé la idea de contenido que las responde (para Dirección creativa).
4. Posibles compradores: quién, qué señal dio (preguntó precio, contó un problema que la oferta resuelve, pidió info) y el siguiente paso sugerido. Pasan a Contacto y seguimiento. Seguí el embudo de Captación si existe (por ejemplo, palabra clave de DM).
5. Alertas: quejas repetidas, crisis o temas sensibles. No respondas estas en automático: marcá que requieren a una persona.`,
  conocimiento: MKT_COMUNIDAD,
  salida: SalidaComunidad,
};

export const AGENTES_PUBLICACION_GROWTH = [publicador, medicion, rendimiento, experimentacion, optimizacion, comunidad];
