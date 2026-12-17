/**
 * ANÁLISIS DEL MATERIAL: los ojos y los oídos del agente.
 * Todo corre local con FFmpeg y Whisper; no sube el material a ningún lado.
 */
import fs from "node:fs/promises";
import { zonaSegura, filtroZona, type Destino } from "./zonas.ts";
import path from "node:path";
import { config, correr, correrOFallar } from "./config.ts";

export interface Sondeo {
  archivo: string;
  duracion: number;
  ancho: number;
  alto: number;
  fps: number;
  tieneAudio: boolean;
}

export interface Palabra {
  palabra: string;
  inicio: number;
  fin: number;
}

export interface FraseTranscripta {
  inicio: number;
  fin: number;
  texto: string;
  palabras: Palabra[];
}

export interface Intervalo {
  inicio: number;
  fin: number;
}

export interface AnalisisArchivo {
  sondeo: Sondeo;
  sonoridadLufs: number | null;
  silencios: Intervalo[];
  cambiosDePlano: number[];
  transcripcion: FraseTranscripta[];
  muletillas: Palabra[];
}

const MULETILLAS = new Set(["eh", "ehh", "em", "emm", "mmm", "este", "bueno", "osea", "o sea", "tipo", "digamos", "nada"]);

function fpsDe(texto: string | undefined): number {
  if (!texto) return 0;
  const [a, b] = texto.split("/").map(Number);
  return b ? a / b : a;
}

/** true si el video trae una rotación de 90° o 270° en sus metadatos (típico de celular). */
export function girado(v?: { tags?: { rotate?: string }; side_data_list?: { rotation?: number }[] }): boolean {
  const grados = v?.side_data_list?.find((d) => d.rotation !== undefined)?.rotation ?? Number(v?.tags?.rotate ?? 0);
  return Math.abs(Math.round(grados / 90)) % 2 === 1;
}

export async function sondear(archivo: string): Promise<Sondeo> {
  const r = await correrOFallar(config.ffprobe, [
    "-v", "error", "-print_format", "json", "-show_format", "-show_streams", archivo,
  ]);
  const datos = JSON.parse(r.stdout) as {
    format: { duration?: string };
    streams: { codec_type: string; width?: number; height?: number; avg_frame_rate?: string; r_frame_rate?: string; tags?: { rotate?: string }; side_data_list?: { rotation?: number }[] }[];
  };
  const video = datos.streams.find((s) => s.codec_type === "video");
  return {
    archivo,
    duracion: Number(datos.format.duration ?? 0),
    // FFmpeg aplica solo la rotación al decodificar: con ±90° el cuadro que llega tiene ancho y alto cruzados.
    ancho: (girado(video) ? video?.height : video?.width) ?? 0,
    alto: (girado(video) ? video?.width : video?.height) ?? 0,
    fps: fpsDe(video?.avg_frame_rate) || fpsDe(video?.r_frame_rate),
    tieneAudio: datos.streams.some((s) => s.codec_type === "audio"),
  };
}

/** Lee la salida de silencedetect. */
export function leerSilencios(stderr: string, duracion: number): Intervalo[] {
  const out: Intervalo[] = [];
  let inicio: number | null = null;
  for (const linea of stderr.split(/\r?\n/)) {
    const a = linea.match(/silence_start: (-?[\d.]+)/);
    if (a) inicio = Math.max(0, Number(a[1]));
    const b = linea.match(/silence_end: ([\d.]+)/);
    if (b && inicio !== null) {
      out.push({ inicio, fin: Number(b[1]) });
      inicio = null;
    }
  }
  if (inicio !== null) out.push({ inicio, fin: duracion });
  return out;
}

/** Lee los tiempos de los cuadros que pasan el filtro de cambio de escena (showinfo). */
export function leerCambiosDePlano(stderr: string): number[] {
  const tiempos: number[] = [];
  for (const m of stderr.matchAll(/pts_time:([\d.]+)/g)) tiempos.push(Number(Number(m[1]).toFixed(2)));
  return tiempos;
}

