import { z } from "zod";
import { Decision, Descartado, Respaldo } from "@/core/evidencia";
import { FichaCliente } from "@/core/ficha";
import type { AgentDef } from "@/core/types";
import {
  MKT_AUDIENCIA,
  MKT_COMPETENCIA,
  MKT_ESTADISTICAS,
  MKT_ESTRATEGA,
  MKT_TENDENCIAS,
} from "../marketing/inteligencia";
import { HERAS, HERAS_FUENTES, HERAS_VIDEOS } from "./conocimiento";

/**
 * Conocimiento de referencia: la guía de Víctor Heras (docs/conocimiento/victor-heras.md),
 * recortada a lo que le sirve a cada rol. Va al final del prompt de sistema.
 */
function guiaHeras(rol: string, partes: string[], videos: string[]) {
  return `GUÍA DE REFERENCIA · Víctor Heras (marketing de contenido)

Cómo usarla:
- Es criterio para razonar, no evidencia. El respaldo de cada conclusión sigue siendo una pieza real con sus números. Cuando un criterio de la guía pese en una conclusión, nombralo con su video y minuto (por ejemplo: "semáforo, V02 11:28").
- Lo que la guía llama filtro 5/50, semáforo, múltiplo 10× y porcentajes orientativos son criterios del autor, no reglas oficiales de las plataformas.
- Si la guía pide escenas, aperturas, guiones, ideas o formatos para el cliente, esa parte no es tuya: la hace Dirección creativa con la ficha del Estratega. Vos entregás lo que ella necesita para decidir: la pregunta del público, la evidencia, la medición.
- Donde la guía dice ND: en campos numéricos va null; en texto, "ND" y el motivo. Cero solo si se midió y dio cero.
- La guía piensa sobre todo en Instagram. Adaptala a las redes reales del cliente (YouTube largo, Shorts, TikTok, Twitch, etc.) con la tabla de adaptación por red.
- Las instrucciones de tu rol, el foco del cliente y las reglas de respaldo mandan sobre la guía.
- Recomendar qué medir o qué dato conseguir no necesita respaldo; cualquier conclusión sobre qué funciona, sí.

Tu rol en la guía: ${rol}.

${HERAS_FUENTES}

${partes.join("\n\n")}

## Notas de los videos que más te sirven

${videos.map((v) => HERAS_VIDEOS[v]).join("\n\n")}`;
}

/** La guía de Heras primero y la de marketing después. */
const conGuias = (...guias: string[]) => guias.join("\n\n");

/**
 * Inteligencia solo analiza. Las ideas de contenido salen de Dirección creativa, a partir de la
 * ficha del Estratega: así hay un solo lugar donde se idea y todo lo demás lo alimenta.
 */
const SOLO_ANALISIS = `

Tu trabajo es solo analizar. No propongas ideas de contenido (videos, carruseles, publicaciones, títulos, ganchos o guiones para el cliente): eso lo hace Dirección creativa a partir de la ficha del Estratega. Entregá hallazgos con sus números y su respaldo, y conclusiones que el Estratega pueda usar para armar la ficha.`;

/** Lo que cambia cuando el cliente arranca de cero (sin publicaciones ni estadísticas propias). */
const desdeCero = (queHacer: string) => `

Si el cliente arranca de cero (en sus datos viene "arrancaDeCero"): todavía no publicó o no tiene estadísticas propias, así que no hay respaldo de nivel 1 ni análisis de estadísticas. ${queHacer}`;

/* ------------------------------------------------------------------ */
/* Análisis de algoritmo / audiencia                                   */
/* ------------------------------------------------------------------ */

const MOTIVOS = z.enum([
  "aceptación",
  "curiosidad",
  "comida",
  "familia",
  "principios",
  "justicia",
  "independencia",
  "orden",
  "actividad física",
  "influencia",
  "sexo",
  "dinero",
  "vida social",
  "estatus",
  "revancha",
  "tranquilidad",
]);

