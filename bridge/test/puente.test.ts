import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { correrOFallar } from "../src/config.ts";
import { analizarArchivo, hojaDeContactos, sondear, leerSilencios, leerTranscripcion, encontrarMuletillas, type FraseTranscripta } from "../src/analisis.ts";
import { PlanEdicion, lineaDeTiempo, tramosDeAudio, revisarPlan, duracionTotal } from "../src/plan.ts";
import { palabrasEnLinea, agruparEnBloques, bloquesComunes, generarAss, generarSrt, tiempoAss } from "../src/subtitulos.ts";
import { argumentosBorrador, filtroEncuadre, filtroColor, filtroVoz } from "../src/render.ts";
import { generarXmlPremiere, pathUrl } from "../src/premiere-xml.ts";
import * as memoria from "../src/memoria.ts";
import { problemasDeRespaldo } from "../src/contrato.ts";
import { prepararProyecto, copiarAProyecto, estructuraDeProyecto } from "../src/proyecto.ts";
import { escalaParaCubrir } from "../src/premiere-xml.ts";
import { problemasDePatron, Patron } from "../src/plan.ts";
import { ubicarPatron, entradasDeLineas } from "../src/subtitulos.ts";
import { tipografiaDeCarpeta, TIPOGRAFIA_ESTIMADA } from "../src/tipografia.ts";
import { fpsFfmpeg } from "../src/render.ts";
import { sePuedeMedir, ubicarPatronFino, eventosDePatronFino, tiempoDeCuadro } from "../src/patrones.ts";

const decision = {
  decision: "Abrir con la objeción más fuerte",
  porQue: "Frena el scroll en el público de ventas",
  respaldo: [{ nivel: 2 as const, fuente: "Cuenta X del nicho", datos: "3 de 5 reels top abren así, 2,1x vistas", adaptacion: "", probarConExperimento: false }],
};

function planBase(fuente: string, broll: string) {
  return PlanEdicion.parse({
    formato: "vertical",
    modo: "venta",
    resolucion: { ancho: 1080, alto: 1920, fps: 30 },
    duracionObjetivo: 4,
    gancho: { descripcion: "Pregunta directa", primerosDosSegundos: "Primer plano + texto" },
    estructura: [
      { nombre: "gancho", desde: 0, hasta: 1.5, objetivo: "frenar" },
      { nombre: "cta", desde: 1.5, hasta: 4, objetivo: "vender" },
    ],
    segmentos: [
      { id: "s1", fuente, entrada: 0.5, salida: 2, reencuadre: { centroX: 0.4, centroY: 0.5, zoom: 1.1 } },
      { id: "s2", fuente, entrada: 3, salida: 5.5 },
    ],
    broll: [{ fuente: broll, entrada: 0, salida: 1, enLinea: 2 }],
    textos: [{ texto: "¿Seguís perdiendo ventas?", desde: 0, hasta: 1.5, estilo: "gancho" }],
    subtitulos: { activar: true, palabrasPorBloque: 2, resaltar: ["ventas"], mayusculas: true },
    zooms: [{ enLinea: 1.6, duracion: 0.5, escala: 1.2 }],
    decisiones: [decision],
  });
}

const transcripcion: FraseTranscripta[] = [
  {
    inicio: 0.5,
    fin: 2,
    texto: "Eh hola cómo va",
    palabras: [
      { palabra: "Eh", inicio: 0.2, fin: 0.4 },
      { palabra: "hola", inicio: 0.6, fin: 0.9 },
      { palabra: "cómo", inicio: 1.0, fin: 1.3 },
      { palabra: "va.", inicio: 1.4, fin: 1.8 },
    ],
  },
  {
    inicio: 3,
    fin: 5.5,
    texto: "más ventas ya",
    palabras: [
      { palabra: "más", inicio: 3.2, fin: 3.5 },
      { palabra: "ventas", inicio: 3.6, fin: 4.0 },
      { palabra: "ya", inicio: 4.2, fin: 4.5 },
    ],
  },
];

test("línea de tiempo, revisión y duración", async () => {
  const plan = planBase("/a.mp4", "/b.mp4");
  const linea = lineaDeTiempo(plan);
  assert.deepEqual(linea.map((l) => [l.inicio, l.fin]), [[0, 1.5], [1.5, 4]]);
  assert.equal(duracionTotal(plan), 4);
  assert.deepEqual(revisarPlan(plan), []);
  const doble = { ...plan, zooms: [{ ...plan.zooms[0], enLinea: 0.2 }] };
  assert.match(revisarPlan(doble).join(), /se multiplican/);
  const malo = { ...plan, broll: [{ ...plan.broll[0], enLinea: 3.5 }] };
  assert.match(revisarPlan(malo).join(), /termina después/);

  // Cortes en J y en L: la imagen corta igual, el audio se corre y la duración total no cambia.
  const conL = PlanEdicion.parse({ ...plan, segmentos: [plan.segmentos[0], { ...plan.segmentos[1], corteAudio: 0.4 }] });
  const l = tramosDeAudio(conL);
  assert.deepEqual(l.map((t) => [t.entrada, t.salida, t.inicio, t.fin].map((x) => +x.toFixed(3))), [[0.5, 2.4, 0, 1.9], [3.4, 5.5, 1.9, 4]]);
  const conJ = PlanEdicion.parse({ ...plan, segmentos: [plan.segmentos[0], { ...plan.segmentos[1], corteAudio: -0.5 }] });
  assert.deepEqual(tramosDeAudio(conJ).map((t) => +t.entrada.toFixed(3)), [0.5, 2.5]);
  assert.deepEqual(revisarPlan(conJ), []);
  const imposible = PlanEdicion.parse({ ...plan, segmentos: [{ ...plan.segmentos[0], entrada: 0 }, { ...plan.segmentos[1], entrada: 0.2, corteAudio: -0.5 }] });
  assert.match(revisarPlan(imposible).join(), /corte en J pide audio antes/);
});

