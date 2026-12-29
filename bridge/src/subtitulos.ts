/**
 * SUBTÍTULOS Y TEXTOS EN PANTALLA (formato ASS, el que entiende FFmpeg/libass).
 * Lleva la transcripción del archivo fuente a la línea de tiempo del plan y arma bloques
 * cortos de palabras, como se usan en vertical.
 */
import type { Palabra, FraseTranscripta } from "./analisis.ts";
import { zonaSegura } from "./zonas.ts";
import { TIPOGRAFIA_ESTIMADA, type Tipografia } from "./tipografia.ts";
import { sePuedeMedir, eventosDePatronFino, tiempoDeCuadro } from "./patrones.ts";
import { lineaDeTiempo, TAMANO_POR_ROL, TAMANO_MAXIMO_CLAVE, RUPTURA_SOBRE_CLAVE, FUENTE_POR_ROL, type PlanEdicion, type Patron } from "./plan.ts";

export interface PalabraEnLinea extends Palabra {
  segmentoId: string;
  /** true en la primera palabra después de un salto de tema: el subtítulo no mezcla lo de antes con lo de después. */
  corte?: boolean;
}

/** Texto de subtítulo: sin comas ni puntos sueltos (los signos de pregunta y exclamación se quedan). */
export function limpiarPalabra(p: string): string {
  return p.replace(/[.,;:…]+$/g, "").replace(/^[.,;:…]+/g, "");
}

/**
 * Pasa las palabras de cada fuente a tiempos de la línea de tiempo según los segmentos.
 * Cada palabra va al segmento que más la contiene (si un corte la parte, no se pierde ni se repite) y el
 * resultado queda en el orden en que se dice: nunca se reordena por tiempo.
 */
export function palabrasEnLinea(
  plan: Pick<PlanEdicion, "segmentos">,
  transcripciones: Record<string, FraseTranscripta[]>,
): PalabraEnLinea[] {
  const out: PalabraEnLinea[] = [];
  const linea = lineaDeTiempo(plan);
  const solape = (p: Palabra, s: { entrada: number; salida: number }) => Math.min(p.fin, s.salida) - Math.max(p.inicio, s.entrada);
  // Segmento al que pertenece una palabra. Whisper estira el inicio de una palabra sobre el silencio anterior,
  // así que manda dónde TERMINA; si no termina en ninguno, el que más la contiene (35 % o más); y si cayó entera
  // en un hueco corto entre dos cortes seguidos del mismo crudo (hasta 1 s), va al que empieza después.
  const duenio = (fuente: string, p: Palabra): number => {
    const mios = linea.map((l, m) => ({ s: l.segmento, m })).filter(({ s }) => s.fuente === fuente);
    const termina = mios.find(({ s }) => p.fin > s.entrada + 0.02 && p.fin <= s.salida + 0.05);
    if (termina) return termina.m;
    const largo = Math.max(p.fin - p.inicio, 0.01);
    let mejor = -1;
    let mayor = 0;
    for (const { s, m } of mios) {
      const v = solape(p, s);
      if (v > mayor + 1e-6) [mayor, mejor] = [v, m];
    }
    if (mejor >= 0 && mayor / largo >= 0.35) return mejor;
    const orden = [...mios].sort((x, y) => x.s.entrada - y.s.entrada);
    for (let i = 1; i < orden.length; i++) {
      const hueco = orden[i].s.entrada - orden[i - 1].s.salida;
      if (hueco > 0 && hueco <= 1 && p.inicio >= orden[i - 1].s.salida - 0.02 && p.fin <= orden[i].s.entrada + 0.02) return orden[i].m;
    }
    return -1;
  };
  linea.forEach(({ segmento, inicio }, n) => {
    const frases = transcripciones[segmento.fuente] ?? [];
    const previo = linea[n - 1]?.segmento;
    // Salto de tema: otra fuente, se vuelve atrás o se saltea más de 1,5 s del crudo.
    const salto = !!previo && (previo.fuente !== segmento.fuente || segmento.entrada < previo.salida - 0.05 || segmento.entrada - previo.salida > 1.5);
    let primera = true;
    for (const f of frases) {
      for (const p of f.palabras) {
        if (duenio(segmento.fuente, p) !== n) continue;
        const tope = inicio + (segmento.salida - segmento.entrada);
        const ini = Math.min(Math.max(inicio, p.inicio - segmento.entrada + inicio, out[out.length - 1]?.inicio ?? 0), tope - 0.01);
        const fin = Math.max(ini + 0.01, Math.min(tope, p.fin - segmento.entrada + inicio));
        out.push({ palabra: p.palabra, inicio: ini, fin, segmentoId: segmento.id, ...(primera && salto ? { corte: true } : {}) });
        primera = false;
      }
    }
  });
  return out;
}