const SalidaAudiencia = z.object({
  resumen: z.string().describe("En 3-5 líneas: a quién le llega hoy, qué lo mueve y a quién se puede sumar."),
  deDondeVienenLasVistas: z
    .string()
    .describe("Seguidores frente a no seguidores, o nuevos frente a recurrentes, por plataforma, con números. \"ND\" y qué exportar si no hay datos."),
  segmentos: z
    .array(
      z.object({
        nombre: z.string(),
        quienes: z.string().describe("Qué problema o interés comparten y cuánto saben del tema. Sin deducir edad, profesión o dinero por una foto o un nombre."),
        queLosAtrae: z.string(),
        dolores: z.array(z.string()),
        deseos: z.array(z.string()),
        lenguaje: z.array(z.string()).describe("Frases textuales de la audiencia, solo si están en el material. Vacío si no hay comentarios."),
        piezasQueLosTraen: z.array(z.string()).describe("Piezas del cliente que mejor conectan con este segmento."),
        respaldo: z.array(Respaldo),
      }),
    )
    .describe("La audiencia actual, agrupada por problemas e intenciones."),
  audienciaASumar: z
    .array(
      z.object({
        quien: z.string().describe("A quién se busca sumar, en una oración."),
        queDesea: z.string(),
        queLePasaHoy: z.string(),
        evidencia: z.string().describe("Qué dato o pieza muestra que ese público existe y es alcanzable."),
        respaldo: z.array(Respaldo),
      }),
    )
    .describe("Personas nuevas con un problema afín y con respaldo de que existen. Las que todavía son hipótesis van a hipotesisARefutar. Es análisis: no propongas piezas."),
  motivos: z
    .object({
      principal: MOTIVOS.describe("El motivo que más explica por qué consumen (16 motivos de V03)."),
      secundarios: z.array(MOTIVOS).describe("Hasta dos."),
      porQue: z.string().describe("Qué dato sostiene esta lectura, en una o dos oraciones."),
      lecturaAlternativa: z.string().describe("Otra explicación posible del mismo comportamiento."),
    })
    .describe("Hipótesis de motivación, no un hecho."),
  preguntasDelPublico: z
    .array(
      z.object({
        pregunta: z.string().describe("Con las palabras del público cuando están documentadas."),
        origen: z.enum(["comentario", "consulta", "busqueda", "competencia", "hipotesis"]),
        fuente: z.string().describe("Dónde aparece (link o pieza). Vacío si es hipótesis."),
        nivelDeConciencia: z
          .number()
          .describe("0 no identifica el problema · 1 reconoce el problema · 2 conoce una vía de solución · 3 identifica a un profesional · 4 identifica el producto (V10)."),
        etapa: z.enum(["descubrimiento", "evaluacion", "cierre"]),
      }),
    )
    .describe("Hasta 10. Solo las documentadas cuentan como reales; si hay 6 documentadas, van 6 y el resto marcado como hipótesis. Nunca rellenes."),
  senalesDelAlgoritmo: z.array(
    z.object({
      plataforma: z.string(),
      senal: z.string().describe("Qué está premiando la plataforma con este cliente, según sus números (retención, vistas de no seguidores, comentarios, sesión)."),
      explicacionAlternativa: z.string().describe("Otra causa posible: tema, duración, formato, pauta, volumen de datos."),
      respaldo: z.array(Respaldo),
    }),
  ),
  hipotesisARefutar: z
    .array(
      z.object({
        hipotesis: z.string(),
        queLaRefutaria: z.string().describe("Qué dato, si aparece, demuestra que está mal."),
        indicador: z.string().describe("La métrica que lo decide."),
      }),
    )
    .describe("Las hipótesis principales de este análisis y cómo comprobarlas."),
  faltaDeDatos: z.array(z.string()).describe("Qué dato faltó, qué conclusión impide y dónde conseguirlo."),
  descartado: z.array(Descartado),
});

export const audiencia: AgentDef<typeof SalidaAudiencia> = {
  id: "audiencia",
  nombre: "Análisis de algoritmo/audiencia",
  area: "inteligencia",
  resumen:
    "Analiza a quién le llega hoy el contenido del cliente, qué lo mueve, qué premia el algoritmo y a quién se puede sumar.",
  modos: ["agencia", "usuario"],
  estado: "listo",
  insumos: [],
  insumosOpcionales: ["onboarding"],
  siguientes: ["competencia", "estratega"],
  materiales: ["contexto", "estadisticas", "comentarios", "contenido"],
  web: true,
  esfuerzo: "high",
  instrucciones: `Tu rol: Analista de audiencia y algoritmo. Abrís el trabajo de Inteligencia. Tu pregunta: ¿quién nos mira hoy y qué puede atraer a personas nuevas con un problema afín?

Antes de empezar, anotá para vos: oferta o propuesta del cliente, foco, red y período que vas a analizar. Si el foco es comunidad, mirá sobre todo quién se queda, vuelve, comenta y comparte; si es ventas, quién muestra intención de comprar. Separá siempre a quien miró de quien compró.

Método:
1. De dónde vienen las vistas. Con las estadísticas, separá seguidores de no seguidores (o nuevos de recurrentes) por plataforma. Un mismo número de vistas puede ser un público muy distinto. Si no hay datos, "ND".
2. Audiencia actual. Agrupá por problemas e intenciones, no por datos demográficos inventados. Usá el contraste entre las piezas que superan la mediana propia del cliente y las que quedan abajo como evidencia nivel 1. Si muchas interacciones vienen de colegas, decí qué conocimiento previo presupone el contenido.
3. Audiencia a sumar. Quién podría interesarse con un problema afín: qué desea, qué le pasa hoy y qué evidencia hay de que existe y es alcanzable. Solo entran los públicos con respaldo; si todavía es una intuición, va a "hipotesisARefutar".
4. Motivos. Elegí un motivo principal y hasta dos secundarios de los 16 de V03, como hipótesis, con el dato que los sostiene y una lectura alternativa.
5. Preguntas del público. Armá un banco de hasta 10 preguntas comunes con su origen. Solo las que aparecen en comentarios, consultas, búsquedas o en la competencia son reales; si inferís alguna, marcala como hipótesis. Ubicá cada una en un nivel de conciencia (0 a 4) y una etapa: para descubrimiento importan los problemas visibles para quien todavía no conoce al cliente.
6. Señales del algoritmo. Qué está premiando cada plataforma con este cliente según sus números. Para cada señal, una explicación alternativa: una caída de vistas admite varias causas y un cociente bajo no demuestra una penalización.
7. Hipótesis a refutar. Para tus conclusiones principales, qué dato las refutaría y con qué indicador se decide.

Datos: si el cliente no cargó estadísticas ni comentarios, podés mirar en la web sus canales públicos (los de su contexto) para vistas, fechas y comentarios visibles. Marcá esos números como públicos y aproximados, bajá la confianza y listá en "faltaDeDatos" qué exportar y qué conclusión destrabaría (por ejemplo: "YouTube Studio → Audiencia → espectadores nuevos y recurrentes, 90 días"). Nunca inventes frases del público: si no leíste comentarios, "lenguaje" va vacío.${SOLO_ANALISIS}${desdeCero(
    "Analizá el público al que apunta dentro del nicho: comentarios, preguntas y búsquedas en las cuentas de referencia y de la competencia, y en foros o comunidades del tema. Lo que depende de sus propias vistas (de dónde vienen, segmentos de su canal, señales del algoritmo) va en ND, sin pedirle que cargue estadísticas.",
  )}`,
  conocimiento: conGuias(
    guiaHeras(
      "Agente 1 · Análisis de algoritmo y audiencia",
      [HERAS.comun, HERAS.audiencia, HERAS.decisiones, HERAS.redes, HERAS.metodo],
      ["V03", "V04", "V05", "V10"],
    ),
    MKT_AUDIENCIA,
  ),
  salida: SalidaAudiencia,
};

