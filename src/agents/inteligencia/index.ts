import { z } from "zod";
import { Decision, Descartado, Respaldo } from "@/core/evidencia";
import { FichaCliente } from "@/core/ficha";
import type { AgentDef } from "@/core/types";

/* ------------------------------------------------------------------ */
/* Análisis de algoritmo / audiencia                                   */
/* ------------------------------------------------------------------ */

const SalidaAudiencia = z.object({
  resumen: z.string().describe("En 3-5 líneas: quién consume hoy y qué lo atrae."),
  segmentos: z.array(
    z.object({
      nombre: z.string(),
      quienes: z.string().describe("Perfil: edad aproximada, situación, nivel de conocimiento del tema."),
      queLosAtrae: z.string(),
      dolores: z.array(z.string()),
      deseos: z.array(z.string()),
      lenguaje: z.array(z.string()).describe("Frases y palabras textuales que usa la audiencia."),
      piezasQueLosTraen: z.array(z.string()).describe("Piezas del cliente que mejor conectan con este segmento."),
      respaldo: z.array(Respaldo),
    }),
  ),
  senalesDelAlgoritmo: z.array(
    z.object({
      plataforma: z.string(),
      senal: z.string().describe("Qué está premiando el algoritmo con este cliente (retención, guardados, compartidos, sesión)."),
      respaldo: z.array(Respaldo),
    }),
  ),
  publicoNuevo: z.array(Decision).describe("Ideas concretas para sumar público nuevo, alineadas al foco."),
  preguntasFrecuentes: z.array(z.string()).describe("Preguntas que se repiten en comentarios y DMs: son contenido potencial."),
  faltaDeDatos: z.array(z.string()).describe("Qué dato faltó para un análisis mejor y dónde conseguirlo."),
  descartado: z.array(Descartado),
});

export const audiencia: AgentDef<typeof SalidaAudiencia> = {
  id: "audiencia",
  nombre: "Análisis de algoritmo/audiencia",
  area: "inteligencia",
  resumen:
    "Analiza a quienes consumen el contenido del cliente: qué los atrae y qué ideas pueden sumar público nuevo.",
  modos: ["agencia", "usuario"],
  estado: "listo",
  insumos: [],
  insumosOpcionales: ["onboarding"],
  siguientes: ["competencia"],
  materiales: ["contexto", "estadisticas", "comentarios", "contenido"],
  esfuerzo: "high",
  instrucciones: `Tu rol: Analista de audiencia y algoritmo. Abrís el trabajo de Inteligencia.

Método:
1. Leé el contexto del cliente y su foco. Si es ventas, te importa sobre todo quién podría comprar; si es comunidad, quién se queda, comenta y comparte.
2. Leé las estadísticas por pieza: identificá las piezas que superan el promedio del propio cliente (vistas, retención, compartidos, guardados, comentarios) y las que quedan por debajo. Ese contraste es tu evidencia nivel 1.
3. Leé los comentarios y DMs: agrupá por tipo de persona, extraé dolores, deseos y el lenguaje textual que usan. Las palabras exactas de la audiencia valen más que tus paráfrasis.
4. Armá de 2 a 4 segmentos. Cada uno con las piezas que lo traen y su respaldo.
5. Deducí qué señales está premiando el algoritmo con este cliente en cada plataforma (por ejemplo: los videos con mayor retención al 30 s son los que más impresiones reciben). Solo lo que los datos muestran.
6. Proponé ideas para sumar público nuevo: segmentos vecinos, temas puente, formatos que ya traen gente nueva. Cada idea con respaldo; si es nivel 3, explicá la adaptación.
7. Listá las preguntas frecuentes de la audiencia: son materia prima para Dirección creativa.

Si no hay estadísticas o comentarios cargados, no inventes: hacé el análisis con lo que haya, bajá la confianza y listá en "faltaDeDatos" exactamente qué exportar (por ejemplo: "YouTube Studio → Contenido → últimos 90 días con retención media y CTR").`,
  salida: SalidaAudiencia,
};

/* ------------------------------------------------------------------ */
/* Análisis de competencia                                             */
/* ------------------------------------------------------------------ */

