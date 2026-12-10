import Link from "next/link";
import type { ReactNode } from "react";
import {
  BarChart3,
  Brain,
  Briefcase,
  CheckCircle2,
  CircleDashed,
  Clapperboard,
  Clock3,
  Hourglass,
  Loader2,
  Lock,
  Megaphone,
  PenLine,
  Play,
  Send,
  Sparkles,
  Undo2,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { NIVELES } from "@/core/evidencia";
import type { AreaId } from "@/core/types";
import type { EstadoNodo } from "@/engine/motor";
import { ETIQUETAS } from "./etiquetas";

/* ------------------------------------------------------------------ */
/* Áreas: color e ícono (igual que el Figma)                           */
/* ------------------------------------------------------------------ */

export const AREA_ESTILO: Record<
  AreaId,
  { icono: LucideIcon; texto: string; fondo: string; borde: string; barra: string }
> = {
  comercial: { icono: Briefcase, texto: "text-comercial", fondo: "bg-comercial/10", borde: "border-comercial/40", barra: "bg-comercial" },
  inteligencia: { icono: Brain, texto: "text-inteligencia", fondo: "bg-inteligencia/10", borde: "border-inteligencia/40", barra: "bg-inteligencia" },
  produccion: { icono: Clapperboard, texto: "text-produccion", fondo: "bg-produccion/10", borde: "border-produccion/40", barra: "bg-produccion" },
  publicacion: { icono: Megaphone, texto: "text-publicacion", fondo: "bg-publicacion/10", borde: "border-publicacion/30", barra: "bg-publicacion" },
  growth: { icono: BarChart3, texto: "text-growth", fondo: "bg-growth/10", borde: "border-growth/40", barra: "bg-growth" },
};

export function IconoArea({ area, className = "size-4" }: { area: AreaId; className?: string }) {
  const E = AREA_ESTILO[area];
  const I = E.icono;
  return <I className={`${className} ${E.texto}`} />;
}

/* ------------------------------------------------------------------ */
/* Básicos                                                             */
/* ------------------------------------------------------------------ */

export function Titulo({
  children,
  sub,
  eyebrow,
  accion,
}: {
  children: ReactNode;
  sub?: ReactNode;
  eyebrow?: ReactNode;
  accion?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <div className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-tenue">{eyebrow}</div>}
        <h1 className="text-3xl font-semibold tracking-tight text-texto">{children}</h1>
        {sub && <div className="mt-2 max-w-3xl text-sm text-suave">{sub}</div>}
      </div>
      {accion}
    </div>
  );
}

export function Seccion({ titulo, children, accion }: { titulo: ReactNode; children: ReactNode; accion?: ReactNode }) {
  return (
    <section className="mb-10">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-tenue">{titulo}</h2>
        {accion}
      </div>
      {children}
    </section>
  );
}

export function Tarjeta({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-borde bg-panel/80 p-5 backdrop-blur ${className}`}>{children}</div>;
}

export function Boton({
  children,
  variante = "primario",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variante?: "primario" | "secundario" | "peligro" | "exito" }) {
  const estilos = {
    primario: "bg-gradient-to-r from-marca to-fuchsia-500 text-white shadow-lg shadow-marca/25 hover:brightness-110",
    exito: "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/20 hover:brightness-110",
    secundario: "border border-borde-fuerte bg-panel-2 text-texto hover:border-suave/50",
    peligro: "border border-rose-500/40 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20",
  }[variante];
  return (
    <button
      {...props}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition disabled:opacity-40 ${estilos} ${props.className ?? ""}`}
    >
      {children}
    </button>
  );
}

export const campo =
  "w-full rounded-xl border border-borde bg-fondo/60 px-3 py-2.5 text-sm text-texto placeholder:text-tenue outline-none transition focus:border-marca focus:ring-2 focus:ring-marca/20";

