/**
 * Análisis de temas musicales para elegir la pista: reparto de energía en graves, medios (donde vive la voz) y
 * agudos, tempo estimado y modo (mayor o menor) estimado. Todo con FFmpeg y cálculo propio, sin librerías.
 */
import { spawn } from "node:child_process";
import fs from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import { config, correrOFallar } from "./config.ts";
import { sondear } from "./analisis.ts";

export const BANDAS = {
  graves: [20, 250],
  medios: [300, 3400], // la zona de la voz: si el tema está cargado acá, pisa al que habla
  agudos: [4000, 16000],
} as const;

export interface AnalisisTema {
  archivo: string;
  nombre: string;
  duracion: number;
  ventana: { desde: number; hasta: number };
  /** Reparto de la energía entre las tres bandas, en % (suma ~100). */
  energia: { graves: number; medios: number; agudos: number };
  /** Cuánto compite con la voz: bajo, medio o alto (según el % de medios percibidos; ruido rosa da ~67 %). */
  choqueConVoz: "bajo" | "medio" | "alto";
  bpm: number | null;
  /** Qué tan marcado es el pulso (0 a 1): alto = rítmica, bajo = ambiental. */
  pulso: number;
  tipo: "rítmica" | "ambiental";
  tonalidad: { tonica: string; modo: "mayor" | "menor"; confianza: number } | null;
  sonoridadLufs: number | null;
  /** Segundos donde la energía sube fuerte (drops, entradas): para hacerlos coincidir con un cambio del video. */
  momentos: { segundo: number; subidaDb: number }[];
  /**
   * Subidas del propio tema (riser, redoble, build): la energía crece de forma sostenida de `desde` a `hasta`.
   * `hasta` es el golpe donde conviene cambiar de tema o de tramo.
   */
  risers: { desde: number; hasta: number; subidaDb: number }[];
  /** Cierres de frase de 4 compases estimados con el BPM y anclados en el golpe más fuerte: puntos para cortar
   * o cambiar de tema. Son estimados: se confirman escuchando. */
  finesDeFrase: number[];
  /** En una carpeta: qué % de los temas tiene menos medios que este (0 = el que menos pisa la voz). */
  percentilMedios?: number;
}

const NOTAS = ["Do", "Do#", "Re", "Re#", "Mi", "Fa", "Fa#", "Sol", "Sol#", "La", "La#", "Si"];
// Perfiles de Krumhansl-Kessler.
const PERFIL_MAYOR = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
const PERFIL_MENOR = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];

export function choqueDe(medios: number): AnalisisTema["choqueConVoz"] {
  // Con ponderación A: ruido rosa da ~67 % de medios.
  return medios >= 75 ? "alto" : medios >= 55 ? "medio" : "bajo";
}

/** Ventana de análisis: hasta 60 s del medio del tema (salta intros y finales). */
export function ventanaDe(duracion: number, largo = 60) {
  if (duracion <= largo) return { desde: 0, hasta: duracion };
  const desde = Math.max(0, duracion / 2 - largo / 2);
  return { desde, hasta: desde + largo };
}

/** Decodifica a PCM mono float32. */
async function pcm(archivo: string, desde: number, largo: number, frecuencia: number): Promise<Float32Array> {
  return new Promise((resolve, reject) => {
    const hijo = spawn(
      config.ffmpeg,
      ["-v", "error", "-ss", String(desde), "-t", String(largo), "-i", archivo, "-ac", "1", "-ar", String(frecuencia), "-f", "f32le", "-"],
      { windowsHide: true },
    );
    const trozos: Buffer[] = [];
    let err = "";
    hijo.stdout.on("data", (d: Buffer) => trozos.push(d));
    hijo.stderr.on("data", (d) => (err += d));
    hijo.on("error", reject);
    hijo.on("close", (codigo) => {
      if (codigo !== 0) return reject(new Error(`ffmpeg no pudo leer ${archivo}: ${err.slice(-500)}`));
      const b = Buffer.concat(trozos);
      const copia = new ArrayBuffer(b.length - (b.length % 4));
      new Uint8Array(copia).set(b.subarray(0, copia.byteLength));
      resolve(new Float32Array(copia));
    });
  });
}

