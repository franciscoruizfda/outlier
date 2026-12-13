import type { ReactNode } from "react";
import {
  CheckCircle2,
  CircleDashed,
  Compass,
  Eye,
  TrendingUp,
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
type Salida = {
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
            verificadas.map((t, i) => <Item key={i} t={t} ocultar={ocultar} />)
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
            Todavía no alcanzan para recomendarlas: falta ver más cuentas o que
            su uso crezca.
          </p>
          <div className="mt-5 divide-y divide-white/10">
            {observacion.map((t, i) => (
              <Item key={i} t={t} ocultar={ocultar} apagada />
            ))}
          </div>
        </section>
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
