/**
 * BORRADOR RENDERIZADO CON FFMPEG
 * Sirve para que el agente crítico (y Ger) vean la edición sin abrir Premiere: cortes,
 * reencuadre al formato, B-roll, subtítulos, textos y música con archivo local.
 * Los zooms, MOGRTs y efectos finos se resuelven en Premiere.
 */
import { CORRIMIENTO_LATERAL, CURVAS_DE_ZOOM, expresionDeProgreso } from "./zooms.ts";
import type { Sondeo } from "./analisis.ts";
import { lineaDeTiempo, tramosDeAudio, type PlanEdicion } from "./plan.ts";

interface Encuadre {
  centroX?: number;
  centroY?: number;
  zoom?: number;
}

/** fps para FFmpeg: 23,976 y 29,97 van como fracción exacta (24000/1001, 30000/1001). */
/** Lo que multiplica la imagen cada punto de Exposición de Lumetri (medido en un proyecto de Ger: -1 lleva el blanco de 255 a 189). */
export const GANANCIA_POR_PUNTO = 1 / 0.741;

/**
 * Windows corta la línea de comando en unos 32.000 caracteres y un plan con muchos zooms la pasa.
 * Devuelve los argumentos con el grafo leído de un archivo y el texto que hay que escribir en él.
 * FFmpeg 7 o más nuevo lo lee con "-/filter_complex"; los anteriores, con "-filter_complex_script".
 */
export function grafoEnArchivo(args: string[], archivo: string, viejo = false): { args: string[]; grafo: string } {
  const i = args.indexOf("-filter_complex");
  if (i < 0) return { args, grafo: "" };
  return { args: [...args.slice(0, i), viejo ? "-filter_complex_script" : "-/filter_complex", archivo, ...args.slice(i + 2)], grafo: args[i + 1] };
}

/** Momentos que se promedian por cuadro para el desenfoque de movimiento de los zooms. */
export const SUBCUADROS = 8;

/**
 * Hasta qué segundo se muestra algo que termina en `fin`: se ve en todo cuadro que empieza antes de `fin`,
 * igual que los textos del .ass. Así no queda un cuadro de más y un fondo no se va un cuadro antes que su texto.
 */
export function ultimoCuadro(fin: number, fps: number): number {
  return Number(((Math.ceil(fin * fps - 1e-4) - 0.5) / fps).toFixed(5));
}

export function fpsFfmpeg(fps: number): string {
  const redondo = Math.round(fps);
  return Math.abs(fps - redondo) > 0.01 ? `${redondo * 1000}/1001` : String(redondo);
}

/** Filtro que recorta el plano al formato de salida según el reencuadre y lo escala. */
export function filtroEncuadre(s: Pick<Sondeo, "ancho" | "alto">, ancho: number, alto: number, fps: number, r: Encuadre = {}): string {
  const aspecto = ancho / alto;
  const zoom = r.zoom ?? 1;
  let cw = Math.min(s.ancho, s.alto * aspecto);
  let ch = cw / aspecto;
  cw /= zoom;
  ch /= zoom;
  cw = Math.max(2, Math.floor(cw / 2) * 2);
  ch = Math.max(2, Math.floor(ch / 2) * 2);
  const x = Math.round(Math.min(Math.max((r.centroX ?? 0.5) * s.ancho - cw / 2, 0), s.ancho - cw));
  const y = Math.round(Math.min(Math.max((r.centroY ?? 0.5) * s.alto - ch / 2, 0), s.alto - ch));
  return `crop=${cw}:${ch}:${x}:${y},scale=${ancho}:${alto},setsar=1,fps=${fpsFfmpeg(fps)},format=yuv420p`;
}

const r3 = (n: number) => Number(n.toFixed(3));

/** Filtro de color: ajustes + LUT (el .cube se copia a la carpeta del trabajo como lut.cube). */
export function filtroColor(c: PlanEdicion["color"], lutLocal?: string): string {
  const partes: string[] = [];
  if (c.brillo !== 0 || c.contraste !== 1 || c.saturacion !== 1)
    partes.push(`eq=brightness=${c.brillo}:contrast=${c.contraste}:saturation=${c.saturacion}`);
  if (lutLocal) partes.push(`lut3d=${lutLocal}`);
  return partes.length ? `,${partes.join(",")}` : "";
}

