import { redirect } from "next/navigation";
import { KeyRound, LogIn } from "lucide-react";
import { claveEquipo, EQUIPO } from "@/core/sesion";
import { ingresar } from "@/app/acciones";
import { Boton, campo, Logo } from "@/app/ui";

export const dynamic = "force-dynamic";

export default async function Ingresar({ searchParams }: PageProps<"/ingresar">) {
  if (!claveEquipo()) redirect("/");
  const { error, volver } = await searchParams;
  return (
    <div className="grid min-h-screen place-items-center px-6">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>
        <div className="rounded-3xl border border-borde bg-panel/80 p-7 shadow-2xl shadow-black/40 backdrop-blur">
          <h1 className="text-xl font-semibold tracking-tight">Ingresar al equipo</h1>
          <p className="mt-1 text-sm text-suave">El proceso completo lo ven solo Ger y Fran.</p>
          {error && (
            <p className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
              Nombre o clave incorrectos.
            </p>
          )}
          <form action={ingresar} className="mt-6 space-y-4">
            <input type="hidden" name="volver" value={typeof volver === "string" ? volver : ""} />
            <div className="grid grid-cols-2 gap-2">
              {EQUIPO.map((n, i) => (
                <label
                  key={n}
                  className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-borde bg-fondo/60 px-3 py-3 text-sm transition has-checked:border-marca has-checked:bg-marca/15 has-checked:text-texto"
                >
                  <input type="radio" name="quien" value={n} defaultChecked={i === 0} className="sr-only" />
                  <span className="grid size-6 place-items-center rounded-full bg-gradient-to-br from-marca to-marca-2 text-xs font-bold text-white">
                    {n.charAt(0)}
                  </span>
                  {n}
                </label>
              ))}
            </div>
            <label className="block">
              <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-suave">
                <KeyRound className="size-3.5" /> Clave del equipo
              </span>
              <input type="password" name="clave" required autoFocus className={campo} />
            </label>
            <Boton type="submit" className="w-full">
              <LogIn className="size-4" /> Ingresar
            </Boton>
          </form>
        </div>
      </div>
    </div>
  );
}
