"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Mientras un agente trabaja, vuelve a pedir la página. Arranca cada pocos segundos y se espacia
 * de a poco (un trabajo en la cola puede tardar), y no pide nada con la pestaña en segundo plano.
 */
export function Refrescar({ cada = 4000, maximo = 20000 }: { cada?: number; maximo?: number }) {
  const router = useRouter();
  useEffect(() => {
    let espera = cada;
    let t: ReturnType<typeof setTimeout>;
    const tic = () => {
      // No refrescar mientras alguien escribe o tiene texto cargado en un formulario.
      const activo = document.activeElement?.tagName;
      const hayTexto = [...document.querySelectorAll("textarea")].some((x) => x.value.trim());
      if (!document.hidden && activo !== "TEXTAREA" && activo !== "INPUT" && !hayTexto) router.refresh();
      espera = Math.min(Math.round(espera * 1.5), maximo);
      t = setTimeout(tic, espera);
    };
    t = setTimeout(tic, espera);
    return () => clearTimeout(t);
  }, [router, cada, maximo]);
  return null;
}
