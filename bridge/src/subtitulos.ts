/**
 * SUBTÍTULOS Y TEXTOS EN PANTALLA (formato ASS, el que entiende FFmpeg/libass).
 * Lleva la transcripción del archivo fuente a la línea de tiempo del plan y arma bloques
 * cortos de palabras, como se usan en vertical.
 */
import type { Palabra, FraseTranscripta } from "./analisis.ts";
import { zonaSegura } from "./zonas.ts";
import { lineaDeTiempo, type PlanEdicion } from "./plan.ts";

export interface PalabraEnLinea extends Palabra {
  segmentoId: string;
}

/** Pasa las palabras de cada fuente a tiempos de la línea de tiempo según los segmentos. */
export function palabrasEnLinea(
  plan: Pick<PlanEdicion, "segmentos">,
  transcripciones: Record<string, FraseTranscripta[]>,
): PalabraEnLinea[] {
  const out: PalabraEnLinea[] = [];
  for (const { segmento, inicio } of lineaDeTiempo(plan)) {
    const frases = transcripciones[segmento.fuente] ?? [];
    for (const f of frases) {
      for (const p of f.palabras) {
        const medio = (p.inicio + p.fin) / 2;
        if (medio < segmento.entrada || medio > segmento.salida) continue;
        out.push({
          palabra: p.palabra,
          inicio: Math.max(inicio, p.inicio - segmento.entrada + inicio),
          fin: Math.min(inicio + (segmento.salida - segmento.entrada), p.fin - segmento.entrada + inicio),
          segmentoId: segmento.id,
        });
      }
    }
  }
  return out.sort((a, b) => a.inicio - b.inicio);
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
    bloques.push({ inicio: actual[0].inicio, fin: actual[actual.length - 1].fin, palabras: actual.map((p) => p.palabra) });
    actual = [];
  };
  palabras.forEach((p, i) => {
    const anterior = palabras[i - 1];
    if (anterior && p.inicio - anterior.fin > 0.6) cerrar();
    if (actual.length && largo([...actual, p]) > maxCar) cerrar();
    actual.push(p);
    if (actual.length >= porBloque || /[.!?…]$/.test(p.palabra)) cerrar();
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

/** Arma el archivo .ass completo: subtítulos de la voz + textos del plan. */
export function generarAss(plan: PlanEdicion, palabras: Palabra[]): string {
  const { ancho, alto } = plan.resolucion;
  const vertical = alto > ancho;
  const base = Math.round(alto * (vertical ? 0.045 : 0.06));
  // Todo dentro de la zona segura del destino (ver zonas.ts).
  const z = zonaSegura(ancho, alto, plan.destino);
  const margenSub = z.abajo + Math.round(alto * 0.02);
  const L = z.izquierda + Math.round(ancho * 0.02);
  const R = z.derecha + Math.round(ancho * 0.02);
  const arriba = z.arriba + Math.round(alto * 0.01);
  // Colores ASS: &HAABBGGRR
  const estilos = [
    `Style: Sub,Arial Black,${base},&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,${Math.round(base / 9)},2,2,${L},${R},${margenSub},1`,
    `Style: gancho,Arial Black,${Math.round(base * 1.25)},&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,${Math.round(base / 8)},3,8,${L},${R},${arriba},1`,
    `Style: enfasis,Arial Black,${Math.round(base * 1.4)},&H0000E5FF,&H0000E5FF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,${Math.round(base / 8)},3,5,${L},${R},0,1`,
    `Style: cta,Arial Black,${Math.round(base * 1.1)},&H00000000,&H00000000,&H00FFFFFF,&H00FFFFFF,-1,0,0,0,100,100,0,0,3,${Math.round(base / 4)},0,2,${L},${R},${margenSub + Math.round(alto * 0.04)},1`,
    `Style: titulo,Arial Black,${Math.round(base * 1.2)},&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,${Math.round(base / 8)},2,8,${L},${R},${arriba},1`,
    `Style: dato,Arial Black,${Math.round(base * 1.6)},&H0000E5FF,&H0000E5FF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,${Math.round(base / 8)},3,8,${L},${R},${arriba + Math.round(alto * 0.06)},1`,
  ];
  const resaltar = new Set(plan.subtitulos.resaltar.map(limpia));
  const eventos: string[] = [];
  if (plan.subtitulos.activar) {
    for (const b of agruparEnBloques(palabras, plan.subtitulos.palabrasPorBloque, plan.subtitulos)) {
      const texto = b.palabras
        .map((p) => {
          const t = escaparAss(plan.subtitulos.mayusculas ? p.toUpperCase() : p);
          return resaltar.has(limpia(p)) ? `{\\c&H0000E5FF&}${t}{\\c&H00FFFFFF&}` : t;
        })
        .join(" ");
      eventos.push(`Dialogue: 0,${tiempoAss(b.inicio)},${tiempoAss(b.fin)},Sub,,0,0,0,,{\\fscx90\\fscy90\\t(0,80,\\fscx100\\fscy100)}${texto}`);
    }
  }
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

/** Subtítulos en SRT, para importarlos en Premiere como pista de subtítulos. */
export function generarSrt(
  palabras: Palabra[],
  porBloque: number,
  mayusculas: boolean,
  o: { maxCaracteres?: number; duracionMinima?: number } = {},
): string {
  const t = (s: number) => tiempoAss(s).replace(/^(\d):/, "0$1:").replace(".", ",") + "0";
  return agruparEnBloques(palabras, porBloque, o)
    .map((b, i) => {
      const texto = b.palabras.join(" ");
      return `${i + 1}\n${t(b.inicio)} --> ${t(b.fin)}\n${mayusculas ? texto.toUpperCase() : texto}\n`;
    })
    .join("\n");
}