/** FFT radix-2 en el lugar. */
export function fft(re: Float64Array, im: Float64Array) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let largo = 2; largo <= n; largo <<= 1) {
    const ang = (-2 * Math.PI) / largo;
    for (let i = 0; i < n; i += largo) {
      for (let k = 0; k < largo / 2; k++) {
        const c = Math.cos(ang * k);
        const s = Math.sin(ang * k);
        const a = i + k;
        const b = a + largo / 2;
        const tr = re[b] * c - im[b] * s;
        const ti = re[b] * s + im[b] * c;
        re[b] = re[a] - tr;
        im[b] = im[a] - ti;
        re[a] += tr;
        im[a] += ti;
      }
    }
  }
}

/** Espectro de potencia promedio y cromagrama (energía por nota) de una señal. */
export function espectro(senal: Float32Array, frecuencia: number, n = 4096) {
  const potencia = new Float64Array(n / 2);
  const croma = new Float64Array(12);
  const ventana = new Float64Array(n).map((_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (n - 1)));
  let cuadros = 0;
  for (let ini = 0; ini + n <= senal.length; ini += n / 2) {
    const re = new Float64Array(n);
    const im = new Float64Array(n);
    for (let i = 0; i < n; i++) re[i] = senal[ini + i] * ventana[i];
    fft(re, im);
    for (let k = 1; k < n / 2; k++) {
      const p = re[k] * re[k] + im[k] * im[k];
      potencia[k] += p;
      const f = (k * frecuencia) / n;
      if (f >= 65 && f <= 2100) {
        const nota = Math.round(12 * Math.log2(f / 261.6256)); // 0 = Do central
        croma[((nota % 12) + 12) % 12] += Math.sqrt(p);
      }
    }
    cuadros++;
  }
  return { potencia, croma, cuadros, resolucion: frecuencia / n };
}

/** Ponderación A (cómo percibe el oído cada frecuencia), como factor de potencia. */
export function ponderacionA(f: number) {
  const f2 = f * f;
  const ra = (12194 ** 2 * f2 * f2) / ((f2 + 20.6 ** 2) * Math.sqrt((f2 + 107.7 ** 2) * (f2 + 737.9 ** 2)) * (f2 + 12194 ** 2));
  return (ra * 1.2589) ** 2; // +2 dB normaliza a 1 en 1 kHz
}

/** Reparto percibido (ponderación A): sin ella los graves se llevan casi toda la energía de cualquier tema. */
export function repartoDeBandas(potencia: Float64Array, resolucion: number) {
  const suma = (lo: number, hi: number) => {
    let t = 0;
    for (let k = Math.ceil(lo / resolucion); k <= Math.floor(hi / resolucion) && k < potencia.length; k++)
      t += potencia[k] * ponderacionA(k * resolucion);
    return t;
  };
  const g = suma(...BANDAS.graves);
  const m = suma(...BANDAS.medios);
  const a = suma(...BANDAS.agudos);
  const total = g + m + a || 1;
  const pct = (x: number) => Math.round((1000 * x) / total) / 10;
  return { graves: pct(g), medios: pct(m), agudos: pct(a) };
}

function correlacion(x: number[], y: number[]) {
  const mx = x.reduce((s, v) => s + v, 0) / x.length;
  const my = y.reduce((s, v) => s + v, 0) / y.length;
  let num = 0, dx = 0, dy = 0;
  for (let i = 0; i < x.length; i++) {
    num += (x[i] - mx) * (y[i] - my);
    dx += (x[i] - mx) ** 2;
    dy += (y[i] - my) ** 2;
  }
  return num / (Math.sqrt(dx * dy) || 1);
}

