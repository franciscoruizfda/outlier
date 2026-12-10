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

export { Boton } from "./boton";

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

export type RespaldoVista = {
  nivel: 1 | 2 | 3;
  titulo?: string;
  creador?: string;
  link?: string;
  fuente?: string;
  datos?: string;
  adaptacion?: string;
  probarConExperimento?: boolean;
};

const NIVEL_CLASE: Record<number, string> = {
  1: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  2: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  3: "bg-amber-500/15 text-amber-300 border-amber-500/30",
};

/** El id de un video de YouTube a partir de su link, para mostrar la miniatura. */
export function idYoutube(url: string): string | null {
  const m = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/.exec(url);
  return m ? m[1] : null;
}

/**
 * La evidencia, mínima: título del video, creador y link (con miniatura si es de YouTube).
 * Los números siguen guardados (la regla de respaldo los exige) y se ven al pasar el mouse.
 */
export function Respaldos({ items }: { items: RespaldoVista[] }) {
  if (!items?.length) return <p className="text-xs font-medium text-red-400">Sin respaldo</p>;
  return (
    <ul className="mt-2 space-y-2">
      {items.map((r, i) => {
        const link = (r.link?.trim() || /https?:\/\/\S+/.exec(r.fuente ?? "")?.[0] || "").replace(/[),.]+$/, "");
        const titulo = r.titulo?.trim() || (r.fuente ?? "").replace(link, "").replace(/[\s(),:-]+$/, "").trim() || "Ver fuente";
        const yt = link ? idYoutube(link) : null;
        const ayuda = [r.datos, r.adaptacion].filter(Boolean).join(" · ");
        return (
          <li key={i} title={ayuda || undefined} className="flex items-center gap-3 rounded-lg border border-borde bg-fondo/50 px-3 py-2 text-xs text-suave">
            {yt && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={`https://i.ytimg.com/vi/${yt}/mqdefault.jpg`} alt="" loading="lazy" className="h-12 w-20 shrink-0 rounded-md object-cover" />
            )}
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium text-texto">{titulo}</span>
              {r.creador && <span className="block truncate text-tenue">{r.creador}</span>}
            </span>
            <span className={`shrink-0 rounded-md border px-1.5 py-0.5 font-semibold ${NIVEL_CLASE[r.nivel] ?? ""}`}>N{r.nivel}</span>
            {link && (
              <a href={link} target="_blank" rel="noreferrer" className="shrink-0 font-medium text-marca hover:text-fuchsia-400">
                Ver video ↗
              </a>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** Un color distinto por tarjeta, para distinguir las ideas de un vistazo. */
const COLORES_TARJETA = [
  { caja: "border-violet-500/40 bg-violet-500/[0.07]", numero: "bg-violet-500/25 text-violet-100", porque: "border-violet-400/30 bg-violet-500/10", etiqueta: "text-violet-300" },
  { caja: "border-sky-500/40 bg-sky-500/[0.07]", numero: "bg-sky-500/25 text-sky-100", porque: "border-sky-400/30 bg-sky-500/10", etiqueta: "text-sky-300" },
  { caja: "border-emerald-500/40 bg-emerald-500/[0.07]", numero: "bg-emerald-500/25 text-emerald-100", porque: "border-emerald-400/30 bg-emerald-500/10", etiqueta: "text-emerald-300" },
  { caja: "border-amber-500/40 bg-amber-500/[0.07]", numero: "bg-amber-500/25 text-amber-100", porque: "border-amber-400/30 bg-amber-500/10", etiqueta: "text-amber-300" },
  { caja: "border-rose-500/40 bg-rose-500/[0.07]", numero: "bg-rose-500/25 text-rose-100", porque: "border-rose-400/30 bg-rose-500/10", etiqueta: "text-rose-300" },
  { caja: "border-teal-500/40 bg-teal-500/[0.07]", numero: "bg-teal-500/25 text-teal-100", porque: "border-teal-400/30 bg-teal-500/10", etiqueta: "text-teal-300" },
  { caja: "border-fuchsia-500/40 bg-fuchsia-500/[0.07]", numero: "bg-fuchsia-500/25 text-fuchsia-100", porque: "border-fuchsia-400/30 bg-fuchsia-500/10", etiqueta: "text-fuchsia-300" },
  { caja: "border-orange-500/40 bg-orange-500/[0.07]", numero: "bg-orange-500/25 text-orange-100", porque: "border-orange-400/30 bg-orange-500/10", etiqueta: "text-orange-300" },
];
export const colorDe = (i: number) => COLORES_TARJETA[i % COLORES_TARJETA.length];

/** Claves que no se muestran como etiqueta en las tarjetas: no aportan a la lectura. */
const SIN_ETIQUETA = ["tipo", "id", "ideaId"];

/* Cómo se ordena cada elemento de una lista (una idea, una tendencia, un guion…). */
const CLAVES_TITULO = ["nombre", "titulo", "tituloElegido", "idea", "tema", "pilar", "nombreDelPilar", "pieza", "concepto", "hipotesis", "pregunta"];
const CLAVES_LEAD = ["descripcion", "resumen", "que", "concepto", "explicacion", "detalle", "propuesta"];
const ES_PORQUE = /^(porQue|por_que|justificacion|justificación|encaje|encajeConElCliente|motivo|razon|razón|objetivo|beneficio|porQueFunciona|porQueAhora)$/i;
const ES_RESPALDO = (k: string) => k === "respaldo" || k === "casoQueLaRespalda";
const corto = (v: unknown) => (typeof v === "string" && v.length <= 32 && !v.includes("\n")) || typeof v === "number";

/** Un elemento de una lista como tarjeta: título, etiquetas, qué es, por qué, el resto y el respaldo. */
function TarjetaItem({ obj, indice, ocultar, nivel }: { obj: Record<string, unknown>; indice: number; ocultar?: string[]; nivel: number }) {
  const claves = Object.keys(obj).filter((k) => !ocultar?.includes(k) && obj[k] !== undefined && obj[k] !== null && obj[k] !== "");
  const kTitulo = CLAVES_TITULO.find((k) => claves.includes(k) && typeof obj[k] === "string" && (obj[k] as string).length <= 160);
  const kLead = CLAVES_LEAD.find((k) => k !== kTitulo && claves.includes(k) && typeof obj[k] === "string");
  const usadas = new Set([kTitulo, kLead].filter(Boolean) as string[]);
  SIN_ETIQUETA.forEach((k) => usadas.add(k));
  const etiquetas = claves.filter((k) => !usadas.has(k) && !ES_RESPALDO(k) && !ES_PORQUE.test(k) && corto(obj[k]));
  etiquetas.forEach((k) => usadas.add(k));
  const c = colorDe(indice);
  const porques = claves.filter((k) => !usadas.has(k) && ES_PORQUE.test(k));
  porques.forEach((k) => usadas.add(k));
  const respaldos = claves.filter((k) => ES_RESPALDO(k));
  respaldos.forEach((k) => usadas.add(k));
  const resto = claves.filter((k) => !usadas.has(k));

  return (
    <article className={`rounded-2xl border p-5 ${c.caja}`}>
      <header className="flex items-start gap-3">
        <span className={`grid size-7 shrink-0 place-items-center rounded-lg text-xs font-bold ${c.numero}`}>{indice + 1}</span>
        <div className="min-w-0 flex-1">
          {kTitulo && <h4 className="text-base font-semibold leading-snug text-texto">{obj[kTitulo] as string}</h4>}
          {etiquetas.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {etiquetas.map((k) => (
                <span key={k} className="rounded-full border border-borde bg-fondo/60 px-2.5 py-0.5 text-xs text-suave">
                  <span className="text-tenue">{etiqueta(k)}:</span> {String(obj[k])}
                </span>
              ))}
            </div>
          )}
        </div>
      </header>
      {kLead && <p className="mt-4 whitespace-pre-wrap text-[15px] leading-relaxed text-texto/90">{obj[kLead] as string}</p>}
      {porques.map((k) => (
        <div key={k} className={`mt-4 rounded-xl border px-4 py-3 ${c.porque}`}>
          <div className={`mb-1 text-[11px] font-semibold uppercase tracking-wider ${c.etiqueta}`}>{etiqueta(k)}</div>
          <div className="text-sm leading-relaxed text-suave">
            <Valor valor={obj[k]} nivel={nivel + 1} ocultar={ocultar} />
          </div>
        </div>
      ))}
      {resto.length > 0 && (
        <dl className="mt-4 grid gap-x-6 gap-y-4 md:grid-cols-2">
          {resto.map((k) => (
            <div key={k} className={typeof obj[k] === "object" ? "md:col-span-2" : ""}>
              <dt className="mb-0.5 text-[11px] font-semibold uppercase tracking-wider text-tenue">{etiqueta(k)}</dt>
              <dd className="text-sm leading-relaxed text-suave">
                <Valor valor={obj[k]} nivel={nivel + 1} ocultar={ocultar} />
              </dd>
            </div>
          ))}
        </dl>
      )}
      {respaldos.map((k) => {
        const items = (obj[k] ?? []) as RespaldoVista[];
        const niveles = [...new Set(items.map((r) => r.nivel))].sort();
        return (
          <details key={k} className="group mt-4 border-t border-white/10 pt-3">
            <summary className="flex cursor-pointer list-none items-center gap-2 text-xs text-tenue hover:text-texto">
              <span className="transition group-open:rotate-90">▸</span> Ver evidencia ({items.length})
              {niveles.map((n) => (
                <span key={n} className={`rounded-md border px-1.5 py-0.5 font-semibold ${NIVEL_CLASE[n] ?? ""}`}>
                  {NIVELES[n]?.corto ?? `N${n}`}
                </span>
              ))}
              {!items.length && <span className="font-medium text-red-400">Sin respaldo</span>}
            </summary>
            <Respaldos items={items} />
          </details>
        );
      })}
    </article>
  );
}

/**
 * Muestra cualquier salida de agente. `ocultar` saca claves en todos los niveles
 * (la vista del cliente oculta respaldos y descartes, que son parte del proceso interno).
 * Arriba va el resumen destacado; cada lista de ideas, tendencias o guiones va en tarjetas
 * numeradas; lo descartado queda plegado al final.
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
    if (valor.every((v) => typeof v === "string" || typeof v === "number"))
      return (
        <ul className="space-y-1">
          {valor.map((v, i) => (
            <li key={i} className="flex gap-2">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-marca" />
              <span>{String(v)}</span>
            </li>
          ))}
        </ul>
      );
    return (
      <div className="space-y-4">
        {valor.map((v, i) =>
          v && typeof v === "object" && !Array.isArray(v) ? (
            <TarjetaItem key={i} obj={v as Record<string, unknown>} indice={i} ocultar={ocultar} nivel={nivel} />
          ) : (
            <div key={i} className="rounded-xl border border-borde bg-panel-2/60 p-4">
              <Valor valor={v} nivel={nivel + 1} ocultar={ocultar} />
            </div>
          ),
        )}
      </div>
    );
  }
  const obj = valor as Record<string, unknown>;
  const claves = Object.keys(obj).filter((k) => !ocultar?.includes(k));
  const resumen = nivel === 0 && typeof obj.resumen === "string" ? obj.resumen : null;
  const descartes = nivel === 0 && claves.includes("descartado") && Array.isArray(obj.descartado) ? (obj.descartado as unknown[]) : null;
  const visibles = claves.filter((k) => !(resumen && k === "resumen") && !(descartes && k === "descartado"));
  return (
    <div className={nivel === 0 ? "space-y-8" : "space-y-3"}>
      {resumen && (
        <div className="rounded-2xl border border-marca/30 bg-gradient-to-br from-marca/10 to-transparent px-5 py-4">
          <div className="mb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-violet-300">En pocas palabras</div>
          <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-texto">{resumen}</p>
        </div>
      )}
      <dl className={nivel === 0 ? "space-y-8" : "space-y-3"}>
        {visibles.map((k) => {
          const v = obj[k];
          const lista = Array.isArray(v) && v.some((x) => x && typeof x === "object");
          return (
            <div key={k}>
              <dt
                className={
                  nivel === 0
                    ? "mb-3 flex items-center gap-2 text-base font-semibold text-texto before:h-4 before:w-1 before:rounded-full before:bg-gradient-to-b before:from-marca before:to-marca-2"
                    : "mb-0.5 text-[11px] font-semibold uppercase tracking-wider text-tenue"
                }
              >
                {etiqueta(k)}
                {nivel === 0 && lista && <span className="text-sm font-normal text-tenue">· {(v as unknown[]).length}</span>}
              </dt>
              <dd className="text-sm leading-relaxed text-suave">
                {ES_RESPALDO(k) ? <Respaldos items={v as RespaldoVista[]} /> : <Valor valor={v} nivel={nivel + 1} ocultar={ocultar} />}
              </dd>
            </div>
          );
        })}
      </dl>
      {descartes && descartes.length > 0 && (
        <details className="rounded-2xl border border-borde bg-fondo/40">
          <summary className="cursor-pointer px-5 py-3 text-sm text-tenue hover:text-texto">
            Lo que se descartó y por qué · {descartes.length}
          </summary>
          <div className="border-t border-borde px-5 py-4 text-sm text-suave">
            <ul className="space-y-2">
              {descartes.map((d, i) => {
                const o = (d ?? {}) as { idea?: string; motivo?: string };
                return (
                  <li key={i}>
                    <span className="font-medium text-texto">{o.idea ?? JSON.stringify(d)}</span>
                    {o.motivo && <span className="text-tenue"> · {o.motivo}</span>}
                  </li>
                );
              })}
            </ul>
          </div>
        </details>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Texto con formato simple (respuestas del chat de un agente)          */
/* ------------------------------------------------------------------ */

const URL_EN_TEXTO = /(https?:\/\/[^\s)<>\]]+[^\s)<>\].,;:!?'"])/g;

function conLinks(t: string, base: number): ReactNode[] {
  return t.split(URL_EN_TEXTO).map((parte, i) =>
    /^https?:\/\//.test(parte) ? (
      <a key={`${base}-${i}`} href={parte} target="_blank" rel="noreferrer" className="break-all font-medium text-marca hover:text-fuchsia-400">
        {parte.replace(/^https?:\/\/(www\.)?/, "").slice(0, 48)}
        {parte.replace(/^https?:\/\/(www\.)?/, "").length > 48 ? "…" : ""}
      </a>
    ) : (
      parte
    ),
  );
}

function enLinea(t: string): ReactNode[] {
  return t.split(/(\*\*[^*]+\*\*)/g).flatMap((parte, i) =>
    parte.startsWith("**") && parte.endsWith("**") ? (
      <strong key={i} className="font-semibold text-texto">
        {conLinks(parte.slice(2, -2), i)}
      </strong>
    ) : (
      conLinks(parte, i)
    ),
  );
}

/** Las portadas de los videos de YouTube que aparecen en un tramo de texto, con su link. */
function PortadasDe({ lineas }: { lineas: string[] }) {
  const links = [...new Set(lineas.join("\n").match(URL_EN_TEXTO) ?? [])].filter((u) => idYoutube(u));
  if (!links.length) return null;
  return (
    <div className="flex flex-wrap gap-3 pt-1">
      {links.slice(0, 4).map((u) => (
        <a key={u} href={u} target="_blank" rel="noreferrer" aria-label="Ver el video" className="block w-48 overflow-hidden rounded-lg border border-white/10 transition hover:opacity-90">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`https://i.ytimg.com/vi/${idYoutube(u)}/mqdefault.jpg`} alt="" loading="lazy" className="aspect-video w-full bg-panel-2 object-cover" />
        </a>
      ))}
    </div>
  );
}

const ES_PARRAFO_PORQUE = /^\*{0,2}(por qué|por que|justificación|justificacion|encaje|para qué)(?=[\s:*.]|$)/i;
const ES_PARRAFO_RESPALDO = /^\*{0,2}(respaldo|fuente|evidencia)(?=[\s:*.]|$)/i;

/** Párrafos, listas con "-" o "1." y **negritas** de un tramo de texto. */
function bloquesDe(lineas: string[], conTitulos: boolean): ReactNode[] {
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
  for (const linea of lineas) {
    const l = linea.trim();
    const viñeta = /^[-*•]\s+(.*)/.exec(l);
    const numero = /^\d+[.)]\s+(.*)/.exec(l);
    if ((viñeta && !l.startsWith("**")) || numero) {
      const ordenada = Boolean(numero);
      if (lista && lista.ordenada !== ordenada) cerrarLista();
      lista ??= { ordenada, items: [] };
      lista.items.push((viñeta ?? numero)![1]);
      continue;
    }
    cerrarLista();
    if (!l) continue;
    const titulo = conTitulos ? /^#{1,4}\s+(.*)/.exec(l) : null;
    if (titulo)
      bloques.push(
        <h4 key={bloques.length} className="pt-1 text-base font-semibold text-texto">
          {enLinea(titulo[1])}
        </h4>,
      );
    else if (ES_PARRAFO_PORQUE.test(l))
      bloques.push(
        <p key={bloques.length} className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm">
          {enLinea(l)}
        </p>,
      );
    else if (ES_PARRAFO_RESPALDO.test(l))
      bloques.push(
        <p key={bloques.length} className="border-t border-borde pt-3 text-xs text-tenue">
          {enLinea(l)}
        </p>,
      );
    else bloques.push(<p key={bloques.length}>{enLinea(l)}</p>);
  }
  cerrarLista();
  return bloques;
}