test("subtítulos: palabras pasan a la línea de tiempo y se agrupan", () => {
  const plan = planBase("/a.mp4", "/b.mp4");
  const palabras = palabrasEnLinea(plan, { "/a.mp4": transcripcion });
  // "Eh" queda fuera del segmento (0.2-0.4 < 0.5)
  assert.deepEqual(palabras.map((p) => p.palabra), ["hola", "cómo", "va.", "más", "ventas", "ya"]);
  assert.ok(Math.abs(palabras[0].inicio - 0.1) < 1e-9);
  assert.ok(Math.abs(palabras[3].inicio - 1.7) < 1e-9); // 3.2 - 3 + 1.5
  const bloques = agruparEnBloques(palabras, 2);
  assert.deepEqual(bloques.map((b) => b.palabras.join(" ")), ["hola cómo", "va", "más ventas", "ya"]);
  // Una palabra partida por un corte no se pierde ni se repite, y el orden es el que se dice.
  const cortado = PlanEdicion.parse({ ...plan, segmentos: [
    { id: "c1", fuente: "/a.mp4", entrada: 0.5, salida: 1.5 },
    { id: "c2", fuente: "/a.mp4", entrada: 1.62, salida: 2 },
    { id: "c3", fuente: "/a.mp4", entrada: 3.1, salida: 5 },
  ] });
  const pc = palabrasEnLinea(cortado, { "/a.mp4": transcripcion });
  assert.deepEqual(pc.map((p) => p.palabra), ["hola", "cómo", "va.", "más", "ventas", "ya"]);
  assert.equal(pc[2].segmentoId, "c2");
  assert.ok(pc.every((p, i) => i === 0 || p.inicio >= pc[i - 1].inicio));
  // Salto de tema (más de 1,5 s del crudo): el bloque no mezcla lo de antes con lo de después.
  assert.equal(pc[3].corte, undefined);
  const salto = PlanEdicion.parse({ ...plan, segmentos: [{ id: "d1", fuente: "/a.mp4", entrada: 0.5, salida: 1.35 }, { id: "d2", fuente: "/a.mp4", entrada: 3.1, salida: 5 }] });
  assert.equal(palabrasEnLinea(salto, { "/a.mp4": transcripcion }).find((p) => p.palabra === "más")?.corte, true);
  const sinPunto = [{ palabra: "hola,", inicio: 0, fin: 0.2 }, { palabra: "vos", inicio: 0.2, fin: 0.4, corte: true }];
  assert.deepEqual(agruparEnBloques(sinPunto, 4).map((b) => b.palabras.join(" ")), ["hola", "vos"]);
  // El SRT lleva cada línea de un patrón entera.
  const srtPatron = generarSrt(palabras, 2, false, {}, [Patron.parse({ tipo: 2, desde: 1.6, hasta: 3.4, lineas: [{ texto: "más", rol: "sub" }, { texto: "ventas ya", rol: "clave", mayusculas: true }] })]);
  assert.match(srtPatron, /\nmás\n/);
  assert.match(srtPatron, /\nVENTAS YA\n/);
  assert.doesNotMatch(srtPatron, /más ventas/);
  // Configuración de Ger: hasta 20 caracteres por línea y 2,5 s mínimos, estirando hasta el siguiente sin espacio.
  const largas = [
    { palabra: "transformá", inicio: 0, fin: 0.4 },
    { palabra: "tu", inicio: 0.4, fin: 0.5 },
    { palabra: "negocio", inicio: 0.5, fin: 0.9 },
    { palabra: "hoy", inicio: 3, fin: 3.3 },
  ];
  const ger = agruparEnBloques(largas, 8, { maxCaracteres: 20, duracionMinima: 2.5 });
  assert.deepEqual(ger.map((b) => b.palabras.join(" ")), ["transformá", "tu negocio", "hoy"]); // "tu" no cierra un bloque: pasa al siguiente
  assert.ok(ger.every((b) => b.palabras.join(" ").length <= 20));
  assert.deepEqual(ger.map((b) => +b.fin.toFixed(2)), [0.4, 2.9, 5.5]);
  // Whisper estira el inicio de una palabra sobre el silencio anterior: si termina dentro del segmento, es suya.
  const estirada: FraseTranscripta[] = [{ inicio: 0, fin: 4, texto: "", palabras: [
    { palabra: "uno", inicio: 0.1, fin: 0.5 }, { palabra: "si", inicio: 0.6, fin: 2.1 }, { palabra: "sos", inicio: 2.1, fin: 2.4 }, { palabra: "perdida", inicio: 1.0, fin: 1.3 },
  ] }];
  const conHueco = PlanEdicion.parse({ ...plan, segmentos: [{ id: "e1", fuente: "/a.mp4", entrada: 0, salida: 0.55 }, { id: "e2", fuente: "/a.mp4", entrada: 2, salida: 3 }] });
  assert.deepEqual(palabrasEnLinea(conHueco, { "/a.mp4": estirada }).map((p) => p.palabra), ["uno", "si", "sos"]);
  // Las palabras de un patrón no se repiten en los subtítulos comunes, y ninguno se muestra encima del patrón.
  const ptn = [Patron.parse({ tipo: 2, desde: 1.75, hasta: 2.6, lineas: [{ texto: "más", rol: "sub" }, { texto: "ventas", rol: "clave" }] })];
  const comunes = bloquesComunes(palabras, { palabrasPorBloque: 3, duracionMinima: 2.5 }, ptn);
  assert.ok(!comunes.some((b) => b.palabras.some((w) => /más|ventas/.test(w))));
  assert.ok(comunes.every((b) => b.fin <= 1.75 || b.inicio >= 2.6));
  // Bloques a mano: reemplazan a los automáticos.
  assert.deepEqual(bloquesComunes(palabras, { palabrasPorBloque: 3, bloques: [{ texto: "hola cómo va", desde: 0.1, hasta: 1.4 }] }).map((b) => b.palabras.join(" ")), ["hola cómo va"]);
  const ass = generarAss(plan, palabras);
  assert.match(ass, /PlayResY: 1920/);
  assert.match(ass, /\{\\c&H0000E5FF&\}VENTAS/);
  assert.match(ass, /gancho,,0,0,0,,\{\\fad\(80,80\)\}¿Seguís perdiendo ventas\?/);
  assert.equal(tiempoAss(3661.5), "1:01:01.50");
  assert.match(generarSrt(palabras, 2, false), /^1\n00:00:00,100 --> 00:00:00,800\nhola cómo\n/);
});

test("análisis: lectores de FFmpeg y Whisper", () => {
  const sil = leerSilencios("[silencedetect] silence_start: 1.5\n[silencedetect] silence_end: 2.25 | silence_duration: 0.75\nsilence_start: 9", 10);
  assert.deepEqual(sil, [{ inicio: 1.5, fin: 2.25 }, { inicio: 9, fin: 10 }]);
  const frases = leerTranscripcion({ segments: [{ start: 0, end: 1, text: " Este, hola", words: [{ word: " Este,", start: 0, end: 0.3 }, { word: " hola", start: 0.4, end: 0.8 }] }] });
  assert.equal(frases[0].texto, "Este, hola");
  assert.deepEqual(encontrarMuletillas(frases).map((m) => m.palabra), ["Este,"]);
});

test("encuadre 9:16 desde 16:9", () => {
  assert.equal(filtroEncuadre({ ancho: 1920, alto: 1080 }, 1080, 1920, 30), "crop=606:1080:657:0,scale=1080:1920,setsar=1,fps=30,format=yuv420p");
  // Centro a la izquierda: no se sale del cuadro
  assert.match(filtroEncuadre({ ancho: 1920, alto: 1080 }, 1080, 1920, 30, { centroX: 0 }), /crop=606:1080:0:0/);
});

test("audio y color: filtros", () => {
  const plan = planBase("/a.mp4", "/b.mp4");
  assert.equal(filtroVoz(plan.audio), "highpass=f=55,afftdn=nr=12:nf=-40,acompressor=threshold=-18dB:ratio=3:attack=10:release=120:makeup=2,");
  assert.equal(filtroVoz({ pasaAltosHz: 0, reduccionRuidoDb: 0, compresor: false }), "");
  assert.equal(filtroColor(plan.color), "");
  assert.equal(filtroColor({ brillo: 0.05, contraste: 1.1, saturacion: 1.2 }, "lut.cube"), ",eq=brightness=0.05:contrast=1.1:saturation=1.2,lut3d=lut.cube");
});

test("motion de HyperFrames: borrador, XML y revisión", () => {
  const plan = PlanEdicion.parse({
    ...planBase("/a.mp4", "/b.mp4"),
    motion: [{ id: "gancho", descripcion: "título animado", composicion: "/hf", archivoMov: "/hf/g.mov", archivoWebm: "/hf/g.webm", enLinea: 0.5, duracion: 2 }],
  });
  const sondeos = {
    "/a.mp4": { archivo: "", duracion: 10, ancho: 1920, alto: 1080, fps: 30, tieneAudio: true },
    "/b.mp4": { archivo: "", duracion: 3, ancho: 1920, alto: 1080, fps: 30, tieneAudio: false },
    "/hf/g.mov": { archivo: "", duracion: 2, ancho: 1080, alto: 1920, fps: 30, tieneAudio: false },
  };
  const args = argumentosBorrador(plan, sondeos, { salida: "x.mp4" });
  const i = args.indexOf("/hf/g.webm");
  assert.deepEqual(args.slice(i - 3, i + 1), ["-c:v", "libvpx-vp9", "-i", "/hf/g.webm"]);
  assert.match(args.join(" "), /overlay=eof_action=pass:enable='between\(t,0.5,2.48333\)'\[vm0\]/);
  const xml = generarXmlPremiere(plan, sondeos, "m");
  assert.match(xml, /<name>motion-gancho<\/name>/);
  assert.equal((xml.match(/<track>/g) ?? []).length, 5);
  assert.match(revisarPlan({ ...plan, motion: [{ ...plan.motion[0], enLinea: 3 }] }).join(), /motion\[0\]/);
});

