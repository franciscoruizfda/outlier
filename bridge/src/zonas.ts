/**
 * Zonas seguras de vertical (9:16), en píxeles sobre 1080x1920. Es lo que la interfaz de TikTok, Reels y Shorts
 * tapa (botones, nombre, descripción). Se toma el valor más conservador de cada lado entre plataformas.
 * - organico: publicaciones normales.
 * - anuncio: pauta (botón de CTA y texto del anuncio tapan hasta un 35 % de abajo en Meta y TikTok).
 * Aprobado por Ger el 2026-12-09.
 */
import { correrOFallar, config } from "./config.ts";

export type Destino = "organico" | "anuncio";
export interface Zona { arriba: number; abajo: number; izquierda: number; derecha: number }

export const ZONAS_9x16: Record<Destino, Zona> = {
  organico: { arriba: 310, abajo: 490, izquierda: 50, derecha: 140 },
  anuncio: { arriba: 310, abajo: 680, izquierda: 120, derecha: 200 },
};

/** Zona escalada a la resolución del video. En horizontal, 5 % por lado (zona de título de TV). */
export function zonaSegura(ancho: number, alto: number, destino: Destino = "organico"): Zona {
  if (alto <= ancho) {
    const m = Math.round(Math.min(ancho, alto) * 0.05);
    return { arriba: m, abajo: m, izquierda: Math.round(ancho * 0.05), derecha: Math.round(ancho * 0.05) };
  }
  const z = ZONAS_9x16[destino];
  const fx = ancho / 1080;
  const fy = alto / 1920;
  return {
    arriba: Math.round(z.arriba * fy),
    abajo: Math.round(z.abajo * fy),
    izquierda: Math.round(z.izquierda * fx),
    derecha: Math.round(z.derecha * fx),
  };
}

/** Filtros drawbox que pintan de rojo lo que tapa la interfaz y marcan en verde la zona útil. */
export function filtroZona(z: Zona, ancho: number, alto: number, relleno = 0.35, conAlfa = false) {
  // Sobre un fondo transparente drawbox no escribe el alfa salvo con replace=1.
  const r = conAlfa ? ":replace=1" : "";
  const util = { x: z.izquierda, y: z.arriba, w: ancho - z.izquierda - z.derecha, h: alto - z.arriba - z.abajo };
  return [
    `drawbox=x=0:y=0:w=${ancho}:h=${z.arriba}:color=red@${relleno}:t=fill${r}`,
    `drawbox=x=0:y=${alto - z.abajo}:w=${ancho}:h=${z.abajo}:color=red@${relleno}:t=fill${r}`,
    `drawbox=x=0:y=${z.arriba}:w=${z.izquierda}:h=${util.h}:color=red@${relleno}:t=fill${r}`,
    `drawbox=x=${ancho - z.derecha}:y=${z.arriba}:w=${z.derecha}:h=${util.h}:color=red@${relleno}:t=fill${r}`,
    `drawbox=x=${util.x}:y=${util.y}:w=${util.w}:h=${util.h}:color=lime@0.9:t=${Math.max(2, Math.round(ancho / 270))}${r}`,
  ].join(",");
}

/** PNG transparente para la pista de arriba en Premiere (se apaga antes de exportar). */
export async function guiaPng(destino: Destino, salida: string, ancho = 1080, alto = 1920) {
  const z = zonaSegura(ancho, alto, destino);
  await correrOFallar(config.ffmpeg, [
    "-hide_banner", "-loglevel", "error", "-y",
    "-f", "lavfi", "-i", `color=c=black@0.0:s=${ancho}x${alto},format=rgba`,
    "-vf", filtroZona(z, ancho, alto, 0.35, true),
    "-frames:v", "1", salida,
  ]);
  return salida;
}
