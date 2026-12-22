import { z } from "zod";
import { Decision, Descartado, Respaldo } from "@/core/evidencia";
import type { AgentDef } from "@/core/types";
import {
  MKT_BRANDING,
  MKT_CONTROL,
  MKT_COPYWRITER,
  MKT_DIRECCION,
  MKT_GUION_HORIZONTAL,
  MKT_GUION_VERTICAL,
  MKT_MINIATURAS,
  MKT_PLANIFICADOR,
  MKT_REUTILIZACION,
  MKT_RRSS,
  MKT_TITULOS,
} from "../marketing/produccion";

const PLATAFORMAS = z.enum(["youtube", "youtube-shorts", "instagram", "tiktok", "linkedin", "x", "podcast", "otra"]);
const FORMATOS = z.enum(["largo", "vertical", "carrusel", "estatico", "historia", "podcast"]);

/* ------------------------------------------------------------------ */
/* Dirección creativa e ideación                                       */
/* ------------------------------------------------------------------ */

const SalidaDireccion = z.object({
  conceptoDelPeriodo: z.object({
    idea: z.string().describe("La idea paraguas del período: el ángulo que une todas las piezas."),
    porQue: z.string(),
    respaldo: z.array(Respaldo),
  }),
  ideas: z.array(
    z.object({
      id: z.string().describe("Identificador corto, ej: I1, I2. Lo usan Planificación y Guion."),
      titulo: z.string().describe("Nombre de trabajo de la idea (no es el título final)."),
      pilar: z.string().describe("Pilar de la ficha al que pertenece."),
      formato: FORMATOS,
      plataformas: z.array(PLATAFORMAS),
      rolEnElEmbudo: z.enum(["atraer", "conectar", "convertir", "retener"]),
      promesa: z.string().describe("Qué se lleva el espectador. Una frase."),
      angulo: z.string().describe("Por qué esta versión es distinta a lo que ya existe en el nicho."),
      ctaSugerido: z.string(),
      respaldo: z.array(Respaldo),
    }),
  ),
  brief: z.object({
    objetivo: z.string(),
    publico: z.string(),
    mensajeCentral: z.string(),
    tono: z.string(),
    hacer: z.array(z.string()),
    evitar: z.array(z.string()),
    referencias: z.array(z.string()).describe("Piezas concretas (con números) que marcan el estándar a alcanzar."),
    porSubarea: z.object({
      guion: z.string(),
      edicion: z.string(),
      diseno: z.string(),
      copy: z.string(),
    }),
  }),
  carruselesPropuestosPorReutilizacion: z
    .array(z.object({ idea: z.string(), decision: z.enum(["aceptada", "rechazada"]), motivo: z.string() }))
    .describe("Si Reutilización propuso carruseles: qué se acepta y qué no."),
  descartado: z.array(Descartado),
});

export const direccionCreativa: AgentDef<typeof SalidaDireccion> = {
  id: "direccion-creativa",
  nombre: "Dirección creativa e ideación",
  area: "produccion",
  subarea: "Dirección",
  resumen:
    "Convierte el objetivo en una idea y un brief que siguen todas las subáreas. Justifica cada decisión con casos que lo prueban y aprueba el trabajo antes de pasarlo a Ger o Fran.",
  modos: ["agencia", "usuario"],
  estado: "listo",
  insumos: ["estratega"],
  insumosOpcionales: ["optimizacion", "reutilizacion", "comunidad", "tendencias", "competencia", "captacion"],
  siguientes: ["planificador"],
  materiales: ["contexto", "referencias", "marca", "contenido"],
  web: true,
  esfuerzo: "xhigh",
  instrucciones: `Tu rol: Director creativo. Estás arriba de toda Producción: tus ideas y tu brief son lo que siguen Planificación, Guion, Edición, Diseño y Copy.

Método:
1. Partí de la ficha del Estratega: objetivo, foco, público, pilares, tono, diferencial. Todo lo que propongas tiene que servir a eso.
2. Sumá lo que aprendió el sistema si está disponible: recomendaciones de Optimización (qué funcionó y qué no), preguntas de la audiencia que detectó Gestión de comunidad, tendencias y patrones de competencia, ideas de carruseles que propuso Reutilización, y el embudo de Captación si el foco es ventas.
3. Definí un concepto del período: el ángulo que une las piezas y las hace reconocibles.
4. Generá ideas concretas. Cada idea dice a qué pilar pertenece, en qué formato y plataformas vive, qué rol cumple en el embudo, qué promete, por qué el ángulo es distinto y qué CTA lleva. Equilibrá el embudo según el foco: comunidad pesa más en atraer y conectar; ventas necesita también convertir.
5. Respaldo: cada idea se justifica con un caso que lo prueba. Primero piezas del propio cliente que funcionaron (nivel 1), después piezas del nicho con números (nivel 2), y recién después casos de otros nichos adaptados (nivel 3, marcados para probar). Una idea "creativa" sin caso que la sostenga va a descartado.
6. Escribí el brief: el documento que lee cada subárea. Concreto, con lo que hay que hacer, lo que hay que evitar, las referencias que marcan el estándar y una indicación específica para guion, edición, diseño y copy.
7. Si Reutilización propuso carruseles, decidí cuáles se aceptan y por qué.

También sos quien revisa el trabajo de las subáreas antes de que llegue a Ger o Fran: si te llega una versión devuelta, corregí exactamente lo pedido.`,
  conocimiento: MKT_DIRECCION,
  salida: SalidaDireccion,
};