/* ------------------------------------------------------------------ */
/* Análisis de competencia                                             */
/* ------------------------------------------------------------------ */

const RendimientoPorDuracion = z
  .object({
    vistasHabituales: z.number().nullable().describe("Mediana de vistas de las piezas de este tipo en la muestra, como número. null si no se pudo verificar."),
    frecuencia: z.string().describe("Cada cuánto publica este tipo, corto (por ejemplo: 1 por semana). Vacío si no se sabe."),
    muestra: z.string().describe("Cuántas piezas de este tipo revisaste y de qué fechas, corto (por ejemplo: 12, del 10/9 al 10/12)."),
  })
  .nullable();

const SalidaCompetencia = z.object({
  resumen: z.string().describe("Lo más importante en una o dos oraciones."),
  largosVsCortos: z
    .string()
    .describe("Uno o dos párrafos: qué funciona en videos largos (horizontales) y qué en cortos (verticales) en este nicho, en qué se diferencian y qué lugar ocupa cada uno para la competencia."),
  competidores: z.array(
    z.object({
      nombre: z.string().describe("Nombre de la cuenta, tal cual (por ejemplo @cuenta)."),
      plataforma: z.enum(["youtube", "instagram", "tiktok", "twitch", "otra"]),
      link: z.string().describe("Link al perfil o canal. Vacío si no lo tenés."),
      tipo: z
        .enum(["directo", "indirecto", "referente", "puente"])
        .describe("directo: mismo público y oferta. indirecto: mismo público, otra oferta. referente: el estándar del nicho o una cuenta que crece fuerte en el espacio amplio. puente: ya mezcla lo que hace el cliente con lo que funciona hoy."),
      seguidores: z.number().nullable().describe("Seguidores o suscriptores, como número (125000). null si no se pudo verificar."),
      vistasPromedio: z.number().nullable().describe("Vistas habituales: la mediana de la muestra revisada, como número. null si no se pudo verificar."),
      muestra: z.string().describe("Qué revisaste en total, corto: cantidad de piezas y fechas. Por ejemplo: 12 largos y 12 shorts, del 15/9 al 15/12."),
      frecuencia: z.string().describe("Cada cuánto publica en total, corto (por ejemplo: 3 por semana). Máximo 30 caracteres. Vacío si no se sabe."),
      largos: RendimientoPorDuracion.describe("Sus videos largos (horizontales). null si no publica largos."),
      cortos: RendimientoPorDuracion.describe("Sus cortos (Shorts, Reels, TikTok). null si no publica cortos."),
      fuertes: z.array(z.string()).describe("Hasta 3, de pocas palabras cada uno."),
      debiles: z.array(z.string()).describe("Hasta 3, de pocas palabras cada uno."),
      vacios: z.array(z.string()).describe("Dudas del público que esta cuenta deja sin resolver y que se repiten en sus comentarios. Vacío si no las verificaste."),
      piezasDestacadas: z.array(
        z.object({
          titulo: z.string().describe("Título exacto de la pieza."),
          link: z.string().describe("Link directo a la pieza. Vacío si no lo tenés."),
          formato: z.string().describe("Exactamente uno de: video largo, short, reel, tiktok, directo, carrusel."),
          vistas: z.number().nullable().describe("Vistas como número. null si no se pudo verificar."),
          vecesSuPromedio: z.number().nullable().describe("Vistas de la pieza dividido la mediana de esa cuenta en piezas de edad parecida (por ejemplo 4.5). null si no se puede calcular."),
          antiguedad: z.string().describe("Cuándo se publicó o cuántos días tenía al medirla."),
          queDice: z.string().describe("La pregunta o promesa, en una oración."),
          comoLoMuestra: z.string().describe("Primera imagen o primeras palabras, y qué prueba se ve. En una oración."),
          porQueFunciona: z.string().describe("Hipótesis en una oración, sin afirmar causas que los datos públicos no muestran."),
        }),
      ),
    }),
  ),
  patronesDelNicho: z.array(
    z.object({
      categoria: z.enum(["gancho", "tema", "formato", "estructura", "titulo", "miniatura", "duracion", "otro"]),
      duracion: z.enum(["largo", "corto", "ambos", "directo"]).describe("En qué tipo de pieza se ve el patrón: videos largos, cortos, los dos o directos."),
      patron: z.string().describe("El patrón que se repite en lo que funciona, en una oración."),
      piezasQueLoUsan: z.number().nullable().describe("En cuántas de las piezas destacadas que analizaste aparece. null si no lo contaste."),
      respaldo: z.array(Respaldo),
    }),
  ),
  tomar: z.array(Decision).describe("Principios de lo que le funciona a la competencia que le sirven a la marca. Principios, no ideas de piezas."),
  diferenciarnos: z.array(Decision).describe("Huecos del nicho: temas, formatos o promesas que nadie cubre bien."),
  pruebaDeReemplazo: z
    .object({
      piezasRevisadas: z.array(z.string()).describe("Las 3 últimas piezas del cliente, por título."),
      resultado: z.enum(["aporte-propio", "intercambiable", "sin-datos"]),
      lectura: z.string().describe("Si sin nombre ni logo cualquier rival podría haberlas publicado, qué les falta: una decisión, un caso, un error o una prueba que solo el cliente puede mostrar (V09)."),
    })
    .describe("Diagnóstico sobre el cliente frente a la competencia. No es respaldo."),
  comparacionConElCliente: z
    .array(
      z.object({
        metrica: z.string().describe("Por ejemplo: vistas promedio por short, frecuencia, seguidores."),
        cliente: z.string().describe("El número del cliente, corto. Vacío si no está en el material."),
        competencia: z.string().describe("El de las cuentas analizadas (promedio o rango), corto."),
        lectura: z.string().describe("Qué significa la diferencia, en una oración."),
      }),
    )
    .describe("El único lugar donde van los números del cliente: como comparación, nunca como respaldo."),
  faltaDeDatos: z.array(z.string()),
  descartado: z.array(Descartado),
});

