/**
 * PLAN DE EDICIÓN
 *
 * Es lo que escribe el agente (vertical u horizontal) después de analizar el material, y lo
 * único que el puente necesita para armar el borrador, el proyecto de Premiere y la entrega.
 *
 * Tiempos:
 *  - `entrada` / `salida` son segundos DENTRO del archivo fuente.
 *  - `enLinea` / `desde` / `hasta` son segundos en la LÍNEA DE TIEMPO final.
 *  - La pista principal se arma pegando los `segmentos` en orden; su posición en la línea de
 *    tiempo se calcula sola (ver `lineaDeTiempo`).
 */
import { z } from "zod";
import { Decision } from "./contrato.ts";

export const Reencuadre = z.object({
  /** Centro horizontal del recorte 9:16 dentro del plano original, de 0 (izquierda) a 1. */
  centroX: z.number().min(0).max(1).default(0.5),
  /** Centro vertical, de 0 (arriba) a 1. */
  centroY: z.number().min(0).max(1).default(0.5),
  /** 1 = recorte justo; 1.2 = 20 % más cerca. */
  zoom: z.number().min(1).max(4).default(1),
});

export const Segmento = z.object({
  id: z.string(),
  /** Ruta absoluta del archivo fuente en la PC. */
  fuente: z.string(),
  entrada: z.number().min(0),
  salida: z.number().positive(),
  reencuadre: Reencuadre.optional(),
  /**
   * Corte en J o en L con el segmento ANTERIOR, en segundos (la imagen corta igual; se mueve el corte de audio).
   * Positivo = corte en L: el audio del segmento anterior sigue ese tiempo sobre la imagen de este.
   * Negativo = corte en J: el audio de este segmento entra ese tiempo antes que su imagen.
   * Con 0,3 a 0,5 s alcanza. En el primer segmento no se usa.
   */
  corteAudio: z.number().min(-2).max(2).default(0),
  /** true: la toma viene espejada (logos y textos al revés) y hay que voltearla en horizontal. */
  espejar: z.boolean().default(false),
  /** Para qué está este pedazo (gancho, prueba, objeción, CTA...). */
  nota: z.string().default(""),
});

export const Broll = z.object({
  fuente: z.string(),
  entrada: z.number().min(0),
  salida: z.number().positive(),
  enLinea: z.number().min(0),
  reencuadre: Reencuadre.optional(),
  /** true: se escucha el audio del B-roll; por defecto se mantiene la voz principal. */
  conAudio: z.boolean().default(false),
  /** true: voltear en horizontal (toma espejada). */
  espejar: z.boolean().default(false),
  /** Desenfoque de toda la imagen, de 0 a 60 (para tapar nombres o mensajes privados en capturas). 0 = nítido. */
  desenfoque: z.number().min(0).max(60).default(0),
  /** Exposición de Lumetri sobre este B-roll, en puntos (por ejemplo -1 para que el texto blanco se lea encima). */
  exposicion: z.number().min(-3).max(3).default(0),
  /** Efecto de Ger para B-roll (MotionPulse - Stutter Impact_2): desenfoque direccional y separación de colores solo en los bordes, con el centro limpio, más ruido. No usar cuando hay que leer lo que se ve (chats, capturas). */
  bordes: z.boolean().default(false),
  /**
   * Regla de Ger: sobre un B-roll el texto va centrado en la toma. true deja los subtítulos abajo en este B-roll
   * (por ejemplo un ícono que el texto centrado taparía).
   */
  textoAbajo: z.boolean().default(false),
  nota: z.string().default(""),
});

export const EstiloTexto = z.enum(["gancho", "enfasis", "cta", "titulo", "dato"]);

export const Texto = z.object({
  texto: z.string(),
  desde: z.number().min(0),
  hasta: z.number().positive(),
  estilo: EstiloTexto,
  /** Nombre del MOGRT de Ger a usar en Premiere (si no, va como texto simple). */
  mogrt: z.string().optional(),
});

