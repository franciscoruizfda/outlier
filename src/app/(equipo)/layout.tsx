import Link from "next/link";
import { cookies } from "next/headers";
import { LogOut } from "lucide-react";
import { AREAS } from "@/core/types";
import { ORDEN_CICLO } from "@/agents/registry";
import { claveEquipo, COOKIE_SESION, leerSesion } from "@/core/sesion";
import { salir } from "@/app/acciones";
import { AREA_ESTILO, Logo } from "@/app/ui";
import { Nav } from "@/app/nav";

export default async function LayoutEquipo({ children }: LayoutProps<"/">) {
  const clave = claveEquipo();
  const miembro = clave ? await leerSesion((await cookies()).get(COOKIE_SESION)?.value, clave) : null;
  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col border-r border-borde bg-panel/70 p-5 backdrop-blur">
        <Link href="/">
          <Logo />
        </Link>
        <Nav />
        <div className="mt-auto space-y-3">
          <div className="rounded-2xl border border-borde bg-fondo/60 p-4">
            <div className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-tenue">El ciclo</div>
            <ul className="space-y-2 text-xs text-suave">
              {ORDEN_CICLO.map((id) => AREAS.find((a) => a.id === id)!).map((a) => {
                const E = AREA_ESTILO[a.id];
                const I = E.icono;
                return (
                  <li key={a.id} className="flex items-center gap-2">
                    <span className={`grid size-6 place-items-center rounded-lg ${E.fondo}`}>
                      <I className={`size-3.5 ${E.texto}`} />
                    </span>
                    {a.nombre}
                  </li>
                );
              })}
            </ul>
          </div>
          {miembro && (
            <form action={salir} className="flex items-center justify-between rounded-2xl border border-borde bg-fondo/60 px-4 py-3 text-sm">
              <span className="flex items-center gap-2">
                <span className="grid size-7 place-items-center rounded-full bg-gradient-to-br from-marca to-marca-2 text-xs font-bold text-white">
                  {miembro.charAt(0)}
                </span>
                {miembro}
              </span>
              <button className="cursor-pointer text-tenue transition hover:text-texto" title="Salir">
                <LogOut className="size-4" />
              </button>
            </form>
          )}
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-10 py-10">{children}</main>
    </div>
  );
}
