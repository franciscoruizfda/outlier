import { spawn } from "node:child_process";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";

// Lee bridge/.env si existe (las variables ya definidas no se pisan).
try {
  process.loadEnvFile(path.join(path.dirname(fileURLToPath(import.meta.url)), "..", ".env"));
} catch {
  /* sin .env: se usan las variables del sistema o los valores por defecto */
}

/** Configuración del puente por variables de entorno (ver bridge/.env.example). */
export const config = {
  /** URL de la app de Outlier, por ejemplo https://outlier.vercel.app */
  outlierUrl: (process.env.OUTLIER_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  edicionToken: process.env.EDICION_TOKEN ?? "",
  /** Carpeta de la memoria de edición (referencias, lecciones, criterio, recursos). */
  memoriaDir: process.env.MEMORIA_DIR ?? path.join(os.homedir(), "Outlier", "Memoria de edicion"),
  /** Carpeta donde se guardan análisis, planes y borradores de cada trabajo. */
  trabajosDir: process.env.TRABAJOS_DIR ?? path.join(os.homedir(), "Outlier", "Trabajos"),
  ffmpeg: process.env.FFMPEG ?? "ffmpeg",
  ffprobe: process.env.FFPROBE ?? "ffprobe",
  /** Comando de Whisper: whisper-ctranslate2 (rápido, usa la GPU) o whisper. */
  whisper: process.env.WHISPER_CMD ?? "whisper-ctranslate2",
  whisperModelo: process.env.WHISPER_MODELO ?? "large-v3",
  whisperDispositivo: process.env.WHISPER_DISPOSITIVO ?? "cuda",
  idioma: process.env.IDIOMA ?? "es",
  /** Versión de la CLI de HyperFrames (la probada en la PC de edición). */
  hyperframes: process.env.HYPERFRAMES_PAQUETE ?? "hyperframes@0.10.25",
};

export interface Resultado {
  codigo: number;
  stdout: string;
  stderr: string;
}

/** Corre un programa sin pasar por la consola (los argumentos no se interpretan). */
export function correr(cmd: string, args: string[], opciones: { cwd?: string } = {}): Promise<Resultado> {
  return new Promise((resolve, reject) => {
    const hijo = spawn(cmd, args, { cwd: opciones.cwd, windowsHide: true });
    let stdout = "";
    let stderr = "";
    hijo.stdout.on("data", (d) => (stdout += d));
    hijo.stderr.on("data", (d) => (stderr += d));
    hijo.on("error", (e) =>
      reject(new Error(`No se pudo ejecutar "${cmd}": ${e.message}. ¿Está instalado y en el PATH?`)),
    );
    hijo.on("close", (codigo) => resolve({ codigo: codigo ?? -1, stdout, stderr }));
  });
}

/**
 * Corre una herramienta de npm (npx). En Windows npx es un .cmd y Node no lo deja ejecutar
 * sin consola, así que va por cmd /c con argumentos fijos.
 */
export function correrNpx(args: string[], opciones: { cwd?: string } = {}): Promise<Resultado> {
  return process.platform === "win32"
    ? correr("cmd", ["/d", "/s", "/c", "npx", ...args], opciones)
    : correr("npx", args, opciones);
}

export async function correrOFallar(cmd: string, args: string[], opciones: { cwd?: string } = {}) {
  const r = await correr(cmd, args, opciones);
  if (r.codigo !== 0) throw new Error(`${cmd} terminó con código ${r.codigo}:\n${r.stderr.slice(-2000)}`);
  return r;
}
