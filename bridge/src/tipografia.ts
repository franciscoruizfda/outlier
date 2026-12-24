/**
 * MEDIDAS DE TEXTO CON LAS FUENTES DE GER (recursos/fuentes de la memoria). Sirve para que el borrador alinee los
 * bordes de los patrones de texto como en Premiere y use los mismos tamaños.
 *
 * Premiere mide el tamaño de fuente en em; libass (el que dibuja el .ass) lo mide por el alto de la celda
 * (ascendente + descendente de Windows). Por eso el tamaño de Ger se convierte antes de escribirlo en el .ass.
 */
import fs from "node:fs/promises";
import path from "node:path";
import opentype from "opentype.js";

export type FuenteTexto = "sf-regular" | "sf-bold" | "garamond-italic";

export interface Tipografia {
  /** Ancho en px de un texto con el tamaño de Premiere (em). */
  ancho(texto: string, fuente: FuenteTexto, tamano: number): number;
  /** Tamaño para el .ass que se ve igual que `tamano` en Premiere. */
  tamanoAss(fuente: FuenteTexto, tamano: number): number;
  /** Cajas de tinta de cada letra (x1, y1, x2, y2 con la línea de base en y = 0), o null si falta esa fuente. */
  cajas?(texto: string, fuente: FuenteTexto, tamano: number): number[][] | null;
  /**
   * Silueta del texto por columnas de 1 px: el punto más alto y el más bajo de la tinta en cada columna
   * (línea de base en y = 0; `desde` es la x de la primera columna). null si falta esa fuente.
   */
  perfil?(texto: string, fuente: FuenteTexto, tamano: number): { desde: number; arriba: number[]; abajo: number[] } | null;
  /** Métricas para libass: alto de celda y ascendente, en em. null si falta esa fuente. */
  metricas?(fuente: FuenteTexto): { celda: number; ascenso: number } | null;
  /** De dónde salen las medidas: "estimadas" o los archivos de fuente usados. */
  origen: string;
}

const FACTOR_ESTIMADO: Record<FuenteTexto, number> = { "sf-regular": 0.4, "sf-bold": 0.43, "garamond-italic": 0.36 };

/** Sin fuentes: un ancho promedio por carácter, medido en el render de prueba con las fuentes de Ger. */
export const TIPOGRAFIA_ESTIMADA: Tipografia = {
  ancho: (texto, fuente, tamano) => texto.length * tamano * FACTOR_ESTIMADO[fuente] * (texto === texto.toUpperCase() && /\p{L}/u.test(texto) ? 1.25 : 1),
  tamanoAss: (_f, tamano) => tamano,
  origen: "estimadas",
};

const BUSCADAS: Record<FuenteTexto, { familia: RegExp; peso: number; cursiva: boolean }> = {
  "sf-regular": { familia: /^sf pro display$/i, peso: 400, cursiva: false },
  "sf-bold": { familia: /^sf pro display$/i, peso: 700, cursiva: false },
  "garamond-italic": { familia: /^apple garamond$/i, peso: 400, cursiva: true },
};

interface Cargada {
  archivo: string;
  font: opentype.Font;
  familia: string;
  peso: number;
  cursiva: boolean;
}