/** Tonalidad estimada (Krumhansl): la tónica y el modo cuyo perfil mejor correlaciona con el cromagrama. */
export function tonalidadDe(croma: Float64Array): AnalisisTema["tonalidad"] {
  const c = Array.from(croma);
  if (c.every((v) => v === 0)) return null;
  const puntajes: { tonica: string; modo: "mayor" | "menor"; r: number }[] = [];
  for (let t = 0; t < 12; t++) {
    const rotado = c.map((_, i) => c[(i + t) % 12]);
    puntajes.push({ tonica: NOTAS[t], modo: "mayor", r: correlacion(rotado, PERFIL_MAYOR) });
    puntajes.push({ tonica: NOTAS[t], modo: "menor", r: correlacion(rotado, PERFIL_MENOR) });
  }
  puntajes.sort((a, b) => b.r - a.r);
  const [mejor, segunda] = puntajes;
  void segunda;
  // confianza = correlación con el perfil (0 a 1). Debajo de 0,6 la tonalidad no es clara (ruido, percusión, drones).
  const confianza = Math.round(Math.max(0, mejor.r) * 100) / 100;
  return { tonica: mejor.tonica, modo: mejor.modo, confianza };
}

/**
 * Tempo por autocorrelación de la envolvente de ataques (cuadros de 512 muestras).
 * Devuelve el BPM entre 60 y 180 y qué tan marcado es el pulso.
 */
/**
 * Momentos de subida: nivel por medio segundo, y donde el promedio de los 2 s siguientes supera al de los 2 s
 * anteriores por 4 dB o más. Devuelve hasta 5, de mayor a menor subida, separados por al menos 4 s.
 */
export function momentosDe(senal: Float32Array, frecuencia: number, maximo = 5) {
  const paso = Math.floor(frecuencia / 2);
  const niveles: number[] = [];
  for (let i = 0; i + paso <= senal.length; i += paso) {
    let e = 0;
    for (let j = 0; j < paso; j++) e += senal[i + j] ** 2;
    niveles.push(10 * Math.log10(e / paso + 1e-10));
  }
  const prom = (a: number, b: number) => niveles.slice(a, b).reduce((x, y) => x + y, 0) / Math.max(1, b - a);
  const candidatos: { segundo: number; subidaDb: number }[] = [];
  for (let i = 4; i + 4 <= niveles.length; i++) {
    const antes = prom(i - 4, i);
    const subida = prom(i, i + 4) - antes;
    // La entrada desde silencio al principio no es un drop.
    if (i / 2 < 4 || antes < -50) continue;
    if (subida >= 4) candidatos.push({ segundo: i / 2, subidaDb: Math.round(subida * 10) / 10 });
  }
  candidatos.sort((a, b) => b.subidaDb - a.subidaDb);
  const elegidos: typeof candidatos = [];
  for (const c of candidatos) {
    if (elegidos.every((e) => Math.abs(e.segundo - c.segundo) >= 4)) elegidos.push(c);
    if (elegidos.length === maximo) break;
  }
  return elegidos.sort((a, b) => a.segundo - b.segundo);
}

/**
 * Risers del tema: nivel cada 0,25 s; se buscan tramos de 2 a 8 s con una subida sostenida (recta que ajusta bien,
 * R² ≥ 0,7). Después se afina cada uno: `hasta` es el primer punto donde el nivel ya llegó a su techo (a 1 dB del
 * máximo del tramo), que es el golpe; `desde`, el último punto bajo antes de la subida. Quedan los de 4 dB o más,
 * separados por al menos 4 s, hasta `maximo`.
 */
