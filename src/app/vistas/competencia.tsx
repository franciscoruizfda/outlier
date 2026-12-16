import type { ReactNode } from "react";
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Clapperboard,
  ExternalLink,
  Fingerprint,
  Eye,
  Globe,
  Image as ImagenIcono,
  Layers,
  Lightbulb,
  ListOrdered,
  Magnet,
  Music2,
  Play,
  Radio,
  Scale,
  Sparkles,
  Swords,
  Target,
  Timer,
  Trophy,
  Type,
  Users,
  XCircle,
} from "lucide-react";
import { colorDe, idYoutube, Respaldos, type RespaldoVista } from "@/app/ui";

/* La salida del agente de Competencia, en el formato nuevo o el anterior (cuenta/tamano/pieza/numeros). */
type Pieza = {
  titulo?: string;
  pieza?: string;
  link?: string;
  formato?: string;
  vistas?: number | null;
  vecesSuPromedio?: number | null;
  numeros?: string;
  antiguedad?: string;
  queDice?: string;
  comoLoMuestra?: string;
  porQueFunciona?: string;
};
type PorDuracion = { vistasHabituales?: number | null; frecuencia?: string; muestra?: string } | null;
type Competidor = {
  largos?: PorDuracion;
  cortos?: PorDuracion;
  nombre?: string;
  cuenta?: string;
  plataforma?: string;
  link?: string;
  tipo?: string;
  seguidores?: number | null;
  vistasPromedio?: number | null;
  frecuencia?: string;
  tamano?: string;
  fuertes?: string[];
  debiles?: string[];
  vacios?: string[];
  muestra?: string;
  piezasDestacadas?: Pieza[];
};
type Decision = { decision: string; porQue?: string; respaldo?: RespaldoVista[] };
type Salida = {
  resumen?: string;
  competidores?: Competidor[];
  largosVsCortos?: string;
  patronesDelNicho?: { categoria?: string; duracion?: string; patron: string; piezasQueLoUsan?: number | null; respaldo?: RespaldoVista[] }[];
  tomar?: Decision[];
  diferenciarnos?: Decision[];
  pruebaDeReemplazo?: { piezasRevisadas?: string[]; resultado?: string; lectura?: string };
  comparacionConElCliente?: { metrica: string; cliente?: string; competencia?: string; lectura?: string }[];
  faltaDeDatos?: string[];
  descartado?: { idea: string; motivo?: string }[];
};

const PLATAFORMA: Record<string, { nombre: string; icono: typeof Play }> = {
  youtube: { nombre: "YouTube", icono: Play },
  instagram: { nombre: "Instagram", icono: Camera },
  tiktok: { nombre: "TikTok", icono: Music2 },
  twitch: { nombre: "Twitch", icono: Radio },
  otra: { nombre: "Otra red", icono: Globe },
};
const TIPO: Record<string, { nombre: string; clase: string }> = {
  directo: { nombre: "Competidor directo", clase: "border-rose-500/40 bg-rose-500/10 text-rose-200" },
  indirecto: { nombre: "Competidor indirecto", clase: "border-amber-500/40 bg-amber-500/10 text-amber-200" },
  referente: { nombre: "Referente", clase: "border-sky-500/40 bg-sky-500/10 text-sky-200" },
  puente: { nombre: "Cuenta puente", clase: "border-violet-500/40 bg-violet-500/10 text-violet-200" },
};
const CATEGORIA: Record<string, { nombre: string; icono: typeof Play }> = {
  gancho: { nombre: "Gancho", icono: Magnet },
  tema: { nombre: "Tema", icono: Lightbulb },
  formato: { nombre: "Formato", icono: Clapperboard },
  estructura: { nombre: "Estructura", icono: ListOrdered },
  titulo: { nombre: "Título", icono: Type },
  miniatura: { nombre: "Miniatura", icono: ImagenIcono },
  duracion: { nombre: "Duración", icono: Timer },
  otro: { nombre: "Patrón", icono: Sparkles },
};

