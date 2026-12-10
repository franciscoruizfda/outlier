/**
 * MEMORIA DE EDICIÓN
 * Una carpeta en la PC de Ger con todo lo que el agente aprende. Es texto plano (markdown)
 * para que Ger lo pueda leer, corregir o borrar sin ninguna herramienta especial.
 *
 *   entrada/        bandeja: Ger tira acá videos, presets, notas, links; el agente los procesa
 *   criterio/       biblia de estilo por formato (vertical.md, horizontal.md)
 *   referencias/    videos modelo desarmados: vertical/ y horizontal/, una ficha .md por video
 *   formacion/      lo que se aprende de videos o docs de formación de Ger (resúmenes .md)
 *   recursos/       inventario de presets, MOGRTs, plugins, LUTs, música con licencia
 *   lecciones/      reglas cortas que salen de correcciones: general/, vertical/, horizontal/, clientes/<cliente>/
 *
 * Cada lección y ficha lleva un encabezado con `estado: propuesta | aprobada | descartada`.
 * El agente solo aplica lo aprobado; lo propuesto lo revisa Ger.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { config } from "./config.ts";

export const CARPETAS = [
  "entrada",
  "criterio",
  "referencias/vertical",
  "referencias/horizontal",
  "formacion",
  "recursos",
  "lecciones/general",
  "lecciones/vertical",
  "lecciones/horizontal",
  "lecciones/clientes",
] as const;

export type Estado = "propuesta" | "aprobada" | "descartada";

/** Resuelve una ruta relativa a la memoria y se asegura de que no se salga de ella. */
export function rutaSegura(relativa: string, raiz = config.memoriaDir): string {
  const absoluta = path.resolve(raiz, relativa);
  const rel = path.relative(path.resolve(raiz), absoluta);
  if (rel.startsWith("..") || path.isAbsolute(rel)) throw new Error(`La ruta "${relativa}" está fuera de la memoria de edición.`);
  return absoluta;
}

export function leerEstado(contenido: string): Estado | null {
  const m = contenido.match(/^---\s*\n([\s\S]*?)\n---/);
  const e = m?.[1].match(/^estado:\s*(\w+)/m)?.[1];
  return e === "propuesta" || e === "aprobada" || e === "descartada" ? e : null;
}