export function risersDe(senal: Float32Array, frecuencia: number, maximo = 5) {
  const paso = Math.floor(frecuencia / 4);
  const crudos: number[] = [];
  for (let i = 0; i + paso <= senal.length; i += paso) {
    let e = 0;
    for (let j = 0; j < paso; j++) e += senal[i + j] ** 2;
    crudos.push(10 * Math.log10(e / paso + 1e-10));
  }
  // Promedio centrado de 0,75 s: los golpes del beat no cortan la subida.
  const niveles = crudos.map((_, i) => {
    const v = crudos.slice(Math.max(0, i - 1), i + 2);
    return v.reduce((x, y) => x + y, 0) / v.length;
  });
  const recta = (a: number, b: number) => {
    const n = b - a;
    const ys = niveles.slice(a, b);
    const mx = (n - 1) / 2;
    const my = ys.reduce((x, y) => x + y, 0) / n;
    let sxy = 0, sxx = 0, syy = 0;
    for (let i = 0; i < n; i++) {
      sxy += (i - mx) * (ys[i] - my);
      sxx += (i - mx) ** 2;
      syy += (ys[i] - my) ** 2;
    }
    return { pendiente: sxy / (sxx || 1), r2: syy > 0 ? (sxy * sxy) / (sxx * syy) : 0, minimo: Math.min(...ys) };
  };
  const candidatos: { desde: number; hasta: number; subidaDb: number }[] = [];
  for (let fin = 8; fin <= niveles.length; fin++) {
    for (const seg of [8, 6, 4, 3, 2]) {
      const ini = fin - seg * 4;
      if (ini < 0) continue;
      const a = recta(ini, fin);
      // Una subida desde silencio total es una entrada, no un riser.
      if (a.minimo < -60 || a.pendiente * (fin - ini - 1) < 4 || a.r2 < 0.7) continue;
      // Afinar: el golpe es donde el nivel llega a su techo; el arranque, el último punto bajo antes.
      const techo = Math.max(...niveles.slice(ini, fin));
      let h = ini;
      while (h < fin - 1 && niveles[h] < techo - 1) h++;
      const piso = Math.min(...niveles.slice(ini, h + 1));
      let d = h;
      while (d > ini && niveles[d - 1] > piso + 1) d--;
      if (d > ini) d--;
      const subida = niveles[h] - niveles[d];
      if (subida >= 4 && h - d >= 6) candidatos.push({ desde: d / 4, hasta: h / 4, subidaDb: Math.round(subida * 10) / 10 });
      break;
    }
  }
  candidatos.sort((a, b) => b.subidaDb - a.subidaDb);
  const elegidos: typeof candidatos = [];
  for (const c of candidatos) {
    if (elegidos.every((e) => Math.abs(e.hasta - c.hasta) >= 4)) elegidos.push(c);
    if (elegidos.length === maximo) break;
  }
  return elegidos.sort((a, b) => a.hasta - b.hasta);
}

/** Cierres de frase de 4 compases (16 tiempos) a partir de un golpe ancla, dentro del tema. */
export function finesDeFraseDe(bpm: number | null, ancla: number | null, duracion: number, maximo = 12): number[] {
  if (!bpm || ancla === null) return [];
  const frase = (16 * 60) / bpm;
  const primero = ancla - Math.floor(ancla / frase) * frase;
  const out: number[] = [];
  for (let t = primero; t <= duracion && out.length < maximo; t += frase) if (t > 0.5) out.push(Math.round(t * 10) / 10);
  return out;
}

export function tempoDe(senal: Float32Array, frecuencia: number) {
  // Flujo espectral: suma de los aumentos de magnitud por banda entre cuadros. Un tono sostenido no suma nada.
  const n = 1024;
  const salto = 256;
  const ventana = new Float64Array(n).map((_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (n - 1)));
  const maxK = Math.min(n / 2, Math.floor((5000 * n) / frecuencia));
  let pico = 0;
  for (const v of senal) pico = Math.max(pico, Math.abs(v));
  const escala = pico > 0 ? 1 / pico : 1; // nivel normalizado: el umbral no depende del volumen del tema
  let previo: Float64Array | null = null;
  const ataques: number[] = [];
  for (let ini = 0; ini + n <= senal.length; ini += salto) {
    const re = new Float64Array(n);
    const im = new Float64Array(n);
    for (let i = 0; i < n; i++) re[i] = senal[ini + i] * escala * ventana[i];
    fft(re, im);
    const mag = new Float64Array(maxK);
    for (let k = 1; k < maxK; k++) mag[k] = Math.log1p(100 * Math.hypot(re[k], im[k]));
    let flujo = 0;
    if (previo) for (let k = 1; k < maxK; k++) flujo += Math.max(0, mag[k] - previo[k]);
    ataques.push(flujo);
    previo = mag;
  }
  const media = ataques.reduce((s, v) => s + v, 0) / (ataques.length || 1);
  const o = ataques.map((v) => v - media);
  const cuadrosPorSeg = frecuencia / salto;
  const r0 = o.reduce((s, v) => s + v * v, 0) || 1;
  let mejor = { bpm: 0, r: -Infinity };
  const crudos: number[] = [];
  for (let bpm = 60; bpm <= 180; bpm += 0.5) {
    const lag = (60 / bpm) * cuadrosPorSeg;
    const l0 = Math.floor(lag);
    const f = lag - l0;
    let r = 0;
    for (let i = 0; i + l0 + 1 < o.length; i++) r += o[i] * (o[i + l0] * (1 - f) + o[i + l0 + 1] * f);
    // Leve preferencia por tempos cercanos a 100 para evitar dobles y mitades.
    const peso = Math.exp(-0.5 * (Math.log2(bpm / 100) / 0.9) ** 2);
    crudos.push(r);
    if (r * peso > mejor.r) mejor = { bpm, r: r * peso };
  }
  // Pulso: cuánto sobresale el mejor tempo sobre el resto (una señal sin beat da una curva plana).
  const orden = [...crudos].sort((a, b) => a - b);
  const mediana = orden[Math.floor(orden.length / 2)];
  const picoR = orden[orden.length - 1];
  // Con muy poco movimiento espectral (pads, drones) no hay pulso, aunque la curva tenga un pico.
  const pulso = media < 8 ? 0 : Math.max(0, Math.min(1, (picoR - mediana) / r0));
  return { bpm: mejor.r > 0 ? Math.round(mejor.bpm) : null, pulso: Math.round(pulso * 100) / 100 };
}

