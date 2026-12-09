"use client";

import { useState } from "react";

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
      className="rounded-lg bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-700"
    >
      {hecho ? "Copiado" : "Copiar prompt"}
    </button>
  );
}
