"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Mientras un agente trabaja, vuelve a pedir la página cada pocos segundos. */
export function Refrescar({ cada = 4000 }: { cada?: number }) {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => {
      // No refrescar mientras alguien escribe o tiene texto cargado en un formulario.
      const activo = document.activeElement?.tagName;
      const hayTexto = [...document.querySelectorAll("textarea")].some((t) => t.value.trim());
      if (activo === "TEXTAREA" || activo === "INPUT" || hayTexto) return;
      router.refresh();
    }, cada);
    return () => clearInterval(t);
  }, [router, cada]);
  return null;
}
