"use client";

import { useEffect, useRef } from "react";
import { Save } from "lucide-react";

type Campo = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

/**
 * Guarda en el navegador lo que se va escribiendo en el formulario que la contiene,
 * y lo restaura si la página se recarga o se cierra. Se borra al enviar el formulario.
 */
export function Borrador({ clave }: { clave: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const form = ref.current?.closest("form");
    if (!form) return;
    const llave = `outlier:borrador:${clave}`;
    const campos = () =>
      [...form.querySelectorAll<Campo>("input[name], textarea[name], select[name]")].filter(
        (c) => c.type !== "hidden" && c.type !== "password" && c.type !== "submit",
      );

    try {
      const guardado = JSON.parse(localStorage.getItem(llave) ?? "null") as Record<string, string> | null;
      if (guardado) {
        for (const c of campos()) {
          const v = guardado[c.name];
          if (v === undefined) continue;
          if (c instanceof HTMLInputElement && (c.type === "radio" || c.type === "checkbox")) c.checked = c.value === v;
          else c.value = v;
        }
      }
    } catch {
      localStorage.removeItem(llave);
    }

    const guardar = () => {
      const datos: Record<string, string> = {};
      let hayAlgo = false;
      for (const c of campos()) {
        if (c instanceof HTMLInputElement && (c.type === "radio" || c.type === "checkbox")) {
          if (c.checked) datos[c.name] = c.value;
          continue;
        }
        datos[c.name] = c.value;
        if (c.value.trim() && !(c instanceof HTMLSelectElement)) hayAlgo = true;
      }
      if (hayAlgo) localStorage.setItem(llave, JSON.stringify(datos));
      else localStorage.removeItem(llave);
    };
    const borrar = () => localStorage.removeItem(llave);

    form.addEventListener("input", guardar);
    form.addEventListener("change", guardar);
    form.addEventListener("submit", borrar);
    return () => {
      form.removeEventListener("input", guardar);
      form.removeEventListener("change", guardar);
      form.removeEventListener("submit", borrar);
    };
  }, [clave]);

  return (
    <span ref={ref} className="inline-flex items-center gap-1.5 text-xs text-tenue">
      <Save className="size-3.5" /> Se guarda solo mientras escribís
    </span>
  );
}