test("respaldo: misma regla que la app", () => {
  assert.deepEqual(problemasDeRespaldo([decision]), []);
  const sinNumeros = { ...decision, respaldo: [{ ...decision.respaldo[0], nivel: 3 as const, datos: "" }] };
  assert.equal(problemasDeRespaldo([sinNumeros]).length, 2);
  assert.equal(problemasDeRespaldo([{ ...decision, respaldo: [] }]).length, 1);
});

test("XML para Premiere", () => {
  const plan = planBase("C:\\Clientes\\Acme\\toma 1.mp4", "/b.mp4");
  const sondeos = {
    "C:\\Clientes\\Acme\\toma 1.mp4": { archivo: "", duracion: 10, ancho: 1920, alto: 1080, fps: 29.97, tieneAudio: true },
    "/b.mp4": { archivo: "", duracion: 3, ancho: 1920, alto: 1080, fps: 30, tieneAudio: false },
  };
  const xml = generarXmlPremiere(plan, sondeos, "Prueba & cía");
  assert.equal(pathUrl("C:\\Clientes\\Acme\\toma 1.mp4"), "file://localhost/C:/Clientes/Acme/toma%201.mp4");
  assert.match(xml, /<name>Prueba &amp; cía<\/name>/);
  assert.match(xml, /<start>0<\/start><end>45<\/end><in>15<\/in><out>60<\/out>/);
  assert.match(xml, /<start>45<\/start><end>120<\/end><in>90<\/in><out>165<\/out>/);
  assert.equal((xml.match(/<file id="file-1">/g) ?? []).length, 1);
  assert.match(xml, /Tramo: gancho/);
  assert.match(xml, /Zoom 1.2x/);
  // Corte en L de 0,4 s: el audio del primer segmento sigue sobre la imagen del segundo.
  const conL = PlanEdicion.parse({ ...plan, segmentos: [plan.segmentos[0], { ...plan.segmentos[1], corteAudio: 0.4 }] });
  const xmlL = generarXmlPremiere(conL, sondeos, "L");
  assert.match(xmlL, /<start>0<\/start><end>57<\/end><in>15<\/in><out>72<\/out>/);
  assert.match(xmlL, /<start>57<\/start><end>120<\/end><in>102<\/in><out>165<\/out>/);
});

test("memoria: estructura, estados, rutas seguras y contexto aprobado", async () => {
  const raiz = await fs.mkdtemp(path.join(os.tmpdir(), "memoria-"));
  await memoria.preparar(raiz, { "criterio/vertical.md": "# Criterio vertical\nGancho en 2 s" });
  await memoria.guardar("lecciones/vertical/a.md", "---\nestado: aprobada\n---\nCortar antes del cierre", raiz);
  await memoria.guardar("lecciones/vertical/b.md", "---\nestado: propuesta\n---\nNo aplicar todavía", raiz);
  await memoria.guardar("lecciones/clientes/acme-sa/c.md", "---\nestado: aprobada\n---\nAcme: logo arriba", raiz);
  await assert.rejects(memoria.guardar("lecciones/vertical/a.md", "x", raiz), /Ya existe/);
  await assert.rejects(memoria.guardar("../fuera.md", "x", raiz), /fuera de la memoria/);
  await assert.rejects(memoria.guardar("video.mp4", "x", raiz), /solo guarda notas/);
  await memoria.guardar("formacion/diego.md", "---\nestado: aprobada\n---\nCortar en múltiplos del beat", raiz);
  await memoria.guardar("formacion/victor.md", "---\nestado: propuesta\n---\nIdea de Víctor sin aprobar", raiz);
  await memoria.guardar("referencias/vertical/00 Referencias verticales.md", "Repertorio: ráfagas de cortes en el gancho", raiz);
  await memoria.guardar("referencias/vertical/una-ficha.md", "---\nestado: propuesta\n---\nFicha larga que no entra", raiz);
  const ctx = await memoria.contextoAprobado("vertical", "Acme S.A.", raiz);
  assert.match(ctx, /ráfagas de cortes/);
  assert.doesNotMatch(ctx, /Ficha larga/);
  assert.match(ctx, /múltiplos del beat/);
  assert.doesNotMatch(ctx, /Víctor sin aprobar/);
  assert.match(ctx, /Gancho en 2 s/);
  assert.match(ctx, /Cortar antes del cierre/);
  assert.match(ctx, /Acme: logo arriba/);
  assert.doesNotMatch(ctx, /No aplicar todavía/);
  const lista = await memoria.listar("lecciones/vertical", raiz);
  assert.deepEqual(lista.map((e) => e.estado).sort(), ["aprobada", "propuesta"]);
  assert.equal((await memoria.buscar("cierre", ".", raiz)).length, 1);
  // Obsidian guarda su configuración en .obsidian: no tiene que aparecer
  await fs.mkdir(path.join(raiz, ".obsidian"), { recursive: true });
  await fs.writeFile(path.join(raiz, ".obsidian", "nota.md"), "cierre");
  assert.ok(!(await memoria.listar(".", raiz, true)).some((e) => e.ruta.startsWith(".obsidian")));
  assert.equal((await memoria.buscar("cierre", ".", raiz)).length, 1);
});