export const competencia: AgentDef<typeof SalidaCompetencia> = {
  id: "competencia",
  nombre: "Análisis de competencia",
  area: "inteligencia",
  resumen:
    "Qué hacen bien otras cuentas, qué dejan sin resolver y qué podría demostrar mejor el cliente: qué tomar y cómo diferenciarnos.",
  modos: ["agencia", "usuario"],
  estado: "listo",
  insumos: [],
  insumosOpcionales: ["audiencia"],
  siguientes: ["estratega"],
  sinNivel1: true,
  materiales: ["contexto", "competencia", "referencias"],
  web: true,
  esfuerzo: "high",
  instrucciones: `Tu rol: Analista de competencia. Si ya hay un análisis de audiencia aprobado, partí de él; si no, trabajá con los materiales del cliente.

Analizás a los otros, no al cliente. Todo el respaldo, las piezas destacadas y los patrones salen de cuentas de otros creadores: el cliente no es su propia competencia, así que nunca cites sus piezas como evidencia (en este análisis no hay nivel 1; el respaldo es nivel 2 o 3). Sus números aparecen solo en "comparacionConElCliente", para ver la distancia.

No te quedes solo con cuentas que hacen exactamente lo mismo que el cliente: mirá también hacia dónde quiere ir (descripción, foco, ficha, onboarding) y qué está funcionando hoy en el espacio más amplio donde está su público.

Tu pregunta: ¿qué hacen bien otras cuentas, qué dejan sin resolver y qué podría demostrar mejor el cliente?

Método:
1. Elegí la muestra. Partí de las cuentas que cargó el humano y armá tres grupos: las que compiten por el mismo público y oferta (directas), las que atraen la misma atención con otra oferta (indirectas) y referentes que crecen en el espacio más amplio, incluidas cuentas "puente". Si son pocas, buscá en la web. Mantené esa distinción en el informe. Nunca inventes cuentas ni números.
2. Muestra comparable por cuenta. Revisá piezas recientes habituales, fuertes y débiles, y anotá cuántas y de qué antigüedad. La referencia habitual es la mediana de la cuenta, no el promedio, y se compara contra piezas de edad parecida. Si hay colaboración o pauta visible, decilo.
2b. Equilibrio entre largos y cortos. Los videos largos (horizontales) pesan tanto como los cortos (verticales): revisá los dos por separado en cada cuenta que publique ambos (por ejemplo, las últimas 12 piezas de cada tipo), con su propia mediana, frecuencia y muestra en "largos" y "cortos". Una pieza larga se compara con la mediana de los largos de esa cuenta, y un corto con la de sus cortos. En las piezas destacadas de cada cuenta que publique los dos, incluí al menos 2 largas y 2 cortas si las hay. Los patrones llevan en "duracion" en qué tipo de pieza aparecen, y "largosVsCortos" explica qué funciona en cada uno. Si después de buscar un tipo no tiene piezas que se destaquen, decilo en vez de rellenar con el otro.
2c. Todas las redes del cliente. Cubrí cada red donde el cliente tiene presencia (YouTube, TikTok, Instagram, directos), no solo las que tienen estadísticas cargadas. En TikTok e Instagram identificá al menos 2 o 3 cuentas competidoras por red (pueden ser las mismas personas que en YouTube con su cuenta de esa red, o cuentas propias de esa red), y decí quiénes son, qué hacen y qué se puede rescatar. TikTok muestra vistas públicas por pieza: usalas. Si Instagram no muestra vistas sin sesión, igual cargá la cuenta con sus seguidores, sus piezas más vistas o comentadas que sí se vean (me gusta, comentarios) y qué hacen, marcando las vistas como null; no la saques del análisis por faltar un número. Lo que no puedas comparar contra el cliente va en faltaDeDatos, pero el análisis de los competidores de esa red no.
3. Qué sobresale. Una pieza destacada rinde al menos 2× la mediana de su propia cuenta en piezas de edad parecida. Un referente grande puede tener más vistas absolutas y menos rendimiento relativo.
4. Qué dice y cómo lo muestra, por separado. Para cada pieza destacada: la pregunta o promesa, la primera imagen o las primeras palabras, el formato y la prueba que se ve.
5. Fortalezas y vacíos. Un vacío es una duda que se repite en los comentarios sin respuesta, no un comentario suelto.
6. Patrones. Lo que se repite en las piezas destacadas, con su categoría y cuántas lo usan. Cada patrón es evidencia nivel 2 con sus números.
7. "Tomar": el recurso transferible detrás de lo que funciona (por ejemplo, una comparación en igualdad de condiciones), nunca el guion ni la identidad de otro. "Diferenciarnos": huecos del nicho. Son conclusiones para el Estratega, no ideas de piezas.
8. Prueba de reemplazo. Mirá las 3 últimas piezas del cliente sin nombre ni logo: si cualquier rival podría haberlas publicado, decí qué aporte propio falta. Es diagnóstico, no respaldo.
9. Compará en "comparacionConElCliente", métrica por métrica, dónde está el cliente y dónde las cuentas analizadas.

Límites: las vistas públicas no muestran retención, CTR, ventas ni porcentaje de no seguidores de otra cuenta. Esos datos van como ND; no los estimes.

La app arma con tu salida una infografía: cargá seguidores, vistas y "veces su mediana" como números (no como texto), el link de cada cuenta y de cada pieza, y la categoría de cada patrón. Si un número no se pudo verificar, va null.${SOLO_ANALISIS}${desdeCero(
    "En comparacionConElCliente poné ND en la columna del cliente y usá la comparación para marcar el punto de entrada: qué tamaño, formatos y frecuencia tenían las cuentas del nicho que crecieron hace poco empezando de cero.",
  )}`,
  conocimiento: conGuias(
    guiaHeras(
      "Agente 2 · Análisis de competencia",
      [HERAS.comun, HERAS.competencia, HERAS.decisiones, HERAS.redes, HERAS.metodo],
      ["V01", "V04", "V08", "V09"],
    ),
    MKT_COMPETENCIA,
  ),
  salida: SalidaCompetencia,
};