async function sonoridad(archivo: string, desde: number, largo: number): Promise<number | null> {
  const r = await correrOFallar(config.ffmpeg, [
    "-hide_banner", "-nostats", "-ss", String(desde), "-t", String(largo), "-i", archivo, "-af", "ebur128", "-f", "null", "-",
  ]);
  const m = /I:\s+(-?[\d.]+) LUFS/.exec(r.stderr.split("Summary:").pop() ?? "");
  return m ? Number(m[1]) : null;
}

export async function analizarTema(archivo: string): Promise<AnalisisTema> {
  const s = await sondear(archivo);
  if (!s.tieneAudio) throw new Error(`${archivo} no tiene audio`);
  const ventana = ventanaDe(s.duracion);
  const largo = ventana.hasta - ventana.desde;
  const [alta, baja, completa, lufs] = await Promise.all([
    pcm(archivo, ventana.desde, largo, 32000),
    pcm(archivo, ventana.desde, largo, 11025),
    pcm(archivo, 0, Math.min(s.duracion, 600), 4000),
    sonoridad(archivo, ventana.desde, largo),
  ]);
  const esp = espectro(alta, 32000, 8192);
  const energia = repartoDeBandas(esp.potencia, esp.resolucion);
  const tono = espectro(baja, 11025, 8192);
  const { bpm, pulso } = tempoDe(baja, 11025);
  const momentos = momentosDe(completa, 4000);
  const risers = risersDe(completa, 4000);
  // El ancla de las frases es el golpe más fuerte: el drop más grande o, si no hay, el final del riser más grande.
  const ancla = [...momentos].sort((a, b) => b.subidaDb - a.subidaDb)[0]?.segundo
    ?? [...risers].sort((a, b) => b.subidaDb - a.subidaDb)[0]?.hasta ?? null;
  return {
    archivo,
    nombre: path.basename(archivo),
    duracion: Math.round(s.duracion * 10) / 10,
    ventana: { desde: Math.round(ventana.desde), hasta: Math.round(ventana.hasta) },
    energia,
    choqueConVoz: choqueDe(energia.medios),
    bpm,
    pulso,
    tipo: pulso >= 0.2 ? "rítmica" : "ambiental",
    // Sin pulso claro el BPM no significa nada.
    ...(pulso < 0.2 ? { bpm: null } : {}),
    tonalidad: tonalidadDe(tono.croma),
    sonoridadLufs: lufs,
    momentos,
    risers,
    finesDeFrase: finesDeFraseDe(pulso < 0.2 ? null : bpm, ancla, s.duracion),
  };
}