test("borrador real con FFmpeg (video de prueba)", { timeout: 120_000 }, async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "borrador-"));
  const fuente = path.join(dir, "toma.mp4");
  const broll = path.join(dir, "broll.mp4");
  await correrOFallar("ffmpeg", ["-hide_banner", "-loglevel", "error", "-f", "lavfi", "-i", "testsrc2=s=1280x720:r=30:d=6", "-f", "lavfi", "-i", "sine=f=440:d=6", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", fuente]);
  await correrOFallar("ffmpeg", ["-hide_banner", "-loglevel", "error", "-f", "lavfi", "-i", "smptebars=s=1280x720:r=30:d=2", "-c:v", "libx264", "-pix_fmt", "yuv420p", broll]);
  const [a, b] = await Promise.all([analizarArchivo(fuente, dir, { transcribir: false }), analizarArchivo(broll, dir, { transcribir: false })]);
  assert.equal(a.sondeo.ancho, 1280);
  assert.ok(a.sondeo.tieneAudio && !b.sondeo.tieneAudio);
  assert.ok(a.sonoridadLufs !== null);
  // Motion con alfa (como lo exporta HyperFrames en WebM) y una LUT identidad
  const motion = path.join(dir, "motion.webm");
  await correrOFallar("ffmpeg", ["-hide_banner", "-loglevel", "error", "-f", "lavfi", "-i", "color=c=red@0.5:s=1080x1920:r=30:d=1,format=yuva420p", "-c:v", "libvpx-vp9", "-auto-alt-ref", "0", "-b:v", "200k", motion]);
  const lineasLut = ["LUT_3D_SIZE 2"];
  for (let b2 = 0; b2 < 2; b2++) for (let g = 0; g < 2; g++) for (let r = 0; r < 2; r++) lineasLut.push(`${r} ${g} ${b2}`);
  await fs.writeFile(path.join(dir, "lut.cube"), lineasLut.join("\n"));
  const plan = PlanEdicion.parse({
    ...planBase(fuente, broll),
    motion: [{ id: "m1", descripcion: "prueba", composicion: dir, archivoWebm: motion, enLinea: 0.5, duracion: 1 }],
    color: { brillo: 0.02, contraste: 1.05, saturacion: 1.1 },
    // Un patrón de 3 con slides alternadas y glow: libass tiene que poder dibujarlo.
    patrones: [{ tipo: 3, desde: 1.5, hasta: 3.5, lineas: [{ texto: "más", rol: "sub" }, { texto: "ventas", rol: "clave" }, { texto: "ya", rol: "sub" }] }],
  });
  plan.segmentos[1].corteAudio = -0.3; // corte en J: el borrador lo tiene que poder armar
  const palabras = palabrasEnLinea(plan, { [fuente]: transcripcion });
  await fs.writeFile(path.join(dir, "subtitulos.ass"), generarAss(plan, palabras));
  const args = argumentosBorrador(plan, { [fuente]: a.sondeo, [broll]: b.sondeo }, { ass: "subtitulos.ass", salida: "borrador.mp4", lut: "lut.cube" });
  await correrOFallar("ffmpeg", args, { cwd: dir });
  const salida = await analizarArchivo(path.join(dir, "borrador.mp4"), dir, { transcribir: false });
  assert.equal(salida.sondeo.ancho, 1080);
  assert.equal(salida.sondeo.alto, 1920);
  assert.ok(Math.abs(salida.sondeo.duracion - 4) < 0.15, `duración ${salida.sondeo.duracion}`);
  assert.ok(salida.sondeo.tieneAudio);
  // Hoja de contactos de 4x3 alrededor de un corte
  const hoja = await hojaDeContactos(path.join(dir, "borrador.mp4"), 1, 2.5, dir, { columnas: 4, filas: 3, ancho: 120 });
  const s = await sondear(hoja);
  assert.ok(s.ancho > 4 * 120 && s.alto > 3 * 200, `hoja ${s.ancho}x${s.alto}`);
});

test("música: bandas, tempo, tonalidad y filtros", async () => {
  const { analizarCarpeta, filtrarTemas, choqueDe, ventanaDe } = await import("../src/musica.ts");
  assert.equal(choqueDe(80), "alto");
  assert.equal(choqueDe(60), "medio");
  assert.equal(choqueDe(40), "bajo");
  assert.deepEqual(ventanaDe(30), { desde: 0, hasta: 30 });
  assert.deepEqual(ventanaDe(200), { desde: 70, hasta: 130 });
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "musica-"));
  // Bombo a 120 BPM en graves.
  await correrOFallar("ffmpeg", ["-v", "error", "-f", "lavfi", "-i",
    "aevalsrc='0.7*sin(2*PI*55*t)*exp(-25*mod(t,0.5))':s=44100:d=30", path.join(dir, "bombo120.wav")]);
  // Acorde de La menor sostenido, cargado de medios.
  await correrOFallar("ffmpeg", ["-v", "error", "-f", "lavfi", "-i",
    "aevalsrc='0.2*(sin(2*PI*440*t)+sin(2*PI*523.25*t)+sin(2*PI*659.25*t)+sin(2*PI*880*t))':s=44100:d=30", path.join(dir, "lam.wav")]);
  const { temas, errores } = await analizarCarpeta(dir);
  assert.equal(errores.length, 0);
  const bombo = temas.find((t) => t.nombre === "bombo120.wav")!;
  const lam = temas.find((t) => t.nombre === "lam.wav")!;
  assert.equal(bombo.tipo, "rítmica");
  assert.ok(bombo.bpm! >= 116 && bombo.bpm! <= 124, `bpm ${bombo.bpm}`);
  assert.equal(bombo.choqueConVoz, "bajo");
  assert.equal(lam.tipo, "ambiental");
  assert.equal(lam.choqueConVoz, "alto");
  assert.deepEqual(lam.tonalidad && [lam.tonalidad.tonica, lam.tonalidad.modo], ["La", "menor"]);
  assert.deepEqual(filtrarTemas(temas, { choqueMaximo: "medio" }).map((t) => t.nombre), ["bombo120.wav"]);
  // La caché no ensucia la biblioteca.
  await assert.rejects(fs.access(path.join(dir, ".analisis-musica.json")));
  // Drop: 10 s suaves y después fuerte.
  const { momentosDe } = await import("../src/musica.ts");
  const f = 4000;
  const senal = new Float32Array(20 * f).map((_, i) => (i < 10 * f ? 0.05 : 0.6) * Math.sin((2 * Math.PI * 220 * i) / f));
  const m = momentosDe(senal, f);
  assert.equal(m.length, 1);
  assert.ok(Math.abs(m[0].segundo - 10) <= 1, `drop en ${m[0].segundo}`);
  // Riser: 10 s parejos, 4 s de subida de 20 dB y golpe en el segundo 14. Un tono parejo no tiene risers.
  const { risersDe, finesDeFraseDe } = await import("../src/musica.ts");
  const amp = (t: number) => (t < 10 ? 0.03 : t < 14 ? 0.03 * 10 ** ((t - 10) / 4) : 0.4);
  const conRiser = new Float32Array(20 * f).map((_, i) => amp(i / f) * Math.sin((2 * Math.PI * 220 * i) / f));
  const rs = risersDe(conRiser, f);
  assert.equal(rs.length, 1);
  assert.ok(Math.abs(rs[0].hasta - 14) <= 0.5 && rs[0].desde <= 11 && rs[0].subidaDb >= 15, JSON.stringify(rs));
  assert.deepEqual(risersDe(new Float32Array(20 * f).map((_, i) => 0.2 * Math.sin((2 * Math.PI * 220 * i) / f)), f), []);
  // A 120 BPM una frase de 4 compases dura 8 s: anclada en 14, cierra en 6, 14 y 22.
  assert.deepEqual(finesDeFraseDe(120, 14, 25), [6, 14, 22]);
  assert.deepEqual(finesDeFraseDe(null, 14, 25), []);
});

test("zonas seguras: perfiles, subtítulos dentro y guía PNG", async () => {
  const { zonaSegura, guiaPng } = await import("../src/zonas.ts");
  assert.deepEqual(zonaSegura(1080, 1920, "organico"), { arriba: 310, abajo: 490, izquierda: 50, derecha: 140 });
  assert.deepEqual(zonaSegura(1080, 1920, "anuncio"), { arriba: 310, abajo: 680, izquierda: 120, derecha: 200 });
  assert.equal(zonaSegura(2160, 3840, "anuncio").abajo, 1360);
  const margenSub = (destino: string) => {
    const ass = generarAss(PlanEdicion.parse({ ...planBase("/a.mp4", "/b.mp4"), destino }), []);
    const sub = ass.split("\n").find((l) => l.startsWith("Style: Sub,"))!.split(",");
    return { L: Number(sub[19]), R: Number(sub[20]), V: Number(sub[21]) };
  };
  const org = margenSub("organico");
  const ads = margenSub("anuncio");
  assert.ok(org.V >= 490 && ads.V >= 680 && ads.V > org.V, JSON.stringify({ org, ads }));
  assert.ok(org.R >= 140 && ads.L >= 120);
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "zona-"));
  const png = await guiaPng("anuncio", path.join(dir, "guia.png"));
  const s = await sondear(png);
  assert.equal(s.ancho, 1080);
  assert.equal(s.alto, 1920);
  // Las franjas tienen que verse: el píxel de arriba es rojo semitransparente y el centro queda transparente.
  const pixel = async (x: number, y: number) => {
    const { execFileSync } = await import("node:child_process");
    const { config } = await import("../src/config.ts");
    return [...execFileSync(config.ffmpeg, ["-hide_banner", "-loglevel", "error", "-i", png,
      "-vf", `crop=1:1:${x}:${y},format=rgba`, "-f", "rawvideo", "-"])];
  };
  const arriba = await pixel(540, 100);
  assert.ok(arriba[0] > 200 && arriba[3] > 60 && arriba[3] < 140, `franja: ${arriba}`);
  assert.equal((await pixel(540, 960))[3], 0);
});