/**
 * Texto de una respuesta del chat. Si viene dividido con títulos "## …" (una idea por título),
 * cada parte va en su propia tarjeta numerada; el "Por qué" se destaca y el respaldo va al pie.
 * Sin HTML crudo.
 */
export function TextoFormateado({ texto }: { texto: string }) {
  const lineas = texto.split("\n");
  const esTitulo = (l: string) => /^#{1,4}\s+/.test(l.trim());
  const nTitulos = lineas.filter(esTitulo).length;
  if (nTitulos < 2)
    return (
      <div className="space-y-3 leading-relaxed">
        {bloquesDe(lineas, true)}
        <PortadasDe lineas={lineas} />
      </div>
    );

  const intro: string[] = [];
  const partes: { titulo: string; lineas: string[] }[] = [];
  for (const l of lineas) {
    if (esTitulo(l)) partes.push({ titulo: l.trim().replace(/^#{1,4}\s+/, ""), lineas: [] });
    else if (partes.length) partes[partes.length - 1].lineas.push(l);
    else intro.push(l);
  }
  return (
    <div className="space-y-4 leading-relaxed">
      {intro.some((l) => l.trim()) && (
        <div className="space-y-3">
          {bloquesDe(intro, false)}
          <PortadasDe lineas={intro} />
        </div>
      )}
      {partes.map((p, i) => (
        <section key={i} className={`rounded-2xl border p-4 ${colorDe(i).caja}`}>
          <h4 className="mb-3 flex items-start gap-2.5 text-base font-semibold leading-snug text-texto">
            <span className={`grid size-6 shrink-0 place-items-center rounded-md text-xs font-bold ${colorDe(i).numero}`}>{i + 1}</span>
            <span>{enLinea(p.titulo.replace(/^\d+[.)]\s*/, ""))}</span>
          </h4>
          <div className="space-y-3">
            {bloquesDe(p.lineas, false)}
            <PortadasDe lineas={p.lineas} />
          </div>
        </section>
      ))}
    </div>
  );
}
