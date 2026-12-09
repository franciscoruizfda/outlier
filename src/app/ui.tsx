import Link from "next/link";
import type { ReactNode } from "react";
import { NIVELES } from "@/core/evidencia";
import type { EstadoNodo } from "@/engine/motor";

export function Titulo({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-semibold tracking-tight">{children}</h1>
      {sub && <p className="mt-1 text-sm text-zinc-500">{sub}</p>}
    </div>
  );
}

export function Tarjeta({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-xl border border-zinc-200 bg-white p-4 ${className}`}>{children}</div>;
}

export function Boton({
  children,
  variante = "primario",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variante?: "primario" | "secundario" | "peligro" }) {
  const estilos = {
    primario: "bg-zinc-900 text-white hover:bg-zinc-700",
    secundario: "border border-zinc-300 bg-white hover:bg-zinc-50",
    peligro: "border border-red-300 bg-white text-red-700 hover:bg-red-50",
  }[variante];
  return (
    <button
      {...props}
      className={`rounded-lg px-3 py-1.5 text-sm font-medium disabled:opacity-40 ${estilos} ${props.className ?? ""}`}
    >
      {children}
    </button>
  );
}

export const campo =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-900";

const ESTADOS: Record<EstadoNodo | "externo-cola", { texto: string; clase: string }> = {
  "externo-cola": { texto: "En edición", clase: "bg-violet-100 text-violet-700" },
  "no-aplica": { texto: "No aplica", clase: "bg-zinc-100 text-zinc-400" },
  "sin-razonamiento": { texto: "Por escribir", clase: "bg-zinc-100 text-zinc-500" },
  externo: { texto: "Edición externa · listo para enviar", clase: "bg-violet-100 text-violet-700" },
  bloqueado: { texto: "Esperando insumos", clase: "bg-zinc-100 text-zinc-600" },
  disponible: { texto: "Listo para correr", clase: "bg-sky-100 text-sky-700" },
  corriendo: { texto: "Trabajando…", clase: "bg-amber-100 text-amber-700" },
  "en-cola": { texto: "Esperando a Claude", clase: "bg-amber-100 text-amber-700" },
  pendiente: { texto: "Pendiente de aprobación", clase: "bg-orange-100 text-orange-700" },
  aprobada: { texto: "Aprobada", clase: "bg-emerald-100 text-emerald-700" },
  devuelta: { texto: "Devuelta", clase: "bg-rose-100 text-rose-700" },
  error: { texto: "Error", clase: "bg-red-100 text-red-700" },
};

export function Estado({ estado }: { estado: EstadoNodo | "externo-cola" }) {
  const e = ESTADOS[estado];
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${e.clase}`}>{e.texto}</span>;
}

export function Pildora({ children }: { children: ReactNode }) {
  return <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-700">{children}</span>;
}

export function Enlace({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="text-sm font-medium text-zinc-900 underline underline-offset-4 hover:text-zinc-600">
      {children}
    </Link>
  );
}

/* ------------------------------------------------------------------ */
/* Visor genérico de salidas de agentes                                */
/* ------------------------------------------------------------------ */

