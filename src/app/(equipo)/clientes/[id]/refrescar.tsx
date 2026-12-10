"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { huellaCliente } from "./huella";

/**
 * Mientras un agente trabaja, se fija cada pocos segundos si cambió algo de las entregas
 * del cliente (una consulta liviana) y recién ahí vuelve a pedir la página entera.
 * Antes se recargaba la página completa cada 4 segundos aunque no hubiera nada nuevo, y eso
 * hacía lenta toda la app mientras había trabajos esperando en la cola.
 */
export function Refrescar({ clienteId, cada = 5000 }: { clienteId: string; cada?: number }) {
  const router = useRouter();
  const anterior = useRef<string | null>(null);
  const ocupado = useRef(false);

  useEffect(() => {
    const revisar = async () => {
      if (ocupado.current || document.hidden) return;
      // No refrescar mientras alguien escribe o tiene texto cargado en un formulario.
      const activo = document.activeElement?.tagName;
      const hayTexto = [...document.querySelectorAll("textarea")].some((t) => t.value.trim());
      if (activo === "TEXTAREA" || activo === "INPUT" || hayTexto) return;
      ocupado.current = true;
      try {
        const huella = await huellaCliente(clienteId);
        if (anterior.current !== null && huella !== anterior.current) router.refresh();
        anterior.current = huella;
      } catch {
        // Sin conexión o sesión vencida: se reintenta en la próxima vuelta.
      } finally {
        ocupado.current = false;
      }
    };
    revisar();
    const t = setInterval(revisar, cada);
    return () => clearInterval(t);
  }, [router, clienteId, cada]);

  return null;
}
