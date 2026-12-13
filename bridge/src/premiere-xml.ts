/**
 * PROYECTO PARA PREMIERE: XML de línea de tiempo (formato FCP7 / xmeml v4).
 * Premiere lo importa con Archivo > Importar y crea la secuencia con todos los cortes,
 * el B-roll en V2, la voz en A1, la música en A2 y marcadores con los tramos, los textos
 * (con el MOGRT sugerido) y los zooms. Es la vía más estable para armar la secuencia; los
 * ajustes finos (MOGRTs, reencuadre, efectos) van después por el plugin UXP o a mano.
 */
import { CURVAS_DE_ZOOM } from "./zooms.ts";
import path from "node:path";
import type { Sondeo } from "./analisis.ts";
import { lineaDeTiempo, tramosDeAudio, duracionTotal, type PlanEdicion } from "./plan.ts";

function esc(t: string): string {
  return t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** Ruta local → pathurl que entiende Premiere (Windows y Mac). */
export function pathUrl(ruta: string): string {
  const normal = ruta.replace(/\\/g, "/");
  const partes = normal.split("/").map((p, i) => (i === 0 && /^[A-Za-z]:$/.test(p) ? p : encodeURIComponent(p)));
  const unida = partes.join("/");
  return unida.startsWith("/") ? `file://localhost${unida}` : `file://localhost/${unida}`;
}

/**
 * Escala inicial del clip en la secuencia (Movimiento > Escala), para que cubra el cuadro como hace Ger:
 * un crudo vertical 4K (2160 × 3840) en una secuencia 1080 × 1920 entra a 50. Si ya coincide, 100.
 */
export function escalaParaCubrir(fuente: { ancho?: number; alto?: number } | undefined, ancho: number, alto: number): number {
  if (!fuente?.ancho || !fuente?.alto) return 100;
  return Number((Math.max(ancho / fuente.ancho, alto / fuente.alto) * 100).toFixed(2));
}

function movimiento(escala: number): string {
  if (escala === 100) return "";
  return [
    "<filter><effect><name>Basic Motion</name><effectid>basic</effectid><effectcategory>motion</effectcategory>",
    "<effecttype>motion</effecttype><mediatype>video</mediatype>",
    `<parameter><parameterid>scale</parameterid><name>Scale</name><valuemin>0</valuemin><valuemax>1000</valuemax><value>${escala}</value></parameter>`,
    "</effect></filter>",
  ].join("");
}

/** Volumen de un clip de audio (dB → ganancia lineal), como lo guarda el XML de Final Cut que importa Premiere. */
function nivel(db: number): string {
  return [
    "<filter><effect><name>Audio Levels</name><effectid>audiolevels</effectid><effectcategory>audiolevels</effectcategory>",
    "<effecttype>audiolevels</effecttype><mediatype>audio</mediatype>",
    `<parameter><parameterid>level</parameterid><name>Level</name><valuemin>0</valuemin><valuemax>3.98109</valuemax><value>${Number(Math.pow(10, db / 20).toFixed(5))}</value></parameter>`,
    "</effect></filter>",
  ].join("");
}

function rate(fps: number): string {
  const ntsc = Math.abs(fps - Math.round(fps)) > 0.01;
  return `<rate><timebase>${Math.round(fps)}</timebase><ntsc>${ntsc ? "TRUE" : "FALSE"}</ntsc></rate>`;
}

export function generarXmlPremiere(plan: PlanEdicion, sondeos: Record<string, Sondeo>, nombre: string): string {
  const { ancho, alto, fps } = plan.resolucion;
  const f = (s: number) => Math.round(s * fps);
  const R = rate(fps);
  const archivos = new Map<string, string>();
  let contador = 0;

  const fileXml = (fuente: string): string => {
    // Una imagen fija no necesita análisis: no tiene duración propia ni audio.
    const fija = /\.(png|jpe?g|webp)$/i.test(fuente);
    const s = sondeos[fuente] ?? (fija ? ({ archivo: fuente, duracion: 0, ancho, alto, fps, tieneAudio: false } as Sondeo) : undefined);
    if (!s) throw new Error(`Falta el análisis de ${fuente}`);
    if (archivos.has(fuente)) return `<file id="${archivos.get(fuente)}"/>`;
    const id = `file-${archivos.size + 1}`;
    archivos.set(fuente, id);
    return [
      `<file id="${id}">`,
      `<name>${esc(path.basename(fuente.replace(/\\/g, "/")))}</name>`,
      `<pathurl>${esc(pathUrl(fuente))}</pathurl>`,
      R,
      `<duration>${fija ? 3000 : f(s.duracion)}</duration>`,
      "<media>",
      // Premiere 26 rechaza la secuencia entera ("Error al importar archivo", sin mensaje) si un archivo de imagen
      // no declara su tamaño: siempre va, y si no se conoce se usa el de la secuencia.
      s.ancho || fija ? `<video><samplecharacteristics><width>${s.ancho || ancho}</width><height>${s.alto || alto}</height></samplecharacteristics></video>` : "",
      s.tieneAudio ? `<audio><samplecharacteristics><depth>16</depth><samplerate>48000</samplerate></samplecharacteristics><channelcount>2</channelcount></audio>` : "",
      "</media>",
      "</file>",
    ].join("");
  };

  const clip = (o: { fuente: string; nombre: string; inicio: number; fin: number; entrada: number; salida: number; audio?: boolean; zoom?: number; db?: number; fija?: boolean }) => {
    contador += 1;
    const s = sondeos[o.fuente];
    return [
      `<clipitem id="clipitem-${contador}">`,
      `<name>${esc(o.nombre)}</name>`,
      "<enabled>TRUE</enabled>",
      `<duration>${o.fija ? 3000 : f(s?.duracion ?? o.salida)}</duration>`,
      R,
      `<start>${f(o.inicio)}</start><end>${f(o.fin)}</end>`,
      `<in>${f(o.entrada)}</in><out>${f(o.salida)}</out>`,
      fileXml(o.fuente),
      o.audio
        ? `<sourcetrack><mediatype>audio</mediatype><trackindex>1</trackindex></sourcetrack>${o.db === undefined ? "" : nivel(o.db)}`
        : movimiento(Number((escalaParaCubrir(s, ancho, alto) * (o.zoom ?? 1)).toFixed(2))),
      "</clipitem>",
    ].join("");
  };

  const linea = lineaDeTiempo(plan);
  const v1 = linea.map(({ segmento: s, inicio, fin }) =>
    clip({ fuente: s.fuente, nombre: s.espejar ? `${s.id} (VOLTEAR)` : s.id, inicio, fin, entrada: s.entrada, salida: s.salida, zoom: s.reencuadre?.zoom }),
  );
  const v2 = plan.broll.map((b, i) =>
    clip({ fuente: b.fuente, nombre: `broll-${i + 1}${b.espejar ? " (VOLTEAR)" : ""}${b.desenfoque > 0 ? " (DESENFOCAR)" : ""}`, inicio: b.enLinea, fin: b.enLinea + b.salida - b.entrada, entrada: b.entrada, salida: b.salida, zoom: b.reencuadre?.zoom }),
  );
  // Motion con render (.mov con alfa) y también imágenes fijas (degradé, fondos, franjas): van en V3.
  const esImagen = (a?: string) => !!a && /\.(png|jpe?g|webp)$/i.test(a);
  const pistasMotion: { fin: number; items: string[] }[] = [];
  plan.motion
    .map((m) => ({ m, archivo: m.archivoMov && sondeos[m.archivoMov] ? m.archivoMov : esImagen(m.archivoWebm) ? m.archivoWebm! : undefined }))
    .filter((x) => x.archivo)
    .sort((x, y) => x.m.enLinea - y.m.enLinea)
    .forEach(({ m, archivo }) => {
      // Si dos se pisan (un fondo blanco dentro de un degradé largo), el que entra después sube de pista.
      let pista = pistasMotion.find((t) => t.fin <= m.enLinea + 1e-6);
      if (!pista) pistasMotion.push((pista = { fin: 0, items: [] }));
      pista.fin = m.enLinea + m.duracion;
      pista.items.push(clip({ fuente: archivo!, nombre: `motion-${m.id}`, inicio: m.enLinea, fin: m.enLinea + m.duracion, entrada: 0, salida: m.duracion, fija: esImagen(archivo) }));
    });
  // Con cortes en J/L el audio queda corrido respecto de la imagen, como en Premiere al desvincularlo.
  const a1 = tramosDeAudio(plan)
    .filter(({ segmento: s }) => sondeos[s.fuente]?.tieneAudio)
    .map(({ segmento: s, inicio, fin, entrada, salida }) => clip({ fuente: s.fuente, nombre: s.id, inicio, fin, entrada, salida, audio: true }));
  const a2 = plan.musica
    .filter((m) => m.archivo && sondeos[m.archivo])
    .map((m) => clip({ fuente: m.archivo!, nombre: m.tema, inicio: m.desde, fin: m.hasta, entrada: m.inicioTema, salida: m.inicioTema + m.hasta - m.desde, audio: true, db: m.volumenDb }));
  // SFX con archivo: en A3, enteros, en su punto y con su volumen.
  // SFX con archivo: de A3 en adelante, enteros, en su punto y con su volumen. Si dos se pisan, el segundo sube de pista.
  const pistasSfx: { fin: number; items: string[] }[] = [];
  [...plan.sfx]
    .filter((s) => s.archivo && sondeos[s.archivo])
    .sort((x, y) => x.enLinea - y.enLinea)
    .forEach((s) => {
      const dur = sondeos[s.archivo!].duracion;
      let pista = pistasSfx.find((t) => t.fin <= s.enLinea);
      if (!pista) pistasSfx.push((pista = { fin: 0, items: [] }));
      pista.fin = s.enLinea + dur;
      pista.items.push(clip({ fuente: s.archivo!, nombre: s.descripcion, inicio: s.enLinea, fin: s.enLinea + dur, entrada: 0, salida: dur, audio: true, db: s.volumenDb }));
    });

  const marcador = (nombreM: string, comentario: string, desde: number, hasta?: number) =>
    `<marker><name>${esc(nombreM)}</name><comment>${esc(comentario)}</comment><in>${f(desde)}</in><out>${hasta === undefined ? -1 : f(hasta)}</out></marker>`;
  const marcadores = [
    ...linea.filter(({ segmento: s }) => s.espejar).map(({ segmento: s, inicio, fin }) =>
      marcador("Voltear", `${s.id}: toma espejada, aplicar Volteo horizontal`, inicio, fin)),
    ...plan.broll.filter((b) => b.espejar || b.desenfoque > 0).map((b) =>
      marcador(
        b.desenfoque > 0 ? "Desenfocar" : "Voltear",
        [b.espejar ? "Volteo horizontal" : "", b.desenfoque > 0 ? `Desenfoque gaussiano (${b.desenfoque}) para tapar datos privados` : ""].filter(Boolean).join(" · "),
        b.enLinea,
        b.enLinea + b.salida - b.entrada,
      )),
    ...plan.estructura.map((t) => marcador(`Tramo: ${t.nombre}`, t.objetivo, t.desde, t.hasta)),
    ...plan.textos.map((t) => marcador(`Texto (${t.estilo})`, `${t.texto}${t.mogrt ? ` · MOGRT: ${t.mogrt}` : ""}`, t.desde, t.hasta)),
    ...plan.patrones.map((pt) =>
      marcador(
        `Patrón de ${pt.tipo}`,
        [
          pt.lineas.map((l) => `${l.rol}: ${l.texto}`).join(" / "),
          `animación: ${pt.animacion === "alternada" ? pt.lineas.map((_, i) => (i % 2 === 0 ? "SLIDE LEFT" : "SLIDE RIGHT")).join(", ") : pt.animacion}`,
          pt.glow ? "glow en dos fases en la clave" : "",
          pt.fusion === "superposicion" ? "fusión: Superposición, sin sombras" : pt.fusion === "diferencia" ? "fusión: Diferencia" : "",
          "TR - Drop Shadow x2 y RGB + NOISE",
        ].filter(Boolean).join(" · "),
        pt.desde,
        pt.hasta,
      ),
    ),
    ...plan.pantallas.map((pa) =>
      marcador(
        `Pantalla ${pa.estilo}`,
        [
          `fondo: ${pa.fondo}`,
          pa.detalle && `detalle: ${pa.detalle}`,
          pa.ambiente.length && `ambiente desenfocado: ${pa.ambiente.join(", ")}`,
          pa.protagonista && `protagonista: ${pa.protagonista}`,
          pa.textura && `textura: ${pa.textura} (Diferencia 50 %)`,
          pa.entrada === "extrema" ? "entrada: Extreme Zoom Out 170 → 115 con distorsión de lente desde -50" : "entrada: zoom out 120 → 100 + desenfoque 25 → 0 en 0,7 s",
          "ajuste: Off Black + Noise (Diferencia, ruido 18 %) y bordes desenfocados",
          pa.nota,
        ].filter(Boolean).join(" · "),
        pa.desde,
        pa.hasta,
      ),
    ),
    ...plan.motion.filter((m) => !m.archivoMov && !esImagen(m.archivoWebm)).map((m) => marcador(`Motion (falta render): ${m.id}`, m.descripcion, m.enLinea, m.enLinea + m.duracion)),
    ...plan.zooms.map((z) => marcador(z.tipo === "suave" ? `Zoom ${Math.round(z.desde * 1000) / 10} → ${Math.round(z.escala * 1000) / 10} en ${(z.rampa ?? CURVAS_DE_ZOOM[z.curva].rampa).toFixed(2)} s${(z.rampa ?? CURVAS_DE_ZOOM[z.curva].rampa) > z.duracion + 0.01 ? " (la toma lo corta antes)" : ""}, ${CURVAS_DE_ZOOM[z.curva].preset || z.curva}${z.hacia === "centro" ? "" : ` (hacia la ${z.hacia})`}` : `Zoom ${z.escala}x (corte)`, `${z.duracion} s`, z.enLinea, z.enLinea + z.duracion)),
    ...plan.sfx.map((s) => marcador("SFX", s.descripcion, s.enLinea)),
    ...plan.musica.filter((m) => !m.archivo).map((m) => marcador("Música (bajar)", `${m.tema} ${m.link} · ${m.volumenDb} dB`, m.desde, m.hasta)),
    ...linea
      .filter(({ segmento: s }) => s.reencuadre)
      .map(({ segmento: s, inicio, fin }) =>
        marcador("Reencuadre", `centro x ${s.reencuadre!.centroX}, y ${s.reencuadre!.centroY}, zoom ${s.reencuadre!.zoom}`, inicio, fin),
      ),
  ];

  const track = (items: string[]) => `<track>${items.join("")}</track>`;
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    "<!DOCTYPE xmeml>",
    '<xmeml version="4">',
    '<sequence id="sequence-1">',
    `<name>${esc(nombre)}</name>`,
    `<duration>${f(duracionTotal(plan))}</duration>`,
    R,
    "<media>",
    "<video>",
    `<format><samplecharacteristics>${R}<width>${ancho}</width><height>${alto}</height><pixelaspectratio>square</pixelaspectratio><fielddominance>none</fielddominance></samplecharacteristics></format>`,
    track(v1),
    track(v2),
    ...(pistasMotion.length ? pistasMotion.map((t) => track(t.items)) : [track([])]),
    "</video>",
    "<audio>",
    "<numOutputChannels>2</numOutputChannels>",
    "<format><samplecharacteristics><depth>16</depth><samplerate>48000</samplerate></samplecharacteristics></format>",
    track(a1),
    track(a2),
    ...pistasSfx.map((t) => track(t.items)),
    "</audio>",
    "</media>",
    ...marcadores,
    "</sequence>",
    "</xmeml>",
    "",
  ].join("\n");
}