export function Pildora({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border border-borde bg-panel-2 px-2.5 py-0.5 text-xs text-suave ${className}`}>
      {children}
    </span>
  );
}

export function Enlace({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="text-sm font-medium text-marca hover:text-fuchsia-400">
      {children}
    </Link>
  );
}

export function AvisoError({ error }: { error?: string | string[] }) {
  if (!error) return null;
  return (
    <div className="mb-6 flex gap-3 whitespace-pre-wrap rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
      <XCircle className="mt-0.5 size-4 shrink-0" />
      {Array.isArray(error) ? error[0] : error}
    </div>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-marca via-fuchsia-500 to-marca-2 shadow-lg shadow-marca/30">
        <Sparkles className="size-5 text-white" />
      </span>
      <span className="text-lg font-bold tracking-tight text-texto">Outlier</span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Estados                                                             */
/* ------------------------------------------------------------------ */

export type EstadoVista = EstadoNodo | "externo-cola";

const ESTADOS: Record<EstadoVista, { texto: string; clase: string; icono: LucideIcon; gira?: boolean }> = {
  "no-aplica": { texto: "No aplica", clase: "text-tenue bg-panel-2 border-borde", icono: CircleDashed },
  "sin-razonamiento": { texto: "Por escribir", clase: "text-tenue bg-panel-2 border-borde", icono: PenLine },
  externo: { texto: "Listo para edición", clase: "text-violet-300 bg-violet-500/10 border-violet-500/30", icono: Send },
  "externo-cola": { texto: "En edición", clase: "text-violet-300 bg-violet-500/10 border-violet-500/30", icono: Clapperboard },
  bloqueado: { texto: "Esperando insumos", clase: "text-tenue bg-panel-2 border-borde", icono: Lock },
  disponible: { texto: "Listo para correr", clase: "text-sky-300 bg-sky-500/10 border-sky-500/30", icono: Play },
  corriendo: { texto: "Trabajando", clase: "text-amber-300 bg-amber-500/10 border-amber-500/30", icono: Loader2, gira: true },
  "en-cola": { texto: "Esperando a Claude", clase: "text-amber-300 bg-amber-500/10 border-amber-500/30", icono: Hourglass },
  pendiente: { texto: "Para aprobar", clase: "text-orange-300 bg-orange-500/10 border-orange-500/40", icono: Clock3 },
  aprobada: { texto: "Aprobada", clase: "text-emerald-300 bg-emerald-500/10 border-emerald-500/30", icono: CheckCircle2 },
  devuelta: { texto: "Devuelta", clase: "text-rose-300 bg-rose-500/10 border-rose-500/30", icono: Undo2 },
  error: { texto: "Error", clase: "text-red-300 bg-red-500/10 border-red-500/30", icono: XCircle },
};

export function Estado({ estado }: { estado: EstadoVista }) {
  const e = ESTADOS[estado];
  const I = e.icono;
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium ${e.clase}`}>
      <I className={`size-3.5 ${e.gira ? "animate-spin" : ""}`} />
      {e.texto}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Visor genérico de salidas de agentes                                */
/* ------------------------------------------------------------------ */

function etiqueta(clave: string) {
  if (ETIQUETAS[clave]) return ETIQUETAS[clave];
  const t = clave.replace(/([A-Z])/g, " $1").toLowerCase();
  return t.charAt(0).toUpperCase() + t.slice(1);
}

type RespaldoVista = { nivel: 1 | 2 | 3; fuente: string; datos: string; adaptacion?: string; probarConExperimento?: boolean };

const NIVEL_CLASE: Record<number, string> = {
  1: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  2: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  3: "bg-amber-500/15 text-amber-300 border-amber-500/30",
};

function Respaldos({ items }: { items: RespaldoVista[] }) {
  if (!items?.length) return <p className="text-xs font-medium text-red-400">Sin respaldo</p>;
  return (
    <ul className="mt-1 space-y-1.5">
      {items.map((r, i) => (
        <li key={i} className="rounded-lg border border-borde bg-fondo/50 px-3 py-2 text-xs text-suave">
          <span className={`mr-2 rounded-md border px-1.5 py-0.5 font-semibold ${NIVEL_CLASE[r.nivel] ?? ""}`}>
            {NIVELES[r.nivel]?.corto ?? `N${r.nivel}`}
          </span>
          <span className="text-texto">{r.fuente}</span> · {r.datos}
          {r.adaptacion ? <span className="mt-1 block text-tenue">Adaptación: {r.adaptacion}</span> : null}
          {r.probarConExperimento ? <span className="ml-1 text-amber-300">· probar con A/B</span> : null}
        </li>
      ))}
    </ul>
  );
}

/**
 * Muestra cualquier salida de agente. `ocultar` saca claves en todos los niveles
 * (la vista del cliente oculta respaldos y descartes, que son parte del proceso interno).
 */
export function Valor({ valor, nivel = 0, ocultar }: { valor: unknown; nivel?: number; ocultar?: string[] }): ReactNode {
  if (valor === null || valor === undefined || valor === "") return <span className="text-tenue">—</span>;
  if (typeof valor === "boolean") return <span>{valor ? "Sí" : "No"}</span>;
  if (typeof valor === "string" && /^https?:\/\/\S+$/.test(valor.trim()))
    return (
      <a href={valor.trim()} target="_blank" rel="noreferrer" className="break-all font-medium text-marca hover:text-fuchsia-400">
        {valor.trim()}
      </a>
    );
  if (typeof valor === "string" || typeof valor === "number")
    return <span className="whitespace-pre-wrap">{String(valor)}</span>;
  if (Array.isArray(valor)) {
    if (!valor.length) return <span className="text-tenue">—</span>;
    if (valor.every((v) => typeof v === "string"))
      return (
        <ul className="space-y-1">
          {valor.map((v, i) => (
            <li key={i} className="flex gap-2">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-marca" />
              <span>{v as string}</span>
            </li>
          ))}
        </ul>
      );
    return (
      <div className="space-y-3">
        {valor.map((v, i) => (
          <div key={i} className="rounded-xl border border-borde bg-panel-2/60 p-4">
            <Valor valor={v} nivel={nivel + 1} ocultar={ocultar} />
          </div>
        ))}
      </div>
    );
  }
  const obj = valor as Record<string, unknown>;
  return (
    <dl className={nivel === 0 ? "space-y-7" : "space-y-3"}>
      {Object.entries(obj)
        .filter(([k]) => !ocultar?.includes(k))
        .map(([k, v]) => (
        <div key={k}>
          <dt
            className={
              nivel === 0
                ? "mb-2 flex items-center gap-2 text-sm font-semibold text-texto before:h-4 before:w-1 before:rounded-full before:bg-gradient-to-b before:from-marca before:to-marca-2"
                : "mb-0.5 text-[11px] font-semibold uppercase tracking-wider text-tenue"
            }
          >
            {etiqueta(k)}
          </dt>
          <dd className="text-sm leading-relaxed text-suave">
            {k === "respaldo" || k === "casoQueLaRespalda" ? (
              <Respaldos items={v as RespaldoVista[]} />
            ) : (
              <Valor valor={v} nivel={nivel + 1} ocultar={ocultar} />
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/* ------------------------------------------------------------------ */
/* Texto con formato simple (respuestas del chat de un agente)          */
/* ------------------------------------------------------------------ */

function enLinea(t: string): ReactNode[] {
  return t.split(/(\*\*[^*]+\*\*)/g).map((parte, i) =>
    parte.startsWith("**") && parte.endsWith("**") ? (
      <strong key={i} className="font-semibold text-texto">
        {parte.slice(2, -2)}
      </strong>
    ) : (
      parte
    ),
  );
}

/** Párrafos, títulos con #, listas con "-" o "1." y **negritas**. Sin HTML crudo. */
export function TextoFormateado({ texto }: { texto: string }) {
  const bloques: ReactNode[] = [];
  let lista: { ordenada: boolean; items: string[] } | null = null;
  const cerrarLista = () => {
    if (!lista) return;
    const L = lista.ordenada ? "ol" : "ul";
    bloques.push(
      <L key={bloques.length} className={`space-y-1.5 pl-5 ${lista.ordenada ? "list-decimal" : "list-disc"} marker:text-tenue`}>
        {lista.items.map((it, i) => (
          <li key={i}>{enLinea(it)}</li>
        ))}
      </L>,
    );
    lista = null;
  };
  for (const linea of texto.split("\n")) {
    const l = linea.trim();
    const viñeta = /^[-*•]\s+(.*)/.exec(l);
    const numero = /^\d+[.)]\s+(.*)/.exec(l);
    if (viñeta || numero) {
      const ordenada = Boolean(numero);
      if (lista && lista.ordenada !== ordenada) cerrarLista();
      lista ??= { ordenada, items: [] };
      lista.items.push((viñeta ?? numero)![1]);
      continue;
    }
    cerrarLista();
    if (!l) continue;
    const titulo = /^#{1,4}\s+(.*)/.exec(l);
    bloques.push(
      titulo ? (
        <h4 key={bloques.length} className="pt-1 text-base font-semibold text-texto">
          {enLinea(titulo[1])}
        </h4>
      ) : (
        <p key={bloques.length}>{enLinea(l)}</p>
      ),
    );
  }
  cerrarLista();
  return <div className="space-y-3 leading-relaxed">{bloques}</div>;
}