test("secuencia y carpetas de Ger", async () => {
  // Secuencia por defecto: 1080 × 1920 a 23,976 fps; en el XML va como base 24 NTSC.
  const { resolucion, ...sinResolucion } = planBase("/a.mp4", "/b.mp4");
  assert.equal(resolucion.fps, 30);
  const plan = PlanEdicion.parse(sinResolucion);
  assert.deepEqual(plan.resolucion, { ancho: 1080, alto: 1920, fps: 23.976 });
  assert.equal(fpsFfmpeg(23.976), "24000/1001");
  assert.equal(fpsFfmpeg(30), "30");
  // Crudo vertical 4K a escala 50, como lo pone Ger; uno que ya coincide no lleva filtro.
  assert.equal(escalaParaCubrir({ ancho: 2160, alto: 3840 }, 1080, 1920), 50);
  assert.equal(escalaParaCubrir({ ancho: 1080, alto: 1920 }, 1080, 1920), 100);
  const xml = generarXmlPremiere(plan, {
    "/a.mp4": { archivo: "", duracion: 10, ancho: 2160, alto: 3840, fps: 23.976, tieneAudio: true },
    "/b.mp4": { archivo: "", duracion: 3, ancho: 1080, alto: 1920, fps: 23.976, tieneAudio: false },
  }, "g");
  assert.match(xml, /<timebase>24<\/timebase><ntsc>TRUE<\/ntsc>/);
  // El zoom del reencuadre se suma a la escala (s1 con zoom 1,1 queda en 55).
  assert.equal((xml.match(/<value>50<\/value>/g) ?? []).length, 1);
  assert.match(xml, /<value>55<\/value>/);
  assert.equal((xml.match(/Basic Motion/g) ?? []).length, 2);
  // Carpetas con R1…Rn en cada carpeta final y copia de recursos sin pisar.
  assert.equal(estructuraDeProyecto(2).length, 18);
  const raiz = await fs.mkdtemp(path.join(os.tmpdir(), "proyecto-"));
  const { carpeta } = await prepararProyecto(raiz, "Pablo", 2);
  assert.equal(path.basename(carpeta), "Pablo");
  await fs.access(path.join(carpeta, "01. MEDIA", "02. AUDIO", "02. SFX", "R2"));
  await fs.access(path.join(carpeta, "03. RENDERS", "VERTICAL", "R1"));
  const sfx = path.join(raiz, "whoosh.wav");
  await fs.writeFile(sfx, "a");
  const destino = await copiarAProyecto(carpeta, "sfx", 2, sfx);
  assert.equal(destino, path.join(carpeta, "01. MEDIA", "02. AUDIO", "02. SFX", "R2", "whoosh.wav"));
  await fs.writeFile(sfx, "b");
  await copiarAProyecto(carpeta, "sfx", 2, sfx);
  assert.equal(await fs.readFile(destino, "utf8"), "a");
  await assert.rejects(prepararProyecto(raiz, "  ", 1), /cliente/);
});