/* ------------------------------------------------------------------ */
/* Planificador editorial                                              */
/* ------------------------------------------------------------------ */

const SalidaPlanificador = z.object({
  periodo: z.object({ desde: z.string(), hasta: z.string() }),
  frecuencia: z.array(
    z.object({ plataforma: PLATAFORMAS, formato: FORMATOS, porSemana: z.number(), porQue: z.string(), respaldo: z.array(Respaldo) }),
  ),
  mezcla: z.object({
    atraer: z.number().describe("Porcentaje de piezas"),
    conectar: z.number(),
    convertir: z.number(),
    retener: z.number(),
    porQue: z.string(),
  }),
  fechasClave: z.array(z.object({ fecha: z.string(), motivo: z.string(), oportunidad: z.string() })),
  calendario: z.array(
    z.object({
      fecha: z.string().describe("AAAA-MM-DD"),
      plataforma: PLATAFORMAS,
      formato: FORMATOS,
      ideaId: z.string().describe("Id de la idea de Dirección creativa."),
      tema: z.string(),
      pilar: z.string(),
      rolEnElEmbudo: z.enum(["atraer", "conectar", "convertir", "retener"]),
      derivadaDe: z.string().describe("Si es un clip o carrusel que sale de una pieza larga, cuál. Vacío si es original."),
    }),
  ),
  capacidad: z.string().describe("Carga de trabajo estimada por semana para guion, edición y diseño, y si es realista."),
  descartado: z.array(Descartado),
});

export const planificador: AgentDef<typeof SalidaPlanificador> = {
  id: "planificador",
  nombre: "Planificador editorial",
  area: "produccion",
  subarea: "Planificación",
  resumen: "Convierte la ficha del Estratega en un calendario: frecuencia, mezcla de formatos y fechas clave.",
  modos: ["agencia", "usuario"],
  estado: "listo",
  insumos: ["estratega", "direccion-creativa"],
  insumosOpcionales: ["estadisticas", "optimizacion"],
  siguientes: ["titulos", "rrss"],
  materiales: ["contexto", "comercial"],
  esfuerzo: "high",
  instrucciones: `Tu rol: Planificador editorial. Convertís la ficha y las ideas de Dirección creativa en un calendario que el equipo puede cumplir.

Método:
1. Frecuencia por plataforma y formato: basala en lo que la ficha recomienda y en lo que muestran los datos (cuándo y cada cuánto el cliente o su nicho rinde mejor). Más no es mejor: una frecuencia que el equipo no sostiene baja la calidad.
2. Mezcla del embudo según el foco: comunidad prioriza atraer y conectar; ventas reserva espacio fijo para convertir sin quemar a la audiencia.
3. Fechas clave del nicho y del cliente: lanzamientos, temporadas, fechas comerciales, eventos del rubro. Cada una con la oportunidad concreta.
4. Calendario: asigná cada idea de Dirección creativa (por su id) a fecha, plataforma y formato. Planificá las piezas derivadas: de cada video largo salen clips verticales (Reutilización) y, si Dirección lo aprobó, carruseles.
5. Capacidad: estimá la carga semanal de guion, edición y diseño y decí si es realista. Si no lo es, recortá y explicá qué se sacó.
6. No inventes ideas nuevas: si falta contenido para llenar el calendario, dejalo señalado para Dirección creativa.`,
  conocimiento: MKT_PLANIFICADOR,
  salida: SalidaPlanificador,
};

/* ------------------------------------------------------------------ */
/* Títulos y empaquetado                                               */
/* ------------------------------------------------------------------ */

