"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { huellaCliente } from "./huella";

/**
 * Mientras un agente trabaja, pregunta cada pocos segundos si cambió algo en las entregas del
 * cliente (una consulta mínima) y solo entonces vuelve a pedir la página entera. No pregunta con la
 * pestaña en segundo plano ni mientras alguien escribe.
 */
export function Refrescar({ clienteId, cada = 5000 }: { clienteId: string; cada?: number }) {
  const router = useRouter();
  useEffect(() => {
    let antes: string | null = null;
    let vivo = true;
    let t: ReturnType<typeof setTimeout>;
    const tic = async () => {
      const activo = document.activeElement?.tagName;
      const hayTexto = [...document.querySelectorAll("textarea")].some((x) => x.value.trim());
      if (!document.hidden && activo !== "TEXTAREA" && activo !== "INPUT" && !hayTexto) {
        try {
          const ahora = await huellaCliente(clienteId);
          if (antes !== null && ahora !== antes) router.refresh();
          antes = ahora;
        } catch {
          // Sin conexión o servidor reiniciando: se vuelve a probar en el próximo turno.
        }
      }
      if (vivo) t = setTimeout(tic, cada);
    };
    t = setTimeout(tic, 0);
    return () => {
      vivo = false;
      clearTimeout(t);
    };
  }, [router, clienteId, cada]);
  return null;
}