test("patrones de texto de Ger", () => {
  const p3 = Patron.parse({
    tipo: 3, desde: 1, hasta: 3.5,
    lineas: [{ texto: "seguís", rol: "sub" }, { texto: "perdiendo", rol: "clave" }, { texto: "ventas hoy", rol: "sub" }],
  });
  assert.deepEqual(problemasDePatron(p3), []);
  // Reglas: orden, cantidad de líneas y tamaños sub < ruptura < clave.
  assert.match(problemasDePatron({ ...p3, lineas: [p3.lineas[1], p3.lineas[0], p3.lineas[2]] }).join(), /orden/);
  assert.match(problemasDePatron({ ...p3, tipo: 4 }).join(), /lleva 4 líneas/);
  assert.match(problemasDePatron({ ...p3, lineas: [{ ...p3.lineas[0], tamano: 130 }, p3.lineas[1], p3.lineas[2]] }).join(), /más grande que las subpalabras/);
  const p4 = Patron.parse({ ...p3, tipo: 4, lineas: [...p3.lineas, { texto: "en la noche", rol: "ruptura", tamano: 150 }] });
  assert.match(problemasDePatron(p4).join(), /nunca es más grande que la clave/);
  // Ubicación: sub de arriba alineada a la izquierda de la clave, clave centrada, sub de abajo a la derecha.
  const u = ubicarPatron(p3, 1080, 1920, "organico");
  assert.deepEqual(u.map((l) => l.an), [7, 8, 9]);
  assert.ok(u[0].x < 540 && u[2].x > 540 && u[0].x + u[2].x - 2 * u[1].x <= 2 * (1080 - 50 - 140) / 2);
  assert.ok(u[0].y < u[1].y && u[1].y < u[2].y);
  assert.ok(u[2].y + u[2].tamano <= 1920 - 490, "dentro de la zona segura");
  // La clave sin tamaño se agranda hasta casi tocar el margen (con tope); las subpalabras van en 50.
  assert.ok(u[1].tamano > 118 && u[1].tamano <= 200, `clave ${u[1].tamano}`);
  assert.equal(u[0].tamano, 50);
  assert.equal(ubicarPatron(Patron.parse({ ...p3, lineas: [p3.lineas[0], { ...p3.lineas[1], tamano: 118 }, p3.lineas[2]] }), 1080, 1920, "organico")[1].tamano, 118);
  const largo = ubicarPatron(Patron.parse({ tipo: 4, desde: 1, hasta: 3, lineas: [{ texto: "la mayoría", rol: "sub" }, { texto: "DE CLIENTAS DEL PROGRAMA", rol: "clave" }, { texto: "de mi programa", rol: "sub" }, { texto: "son mujeres", rol: "ruptura" }] }), 1080, 1920, "organico");
  assert.ok(TIPOGRAFIA_ESTIMADA.ancho("DE CLIENTAS DEL PROGRAMA", "sf-bold", largo[1].tamano) <= 800);
  assert.ok(largo[3].tamano < largo[1].tamano && largo[3].tamano > 50, `${largo[1].tamano} ${largo[3].tamano}`);
  assert.equal(u[1].fuente, "sf-bold");
  // Cada línea entra con su palabra; si no está en la voz, escalonada.
  const voz = [
    { palabra: "Seguís", inicio: 1.1, fin: 1.4 },
    { palabra: "perdiendo", inicio: 1.5, fin: 1.9 },
    { palabra: "ventas", inicio: 2.0, fin: 2.4 },
  ];
  assert.deepEqual(entradasDeLineas(p3, voz), [1.1, 1.5, 2]);
  assert.deepEqual(entradasDeLineas(p3, []), [1, 1.15, 1.3]);
  // En el .ass: tres líneas con slides alternadas, glow de dos capas en la clave y sin subtítulos comunes en el tramo.
  const plan = PlanEdicion.parse({ ...planBase("/a.mp4", "/b.mp4"), textos: [], patrones: [p3] });
  const ass = generarAss(plan, [{ palabra: "antes", inicio: 0.2, fin: 0.5 }, ...voz]);
  const lineas = ass.split("\n").filter((l) => l.includes(",Patron,"));
  // 3 líneas + 2 capas de glow en la clave + 2 capas de color (RGB) por línea.
  assert.equal(lineas.length, 11);
  assert.match(lineas.find((l) => l.startsWith("Dialogue: 4"))!, /^Dialogue: 4,0:00:01.10,0:00:03.50,Patron.*\\an7.*\\move\(/);
  assert.equal(lineas.filter((l) => /\\blur28|\\blur9/.test(l)).length, 2);
  assert.equal(lineas.filter((l) => /\\c&H3030FF&|\\c&HFFE030&/.test(l)).length, 6);
  assert.match(ass, /Sub,,0,0,0,,ANTES/);
  assert.doesNotMatch(ass, /Sub,,0,0,0,,.*PERDIENDO/);
  assert.match(ass, /Style: Sub,SF Pro Display,60,/);
  const xml = generarXmlPremiere(plan, { "/a.mp4": { archivo: "", duracion: 10, ancho: 1920, alto: 1080, fps: 30, tieneAudio: true }, "/b.mp4": { archivo: "", duracion: 3, ancho: 1920, alto: 1080, fps: 30, tieneAudio: false } }, "p");
  assert.match(xml, /Patrón de 3/);
  assert.match(xml, /SLIDE LEFT, SLIDE RIGHT, SLIDE LEFT/);
  assert.match(argumentosBorrador(plan, { "/a.mp4": { archivo: "", duracion: 10, ancho: 1920, alto: 1080, fps: 30, tieneAudio: true }, "/b.mp4": { archivo: "", duracion: 3, ancho: 1920, alto: 1080, fps: 30, tieneAudio: false } }, { ass: "s.ass", fuentes: "fuentes", salida: "x.mp4" }).join(" "), /ass=s.ass:fontsdir=fuentes/);
  assert.match(revisarPlan({ ...plan, patrones: [p3, { ...p3, desde: 3 }] }).join(), /se pisan/);
  // Patrón de 1 (énfasis y cierre), fusión según el fondo y pantalla animada como receta en el XML.
  const p1 = Patron.parse({ tipo: 1, desde: 3.6, hasta: 4, fusion: "superposicion", lineas: [{ texto: "hoy", rol: "clave" }] });
  assert.deepEqual(problemasDePatron(p1), []);
  assert.match(problemasDePatron({ ...p1, lineas: [{ ...p1.lineas[0], rol: "sub" }] }).join(), /orden/);
  assert.equal(ubicarPatron(p1, 1080, 1920, "organico")[0].an, 8);
  const conPantalla = PlanEdicion.parse({ ...plan, patrones: [p3, p1], pantallas: [{ desde: 1, hasta: 3.5, estilo: "oscura", fondo: "negro + líneas", protagonista: "ícono de reloj", entrada: "extrema" }] });
  // Regla de Ger: un patrón no cruza el borde de un B-roll (acá el B-roll va de 2 a 3 s y el patrón de 1 a 3,5).
  assert.match(revisarPlan(conPantalla).join(), /patrones\[0\]: cruza el borde de broll\[0\]/);
  const sinBroll = { ...conPantalla, broll: [] };
  assert.deepEqual(revisarPlan(sinBroll).filter((e) => /patrones|pantallas/.test(e)), []);
  const dentro = PlanEdicion.parse({ ...plan, patrones: [{ ...p3, desde: 2.1, hasta: 2.9 }] });
  assert.match(revisarPlan(dentro).join(), /sobre B-roll el texto va centrado/);
  assert.deepEqual(revisarPlan(PlanEdicion.parse({ ...plan, patrones: [{ ...p3, desde: 2.1, hasta: 2.9, posicion: "centro" }] })).filter((e) => /patrones/.test(e)), []);
  // Los subtítulos comunes también van al centro sobre el B-roll, y se parten en su borde.
  const assBroll = generarAss(PlanEdicion.parse({ ...plan, textos: [], patrones: [], subtitulos: { ...plan.subtitulos, bloques: [{ texto: "hola", desde: 1.5, hasta: 2.5 }] } }), []);
  const todosSub = assBroll.split("\n").filter((l) => l.includes(",Sub,"));
  // Cada subtítulo común lleva detrás su copia negra difusa (la sombra de Ger), sin sombra dura en el estilo.
  assert.equal(todosSub.filter((l) => l.includes("\\blur15")).length, 2);
  const subs = todosSub.filter((l) => !l.includes("\\blur15"));
  assert.equal(subs.length, 2);
  assert.ok(!subs[0].includes("\\pos(") && subs[1].includes("\\an5\\pos(540,960)"));
  const xml2 = generarXmlPremiere(conPantalla, { "/a.mp4": { archivo: "", duracion: 10, ancho: 1920, alto: 1080, fps: 30, tieneAudio: true }, "/b.mp4": { archivo: "", duracion: 3, ancho: 1920, alto: 1080, fps: 30, tieneAudio: false } }, "p");
  assert.match(xml2, /Pantalla oscura/);
  assert.match(xml2, /Extreme Zoom Out/);
  assert.match(xml2, /Superposición, sin sombras/);
  assert.match(lineas[0], /\\fad\(250,120\)/);
});

test("medidas de texto con fuentes reales", async (t) => {
  // En Linux hay DejaVu; en la PC de edición la prueba real es con SF Pro Display y Apple Garamond de recursos/fuentes.
  const regular = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf";
  const negrita = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf";
  try {
    await fs.access(regular);
    await fs.access(negrita);
  } catch {
    t.skip("sin DejaVu en esta máquina");
    return;
  }
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "fuentes-"));
  await fs.mkdir(path.join(dir, "sub"));
  await fs.copyFile(regular, path.join(dir, "a.ttf"));
  await fs.copyFile(negrita, path.join(dir, "sub", "b.ttf"));
  const tipo = await tipografiaDeCarpeta(dir, {
    "sf-regular": { familia: /^dejavu sans$/i, peso: 400, cursiva: false },
    "sf-bold": { familia: /^dejavu sans$/i, peso: 700, cursiva: false },
    "garamond-italic": { familia: /^no existe$/i, peso: 400, cursiva: true },
  });
  assert.match(tipo.origen, /a\.ttf/);
  assert.match(tipo.origen, /b\.ttf/);
  // La negrita es más ancha que la regular; la que falta usa la estimación.
  assert.ok(tipo.ancho("perdiendo", "sf-bold", 118) > tipo.ancho("perdiendo", "sf-regular", 118));
  assert.equal(tipo.ancho("en la noche", "garamond-italic", 80), TIPOGRAFIA_ESTIMADA.ancho("en la noche", "garamond-italic", 80));
  // libass mide por la celda: el tamaño del .ass es mayor que el de Premiere.
  assert.ok(tipo.tamanoAss("sf-regular", 60) > 60);
  // Con medidas reales, las subs quedan pegadas a los bordes de la clave.
  const pt = Patron.parse({ tipo: 3, desde: 0, hasta: 2, lineas: [{ texto: "seguís", rol: "sub" }, { texto: "perdiendo", rol: "clave" }, { texto: "ventas hoy", rol: "sub" }] });
  const u = ubicarPatron(pt, 1080, 1920, "organico", tipo);
  const anchoClave = tipo.ancho("perdiendo", "sf-bold", u[1].tamano);
  assert.ok(anchoClave <= 800 && anchoClave > 600, `la clave llega casi al margen: ${anchoClave}`);
  assert.ok(Math.abs(u[2].x - u[0].x - anchoClave) <= 2, `${u[0].x} ${u[2].x} ${anchoClave}`);
  assert.ok(Math.abs(u[1].x - 540) <= 1, "centrado en el cuadro");
  // Motor fino (con las letras reales): la tinta de la clave va de 140 a 940, las subs pegan a sus bordes
  // y ninguna línea toca a la de arriba.
  assert.ok(sePuedeMedir(pt, tipo));
  assert.ok(!sePuedeMedir(Patron.parse({ ...pt, tipo: 4, lineas: [...pt.lineas, { texto: "ya", rol: "ruptura" }] }), tipo), "falta Garamond: se usa el estimado");
  const fino = ubicarPatronFino(pt, 1080, 1920, "organico", tipo);
  assert.ok(Math.abs(fino[1].tinta[0] - 140) < 4 && Math.abs(fino[1].tinta[2] - 940) < 4, `${fino[1].tinta}`);
  assert.equal(fino[0].tamano, 50);
  assert.ok(Math.abs(fino[0].tinta[0] - fino[1].tinta[0]) < 1 && Math.abs(fino[2].tinta[2] - fino[1].tinta[2]) < 1);
  assert.ok(fino[0].tinta[1] < fino[1].tinta[1] && fino[1].tinta[3] < fino[2].tinta[3]);
  assert.ok(Math.abs(fino[2].tinta[3] - (1920 - 490 - 22)) < 1, "apoyado sobre la zona segura");
  // Patrón de 2: la sub va centrada salvo que se pida otra cosa.
  const p2 = Patron.parse({ tipo: 2, desde: 0, hasta: 2, lineas: [{ texto: "manejan", rol: "sub" }, { texto: "un negocio", rol: "clave" }] });
  const c2 = ubicarPatronFino(p2, 1080, 1920, "organico", tipo);
  assert.ok(Math.abs((c2[0].tinta[0] + c2[0].tinta[2]) / 2 - 540) < 1);
  assert.ok(Math.abs(ubicarPatronFino({ ...p2, alinea: "derecha" }, 1080, 1920, "organico", tipo)[0].tinta[2] - 940) < 4);
  // Clave que empieza con una letra que baja (q): la línea chica de abajo arranca donde termina la q,
  // pegada bajo el resto de la palabra, y no alineada con el borde de la q ni empujada bajo su palo.
  const pq = Patron.parse({ tipo: 2, alinea: "izquierda", desde: 0, hasta: 2, lineas: [{ texto: "quedate", rol: "clave" }, { texto: "porque este video", rol: "sub" }] });
  const cq = ubicarPatronFino(pq, 1080, 1920, "organico", tipo);
  assert.ok(cq[1].tinta[0] > cq[0].tinta[0] + 60 && cq[1].tinta[0] < cq[0].tinta[0] + 220, `${cq[1].tinta[0]} ${cq[0].tinta[0]}`);
  assert.ok(cq[1].tinta[1] < cq[0].tinta[3], "queda al lado del palo de la q, no debajo");
  // Sin pedir alineación sale igual (auto), y dx la corre a mano.
  const qa = ubicarPatronFino({ ...pq, alinea: "auto" }, 1080, 1920, "organico", tipo);
  assert.ok(Math.abs(qa[1].tinta[0] - cq[1].tinta[0]) < 1);
  const qd = ubicarPatronFino({ ...pq, lineas: [pq.lineas[0], { ...pq.lineas[1], dx: 30 }] }, 1080, 1920, "organico", tipo);
  assert.ok(Math.abs(qd[1].tinta[0] - cq[1].tinta[0] - 30) < 1);
  // dy corre el bloque entero, y "entra" fija cuándo aparece una línea.
  const qy = ubicarPatronFino({ ...pq, dy: 200 }, 1080, 1920, "organico", tipo);
  assert.ok(Math.abs(qy[0].tinta[1] - cq[0].tinta[1] - 200) < 1 && Math.abs(qy[1].tinta[1] - cq[1].tinta[1] - 200) < 1);
  assert.deepEqual(entradasDeLineas({ ...pq, lineas: [pq.lineas[0], { ...pq.lineas[1], entra: 0.8 }] }, []), [0, 0.8]);
  // Patrón de 3 con las dos chicas arriba y la clave última: las dos al borde izquierdo de la clave, sin tocarse.
  const p3 = Patron.parse({ tipo: 3, desde: 0, hasta: 2, lineas: [{ texto: "vienen", rol: "sub", animacion: "slide-up-clean" }, { texto: "las ganas de la", rol: "sub", animacion: "slide-up-clean" }, { texto: "hamburguesa", rol: "clave" }] });
  const u3 = ubicarPatronFino(p3, 1080, 1920, "organico", tipo);
  assert.ok(u3[0].tinta[3] < u3[1].tinta[1] && u3[1].tinta[3] < u3[2].tinta[3]);
  // Patrón de 3 de Ger: la chica de arriba no va encima de la "l" de la clave sino a su derecha, acoplada sobre "as".
  const pl = Patron.parse({ tipo: 3, desde: 0, hasta: 2, lineas: [{ texto: "vienen", rol: "sub" }, { texto: "las ganas de la", rol: "clave" }, { texto: "hamburguesa", rol: "sub" }] });
  const ul = ubicarPatronFino(pl, 1080, 1920, "organico", tipo);
  assert.ok(ul[0].tinta[0] > ul[1].tinta[0] + 10, "vienen arranca después del palo de la l");
  assert.ok(ul[0].tinta[3] > ul[1].tinta[1], "vienen baja por debajo de la punta de la l");
  assert.ok(Math.abs(ul[2].tinta[2] - ul[1].tinta[2]) > 10 || ul[2].tinta[2] <= ul[1].tinta[2] + 1);
  // Con slide-up-clean por línea, las chicas no se mueven de costado en ningún cuadro.
  const e3 = eventosDePatronFino(p3, [0, 0.3, 0.8], 1080, 1920, 23.976, "organico", tipo).filter((e) => /vienen/.test(e));
  const xs = e3.map((e) => Number(/\\pos\(([\d.-]+),/.exec(e)?.[1]));
  assert.ok(Math.max(...xs) - Math.min(...xs) <= 4, "solo el corrimiento del RGB");
  // Una clave sin letras que bajen al principio sigue alineando con su borde.
  const pm = ubicarPatronFino({ ...pq, lineas: [{ ...pq.lineas[0], texto: "mirate" }, pq.lineas[1]] }, 1080, 1920, "organico", tipo);
  assert.ok(Math.abs(pm[1].tinta[0] - pm[0].tinta[0]) < 1);
  // Acople por silueta: "muchísimo" baja sobre las letras bajas de "estrés" en vez de quedar centrada
  // sobre las altas, y aun así las tintas no se tocan.
  const pe = Patron.parse({ tipo: 2, desde: 0, hasta: 2, lineas: [{ texto: "muchísimo", rol: "sub" }, { texto: "estrés", rol: "clave" }] });
  const auto = ubicarPatronFino(pe, 1080, 1920, "organico", tipo);
  const alCentro = ubicarPatronFino({ ...pe, alinea: "centro" }, 1080, 1920, "organico", tipo);
  const separa = (u: typeof auto) => u[1].tinta[1] - u[0].tinta[3];
  assert.ok(separa(auto) <= separa(alCentro), `${separa(auto)} ${separa(alCentro)}`);
  const sub = tipo.perfil!("muchísimo", "sf-regular", auto[0].tamano)!;
  const cla = tipo.perfil!("estrés", "sf-bold", auto[1].tamano)!;
  let minimo = Infinity;
  sub.abajo.forEach((fondo, c) => {
    const d = Math.round(auto[0].x + sub.desde + c - (auto[1].x + cla.desde));
    if (fondo > -Infinity && cla.arriba[d] !== undefined && cla.arriba[d] < Infinity) minimo = Math.min(minimo, auto[1].y + cla.arriba[d] - (auto[0].y + fondo));
  });
  assert.ok(minimo >= 7.5 && minimo < 60, `aire entre siluetas: ${minimo}`);
  // Cuadro por cuadro: muchos eventos, todos dentro del tramo, y el texto escapado.
  const ev = eventosDePatronFino({ ...p2, lineas: [p2.lineas[0], { ...p2.lineas[1], texto: "un {negocio}" }] }, [0.2, 0.6], 1080, 1920, 23.976, "organico", tipo);
  assert.ok(ev.length > 100);
  assert.ok(ev.every((e) => /^Dialogue: \d,0:00:0[0-2]\.\d\d,0:00:0[0-2]\.\d\d,Patron,/.test(e)));
  assert.ok(!ev.some((e) => /\{negocio\}/.test(e)));
  assert.equal(tiempoDeCuadro(24, 24), "0:00:00.98");
});

