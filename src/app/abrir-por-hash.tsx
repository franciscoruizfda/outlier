"use client";

import { useEffect } from "react";

/** Abre el <details> con ese id cuando se llega a la página con #id en la URL. */
export function AbrirPorHash({ id }: { id: string }) {
  useEffect(() => {
    const abrir = () => {
      if (window.location.hash !== `#${id}`) return;
      const el = document.getElementById(id);
      if (el instanceof HTMLDetailsElement) {
        el.open = true;
        el.scrollIntoView({ block: "start" });
      }
    };
    abrir();
    window.addEventListener("hashchange", abrir);
    return () => window.removeEventListener("hashchange", abrir);
  }, [id]);
  return null;
}