const ETIQUETAS: Record<string, string> = {
  publicoNuevo: "Público nuevo",
  senalesDelAlgoritmo: "Señales del algoritmo",
  senal: "Señal",
  queLosAtrae: "Qué los atrae",
  quienes: "Quiénes",
  piezasQueLosTraen: "Piezas que los traen",
  preguntasFrecuentes: "Preguntas frecuentes",
  faltaDeDatos: "Falta de datos",
  patronesDelNicho: "Patrones del nicho",
  patron: "Patrón",
  diferenciarnos: "Cómo diferenciarnos",
  tamano: "Tamaño",
  porQue: "Por qué",
  porQueFunciona: "Por qué funciona",
  lineaBase: "Línea base",
  metrica: "Métrica",
  metricasQueImportan: "Métricas que importan",
  diagnostico: "Diagnóstico",
  descripcion: "Descripción",
  encajeConElCliente: "Encaje con el cliente",
  publico: "Público",
  rolEnElEmbudo: "Rol en el embudo",
  si: "Sí",
  kpis: "KPI",
  apuestasAProbar: "Apuestas a probar",
  hipotesis: "Hipótesis",
  metricaDeExito: "Métrica de éxito",
  cambiosRespectoALaAnterior: "Cambios respecto a la anterior",
  estetica: "Estética",
  videoUrl: "Video",
  proyectoUrl: "Proyecto de edición",
  duracionSegundos: "Duración (segundos)",
  notasDeEdicion: "Notas de edición",
  musica: "Música",
  decision: "Decisión",
  conceptoDelPeriodo: "Concepto del período",
  angulo: "Ángulo",
  mensajeCentral: "Mensaje central",
  porSubarea: "Por subárea",
  diseno: "Diseño",
  edicion: "Edición",
  fechasClave: "Fechas clave",
  conceptoMiniatura: "Concepto de miniatura",
  textoEnMiniatura: "Texto en miniatura",
  relacionConElTitulo: "Relación con el título",
  ganchoDeApertura: "Gancho de apertura",
  promesaACumplir: "Promesa a cumplir",
  tituloElegido: "Título elegido",
  buclesAbiertos: "Bucles abiertos",
  seccion: "Sección",
  funcionDeRetencion: "Función de retención",
  notasParaEdicion: "Notas para edición",
  ganchoPropuesto: "Gancho propuesto",
  ideasDeCarrusel: "Ideas de carrusel",
  composicion: "Composición",
  promptDeImagen: "Prompt de imagen",
  legibleEnChico: "Legible en chico",
  identidadVisual: "Identidad visual",
  tipografias: "Tipografías",
  primeraLinea: "Primera línea",
  revision: "Revisión",
  porQueEseHorario: "Por qué ese horario",
  capitulos: "Capítulos",
  descripcionDelVideo: "Descripción",
  urlConUtm: "URL con UTM",
  pendientesParaLaPersona: "Pendientes para la persona",
  conversion: "Conversión",
  vsLineaBase: "Contra la línea base",
  diagnosticoDePieza: "Diagnóstico",
  causaProbable: "Causa probable",
  contraElAntes: "Contra el “antes”",
  hipotesisParaProbar: "Hipótesis para probar",
  casoQueLaRespalda: "Caso que la respalda",
  varianteA: "Variante A",
  varianteB: "Variante B",
  criterioDeExito: "Criterio de éxito",
  duracion: "Duración",
  como: "Cómo",
  resultadosDePruebasAnteriores: "Resultados de pruebas anteriores",
  recomendacionesParaDireccion: "Recomendaciones para Dirección creativa",
  recomendacionesParaElEstratega: "Recomendaciones para el Estratega",
  manualDeLoQueFunciona: "Manual de lo que funciona",
  ambito: "Ámbito",
  respuestaSugerida: "Respuesta sugerida",
  preguntasQuePuedenSerContenido: "Preguntas que pueden ser contenido",
  vecesQueAparece: "Veces que aparece",
  ideaDeContenido: "Idea de contenido",
  posiblesCompradores: "Posibles compradores",
  recursoGratis: "Recurso gratis",
  secuenciaDeDMs: "Secuencia de DMs",
  cuando: "Cuándo",
  contenidoParaCompradores: "Contenido para compradores",
  reactivacion: "Reactivación",
  metricas: "Métricas",
  plataformaYCuenta: "Plataforma y cuenta",
  numeros: "Números",
  problemaVisible: "Problema visible",
  ganchoDeContacto: "Gancho de contacto",
  queFunciona: "Qué funciona",
  queFrena: "Qué frena",
  mensajeDeApertura: "Mensaje de apertura",
  inversion: "Inversión",
  porQueNosotros: "Por qué nosotros",
  siguientePaso: "Siguiente paso",
  resumenDelCliente: "Resumen del cliente",
  quienEs: "Quién es",
  queVende: "Qué vende",
  aQuien: "A quién",
  pedidosAlCliente: "Pedidos al cliente",
  listoParaInteligencia: "Listo para Inteligencia",
  paraQueAgente: "Para qué agente",
  resumenEjecutivo: "Resumen ejecutivo",
  proximoMes: "Próximo mes",
  saludDeLaCuenta: "Salud de la cuenta",
  renovacionYExtras: "Renovación y extras",
  mensajeAlCliente: "Mensaje al cliente",
  carruselesPropuestosPorReutilizacion: "Carruseles propuestos por Reutilización",
};