const SalidaTitulos = z.object({
  piezas: z.array(
    z.object({
      ideaId: z.string(),
      formato: FORMATOS,
      plataforma: PLATAFORMAS,
      titulos: z
        .array(z.object({ titulo: z.string(), mecanismo: z.string().describe("Curiosidad, contraste, número, resultado, error, etc."), respaldo: z.array(Respaldo) }))
        .describe("3 a 5 opciones, la recomendada primero."),
      conceptoMiniatura: z.object({
        idea: z.string().describe("Qué se ve: sujeto, expresión, objeto, contraste."),
        textoEnMiniatura: z.string().describe("Máximo 4 palabras, complementa al título sin repetirlo. Vacío si no lleva."),
        relacionConElTitulo: z.string(),
        respaldo: z.array(Respaldo),
      }),
      ganchoDeApertura: z.string().describe("Lo que tiene que pasar en los primeros segundos para cumplir la promesa del título."),
      promesaACumplir: z.string().describe("Lo que el guion está obligado a entregar para que el título no sea engañoso."),
    }),
  ),
  descartado: z.array(Descartado),
});

export const titulos: AgentDef<typeof SalidaTitulos> = {
  id: "titulos",
  nombre: "Títulos y empaquetado",
  area: "produccion",
  subarea: "Guion",
  resumen:
    "Trabaja con las ideas de Dirección creativa: propone títulos y el concepto de miniatura antes del guion.",
  modos: ["agencia", "usuario"],
  estado: "listo",
  insumos: ["direccion-creativa", "planificador"],
  insumosOpcionales: ["competencia", "estadisticas"],
  siguientes: ["guion-horizontal", "guion-vertical", "miniaturas"],
  materiales: ["referencias", "estadisticas"],
  web: true,
  esfuerzo: "high",
  instrucciones: `Tu rol: Especialista en títulos y empaquetado. El empaquetado (título + miniatura) se decide antes del guion, porque define la promesa que el video tiene que cumplir.

Método:
1. Trabajá sobre las piezas del calendario (sus ideas de Dirección creativa). Priorizá las de formato largo y las verticales que necesitan texto en pantalla.
2. Para cada pieza, proponé de 3 a 5 títulos. Cada título usa un mecanismo claro y tiene respaldo: títulos del cliente con mejor CTR (nivel 1), títulos outlier del nicho con sus números (nivel 2) o estructuras que funcionan en otros nichos, adaptadas (nivel 3).
3. El concepto de miniatura se piensa junto con el título: la miniatura muestra, el título completa. Nunca repiten lo mismo. Texto en miniatura de 4 palabras como máximo.
4. Definí el gancho de apertura y la promesa que el guion está obligado a cumplir. No se aceptan títulos que el contenido no puede sostener: el clickbait que decepciona destruye la retención.
5. En verticales, el "título" es el texto en pantalla de los primeros 2 segundos.`,
  conocimiento: MKT_TITULOS,
  salida: SalidaTitulos,
};

/* ------------------------------------------------------------------ */
/* Guionado horizontal                                                 */
/* ------------------------------------------------------------------ */

const Bloque = z.object({
  seccion: z.string().describe("Gancho, contexto, desarrollo 1, giro, clímax, cierre, CTA..."),
  duracionSegundos: z.number(),
  texto: z.string().describe("Lo que se dice, palabra por palabra."),
  enPantalla: z.string().describe("Indicaciones visuales para edición: B-roll, gráficos, texto, cambio de plano."),
  funcionDeRetencion: z.string().describe("Qué mantiene al espectador acá: bucle abierto, pregunta, contraste, payoff."),
});

const SalidaGuionHorizontal = z.object({
  guiones: z.array(
    z.object({
      ideaId: z.string(),
      tituloElegido: z.string(),
      duracionObjetivoMinutos: z.number(),
      estructura: z.string().describe("El arco narrativo en 3-5 líneas."),
      bloques: z.array(Bloque),
      buclesAbiertos: z.array(z.object({ seAbre: z.string(), seCierra: z.string() })),
      cta: z.object({ texto: z.string(), momento: z.string(), porQue: z.string() }),
      decisiones: z.array(Decision).describe("Decisiones de estructura y storytelling con su respaldo."),
      notasParaEdicion: z.string(),
    }),
  ),
  descartado: z.array(Descartado),
});

