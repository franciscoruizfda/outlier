"use client";

import { useState, type ReactNode } from "react";

/**
 * Los pasos del ciclo como pestañas que cambian al instante: el servidor ya mandó las cinco áreas
 * y acá solo se muestra la elegida (sin volver a pedir la página). La URL se actualiza para que
 * un recargo o un link compartido abran el mismo paso.
 */
export function AreasCiclo({
  inicial,
  areas,
}: {
  inicial: string;
  areas: { id: string; navActiva: ReactNode; navInactiva: ReactNode; panel: ReactNode }[];
}) {
  const [activa, setActiva] = useState(inicial);
  const elegir = (id: string) => {
    setActiva(id);
    const url = new URL(window.location.href);
    url.searchParams.set("area", id);
    url.hash = "ciclo";
    window.history.replaceState(window.history.state, "", url);
  };

  return (
    <div
      onClick={(e) => {
        // Los links de paso (arriba y "Siguiente"/"Anterior") llevan data-area: se resuelven acá.
        const a = (e.target as HTMLElement).closest<HTMLElement>("[data-area]");
        if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        elegir(a.dataset.area!);
        if (a.dataset.subir) document.getElementById("ciclo")?.scrollIntoView({ behavior: "smooth" });
      }}
    >
      <nav className="mb-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-5" aria-label="Áreas del ciclo">
        {areas.map((a) => (
          <a key={a.id} href={`?area=${a.id}#ciclo`} data-area={a.id} aria-current={a.id === activa ? "step" : undefined}>
            {a.id === activa ? a.navActiva : a.navInactiva}
          </a>
        ))}
      </nav>
      {areas.map((a) => (
        <div key={a.id} hidden={a.id !== activa}>
          {a.panel}
        </div>
      ))}
    </div>
  );
}