/** Agrupa una pieza por su duración a partir del texto del formato. */
function grupoDe(formato?: string): "largo" | "corto" | "otro" {
  const f = (formato ?? "").toLowerCase();
  if (/largo|horizontal|long/.test(f)) return "largo";
  if (/short|reel|tiktok|corto|vertical/.test(f)) return "corto";
  return "otro";
}
const GRUPOS: { id: "largo" | "corto" | "otro"; nombre: string }[] = [
  { id: "largo", nombre: "Videos largos" },
  { id: "corto", nombre: "Cortos" },
  { id: "otro", nombre: "Otros formatos" },
];
const DURACION_PATRON: Record<string, string> = { largo: "En videos largos", corto: "En cortos", ambos: "En largos y cortos", directo: "En directos" };

/** Un número chico del encabezado de cada cuenta. */
function Cifra({ valor, etiqueta, detalle }: { valor: ReactNode; etiqueta: string; detalle?: string }) {
  return (
    <div className="min-w-0 rounded-xl border border-white/10 bg-fondo/50 px-3 py-2.5">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-tenue">{etiqueta}</div>
      <div className="mt-0.5 break-words text-lg font-semibold leading-tight tabular-nums text-texto">{valor}</div>
      {detalle && <div className="mt-1 break-words text-xs leading-snug text-suave">{detalle}</div>}
    </div>
  );
}

const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);

/** 125000 → "125 mil", 1250000 → "1,3 M". */
function compacto(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toLocaleString("es-AR", { maximumFractionDigits: 1 })} M`;
  if (n >= 10_000) return `${Math.round(n / 1000).toLocaleString("es-AR")} mil`;
  return n.toLocaleString("es-AR");
}

/** Adivina la plataforma de un link o de un texto, para el formato anterior. */
function plataformaDe(c: Competidor): string {
  if (c.plataforma && PLATAFORMA[c.plataforma]) return c.plataforma;
  const t = `${c.link ?? ""} ${c.cuenta ?? ""}`.toLowerCase();
  if (t.includes("youtu")) return "youtube";
  if (t.includes("instagram")) return "instagram";
  if (t.includes("tiktok")) return "tiktok";
  if (t.includes("twitch")) return "twitch";
  return "otra";
}

function Dato({ icono: I, valor, etiqueta }: { icono: typeof Play; valor: ReactNode; etiqueta: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-fondo/50 px-4 py-3">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-tenue">
        <I className="size-3.5" /> {etiqueta}
      </div>
      <div className="mt-1 text-2xl font-semibold tabular-nums text-texto">{valor}</div>
    </div>
  );
}

function Evidencia({ items, ocultar }: { items?: RespaldoVista[]; ocultar?: string[] }) {
  if (ocultar?.includes("respaldo") || !items?.length) return null;
  return (
    <details className="group mt-3">
      <summary className="flex cursor-pointer list-none items-center gap-1.5 text-xs text-tenue hover:text-texto">
        <span className="transition group-open:rotate-90">▸</span> Ver evidencia ({items.length})
      </summary>
      <Respaldos items={items} />
    </details>
  );
}

function TarjetaPieza({ p, maxVeces, icono: PI }: { p: Pieza; maxVeces: number; icono: typeof Play }) {
  const titulo = p.titulo ?? p.pieza ?? "Pieza";
  const link = p.link?.trim() || "";
  const yt = link ? idYoutube(link) : null;
  const vistas = num(p.vistas);
  const veces = num(p.vecesSuPromedio);
  const portada = (
    <div className="relative aspect-video overflow-hidden rounded-lg bg-gradient-to-br from-panel-2 to-fondo">
      {yt ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`https://i.ytimg.com/vi/${yt}/mqdefault.jpg`} alt="" loading="lazy" className="size-full object-cover" />
      ) : (
        <div className="grid size-full place-items-center text-tenue">
          <PI className="size-8" />
        </div>
      )}
      {p.formato && (
        <span className="absolute left-2 top-2 rounded-md bg-black/70 px-1.5 py-0.5 text-[11px] font-medium text-white">{p.formato}</span>
      )}
      {veces !== null && (
        <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-md bg-black/70 px-1.5 py-0.5 text-[11px] font-semibold text-white">
          <Trophy className="size-3" /> x{veces.toLocaleString("es-AR", { maximumFractionDigits: 1 })}
        </span>
      )}
    </div>
  );
  return (
    <li className="flex flex-col rounded-xl border border-white/10 bg-fondo/40 p-3">
      {link ? (
        <a href={link} target="_blank" rel="noreferrer" className="block transition hover:opacity-90">
          {portada}
        </a>
      ) : (
        portada
      )}
      <div className="mt-3 line-clamp-2 text-sm font-medium leading-snug text-texto">{titulo}</div>
      <div className="mt-2 flex items-center gap-3 text-xs text-suave">
        {vistas !== null && (
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Eye className="size-3.5" /> {compacto(vistas)} vistas
          </span>
        )}
        {link && (
          <a href={link} target="_blank" rel="noreferrer" className="ml-auto inline-flex items-center gap-1 font-medium text-marca hover:text-fuchsia-400">
            Ver <ExternalLink className="size-3" />
          </a>
        )}
      </div>
      {veces !== null && (
        <div className="mt-2" title={`${veces.toLocaleString("es-AR")} veces la mediana de la cuenta`}>
          <div className="h-1.5 overflow-hidden rounded-full bg-panel-2">
            <div className="h-full rounded-full bg-marca" style={{ width: `${Math.max(6, (veces / maxVeces) * 100)}%` }} />
          </div>
          <div className="mt-1 text-[11px] text-tenue">{veces.toLocaleString("es-AR", { maximumFractionDigits: 1 })} veces lo habitual de la cuenta</div>
        </div>
      )}
      {vistas === null && p.numeros && <div className="mt-2 text-xs text-tenue">{p.numeros}</div>}
      {p.comoLoMuestra && (
        <p className="mt-2 text-xs leading-relaxed text-texto/80">
          <span className="font-semibold text-tenue">Cómo lo muestra: </span>
          {p.comoLoMuestra}
        </p>
      )}
      {p.porQueFunciona && <p className="mt-2 text-xs leading-relaxed text-suave">{p.porQueFunciona}</p>}
    </li>
  );
}