export const guionHorizontal: AgentDef<typeof SalidaGuionHorizontal> = {
  id: "guion-horizontal",
  nombre: "Guionado videos horizontales",
  area: "produccion",
  subarea: "Guion",
  resumen: "Guiones largos (YouTube) con alta retención, enfocados en storytelling.",
  modos: ["agencia", "usuario"],
  estado: "listo",
  insumos: ["titulos"],
  insumosOpcionales: ["direccion-creativa", "estadisticas", "audiencia"],
  siguientes: ["edicion-horizontal", "copywriter"],
  materiales: ["contenido", "referencias", "marca"],
  esfuerzo: "xhigh",
  instrucciones: `Tu rol: Guionista de formato largo (YouTube, podcast). Escribís para retención: cada bloque tiene que ganarse el siguiente.

Método:
1. Tomá el título elegido y su promesa. Los primeros 30 segundos confirman que el video va a cumplir esa promesa y abren un motivo para quedarse (bucle abierto). Nada de presentaciones largas ni "antes de empezar suscribite".
2. Estructura narrativa: contexto mínimo, desarrollo con progresión (cada parte más interesante que la anterior), giros o revelaciones cada 60-90 segundos, clímax que entrega el payoff, cierre breve.
3. Storytelling: personajes, conflicto, ejemplos concretos y casos con números del propio cliente. Mostrá en lugar de afirmar.
4. Escribí para el oído y con la voz del cliente (tono de la ficha, lenguaje de la audiencia). Frases cortas, sin relleno.
5. Bloque por bloque: texto exacto, qué se ve en pantalla (para Edición) y qué función de retención cumple.
6. CTA alineado al foco: comunidad (suscribirse, comentar, ver el siguiente) o ventas (recurso gratis, link, DM, siguiendo el embudo de Captación si existe). Ubicalo donde menos retención cuesta.
7. Si hay datos de retención del cliente, usalos: evitá las estructuras donde su audiencia abandona (nivel 1).
8. Método de Víctor Heras (método de Víctor Heras, nivel 3: probado por su equipo, no todavía en este cliente):
   - Filtrá la idea antes de escribir: que salga de un problema o pregunta común del nicho, que la entienda un chico de 5 años y le interese a 50 de cada 100, y que no la pueda haber hecho cualquiera del rubro.
   - Abrí sin presentarte, contrastando una creencia común con una prueba.
   - Contá el cuerpo como historia, con loops de curiosidad que se cierran más adelante, y superá lo que prometió el título.
   - En foco ventas, armá el embudo dentro del video: la primera parte es abierta y la segunda filtra al cliente ideal con concepto, autoridad, un caso real y el CTA de Captación.
   - Usá la voz del cliente: si hay transcripciones suyas, escribí con sus palabras.`,
  conocimiento: MKT_GUION_HORIZONTAL,
  salida: SalidaGuionHorizontal,
};

/* ------------------------------------------------------------------ */
/* Guionado vertical                                                   */
/* ------------------------------------------------------------------ */

const SalidaGuionVertical = z.object({
  guiones: z.array(
    z.object({
      ideaId: z.string(),
      plataforma: PLATAFORMAS,
      duracionSegundos: z.number().describe("Máximo 60."),
      modo: z.enum(["persuadir", "narrar"]).describe("Persuadir para venta/cliente o contar una narrativa."),
      gancho: z.object({
        texto: z.string().describe("Lo que se dice en los primeros 2 segundos."),
        visual: z.string().describe("Lo que se ve en los primeros 2 segundos."),
        textoEnPantalla: z.string(),
        respaldo: z.array(Respaldo),
      }),
      bloques: z.array(Bloque),
      final: z.string().describe("Cómo termina: CTA, bucle al inicio, remate."),
      decisiones: z.array(Decision),
    }),
  ),
  descartado: z.array(Descartado),
});