/**
 * PATRONES DE TEXTO DE GER (tutorial "Patrones de Texto"). Cada línea es un clip aparte, en el orden de la frase.
 * - Patrón de 1: la clave sola, para énfasis y cierre.
 * - Patrón de 2: sub + clave (la sub arriba o abajo).
 * - Patrón de 3: sub arriba alineada a la izquierda de la clave, clave centrada, sub abajo alineada a la derecha.
 * - Patrón de 4: el de 3 + una línea de ruptura en Apple Garamond Italic, más grande que las subs y menor que la clave.
 * Tamaños (px sobre 1080 × 1920): subs SF Pro Display Regular 50 a 60; clave SF Pro Display Bold o Apple Garamond
 * Italic 110 a 126 (hasta 179 si es corta).
 */
export const FuentePatron = z.enum(["sf-regular", "sf-bold", "garamond-italic"]);
export const LineaPatron = z.object({
  texto: z.string().min(1),
  /** sub: subpalabra; clave: la palabra clave (una por patrón, en el medio y destacada); ruptura: 4.ª línea del patrón de 4. */
  rol: z.enum(["sub", "clave", "ruptura"]),
  /** Tamaño en px sobre 1920 de alto. Sin dato: sub 50, clave hasta casi tocar el margen, ruptura un poco más chica que la clave. */
  tamano: z.number().min(20).max(450).optional(),
  /** Por defecto: sub sf-regular, clave sf-bold, ruptura garamond-italic. */
  fuente: FuentePatron.optional(),
  /** Mayúsculas solo si el texto es irregular: compactan el bloque. */
  mayusculas: z.boolean().default(false),
  /** Corrimiento a mano de esta línea, en px sobre 1080 de ancho (negativo = izquierda). Para acomodarla donde Ger la quiere cuando la regla no alcanza. */
  dx: z.number().min(-600).max(600).default(0),
  /** Segundo del video en que entra esta línea. Sin dato, entra con su primera palabra según la transcripción (que a veces agrupa palabras y la adelanta). */
  entra: z.number().min(0).optional(),
  /** Animación de esta línea, si no sigue la del patrón. Dos líneas chicas apiladas van las dos con slide-up-clean: con slides de costado alternados quedan corridas entre sí hasta que frenan. */
  animacion: z.enum(["slide-left", "slide-right", "slide-up-clean", "ninguna"]).optional(),
});
export const Patron = z.object({
  tipo: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  desde: z.number().min(0),
  hasta: z.number().positive(),
  lineas: z.array(LineaPatron).min(1).max(4),
  /**
   * alternada: slide left y slide right por línea (left, right, left…); slide-up-clean: el bloque entero sube
   * (cuando ya hubo muchas alternadas); flicker: TR - Flicker In/Out.
   */
  animacion: z.enum(["alternada", "slide-up-clean", "flicker", "ninguna"]).default("alternada"),
  /** Glow en dos fases en la clave (Black Pro Mist + Black Pro Mist - 20). */
  glow: z.boolean().default(true),
  /** RGB + NOISE de Ger: en el borrador se aproxima con un leve corrimiento rojo y verde azulado; el ruido va en Premiere. */
  rgb: z.boolean().default(true),
  /** Patrón de 2: dónde va la subpalabra respecto de la clave. auto: centrada, salvo que corrida se acople mucho más o que vaya debajo de una clave que empieza o termina con una letra que baja. En 3 y 4 no se usa. */
  alinea: z.enum(["auto", "izquierda", "centro", "derecha"]).default("auto"),
  /** Corrimiento vertical del bloque en px sobre 1920 de alto (negativo = sube). Para componerlo con un gráfico en una pantalla: el dibujo arriba y el patrón debajo, con el conjunto centrado. */
  dy: z.number().min(-900).max(900).default(0),
  /** Cómo se va el patrón. fundido: 3 cuadros de fundido (salvo que otro patrón arranque pegado). seca: se corta en el mismo cuadro que la pantalla, para fondos y gráficos que cortan seco (pantallas de Pablo R1). */
  salida: z.enum(["fundido", "seca"]).default("fundido"),
  /** Color del texto: blanca sobre la persona o fondos oscuros; negra sobre fondos claros (pantallas blancas). */
  tinta: z.enum(["blanca", "negra"]).default("blanca"),
  /**
   * Modo de fusión en Premiere según el fondo: superposición en fondos claros (y sin sombras), diferencia en
   * oscuros. En el borrador se ve normal; va en el marcador del XML.
   */
  fusion: z.enum(["normal", "superposicion", "diferencia"]).default("normal"),
  /** Dónde va el bloque: abajo (lo normal, sin tapar la cara), al centro o arriba. */
  posicion: z.enum(["abajo", "centro", "arriba"]).default("abajo"),
  nota: z.string().default(""),
});
export type Patron = z.infer<typeof Patron>;

