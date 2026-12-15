import type { ReactNode } from "react";
import {
  CheckCircle2,
  CircleDashed,
  Compass,
  Crown,
  Eye,
  Flame,
  TrendingUp,
  Users,
  XCircle,
} from "lucide-react";
import { Respaldos, type RespaldoVista } from "@/app/ui";

/* La salida del agente de Tendencias: el formato nuevo (contexto + tendencias multiplataforma) y el anterior. */
type Tendencia = {
  nombre?: string;
  formato?: string;
  plataformas?: string[];
  plataforma?: string;
  origen?: string;
  tipo?: string;
  explicacion?: string;
  descripcion?: string;
  encajeConElCliente?: string;
  estado?: string;
  etapa?: string;
  cuentasIndependientes?: number | null;
  adopcion?: string;
  mercado?: string;
  ventana?: string;
  fechaDeRevision?: string;
  respaldo?: RespaldoVista[];
};
type Formato = {
  nombre?: string;
  dinamica?: string;
  porQueRinde?: string;
  comoLlevarloAlCliente?: string;
  duracion?: string;
  plataformas?: string[];
  origen?: string;
  creadoresQueLoUsan?: number | null;
  vistasTipicas?: string;
  multiploSobreMediana?: string;
  estado?: string;
  ejemplos?: RespaldoVista[];
};
type Creador = {
  cuenta?: string;
  plataforma?: string;
  link?: string;
  vistasDelPeriodo?: string;
  medianaPorPieza?: string;
  formatosQueMasLeRinden?: string[];
};
type Salida = {
  creadoresTop?: Creador[];
  formatos?: Formato[];
  temasDelMomento?: { tema?: string; explicacion?: string }[];
  contexto?: {
    momento?: string;
    periodo?: string;
    plataformasRevisadas?: {
      plataforma: string;
      revisada?: boolean;
      nota?: string;
    }[];
  };
  resumen?: string;
  tendencias?: Tendencia[];
  descartado?: { idea?: string; motivo?: string }[];
};

const FORMATO: Record<string, string> = {
  "video-corto": "Video corto",
  "video-largo": "Video largo",
  directo: "Directo",
  "carrusel-o-imagen": "Carrusel o imagen",
  varios: "Varios formatos",
};
const ETAPA: Record<string, string> = {
  emergente: "Emergente",
  creciendo: "Creciendo",
  pico: "En su pico",
  saturada: "Saturada",
};
const ESTADO_FORMATO: Record<string, string> = {
  probado: "Probado",
  prometedor: "Prometedor",
  "en-revision": "En revisión",
};
const ESTADO: Record<string, string> = {
  referencia: "Caso aislado",
  patron: "Patrón",
  respaldada: "Verificada",
  "en-revision": "En revisión",
};

function Chip({
  children,
  clase = "border-borde bg-fondo/60 text-suave",
}: {
  children: ReactNode;
  clase?: string;
}) {
  return (
    <span className={`rounded-full border px-2.5 py-0.5 text-xs ${clase}`}>
      {children}
    </span>
  );
}

