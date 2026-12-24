import { mkdir, readFile, rename, stat, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { randomUUID } from "node:crypto";

/** Órdenes que entiende el panel "Outlier Edición" dentro de Premiere. Ninguna guarda, cierra ni borra. */
export const ORDENES_DE_PREMIERE = ["estado", "leerSecuencia", "importar", "colocar", "importarSecuencia", "abrirSecuencia", "marcar", "irA", "exportarCuadro", "insertarMogrt"] as const;
export type OrdenDePremiere = (typeof ORDENES_DE_PREMIERE)[number];

export const CARPETA_DEL_PANEL = process.env.OUTLIER_PANEL ?? "D:\\Outlier\\Trabajos\\_panel";

const dormir = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Hace cuántos segundos el panel dio señal de vida (escribe latido.json cada 0,4 s mientras está conectado). */
export async function latidoDelPanel(carpeta = CARPETA_DEL_PANEL): Promise<number | null> {
  try {
    const { cuando } = JSON.parse(await readFile(join(carpeta, "latido.json"), "utf8")) as { cuando: number };
    return (Date.now() - cuando) / 1000;
  } catch {
    return null;
  }
}

/**
 * Le manda una orden al panel de Premiere y espera la respuesta. Se hablan por archivos: la orden va a
 * <carpeta>/ordenes y la respuesta vuelve en <carpeta>/respuestas. No usa la red.
 */
export async function ordenarAPremiere(orden: OrdenDePremiere, datos: Record<string, unknown> = {}, espera = 30, carpeta = CARPETA_DEL_PANEL): Promise<Record<string, unknown>> {
  const latido = await latidoDelPanel(carpeta);
  if (latido === null || latido > 5) {
    return { ok: false, error: "El panel de Premiere no está conectado. Ger tiene que abrir Premiere, abrir Ventana > Extensiones > Outlier Edición y apretar Conectar.", segundosSinSenal: latido };
  }
  const id = `${Date.now()}-${randomUUID().slice(0, 8)}.json`;
  const dirOrdenes = join(carpeta, "ordenes");
  const dirRespuestas = join(carpeta, "respuestas");
  await mkdir(dirOrdenes, { recursive: true });
  await mkdir(dirRespuestas, { recursive: true });
  // Se escribe con otro nombre y se renombra, para que el panel nunca lea una orden a medio escribir.
  await writeFile(join(dirOrdenes, `${id}.tmp`), JSON.stringify({ orden, datos }));
  await rename(join(dirOrdenes, `${id}.tmp`), join(dirOrdenes, id));
  const respuesta = join(dirRespuestas, id);
  const limite = Date.now() + espera * 1000;
  while (Date.now() < limite) {
    try {
      await stat(respuesta);
      const leida = JSON.parse(await readFile(respuesta, "utf8")) as Record<string, unknown>;
      await unlink(respuesta).catch(() => undefined);
      return leida;
    } catch {
      await dormir(150);
    }
  }
  // Si nadie la tomó, se retira para que no se ejecute más tarde sin que el agente lo sepa.
  const retirada = await unlink(join(dirOrdenes, id)).then(() => true, () => false);
  return { ok: false, error: `Premiere no contestó en ${espera} s.`, ordenRetirada: retirada, aviso: retirada ? "" : "El panel ya había tomado la orden: puede que se haya hecho igual. Revisá con la orden estado o leerSecuencia antes de repetir." };
}
