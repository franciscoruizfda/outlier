// Convierte docs/conocimiento/victor-heras.md en src/agents/inteligencia/conocimiento.ts:
// cada sección queda como texto para sumarla al prompt del agente que la necesita.
// Correr con: node scripts/generar-conocimiento.mjs
import { readFileSync, writeFileSync } from "node:fs";

const md = readFileSync(new URL("../docs/conocimiento/victor-heras.md", import.meta.url), "utf8").replace(/\r\n/g, "\n");
const lineas = md.split("\n");

/** Texto entre la línea que empieza con `desde` y la siguiente que empieza con alguno de `hasta`. */
function seccion(desde, hasta) {
  const i = lineas.findIndex((l) => l.startsWith(desde));
  if (i < 0) throw new Error(`No encontré la sección: ${desde}`);
  let j = lineas.findIndex((l, k) => k > i && hasta.some((h) => l.startsWith(h)));
  if (j < 0) j = lineas.length;
  return lineas
    .slice(i, j)
    .filter((l) => !/^<a id=/.test(l) && !/^\[Volver al índice\]/.test(l))
    .join("\n")
    .trim();
}

/** Quita de la sección de Audiencia lo que es idear (escena, aperturas, entrega por idea): eso es de Dirección creativa. */
function sinIdeacion(texto) {
  return texto
    .split("\n")
    .filter((l) => !/^5\. \*\*Elegí una escena|^6\. \*\*Escribí dos aperturas/.test(l))
    .join("\n")
    .replace(/\*\*Entrega mínima por idea\*\*[\s\S]*?```\n\n/, "")
    .replace(/^7\. \*\*Proponé cómo refutar/m, "5. **Proponé cómo refutar");
}

const S = {
  comun: seccion("## Instrucciones para trabajar con clientes", ["<a id=\"audiencia\">"]).replace(
    "Audiencia integra los hallazgos en ideas y Estadísticas define cómo evaluarlas.",
    "Con todo eso, el Estratega arma la ficha y Dirección creativa idea; Estadísticas define cómo evaluar lo que se publique.",
  ),
  audiencia: sinIdeacion(seccion("## Agente 1", ["<a id=\"competencia\">"])),
  competencia: seccion("## Agente 2", ["<a id=\"estadisticas\">"]),
  estadisticas: seccion("## Agente 3", ["<a id=\"tendencias\">"]),
  tendencias: seccion("## Agente 4", ["## Cuaderno"]),
  decisiones: seccion("## Cómo decidir", ["<a id=\"redes\">"]),
  redes: seccion("## Qué trasladar", ["<a id=\"practica\">"]),
  metodo: seccion("## Método y límites", ["## ZZZ"]),
};
const videos = {};
for (let n = 1; n <= 10; n++) {
  const id = `V${String(n).padStart(2, "0")}`;
  videos[id] = seccion(`### ${id} ·`, ["<a id=\"v", "<a id=\"decisiones\">", "## "]);
}
const fuentes = seccion("| Notas | Qué se aprende", ["## "]);

const salida = `// Generado por scripts/generar-conocimiento.mjs a partir de docs/conocimiento/victor-heras.md. No editar a mano.

export const HERAS = ${JSON.stringify(S, null, 2)} as const;

export const HERAS_FUENTES = ${JSON.stringify(fuentes)};

export const HERAS_VIDEOS: Record<string, string> = ${JSON.stringify(videos, null, 2)};
`;
writeFileSync(new URL("../src/agents/inteligencia/conocimiento.ts", import.meta.url), salida);
console.log(Object.fromEntries([...Object.entries(S), ...Object.entries(videos)].map(([k, v]) => [k, v.length])));
