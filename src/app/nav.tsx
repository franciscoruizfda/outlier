"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bot, LayoutDashboard, UserPlus } from "lucide-react";

const ITEMS = [
  { href: "/", texto: "Inicio", icono: LayoutDashboard },
  { href: "/clientes/nuevo", texto: "Nuevo cliente", icono: UserPlus },
  { href: "/agentes", texto: "Agentes", icono: Bot },
];

export function Nav() {
  const ruta = usePathname();
  return (
    <nav className="mt-10 flex flex-col gap-1 text-sm">
      {ITEMS.map(({ href, texto, icono: I }) => {
        const activo = href === "/" ? ruta === "/" || ruta.startsWith("/clientes/") && ruta !== "/clientes/nuevo" : ruta.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition ${
              activo
                ? "bg-gradient-to-r from-marca/20 to-transparent text-texto ring-1 ring-inset ring-marca/30"
                : "text-suave hover:bg-panel-2 hover:text-texto"
            }`}
          >
            <I className={`size-4 ${activo ? "text-marca" : ""}`} />
            {texto}
          </Link>
        );
      })}
    </nav>
  );
}