export function slug(t: string): string {
  return t
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[.']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

export async function preparar(raiz = config.memoriaDir, plantillas?: Record<string, string>): Promise<string[]> {
  const creadas: string[] = [];
  for (const c of CARPETAS) await fs.mkdir(path.join(raiz, c), { recursive: true });
  for (const [rel, contenido] of Object.entries(plantillas ?? {})) {
    const destino = rutaSegura(rel, raiz);
    try {
      await fs.access(destino);
    } catch {
      await fs.mkdir(path.dirname(destino), { recursive: true });
      await fs.writeFile(destino, contenido, "utf8");
      creadas.push(rel);
    }
  }
  return creadas;
}

export interface Entrada {
  ruta: string;
  tipo: "carpeta" | "archivo";
  bytes?: number;
  estado?: Estado | null;
}

export async function listar(relativa = ".", raiz = config.memoriaDir, recursivo = false): Promise<Entrada[]> {
  const base = rutaSegura(relativa, raiz);
  const out: Entrada[] = [];
  const recorrer = async (dir: string) => {
    for (const e of await fs.readdir(dir, { withFileTypes: true })) {
      // Carpetas y archivos ocultos (.obsidian, .DS_Store...) no son parte de la memoria.
      if (e.name.startsWith(".")) continue;
      const abs = path.join(dir, e.name);
      const rel = path.relative(raiz, abs).split(path.sep).join("/");
      if (e.isDirectory()) {
        out.push({ ruta: rel, tipo: "carpeta" });
        if (recursivo) await recorrer(abs);
      } else {
        const st = await fs.stat(abs);
        const estado = e.name.endsWith(".md") ? leerEstado(await fs.readFile(abs, "utf8")) : undefined;
        out.push({ ruta: rel, tipo: "archivo", bytes: st.size, estado });
      }
    }
  };
  await recorrer(base);
  return out;
}

export async function leer(relativa: string, raiz = config.memoriaDir): Promise<string> {
  return fs.readFile(rutaSegura(relativa, raiz), "utf8");
}

export async function guardar(relativa: string, contenido: string, raiz = config.memoriaDir, pisar = false): Promise<string> {
  if (!relativa.endsWith(".md")) throw new Error("La memoria solo guarda notas .md (los videos y recursos se mueven, no se escriben).");
  const destino = rutaSegura(relativa, raiz);
  await fs.mkdir(path.dirname(destino), { recursive: true });
  if (!pisar) {
    try {
      await fs.access(destino);
      throw new Error(`Ya existe ${relativa}. Leelo y guardalo con pisar=true si querés reemplazarlo.`);
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    }
  }
  await fs.writeFile(destino, contenido, "utf8");
  return relativa;
}

export async function mover(de: string, a: string, raiz = config.memoriaDir): Promise<string> {
  const origen = rutaSegura(de, raiz);
  const destino = rutaSegura(a, raiz);
  await fs.mkdir(path.dirname(destino), { recursive: true });
  await fs.rename(origen, destino);
  return a;
}

export interface Coincidencia {
  ruta: string;
  linea: number;
  texto: string;
}

export async function buscar(texto: string, relativa = ".", raiz = config.memoriaDir): Promise<Coincidencia[]> {
  const aguja = texto.toLowerCase();
  const out: Coincidencia[] = [];
  for (const e of await listar(relativa, raiz, true)) {
    if (e.tipo !== "archivo" || !e.ruta.endsWith(".md")) continue;
    const lineas = (await leer(e.ruta, raiz)).split(/\r?\n/);
    lineas.forEach((l, i) => {
      if (l.toLowerCase().includes(aguja)) out.push({ ruta: e.ruta, linea: i + 1, texto: l.trim().slice(0, 240) });
    });
  }
  return out;
}

/** Junta el criterio y las lecciones aprobadas que aplican a un formato y un cliente. */
export async function contextoAprobado(formato: "vertical" | "horizontal", cliente?: string, raiz = config.memoriaDir): Promise<string> {
  const partes: string[] = [];
  const agregar = async (rel: string) => {
    try {
      const c = await leer(rel, raiz);
      if (rel.startsWith("criterio/") || leerEstado(c) === "aprobada") partes.push(`<!-- ${rel} -->\n${c.trim()}`);
    } catch {
      /* no existe: se ignora */
    }
  };
  await agregar(`criterio/${formato}.md`);
  // El índice de referencias del formato es el repertorio de técnicas y estilos: el agente lo tiene en mente siempre
  // y abre las fichas que necesita.
  try {
    for (const e of await listar(`referencias/${formato}`, raiz)) {
      if (e.tipo === "archivo" && /\/00[^/]*\.md$/.test(e.ruta)) partes.push(`<!-- ${e.ruta} -->\n${(await leer(e.ruta, raiz)).trim()}`);
    }
  } catch {
    /* sin referencias todavía */
  }
  // La formación aprobada (por ejemplo las reglas de Diego Hernández) es teoría que el agente tiene que tener en
  // mente en cada edición: entra junto al criterio. Las propuestas (Víctor Heras) quedan afuera hasta el OK de Ger.
  const carpetas = ["formacion", "recursos/zonas-seguras", "lecciones/general", `lecciones/${formato}`];
  if (cliente) carpetas.push(`lecciones/clientes/${slug(cliente)}`);
  for (const c of carpetas) {
    let entradas: Entrada[] = [];
    try {
      entradas = await listar(c, raiz, true);
    } catch {
      continue;
    }
    for (const e of entradas) if (e.tipo === "archivo" && e.ruta.endsWith(".md")) await agregar(e.ruta);
  }
  return partes.join("\n\n");
}