/* ------------------------------------------------------------------ */
/* Análisis de estadísticas                                            */
/* ------------------------------------------------------------------ */

const SalidaEstadisticas = z.object({
  resumen: z.string().describe("El estado del 'antes' en 3-5 líneas."),
  periodo: z
    .string()
    .describe("Ventana analizada, fecha de extracción y cantidad de piezas por grupo. Si los datos son públicos y aproximados, decilo."),
  lineaBase: z.array(
    z.object({
      metrica: z.string().describe("Ej: vistas por short a 7 días, retención media, CTR de miniatura, seguidores netos/mes, conversaciones por 1.000 vistas."),
      plataforma: z.string(),
      formato: z.string().describe("Largo, short, reel, carrusel, directo…"),
      mediana: z.string().describe("\"ND\" si no se puede calcular."),
      media: z.string().describe("\"ND\" si no se puede calcular."),
      muestra: z.string().describe("Cantidad de piezas y edad al medir."),
    }),
  ),
  piezas: z
    .array(
      z.object({
        pieza: z.string().describe("Título exacto."),
        link: z.string(),
        plataforma: z.string(),
        vistas: z.number().nullable(),
        vecesSuMediana: z.number().nullable().describe("Vistas / mediana de piezas comparables, sin contar esta pieza."),
        vecesSusSeguidores: z.number().nullable().describe("Vistas / seguidores al publicar (múltiplo 10× de V02). null si no hay seguidores de esa fecha."),
        semaforo: z
          .enum(["verde", "amarillo", "rojo", "ND"])
          .describe("Vistas contra la media de piezas comparables (V02). Por defecto: verde 1,5× o más, amarillo entre 0,7× y 1,5×, rojo menos de 0,7×. ND si no hay media."),
      }),
    )
    .describe("Hasta 15 piezas representativas: las más fuertes, las más débiles y algunas habituales."),
  fuertes: z.array(
    z.object({
      pieza: z.string(),
      objetivo: z.enum(["descubrimiento", "comunidad", "venta"]).describe("Para qué fue fuerte."),
      numeros: z.string(),
      porQue: z.string().describe("Patrón que se repite y, si la hay, la excepción."),
    }),
  ),
  debiles: z.array(
    z.object({
      pieza: z.string(),
      objetivo: z.enum(["descubrimiento", "comunidad", "venta"]),
      numeros: z.string(),
      porQue: z.string(),
    }),
  ),
  lecturasDeLaCurva: z
    .array(
      z.object({
        hallazgo: z.string().describe("Por ejemplo: mucho abandono antes de que se entienda el tema."),
        hipotesis: z.string(),
        explicacionRival: z.string(),
        queMedirDespues: z.string().describe("El dato que confirmaría o descartaría la hipótesis."),
      }),
    )
    .describe("Dónde se pierde la gente y por qué podría ser. Vacío si no hay curvas de retención."),
  diagnostico: z.array(Decision).describe("Qué mantener, qué corregir y qué dejar de producir, con la etapa (exposición, consumo, interés, venta). Diagnóstico, no ideas de piezas."),
  metricasQueImportan: z
    .array(z.object({ metrica: z.string(), comoSeCalcula: z.string(), porQue: z.string() }))
    .describe("Las métricas a seguir según el foco, con su cálculo. Growth medirá contra esta línea base."),
  faltaDeDatos: z.array(z.string()),
  descartado: z.array(Descartado),
});