/**
 * PANTALLA ANIMADA (formación de Ger, "Pantallas" y "Pantalla de cero"). Se arma en Premiere por capas, de abajo
 * a arriba: fondo, detalle chico, objetos desenfocados de ambiente, protagonista (foto o ícono), textos y capas
 * de ajuste. En el plan es la receta: el XML la lleva como marcador y los patrones de su tramo van en `patrones[]`.
 */
export const Pantalla = z.object({
  desde: z.number().min(0),
  hasta: z.number().positive(),
  estilo: z.enum(["clara", "oscura"]),
  /** Color o archivo de fondo (clara: #FDF1DC + Grid Overlay al 10 %; oscura: negro + líneas). */
  fondo: z.string(),
  detalle: z.string().default(""),
  /** Objetos desenfocados de ambiente (por ejemplo hojas con saturación 48 y desenfoque 25). */
  ambiente: z.array(z.string()).default([]),
  /** Foto o ícono elegido por el sentido de la frase. */
  protagonista: z.string().default(""),
  /** Una sola entrada: suave (zoom out 120 → 100 + desenfoque 25 → 0) o extrema (Extreme Zoom Out 170 → 115). */
  entrada: z.enum(["suave", "extrema"]).default("suave"),
  /** Textura en video encima (Diferencia al 50 %), si se usa. */
  textura: z.string().default(""),
  nota: z.string().default(""),
});
export type Pantalla = z.infer<typeof Pantalla>;

/**
 * Motion graphic a medida hecho en HyperFrames y exportado con fondo transparente:
 * MOV ProRes 4444 para Premiere y WebM (VP9 con alfa) para el borrador.
 */
export const Motion = z.object({
  id: z.string(),
  descripcion: z.string(),
  /** Carpeta de la composición de HyperFrames. */
  composicion: z.string(),
  /** Exportes con alfa (los completa la herramienta render_motion). */
  archivoMov: z.string().optional(),
  archivoWebm: z.string().optional(),
  enLinea: z.number().min(0),
  /** Duración que ocupa en la línea de tiempo (segundos). */
  duracion: z.number().positive(),
});

export const Zoom = z.object({
  enLinea: z.number().min(0),
  duracion: z.number().positive(),
  escala: z.number().min(1).max(3),
  tipo: z.enum(["corte", "suave"]).default("corte"),
  /** Solo "suave". Escala de la que parte (1 = sin zoom). Mayor que `escala` hace un zoom out. */
  desde: z.number().min(1).max(3).default(1),
  /** Solo "suave". suavizado (keyframes con suavizado, lo que más usa Ger para acercar), alejar (zoom out suave de 1,17 s, el que pidió Ger para los zoom out), lineal, smooth (Zoom centro smooth) o camara (Camera Zoom In). */
  curva: z.enum(["suavizado", "alejar", "lineal", "smooth", "camara"]).default("suavizado"),
  /** Solo "suave". Segundos que tarda en llegar a la escala; después se queda quieto hasta el final. Si falta, lo que dura en el preset. Puede ser más largo que `duracion`: la toma lo corta antes de llegar, como en Premiere. */
  rampa: z.number().positive().optional(),
  /** Solo "suave". Hacia dónde se corre mientras crece: Zoom derecha / izquierda smooth. */
  hacia: z.enum(["centro", "izquierda", "derecha"]).default("centro"),
});
export type Zoom = z.infer<typeof Zoom>;

