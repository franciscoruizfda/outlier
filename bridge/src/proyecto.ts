/**
 * CARPETAS DEL PROYECTO, como las arma Ger (tutorial "Organización de carpetas").
 * Parte de su plantilla "00_NOMBRE DE TU PROYECTO" con el nombre del cliente. Cada carpeta final tiene una
 * subcarpeta R1, R2… por video, y todo recurso que se usa se copia a la suya.
 */
import fs from "node:fs/promises";
import path from "node:path";

/** Carpetas finales de la plantilla de Ger, por tipo de recurso. */
export const CARPETAS_DE_GER = {
  footage: "01. MEDIA/01. FOOTAGE",
  "audio-directo": "01. MEDIA/02. AUDIO/01. AUDIO DIRECTO",
  sfx: "01. MEDIA/02. AUDIO/02. SFX",
  musica: "01. MEDIA/03. MÚSICA",
  graficos: "01. MEDIA/04. GRÁFICOS",
  after: "02. PROYECTOS/AFTER EFFECTS",
  premiere: "02. PROYECTOS/PREMIERE PRO",
  "render-horizontal": "03. RENDERS/HORIZONTAL",
  "render-vertical": "03. RENDERS/VERTICAL",
} as const;

export type TipoDeRecurso = keyof typeof CARPETAS_DE_GER;

/** Bins de Premiere de Ger (etiqueta naranja). */
export const BINS_DE_GER = ["AUDIO", "BROLL", "FOOTAGE", "ICONS", "MUSICA", "SFX", "TRANSICIONES"] as const;

/** La raíz de la plantilla ("00_NOMBRE DE TU PROYECTO") se renombra con el cliente, tal cual (por ejemplo "Pablo"). */
export function nombreDeProyecto(cliente: string): string {
  const limpio = cliente.replace(/[<>:"/\\|?*]/g, "").trim();
  if (!limpio) throw new Error("Falta el nombre del cliente");
  return limpio;
}

/** Rutas relativas de todas las carpetas, con R1…Rn en cada carpeta final. */
export function estructuraDeProyecto(videos: number): string[] {
  if (!Number.isInteger(videos) || videos < 1) throw new Error("La cantidad de videos tiene que ser 1 o más");
  return Object.values(CARPETAS_DE_GER).flatMap((c) => Array.from({ length: videos }, (_, i) => `${c}/R${i + 1}`));
}

export async function prepararProyecto(raiz: string, cliente: string, videos: number): Promise<{ carpeta: string; creadas: string[] }> {
  const carpeta = path.join(raiz, nombreDeProyecto(cliente));
  const creadas = estructuraDeProyecto(videos);
  for (const rel of creadas) await fs.mkdir(path.join(carpeta, ...rel.split("/")), { recursive: true });
  return { carpeta, creadas };
}

/** Copia un recurso usado a su carpeta R del video (no pisa uno con el mismo nombre). */
export async function copiarAProyecto(carpeta: string, tipo: TipoDeRecurso, video: number, archivo: string): Promise<string> {
  if (!Number.isInteger(video) || video < 1) throw new Error("El número de video tiene que ser 1 o más");
  const destinoDir = path.join(carpeta, ...CARPETAS_DE_GER[tipo].split("/"), `R${video}`);
  await fs.mkdir(destinoDir, { recursive: true });
  const destino = path.join(destinoDir, path.basename(archivo.replace(/\\/g, "/")));
  await fs.copyFile(archivo, destino, fs.constants.COPYFILE_EXCL).catch((e: NodeJS.ErrnoException) => {
    if (e.code !== "EEXIST") throw e;
  });
  return destino;
}