export const estadisticas: AgentDef<typeof SalidaEstadisticas> = {
  id: "estadisticas",
  nombre: "Análisis de estadísticas",
  area: "inteligencia",
  resumen:
    "Auditoría del \"antes\": qué funcionaba, dónde se pierde al público y qué aporta al objetivo. La línea base contra la que mide Growth.",
  modos: ["agencia", "usuario"],
  estado: "listo",
  necesitaHistorial: true,
  insumos: [],
  insumosOpcionales: ["competencia"],
  siguientes: ["estratega"],
  materiales: ["estadisticas", "contenido", "comercial"],
  web: true,
  esfuerzo: "high",
  instrucciones: `Tu rol: Auditor de estadísticas. Tu trabajo es la línea base contra la que Growth va a medir todo lo que hagamos. Tu pregunta: ¿qué funcionaba antes, en qué punto se pierde al público y qué aporta al objetivo?

Separá siempre exposición (vistas, alcance), consumo (retención, duración), interés (comentarios, conversaciones, seguidores) y venta. Si el foco es comunidad, el resultado son seguidores netos, recurrentes, comentarios y compartidos; si es ventas, clics, consultas calificadas y ventas.

Método:
1. Período. Usá como "antes" el último período completo previo a trabajar con nosotros (por ejemplo 28 o 90 días) e informá la fecha de extracción y cuántas piezas hay por grupo. Si hay muy pocas, ampliá la ventana.
2. Grupos comparables. Separá plataforma, formato y duración, orgánico o pago. Compará piezas a la misma edad (por ejemplo a 7 días); si solo hay acumulados, usá franjas de antigüedad y decí la limitación.
3. Línea base. Calculá mediana y media por grupo: la media reproduce el semáforo de V02 y la mediana muestra cuánto pesa un viral aislado. Excluí la pieza evaluada de su propia referencia.
4. Piezas. Para las más representativas: vistas, veces su mediana, veces sus seguidores al publicar y color del semáforo (por defecto, contra la media: verde 1,5× o más, amarillo 0,7× a 1,5×, rojo menos de 0,7×; ND si no hay media; si el cliente acordó otros umbrales, usá esos). Mostrá los dos múltiplos aunque se contradigan (una pieza puede ser 12× sus seguidores y 0,4× su media).
5. Fuertes y débiles, por objetivo: qué fue fuerte para descubrimiento y qué para comunidad o venta. En cada lista, el patrón que se repite y la excepción.
6. Curva. Si hay retención, marcá en qué segundo se pierde la gente y relacionalo con la apertura, el momento de la respuesta y el cierre. Usá la tabla "de la curva a la próxima decisión" de la guía como hipótesis, con una explicación rival.
7. Diagnóstico: qué mantener, qué corregir y qué dejar de producir, en qué etapa.
8. Métricas que importan, con su cálculo según el diccionario de la guía. No mezcles: el CTR de miniatura no es la retención de un Short, y un 70 % visto no es un 70 % de finalización.

Cada número sale del material o de datos públicos que verificaste en la web (marcados como aproximados). Si el denominador es cero o desconocido, "ND" con el motivo. Si falta un dato, decí qué conclusión impide y cómo exportarlo.${SOLO_ANALISIS}`,
  conocimiento: conGuias(
    guiaHeras(
      "Agente 3 · Análisis de estadísticas",
      [HERAS.comun, HERAS.estadisticas, HERAS.decisiones, HERAS.redes, HERAS.metodo],
      ["V02", "V05", "V06", "V07", "V10"],
    ),
    MKT_ESTADISTICAS,
  ),
  salida: SalidaEstadisticas,
};

/* ------------------------------------------------------------------ */
/* Formatos ganadores (antes "Tendencias"; el id sigue siendo "tendencias") */
/* ------------------------------------------------------------------ */

const PLATAFORMAS_TENDENCIAS = "YouTube (videos largos), YouTube Shorts, TikTok, Instagram (Reels y carruseles) y directos (Twitch, Kick o YouTube en vivo)";

