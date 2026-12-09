"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function BotonCopiar({ texto }: { texto: string }) {
  const [hecho, setHecho] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(texto);
        setHecho(true);
        setTimeout(() => setHecho(false), 2000);
      }}
      className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
        hecho
          ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
          : "border border-borde-fuerte bg-panel-2 text-texto hover:border-suave/50"
      }`}
    >
      {hecho ? <Check className="size-4" /> : <Copy className="size-4" />}
      {hecho ? "Copiado" : "Copiar prompt"}
    </button>
  );
}