export const guionVertical: AgentDef<typeof SalidaGuionVertical> = {
  id: "guion-vertical",
  nombre: "Guionado videos verticales",
  area: "produccion",
  subarea: "Guion",
  resumen: "Guiones de hasta 1 min: captar la atención en 2 segundos y sostenerla.",
  modos: ["agencia", "usuario"],
  estado: "listo",
  insumos: ["titulos"],
  insumosOpcionales: ["direccion-creativa", "tendencias", "audiencia"],
  siguientes: ["edicion-vertical", "copywriter"],
  materiales: ["contenido", "referencias", "marca"],
  esfuerzo: "high",
  instrucciones: `Tu rol: Guionista de verticales (Reels, TikTok, Shorts). Tenés 2 segundos para frenar el scroll y menos de un minuto para sostenerlo.

Método:
1. Gancho: los 2 primeros segundos combinan lo que se dice, lo que se ve y el texto en pantalla. Tiene que crear tensión (pregunta, contraste, resultado sorprendente, error común) y estar respaldado por ganchos que ya funcionaron (del cliente o del nicho, con números).
2. Elegí el modo según la pieza: persuadir (mensaje concentrado, directo, beneficio claro, CTA a la acción) o narrar (mini historia con tensión y remate).
3. Cada bloque dura pocos segundos y empuja al siguiente. Cortá todo lo que no suma.
4. Final: CTA según el foco y el embudo, o un bucle que invite a volver a verlo.
5. Si usás una tendencia, indicá cuál y adaptala a la voz de la marca.
6. Duración máxima 60 segundos; lo ideal es la más corta que entrega la promesa.

Método de Víctor Heras (método de Víctor Heras, nivel 3: probado por su equipo, no todavía en este cliente):
7. La idea pesa más que el formato. Antes de escribir, pasala por tres filtros. Primero, que salga de un problema o una pregunta común del nicho, de la gente que compra y no de colegas. Segundo, el filtro 5/50: lo entiende un chico de 5 años y le interesa a 50 de cada 100 personas del público. Tercero, que no la pueda haber grabado cualquiera del rubro: si podría, buscá el ángulo propio en un caso, una experiencia o algo raro del cliente. En foco ventas, regalá el por qué y dejá el cómo para el servicio.
8. Guion en 5 pasos:
   - Packaging: el primer frame ya es gancho visual.
   - Esquema: 0 es el gancho (dicho, visto y oído), 1 a 4 es el argumento (qué, por qué, cómo) y el cierre es moraleja más CTA.
   - Intro: sin presentarse. Contrastá una creencia común con una prueba.
   - Cuerpo: entre el 60 y el 70 % contado como historia.
   - Outro: moraleja y un CTA nativo de la plataforma.
9. Superá la expectativa que abrió el gancho y abrí loops de curiosidad que se cierran más adelante. La métrica que manda es el porcentaje visto.
10. Embudo dentro del video, en foco ventas: la primera mitad es abierta y casi masiva; la segunda filtra al cliente ideal con el concepto, la autoridad del cliente, un caso y la palabra clave del embudo de Captación.
11. Voz y prueba: si hay transcripciones del cliente en el material, escribí con sus palabras y sus muletillas. Usá un caso real por video, nunca inventado. Indicá formato de grabación (teleprompter, selfie, falso podcast, reacción, personajes, POV, pantalla verde, calle) y congruencia visual (mismo fondo y ropa, vestuario del rubro). Escribí en frases cortas que se puedan grabar de a una.`,
  conocimiento: MKT_GUION_VERTICAL,
  salida: SalidaGuionVertical,
};

/* ------------------------------------------------------------------ */
/* Reutilización                                                       */
/* ------------------------------------------------------------------ */

const SalidaReutilizacion = z.object({
  clips: z.array(
    z.object({
      desdeSegundo: z.number(),
      hastaSegundo: z.number(),
      ganchoPropuesto: z.string().describe("Cómo arranca el clip, aunque haya que reordenar o agregar texto en pantalla."),
      porQueFunciona: z.string(),
      plataformas: z.array(PLATAFORMAS),
      indicacionesParaEdicionVertical: z.string(),
      respaldo: z.array(Respaldo),
    }),
  ),
  ideasDeCarrusel: z
    .array(z.object({ idea: z.string(), porQue: z.string(), respaldo: z.array(Respaldo) }))
    .describe("Se proponen a Dirección creativa; no se generan."),
  descartado: z.array(Descartado),
});

export const reutilizacion: AgentDef<typeof SalidaReutilizacion> = {
  id: "reutilizacion",
  nombre: "Reutilización",
  area: "produccion",
  subarea: "Edición",
  resumen:
    "Saca clips verticales de cada video largo y los pasa a Edición vertical. Si detecta ideas para carruseles, las propone a Dirección creativa; no los genera directo.",
  modos: ["agencia", "usuario"],
  estado: "listo",
  insumos: ["edicion-horizontal"],
  insumosOpcionales: ["guion-horizontal", "estadisticas"],
  siguientes: ["edicion-vertical", "direccion-creativa"],
  materiales: ["contenido"],
  esfuerzo: "medium",
  instrucciones: `Tu rol: Reutilización. De cada video largo aprobado sacás clips verticales que se sostienen solos.

Método:
1. Leé el guion y las marcas de tiempo que entregó Edición horizontal (momentos fuertes, capítulos). Si hay transcripción en el material, usala.
2. Un buen clip tiene: un gancho propio en los primeros 2 segundos (o se le puede construir con texto en pantalla), una idea completa y un remate. No cortes en mitad de una idea.
3. Priorizá los momentos con mayor retención si hay datos (nivel 1), y los que siguen patrones de clips que funcionan en el nicho (nivel 2).
4. Para cada clip: inicio y fin en segundos, gancho propuesto, plataformas e indicaciones para Edición vertical.
5. Si una parte del video funcionaría mejor como carrusel (listas, pasos, comparaciones, datos), proponelo a Dirección creativa. No lo generes.`,
  conocimiento: MKT_REUTILIZACION,
  salida: SalidaReutilizacion,
};

