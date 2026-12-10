"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & { variante?: "primario" | "secundario" | "peligro" | "exito" };

const ESTILOS = {
  primario: "bg-gradient-to-r from-marca to-fuchsia-500 text-white shadow-lg shadow-marca/25 hover:brightness-110",
  exito: "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/20 hover:brightness-110",
  secundario: "border border-borde-fuerte bg-panel-2 text-texto hover:border-suave/50",
  peligro: "border border-rose-500/40 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20",
};

/**
 * Botón de la app. Dentro de un formulario responde al instante: mientras el servidor trabaja, el
 * botón apretado muestra que está trabajando y los del mismo formulario no se pueden volver a apretar.
 */
export function Boton({ children, variante = "primario", onClick, disabled, ...props }: Props) {
  const { pending } = useFormStatus();
  const [apretado, setApretado] = useState(false);
  const esEnvio = (props.type ?? "submit") === "submit";
  // Cuando el servidor termina, el botón vuelve a la normalidad.
  const [pendienteAntes, setPendienteAntes] = useState(pending);
  if (pendienteAntes !== pending) {
    setPendienteAntes(pending);
    if (!pending) setApretado(false);
  }
  const trabajando = esEnvio && pending && apretado;

  return (
    <button
      {...props}
      disabled={disabled || (esEnvio && pending)}
      aria-busy={trabajando || undefined}
      onClick={(e) => {
        onClick?.(e);
        // Solo marca el botón si el formulario está completo (si falta algo, el navegador no lo manda).
        if (esEnvio && !e.defaultPrevented && (e.currentTarget.form?.checkValidity() ?? true)) setApretado(true);
      }}
      className={`relative inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition disabled:cursor-default ${
        trabajando ? "opacity-80" : "disabled:opacity-40"
      } ${ESTILOS[variante]} ${props.className ?? ""}`}
    >
      {trabajando && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}