function etiqueta(clave: string) {
  if (ETIQUETAS[clave]) return ETIQUETAS[clave];
  const t = clave.replace(/([A-Z])/g, " $1").toLowerCase();
  return t.charAt(0).toUpperCase() + t.slice(1);
}

type RespaldoVista = { nivel: 1 | 2 | 3; fuente: string; datos: string; adaptacion?: string; probarConExperimento?: boolean };

function Respaldos({ items }: { items: RespaldoVista[] }) {
  if (!items?.length) return <p className="text-xs font-medium text-red-600">Sin respaldo</p>;
  return (
    <ul className="mt-1 space-y-1">
      {items.map((r, i) => (
        <li key={i} className="rounded-md bg-zinc-50 px-2 py-1 text-xs text-zinc-700">
          <span
            className={`mr-2 rounded px-1.5 py-0.5 font-semibold ${
              r.nivel === 1 ? "bg-emerald-100 text-emerald-800" : r.nivel === 2 ? "bg-sky-100 text-sky-800" : "bg-amber-100 text-amber-800"
            }`}
          >
            {NIVELES[r.nivel]?.corto ?? `N${r.nivel}`}
          </span>
          {r.fuente} — <span className="text-zinc-500">{r.datos}</span>
          {r.adaptacion ? <span className="block pl-1 text-zinc-500">Adaptación: {r.adaptacion}</span> : null}
          {r.probarConExperimento ? <span className="ml-1 text-amber-700">· probar con A/B</span> : null}
        </li>
      ))}
    </ul>
  );
}

export function Valor({ valor, nivel = 0 }: { valor: unknown; nivel?: number }): ReactNode {
  if (valor === null || valor === undefined || valor === "") return <span className="text-zinc-400">—</span>;
  if (typeof valor === "boolean") return <span>{valor ? "Sí" : "No"}</span>;
  if (typeof valor === "string" || typeof valor === "number")
    return <span className="whitespace-pre-wrap">{String(valor)}</span>;
  if (Array.isArray(valor)) {
    if (!valor.length) return <span className="text-zinc-400">—</span>;
    if (valor.every((v) => typeof v === "string"))
      return (
        <ul className="list-disc space-y-0.5 pl-5">
          {valor.map((v, i) => (
            <li key={i}>{v as string}</li>
          ))}
        </ul>
      );
    return (
      <div className="space-y-2">
        {valor.map((v, i) => (
          <div key={i} className="rounded-lg border border-zinc-200 p-3">
            <Valor valor={v} nivel={nivel + 1} />
          </div>
        ))}
      </div>
    );
  }
  const obj = valor as Record<string, unknown>;
  return (
    <dl className={nivel === 0 ? "space-y-5" : "space-y-2"}>
      {Object.entries(obj).map(([k, v]) => (
        <div key={k}>
          <dt className={nivel === 0 ? "mb-1 text-sm font-semibold" : "text-xs font-medium uppercase tracking-wide text-zinc-500"}>
            {etiqueta(k)}
          </dt>
          <dd className="text-sm text-zinc-800">
            {k === "respaldo" ? <Respaldos items={v as RespaldoVista[]} /> : <Valor valor={v} nivel={nivel + 1} />}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function AvisoError({ error }: { error?: string | string[] }) {
  if (!error) return null;
  return (
    <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
      {Array.isArray(error) ? error[0] : error}
    </div>
  );
}