export const Musica = z.object({
  tema: z.string(),
  /** Link al tema en la biblioteca con licencia (Epidemic, Artlist, propia). */
  link: z.string().default(""),
  licencia: z.string(),
  /** Ruta local si ya está descargado; si falta, Ger lo baja con la cuenta. */
  archivo: z.string().optional(),
  desde: z.number().min(0),
  hasta: z.number().positive(),
  volumenDb: z.number().default(-20),
  /** Segundo del tema desde donde empieza a sonar (para entrar en un punto alto o caer justo en un cambio). */
  inicioTema: z.number().min(0).default(0),
});

export const Sfx = z.object({
  descripcion: z.string(),
  enLinea: z.number().min(0),
  archivo: z.string().optional(),
  licencia: z.string().default(""),
  volumenDb: z.number().default(-6),
});

export const Tramo = z.object({
  nombre: z.string(),
  desde: z.number().min(0),
  hasta: z.number().positive(),
  objetivo: z.string(),
});

export const PlanEdicion = z.object({
  formato: z.enum(["vertical", "horizontal"]),
  /** vertical: venta | storytelling | correcta. horizontal: storytelling | podcast | correcta. */
  modo: z.enum(["venta", "storytelling", "podcast", "correcta"]),
  /** Dónde se publica: define la zona segura de textos y subtítulos (anuncio deja más lugar abajo). */
  destino: z.enum(["organico", "anuncio"]).default("organico"),
  resolucion: z
    .object({ ancho: z.number().int(), alto: z.number().int(), fps: z.number().positive() })
    /** Secuencia de Ger: 1080 × 1920 a 23,976 fps (48 kHz, píxeles cuadrados). */
    .default({ ancho: 1080, alto: 1920, fps: 23.976 }),
  duracionObjetivo: z.number().positive(),
  gancho: z.object({
    descripcion: z.string(),
    /** Qué ve y escucha la persona en los primeros 2 segundos. */
    primerosDosSegundos: z.string(),
  }),
  estructura: z.array(Tramo).min(1),
  segmentos: z.array(Segmento).min(1),
  broll: z.array(Broll).default([]),
  textos: z.array(Texto).default([]),
  /** Patrones de texto de Ger (2, 3 y 4). Reemplazan a los subtítulos comunes en su tramo. */
  patrones: z.array(Patron).default([]),
  /** Pantallas animadas que se arman en Premiere (receta por capas). */
  pantallas: z.array(Pantalla).default([]),
  subtitulos: z
    .object({
      activar: z.boolean().default(true),
      palabrasPorBloque: z.number().int().min(1).max(8).default(3),
      /** Configuración de Ger en Premiere: una sola línea de hasta 20 caracteres. */
      maxCaracteres: z.number().int().min(8).max(60).default(20),
      /** Segundos mínimos en pantalla (Premiere: 2,5); se estira hasta el siguiente, con 0 cuadros de espacio. */
      duracionMinima: z.number().min(0).max(5).default(2.5),
      /** Palabras a resaltar en color (en minúscula, sin signos). */
      resaltar: z.array(z.string()).default([]),
      /** Ger: mayúsculas solo si el texto es irregular. */
      mayusculas: z.boolean().default(false),
      /** Base de Ger: SF Pro Display 60 (px sobre 1920 de alto), sin sombra por defecto y con TR - Drop Shadow x2. */
      fuente: z.string().default("SF Pro Display"),
      tamano: z.number().min(20).max(200).default(60),
      /**
       * Bloques armados a mano (tiempos de la línea de tiempo). Si hay alguno, reemplazan a los automáticos:
       * sirve para que cada subtítulo sea una idea entera y no parta frases.
       */
      bloques: z.array(z.object({ texto: z.string().min(1), desde: z.number().min(0), hasta: z.number().positive() })).default([]),
    })
    .default({ activar: true, palabrasPorBloque: 3, maxCaracteres: 20, duracionMinima: 2.5, resaltar: [], mayusculas: false, fuente: "SF Pro Display", tamano: 60, bloques: [] }),
  /** Arreglo de la voz en el borrador (en Premiere se afina con los presets de Ger). */
  audio: z
    .object({
      /** Filtro de graves (rumble, golpes de micrófono). Ger usa 55 Hz en su preset "Mejora Audio". */
      pasaAltosHz: z.number().min(0).max(300).default(55),
      /** Reducción de ruido de fondo, 0 = apagada. */
      reduccionRuidoDb: z.number().min(0).max(40).default(12),
      /** Suaviza picos de la voz. */
      compresor: z.boolean().default(true),
    })
    .default({ pasaAltosHz: 55, reduccionRuidoDb: 12, compresor: true }),
  /** Corrección de color: LUT .cube del inventario aplicada a la pista principal y al B-roll. */
  color: z
    .object({
      lut: z.string().optional(),
      /** Ajustes simples sobre la imagen (1 = sin cambio). */
      brillo: z.number().min(-0.3).max(0.3).default(0),
      contraste: z.number().min(0.5).max(1.5).default(1),
      saturacion: z.number().min(0).max(2).default(1),
    })
    .default({ brillo: 0, contraste: 1, saturacion: 1 }),
  zooms: z.array(Zoom).default([]),
  /** Desenfoque de movimiento en los zooms (obturación 360, como el Transformar de Ger). El borrador tarda varias veces más. */
  desenfoqueDeZoom: z.boolean().default(true),
  motion: z.array(Motion).default([]),
  musica: z.array(Musica).default([]),
  sfx: z.array(Sfx).default([]),
  /** Lecciones de la memoria que se aplicaron (ruta del archivo), para medir si sirven. */
  leccionesAplicadas: z.array(z.string()).default([]),
  /** Referencias de la biblioteca usadas como modelo. */
  referencias: z.array(z.string()).default([]),
  decisiones: z.array(Decision),
  notas: z.string().default(""),
});
export type PlanEdicion = z.infer<typeof PlanEdicion>;
export type Segmento = z.infer<typeof Segmento>;