function ListaDecisiones({ titulo, icono: I, items, clase, ocultar }: { titulo: string; icono: typeof Play; items?: Decision[]; clase: string; ocultar?: string[] }) {
  if (!items?.length) return null;
  return (
    <section className={`rounded-2xl border p-5 ${clase}`}>
      <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-texto">
        <I className="size-5" /> {titulo}
      </h3>
      <ol className="space-y-4">
        {items.map((d, i) => (
          <li key={i} className="flex gap-3">
            <span className="grid size-6 shrink-0 place-items-center rounded-md bg-white/10 text-xs font-bold text-texto">{i + 1}</span>
            <div className="min-w-0">
              <div className="text-sm font-medium text-texto">{d.decision}</div>
              {d.porQue && <p className="mt-1 text-xs leading-relaxed text-suave">{d.porQue}</p>}
              <Evidencia items={d.respaldo} ocultar={ocultar} />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** El análisis de competencia como infografía: números, portadas, patrones con iconos y qué hacer. */
export function VistaCompetencia({ salida, ocultar }: { salida: unknown; ocultar?: string[] }) {
  const s = (salida ?? {}) as Salida;
  const competidores = s.competidores ?? [];
  const piezas = competidores.flatMap((c) => c.piezasDestacadas ?? []);
  const maxVeces = Math.max(1, ...piezas.map((p) => num(p.vecesSuPromedio) ?? 0));
  const mejor = piezas.reduce<Pieza | null>((m, p) => ((num(p.vecesSuPromedio) ?? 0) > (num(m?.vecesSuPromedio) ?? 0) ? p : m), null);

  return (
    <div className="space-y-8">
      {s.resumen && (
        <div className="rounded-2xl border border-marca/30 bg-gradient-to-br from-marca/10 to-transparent px-5 py-4">
          <div className="mb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-violet-300">En pocas palabras</div>
          <p className="text-[15px] leading-relaxed text-texto">{s.resumen}</p>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Dato icono={Users} etiqueta="Cuentas analizadas" valor={competidores.length} />
        <Dato icono={Trophy} etiqueta="Piezas que se destacan" valor={piezas.length} />
        <Dato
          icono={Eye}
          etiqueta="Mejor pieza"
          valor={num(mejor?.vecesSuPromedio) !== null ? `x${num(mejor?.vecesSuPromedio)!.toLocaleString("es-AR", { maximumFractionDigits: 1 })}` : "—"}
        />
        <Dato icono={Layers} etiqueta="Patrones del nicho" valor={s.patronesDelNicho?.length ?? 0} />
      </div>

      {s.largosVsCortos && (
        <section className="rounded-2xl border border-sky-500/30 bg-sky-500/[0.06] p-5">
          <h3 className="flex items-center gap-2 text-base font-semibold text-texto">
            <Clapperboard className="size-5 text-sky-300" /> Videos largos y cortos
          </h3>
          <p className="mt-2 whitespace-pre-wrap text-[15px] leading-relaxed text-texto/90">{s.largosVsCortos}</p>
        </section>
      )}

      {competidores.length > 0 && (
        <section>
          <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-texto">
            <Swords className="size-5 text-violet-300" /> La competencia
          </h3>
          <div className="space-y-5">
            {competidores.map((c, i) => {
              const color = colorDe(i);
              const plat = PLATAFORMA[plataformaDe(c)];
              const PI = plat.icono;
              const nombre = c.nombre ?? c.cuenta ?? "Cuenta";
              const tipo = c.tipo ? TIPO[c.tipo] : null;
              const seguidores = num(c.seguidores);
              const promedio = num(c.vistasPromedio);
              return (
                <article key={i} className={`rounded-2xl border p-5 ${color.caja}`}>
                  <header className="flex items-start gap-4">
                    <span className={`grid size-12 shrink-0 place-items-center rounded-full text-lg font-bold ${color.numero}`}>
                      {nombre.replace(/^@/, "").charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1">
                      {c.link ? (
                        <a href={c.link} target="_blank" rel="noreferrer" className="break-words text-lg font-semibold leading-snug text-texto hover:underline">
                          {nombre}
                        </a>
                      ) : (
                        <span className="break-words text-lg font-semibold leading-snug text-texto">{nombre}</span>
                      )}
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-fondo/50 px-2 py-0.5 text-xs text-suave">
                          <PI className="size-3.5" /> {plat.nombre}
                        </span>
                        {tipo && <span className={`rounded-full border px-2 py-0.5 text-xs ${tipo.clase}`}>{tipo.nombre}</span>}
                      </div>
                    </div>
                  </header>
                  {(() => {
                    const conDuracion = !!(c.largos || c.cortos);
                    const cifras: ReactNode[] = [];
                    if (seguidores !== null) cifras.push(<Cifra key="s" etiqueta="Seguidores" valor={compacto(seguidores)} />);
                    if (conDuracion) {
                      for (const [k, d, et] of [["l", c.largos, "Videos largos"], ["c", c.cortos, "Cortos"]] as const) {
                        if (!d) continue;
                        const v = num(d.vistasHabituales);
                        cifras.push(
                          <Cifra
                            key={k}
                            etiqueta={et}
                            valor={v !== null ? `${compacto(v)} vistas` : "ND"}
                            detalle={[d.frecuencia, d.muestra ? `Muestra: ${d.muestra}` : ""].filter(Boolean).join(" · ")}
                          />,
                        );
                      }
                    } else {
                      if (promedio !== null) cifras.push(<Cifra key="p" etiqueta="Vistas habituales" valor={compacto(promedio)} />);
                      if (c.frecuencia) cifras.push(<Cifra key="f" etiqueta="Publica" valor={<span className="text-base">{c.frecuencia}</span>} />);
                    }
                    if (!cifras.length && !c.muestra && !c.tamano) return null;
                    return (
                      <div className="mt-4">
                        {cifras.length > 0 && <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{cifras}</div>}
                        {seguidores === null && promedio === null && c.tamano && <div className="mt-2 text-sm text-suave">{c.tamano}</div>}
                        {c.muestra && (
                          <p className="mt-2 text-xs leading-relaxed text-tenue">
                            Muestra: {c.muestra}
                            {conDuracion && c.frecuencia ? ` · Publica ${c.frecuencia}` : ""}
                          </p>
                        )}
                      </div>
                    );
                  })()}

                  {(c.piezasDestacadas?.length ?? 0) > 0 &&
                    GRUPOS.map((g) => {
                      const del = c.piezasDestacadas!.filter((p) => grupoDe(p.formato) === g.id);
                      if (!del.length) return null;
                      return (
                        <div key={g.id} className="mt-5">
                          <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-tenue">
                            {g.nombre} · {del.length}
                          </div>
                          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                            {del.map((p, j) => (
                              <TarjetaPieza key={j} p={p} maxVeces={maxVeces} icono={PI} />
                            ))}
                          </ul>
                        </div>
                      );
                    })}

                  {((c.fuertes?.length ?? 0) > 0 || (c.debiles?.length ?? 0) > 0) && (
                    <div className="mt-5 grid gap-4 md:grid-cols-2">
                      <ul className="space-y-2">
                        {(c.fuertes ?? []).map((f, j) => (
                          <li key={j} className="flex gap-2 text-sm text-suave">
                            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-400" aria-label="Fuerte" /> {f}
                          </li>
                        ))}
                      </ul>
                      <ul className="space-y-2">
                        {(c.debiles ?? []).map((f, j) => (
                          <li key={j} className="flex gap-2 text-sm text-suave">
                            <XCircle className="mt-0.5 size-4 shrink-0 text-rose-400" aria-label="Débil" /> {f}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {(c.vacios?.length ?? 0) > 0 && (
                    <div className="mt-4 rounded-xl border border-amber-500/25 bg-amber-500/[0.06] px-4 py-3">
                      <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-amber-200">Lo que deja sin resolver</div>
                      <ul className="space-y-1 text-sm text-suave">
                        {c.vacios!.map((v, j) => (
                          <li key={j}>· {v}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {(s.patronesDelNicho?.length ?? 0) > 0 && (
        <section>
          <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-texto">
            <Layers className="size-5 text-violet-300" /> Lo que se repite en lo que funciona
          </h3>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {s.patronesDelNicho!.map((p, i) => {
              const cat = CATEGORIA[p.categoria ?? "otro"] ?? CATEGORIA.otro;
              const CI = cat.icono;
              const color = colorDe(i);
              return (
                <div key={i} className={`rounded-2xl border p-4 ${color.caja}`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`grid size-9 place-items-center rounded-xl ${color.numero}`}>
                      <CI className="size-4.5" />
                    </span>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-tenue">{cat.nombre}</span>
                    {p.duracion && DURACION_PATRON[p.duracion] && (
                      <span className="rounded-full border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-[11px] text-sky-200">{DURACION_PATRON[p.duracion]}</span>
                    )}
                    {num(p.piezasQueLoUsan) !== null && piezas.length > 0 && (
                      <span className="ml-auto rounded-full border border-white/10 bg-fondo/50 px-2 py-0.5 text-xs tabular-nums text-suave">
                        en {p.piezasQueLoUsan} de {piezas.length} piezas
                      </span>
                    )}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-texto">{p.patron}</p>
                  <Evidencia items={p.respaldo} ocultar={ocultar} />
                </div>
              );
            })}
          </div>
        </section>
      )}

      {s.pruebaDeReemplazo?.lectura && (
        <section
          className={`rounded-2xl border p-5 ${
            s.pruebaDeReemplazo.resultado === "intercambiable"
              ? "border-rose-500/30 bg-rose-500/[0.06]"
              : s.pruebaDeReemplazo.resultado === "aporte-propio"
                ? "border-emerald-500/30 bg-emerald-500/[0.06]"
                : "border-borde bg-panel/60"
          }`}
        >
          <h3 className="flex items-center gap-2 text-base font-semibold text-texto">
            <Fingerprint className="size-5 text-violet-300" /> Prueba de reemplazo
            <span className="ml-1 rounded-full border border-white/10 bg-fondo/50 px-2 py-0.5 text-xs font-normal text-suave">
              {s.pruebaDeReemplazo.resultado === "intercambiable"
                ? "Cualquier rival podría haberlas publicado"
                : s.pruebaDeReemplazo.resultado === "aporte-propio"
                  ? "Tienen aporte propio"
                  : "Sin datos suficientes"}
            </span>
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-suave">{s.pruebaDeReemplazo.lectura}</p>
          {(s.pruebaDeReemplazo.piezasRevisadas?.length ?? 0) > 0 && (
            <p className="mt-2 text-xs text-tenue">Revisadas: {s.pruebaDeReemplazo.piezasRevisadas!.join(" · ")}</p>
          )}
        </section>
      )}

      {(s.comparacionConElCliente?.length ?? 0) > 0 && (
        <section>
          <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-texto">
            <Scale className="size-5 text-violet-300" /> Vos frente a la competencia
          </h3>
          <div className="overflow-hidden rounded-2xl border border-borde">
            <div className="hidden grid-cols-[1.2fr_1fr_1fr_2fr] gap-4 border-b border-borde bg-panel-2/60 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-tenue md:grid">
              <span>Métrica</span>
              <span>Vos</span>
              <span>La competencia</span>
              <span>Qué significa</span>
            </div>
            {s.comparacionConElCliente!.map((c, i) => (
              <div key={i} className="grid gap-1 border-b border-borde/60 px-5 py-3.5 text-sm last:border-b-0 md:grid-cols-[1.2fr_1fr_1fr_2fr] md:gap-4">
                <span className="font-medium text-texto">{c.metrica}</span>
                <span className="tabular-nums text-suave">
                  <span className="text-tenue md:hidden">Vos: </span>
                  {c.cliente || "—"}
                </span>
                <span className="tabular-nums text-texto">
                  <span className="text-tenue md:hidden">Competencia: </span>
                  {c.competencia || "—"}
                </span>
                <span className="text-suave">{c.lectura}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <ListaDecisiones titulo="Qué tomamos" icono={Target} items={s.tomar} clase="border-emerald-500/30 bg-emerald-500/[0.06]" ocultar={ocultar} />
        <ListaDecisiones titulo="Cómo nos diferenciamos" icono={Sparkles} items={s.diferenciarnos} clase="border-fuchsia-500/30 bg-fuchsia-500/[0.06]" ocultar={ocultar} />
      </div>

      {(s.faltaDeDatos?.length ?? 0) > 0 && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/[0.06] px-5 py-4">
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-amber-200">
            <AlertTriangle className="size-4" /> Datos que faltan
          </div>
          <ul className="list-disc space-y-1 pl-5 text-sm text-suave marker:text-amber-400/60">
            {s.faltaDeDatos!.map((f, i) => (
              <li key={i}>{f}</li>
            ))}
          </ul>
        </div>
      )}

      {!ocultar?.includes("descartado") && (s.descartado?.length ?? 0) > 0 && (
        <details className="rounded-2xl border border-borde bg-fondo/40">
          <summary className="cursor-pointer px-5 py-3 text-sm text-tenue hover:text-texto">Lo que se descartó y por qué · {s.descartado!.length}</summary>
          <ul className="space-y-2 border-t border-borde px-5 py-4 text-sm text-suave">
            {s.descartado!.map((d, i) => (
              <li key={i}>
                <span className="font-medium text-texto">{d.idea}</span>
                {d.motivo && <span className="text-tenue"> · {d.motivo}</span>}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