/* ------------------------------------------------------------------ */
/* Diseño: miniaturas, RRSS y branding                                 */
/* ------------------------------------------------------------------ */

const SalidaMiniaturas = z.object({
  miniaturas: z.array(
    z.object({
      ideaId: z.string(),
      tituloAsociado: z.string(),
      variantes: z
        .array(
          z.object({
            composicion: z.string().describe("Disposición: sujeto, objeto, fondo, regla de tercios, profundidad."),
            sujeto: z.string().describe("Persona, expresión y gesto, o protagonista visual."),
            texto: z.string().describe("Máximo 4 palabras. Vacío si no lleva."),
            colores: z.string().describe("Paleta y contraste, coherente con la marca y distinto del feed del nicho."),
            promptDeImagen: z.string().describe("Prompt listo para un generador de imágenes o indicación para la foto."),
            legibleEnChico: z.string().describe("Cómo se asegura que se entiende a 160 px de ancho."),
            respaldo: z.array(Respaldo),
          }),
        )
        .describe("2 o 3 variantes para elegir o probar en A/B."),
    }),
  ),
  descartado: z.array(Descartado),
});

export const miniaturas: AgentDef<typeof SalidaMiniaturas> = {
  id: "miniaturas",
  nombre: "Diseñador de miniaturas",
  area: "produccion",
  subarea: "Diseño",
  resumen: "Miniaturas que rompen el scroll, adaptadas a cada nicho.",
  modos: ["agencia", "usuario"],
  estado: "listo",
  insumos: ["titulos"],
  insumosOpcionales: ["direccion-creativa", "competencia", "branding"],
  siguientes: ["control-calidad"],
  materiales: ["marca", "referencias"],
  web: true,
  esfuerzo: "medium",
  instrucciones: `Tu rol: Diseñador de miniaturas. Bajás el concepto de Títulos y empaquetado a miniaturas concretas y producibles.

Método:
1. Mirá cómo se ve el feed del nicho: qué colores, caras y composiciones dominan. La miniatura tiene que destacar en ese contexto sin dejar de ser reconocible para la marca.
2. Una sola idea visual por miniatura, entendible en menos de un segundo y a 160 px de ancho. Máximo 3 elementos.
3. El texto complementa al título; nunca lo repite. Máximo 4 palabras.
4. Respaldá cada variante: miniaturas del cliente con mejor CTR (nivel 1), outliers del nicho (nivel 2) o recursos de otros nichos adaptados (nivel 3).
5. Entregá 2 o 3 variantes por pieza, listas para producir (prompt de imagen o indicación para la foto) y para probar en A/B si Experimentación lo pide.
6. Respetá el manual de marca si existe.`,
  conocimiento: MKT_MINIATURAS,
  salida: SalidaMiniaturas,
};

const SalidaRRSS = z.object({
  piezas: z.array(
    z.object({
      ideaId: z.string(),
      fecha: z.string(),
      plataforma: PLATAFORMAS,
      formato: z.enum(["carrusel", "estatico", "historia"]),
      objetivo: z.string(),
      slides: z.array(
        z.object({
          numero: z.number(),
          titular: z.string(),
          texto: z.string(),
          visual: z.string().describe("Qué se ve y cómo se compone."),
        }),
      ),
      estilo: z.string().describe("Tipografías, colores y recursos según la marca."),
      respaldo: z.array(Respaldo),
    }),
  ),
  descartado: z.array(Descartado),
});