export interface SegmentoEnLinea {
  segmento: Segmento;
  /** Inicio en la línea de tiempo (segundos). */
  inicio: number;
  fin: number;
}

/**
 * Tramo de AUDIO de cada segmento, con los cortes en J y en L aplicados: en el archivo fuente
 * (`entrada`/`salida`) y en la línea de tiempo (`inicio`/`fin`). La duración total no cambia.
 */
export function tramosDeAudio(plan: Pick<PlanEdicion, "segmentos">) {
  const linea = lineaDeTiempo(plan);
  const corte = (i: number) => (i <= 0 || i >= linea.length ? 0 : linea[i].segmento.corteAudio ?? 0);
  return linea.map(({ segmento: s, inicio, fin }, i) => ({
    segmento: s,
    entrada: s.entrada + corte(i),
    salida: s.salida + corte(i + 1),
    inicio: inicio + corte(i),
    fin: fin + corte(i + 1),
  }));
}

/** Ubica cada segmento de la pista principal en la línea de tiempo, uno detrás del otro. */
export function lineaDeTiempo(plan: Pick<PlanEdicion, "segmentos">): SegmentoEnLinea[] {
  let t = 0;
  return plan.segmentos.map((segmento) => {
    const dur = segmento.salida - segmento.entrada;
    const item = { segmento, inicio: t, fin: t + dur };
    t += dur;
    return item;
  });
}