async function archivosDeFuente(carpeta: string): Promise<string[]> {
  const out: string[] = [];
  let entradas;
  try {
    entradas = await fs.readdir(carpeta, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const e of entradas) {
    const ruta = path.join(carpeta, e.name);
    if (e.isDirectory()) out.push(...(await archivosDeFuente(ruta)));
    else if (/\.(ttf|otf)$/i.test(e.name)) out.push(ruta);
  }
  return out;
}

function nombre(font: opentype.Font, clave: string): string {
  const n = (font.names as unknown as Record<string, Record<string, string> | undefined>)[clave];
  return n?.en ?? (n ? Object.values(n)[0] : "") ?? "";
}

/** Lee las fuentes de una carpeta y arma las medidas; si falta alguna, esa usa la estimación. */
export async function tipografiaDeCarpeta(carpeta: string, buscadas = BUSCADAS): Promise<Tipografia> {
  const cargadas: Cargada[] = [];
  for (const archivo of await archivosDeFuente(carpeta)) {
    try {
      const buf = await fs.readFile(archivo);
      const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
      const os2 = font.tables.os2 as { usWeightClass?: number; fsSelection?: number } | undefined;
      const sub = (nombre(font, "preferredSubfamily") || nombre(font, "fontSubfamily")).toLowerCase();
      cargadas.push({
        archivo,
        font,
        familia: nombre(font, "preferredFamily") || nombre(font, "fontFamily"),
        peso: os2?.usWeightClass ?? (/bold/.test(sub) ? 700 : 400),
        cursiva: Boolean((os2?.fsSelection ?? 0) & 1) || /italic|oblique/.test(sub),
      });
    } catch {
      /* archivo que no se puede leer (por ejemplo .ttc): se ignora */
    }
  }
  const elegida = {} as Record<FuenteTexto, Cargada | undefined>;
  for (const [clave, b] of Object.entries(buscadas) as [FuenteTexto, (typeof BUSCADAS)[FuenteTexto]][]) {
    const candidatas = cargadas.filter((c) => b.familia.test(c.familia.trim()) && c.cursiva === b.cursiva);
    candidatas.sort((x, y) => Math.abs(x.peso - b.peso) - Math.abs(y.peso - b.peso));
    elegida[clave] = candidatas[0];
  }
  const celda = (c: Cargada) => {
    const os2 = c.font.tables.os2 as { usWinAscent?: number; usWinDescent?: number } | undefined;
    const alto = (os2?.usWinAscent ?? 0) + (os2?.usWinDescent ?? 0);
    return alto > 0 ? alto / c.font.unitsPerEm : 1;
  };
  const usadas = Object.values(elegida).filter(Boolean).map((c) => path.basename(c!.archivo));
  return {
    ancho: (texto, fuente, tamano) => {
      const c = elegida[fuente];
      return c ? c.font.getAdvanceWidth(texto, tamano, { kerning: true }) : TIPOGRAFIA_ESTIMADA.ancho(texto, fuente, tamano);
    },
    tamanoAss: (fuente, tamano) => {
      const c = elegida[fuente];
      return c ? Math.round(tamano * celda(c)) : tamano;
    },
    cajas: (texto, fuente, tamano) => {
      const c = elegida[fuente];
      if (!c) return null;
      const out: number[][] = [];
      c.font.forEachGlyph(texto, 0, 0, tamano, { kerning: true }, (g, x, y, s) => {
        const b = g.getPath(x, y, s).getBoundingBox();
        if (b.x2 > b.x1) out.push([b.x1, b.y1, b.x2, b.y2]);
      });
      return out;
    },
    perfil: (texto, fuente, tamano) => {
      const c = elegida[fuente];
      if (!c) return null;
      const camino = c.font.getPath(texto, 0, 0, tamano, { kerning: true });
      const caja = camino.getBoundingBox();
      if (!(caja.x2 > caja.x1)) return null;
      const desde = Math.floor(caja.x1);
      const n = Math.ceil(caja.x2) - desde + 1;
      const arriba = new Array<number>(n).fill(Infinity);
      const abajo = new Array<number>(n).fill(-Infinity);
      const punto = (x: number, y: number) => {
        const i = Math.min(n - 1, Math.max(0, Math.floor(x) - desde));
        if (y < arriba[i]) arriba[i] = y;
        if (y > abajo[i]) abajo[i] = y;
      };
      // El contorno se recorre de a medio píxel; los extremos del contorno son los de la tinta.
      const tramo = (f: (t: number) => [number, number], largo: number) => {
        const pasos = Math.max(1, Math.ceil(largo * 2));
        for (let j = 0; j <= pasos; j++) punto(...f(j / pasos));
      };
      let x0 = 0, y0 = 0, xi = 0, yi = 0;
      const d = (ax: number, ay: number, bx: number, by: number) => Math.hypot(bx - ax, by - ay);
      for (const m of camino.commands as { type: string; x?: number; y?: number; x1?: number; y1?: number; x2?: number; y2?: number }[]) {
        if (m.type === "M") { x0 = xi = m.x!; y0 = yi = m.y!; continue; }
        if (m.type === "Z") { const [ax, ay] = [x0, y0]; tramo((t) => [ax + (xi - ax) * t, ay + (yi - ay) * t], d(ax, ay, xi, yi)); x0 = xi; y0 = yi; continue; }
        const [ax, ay, bx, by] = [x0, y0, m.x!, m.y!];
        if (m.type === "L") tramo((t) => [ax + (bx - ax) * t, ay + (by - ay) * t], d(ax, ay, bx, by));
        else if (m.type === "Q") {
          const [cx, cy] = [m.x1!, m.y1!];
          tramo((t) => [(1 - t) ** 2 * ax + 2 * (1 - t) * t * cx + t * t * bx, (1 - t) ** 2 * ay + 2 * (1 - t) * t * cy + t * t * by], d(ax, ay, cx, cy) + d(cx, cy, bx, by));
        } else if (m.type === "C") {
          const [cx, cy, ex, ey] = [m.x1!, m.y1!, m.x2!, m.y2!];
          tramo((t) => [(1 - t) ** 3 * ax + 3 * (1 - t) ** 2 * t * cx + 3 * (1 - t) * t * t * ex + t ** 3 * bx, (1 - t) ** 3 * ay + 3 * (1 - t) ** 2 * t * cy + 3 * (1 - t) * t * t * ey + t ** 3 * by], d(ax, ay, cx, cy) + d(cx, cy, ex, ey) + d(ex, ey, bx, by));
        }
        x0 = bx; y0 = by;
      }
      return { desde, arriba, abajo };
    },
    metricas: (fuente) => {
      const c = elegida[fuente];
      if (!c) return null;
      const os2 = c.font.tables.os2 as { usWinAscent?: number } | undefined;
      return { celda: celda(c), ascenso: (os2?.usWinAscent ?? c.font.ascender) / c.font.unitsPerEm };
    },
    origen: usadas.length ? usadas.join(", ") : "estimadas",
  };
}