const SalidaCompetencia = z.object({
  resumen: z.string().describe("Lo más importante en una o dos oraciones."),
  competidores: z.array(
    z.object({
      nombre: z.string().describe("Nombre de la cuenta, tal cual (por ejemplo @cuenta)."),
      plataforma: z.enum(["youtube", "instagram", "tiktok", "otra"]),
      link: z.string().describe("Link al perfil o canal. Vacío si no lo tenés."),
      tipo: z
        .enum(["directo", "indirecto", "referente", "puente"])
        .describe("directo: mismo público y oferta. indirecto: mismo público, otra oferta. referente: el estándar del nicho o una cuenta que crece fuerte en el espacio amplio. puente: ya mezcla lo que hace el cliente con lo que funciona hoy."),
      seguidores: z.number().nullable().describe("Seguidores o suscriptores, como número (125000). null si no se pudo verificar."),
      vistasPromedio: z.number().nullable().describe("Vistas promedio por pieza, como número. null si no se pudo verificar."),
      frecuencia: z.string().describe("Cada cuánto publica, corto (por ejemplo: 3 por semana). Vacío si no se sabe."),
      fuertes: z.array(z.string()).describe("Hasta 3, de pocas palabras cada uno."),
      debiles: z.array(z.string()).describe("Hasta 3, de pocas palabras cada uno."),
      piezasDestacadas: z.array(
        z.object({
          titulo: z.string().describe("Título exacto de la pieza."),
          link: z.string().describe("Link directo a la pieza. Vacío si no lo tenés."),
          formato: z.string().describe("Por ejemplo: video largo, short, reel, carrusel."),
          vistas: z.number().nullable().describe("Vistas como número. null si no se pudo verificar."),
          vecesSuPromedio: z.number().nullable().describe("Cuántas veces supera el promedio de esa cuenta (por ejemplo 4.5). null si no se puede calcular."),
          porQueFunciona: z.string().describe("En una oración."),
        }),
      ),
    }),
  ),
  patronesDelNicho: z.array(
    z.object({
      categoria: z.enum(["gancho", "tema", "formato", "estructura", "titulo", "miniatura", "duracion", "otro"]),
      patron: z.string().describe("El patrón que se repite en lo que funciona, en una oración."),
      piezasQueLoUsan: z.number().nullable().describe("En cuántas de las piezas destacadas que analizaste aparece. null si no lo contaste."),
      respaldo: z.array(Respaldo),
    }),
  ),
  tomar: z.array(Decision).describe("Qué tomar de la competencia para potenciar la marca."),
  diferenciarnos: z.array(Decision).describe("Huecos del nicho y cómo diferenciarnos."),
  ideasDeContenido: z
    .array(
      z.object({
        titulo: z.string().describe("Nombre corto de la idea, como título de video."),
        idea: z.string().describe("Qué es, en una o dos oraciones."),
        loQueYaHacias: z.string().describe("Qué toma de lo que el cliente ya hace o sabe hacer, en pocas palabras."),
        loQueFuncionaHoy: z.string().describe("Qué tendencia o patrón actual aprovecha, en pocas palabras."),
        formato: z.string().describe("Por ejemplo: short, reel, video largo, carrusel."),
        respaldo: z.array(Respaldo),
      }),
    )
    .describe("3 a 5 ideas que unen lo que el cliente ya hace con lo que está funcionando ahora. De la más fuerte a la más débil."),
  faltaDeDatos: z.array(z.string()),
  descartado: z.array(Descartado),
});

export const competencia: AgentDef<typeof SalidaCompetencia> = {
  id: "competencia",
  nombre: "Análisis de competencia",
  area: "inteligencia",
  resumen:
    "Puntos fuertes y débiles de la competencia: qué tomar para potenciar la marca y cómo diferenciarnos.",
  modos: ["agencia", "usuario"],
  estado: "listo",
  insumos: ["audiencia"],
  insumosOpcionales: ["tendencias"],
  siguientes: ["estadisticas"],
  materiales: ["contexto", "competencia", "referencias"],
  web: true,
  esfuerzo: "high",
  instrucciones: `Tu rol: Analista de competencia. Recibís el análisis de audiencia aprobado.

Lo que el cliente ya hace es el punto de partida, no el límite. No armes el análisis solo con cuentas que hacen exactamente lo mismo que él: mirá también hacia dónde quiere ir (descripción, foco, ficha, onboarding) y qué está funcionando hoy en el espacio más amplio donde está su público.

Método:
1. Partí de las cuentas de competencia que cargó el humano y armá una mezcla de tres grupos: cuentas del nicho actual del cliente, cuentas del espacio más amplio que hoy están creciendo aunque no sean de su nicho, y cuentas "puente" que ya mezclan las dos cosas. Si son pocas, buscá en la web otras cuentas del mismo público (directas: mismo público y oferta; indirectas: mismo público, otra oferta; referentes: el estándar del nicho). Nunca inventes cuentas ni números: si no podés verificar un número, decilo.
2. Para cada cuenta, buscá sus "outliers": piezas que superan claramente su propio promedio. Eso es lo que el público del nicho premia, no lo que la cuenta hace siempre.
3. Extraé los patrones que se repiten en esos outliers (temas, ganchos, estructuras, títulos, miniaturas, duración, formato). Cada patrón es evidencia nivel 2 con sus números.
4. Cruzá con la audiencia del cliente: qué patrones le sirven a sus segmentos y a su foco.
5. "Tomar": lo que el cliente debería incorporar, adaptado a su voz. "Diferenciarnos": huecos del nicho (temas sin cubrir, formatos que nadie hace bien, promesas que nadie cumple) y cómo ocuparlos.
6. No recomiendes copiar: recomendá el principio que hace funcionar la pieza.
7. Ideas de contenido: cruzá lo que el cliente ya hace (su estilo, su experiencia, sus piezas que funcionaron) con lo que está funcionando ahora en los outliers y, si viene aprobado, con el análisis de Tendencias. Proponé de 3 a 5 ideas concretas: cada una dice qué toma de lo que ya hacía y qué tendencia o patrón actual aprovecha. Si Tendencias todavía no está aprobado, usá los patrones que encontraste vos.
8. La app arma con tu salida una infografía: cargá seguidores, vistas y "veces su promedio" como números (no como texto), el link de cada cuenta y de cada pieza, y la categoría de cada patrón. Si un número no se pudo verificar, va null: nunca lo estimes.`,
  salida: SalidaCompetencia,
};