/** Una tendencia: título, etiquetas, la explicación y la evidencia plegada. */
function Item({
  t,
  ocultar,
  apagada,
}: {
  t: Tendencia;
  ocultar?: string[];
  apagada?: boolean;
}) {
  const plataformas = t.plataformas?.length
    ? t.plataformas
    : t.plataforma
      ? [t.plataforma]
      : [];
  const texto =
    t.explicacion ??
    [t.descripcion, t.encajeConElCliente].filter(Boolean).join("\n\n");
  const verRespaldo =
    !ocultar?.includes("respaldo") && (t.respaldo?.length ?? 0) > 0;
  const detalle = [
    t.cuentasIndependientes != null
      ? `${t.cuentasIndependientes} cuentas independientes`
      : null,
    t.adopcion && t.adopcion !== "ND" ? `Adopción: ${t.adopcion}` : null,
    t.mercado ? `Mercado: ${t.mercado}` : null,
    t.fechaDeRevision ? `Revisar el ${t.fechaDeRevision}` : null,
  ].filter(Boolean) as string[];
  return (
    <article
      className={`py-6 first:pt-0 last:pb-0 ${apagada ? "opacity-80" : ""}`}
    >
      <h4 className="text-lg font-semibold leading-snug text-texto">
        {t.nombre ?? "Tendencia"}
      </h4>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {apagada && t.estado && (
          <Chip clase="flex items-center gap-1 border-borde bg-fondo/60 text-tenue">
            <CircleDashed className="size-3" /> {ESTADO[t.estado] ?? t.estado}
          </Chip>
        )}
        {t.formato && <Chip>{FORMATO[t.formato] ?? t.formato}</Chip>}
        {plataformas.map((p) => (
          <Chip key={p}>{p}</Chip>
        ))}
        {t.origen === "otro-nicho" && (
          <Chip clase="border-fuchsia-500/40 bg-fuchsia-500/10 text-fuchsia-200">
            De otro nicho
          </Chip>
        )}
        {t.etapa && <Chip>{ETAPA[t.etapa] ?? t.etapa}</Chip>}
        {t.ventana && t.ventana !== "ND" && (
          <Chip clase="border-amber-500/40 bg-amber-500/10 text-amber-200">
            Ventana: {t.ventana}
          </Chip>
        )}
      </div>
      {texto && (
        <p className="mt-3 whitespace-pre-wrap text-[15px] leading-relaxed text-texto/90">
          {texto}
        </p>
      )}
      {(verRespaldo || detalle.length > 0) && (
        <details className="group mt-3">
          <summary className="flex cursor-pointer list-none items-center gap-1.5 text-xs text-tenue hover:text-texto">
            <span className="transition group-open:rotate-90">▸</span> Números y
            evidencia
            {verRespaldo && ` (${t.respaldo!.length})`}
          </summary>
          {detalle.length > 0 && (
            <p className="mt-2 text-xs leading-relaxed text-suave">
              {detalle.join(" · ")}
            </p>
          )}
          {verRespaldo && <Respaldos items={t.respaldo!} />}
        </details>
      )}
    </article>
  );
}

/** Un formato ganador: nombre, etiquetas, la dinámica, por qué rinde, cómo llevarlo al cliente y los ejemplos plegados. */
function ItemFormato({ f, ocultar }: { f: Formato; ocultar?: string[] }) {
  const probado = !f.estado || f.estado === "probado";
  const verEjemplos =
    !ocultar?.includes("ejemplos") && (f.ejemplos?.length ?? 0) > 0;
  const numeros = [
    f.creadoresQueLoUsan != null
      ? `Lo usan ${f.creadoresQueLoUsan} creadores top`
      : null,
    f.vistasTipicas && f.vistasTipicas !== "ND"
      ? `Vistas típicas: ${f.vistasTipicas}`
      : null,
    f.multiploSobreMediana && f.multiploSobreMediana !== "ND"
      ? `Contra su mediana: ${f.multiploSobreMediana}`
      : null,
  ].filter(Boolean) as string[];
  return (
    <article className="py-6 first:pt-0 last:pb-0">
      <h4 className="text-lg font-semibold leading-snug text-texto">
        {f.nombre ?? "Formato"}
      </h4>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {f.estado && (
          <Chip
            clase={
              probado
                ? "flex items-center gap-1 border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
                : "flex items-center gap-1 border-borde bg-fondo/60 text-tenue"
            }
          >
            {probado ? (
              <CheckCircle2 className="size-3" />
            ) : (
              <CircleDashed className="size-3" />
            )}
            {ESTADO_FORMATO[f.estado] ?? f.estado}
          </Chip>
        )}
        {f.duracion && <Chip>{FORMATO[f.duracion] ?? f.duracion}</Chip>}
        {f.plataformas?.map((p) => (
          <Chip key={p}>{p}</Chip>
        ))}
        {f.origen === "otro-nicho" && (
          <Chip clase="border-fuchsia-500/40 bg-fuchsia-500/10 text-fuchsia-200">
            De otro nicho
          </Chip>
        )}
        {f.vistasTipicas && f.vistasTipicas !== "ND" && (
          <Chip clase="border-amber-500/40 bg-amber-500/10 text-amber-200">
            {f.vistasTipicas}
          </Chip>
        )}
      </div>
      {f.dinamica && (
        <p className="mt-3 whitespace-pre-wrap text-[15px] leading-relaxed text-texto/90">
          {f.dinamica}
        </p>
      )}
      {f.porQueRinde && (
        <p className="mt-3 text-[15px] leading-relaxed text-texto/90">
          <span className="font-semibold text-texto">Por qué rinde: </span>
          {f.porQueRinde}
        </p>
      )}
      {f.comoLlevarloAlCliente && (
        <div className="mt-3 rounded-xl border border-marca/30 bg-marca/[0.07] px-4 py-3">
          <div className="mb-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-violet-300">
            Para el cliente
          </div>
          <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-texto/90">
            {f.comoLlevarloAlCliente}
          </p>
        </div>
      )}
      {(verEjemplos || numeros.length > 0) && (
        <details className="group mt-3">
          <summary className="flex cursor-pointer list-none items-center gap-1.5 text-xs text-tenue hover:text-texto">
            <span className="transition group-open:rotate-90">▸</span> Números y
            ejemplos
            {verEjemplos && ` (${f.ejemplos!.length})`}
          </summary>
          {numeros.length > 0 && (
            <p className="mt-2 text-xs leading-relaxed text-suave">
              {numeros.join(" · ")}
            </p>
          )}
          {verEjemplos && <Respaldos items={f.ejemplos!} />}
        </details>
      )}
    </article>
  );
}