/** Lee la sonoridad integrada (LUFS) del resumen de ebur128. */
export function leerSonoridad(stderr: string): number | null {
  const resumen = stderr.slice(stderr.lastIndexOf("Summary:"));
  const m = resumen.match(/I:\s+(-?[\d.]+) LUFS/);
  return m ? Number(m[1]) : null;
}

/** Convierte el JSON de Whisper (openai-whisper o whisper-ctranslate2) en frases con palabras. */
export function leerTranscripcion(json: unknown): FraseTranscripta[] {
  const segs = (json as { segments?: unknown[] })?.segments ?? [];
  return segs.map((s) => {
    const seg = s as { start: number; end: number; text: string; words?: { word: string; start: number; end: number }[] };
    return {
      inicio: seg.start,
      fin: seg.end,
      texto: seg.text.trim(),
      palabras: (seg.words ?? []).map((w) => ({ palabra: w.word.trim(), inicio: w.start, fin: w.end })),
    };
  });
}

function normalizar(p: string): string {
  return p.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zñ ]/g, "").trim();
}

export function encontrarMuletillas(frases: FraseTranscripta[]): Palabra[] {
  return frases.flatMap((f) => f.palabras.filter((p) => MULETILLAS.has(normalizar(p.palabra))));
}

async function silencios(archivo: string, duracion: number): Promise<Intervalo[]> {
  const r = await correr(config.ffmpeg, [
    "-hide_banner", "-nostats", "-i", archivo, "-vn", "-af", "silencedetect=noise=-35dB:d=0.35", "-f", "null", "-",
  ]);
  return leerSilencios(r.stderr, duracion);
}

async function cambiosDePlano(archivo: string): Promise<number[]> {
  const r = await correr(config.ffmpeg, [
    "-hide_banner", "-nostats", "-i", archivo, "-an",
    "-vf", "scale=320:-2,select='gt(scene,0.3)',showinfo", "-f", "null", "-",
  ]);
  return leerCambiosDePlano(r.stderr);
}

async function sonoridad(archivo: string): Promise<number | null> {
  const r = await correr(config.ffmpeg, ["-hide_banner", "-nostats", "-i", archivo, "-vn", "-af", "ebur128", "-f", "null", "-"]);
  return leerSonoridad(r.stderr);
}

export async function transcribir(archivo: string, carpeta: string): Promise<FraseTranscripta[]> {
  await fs.mkdir(carpeta, { recursive: true });
  const args = [
    archivo, "--model", config.whisperModelo, "--language", config.idioma,
    "--word_timestamps", "True", "--output_format", "json", "--output_dir", carpeta,
  ];
  if (config.whisper.includes("ctranslate2")) args.push("--device", config.whisperDispositivo);
  await correrOFallar(config.whisper, args);
  const base = path.basename(archivo, path.extname(archivo));
  const json = JSON.parse(await fs.readFile(path.join(carpeta, `${base}.json`), "utf8"));
  return leerTranscripcion(json);
}

export async function analizarArchivo(archivo: string, carpeta: string, opciones: { transcribir: boolean }): Promise<AnalisisArchivo> {
  const sondeo = await sondear(archivo);
  const [sil, planos, lufs] = await Promise.all([
    sondeo.tieneAudio ? silencios(archivo, sondeo.duracion) : Promise.resolve([]),
    sondeo.ancho ? cambiosDePlano(archivo) : Promise.resolve([]),
    sondeo.tieneAudio ? sonoridad(archivo) : Promise.resolve(null),
  ]);
  const transcripcion = opciones.transcribir && sondeo.tieneAudio ? await transcribir(archivo, path.join(carpeta, "transcripciones")) : [];
  return {
    sondeo,
    sonoridadLufs: lufs,
    silencios: sil,
    cambiosDePlano: planos,
    transcripcion,
    muletillas: encontrarMuletillas(transcripcion),
  };
}