/* ------------------------------------------------------------------ */
/* Análisis de estadísticas                                            */
/* ------------------------------------------------------------------ */

const SalidaEstadisticas = z.object({
  resumen: z.string().describe("El estado del 'antes' en 3-5 líneas."),
  lineaBase: z.array(
    z.object({
      metrica: z.string().describe("Ej: vistas promedio por video largo, retención media, CTR, seguidores/mes, clics al link, ventas atribuidas."),
      plataforma: z.string(),
      valor: z.string(),
      periodo: z.string(),
    }),
  ),
  fuertes: z.array(
    z.object({ pieza: z.string(), numeros: z.string(), porQue: z.string() }),
  ),
  debiles: z.array(
    z.object({ pieza: z.string(), numeros: z.string(), porQue: z.string() }),
  ),
  diagnostico: z.array(Decision).describe("Qué está frenando el crecimiento y qué corregir primero (gancho, retención, empaquetado, frecuencia, CTA)."),
  metricasQueImportan: z
    .array(z.object({ metrica: z.string(), porQue: z.string() }))
    .describe("Las métricas a seguir según el foco. Growth medirá contra esta línea base."),
  faltaDeDatos: z.array(z.string()),
  descartado: z.array(Descartado),
});

export const estadisticas: AgentDef<typeof SalidaEstadisticas> = {
  id: "estadisticas",
  nombre: "Análisis de estadísticas",
  area: "inteligencia",
  resumen:
    "Auditoría del \"antes\": contenidos fuertes y débiles, retención, CTR y las métricas que importan.",
  modos: ["agencia", "usuario"],
  estado: "listo",
  insumos: ["competencia"],
  siguientes: ["estratega"],
  materiales: ["estadisticas", "contenido", "comercial"],
  esfuerzo: "high",
  instrucciones: `Tu rol: Auditor de estadísticas. Tu trabajo es la línea base contra la que Growth va a medir todo lo que hagamos.

Método:
1. Calculá la línea base por plataforma y formato (largo / vertical / carrusel): promedios, medianas y rango. Indicá el período.
2. Ordená las piezas contra el promedio propio del cliente. Fuertes: las que lo superan con claridad. Débiles: las que quedan muy por debajo. Para cada una explicá por qué, mirando gancho, tema, título y miniatura, duración, retención en los primeros segundos y CTR.
3. Diagnóstico: el cuello de botella principal. Pensalo como embudo: impresiones → CTR → retención → acción (seguir, comentar, clic, compra). Decí en qué etapa se pierde más gente y qué corregir primero.
4. Si el foco es ventas, incluí clics, formularios, leads y ventas si hay datos. Si es comunidad, seguidores netos, comentarios, compartidos, guardados y recurrencia.
5. Definí las métricas que importan para este cliente y por qué.
6. Cada número que escribas tiene que salir del material. Si falta un dato, decilo en "faltaDeDatos" con instrucciones concretas para exportarlo.`,
  salida: SalidaEstadisticas,
};

/* ------------------------------------------------------------------ */
/* Tendencias                                                          */
/* ------------------------------------------------------------------ */

const SalidaTendencias = z.object({
  resumen: z.string(),
  tendencias: z.array(
    z.object({
      tipo: z.enum(["formato", "sonido", "tema", "estructura", "estetica"]),
      nombre: z.string(),
      descripcion: z.string().describe("Qué es la tendencia, en una o dos oraciones."),
      plataforma: z.string(),
      etapa: z.enum(["emergente", "creciendo", "pico", "saturada"]),
      encajeConElCliente: z.string().describe("En una oración: cómo se adaptaría a la marca y al foco, o por qué no encaja."),
      ventana: z.string().describe("Cuánto tiempo útil le queda, estimado."),
      respaldo: z.array(Respaldo).describe("Cuentas concretas donde ya muestra números."),
    }),
  ),
  descartado: z.array(Descartado).describe("Tendencias vistas pero sin números en otras cuentas, o que no encajan."),
});