const EXTENSIONES = new Set([".mp3", ".wav", ".aif", ".aiff", ".m4a", ".flac", ".ogg", ".aac", ".opus", ".wma", ".mp4", ".mov", ".m4v", ".mpeg", ".mpg", ".webm", ".mkv"]);

export async function listarAudios(carpeta: string, recursivo = true): Promise<string[]> {
  const out: string[] = [];
  for (const e of await fs.readdir(carpeta, { withFileTypes: true })) {
    if (e.name.startsWith(".")) continue;
    const ruta = path.join(carpeta, e.name);
    if (e.isDirectory() && recursivo) out.push(...(await listarAudios(ruta, true)));
    else if (e.isFile() && EXTENSIONES.has(path.extname(e.name).toLowerCase())) out.push(ruta);
  }
  return out.sort();
}

/** Caché por carpeta (.analisis-musica.json), para no volver a analizar temas que no cambiaron. */
export async function analizarCarpeta(
  carpeta: string,
  opciones: { recursivo?: boolean; limite?: number; alAvanzar?: (hechos: number, total: number) => void } = {},
) {
  // La caché va en la carpeta de trabajos, no en la biblioteca de Ger.
  const id = createHash("sha1").update(path.resolve(carpeta)).digest("hex").slice(0, 12);
  const rutaCache = path.join(config.trabajosDir, "_cache-musica", `${id}.json`);
  await fs.mkdir(path.dirname(rutaCache), { recursive: true });
  let cache: Record<string, { mtime: number; analisis: AnalisisTema }> = {};
  try {
    cache = JSON.parse(await fs.readFile(rutaCache, "utf8"));
  } catch {
    /* sin caché */
  }
  const archivos = (await listarAudios(carpeta, opciones.recursivo ?? true)).slice(0, opciones.limite ?? 500);
  const temas: AnalisisTema[] = [];
  const errores: { archivo: string; error: string }[] = [];
  let hechos = 0;
  for (const a of archivos) {
    const mtime = (await fs.stat(a)).mtimeMs;
    const clave = path.relative(carpeta, a);
    try {
      // Un análisis viejo, sin risers, se rehace.
      if (cache[clave]?.mtime === mtime && cache[clave].analisis.risers) temas.push(cache[clave].analisis);
      else {
        const analisis = await analizarTema(a);
        cache[clave] = { mtime, analisis };
        temas.push(analisis);
      }
    } catch (e) {
      errores.push({ archivo: a, error: (e as Error).message });
    }
    opciones.alAvanzar?.(++hechos, archivos.length);
  }
  await fs.writeFile(rutaCache, JSON.stringify(cache, null, 2), "utf8").catch(() => {});
  const medios = temas.map((t) => t.energia.medios).sort((a, b) => a - b);
  const conPercentil = temas.map((t) => ({
    ...t,
    percentilMedios: medios.length > 1 ? Math.round((100 * medios.findIndex((m) => m >= t.energia.medios)) / (medios.length - 1)) : 0,
  }));
  return { temas: conPercentil, errores };
}

export interface FiltroMusica {
  tipo?: "rítmica" | "ambiental";
  modo?: "mayor" | "menor";
  bpmMin?: number;
  bpmMax?: number;
  choqueMaximo?: "bajo" | "medio" | "alto";
}

const ORDEN_CHOQUE = { bajo: 0, medio: 1, alto: 2 };

/** Filtra y ordena de menos a más choque con la voz. */
export function filtrarTemas(temas: AnalisisTema[], f: FiltroMusica) {
  return temas
    .filter((t) => !f.tipo || t.tipo === f.tipo)
    .filter((t) => !f.modo || (t.tonalidad?.modo === f.modo && t.tonalidad.confianza >= 0.6))
    .filter((t) => f.bpmMin === undefined || (t.bpm !== null && t.bpm >= f.bpmMin))
    .filter((t) => f.bpmMax === undefined || (t.bpm !== null && t.bpm <= f.bpmMax))
    .filter((t) => !f.choqueMaximo || ORDEN_CHOQUE[t.choqueConVoz] <= ORDEN_CHOQUE[f.choqueMaximo])
    .sort((a, b) => a.energia.medios - b.energia.medios);
}
