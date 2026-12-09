import { AGENTES, agente, ORDEN_CICLO } from "@/agents/registry";
import { AREAS } from "@/core/types";
import { Pildora, Tarjeta, Titulo } from "@/app/ui";

const ESTADO = {
  listo: { t: "Razonamiento listo", c: "bg-emerald-100 text-emerald-700" },
  pendiente: { t: "Por escribir", c: "bg-zinc-100 text-zinc-500" },
  externo: { t: "German", c: "bg-violet-100 text-violet-700" },
};

export default function Agentes() {
  const listos = AGENTES.filter((a) => a.estado === "listo").length;
  return (
    <div className="max-w-5xl">
      <Titulo sub={`${AGENTES.length} agentes · ${listos} con razonamiento escrito · Edición la desarrolla German`}>
        Agentes
      </Titulo>
      <div className="space-y-10">
        {ORDEN_CICLO.map((areaId) => {
          const area = AREAS.find((a) => a.id === areaId)!;
          return (
            <section key={areaId}>
              <h2 className="text-lg font-semibold">{area.nombre}</h2>
              <p className="mb-3 text-sm text-zinc-500">{area.descripcion}</p>
              <div className="space-y-3">
                {AGENTES.filter((a) => a.area === areaId).map((a) => (
                  <Tarjeta key={a.id}>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">{a.nombre}</span>
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${ESTADO[a.estado].c}`}>
                        {ESTADO[a.estado].t}
                      </span>
                      {a.subarea && <Pildora>{a.subarea}</Pildora>}
                      {a.web && <Pildora>Busca en la web</Pildora>}
                    </div>
                    <p className="mt-1 text-sm text-zinc-600">{a.resumen}</p>
                    <p className="mt-2 text-xs text-zinc-500">
                      Recibe: {a.insumos.length ? a.insumos.map((i) => agente(i).nombre).join(", ") : "—"}
                      {a.insumosOpcionales?.length
                        ? ` (si hay: ${a.insumosOpcionales.map((i) => agente(i).nombre).join(", ")})`
                        : ""}
                      {" · "}Pasa a: {a.siguientes.length ? a.siguientes.map((i) => agente(i).nombre).join(", ") : "—"}
                    </p>
                    {a.instrucciones && (
                      <details className="mt-2">
                        <summary className="cursor-pointer text-xs font-medium text-zinc-700">Ver razonamiento</summary>
                        <pre className="mt-2 whitespace-pre-wrap rounded-lg bg-zinc-50 p-3 font-sans text-xs text-zinc-700">
                          {a.instrucciones}
                        </pre>
                      </details>
                    )}
                  </Tarjeta>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