export function duracionTotal(plan: Pick<PlanEdicion, "segmentos">): number {
  const linea = lineaDeTiempo(plan);
  return linea.length ? linea[linea.length - 1].fin : 0;
}

/**
 * Revisa lo que el esquema no puede: tiempos al revés, cosas fuera de la línea de tiempo,
 * B-roll más largo que su fuente usada, etc. Devuelve problemas legibles.
 */
export function revisarPlan(plan: PlanEdicion): string[] {
  const p: string[] = [];
  const total = duracionTotal(plan);
  plan.segmentos.forEach((s, i) => {
    if (s.salida <= s.entrada) p.push(`segmentos[${i}] (${s.id}): la salida tiene que ser mayor que la entrada.`);
  });
  if (plan.segmentos.every((s) => s.salida > s.entrada)) {
    tramosDeAudio(plan).forEach((t, i) => {
      if (t.entrada < 0) p.push(`segmentos[${i}] (${t.segmento.id}): el corte en J pide audio antes del inicio del archivo.`);
      if (t.salida - t.entrada < 0.1) p.push(`segmentos[${i}] (${t.segmento.id}): los cortes en J/L le dejan menos de 0,1 s de audio.`);
    });
  }
  plan.broll.forEach((b, i) => {
    if (b.salida <= b.entrada) p.push(`broll[${i}]: la salida tiene que ser mayor que la entrada.`);
    if (b.enLinea + (b.salida - b.entrada) > total + 0.01) p.push(`broll[${i}]: termina después del final del video.`);
  });
  for (const [nombre, lista] of [
    ["textos", plan.textos],
    ["estructura", plan.estructura],
    ["musica", plan.musica],
  ] as const) {
    lista.forEach((t, i) => {
      if (t.hasta <= t.desde) p.push(`${nombre}[${i}]: "hasta" tiene que ser mayor que "desde".`);
      if (t.desde > total) p.push(`${nombre}[${i}]: empieza después del final del video.`);
    });
  }
  plan.patrones.forEach((pt, i) => {
    p.push(...problemasDePatron(pt).map((e) => `patrones[${i}]: ${e}`));
    if (pt.hasta <= pt.desde) p.push(`patrones[${i}]: "hasta" tiene que ser mayor que "desde".`);
    if (pt.desde > total) p.push(`patrones[${i}]: empieza después del final del video.`);
    const siguiente = plan.patrones[i + 1];
    if (siguiente && siguiente.desde < pt.hasta - 0.01) p.push(`patrones[${i}] y [${i + 1}] se pisan: van uno después del otro.`);
    // Regla de Ger: sobre B-roll el texto va centrado; un patrón no puede quedar mitad sobre B-roll y mitad sobre la persona.
    plan.broll.forEach((b, j) => {
      const ini = b.enLinea;
      const fin = b.enLinea + b.salida - b.entrada;
      const pisa = Math.min(pt.hasta, fin) - Math.max(pt.desde, ini);
      if (pisa <= 0.05) return;
      const entero = pt.desde >= ini - 0.05 && pt.hasta <= fin + 0.05;
      if (!entero) p.push(`patrones[${i}]: cruza el borde de broll[${j}] (${ini.toFixed(2)} a ${fin.toFixed(2)} s). Alargá o acortá el B-roll o el patrón para que quede entero de un lado.`);
      else if (pt.posicion !== "centro" && !b.textoAbajo) p.push(`patrones[${i}]: va sobre broll[${j}]; sobre B-roll el texto va centrado (posicion "centro").`);
    });
  });
  plan.pantallas.forEach((pa, i) => {
    if (pa.hasta <= pa.desde) p.push(`pantallas[${i}]: "hasta" tiene que ser mayor que "desde".`);
    if (pa.desde > total) p.push(`pantallas[${i}]: empieza después del final del video.`);
  });
  plan.motion.forEach((m, i) => {
    if (m.enLinea + m.duracion > total + 0.01) p.push(`motion[${i}] (${m.id}): termina después del final del video.`);
  });
  plan.zooms.forEach((z, i) => {
    if (z.enLinea > total) p.push(`zooms[${i}]: está después del final del video.`);
    const doble = lineaDeTiempo(plan).find((l) => (l.segmento.reencuadre?.zoom ?? 1) >= 1.1 && l.inicio < z.enLinea + z.duracion - 0.01 && l.fin > z.enLinea + 0.01);
    if (doble) p.push(`zooms[${i}]: cae sobre el segmento ${doble.segmento.id}, que ya tiene reencuadre.zoom ${doble.segmento.reencuadre?.zoom}. Los dos se multiplican en el borrador: dejá el zoom en uno solo.`);
  });
  const ids = new Set<string>();
  plan.segmentos.forEach((s) => {
    if (ids.has(s.id)) p.push(`El id de segmento "${s.id}" está repetido.`);
    ids.add(s.id);
  });
  if (plan.formato === "vertical" && Math.abs(total - plan.duracionObjetivo) > Math.max(3, plan.duracionObjetivo * 0.25))
    p.push(`La duración real (${total.toFixed(1)} s) se aleja mucho del objetivo (${plan.duracionObjetivo} s).`);
  return p;
}

