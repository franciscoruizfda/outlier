/**
 * PUENTE DE EDICIÓN DE OUTLIER: servidor MCP local.
 *
 * Corre en la PC de edición. Claude Code (con la suscripción, sin API aparte) lo usa a
 * través de las skills de .claude/skills/outlier-edicion-*: toma trabajos de la cola de
 * Outlier, analiza el material, guarda el plan, renderiza el borrador, arma el XML para
 * Premiere y entrega. También maneja la memoria de edición.
 */
import { ORDENES_DE_PREMIERE, ordenarAPremiere } from "./premiere.js";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { config, correrOFallar, correrNpx } from "./config.ts";
import { analizarArchivo, extraerFotogramas, hojaDeContactos, resumenParaAgente, type AnalisisArchivo } from "./analisis.ts";
import { PlanEdicion, revisarPlan, duracionTotal } from "./plan.ts";
import { palabrasEnLinea, generarAss, generarSrt } from "./subtitulos.ts";
import { argumentosBorrador, grafoEnArchivo } from "./render.ts";
import { generarXmlPremiere } from "./premiere-xml.ts";
import * as memoria from "./memoria.ts";
import { guiaPng, ZONAS_9x16 } from "./zonas.ts";
import { tipografiaDeCarpeta } from "./tipografia.ts";
import { prepararProyecto, copiarAProyecto, CARPETAS_DE_GER, BINS_DE_GER } from "./proyecto.ts";
import { analizarTema, analizarCarpeta, filtrarTemas } from "./musica.ts";
import * as outlier from "./outlier.ts";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const servidor = new McpServer({ name: "outlier-edicion", version: "0.1.0" });

const texto = (t: string) => ({ content: [{ type: "text" as const, text: t }] });
const json = (v: unknown) => texto(JSON.stringify(v, null, 2));
const error = (e: unknown) => ({ isError: true, ...texto(e instanceof Error ? e.message : String(e)) });

function carpetaTrabajo(trabajo: string): string {
  const limpio = trabajo.replace(/[^\w.-]/g, "_");
  return path.join(config.trabajosDir, limpio);
}