/** Los creadores con más vistas del nicho: quiénes son y qué formatos les rinden. */
function CreadoresTop({ creadores }: { creadores: Creador[] }) {
  return (
    <section className="rounded-2xl border border-amber-500/30 bg-amber-500/[0.05] p-5">
      <h3 className="flex items-center gap-2 text-base font-semibold text-texto">
        <Crown className="size-4 text-amber-300" /> Los creadores con más vistas
        del nicho
        <span className="text-sm font-normal text-tenue">
          · {creadores.length}
        </span>
      </h3>
      <ol className="mt-4 divide-y divide-white/10">
        {creadores.map((c, i) => {
          const numeros = [
            c.vistasDelPeriodo && c.vistasDelPeriodo !== "ND"
              ? `${c.vistasDelPeriodo} en el período`
              : null,
            c.medianaPorPieza && c.medianaPorPieza !== "ND"
              ? `mediana ${c.medianaPorPieza}`
              : null,
          ].filter(Boolean) as string[];
          return (
            <li
              key={i}
              className="flex flex-wrap items-baseline gap-x-3 gap-y-1.5 py-3 first:pt-0 last:pb-0"
            >
              <span className="w-5 text-right text-xs tabular-nums text-tenue">
                {i + 1}
              </span>
              {c.link ? (
                <a
                  href={c.link}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-texto underline-offset-2 hover:underline"
                >
                  {c.cuenta}
                </a>
              ) : (
                <span className="font-medium text-texto">{c.cuenta}</span>
              )}
              {c.plataforma && (
                <span className="text-xs text-tenue">{c.plataforma}</span>
              )}
              {numeros.length > 0 && (
                <span className="text-xs text-suave">
                  {numeros.join(" · ")}
                </span>
              )}
              {!!c.formatosQueMasLeRinden?.length && (
                <span className="flex basis-full flex-wrap gap-1.5 pl-8">
                  {c.formatosQueMasLeRinden.map((f) => (
                    <Chip key={f}>{f}</Chip>
                  ))}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export function VistaTendencias({
  salida,
  ocultar,
}: {
  salida: unknown;
  ocultar?: string[];
}) {
  const s = (salida ?? {}) as Salida;
  const todas = s.tendencias ?? [];
  const verificadas = todas.filter(
    (t) => !t.estado || t.estado === "respaldada",
  );
  const observacion = todas.filter(
    (t) => t.estado && t.estado !== "respaldada",
  );
  const ctx = s.contexto;
  const esFormatos = Array.isArray(s.formatos);
  const formatos = s.formatos ?? [];

  return (
    <div className="space-y-6">
      {s.resumen && (
        <div className="rounded-2xl border border-marca/30 bg-gradient-to-br from-marca/10 to-transparent px-5 py-4">
          <div className="mb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-violet-300">
            En pocas palabras
          </div>
          <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-texto">
            {s.resumen}
          </p>
        </div>
      )}

      {ctx && (ctx.momento || ctx.plataformasRevisadas?.length) && (
        <section className="rounded-2xl border border-sky-500/30 bg-sky-500/[0.06] p-5">
          <h3 className="flex items-center gap-2 text-base font-semibold text-texto">
            <Compass className="size-4 text-sky-300" /> El momento del nicho
            {ctx.periodo && (
              <span className="text-sm font-normal text-tenue">
                · {ctx.periodo}
              </span>
            )}
          </h3>
          {ctx.momento && (
            <p className="mt-3 whitespace-pre-wrap text-[15px] leading-relaxed text-texto/90">
              {ctx.momento}
            </p>
          )}
          {!!ctx.plataformasRevisadas?.length && (
            <ul className="mt-4 flex flex-wrap gap-2">
              {ctx.plataformasRevisadas.map((p) => (
                <li
                  key={p.plataforma}
                  title={p.nota}
                  className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs ${
                    p.revisada
                      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
                      : "border-borde bg-fondo/60 text-tenue"
                  }`}
                >
                  {p.revisada ? (
                    <CheckCircle2 className="size-3.5" />
                  ) : (
                    <XCircle className="size-3.5" />
                  )}
                  {p.plataforma}
                  {!p.revisada && (
                    <span className="text-tenue">· sin medir</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {esFormatos && (
        <section className="rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.05] p-5">
          <h3 className="flex items-center gap-2 text-base font-semibold text-texto">
            <Flame className="size-4 text-emerald-300" /> Los formatos que más
            vistas dan
            <span className="text-sm font-normal text-tenue">
              · {formatos.length}
            </span>
          </h3>
          <div className="mt-5 divide-y divide-white/10">
            {formatos.length ? (
              formatos.map((f, i) => (
                <ItemFormato key={i} f={f} ocultar={ocultar} />
              ))
            ) : (
              <p className="text-sm text-suave">
                Sin formatos probados para este período.
              </p>
            )}
          </div>
        </section>
      )}

      {esFormatos && !!s.creadoresTop?.length && (
        <CreadoresTop creadores={s.creadoresTop} />
      )}

      {esFormatos && !!s.temasDelMomento?.length && (
        <section className="rounded-2xl border border-borde bg-panel-2/40 p-5">
          <h3 className="flex items-center gap-2 text-base font-semibold text-texto">
            <Users className="size-4 text-tenue" /> Temas del momento para
            rellenar los formatos
          </h3>
          <ul className="mt-4 space-y-3">
            {s.temasDelMomento.map((t, i) => (
              <li key={i} className="text-[15px] leading-relaxed text-texto/90">
                <span className="font-semibold text-texto">{t.tema}</span>
                {t.explicacion && <span> · {t.explicacion}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {!esFormatos && (
        <>
          <section className="rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.05] p-5">
            <h3 className="flex items-center gap-2 text-base font-semibold text-texto">
              <TrendingUp className="size-4 text-emerald-300" /> Lo que está
              funcionando
              <span className="text-sm font-normal text-tenue">
                · {verificadas.length}
              </span>
            </h3>
            <div className="mt-5 divide-y divide-white/10">
              {verificadas.length ? (
                verificadas.map((t, i) => (
                  <Item key={i} t={t} ocultar={ocultar} />
                ))
              ) : (
                <p className="text-sm text-suave">
                  Sin tendencias verificadas para este período.
                </p>
              )}
            </div>
          </section>

          {observacion.length > 0 && (
            <section className="rounded-2xl border border-borde bg-panel-2/40 p-5">
              <h3 className="flex items-center gap-2 text-base font-semibold text-texto">
                <Eye className="size-4 text-tenue" /> En observación
                <span className="text-sm font-normal text-tenue">
                  · {observacion.length}
                </span>
              </h3>
              <p className="mt-1 text-xs text-tenue">
                Todavía no alcanzan para recomendarlas: falta ver más cuentas o
                que su uso crezca.
              </p>
              <div className="mt-5 divide-y divide-white/10">
                {observacion.map((t, i) => (
                  <Item key={i} t={t} ocultar={ocultar} apagada />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {!ocultar?.includes("descartado") && !!s.descartado?.length && (
        <details className="rounded-2xl border border-borde bg-fondo/40">
          <summary className="cursor-pointer px-5 py-3 text-sm text-tenue hover:text-texto">
            Lo que se descartó y por qué · {s.descartado.length}
          </summary>
          <ul className="space-y-2 border-t border-borde px-5 py-4 text-sm text-suave">
            {s.descartado.map((d, i) => (
              <li key={i}>
                <span className="text-texto">{d.idea}</span>
                {d.motivo && <span className="text-tenue"> · {d.motivo}</span>}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
