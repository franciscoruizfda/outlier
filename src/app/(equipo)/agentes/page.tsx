import { Globe } from "lucide-react";
import { AGENTES, agente, ORDEN_CICLO } from "@/agents/registry";
import { AREAS } from "@/core/types";
import { AREA_ESTILO, Pildora, Titulo } from "@/app/ui";

export default function Agentes() {
  const listos = AGENTES.filter((a) => a.estado === "listo").length;
  return (
    <div className="mx-auto max-w-[1400px]">
      <Titulo
        eyebrow="Equipo"
        sub={`${AGENTES.length} agentes · ${listos} con razonamiento escrito · los 2 de Edición los desarrolla German`}
      >
        Agentes
      </Titulo>
      <div className="grid items-start gap-5 md:grid-cols-2 xl:grid-cols-5">
        {ORDEN_CICLO.map((areaId) => {
          const area = AREAS.find((a) => a.id === areaId)!;
          const E = AREA_ESTILO[areaId];
          const I = E.icono;
          const agentes = AGENTES.filter((a) => a.area === areaId);
          let subarea: string | undefined;
          return (
            <section key={areaId} className={`rounded-2xl border ${E.borde} bg-panel/80 p-4`}>
              <div className="mb-1 flex items-center gap-2">
                <span className={`grid size-8 place-items-center rounded-lg ${E.fondo}`}>
                  <I className={`size-4 ${E.texto}`} />
                </span>
                <h2 className={`font-semibold ${E.texto}`}>{area.nombre}</h2>
              </div>
              <p className="mb-4 text-xs text-tenue">{area.descripcion}</p>
              <div className="space-y-2">
                {agentes.map((a) => {
                  const cabecera = a.subarea && a.subarea !== subarea ? a.subarea : null;
                  subarea = a.subarea;
                  return (
                    <div key={a.id}>
                      {cabecera && (
                        <div className={`mb-2 mt-4 text-[10px] font-semibold uppercase tracking-[0.18em] ${E.texto}`}>{cabecera}</div>
                      )}
                      <details className="group rounded-xl border border-borde bg-fondo/50 p-3 transition open:border-borde-fuerte hover:border-borde-fuerte">
                        <summary className="cursor-pointer">
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-sm font-medium text-texto">{a.nombre}</span>
                            {a.estado === "externo" ? (
                              <span className="shrink-0 rounded-full bg-violet-500/15 px-2 py-0.5 text-[10px] font-medium text-violet-300">German</span>
                            ) : a.estado === "listo" ? (
                              <span className={`mt-1.5 size-2 shrink-0 rounded-full ${E.barra}`} title="Razonamiento listo" />
                            ) : null}
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-suave">{a.resumen}</p>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {a.responsable && <Pildora>Lo lleva {a.responsable}</Pildora>}
                            {a.web && (
                              <Pildora>
                                <Globe className="size-3" /> Web
                              </Pildora>
                            )}
                          </div>
                        </summary>
                        <div className="mt-3 space-y-2 border-t border-borde pt-3 text-xs text-suave">
                          <p>
                            <span className="text-tenue">Recibe: </span>
                            {a.insumos.length ? a.insumos.map((i) => agente(i).nombre).join(", ") : "—"}
                            {a.insumosOpcionales?.length
                              ? ` · si hay: ${a.insumosOpcionales.map((i) => agente(i).nombre).join(", ")}`
                              : ""}
                          </p>
                          <p>
                            <span className="text-tenue">Pasa a: </span>
                            {a.siguientes.length ? a.siguientes.map((i) => agente(i).nombre).join(", ") : "—"}
                          </p>
                          {a.instrucciones && (
                            <pre className="max-h-80 overflow-auto whitespace-pre-wrap rounded-lg bg-panel-2 p-3 font-sans text-[11px] leading-relaxed text-suave">
                              {a.instrucciones}
                            </pre>
                          )}
                        </div>
                      </details>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
