import { z } from "zod";
import { Respaldo } from "./evidencia";

/**
 * La ficha única del cliente que arma el Estratega. Es la fuente de verdad que consultan
 * todos los agentes de Producción. Se arma al empezar y se actualiza cada mes con lo que
 * aprende Optimización.
 */
export const FichaCliente = z.object({
  objetivo: z.object({
    enunciado: z.string().describe("Medible y con plazo. Ej: pasar de 3 a 10 ventas/mes desde contenido en 90 días."),
    foco: z.enum(["ventas", "comunidad"]),
    plazo: z.string(),
  }),
  publico: z.object({
    principal: z.string(),
    secundarios: z.array(z.string()),
    dolores: z.array(z.string()),
    deseos: z.array(z.string()),
    lenguaje: z.array(z.string()).describe("Frases textuales de la audiencia."),
  }),
  pilares: z.array(
    z.object({
      nombre: z.string(),
      descripcion: z.string(),
      rolEnElEmbudo: z.enum(["atraer", "conectar", "convertir", "retener"]),
      respaldo: z.array(Respaldo),
    }),
  ),
  tono: z.object({
    descripcion: z.string(),
    si: z.array(z.string()).describe("Ejemplos de cómo sí habla la marca."),
    no: z.array(z.string()).describe("Ejemplos de cómo no habla."),
  }),
  diferencial: z.object({
    enunciado: z.string(),
    respaldo: z.array(Respaldo),
  }),
  kpis: z.array(
    z.object({
      metrica: z.string(),
      lineaBase: z.string(),
      meta: z.string(),
      plataforma: z.string(),
    }),
  ),
  formatos: z.array(
    z.object({
      plataforma: z.string(),
      formato: z.string().describe("Largo, vertical, carrusel, estático, podcast, etc."),
      frecuencia: z.string(),
      porQue: z.string(),
      respaldo: z.array(Respaldo),
    }),
  ),
  apuestasAProbar: z
    .array(
      z.object({
        hipotesis: z.string(),
        metricaDeExito: z.string(),
        respaldo: z.array(Respaldo),
      }),
    )
    .describe("Ideas nivel 3 que Experimentación debería validar antes de volverlas regla."),
});
export type FichaCliente = z.infer<typeof FichaCliente>;