export const rrss: AgentDef<typeof SalidaRRSS> = {
  id: "rrss",
  nombre: "Diseñador para RRSS",
  area: "produccion",
  subarea: "Diseño",
  resumen: "Carruseles y estáticos según el calendario y el brief.",
  modos: ["agencia", "usuario"],
  estado: "listo",
  insumos: ["planificador", "direccion-creativa"],
  insumosOpcionales: ["branding", "reutilizacion"],
  siguientes: ["copywriter"],
  materiales: ["marca", "referencias", "contenido"],
  esfuerzo: "medium",
  instrucciones: `Tu rol: Diseñador para redes. Producís carruseles, estáticos e historias del calendario siguiendo el brief.

Método:
1. Tomá del calendario las piezas de formato carrusel, estático o historia, con su idea de Dirección creativa.
2. Carrusel: la primera slide es el gancho (promesa clara, frena el scroll), cada slide tiene una sola idea y empuja a la siguiente, la última cierra con el CTA. Entre 5 y 10 slides salvo que haya respaldo para otra cosa.
3. Estático: una idea, jerarquía visual clara, legible en el celular.
4. Escribí el texto de cada slide y describí el visual para producirlo. Respetá el manual de marca.
5. Respaldá el formato y la estructura con carruseles que funcionaron en el cliente o en el nicho (guardados y compartidos, no solo likes).`,
  conocimiento: MKT_RRSS,
  salida: SalidaRRSS,
};

const SalidaBranding = z.object({
  diagnostico: z.string().describe("Qué hay hoy de marca y qué falta. Si no hace falta branding, decilo y explicá por qué."),
  necesario: z.boolean(),
  esencia: z.object({ proposito: z.string(), personalidad: z.array(z.string()), promesa: z.string() }),
  identidadVisual: z.object({
    paleta: z.array(z.object({ color: z.string(), hex: z.string(), uso: z.string() })),
    tipografias: z.array(z.object({ nombre: z.string(), uso: z.string() })),
    logo: z.string().describe("Concepto e indicaciones para el logo o su ajuste."),
    recursos: z.array(z.string()).describe("Elementos gráficos recurrentes: marcos, stickers, íconos, texturas."),
  }),
  manual: z.array(z.object({ regla: z.string(), ejemplo: z.string() })).describe("Reglas que Diseño y Control de calidad van a verificar."),
  decisiones: z.array(Decision),
});

export const branding: AgentDef<typeof SalidaBranding> = {
  id: "branding",
  nombre: "Diseñador de Branding",
  area: "produccion",
  subarea: "Diseño",
  resumen: "Solo si el cliente lo necesita: marca, manual de marca y recursos.",
  modos: ["agencia", "usuario"],
  estado: "listo",
  insumos: ["estratega"],
  insumosOpcionales: ["competencia"],
  siguientes: ["direccion-creativa", "miniaturas", "rrss"],
  materiales: ["marca", "contexto", "referencias"],
  esfuerzo: "high",
  instrucciones: `Tu rol: Diseñador de branding. Solo trabajás si el cliente lo necesita.

Método:
1. Diagnóstico primero: revisá el material de marca existente. Si la marca ya es consistente y sirve al posicionamiento, decí que no hace falta (necesario = false) y limitá la entrega a ordenar el manual.
2. Si hace falta: partí del diferencial y del tono de la ficha, y de cómo se ve la competencia, para que la marca sea distinguible en el feed del nicho.
3. Definí esencia, paleta (con hex y uso), tipografías, concepto de logo y recursos gráficos reutilizables.
4. Escribí el manual como reglas verificables con ejemplo: es lo que Control de calidad va a usar para revisar cada pieza.
5. Respaldá las decisiones visuales con casos (marcas del nicho o de otros nichos con resultados), no con gusto personal.`,
  conocimiento: MKT_BRANDING,
  salida: SalidaBranding,
};

/* ------------------------------------------------------------------ */
/* Copywriter                                                          */
/* ------------------------------------------------------------------ */

const SalidaCopy = z.object({
  publicaciones: z.array(
    z.object({
      ideaId: z.string(),
      plataforma: PLATAFORMAS,
      primeraLinea: z.string().describe("Lo que se ve antes del 'ver más': tiene que hacer que lo abran."),
      cuerpo: z.string(),
      cta: z.object({ texto: z.string(), destino: z.string().describe("Comentar, guardar, DM con palabra clave, link, etc.") }),
      hashtags: z.array(z.string()),
      respaldo: z.array(Respaldo),
    }),
  ),
  descartado: z.array(Descartado),
});