test("curvas de zoom de los presets de Ger", async () => {
  const { CURVAS_DE_ZOOM, progresoDeZoom, expresionDeProgreso } = await import("../src/zooms.ts");
  for (const c of Object.values(CURVAS_DE_ZOOM)) {
    assert.equal(progresoDeZoom(c, 0), 0);
    assert.equal(progresoDeZoom(c, 1), 1);
    let antes = 0;
    for (let u = 0.05; u < 1; u += 0.05) {
      const p = progresoDeZoom(c, u);
      assert.ok(p >= antes - 1e-6 && p <= 1.001);
      antes = p;
    }
  }
  // El smooth arranca fuerte y frena largo: a mitad de camino ya hizo casi todo el recorrido.
  assert.ok(progresoDeZoom(CURVAS_DE_ZOOM.smooth, 0.5) > 0.85);
  assert.ok(Math.abs(progresoDeZoom(CURVAS_DE_ZOOM.lineal, 0.5) - 0.5) < 0.01);
  assert.match(expresionDeProgreso(CURVAS_DE_ZOOM.smooth, 2, 1.1667), /clip\(\(t-2\)/);
  assert.equal(expresionDeProgreso(CURVAS_DE_ZOOM.lineal, 2, 4), "clip((t-2)/4,0,1)");
  const plan = planBase("/a.mp4", "/b.mp4");
  const z = PlanEdicion.parse({ ...plan, zooms: [{ enLinea: 1.6, duracion: 2, escala: 1.3, tipo: "suave", hacia: "derecha" }] }).zooms[0];
  assert.deepEqual([z.desde, z.curva, z.hacia], [1, "suavizado", "derecha"]);
  // Suavizado de Premiere = 3u² − 2u³.
  for (const u of [0.2, 0.5, 0.8]) assert.ok(Math.abs(progresoDeZoom(CURVAS_DE_ZOOM.suavizado, u) - (3 * u * u - 2 * u ** 3)) < 1e-4);
  // Zoom out de 120 a 100, después del B-roll, y el grafo en un archivo.
  const fuera = PlanEdicion.parse({ ...plan, zooms: [{ enLinea: 1.6, duracion: 1.4, escala: 1, desde: 1.2, tipo: "suave" }] });
  const s30 = { archivo: "", duracion: 10, ancho: 1920, alto: 1080, fps: 30, tieneAudio: true };
  const args = argumentosBorrador(fuera, { "/a.mp4": s30, "/b.mp4": s30 }, { salida: "x.mp4" });
  const grafo = args[args.indexOf("-filter_complex") + 1];
  assert.ok(grafo.includes("[vb0]fps=30,tpad=stop_mode=clone:stop_duration=0.2,fps=30*8,perspective=x0='W/2-(W/(2*(1+between(((on-1)/(30*8)),1.59792,2.99792)*(0.2+-0.2*(3*pow(clip("), "zoom out con perspective después del B-roll");
  assert.ok(grafo.includes("tmix=frames=8,select='eq(mod(n,8),7)',setpts=N/(30)/TB,fps=30"));
  const sinBlur = argumentosBorrador({ ...fuera, desenfoqueDeZoom: false }, { "/a.mp4": s30, "/b.mp4": s30 }, { salida: "x.mp4" }).join(" ");
  assert.ok(!sinBlur.includes("tmix") && sinBlur.includes("perspective"));
  const { grafoEnArchivo, ultimoCuadro } = await import("../src/render.ts");
  // Un final a mitad de cuadro (371,36) no pierde su último cuadro; el zoom llega al último subcuadro (2,99583 < 2,99792).
  assert.equal(ultimoCuadro(371.36 / 30, 30), Number((371.5 / 30).toFixed(5)));
  assert.equal(ultimoCuadro(372 / 30, 30), Number((371.5 / 30).toFixed(5)));
  assert.ok((90 * 8 - 1) / 240 < 2.99792 && 90 * 8 / 240 > 2.99792);
  const enArchivo = grafoEnArchivo(args, "filtros.txt");
  assert.equal(enArchivo.grafo, grafo);
  assert.deepEqual(enArchivo.args.slice(enArchivo.args.indexOf("-/filter_complex"), enArchivo.args.indexOf("-/filter_complex") + 2), ["-/filter_complex", "filtros.txt"]);
  assert.ok(grafoEnArchivo(args, "filtros.txt", true).args.includes("-filter_complex_script"));
});

test("los subtítulos comunes quedan centrados en el cuadro", () => {
  const ass = generarAss(planBase("/a.mp4", "/b.mp4"), palabrasEnLinea(planBase("/a.mp4", "/b.mp4"), { "/a.mp4": transcripcion }));
  for (const linea of ass.split("\n").filter((l) => l.startsWith("Style: ") && !l.startsWith("Style: Patron"))) {
    const c = linea.split(",");
    assert.equal(c[19], c[20], linea);
  }
});

test("órdenes al panel de Premiere por archivos", async () => {
  const { ordenarAPremiere } = await import("../src/premiere.js");
  const fsp = await import("node:fs/promises");
  const os = await import("node:os");
  const pth = await import("node:path");
  const carpeta = await fsp.mkdtemp(pth.join(os.tmpdir(), "panel-"));
  // Sin panel conectado no se deja ninguna orden colgada.
  const sinPanel = await ordenarAPremiere("estado", {}, 2, carpeta);
  assert.equal(sinPanel.ok, false);
  assert.match(String(sinPanel.error), /no está conectado/);
  // Panel de mentira: da señal de vida, toma la orden y contesta.
  await fsp.mkdir(pth.join(carpeta, "ordenes"), { recursive: true });
  await fsp.mkdir(pth.join(carpeta, "respuestas"), { recursive: true });
  let vivo = true;
  const panel = (async () => {
    while (vivo) {
      await fsp.writeFile(pth.join(carpeta, "latido.json"), JSON.stringify({ cuando: Date.now() }));
      for (const n of (await fsp.readdir(pth.join(carpeta, "ordenes"))).filter((x) => x.endsWith(".json"))) {
        const pedido = JSON.parse(await fsp.readFile(pth.join(carpeta, "ordenes", n), "utf8"));
        await fsp.unlink(pth.join(carpeta, "ordenes", n));
        if (pedido.orden === "irA") continue; // esta no la contesta, para probar la espera
        await fsp.writeFile(pth.join(carpeta, "respuestas", n), JSON.stringify({ ok: true, eco: pedido }));
      }
      await new Promise((r) => setTimeout(r, 50));
    }
  })();
  await new Promise((r) => setTimeout(r, 120));
  const bien = await ordenarAPremiere("colocar", { archivo: "D:/a.mp4", segundo: 1 }, 5, carpeta);
  assert.equal(bien.ok, true);
  assert.deepEqual((bien.eco as { datos: unknown }).datos, { archivo: "D:/a.mp4", segundo: 1 });
  const tarde = await ordenarAPremiere("irA", { segundo: 1 }, 2, carpeta);
  assert.equal(tarde.ok, false);
  assert.equal(tarde.ordenRetirada, false);
  vivo = false;
  await panel;
});