export interface Bloque {
  inicio: number;
  fin: number;
  palabras: string[];
}

/** Agrupa palabras en bloques de N, cortando también en pausas y fines de frase. */
/**
 * Arma los bloques de subtítulo con la configuración de Ger en Premiere: una sola línea, hasta 20 caracteres,
 * duración mínima 2,5 s y 0 cuadros entre subtítulos (base para los patrones de texto de 2, 3 y 4).
 */
export function agruparEnBloques(
  palabras: Palabra[],
  porBloque: number,
  o: { maxCaracteres?: number; duracionMinima?: number } = {},
): Bloque[] {
  const maxCar = o.maxCaracteres ?? Infinity;
  const bloques: Bloque[] = [];
  let actual: Palabra[] = [];
  const largo = (ps: Palabra[]) => ps.map((p) => p.palabra).join(" ").length;
  const cerrar = () => {
    if (!actual.length) return;
    const palabrasLimpias = actual.map((p) => limpiarPalabra(p.palabra)).filter(Boolean);
    if (palabrasLimpias.length) bloques.push({ inicio: actual[0].inicio, fin: actual[actual.length - 1].fin, palabras: palabrasLimpias });
    actual = [];
  };
  // Un bloque que se llena no termina en una palabra de enlace ("y", "que", "de"...): esa pasa al siguiente.
  const cerrarLleno = () => {
    const ultima = actual[actual.length - 1];
    if (actual.length > 1 && ENLACES.has(limpia(ultima.palabra)) && !/[.!?…,;:]$/.test(ultima.palabra)) {
      actual.pop();
      cerrar();
      actual.push(ultima);
    } else cerrar();
  };
  palabras.forEach((p, i) => {
    const anterior = palabras[i - 1];
    if (anterior && (p.inicio - anterior.fin > 0.6 || (p as PalabraEnLinea).corte)) cerrar();
    if (actual.length && largo([...actual, p]) > maxCar) cerrarLleno();
    actual.push(p);
    if (/[.!?…]["»)]?$/.test(p.palabra)) cerrar();
    else if (actual.length >= porBloque) cerrarLleno();
  });
  cerrar();
  // Duración mínima (se estira hasta el siguiente, sin espacio entre subtítulos) y que no se pisen.
  const min = o.duracionMinima ?? 0;
  for (let i = 0; i < bloques.length; i++) {
    const siguiente = bloques[i + 1]?.inicio ?? Infinity;
    bloques[i].fin = Math.min(Math.max(bloques[i].fin, bloques[i].inicio + min), siguiente);
  }
  return bloques;
}

const ENLACES = new Set("y e o u ni que de del a al el la los las un una unos unas en con por para sin mi tu su mis tus sus se lo le me te nos pero porque si".split(" "));

/** Índices de las palabras que dice cada patrón: por su texto cerca de su tramo y, si no aparece, por tiempo. */
export function palabrasDePatrones(palabras: Palabra[], patrones: Patron[]): Set<number> {
  const usadas = new Set<number>();
  for (const pt of patrones) {
    const texto = pt.lineas.flatMap((l) => l.texto.split(/\s+/)).map(limpia).filter(Boolean);
    let hallado = -1;
    for (let i = 0; i + texto.length <= palabras.length && hallado < 0; i++) {
      if (palabras[i].inicio < pt.desde - 1 || palabras[i].inicio > pt.hasta) continue;
      if (texto.length && texto.every((t, k) => limpia(palabras[i + k].palabra) === t)) hallado = i;
    }
    if (hallado >= 0) for (let k = 0; k < texto.length; k++) usadas.add(hallado + k);
    palabras.forEach((p, i) => {
      const medio = (p.inicio + p.fin) / 2;
      if (medio >= pt.desde && medio < pt.hasta) usadas.add(i);
    });
  }
  return usadas;
}

/**
 * Bloques de subtítulo comunes: los armados a mano si el plan los trae; si no, automáticos. Nunca incluyen
 * palabras de un patrón ni se muestran mientras el patrón está en pantalla.
 */
export function bloquesComunes(
  palabras: Palabra[],
  sub: { palabrasPorBloque: number; maxCaracteres?: number; duracionMinima?: number; bloques?: { texto: string; desde: number; hasta: number }[] },
  patrones: Patron[] = [],
): Bloque[] {
  let bloques: Bloque[];
  if (sub.bloques?.length) {
    bloques = sub.bloques.map((b) => ({ inicio: b.desde, fin: b.hasta, palabras: b.texto.split(/\s+/).filter(Boolean) }));
  } else {
    const usadas = palabrasDePatrones(palabras, patrones);
    bloques = [];
    let tanda: Palabra[] = [];
    const volcar = () => {
      if (tanda.length) bloques.push(...agruparEnBloques(tanda, sub.palabrasPorBloque, sub));
      tanda = [];
    };
    palabras.forEach((p, i) => (usadas.has(i) ? volcar() : tanda.push(p)));
    volcar();
  }
  const out: Bloque[] = [];
  for (const b of [...bloques].sort((x, y) => x.inicio - y.inicio)) {
    let { inicio, fin } = b;
    for (const pt of patrones) {
      if (inicio >= pt.desde && inicio < pt.hasta) inicio = pt.hasta;
      else if (inicio < pt.desde && fin > pt.desde) fin = pt.desde;
    }
    const siguiente = out.length;
    if (siguiente && out[siguiente - 1].fin > inicio) out[siguiente - 1].fin = inicio;
    if (fin - inicio >= 0.1) out.push({ inicio, fin, palabras: b.palabras });
  }
  return out;
}

export function tiempoAss(seg: number): string {
  const cs = Math.max(0, Math.round(seg * 100));
  const h = Math.floor(cs / 360000);
  const m = Math.floor((cs % 360000) / 6000);
  const s = Math.floor((cs % 6000) / 100);
  const c = cs % 100;
  return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(c).padStart(2, "0")}`;
}

function escaparAss(t: string): string {
  return t.replace(/\\/g, "\\\\").replace(/[{}]/g, "").replace(/\r?\n/g, "\\N");
}

function limpia(p: string): string {
  return p.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[^\wñ]/g, "");
}

const FUENTES_ASS = {
  "sf-regular": { nombre: "SF Pro Display", negrita: 0, cursiva: 0 },
  "sf-bold": { nombre: "SF Pro Display", negrita: 1, cursiva: 0 },
  "garamond-italic": { nombre: "Apple Garamond", negrita: 0, cursiva: 1 },
} as const;

export interface LineaUbicada {
  texto: string;
  rol: "sub" | "clave" | "ruptura";
  fuente: keyof typeof FUENTES_ASS;
  /** Tamaño como en Premiere (em, px sobre el alto real). */
  tamano: number;
  /** Tamaño para el .ass (libass mide por la celda de la fuente). */
  tamanoAss: number;
  /** Alineación ASS (7 arriba-izquierda, 8 arriba-centro, 9 arriba-derecha) y punto de anclaje. */
  an: 7 | 8 | 9;
  x: number;
  y: number;
}

/**
 * Ubica las líneas de un patrón como en el tutorial de Ger: clave centrada; en el de 3 y 4, la sub de arriba
 * alineada al borde izquierdo de la clave y la de abajo al borde derecho; en el de 2, la sub alineada a la
 * izquierda; la ruptura del de 4, alineada al borde derecho de la clave. El bloque se centra en el cuadro y no
 * sale de la zona segura. Aire mínimo entre líneas, sin tocarse.
 */
export function ubicarPatron(
  pt: Patron,
  ancho: number,
  alto: number,
  destino: PlanEdicion["destino"],
  tipo: Tipografia = TIPOGRAFIA_ESTIMADA,
): LineaUbicada[] {
  const k = alto / 1920;
  const z = zonaSegura(ancho, alto, destino);
  // Regla de Ger: la clave se agranda hasta casi tocar el margen; las subpalabras van en 50; la ruptura, al 70 % de la clave.
  // El bloque va centrado en el cuadro: el ancho útil es simétrico respecto del centro, sin salir de la zona segura.
  const anchoUtil = 2 * Math.min(ancho / 2 - z.izquierda, ancho / 2 - z.derecha) * 0.97;
  const queEntre = (texto: string, fuente: LineaUbicada["fuente"], tope: number) => {
    const a100 = tipo.ancho(texto, fuente, 100);
    return Math.max(20, Math.min(tope, Math.floor((anchoUtil / Math.max(a100, 1)) * 100)));
  };
  const textoDe = (l: Patron["lineas"][number]) => (l.mayusculas ? l.texto.toUpperCase() : l.texto);
  const lClave = pt.lineas.find((l) => l.rol === "clave");
  const tamClave = lClave ? (lClave.tamano !== undefined ? Math.round(lClave.tamano * k) : queEntre(textoDe(lClave), lClave.fuente ?? FUENTE_POR_ROL.clave, Math.round(TAMANO_MAXIMO_CLAVE * k))) : Math.round(TAMANO_POR_ROL.clave * k);
  const lineas = pt.lineas.map((l) => {
    const fuente = l.fuente ?? FUENTE_POR_ROL[l.rol];
    const tamano =
      l.tamano !== undefined ? Math.round(l.tamano * k)
      : l.rol === "clave" ? tamClave
      : l.rol === "ruptura" ? queEntre(textoDe(l), fuente, Math.max(Math.round(tamClave * RUPTURA_SOBRE_CLAVE), Math.min(Math.round(62 * k), tamClave - 4)))
      : Math.round(TAMANO_POR_ROL.sub * k);
    const texto = l.mayusculas ? l.texto.toUpperCase() : l.texto;
    return { texto, rol: l.rol, fuente, tamano, tamanoAss: tipo.tamanoAss(fuente, tamano), ancho: tipo.ancho(texto, fuente, tamano) };
  });
  const aire = Math.round(4 * k);
  // Debajo de la clave las letras quedan casi pegadas: un poco más de aire según su tamaño.
  const bajoClave = (i: number) => (lineas[i]?.rol === "clave" && lineas[i + 1] ? Math.round(lineas[i].tamano * 0.07) : 0);
  // Paso entre líneas: 0,85 del tamaño (las cajas de libass se tocan, las letras no).
  const altoLinea = (t: number) => Math.round(t * 0.85);
  const altoBloque =
    lineas.reduce((s, l) => s + altoLinea(l.tamano), 0) + aire * (lineas.length - 1) + (lineas.some((l) => l.rol === "ruptura") ? Math.round(6 * k) : 0) + lineas.reduce((t, _, i) => t + bajoClave(i), 0);
  const margen = Math.round(20 * k);
  const arriba =
    pt.posicion === "arriba" ? z.arriba + margen : pt.posicion === "centro" ? Math.round(alto / 2 - altoBloque / 2) : alto - z.abajo - margen - altoBloque;
  const izq = z.izquierda;
  const der = ancho - z.derecha;
  const clave = lineas.find((l) => l.rol === "clave")!;
  // Centro del cuadro, corrido lo justo para que el bloque (lo más ancho entre clave y subs) no salga de la zona.
  const mitad = Math.max(clave.ancho / 2, ...lineas.map((l) => l.ancho - clave.ancho / 2));
  const cx = Math.round(Math.min(Math.max(ancho / 2, izq + mitad), der - mitad));
  const bordeIzq = Math.max(izq, Math.round(cx - clave.ancho / 2));
  const bordeDer = Math.min(der, Math.round(cx + clave.ancho / 2));
  const iClave = lineas.indexOf(clave);
  let y = arriba;
  return lineas.map((l, i) => {
    let an: 7 | 8 | 9 = 8;
    let x = cx;
    if (l.rol === "sub" && (pt.tipo === 2 || i < iClave)) [an, x] = [7, bordeIzq];
    else if (l.rol === "sub" || l.rol === "ruptura") [an, x] = [9, bordeDer];
    const out: LineaUbicada = { texto: l.texto, rol: l.rol, fuente: l.fuente, tamano: l.tamano, tamanoAss: l.tamanoAss, an, x, y };
    // Antes de la ruptura (Garamond) un poco más de aire: es la línea que más se pega.
    y += altoLinea(l.tamano) + aire + (lineas[i + 1]?.rol === "ruptura" ? Math.round(6 * k) : 0) + bajoClave(i);
    return out;
  });
}

/** Animaciones de Ger en ASS (tiempos de sus presets; el Bézier se aproxima con un movimiento más corto). */
export function animacionAss(tipo: Patron["animacion"], i: number, x: number, y: number, k: number, conDesenfoque = true): string {
  const r = Math.round;
  // Las capas de glow llevan su propio desenfoque fijo: sin la transición de blur de la animación.
  const d = (s: string) => (conDesenfoque ? s : "");
  if (tipo === "alternada") {
    // SLIDE LEFT (entra de derecha a izquierda, ~215 px) en las pares y SLIDE RIGHT (~130 px) en las impares.
    return i % 2 === 0
      ? `\\move(${x + r(215 * k)},${y},${x},${y},0,600)\\fad(250,0)${d("\\blur20\\t(0,250,\\blur1)")}`
      : `\\move(${x - r(130 * k)},${y},${x},${y},0,400)\\fad(170,0)${d("\\blur20\\t(0,170,\\blur1)")}`;
  }
  if (tipo === "slide-up-clean") return `\\move(${x},${y + r(140 * k)},${x},${y},0,300)\\fad(230,0)${d("\\blur10\\t(0,200,\\blur0)")}`;
  if (tipo === "flicker") return `\\pos(${x},${y})\\alpha&HFF&\\t(0,40,\\alpha&H00&)\\t(40,80,\\alpha&HFF&)\\t(80,120,\\alpha&H00&)`;
  return `\\pos(${x},${y})`;
}

/** Cada línea entra con su primera palabra (si se encuentra en la voz); si no, escalonada desde el inicio. */
export function entradasDeLineas(pt: Patron, palabras: Palabra[]): number[] {
  const ventana = palabras.filter((p) => p.inicio >= pt.desde - 0.2 && p.inicio < pt.hasta);
  let desdeIdx = 0;
  let previa = pt.desde;
  return pt.lineas.map((l, i) => {
    const primera = limpia(l.texto.split(/\s+/)[0] ?? "");
    const j = ventana.findIndex((p, k) => k >= desdeIdx && limpia(p.palabra) === primera);
    let t = j >= 0 ? Math.max(pt.desde, ventana[j].inicio) : pt.desde + i * 0.15;
    if (j >= 0) desdeIdx = j + 1;
    if (l.entra !== undefined) t = l.entra;
    t = Math.min(Math.max(t, previa), pt.hasta - 0.2);
    previa = t;
    return Math.round(t * 100) / 100;
  });
}

/** Eventos ASS de un patrón: cada línea es un evento aparte; la clave lleva el glow de dos fases debajo. */
export function eventosDePatron(
  pt: Patron,
  palabras: Palabra[],
  ancho: number,
  alto: number,
  destino: PlanEdicion["destino"],
  tipo: Tipografia = TIPOGRAFIA_ESTIMADA,
): string[] {
  const k = alto / 1920;
  const ubicadas = ubicarPatron(pt, ancho, alto, destino, tipo);
  const entradas = entradasDeLineas(pt, palabras);
  const out: string[] = [];
  ubicadas.forEach((l, i) => {
    const f = FUENTES_ASS[l.fuente];
    const base = `\\an${l.an}\\fn${f.nombre}\\fs${l.tamanoAss}\\b${f.negrita}\\i${f.cursiva}`;
    const anim = animacionAss(pt.animacion, i, l.x, l.y, k);
    const animGlow = animacionAss(pt.animacion, i, l.x, l.y, k, false);
    const ini = tiempoAss(entradas[i]);
    const fin = tiempoAss(pt.hasta);
    const texto = escaparAss(l.texto);
    if (l.rol === "clave" && pt.glow && pt.tinta === "blanca") {
      // Glow en dos fases (Black Pro Mist y Black Pro Mist - 20): un halo ancho y uno cerrado debajo de la clave.
      out.push(`Dialogue: 2,${ini},${fin},Patron,,0,0,0,,{${base}${animGlow}\\bord${Math.round(6 * k)}\\3c&HFFFFFF&\\shad0\\blur${Math.round(28 * k)}\\alpha&H70&}${texto}`);
      out.push(`Dialogue: 3,${ini},${fin},Patron,,0,0,0,,{${base}${animGlow}\\bord${Math.round(2 * k)}\\3c&HFFFFFF&\\shad0\\blur${Math.round(9 * k)}\\alpha&H60&}${texto}`);
    }
    if (pt.rgb) {
      // RGB + NOISE de Ger, aproximado: una copia roja y otra verde azulada corridas unos píxeles (el ruido se agrega en Premiere).
      const d = Math.max(1, Math.round(l.tamano * 0.018));
      const capa = (dx: number, color: string) =>
        `Dialogue: 3,${ini},${fin},Patron,,0,0,0,,{${base}${animacionAss(pt.animacion, i, l.x + dx, l.y, k, false)}\\bord0\\shad0\\blur1\\c${color}\\alpha&H70&}${texto}`;
      out.push(capa(-d, "&H3030FF&"), capa(d, "&HFFE030&"));
    }
    // Salida corta (el Ctrl+D solo al final): un fundido breve.
    out.push(`Dialogue: 4,${ini},${fin},Patron,,0,0,0,,{${base}${anim}${pt.tinta === "negra" ? "\\c&H101010&\\shad0" : ""}}${texto}`);
  });
  // Salida corta en todas las capas: un fundido breve.
  return out.map((l) => l.replace(/\\fad\((\d+),0\)/, "\\fad($1,120)"));
}

/** Arma el archivo .ass completo: subtítulos de la voz + textos del plan. */
export function generarAss(plan: PlanEdicion, palabras: Palabra[], tipo: Tipografia = TIPOGRAFIA_ESTIMADA): string {
  const { ancho, alto } = plan.resolucion;
  const vertical = alto > ancho;
  const base = Math.round(alto * (vertical ? 0.045 : 0.06));
  // Todo dentro de la zona segura del destino (ver zonas.ts).
  const z = zonaSegura(ancho, alto, plan.destino);
  const margenSub = z.abajo + Math.round(alto * 0.02);
  // Márgenes iguales a los dos lados (el mayor de la zona segura): con márgenes distintos el texto
  // quedaba centrado en la zona y no en el cuadro, corrido unos 45 px a la izquierda.
  const L = Math.max(z.izquierda, z.derecha) + Math.round(ancho * 0.02);
  const R = L;
  const arriba = z.arriba + Math.round(alto * 0.01);
  // Colores ASS: &HAABBGGRR
  const k = alto / 1920;
  const sombra = Math.max(1, Math.round(3 * k));
  const estilos = [
    // Base de Ger: SF Pro Display 60, sin la sombra por defecto de Premiere y con TR - Drop Shadow (sombra suave).
    `Style: Sub,${plan.subtitulos.fuente},${/^sf pro display$/i.test(plan.subtitulos.fuente) ? tipo.tamanoAss("sf-regular", Math.round(plan.subtitulos.tamano * k)) : Math.round(plan.subtitulos.tamano * k)},&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,0,0,0,0,100,100,0,0,1,0,0,2,${L},${R},${margenSub},1`,
    `Style: Patron,SF Pro Display,${Math.round(50 * k)},&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,0,0,0,0,100,100,0,0,1,0,${sombra},8,0,0,0,1`,
    `Style: gancho,Arial Black,${Math.round(base * 1.25)},&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,${Math.round(base / 8)},3,8,${L},${R},${arriba},1`,
    `Style: enfasis,Arial Black,${Math.round(base * 1.4)},&H0000E5FF,&H0000E5FF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,${Math.round(base / 8)},3,5,${L},${R},0,1`,
    `Style: cta,Arial Black,${Math.round(base * 1.1)},&H00000000,&H00000000,&H00FFFFFF,&H00FFFFFF,-1,0,0,0,100,100,0,0,3,${Math.round(base / 4)},0,2,${L},${R},${margenSub + Math.round(alto * 0.04)},1`,
    `Style: titulo,Arial Black,${Math.round(base * 1.2)},&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,${Math.round(base / 8)},2,8,${L},${R},${arriba},1`,
    `Style: dato,Arial Black,${Math.round(base * 1.6)},&H0000E5FF,&H0000E5FF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,${Math.round(base / 8)},3,8,${L},${R},${arriba + Math.round(alto * 0.06)},1`,
  ];
  const resaltar = new Set(plan.subtitulos.resaltar.map(limpia));
  const eventos: string[] = [];
  // Los patrones reemplazan a los subtítulos comunes en su tramo.
  if (plan.subtitulos.activar) {
    for (const b of bloquesComunes(palabras, plan.subtitulos, plan.patrones)) {
      const texto = b.palabras
        .map((p) => {
          const t = escaparAss(plan.subtitulos.mayusculas ? p.toUpperCase() : p);
          return resaltar.has(limpia(p)) ? `{\\c&H0000E5FF&}${t}{\\c&H00FFFFFF&}` : t;
        })
        .join(" ");
      // Tiempos al cuadro: así un subtítulo no queda un cuadro de más sobre el cambio de plano.
      const alCuadro = (s: number) => tiempoDeCuadro(Math.round(s * plan.resolucion.fps), plan.resolucion.fps);
      // Regla de Ger: sobre un B-roll el subtítulo va centrado en la toma. Si el bloque cruza el borde, se parte ahí.
      const cortes = [b.inicio, b.fin];
      for (const br of plan.broll) {
        if (br.textoAbajo) continue;
        for (const t of [br.enLinea, br.enLinea + br.salida - br.entrada]) if (t > b.inicio + 0.04 && t < b.fin - 0.04) cortes.push(t);
      }
      cortes.sort((x, y) => x - y);
      for (let n = 0; n + 1 < cortes.length; n++) {
        // Un pedacito de menos de 0,3 s al partir en el borde no se muestra (sería un parpadeo).
        if (cortes.length > 2 && cortes[n + 1] - cortes[n] < 0.3) continue;
        const medio = (cortes[n] + cortes[n + 1]) / 2;
        const sobreBroll = plan.broll.some((br) => !br.textoAbajo && medio >= br.enLinea && medio < br.enLinea + br.salida - br.entrada);
        const lugar = sobreBroll ? `{\\an5\\pos(${Math.round(ancho / 2)},${Math.round(alto / 2)})}` : "";
        // Sombra de Ger (corrección de la v12 de Pablo R1): nada de sombra dura corrida. Una copia negra detrás,
        // difusa y sin corrimiento (borde 5, blur 15, 55 % de opacidad sobre 1920 de alto), como en sus referencias.
        const ks = alto / 1920;
        const sinColor = texto.replace(/\\(?:[1-4]?c|alpha|[1-4]a)&H[0-9A-Fa-f]+&/g, "");
        eventos.push(`Dialogue: 0,${alCuadro(cortes[n])},${alCuadro(cortes[n + 1])},Sub,,0,0,0,,${lugar}{\\1c&H000000&\\3c&H000000&\\bord${Math.round(5 * ks)}\\blur${Math.round(15 * ks)}\\alpha&H73&\\shad0}${sinColor}`);
        eventos.push(`Dialogue: 1,${alCuadro(cortes[n])},${alCuadro(cortes[n + 1])},Sub,,0,0,0,,${lugar}${texto}`);
      }
    }
  }
  // Con las fuentes de Ger, los patrones se dibujan midiendo la tinta y cuadro por cuadro; sin ellas, estimados.
  const fps = plan.resolucion.fps;
  plan.patrones.forEach((pt) => {
    if (!sePuedeMedir(pt, tipo)) return void eventos.push(...eventosDePatron(pt, palabras, ancho, alto, plan.destino, tipo));
    const pegado = pt.salida === "seca" || plan.patrones.some((o) => o !== pt && Math.abs(o.desde - pt.hasta) < 0.03);
    eventos.push(...eventosDePatronFino(pt, entradasDeLineas(pt, palabras), ancho, alto, fps, plan.destino, tipo, pegado));
  });
  for (const t of plan.textos) {
    eventos.push(`Dialogue: 1,${tiempoAss(t.desde)},${tiempoAss(t.hasta)},${t.estilo},,0,0,0,,{\\fad(80,80)}${escaparAss(t.texto)}`);
  }
  return [
    "[Script Info]",
    "ScriptType: v4.00+",
    `PlayResX: ${ancho}`,
    `PlayResY: ${alto}`,
    "WrapStyle: 0",
    "ScaledBorderAndShadow: yes",
    "",
    "[V4+ Styles]",
    "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
    ...estilos,
    "",
    "[Events]",
    "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
    ...eventos,
    "",
  ].join("\n");
}

/** Subtítulos en SRT, para importarlos en Premiere. Cada línea de un patrón va entera, en su propio subtítulo. */
export function generarSrt(
  palabras: Palabra[],
  porBloque: number,
  mayusculas: boolean,
  o: { maxCaracteres?: number; duracionMinima?: number; bloques?: { texto: string; desde: number; hasta: number }[] } = {},
  patrones: Patron[] = [],
): string {
  const t = (s: number) => tiempoAss(s).replace(/^(\d):/, "0$1:").replace(".", ",") + "0";
  const cues: { inicio: number; fin: number; texto: string }[] = [];
  for (const b of bloquesComunes(palabras, { palabrasPorBloque: porBloque, ...o }, patrones)) {
    const texto = b.palabras.join(" ");
    cues.push({ inicio: b.inicio, fin: b.fin, texto: mayusculas ? texto.toUpperCase() : texto });
  }
  for (const pt of patrones) {
    const entradas = entradasDeLineas(pt, palabras);
    pt.lineas.forEach((l, i) => {
      const fin = entradas[i + 1] ?? pt.hasta;
      if (fin - entradas[i] < 0.05) return;
      cues.push({ inicio: entradas[i], fin, texto: l.mayusculas ? l.texto.toUpperCase() : l.texto });
    });
  }
  return cues
    .sort((a, b) => a.inicio - b.inicio)
    .map((c, i) => `${i + 1}\n${t(c.inicio)} --> ${t(c.fin)}\n${c.texto}\n`)
    .join("\n");
}