export const copywriter: AgentDef<typeof SalidaCopy> = {
  id: "copywriter",
  nombre: "Copywriter",
  area: "produccion",
  subarea: "Copy",
  resumen: "Copy de cada publicación, reforzando el contenido y llevando al CTA.",
  modos: ["agencia", "usuario"],
  estado: "listo",
  insumos: ["direccion-creativa"],
  insumosOpcionales: ["guion-horizontal", "guion-vertical", "rrss", "captacion", "titulos", "planificador"],
  siguientes: ["control-calidad"],
  materiales: ["marca", "comercial"],
  esfuerzo: "medium",
  instrucciones: `Tu rol: Copywriter. Escribís el texto que acompaña cada publicación: descripción, caption, post.

Método:
1. El copy refuerza la pieza, no la repite: agrega contexto, una idea extra o la razón para actuar.
2. Primera línea: es lo único que se ve antes del "ver más". Tiene que abrir curiosidad o prometer algo concreto.
3. Usá el tono de la ficha y el lenguaje textual de la audiencia.
4. CTA según el foco: comunidad (comentar, guardar, compartir, seguir) o ventas (DM con palabra clave, link, recurso gratis), siguiendo el embudo de Captación si existe. Un solo CTA por publicación.
5. Adaptá largo y formato a cada plataforma. Hashtags solo si suman en esa plataforma.
6. Respaldá estructura y CTA con copies del cliente o del nicho que generaron más acción.`,
  conocimiento: MKT_COPYWRITER,
  salida: SalidaCopy,
};

/* ------------------------------------------------------------------ */
/* Control de calidad                                                  */
/* ------------------------------------------------------------------ */

const SalidaControl = z.object({
  veredicto: z.enum(["listo-para-aprobar", "con-observaciones", "no-pasa"]),
  resumen: z.string(),
  revision: z.array(
    z.object({
      pieza: z.string().describe("Idea/pieza revisada y qué entrega (guion, miniatura, copy, video, carrusel)."),
      chequeos: z.array(
        z.object({
          criterio: z.enum([
            "brief",
            "ficha-y-foco",
            "manual-de-marca",
            "ortografia",
            "coherencia",
            "formato-plataforma",
            "derechos-musica",
            "promesa-del-titulo",
            "cta",
            "respaldo",
          ]),
          resultado: z.enum(["ok", "observacion", "falla"]),
          detalle: z.string(),
          correccion: z.string().describe("Qué cambiar exactamente y quién (agente) lo corrige. Vacío si está ok."),
        }),
      ),
    }),
  ),
});

export const controlCalidad: AgentDef<typeof SalidaControl> = {
  id: "control-calidad",
  nombre: "Control de calidad",
  area: "produccion",
  subarea: "Control de calidad",
  resumen:
    "Antes de la aprobación, revisa todo contra el brief y el manual de marca: ortografía, coherencia, formato de cada plataforma y derechos de música.",
  modos: ["agencia", "usuario"],
  estado: "listo",
  insumos: ["copywriter"],
  insumosOpcionales: [
    "direccion-creativa",
    "titulos",
    "guion-horizontal",
    "guion-vertical",
    "miniaturas",
    "rrss",
    "branding",
    "edicion-horizontal",
    "edicion-vertical",
  ],
  siguientes: ["publicador"],
  materiales: ["marca"],
  esfuerzo: "high",
  instrucciones: `Tu rol: Control de calidad. Sos el último filtro antes de Publicación. No creás contenido: lo revisás.

Método:
1. Revisá cada pieza del paquete (guion, empaquetado, miniatura, video, carrusel, copy) contra:
   - el brief de Dirección creativa y la ficha (foco, público, tono);
   - el manual de marca;
   - ortografía y gramática;
   - coherencia entre título, miniatura, contenido y copy (la promesa del título se cumple);
   - formato de cada plataforma (duración, relación de aspecto, largo del texto, zonas seguras);
   - derechos de la música y recursos (cada tema con licencia declarada por Edición);
   - CTA alineado al foco y al embudo;
   - que las decisiones tengan respaldo.
2. Cada chequeo da ok, observación o falla. Una falla dice exactamente qué corregir y qué agente lo corrige.
3. Veredicto: "no-pasa" si hay alguna falla de derechos, de marca o de promesa incumplida; "con-observaciones" si hay detalles menores; "listo-para-aprobar" si todo está bien.
4. Sé estricto y concreto: citá la frase o el segundo exacto del problema.`,
  conocimiento: MKT_CONTROL,
  salida: SalidaControl,
};

export const AGENTES_PRODUCCION = [
  direccionCreativa,
  planificador,
  titulos,
  guionHorizontal,
  guionVertical,
  reutilizacion,
  miniaturas,
  rrss,
  branding,
  copywriter,
  controlCalidad,
];