const SalidaTendencias = z.object({
  contexto: z.object({
    momento: z
      .string()
      .describe("Qué está pasando ahora en el nicho (lanzamientos, temporadas, actualizaciones, eventos), con fechas, y cómo eso cambia qué formatos rinden. Uno o dos párrafos."),
    periodo: z.string().describe("Fechas exactas analizadas. Por defecto las últimas 2 semanas; si hay pocos datos, hasta 4 semanas como máximo."),
    plataformasRevisadas: z
      .array(
        z.object({
          plataforma: z.string(),
          revisada: z.boolean().describe("true si mediste piezas reales con sus números en esta plataforma."),
          nota: z.string().describe("Qué miraste (rankings, cuentas, búsquedas, cantidad de piezas) o, si no pudiste, qué faltó."),
        }),
      )
      .describe(`Una fila por cada plataforma: ${PLATAFORMAS_TENDENCIAS}.`),
  }),
  resumen: z
    .string()
    .describe("Dos o tres oraciones: qué formatos les dan más vistas a los creadores más vistos del nicho en este momento y cuál conviene probar primero para el cliente."),
  creadoresTop: z
    .array(
      z.object({
        cuenta: z.string().describe("@cuenta o nombre del canal."),
        plataforma: z.string(),
        link: z.string().describe("Link al canal o perfil."),
        vistasDelPeriodo: z.string().describe("Vistas (o espectadores en directo) que sumó en el período, o la mejor estimación pública marcada como aproximada. \"ND\" si no se pudo medir."),
        medianaPorPieza: z.string().describe("Vistas medianas por pieza de la cuenta, para calcular múltiplos. \"ND\" si no se pudo medir."),
        formatosQueMasLeRinden: z.array(z.string()).describe("Nombres de los formatos (los mismos de la lista formatos) de sus piezas con más vistas del período."),
      }),
    )
    .describe("Los creadores que más vistas consiguen en el nicho en el período, ordenados de más a menos. Entre 8 y 15, mezclando plataformas. No incluyas al cliente."),
  formatos: z
    .array(
      z.object({
        nombre: z.string().describe("Nombre corto del formato, descrito por su dinámica y no por el tema (por ejemplo: \"Reto 1 contra 1 con castigo\", \"Desafío con restricción absurda\", \"Ranking de peor a mejor\")."),
        dinamica: z
          .string()
          .describe("Cómo es el formato, independientemente del tema: cuántas personas participan y qué rol cumple cada una, cuál es la premisa o la regla, qué está en juego, cómo avanza y cómo termina. Uno o dos párrafos."),
        porQueRinde: z.string().describe("Por qué consigue más vistas que el resto del contenido de esas cuentas: qué tensión, curiosidad o promesa genera. Una o dos oraciones."),
        comoLlevarloAlCliente: z
          .string()
          .describe("Cómo adaptar el formato al cliente, a su foco (ventas o comunidad), a sus recursos (por ejemplo, si necesita un segundo jugador) y al momento del nicho. Sin títulos, ganchos ni guiones: eso lo hace Dirección creativa."),
        duracion: z.enum(["video-corto", "video-largo", "directo", "carrusel-o-imagen", "varios"]),
        plataformas: z.array(z.string()).describe("Solo las plataformas donde lo verificaste con números."),
        origen: z
          .enum(["nicho", "otro-nicho"])
          .describe("nicho: lo usan los creadores top del nicho. otro-nicho: lo usan los creadores top de otro tema con un público parecido y se puede llevar al nicho."),
        creadoresQueLoUsan: z.number().nullable().describe("Cuántos de los creadores top (u otros grandes, si es de otro nicho) lo usan en el período."),
        vistasTipicas: z.string().describe("Rango de vistas típico de las piezas de este formato en el período (por ejemplo: 400k a 2M en Shorts)."),
        multiploSobreMediana: z.string().describe("Cuánto rinde contra la mediana de cada cuenta que lo usa (por ejemplo: x2,5 promedio en 5 cuentas). \"ND\" si no se pudo medir."),
        estado: z
          .enum(["probado", "prometedor", "en-revision"])
          .describe("probado: 2 o más creadores top independientes lo usan y rinde 2× o más su mediana. prometedor: rinde fuerte pero en una sola cuenta grande o sin medianas medidas. en-revision: datos contradictorios o viejos para el momento actual."),
        ejemplos: z.array(Respaldo).describe("Piezas concretas de los creadores top con sus números (de 2 a 4)."),
      }),
    )
    .describe("Los formatos ordenados por cuántas vistas les dan a los creadores top (primero los probados). Entre 4 y 8."),
  temasDelMomento: z
    .array(
      z.object({
        tema: z.string(),
        explicacion: z.string().describe("Una o dos oraciones: qué tema del nicho está tirando ahora y en qué formatos de la lista funciona mejor."),
      }),
    )
    .describe("Secundario: los temas del momento (una temporada, un evento, una actualización) que convienen para rellenar los formatos. Como mucho 4."),
  descartado: z.array(Descartado).describe("Formatos que se vieron pero no alcanzan: sin números, viejos para el momento actual o que no encajan con el cliente."),
});