/**
 * Tamaños de partida (px en Premiere sobre 1920 de alto). Regla de Ger: las subpalabras siempre en 50 Regular;
 * la clave no tiene tamaño fijo: se agranda hasta casi tocar el margen (lo calcula `ubicarPatron` si no se da
 * `tamano`); la ruptura en Garamond va un poco más chica que la clave (cerca del 70 %).
 */
export const TAMANO_POR_ROL = { sub: 50, clave: 118, ruptura: 83 } as const;
/** Tope de la clave cuando se ajusta sola al margen (una palabra corta no se vuelve gigante). */
export const TAMANO_MAXIMO_CLAVE = 420;
export const RUPTURA_SOBRE_CLAVE = 0.7;
export const FUENTE_POR_ROL = { sub: "sf-regular", clave: "sf-bold", ruptura: "garamond-italic" } as const;

/** Reglas del tutorial de Ger: cantidad de líneas, una sola clave en el medio y tamaños sub < ruptura < clave. */
export function problemasDePatron(pt: Patron): string[] {
  const p: string[] = [];
  const roles = pt.lineas.map((l) => l.rol).join(",");
  if (pt.lineas.length !== pt.tipo) p.push(`el patrón de ${pt.tipo} lleva ${pt.tipo} líneas y tiene ${pt.lineas.length}.`);
  const esperado: Record<number, string[]> = { 1: ["clave"], 2: ["sub,clave", "clave,sub"], 3: ["sub,clave,sub"], 4: ["sub,clave,sub,ruptura"] };
  if (!esperado[pt.tipo].includes(roles)) p.push(`el orden tiene que ser ${esperado[pt.tipo].join(" o ")} (es ${roles}).`);
  const tam = (l: Patron["lineas"][number]) => l.tamano ?? TAMANO_POR_ROL[l.rol];
  const clave = pt.lineas.find((l) => l.rol === "clave");
  const ruptura = pt.lineas.find((l) => l.rol === "ruptura");
  const subs = pt.lineas.filter((l) => l.rol === "sub");
  if (clave && subs.some((s) => tam(s) >= tam(clave))) p.push("la clave tiene que ser más grande que las subpalabras.");
  if (ruptura && clave && tam(ruptura) >= tam(clave)) p.push("la línea de ruptura nunca es más grande que la clave.");
  if (ruptura && subs.some((s) => tam(s) >= tam(ruptura))) p.push("la línea de ruptura va más grande que las subpalabras.");
  return p;
}
