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
    metricas: (fuente) => {
      const c = elegida[fuente];
      if (!c) return null;
      const os2 = c.font.tables.os2 as { usWinAscent?: number } | undefined;
      return { celda: celda(c), ascenso: (os2?.usWinAscent ?? c.font.ascender) / c.font.unitsPerEm };
    },
    origen: usadas.length ? usadas.join(", ") : "estimadas",
  };
}
