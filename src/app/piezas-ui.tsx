import { CheckCircle2, Clapperboard, FileText, MessageCircleWarning, Rocket, Eye, type LucideIcon } from "lucide-react";

export const ESTADO_PIEZA_VISTA: Record<string, { texto: string; clase: string; icono: LucideIcon }> = {
  guion: { texto: "Guion listo", clase: "text-sky-300 bg-sky-500/10 border-sky-500/30", icono: FileText },
  edicion: { texto: "En edición", clase: "text-violet-300 bg-violet-500/10 border-violet-500/30", icono: Clapperboard },
  revision: { texto: "Para revisar", clase: "text-orange-300 bg-orange-500/10 border-orange-500/40", icono: Eye },
  cambios: { texto: "Cambios pedidos", clase: "text-rose-300 bg-rose-500/10 border-rose-500/30", icono: MessageCircleWarning },
  aprobada: { texto: "Aprobada", clase: "text-emerald-300 bg-emerald-500/10 border-emerald-500/30", icono: CheckCircle2 },
  publicada: { texto: "Publicada", clase: "text-teal-200 bg-teal-500/10 border-teal-500/30", icono: Rocket },
};

export function EstadoPiezaPill({ estado, grande = false }: { estado: string; grande?: boolean }) {
  const e = ESTADO_PIEZA_VISTA[estado] ?? ESTADO_PIEZA_VISTA.guion;
  const I = e.icono;
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border font-medium ${e.clase} ${
        grande ? "px-3 py-1 text-sm" : "px-2.5 py-0.5 text-xs"
      }`}
    >
      <I className={grande ? "size-4" : "size-3.5"} />
      {e.texto}
    </span>
  );
}

export const NOMBRE_FORMATO: Record<string, string> = { horizontal: "Horizontal", vertical: "Vertical", otro: "Otro formato" };
