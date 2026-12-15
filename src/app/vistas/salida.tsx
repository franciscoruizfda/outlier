import { Valor } from "@/app/ui";
import { VistaCompetencia } from "./competencia";
import { VistaTendencias } from "./tendencias";

/** La salida de un agente: con su vista propia si la tiene, si no con el visor general. */
export function SalidaAgente({ agenteId, salida, ocultar }: { agenteId: string; salida: unknown; ocultar?: string[] }) {
  const s = salida as Record<string, unknown> | null;
  if (agenteId === "competencia" && s && Array.isArray(s.competidores)) return <VistaCompetencia salida={salida} ocultar={ocultar} />;
  if (agenteId === "tendencias" && s && (Array.isArray(s.formatos) || Array.isArray(s.tendencias))) return <VistaTendencias salida={salida} ocultar={ocultar} />;
  return <Valor valor={salida} ocultar={ocultar} />;
}