/** Filtro de la voz: pasa altos, reducción de ruido y compresión suave. */
export function filtroVoz(a: PlanEdicion["audio"]): string {
  const partes: string[] = [];
  if (a.pasaAltosHz > 0) partes.push(`highpass=f=${a.pasaAltosHz}`);
  if (a.reduccionRuidoDb > 0) partes.push(`afftdn=nr=${a.reduccionRuidoDb}:nf=-40`);
  if (a.compresor) partes.push("acompressor=threshold=-18dB:ratio=3:attack=10:release=120:makeup=2");
  return partes.length ? `${partes.join(",")},` : "";
}

export interface OpcionesRender {
  /** Nombre del .cube en la carpeta de trabajo (por ejemplo lut.cube). */
  lut?: string;
  /** Nombre del .ass en la carpeta de trabajo (se usa cwd para evitar problemas con C:\ en Windows). */
  ass?: string;
  /** Carpeta de fuentes en la carpeta de trabajo (SF Pro Display, Apple Garamond), para que el borrador use las de Ger. */
  fuentes?: string;
  salida: string;
  codecVideo?: string;
  /** Sonoridad objetivo (LUFS). Redes: -14. */
  lufs?: number;
}

/**
 * Arma los argumentos de FFmpeg para el borrador. Función pura: no toca disco, así se puede
 * probar y revisar.
 */
