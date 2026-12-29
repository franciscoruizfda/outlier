/** Cliente de la cola de Edición de Outlier (ver src/agents/edicion/contrato.ts en la app). */
import { config } from "./config.ts";
import { SalidaEdicion, problemasDeRespaldo, type FormatoEdicion, type TrabajoEdicion } from "./contrato.ts";

async function pedir(ruta: string, init: RequestInit = {}): Promise<Response> {
  // Sin token solo funciona contra una app corriendo en la misma PC (localhost).
  const auth: Record<string, string> = config.edicionToken ? { authorization: `Bearer ${config.edicionToken}` } : {};
  return fetch(`${config.outlierUrl}${ruta}`, {
    ...init,
    headers: { "content-type": "application/json", ...auth, ...init.headers },
  });
}

export async function trabajosPendientes(formato?: FormatoEdicion): Promise<TrabajoEdicion[]> {
  const r = await pedir(`/api/edicion/trabajos${formato ? `?formato=${formato}` : ""}`);
  if (!r.ok) throw new Error(`Outlier respondió ${r.status}: ${await r.text()}`);
  return (await r.json()) as TrabajoEdicion[];
}

export async function entregar(entregaId: string, salida: unknown): Promise<unknown> {
  const valida = SalidaEdicion.parse(salida);
  const problemas = problemasDeRespaldo(valida.decisiones);
  if (problemas.length) throw new Error(`No se entrega: hay decisiones sin respaldo completo.\n${problemas.join("\n")}`);
  const r = await pedir(`/api/edicion/trabajos/${encodeURIComponent(entregaId)}`, { method: "POST", body: JSON.stringify(valida) });
  const cuerpo = await r.text();
  if (!r.ok) throw new Error(`Outlier rechazó la entrega (${r.status}): ${cuerpo}`);
  return JSON.parse(cuerpo);
}

export async function reportarError(entregaId: string, motivo: string): Promise<unknown> {
  const r = await pedir(`/api/edicion/trabajos/${encodeURIComponent(entregaId)}`, { method: "POST", body: JSON.stringify({ error: motivo }) });
  const cuerpo = await r.text();
  if (!r.ok) throw new Error(`Outlier respondió ${r.status}: ${cuerpo}`);
  return JSON.parse(cuerpo);
}
