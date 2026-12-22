#!/usr/bin/env node
// Revisa la entrega de una pantalla antes de pasársela a edición. Necesita Node y FFmpeg en el PATH.
// Uso: node verificar-capas.mjs <carpeta de la pantalla>
// Controla que cada capa mida 1080x1920, busca restos casi invisibles en la transparencia (marcas de agua que
// el generador inventa) y vuelve a armar la pantalla con las capas para compararla con la vista previa.
// Las capas cuyo nombre termina en -PANTALLA van sobre negro y se suman en modo Pantalla.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync } from "node:fs";
import { basename, join } from "node:path";

const carpeta = process.argv[2];
if (!carpeta || !existsSync(join(carpeta, "capas"))) {
  console.error("Uso: node verificar-capas.mjs <carpeta con capas/ y 00-pantalla-completa.png>");
  process.exit(2);
}

const ffmpeg = (args) =>
  execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { maxBuffer: 256 * 1024 * 1024 });
const pngs = (dir) =>
  existsSync(dir) ? readdirSync(dir).filter((f) => f.toLowerCase().endsWith(".png")).sort().map((f) => join(dir, f)) : [];
const medidas = (archivo) =>
  execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", archivo])
    .toString().trim().split(",").map(Number);
const esPantalla = (archivo) => /-PANTALLA\.png$/i.test(archivo);

const capas = pngs(join(carpeta, "capas"));
const enteras = pngs(join(carpeta, "enteras"));
const previa = join(carpeta, "00-pantalla-completa.png");
const revision = join(carpeta, "revision");
mkdirSync(revision, { recursive: true });
let fallas = 0;
const falla = (texto) => { fallas++; console.log(`FALLA  ${texto}`); };

if (!existsSync(previa)) falla("falta 00-pantalla-completa.png");
if (!capas.length) falla("no hay capas");

for (const archivo of [...(existsSync(previa) ? [previa] : []), ...capas]) {
  const [ancho, alto] = medidas(archivo);
  if (ancho !== 1080 || alto !== 1920) falla(`${basename(archivo)} mide ${ancho}x${alto}, tiene que ser 1080x1920`);
}

for (const archivo of [...capas, ...enteras]) {
  if (esPantalla(archivo)) continue;
  const alfa = ffmpeg(["-i", archivo, "-vf", "format=rgba,alphaextract,format=gray", "-frames:v", "1", "-f", "rawvideo", "-"]);
  let vacios = 0, tenues = 0;
  for (const v of alfa) { if (v === 0) vacios++; else if (v >= 4 && v <= 60) tenues++; }
  const porcentaje = (100 * tenues) / alfa.length;
  const nombre = `${basename(join(archivo, ".."))}-${basename(archivo)}`;
  // Todo lo que no es 100 % transparente se ve blanco: una marca de agua salta a la vista.
  ffmpeg(["-i", archivo, "-vf", "format=rgba,alphaextract,format=gray,lut=y='if(gte(val,4),255,0)'", "-frames:v", "1", join(revision, `restos-${nombre}`)]);
  console.log(`${porcentaje > 0.7 ? "MIRAR " : "ok    "} ${nombre}: ${vacios ? "con transparencia" : "opaca"}, ${porcentaje.toFixed(2)} % casi transparente`);
}

if (capas.length && existsSync(previa) && !fallas) {
  const entradas = capas.flatMap((c) => ["-i", c]);
  let filtro = "[0:v]format=gbrp[a0]", ultimo = "a0";
  capas.slice(1).forEach((capa, i) => {
    const n = i + 1;
    filtro += esPantalla(capa)
      ? `;[${n}:v]format=gbrp[c${n}];[${ultimo}][c${n}]blend=all_mode=screen[a${n}]`
      : `;[${n}:v]format=gbrap[c${n}];[${ultimo}][c${n}]overlay=format=gbrp,format=gbrp[a${n}]`;
    ultimo = `a${n}`;
  });
  filtro += `;[${ultimo}]scale=540:-1[x];[${capas.length}:v]format=gbrp,scale=540:-1[y];[x][y]hstack[s]`;
  const salida = join(revision, "capas-armadas-vs-vista-previa.png");
  ffmpeg([...entradas, "-i", previa, "-filter_complex", filtro, "-map", "[s]", "-frames:v", "1", salida]);
  console.log(`Mirá ${salida}: a la izquierda las capas armadas, a la derecha la vista previa. Tienen que coincidir, salvo textos y viñeta.`);
}
process.exit(fallas ? 1 : 0);