export function argumentosBorrador(plan: PlanEdicion, sondeos: Record<string, Sondeo>, o: OpcionesRender): string[] {
  const { ancho, alto, fps } = plan.resolucion;
  const entradas: { archivo: string; opciones: string[] }[] = [];
  const indice = new Map<string, number>();
  const entrada = (archivo: string, opciones: string[] = []) => {
    if (!indice.has(archivo)) {
      indice.set(archivo, entradas.length);
      entradas.push({ archivo, opciones });
    }
    return indice.get(archivo)!;
  };
  const filtros: string[] = [];
  const linea = lineaDeTiempo(plan);
  const total = linea.length ? linea[linea.length - 1].fin : 0;

  const audios = tramosDeAudio(plan);
  linea.forEach(({ segmento: s }, i) => {
    const sondeo = sondeos[s.fuente];
    if (!sondeo) throw new Error(`Falta el análisis de ${s.fuente}`);
    const k = entrada(s.fuente);
    const dur = r3(s.salida - s.entrada);
    filtros.push(`[${k}:v]trim=start=${r3(s.entrada)}:end=${r3(s.salida)},setpts=PTS-STARTPTS,${filtroEncuadre(sondeo, ancho, alto, fps, s.reencuadre)}${s.espejar ? ",hflip" : ""}${filtroColor(plan.color, o.lut)}[v${i}]`);
    const au = audios[i];
    if (sondeo.tieneAudio) {
      // Cortes en J/L: el audio se recorta corrido respecto de la imagen; la suma de duraciones no cambia.
      filtros.push(`[${k}:a]atrim=start=${r3(au.entrada)}:end=${r3(au.salida)},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo[a${i}]`);
    } else {
      filtros.push(`aevalsrc=0:c=stereo:s=48000:d=${r3(au.salida - au.entrada)}[a${i}]`);
    }
  });
  filtros.push(`${linea.map((_, i) => `[v${i}][a${i}]`).join("")}concat=n=${linea.length}:v=1:a=1[base][vozcruda]`);
  filtros.push(`[vozcruda]${filtroVoz(plan.audio)}anull[voz]`);

  let video = "base";
  const audiosExtra: string[] = [];
  plan.broll.forEach((b, i) => {
    const sondeo = sondeos[b.fuente];
    if (!sondeo) throw new Error(`Falta el análisis de ${b.fuente}`);
    const k = entrada(b.fuente);
    const ini = r3(b.enLinea);
    const fin = r3(b.enLinea + b.salida - b.entrada);
    filtros.push(`[${k}:v]trim=start=${r3(b.entrada)}:end=${r3(b.salida)},setpts=PTS-STARTPTS+${ini}/TB,${filtroEncuadre(sondeo, ancho, alto, fps, b.reencuadre)}${b.espejar ? ",hflip" : ""}${b.desenfoque > 0 ? `,gblur=sigma=${b.desenfoque}:steps=3` : ""}${b.exposicion ? `,lutrgb=r='clip(val*${r3(GANANCIA_POR_PUNTO ** b.exposicion)},0,255)':g='clip(val*${r3(GANANCIA_POR_PUNTO ** b.exposicion)},0,255)':b='clip(val*${r3(GANANCIA_POR_PUNTO ** b.exposicion)},0,255)'` : ""}${filtroColor(plan.color, o.lut)}${b.bordes ? `,format=yuv420p[brn${i}]` : `,tpad=stop_mode=clone:stop_duration=0.25[br${i}]`}`);
    if (b.bordes) {
      // Bordes de Ger: copia con separación de rojo y azul y desenfoque horizontal, mezclada al 67 % con una
      // elipse invertida (expansión 120, calado 336 sobre 1080 de ancho). Encima, ruido de luminancia.
      const e = alto / 1920;
      const corre = Math.round(50 * e);
      const mascara = `clip((hypot((X-W/2)/(W/2+${r3(120 * e)}*W/${ancho}),(Y-H/2)/(H/2+${r3(120 * e)}*H/${alto}))-1)*(W/2)/(${r3(336 * e)}*W/${ancho})+0.5,0,1)*171`;
      filtros.push(`[brn${i}]split[brl${i}][brc${i}]`);
      filtros.push(`[brc${i}]format=gbrp,rgbashift=rh=${-corre}:bh=${corre}:edge=smear,gblur=sigma=${r3(45 * e)}:sigmaV=0.01:steps=2,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[brb${i}]`);
      filtros.push(`color=c=black:s=${ancho}x${alto}:r=${fpsFfmpeg(fps)},format=yuv420p,geq=lum='${mascara}':cb='${mascara}':cr='${mascara}',trim=end_frame=1,loop=loop=-1:size=1,setpts=N/(${fpsFfmpeg(fps)})/TB+${ini}/TB,trim=end=${r3(Number(fin) + 0.3)}[brm${i}]`);
      filtros.push(`[brl${i}][brb${i}][brm${i}]maskedmerge,noise=c0s=10:c0f=t,tpad=stop_mode=clone:stop_duration=0.25[br${i}]`);
    }
    filtros.push(`[${video}][br${i}]overlay=eof_action=pass:enable='between(t,${ini},${ultimoCuadro(b.enLinea + b.salida - b.entrada, fps)})'[vb${i}]`);
    video = `vb${i}`;
    if (b.conAudio && sondeo.tieneAudio) {
      filtros.push(`[${k}:a]atrim=start=${r3(b.entrada)}:end=${r3(b.salida)},asetpts=PTS-STARTPTS,adelay=${Math.round(ini * 1000)}:all=1,aresample=48000,aformat=channel_layouts=stereo[bra${i}]`);
      audiosExtra.push(`bra${i}`);
    }
  });

  // Zooms del plan: como la capa de ajuste de Ger, agarran la cámara y el B-roll, y no los textos ni el motion.
  // Se hacen con perspective, que mueve la imagen por fracciones de píxel: con scale y crop el tamaño se
  // redondeaba a píxeles pares y los zooms lentos temblaban. Con desenfoque de movimiento (obturación 360,
  // como el Transformar de Ger) cada cuadro es el promedio de 8 momentos dentro de su duración.
  if (plan.zooms.length) {
    const sub = plan.desenfoqueDeZoom && plan.zooms.some((zm) => zm.tipo === "suave") ? SUBCUADROS : 1;
    const f = fpsFfmpeg(fps);
    const t = `((on-1)/(${f}*${sub}))`;
    const lateral: string[] = [];
    const Z = "(1" + plan.zooms.map((zm) => {
      // El zoom cubre hasta el último subcuadro de su tramo: si terminara medio cuadro antes, el último
      // cuadro promediaría subcuadros con zoom y sin zoom y saldría doble.
      const a = Number((zm.enLinea - 0.5 / (fps * sub)).toFixed(5));
      const b = Number((zm.enLinea + zm.duracion - 0.5 / (fps * sub)).toFixed(5));
      if (zm.tipo !== "suave") return `+${r3(zm.escala - 1)}*between(${t},${a},${b})`;
      const curva = CURVAS_DE_ZOOM[zm.curva];
      const avance = expresionDeProgreso(curva, zm.enLinea, zm.rampa ?? curva.rampa, t);
      if (zm.hacia !== "centro") {
        const corre = Math.min(CORRIMIENTO_LATERAL, (Math.max(zm.escala, zm.desde) - 1) / 2) * (zm.hacia === "derecha" ? 1 : -1);
        lateral.push(`${r3(corre)}*between(${t},${a},${b})*${avance}`);
      }
      return `+between(${t},${a},${b})*(${r3(zm.desde - 1)}+${r3(zm.escala - zm.desde)}*${avance})`;
    }).join("") + ")";
    const mitad = `(W/(2*${Z}))`;
    const cx = lateral.length ? `clip(W/2+W*(${lateral.join("+")})/${Z},${mitad},W-${mitad})` : "W/2";
    const izq = `${cx}-${mitad}`;
    const der = `${cx}+${mitad}`;
    const arr = `H/2-H/(2*${Z})`;
    const aba = `H/2+H/(2*${Z})`;
    const mover = `perspective=x0='${izq}':y0='${arr}':x1='${der}':y1='${arr}':x2='${izq}':y2='${aba}':x3='${der}':y3='${aba}':interpolation=cubic:sense=source:eval=frame`;
    filtros.push(sub === 1
      ? `[${video}]fps=${f},${mover},setsar=1[basez]`
      // El promedio va de un cuadro hacia adelante: así ningún cuadro arrastra restos de la toma anterior.
      : `[${video}]fps=${f},tpad=stop_mode=clone:stop_duration=0.2,fps=${f}*${sub},${mover},tmix=frames=${sub},select='eq(mod(n,${sub}),${sub - 1})',setpts=N/(${f})/TB,fps=${f},setsar=1[basez]`);
    video = "basez";
  }

  // Motion de HyperFrames: WebM VP9 con alfa (hay que forzar libvpx-vp9 para que FFmpeg lea el alfa).
  plan.motion.forEach((m, i) => {
    if (!m.archivoWebm) return;
    // Una imagen fija (degradé, fondo, franja) se repite todo lo que haga falta.
    const esImagen = /\.(png|jpe?g|webp)$/i.test(m.archivoWebm);
    const k = entrada(m.archivoWebm, m.archivoWebm.toLowerCase().endsWith(".webm") ? ["-c:v", "libvpx-vp9"] : esImagen ? ["-loop", "1", "-framerate", fpsFfmpeg(fps)] : []);
    const ini = r3(m.enLinea);
    filtros.push(`[${k}:v]trim=duration=${r3(m.duracion)},setpts=PTS-STARTPTS+${ini}/TB,scale=${ancho}:${alto},format=yuva420p,tpad=stop_mode=clone:stop_duration=0.25[mo${i}]`);
    filtros.push(`[${video}][mo${i}]overlay=eof_action=pass:enable='between(t,${ini},${ultimoCuadro(m.enLinea + m.duracion, fps)})'[vm${i}]`);
    video = `vm${i}`;
  });

  if (o.ass) {
    filtros.push(`[${video}]ass=${o.ass}${o.fuentes ? `:fontsdir=${o.fuentes}` : ""}[vs]`);
    video = "vs";
  }

  plan.musica.forEach((m, i) => {
    if (!m.archivo) return;
    const k = entrada(m.archivo);
    const dur = r3(Math.min(m.hasta, total) - m.desde);
    filtros.push(`[${k}:a]atrim=start=${r3(m.inicioTema)}:end=${r3(m.inicioTema + dur)},asetpts=PTS-STARTPTS,afade=t=out:st=${r3(Math.max(0, dur - 1))}:d=1,volume=${m.volumenDb}dB,adelay=${Math.round(m.desde * 1000)}:all=1,aresample=48000,aformat=channel_layouts=stereo[mu${i}]`);
    audiosExtra.push(`mu${i}`);
  });
  plan.sfx.forEach((s, i) => {
    if (!s.archivo) return;
    const k = entrada(s.archivo);
    filtros.push(`[${k}:a]adelay=${Math.round(s.enLinea * 1000)}:all=1,volume=${s.volumenDb}dB,aresample=48000,aformat=channel_layouts=stereo[fx${i}]`);
    audiosExtra.push(`fx${i}`);
  });

  let audio = "voz";
  if (audiosExtra.length) {
    filtros.push(`[voz]${audiosExtra.map((a) => `[${a}]`).join("")}amix=inputs=${audiosExtra.length + 1}:duration=first:normalize=0[mezcla]`);
    audio = "mezcla";
  }
  filtros.push(`[${audio}]loudnorm=I=${o.lufs ?? -14}:TP=-1.5:LRA=11[audio]`);

  return [
    "-hide_banner", "-loglevel", "error", "-y",
    ...entradas.flatMap((e) => [...e.opciones, "-i", e.archivo]),
    "-filter_complex", filtros.join(";"),
    "-map", `[${video}]`, "-map", "[audio]",
    "-t", String(r3(total)),
    ...(o.codecVideo?.includes("nvenc")
      ? ["-c:v", o.codecVideo, "-preset", "p4", "-cq", "21"]
      : ["-c:v", o.codecVideo ?? "libx264", "-preset", "veryfast", "-crf", "21"]),
    "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
    "-movflags", "+faststart",
    o.salida,
  ];
}
