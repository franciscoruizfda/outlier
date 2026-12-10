"use client";

import { useState, useSyncExternalStore } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";

/** Muestra el link completo de la vista del cliente y lo copia. */
export function LinkPortal({ ruta, compacto = false }: { ruta: string; compacto?: boolean }) {
  const origen = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => "",
  );
  const [hecho, setHecho] = useState(false);
  const url = `${origen}${ruta}`;
  const copiar = async () => {
    await navigator.clipboard.writeText(url);
    setHecho(true);
    setTimeout(() => setHecho(false), 2000);
  };
  if (compacto)
    return (
      <>
        <button
          type="button"
          onClick={copiar}
          title={url}
          className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-0.5 font-medium transition ${
            hecho ? "bg-emerald-500/15 text-emerald-300" : "text-texto hover:bg-panel"
          }`}
        >
          {hecho ? <Check className="size-3" /> : <Copy className="size-3" />}
          {hecho ? "Copiado" : "Copiar link"}
        </button>
        <a
          href={ruta}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium text-texto transition hover:bg-panel"
        >
          <ExternalLink className="size-3" /> Abrir
        </a>
      </>
    );
  return (
    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
      <code className="min-w-0 flex-1 truncate rounded-xl border border-borde bg-fondo/70 px-3 py-2 text-xs text-suave">{url}</code>
      <button
        type="button"
        onClick={copiar}
        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
          hecho
            ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
            : "border-borde-fuerte bg-panel-2 text-texto hover:border-suave/50"
        }`}
      >
        {hecho ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
        {hecho ? "Copiado" : "Copiar link"}
      </button>
      <a
        href={ruta}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1.5 rounded-xl border border-borde-fuerte bg-panel-2 px-3 py-2 text-xs font-medium text-texto transition hover:border-suave/50"
      >
        <ExternalLink className="size-3.5" /> Abrir
      </a>
    </div>
  );
}