/** Copia las fuentes (.ttf, .otf, .ttc) de una carpeta, con subcarpetas. Devuelve "fuentes" si copió alguna. */
async function copiarFuentes(origen: string, destino: string): Promise<string | undefined> {
  let copiadas = 0;
  const recorrer = async (d: string) => {
    let entradas;
    try {
      entradas = await fs.readdir(d, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entradas) {
      const ruta = path.join(d, e.name);
      if (e.isDirectory()) await recorrer(ruta);
      else if (/\.(ttf|otf|ttc)$/i.test(e.name)) {
        await fs.mkdir(destino, { recursive: true });
        await fs.copyFile(ruta, path.join(destino, e.name));
        copiadas++;
      }
    }
  };
  await recorrer(origen);
  return copiadas ? path.basename(destino) : undefined;
}

async function leerJson<T>(archivo: string): Promise<T> {
  return JSON.parse(await fs.readFile(archivo, "utf8")) as T;
}

// ---------- Cola de Outlier ----------

servidor.registerTool(
  "trabajos_pendientes",
  {
    description:
      "Trae los trabajos de edición que esperan en Outlier (aprobados y enviados a edición). Guarda cada uno en su carpeta de trabajo y devuelve un resumen.",
    inputSchema: { formato: z.enum(["vertical", "horizontal"]).optional() },
  },
  async ({ formato }) => {
    try {
      const trabajos = await outlier.trabajosPendientes(formato);
      for (const t of trabajos) {
        const dir = carpetaTrabajo(`${t.entregaId}-v${t.version}`);
        await fs.mkdir(dir, { recursive: true });
        await fs.writeFile(path.join(dir, "trabajo.json"), JSON.stringify(t, null, 2), "utf8");
      }
      return json(
        trabajos.map((t) => ({
          trabajo: `${t.entregaId}-v${t.version}`,
          entregaId: t.entregaId,
          formato: t.entrada.formato,
          cliente: t.entrada.cliente.nombre,
          creadaEn: t.creadaEn,
          devuelta: Boolean(t.entrada.versionDevuelta),
        })),
      );
    } catch (e) {
      return error(e);
    }
  },
);

servidor.registerTool(
  "trabajo_ver",
  {
    description: "Muestra la entrada completa de un trabajo (guion, brief, ficha, materiales, indicaciones y, si fue devuelto, los comentarios).",
    inputSchema: { trabajo: z.string().describe("Nombre de la carpeta de trabajo, por ejemplo <entregaId>-v1") },
  },
  async ({ trabajo }) => {
    try {
      return texto(await fs.readFile(path.join(carpetaTrabajo(trabajo), "trabajo.json"), "utf8"));
    } catch (e) {
      return error(e);
    }
  },
);

// ---------- Análisis ----------

servidor.registerTool(
  "analizar_material",
  {
    description:
      "Analiza archivos de video o audio con FFmpeg y Whisper: duración, formato, cambios de plano, silencios, sonoridad, transcripción palabra por palabra y muletillas. Guarda el análisis en la carpeta del trabajo y devuelve un resumen con la transcripción con tiempos.",
    inputSchema: {
      trabajo: z.string().describe("Carpeta de trabajo (un trabajo de Outlier o un nombre libre para pruebas)."),
      archivos: z.array(z.string()).min(1).describe("Rutas absolutas en la PC."),
      transcribir: z.boolean().default(true).describe("false para B-roll o música (más rápido)."),
    },
  },
  async ({ trabajo, archivos, transcribir }) => {
    try {
      const dir = carpetaTrabajo(trabajo);
      await fs.mkdir(dir, { recursive: true });
      const ruta = path.join(dir, "analisis.json");
      let previo: Record<string, AnalisisArchivo> = {};
      try {
        previo = await leerJson(ruta);
      } catch {
        /* primer análisis */
      }
      const resumenes: string[] = [];
      for (const a of archivos) {
        const analisis = await analizarArchivo(a, dir, { transcribir });
        previo[a] = analisis;
        resumenes.push(resumenParaAgente(analisis));
      }
      await fs.writeFile(ruta, JSON.stringify(previo, null, 2), "utf8");
      return texto(resumenes.join("\n\n---\n\n"));
    } catch (e) {
      return error(e);
    }
  },
);

servidor.registerTool(
  "ver_fotogramas",
  {
    description: "Devuelve fotogramas de un video en los segundos pedidos (máximo 12 por llamada), para mirar tomas, encuadres y B-roll.",
    inputSchema: {
      archivo: z.string(),
      segundos: z.array(z.number().min(0)).min(1).max(12),
      ancho: z.number().int().min(160).max(960).default(480),
    },
  },
  async ({ archivo, segundos, ancho }) => {
    try {
      const rutas = await extraerFotogramas(archivo, segundos, path.join(config.trabajosDir, "_fotogramas"), ancho);
      const content = [];
      for (let i = 0; i < rutas.length; i++) {
        content.push({ type: "text" as const, text: `${archivo} @ ${segundos[i]} s` });
        content.push({ type: "image" as const, data: (await fs.readFile(rutas[i])).toString("base64"), mimeType: "image/jpeg" });
      }
      return { content };
    } catch (e) {
      return error(e);
    }
  },
);

servidor.registerTool(
  "hoja_de_contactos",
  {
    description:
      "Devuelve una sola imagen con una grilla de fotogramas seguidos de un tramo (por defecto 12 en 4x3; el texto dice el segundo de cada cuadro). Sirve para ver transiciones, zooms, animaciones de texto y cortes rápidos. Usar tramos cortos (0,5 a 3 s) alrededor de un corte para ver movimiento; tramos largos para ver el ritmo general.",
    inputSchema: {
      archivo: z.string(),
      desde: z.number().min(0),
      hasta: z.number().positive(),
      columnas: z.number().int().min(2).max(8).default(4),
      filas: z.number().int().min(1).max(6).default(3),
      zona: z.enum(["organico", "anuncio"]).optional().describe("Pinta la zona segura: rojo = lo que tapa la interfaz; verde = zona útil. Para el control de textos y subtítulos."),
    },
  },
  async ({ archivo, desde, hasta, columnas, filas, zona }) => {
    try {
      const ruta = await hojaDeContactos(archivo, desde, hasta, path.join(config.trabajosDir, "_fotogramas"), { columnas, filas, zona });
      return {
        content: [
          {
            type: "text" as const,
            text: `${archivo}, de ${desde} a ${hasta} s. Cuadros de izquierda a derecha y de arriba a abajo, en estos segundos: ${Array.from(
              { length: columnas * filas },
              (_, i) => (desde + (i * (hasta - desde)) / (columnas * filas)).toFixed(2),
            ).join(", ")}`,
          },
          { type: "image" as const, data: (await fs.readFile(ruta)).toString("base64"), mimeType: "image/jpeg" },
        ],
      };
    } catch (e) {
      return error(e);
    }
  },
);

servidor.registerTool(
  "preparar_proyecto",
  {
    description:
      "Crea la carpeta del proyecto con la plantilla de Ger (raíz con el nombre del cliente, con 01. MEDIA, 02. PROYECTOS y 03. RENDERS) y una subcarpeta R1, R2… por video en cada carpeta final. Devuelve la ruta y los bins de Premiere que usa Ger. No pisa nada.",
    inputSchema: {
      cliente: z.string().min(1),
      videos: z.number().int().min(1).max(50).default(1),
      raiz: z.string().optional().describe("Dónde crearla. Por defecto, la carpeta de trabajos del puente."),
    },
  },
  async ({ cliente, videos, raiz }) => {
    try {
      const r = await prepararProyecto(raiz ?? config.trabajosDir, cliente, videos);
      return json({ carpeta: r.carpeta, carpetas: Object.values(CARPETAS_DE_GER), videos, binsDePremiere: BINS_DE_GER });
    } catch (e) {
      return error(e);
    }
  },
);

servidor.registerTool(
  "copiar_a_proyecto",
  {
    description:
      "Copia un recurso usado (crudo, audio, SFX, música, gráfico, render) a su carpeta del proyecto y a la subcarpeta R del video, como hace Ger con todo lo que usa.",
    inputSchema: {
      carpeta: z.string().describe("La carpeta del proyecto que devolvió preparar_proyecto."),
      tipo: z.enum(Object.keys(CARPETAS_DE_GER) as [keyof typeof CARPETAS_DE_GER, ...(keyof typeof CARPETAS_DE_GER)[]]),
      video: z.number().int().min(1),
      archivos: z.array(z.string()).min(1),
    },
  },
  async ({ carpeta, tipo, video, archivos }) => {
    try {
      const copiados = [];
      for (const a of archivos) copiados.push(await copiarAProyecto(carpeta, tipo, video, a));
      return json({ copiados });
    } catch (e) {
      return error(e);
    }
  },
);

servidor.registerTool(
  "guias_zona_segura",
  {
    description:
      "Genera las guías PNG transparentes de zona segura (orgánico y anuncio) para poner en la pista de arriba en Premiere y apagar antes de exportar. Devuelve también los márgenes en píxeles sobre 1080x1920.",
    inputSchema: { carpeta: z.string(), ancho: z.number().int().default(1080), alto: z.number().int().default(1920) },
  },
  async ({ carpeta, ancho, alto }) => {
    try {
      await fs.mkdir(carpeta, { recursive: true });
      const archivos = [];
      for (const d of ["organico", "anuncio"] as const)
        archivos.push(await guiaPng(d, path.join(carpeta, `zona-segura-${d}-${ancho}x${alto}.png`), ancho, alto));
      return json({ archivos, margenes1080x1920: ZONAS_9x16 });
    } catch (e) {
      return error(e);
    }
  },
);

// ---------- Música ----------
servidor.registerTool(
  "analizar_musica",
  {
    description:
      "Mide temas de música para elegir la pista: reparto de energía en graves, medios (300-3400 Hz, donde vive la voz) y agudos, choque con la voz (bajo/medio/alto), BPM estimado, si es rítmica o ambiental, tonalidad estimada (mayor/menor, confiable desde 0,6), LUFS, los segundos donde la energía sube fuerte (drops), los risers del propio tema (desde/hasta: `hasta` es el golpe donde conviene cambiar de tema o de tramo) y los cierres de frase de 4 compases estimados, para cortar o cambiar de tema en un punto musical. Con `archivo` analiza un tema; con `carpeta` analiza toda la biblioteca (con caché, se puede repetir para seguir) y devuelve los que pasan los filtros, ordenados de menos a más choque con la voz. Es una ayuda: la decisión final se escucha.",
    inputSchema: {
      archivo: z.string().optional(),
      carpeta: z.string().optional(),
      tipo: z.enum(["rítmica", "ambiental"]).optional(),
      modo: z.enum(["mayor", "menor"]).optional(),
      bpmMin: z.number().optional(),
      bpmMax: z.number().optional(),
      choqueMaximo: z.enum(["bajo", "medio", "alto"]).optional(),
      limite: z.number().int().min(1).max(500).default(150),
      mostrar: z.number().int().min(1).max(100).default(15),
    },
  },
  async ({ archivo, carpeta, limite, mostrar, ...filtro }) => {
    try {
      if (archivo) return json(await analizarTema(archivo));
      if (!carpeta) throw new Error("Pasá `archivo` o `carpeta`.");
      const { temas, errores } = await analizarCarpeta(carpeta, { limite });
      const elegidos = filtrarTemas(temas, filtro);
      return json({
        analizados: temas.length,
        pasanFiltros: elegidos.length,
        temas: elegidos.slice(0, mostrar).map((t) => ({
          archivo: t.archivo,
          energia: t.energia,
          choqueConVoz: t.choqueConVoz,
          percentilMedios: t.percentilMedios,
          bpm: t.bpm,
          tipo: t.tipo,
          tonalidad: t.tonalidad,
          sonoridadLufs: t.sonoridadLufs,
          momentos: t.momentos,
          risers: t.risers,
          finesDeFrase: t.finesDeFrase,
        })),
        errores: errores.slice(0, 10),
      });
    } catch (e) {
      return error(e);
    }
  },
);

// ---------- Plan y render ----------

servidor.registerTool(
  "guardar_plan",
  {
    description:
      "Valida y guarda el plan de edición del trabajo (esquema PlanEdicion, ver .claude/skills/outlier-edicion-vertical/plan.md). Devuelve los problemas encontrados; si hay, corregí y volvé a guardar.",
    inputSchema: { trabajo: z.string(), plan: z.unknown().describe("El plan de edición en JSON.") },
  },
  async ({ trabajo, plan }) => {
    try {
      const r = PlanEdicion.safeParse(typeof plan === "string" ? JSON.parse(plan) : plan);
      if (!r.success) return error(`El plan no cumple el esquema:\n${r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("\n")}`);
      const problemas = revisarPlan(r.data);
      const dir = carpetaTrabajo(trabajo);
      await fs.mkdir(dir, { recursive: true });
      await fs.writeFile(path.join(dir, "plan.json"), JSON.stringify(r.data, null, 2), "utf8");
      return json({ guardado: path.join(dir, "plan.json"), duracion: duracionTotal(r.data), problemas });
    } catch (e) {
      return error(e);
    }
  },
);

servidor.registerTool(
  "renderizar_borrador",
  {
    description:
      "Con el plan y el análisis del trabajo, genera: subtítulos (.ass y .srt), el XML de la secuencia para importar en Premiere y un borrador .mp4 renderizado con FFmpeg. Todos los archivos del plan tienen que estar analizados antes.",
    inputSchema: {
      trabajo: z.string(),
      renderizar: z.boolean().default(true).describe("false para generar solo subtítulos y XML."),
      gpu: z.boolean().default(true).describe("Usar la placa NVIDIA (h264_nvenc) para exportar."),
    },
  },
  async ({ trabajo, renderizar, gpu }) => {
    try {
      const dir = carpetaTrabajo(trabajo);
      const plan = PlanEdicion.parse(await leerJson(path.join(dir, "plan.json")));
      const analisis = await leerJson<Record<string, AnalisisArchivo>>(path.join(dir, "analisis.json"));
      const usados = [
        ...plan.segmentos.map((s) => s.fuente),
        ...plan.broll.map((b) => b.fuente),
        ...plan.musica.flatMap((m) => (m.archivo ? [m.archivo] : [])),
        ...plan.sfx.flatMap((s) => (s.archivo ? [s.archivo] : [])),
        ...plan.motion.flatMap((m) => (m.archivoMov ? [m.archivoMov] : [])),
      ];
      const faltan = [...new Set(usados)].filter((a) => !analisis[a]);
      if (faltan.length) return error(`Primero analizá estos archivos (con transcribir=false si no tienen voz):\n${faltan.join("\n")}`);
      const sondeos = Object.fromEntries(Object.entries(analisis).map(([k, v]) => [k, v.sondeo]));
      const transcripciones = Object.fromEntries(Object.entries(analisis).map(([k, v]) => [k, v.transcripcion]));
      const palabras = palabrasEnLinea(plan, transcripciones);
      // Medidas reales de las fuentes de Ger para alinear los patrones como en Premiere.
      const tipografia = await tipografiaDeCarpeta(path.join(config.memoriaDir, "recursos", "fuentes"));
      await fs.writeFile(path.join(dir, "subtitulos.ass"), generarAss(plan, palabras, tipografia), "utf8");
      await fs.writeFile(path.join(dir, "subtitulos.srt"), generarSrt(palabras, plan.subtitulos.palabrasPorBloque, plan.subtitulos.mayusculas, plan.subtitulos, plan.patrones), "utf8");
      const xml = path.join(dir, "secuencia-premiere.xml");
      await fs.writeFile(xml, generarXmlPremiere(plan, sondeos, `Outlier ${trabajo}`), "utf8");
      const salida: Record<string, unknown> = { carpeta: dir, xmlPremiere: xml, subtitulosSrt: path.join(dir, "subtitulos.srt"), duracion: duracionTotal(plan), medidasDeTexto: tipografia.origen };
      // La LUT se copia a la carpeta del trabajo: así FFmpeg la lee por nombre, sin pelear con C:\ en Windows.
      let lut: string | undefined;
      if (plan.color.lut) {
        await fs.copyFile(plan.color.lut, path.join(dir, "lut.cube"));
        lut = "lut.cube";
      }
      // Las fuentes de Ger (recursos/fuentes de la memoria) se copian a la carpeta del trabajo para el borrador.
      const fuentes = await copiarFuentes(path.join(config.memoriaDir, "recursos", "fuentes"), path.join(dir, "fuentes"));
      if (renderizar) {
        // El grafo va en un archivo: con muchos zooms no entra en la línea de comando de Windows.
        const correr = async (codecVideo?: string) => {
          const base = argumentosBorrador(plan, sondeos, { ass: "subtitulos.ass", fuentes, salida: "borrador.mp4", lut, codecVideo });
          await fs.writeFile(path.join(dir, "filtros.txt"), grafoEnArchivo(base, "filtros.txt").grafo, "utf8");
          try {
            await correrOFallar(config.ffmpeg, grafoEnArchivo(base, "filtros.txt").args, { cwd: dir });
          } catch (e) {
            // FFmpeg anterior al 7 no conoce "-/filter_complex".
            if (!/Unrecognized option|Option not found|filter_complex/i.test(String(e))) throw e;
            await correrOFallar(config.ffmpeg, grafoEnArchivo(base, "filtros.txt", true).args, { cwd: dir });
          }
        };
        try {
          await correr(gpu ? "h264_nvenc" : "libx264");
        } catch (e) {
          if (!gpu) throw e;
          await correr();
        }
        salida.borrador = path.join(dir, "borrador.mp4");
      }
      return json(salida);
    } catch (e) {
      return error(e);
    }
  },
);

servidor.registerTool(
  "render_motion",
  {
    description:
      "Renderiza una composición de HyperFrames con fondo transparente: MOV ProRes 4444 (para Premiere, pista V3) y WebM VP9 con alfa (para el borrador). La composición tiene que tener html y body con background: transparent y medir lo mismo que el video (1080x1920 en vertical). Devuelve las rutas para poner en motion[].archivoMov / archivoWebm del plan.",
    inputSchema: {
      composicion: z.string().describe("Carpeta del proyecto de HyperFrames."),
      nombre: z.string().describe("Nombre base de los archivos, por ejemplo gancho-01."),
      fps: z.string().regex(/^\d+(\/\d+)?$/).optional().describe("Cuadros por segundo del video, por ejemplo 24000/1001 o 30. Sin dato, HyperFrames usa el data-fps de la composición o 30: pasalo siempre que el video no sea de 30."),
      variables: z.record(z.string(), z.unknown()).optional().describe("Valores para las variables de la composición (data-composition-variables), para sacar varias piezas de una sola composición."),
    },
  },
  async ({ composicion, nombre, fps, variables }) => {
    try {
      const base = nombre.replace(/[^\w-]/g, "_");
      const salidas: Record<string, string> = {};
      // Las variables van en un archivo: así no hay que escapar comillas en la línea de comando de Windows.
      const extra: string[] = fps ? ["--fps", fps] : [];
      if (variables && Object.keys(variables).length) {
        const archivo = path.join("renders", `${base}.variables.json`);
        await fs.mkdir(path.join(composicion, "renders"), { recursive: true });
        await fs.writeFile(path.join(composicion, archivo), JSON.stringify(variables), "utf8");
        extra.push("--variables-file", archivo);
      }
      for (const formato of ["mov", "webm"] as const) {
        const rel = path.join("renders", `${base}.${formato}`);
        const r = await correrNpx(["--yes", config.hyperframes, "render", "--format", formato, "--output", rel, ...extra], { cwd: composicion });
        if (r.codigo !== 0) throw new Error(`HyperFrames falló al exportar ${formato}:\n${(r.stderr || r.stdout).slice(-2000)}`);
        salidas[formato] = path.join(composicion, rel);
      }
      const analisis = await analizarArchivo(salidas.mov, path.join(config.trabajosDir, "_motion"), { transcribir: false });
      return json({ archivoMov: salidas.mov, archivoWebm: salidas.webm, duracion: analisis.sondeo.duracion, ancho: analisis.sondeo.ancho, alto: analisis.sondeo.alto, aviso: "Antes de renderizar el borrador, analizá el MOV con analizar_material (transcribir=false) en la carpeta del trabajo." });
    } catch (e) {
      return error(e);
    }
  },
);

// ---------- Entrega ----------

servidor.registerTool(
  "entregar",
  {
    description:
      "Entrega el trabajo en Outlier: queda pendiente de aprobación. Toma las decisiones del plan guardado. Solo usarlo cuando el crítico aprobó y Ger dio el visto bueno.",
    inputSchema: {
      trabajo: z.string(),
      entregaId: z.string(),
      videoUrl: z.string().url().describe("Link al video exportado (Drive compartido o file:///...)."),
      proyectoUrl: z.string().url().optional(),
      notasDeEdicion: z.string(),
      marcas: z.array(z.object({ segundo: z.number(), etiqueta: z.string() })).default([]),
    },
  },
  async ({ trabajo, entregaId, videoUrl, proyectoUrl, notasDeEdicion, marcas }) => {
    try {
      const plan = PlanEdicion.parse(await leerJson(path.join(carpetaTrabajo(trabajo), "plan.json")));
      const r = await outlier.entregar(entregaId, {
        videoUrl,
        proyectoUrl,
        duracionSegundos: duracionTotal(plan),
        notasDeEdicion,
        decisiones: plan.decisiones,
        marcas,
        musica: plan.musica.map((m) => ({ tema: m.link ? `${m.tema} (${m.link})` : m.tema, licencia: m.licencia })),
      });
      return json(r);
    } catch (e) {
      return error(e);
    }
  },
);

servidor.registerTool(
  "reportar_error",
  {
    description: "Avisa a Outlier que el trabajo no se puede editar (falta material, archivo roto, etc.), con el motivo.",
    inputSchema: { entregaId: z.string(), motivo: z.string() },
  },
  async ({ entregaId, motivo }) => {
    try {
      return json(await outlier.reportarError(entregaId, motivo));
    } catch (e) {
      return error(e);
    }
  },
);

// ---------- Memoria ----------

async function plantillas(): Promise<Record<string, string>> {
  const dir = path.join(aqui, "..", "plantillas");
  const out: Record<string, string> = {};
  const recorrer = async (d: string) => {
    for (const e of await fs.readdir(d, { withFileTypes: true })) {
      const abs = path.join(d, e.name);
      if (e.isDirectory()) await recorrer(abs);
      else out[path.relative(dir, abs).split(path.sep).join("/")] = await fs.readFile(abs, "utf8");
    }
  };
  await recorrer(dir);
  return out;
}

servidor.registerTool(
  "memoria_preparar",
  { description: "Crea la carpeta de la memoria de edición con su estructura y las plantillas base (no pisa lo que ya existe).", inputSchema: {} },
  async () => {
    try {
      const creadas = await memoria.preparar(config.memoriaDir, await plantillas());
      return json({ memoria: config.memoriaDir, carpetas: memoria.CARPETAS, plantillasCreadas: creadas });
    } catch (e) {
      return error(e);
    }
  },
);

servidor.registerTool(
  "memoria_listar",
  {
    description: "Lista archivos de la memoria (rutas relativas). Usar 'entrada' para ver la bandeja de lo que Ger dejó para procesar.",
    inputSchema: { carpeta: z.string().default("."), recursivo: z.boolean().default(false) },
  },
  async ({ carpeta, recursivo }) => {
    try {
      return json({ raiz: config.memoriaDir, entradas: await memoria.listar(carpeta, config.memoriaDir, recursivo) });
    } catch (e) {
      return error(e);
    }
  },
);

servidor.registerTool(
  "memoria_leer",
  { description: "Lee una nota .md de la memoria.", inputSchema: { ruta: z.string() } },
  async ({ ruta }) => {
    try {
      return texto(await memoria.leer(ruta));
    } catch (e) {
      return error(e);
    }
  },
);

servidor.registerTool(
  "memoria_guardar",
  {
    description:
      "Guarda una nota .md en la memoria (ficha de referencia, resumen de formación, lección, inventario). Lo nuevo va con 'estado: propuesta' en el encabezado hasta que Ger lo apruebe.",
    inputSchema: { ruta: z.string(), contenido: z.string(), pisar: z.boolean().default(false) },
  },
  async ({ ruta, contenido, pisar }) => {
    try {
      return json({ guardado: await memoria.guardar(ruta, contenido, config.memoriaDir, pisar) });
    } catch (e) {
      return error(e);
    }
  },
);

servidor.registerTool(
  "memoria_mover",
  {
    description: "Mueve un archivo dentro de la memoria (por ejemplo, un video de la bandeja 'entrada' a 'referencias/vertical' una vez procesado).",
    inputSchema: { de: z.string(), a: z.string() },
  },
  async ({ de, a }) => {
    try {
      return json({ movido: await memoria.mover(de, a) });
    } catch (e) {
      return error(e);
    }
  },
);

servidor.registerTool(
  "memoria_buscar",
  { description: "Busca un texto en todas las notas de la memoria.", inputSchema: { texto: z.string().min(2), carpeta: z.string().default(".") } },
  async ({ texto: t, carpeta }) => {
    try {
      return json(await memoria.buscar(t, carpeta));
    } catch (e) {
      return error(e);
    }
  },
);

servidor.registerTool(
  "memoria_contexto",
  {
    description: "Devuelve el criterio del formato, el índice de referencias (repertorio de técnicas), la formación aprobada (reglas de Diego), la ficha de zonas seguras y todas las lecciones aprobadas (generales, del formato y del cliente). Leerlo antes de planificar cada pieza.",
    inputSchema: { formato: z.enum(["vertical", "horizontal"]), cliente: z.string().optional() },
  },
  async ({ formato, cliente }) => {
    try {
      return texto((await memoria.contextoAprobado(formato, cliente)) || "La memoria está vacía. Corré memoria_preparar.");
    } catch (e) {
      return error(e);
    }
  },
);

servidor.registerTool(
  "premiere",
  {
    description:
      "Le manda una orden al panel Outlier Edición abierto en el Premiere de Ger y devuelve lo que contesta. Órdenes: estado (versión, proyecto, secuencia, pistas); leerSecuencia (clips, efectos y marcadores de la secuencia abierta, para leer lo que hizo o corrigió Ger); importar {archivos[], carpeta}; colocar {archivo, segundo, pista, tipo: video|audio, entrada, salida, pisar}; importarSecuencia {archivo: XML, abrir}; abrirSecuencia {nombre}; marcar {marcadores: [{segundo, nombre, nota, duracion}]}; irA {segundo}; exportarCuadro {segundo, archivo: PNG}; insertarMogrt {mogrt, segundo, pistaVideo, texto, parametroTexto, pisar}. Ninguna guarda, cierra ni borra nada. Trabajar siempre sobre una copia del proyecto o una secuencia nueva, nunca sobre la secuencia original de Ger. Si dice que el panel no está conectado, pedirle a Ger que lo abra y apriete Conectar.",
    inputSchema: { orden: z.enum(ORDENES_DE_PREMIERE), datos: z.record(z.string(), z.unknown()).default({}), espera: z.number().min(2).max(300).default(30) },
  },
  async ({ orden, datos, espera }) => {
    try {
      return json(await ordenarAPremiere(orden, datos, espera));
    } catch (e) {
      return error(e);
    }
  },
);

await servidor.connect(new StdioServerTransport());