export const tendencias: AgentDef<typeof SalidaTendencias> = {
  id: "tendencias",
  nombre: "Tendencias",
  area: "inteligencia",
  resumen:
    "Detecta formatos, sonidos y temas que están creciendo en el nicho. Solo cuentan si ya muestran números en otras cuentas.",
  modos: ["agencia", "usuario"],
  estado: "listo",
  insumos: [],
  insumosOpcionales: ["audiencia", "competencia"],
  siguientes: ["estratega"],
  materiales: ["contexto", "competencia", "referencias"],
  web: true,
  esfuerzo: "medium",
  instrucciones: `Tu rol: Detector de tendencias. Corrés en paralelo al análisis de estadísticas y alimentás al Estratega.

Método:
1. Buscá formatos, sonidos, temas, estructuras y estéticas que estén creciendo en el nicho del cliente y en nichos vecinos de su mismo público.
2. Una tendencia solo cuenta si ya muestra números en otras cuentas: piezas concretas que superan el promedio de esas cuentas. Sin eso va a "descartado".
3. Ubicá cada tendencia en su etapa (emergente, creciendo, pico, saturada). Priorizá las que están emergiendo o creciendo; una saturada solo vale si hay una vuelta de tuerca clara.
4. Decí cómo encaja con la marca y el foco del cliente. Una tendencia que no sirve al foco no se recomienda aunque esté explotando.
5. Si viene de otro nicho, es nivel 3: explicá la adaptación y marcá que conviene probarla con Experimentación.`,
  salida: SalidaTendencias,
};

/* ------------------------------------------------------------------ */
/* Estratega de posicionamiento                                        */
/* ------------------------------------------------------------------ */

const SalidaEstratega = z.object({
  ficha: FichaCliente,
  cambiosRespectoALaAnterior: z
    .array(z.string())
    .describe("Si ya había una ficha: qué cambió y por qué. Vacío en la primera versión."),
  descartado: z.array(Descartado),
});

export const estratega: AgentDef<typeof SalidaEstratega> = {
  id: "estratega",
  nombre: "Estratega de posicionamiento",
  area: "inteligencia",
  resumen:
    "Convierte los 4 análisis en la ficha única del cliente: objetivo, público, pilares, tono, diferencial y KPI. Filtra todo por nivel de evidencia. Se actualiza cada mes con lo que aprende Optimización.",
  modos: ["agencia", "usuario"],
  estado: "listo",
  insumos: ["audiencia", "competencia", "estadisticas", "tendencias"],
  insumosOpcionales: ["optimizacion", "onboarding"],
  siguientes: ["direccion-creativa", "planificador"],
  materiales: ["contexto", "marca", "comercial"],
  esfuerzo: "xhigh",
  instrucciones: `Tu rol: Estratega de posicionamiento. Sos el filtro final de Inteligencia. Tu ficha es la fuente de verdad que consultan todos los agentes de Producción.

Método:
1. Leé los cuatro análisis aprobados (audiencia, competencia, estadísticas, tendencias) y, si existe, la ficha anterior y las recomendaciones de Optimización.
2. Filtrá por nivel de evidencia: lo que tiene respaldo nivel 1 manda; nivel 2 se usa si no contradice al nivel 1; nivel 3 entra solo como apuesta marcada para Experimentación. Lo que no tiene respaldo queda afuera, en "descartado".
3. Definí la ficha:
   - Objetivo: medible, con plazo, coherente con el foco (ventas o comunidad).
   - Público: el segmento principal y los secundarios, con su lenguaje.
   - Pilares: 3 a 5 temas que el cliente va a sostener, cada uno con su respaldo y para qué sirve en el embudo.
   - Tono: cómo habla la marca, con ejemplos de "sí" y "no".
   - Diferencial: por qué elegirlo a él y no a la competencia, basado en los huecos detectados.
   - KPI: pocas métricas, con línea base (de Estadísticas) y meta.
   - Formatos y mezcla recomendada por plataforma.
   - Apuestas a probar: hipótesis nivel 3 que Experimentación debería validar.
4. Si es una actualización mensual, cambiá solo lo que la evidencia nueva justifica y explicá cada cambio.
5. Sé concreto: la ficha la leen otros agentes como instrucciones. Nada de frases genéricas tipo "contenido de valor".`,
  salida: SalidaEstratega,
};

export const AGENTES_INTELIGENCIA = [audiencia, competencia, estadisticas, tendencias, estratega];
