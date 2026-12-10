import { z } from "zod";

/**
 * Regla general de Outlier: toda decisión necesita respaldo.
 *  - Nivel 1: comprobado en el cliente (prioridad máxima).
 *  - Nivel 2: comprobado en el nicho (competencia o cuentas del rubro, con números).
 *  - Nivel 3: transferido de otro nicho: se adapta, se justifica con el caso original y
 *    sus números, e idealmente pasa por Experimentación.
 * Lo que no tiene respaldo no se usa.
 */
export const Respaldo = z.object({
  nivel: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  titulo: z.string().describe("Título exacto del video o la pieza que lo prueba. Nada más: sin descripción."),
  creador: z.string().describe("La cuenta o creador que lo publicó (por ejemplo @cuenta). Si es del cliente, su cuenta."),
  link: z.string().describe("Link directo al video o la pieza. Vacío solo si de verdad no hay link."),
  datos: z
    .string()
    .describe("Los números que lo prueban, en pocas palabras (por ejemplo: 480k vistas, x13 su promedio). No se muestran en la tarjeta, pero son obligatorios."),
  adaptacion: z
    .string()
    .describe("Solo nivel 3: en una oración, cómo se adapta al nicho del cliente. Vacío en nivel 1 y 2."),
  probarConExperimento: z
    .boolean()
    .describe("true si conviene validarlo con una prueba A/B antes de adoptarlo como regla."),
});
export type Respaldo = z.infer<typeof Respaldo>;

/** Una decisión con su justificación y su respaldo. Úsala en toda salida que proponga algo. */
export const Decision = z.object({
  decision: z.string().describe("Qué se decide o recomienda, en una frase accionable."),
  porQue: z.string().describe("Razonamiento: por qué esto sirve al objetivo y al foco del cliente."),
  respaldo: z.array(Respaldo).describe("Al menos un respaldo. Sin respaldo la decisión se descarta."),
});
export type Decision = z.infer<typeof Decision>;

/** Lo que el agente descartó por no tener respaldo: queda visible para el humano. */
export const Descartado = z.object({
  idea: z.string(),
  motivo: z.string().describe("Por qué no alcanza: qué evidencia faltaría para poder usarla."),
});

export const NIVELES: Record<1 | 2 | 3, { nombre: string; corto: string }> = {
  1: { nombre: "Comprobado en el cliente", corto: "N1 · Cliente" },
  2: { nombre: "Comprobado en el nicho", corto: "N2 · Nicho" },
  3: { nombre: "Transferido de otro nicho", corto: "N3 · Transferido" },
};

export interface ProblemaEvidencia {
  ruta: string;
  problema: string;
}

/**
 * Recorre cualquier salida de agente y verifica la regla de respaldo en cada objeto que
 * tenga un campo `respaldo`. Devuelve la lista de problemas (vacía si todo está bien).
 */
export function validarEvidencia(
  valor: unknown,
  ruta = "salida",
  opciones: { sinNivel1?: boolean } = {},
): ProblemaEvidencia[] {
  const problemas: ProblemaEvidencia[] = [];
  if (Array.isArray(valor)) {
    valor.forEach((v, i) => problemas.push(...validarEvidencia(v, `${ruta}[${i}]`, opciones)));
    return problemas;
  }
  if (valor && typeof valor === "object") {
    const obj = valor as Record<string, unknown>;
    if ("respaldo" in obj) {
      const respaldos = obj.respaldo;
      if (!Array.isArray(respaldos) || respaldos.length === 0) {
        problemas.push({ ruta, problema: "Decisión sin respaldo." });
      } else {
        respaldos.forEach((r, i) => {
          const rr = r as Partial<Respaldo> & { fuente?: string };
          if (!rr.titulo?.trim() && !rr.creador?.trim() && !rr.fuente?.trim())
            problemas.push({ ruta: `${ruta}.respaldo[${i}]`, problema: "Respaldo sin video ni creador." });
          if (!rr.datos?.trim()) problemas.push({ ruta: `${ruta}.respaldo[${i}]`, problema: "Respaldo sin números." });
          if (opciones.sinNivel1 && rr.nivel === 1)
            problemas.push({
              ruta: `${ruta}.respaldo[${i}]`,
              problema: "Este análisis se respalda con cuentas de otros (nivel 2 o 3), no con piezas del propio cliente.",
            });
          if (rr.nivel === 3 && !rr.adaptacion?.trim())
            problemas.push({ ruta: `${ruta}.respaldo[${i}]`, problema: "Nivel 3 sin explicar la adaptación al nicho." });
        });
      }
    }
    for (const [k, v] of Object.entries(obj)) {
      if (k !== "respaldo") problemas.push(...validarEvidencia(v, `${ruta}.${k}`, opciones));
    }
  }
  return problemas;
}