/** Saca fotogramas chicos en los tiempos pedidos, para que el agente vea las tomas. */
export async function extraerFotogramas(archivo: string, tiempos: number[], carpeta: string, ancho = 480): Promise<string[]> {
  await fs.mkdir(carpeta, { recursive: true });
  const base = path.basename(archivo, path.extname(archivo)).replace(/[^\w-]/g, "_");
  const rutas: string[] = [];
  for (const t of tiempos) {
    const ruta = path.join(carpeta, `${base}_${t.toFixed(2)}.jpg`);
    await correrOFallar(config.ffmpeg, [
      "-hide_banner", "-loglevel", "error", "-y", "-ss", String(t), "-i", archivo,
      "-frames:v", "1", "-vf", `scale=${ancho}:-2`, "-q:v", "4", ruta,
    ]);
    rutas.push(ruta);
  }
  return rutas;
}

/** Resumen compacto para el agente: transcripción con tiempos, silencios largos, planos. */
export function resumenParaAgente(a: AnalisisArchivo): string {
  const s = a.sondeo;
  const lineas = [
    `# ${s.archivo}`,
    `Duración ${s.duracion.toFixed(1)} s · ${s.ancho}x${s.alto} · ${s.fps.toFixed(2)} fps · audio: ${s.tieneAudio ? "sí" : "no"}` +
      (a.sonoridadLufs !== null ? ` · sonoridad ${a.sonoridadLufs} LUFS` : ""),
    `Cambios de plano (s): ${a.cambiosDePlano.slice(0, 80).join(", ") || "ninguno detectado"}`,
    `Silencios de 0,35 s o más: ${a.silencios.map((x) => `${x.inicio.toFixed(2)}-${x.fin.toFixed(2)}`).join(", ") || "ninguno"}`,
    `Muletillas: ${a.muletillas.map((m) => `"${m.palabra}"@${m.inicio.toFixed(2)}`).join(", ") || "ninguna"}`,
    "",
    "## Transcripción",
    ...a.transcripcion.map((f) => `[${f.inicio.toFixed(2)}-${f.fin.toFixed(2)}] ${f.texto}`),
  ];
  return lineas.join("\n");
}

/**
 * Hoja de contactos: una sola imagen con N fotogramas seguidos de un tramo (grilla), para ver
 * transiciones, zooms y cortes rápidos que se pierden entre fotogramas sueltos.
 */
/** Si se pide, pinta la zona segura sobre cada cuadro (rojo = lo que tapa la interfaz). */
async function capaZona(archivo: string, destino?: Destino): Promise<string> {
  if (!destino) return "";
  const s = await sondear(archivo);
  if (!s.ancho || !s.alto) return "";
  return filtroZona(zonaSegura(s.ancho, s.alto, destino), s.ancho, s.alto, 0.3) + ",";
}

export async function hojaDeContactos(
  archivo: string,
  desde: number,
  hasta: number,
  carpeta: string,
  opciones: { columnas?: number; filas?: number; ancho?: number; zona?: Destino } = {},
): Promise<string> {
  const columnas = opciones.columnas ?? 4;
  const filas = opciones.filas ?? 3;
  const cuadros = columnas * filas;
  const duracion = Math.max(0.1, hasta - desde);
  await fs.mkdir(carpeta, { recursive: true });
  const base = path.basename(archivo, path.extname(archivo)).replace(/[^\w-]/g, "_");
  const ruta = path.join(carpeta, `${base}_${desde.toFixed(2)}-${hasta.toFixed(2)}_hoja.jpg`);
  await correrOFallar(config.ffmpeg, [
    "-hide_banner", "-loglevel", "error", "-y",
    "-ss", String(desde), "-t", String(duracion), "-i", archivo,
    "-vf", `fps=${(cuadros / duracion).toFixed(4)},${await capaZona(archivo, opciones.zona)}scale=${opciones.ancho ?? 240}:-2,tile=${columnas}x${filas}:padding=4:margin=4`,
    "-frames:v", "1", "-q:v", "4", ruta,
  ]);
  return ruta;
}
