"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Mientras un agente trabaja, vuelve a pedir la página cada pocos segundos. */
export function Refrescar({ cada = 4000 }: { cada?: number }) {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => router.refresh(), cada);
    return () => clearInterval(t);
  }, [router, cada]);
  return null;
}