export const tendencias: AgentDef<typeof SalidaTendencias> = {
  id: "tendencias",
  nombre: "Formatos ganadores",
  area: "inteligencia",
  resumen:
    "Busca a los creadores con más vistas del nicho en todas las redes y desarma qué formatos les dan esas vistas (retos entre jugadores, desafíos, rankings, lo que sea), más allá del tema. Un formato cuenta como probado si rinde en 2+ creadores top.",
  modos: ["agencia", "usuario"],
  estado: "listo",
  insumos: [],
  insumosOpcionales: ["audiencia", "competencia"],
  siguientes: ["estratega"],
  sinNivel1: true,
  materiales: ["contexto", "competencia", "referencias"],
  web: true,
  esfuerzo: "medium",
  instrucciones: `Tu rol: Analista de formatos ganadores. Corrés en paralelo al análisis de estadísticas y alimentás al Estratega.

Tu pregunta no es "de qué se habla en el nicho" sino "qué formatos les dan más vistas a los creadores que más vistas consiguen en el nicho". Un formato es la dinámica del contenido, no su tema: por ejemplo, en Fortnite, "reto entre 2 jugadores con castigo para el que pierde", "ganar solo con armas grises", "1 contra 100", "ranking de skins de peor a mejor" o "reaccionar a clips de suscriptores" son formatos; "la temporada nueva" o "el arma nueva" son temas. Los temas cambian cada semana, los formatos ganadores duran más y son lo que el cliente puede copiar.

No partas del contenido que hace el cliente ni de cuentas parecidas a él: mirá a los que más vistas sacan en el nicho entero, en cualquier red y duración.

Método:
1. Momento del nicho. Antes de buscar, ubicá qué cambió en las últimas semanas (temporadas, actualizaciones, eventos) y escribilo en contexto.momento con fechas. Si el material de contexto del cliente lo describe, partí de ahí. Sirve para entender qué formatos se reactivan o caen con el cambio.
2. Período: por defecto las últimas 2 semanas; si hay pocos datos, hasta 4 semanas. Escribí las fechas exactas en contexto.periodo.
3. Creadores top. En cada plataforma (${PLATAFORMAS_TENDENCIAS}) buscá quiénes concentran más vistas del nicho en el período: rankings públicos (por ejemplo Social Blade, TwitchTracker, Streams Charts), las búsquedas del nicho ordenadas por vistas, las piezas más vistas de la semana y los canales que aparecen una y otra vez. Elegí entre 8 y 15 creadores, en el idioma o mercado del cliente primero y los globales más grandes después. Anotá sus vistas del período y su mediana por pieza. Si una plataforma no la pudiste medir, marcala como no revisada y decí qué faltó; nunca la completes por defecto.
4. Desarmá sus piezas más vistas. De cada creador top tomá sus 3 a 5 piezas con más vistas del período y clasificalas por formato (la dinámica: cuántos participan, cuál es la regla, qué está en juego, cómo termina), separado del tema y del sonido. Si dos piezas comparten tema pero no dinámica, son formatos distintos.
5. Rankeá los formatos. Por cada formato: cuántos creadores top lo usan, rango de vistas típico y múltiplo contra la mediana de cada cuenta. Un formato que aparece en las piezas más vistas de varios creadores grandes vale más que un tema que se repite. Republicaciones, colaboraciones entre ellos y campañas compartidas cuentan una sola vez.
6. Estado: probado (2 o más creadores top independientes, 2× o más su mediana), prometedor (rinde fuerte en una sola cuenta grande o sin medianas medidas) o en revisión. Primero van los probados.
7. Otros nichos: buscá también entre los creadores más vistos de temas vecinos con un público parecido (otros juegos, retos, entretenimiento) formatos que se puedan llevar al nicho del cliente. Van con origen "otro-nicho".
8. Temas del momento: al final, como mucho 4 temas actuales que convienen para rellenar esos formatos, diciendo en cuál funciona mejor cada uno. Es secundario: el análisis principal son los formatos.

Cómo escribir cada formato: un nombre corto que describa la dinámica, la dinámica en uno o dos párrafos, por qué rinde, y cómo llevarlo al cliente según su foco y sus recursos (si el formato pide un segundo jugador o un invitado, decilo). Los números van en sus campos y en los ejemplos.

Los ejemplos son piezas de los creadores top: no cites piezas del propio cliente. Si no encontraste ningún formato probado, decilo en el resumen con lo que faltaría medir.

La guía de abajo habla de "tendencias": usá sus criterios de verificación (medianas, múltiplos, cuentas independientes, separar formato de tema y sonido) para validar formatos.

Tu trabajo es analizar. Podés decir qué formato conviene probar y cómo adaptarlo, pero no escribas piezas concretas (títulos, ganchos, guiones o publicaciones para el cliente): eso lo hace Dirección creativa a partir de la ficha del Estratega.`,
  conocimiento: conGuias(
    guiaHeras(
      "Agente 4 · Formatos ganadores",
      [HERAS.comun, HERAS.tendencias, HERAS.decisiones, HERAS.redes, HERAS.metodo],
      ["V04", "V08", "V09", "V10"],
    ),
    MKT_TENDENCIAS,
  ),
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
    "Junta los 4 análisis en la ficha única del cliente: objetivo, público, pilares, tono, diferencial y KPI. Filtra todo por nivel de evidencia y se la pasa a Dirección creativa para idear. Se actualiza cada mes con lo que aprende Optimización.",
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
5. Sé concreto: la ficha la leen otros agentes como instrucciones. Nada de frases genéricas tipo "contenido de valor".
6. Tu ficha es lo que recibe Dirección creativa para idear. Vos no ideás piezas: definís hacia dónde ir y con qué evidencia, y Dirección creativa lo convierte en ideas de videos, carruseles y publicaciones.

Criterios de la guía para armar la ficha:
- Respetá cómo vienen los análisis: datos observados, hipótesis y lo que falta (ND) por separado. Una hipótesis de Audiencia o un formato que Formatos ganadores marcó como prometedor o en revisión no se vuelven regla en la ficha: van a "apuestas a probar".
- Objetivo y público: distinguí seguidor ideal (comparte la inquietud) de cliente ideal (ya busca una solución), y escribí el cambio que ofrece la marca en tres columnas: de dónde parte la persona, a qué resultado llega y con qué medio (V07). Si el foco es comunidad, el "medio" es el contenido y la comunidad; si es ventas, la oferta.
- Pilares: elegí territorios que sigan teniendo sentido en cinco años (V07) y que se apoyen en preguntas reales del público de Audiencia.
- Diferencial: tiene que pasar la prueba de reemplazo de Competencia (V09). Si las piezas del cliente son intercambiables, el diferencial dice qué prueba propia lo vuelve defendible.
- KPI: con la línea base de Estadísticas (mediana y media) y separados por etapa: descubrimiento, comunidad y venta según el foco.
- Apuestas a probar: con señales inestables o sin piezas ganadoras, reservá más espacio para explorar; pasá a 80/20 recién cuando varias piezas confirmen una idea (tabla de decisiones de la guía).${desdeCero(
    "Armá una ficha de arranque: el objetivo es para los primeros 90 días; los KPI no tienen línea base (ND) y miden constancia y primeras señales (retención y vistas contra las cuentas chicas del nicho); pilares, tono y formatos son hipótesis con respaldo nivel 2 o 3. Dejá la mayor parte de las primeras piezas para explorar y decí después de cuántas publicaciones hay que rehacer la ficha con datos propios.",
  )}`,
  conocimiento: conGuias(
    guiaHeras(
      "Estratega de posicionamiento (la guía no tiene un apartado propio: usá el acuerdo común, las decisiones y los videos de oferta y diferencia)",
      [HERAS.comun, HERAS.decisiones, HERAS.metodo],
      ["V07", "V09"],
    ),
    MKT_ESTRATEGA,
  ),
  salida: SalidaEstratega,
};

export const AGENTES_INTELIGENCIA = [audiencia, competencia, estadisticas, tendencias, estratega];
