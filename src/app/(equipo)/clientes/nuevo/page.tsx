import { Briefcase, HeartHandshake, ShoppingBag, User } from "lucide-react";
import { crearCliente } from "@/app/acciones";
import { Boton, campo, Tarjeta, Titulo } from "@/app/ui";

function Opcion({
  name,
  value,
  titulo,
  ayuda,
  icono: I,
  defecto,
  color,
}: {
  name: string;
  value: string;
  titulo: string;
  ayuda: string;
  icono: typeof User;
  defecto?: boolean;
  color: string;
}) {
  return (
    <label className="group relative cursor-pointer">
      <input type="radio" name={name} value={value} defaultChecked={defecto} className="peer sr-only" />
      <div className="flex h-full gap-3 rounded-xl border border-borde bg-fondo/50 p-4 transition peer-checked:border-marca peer-checked:bg-marca/10 peer-checked:ring-2 peer-checked:ring-marca/20 hover:border-borde-fuerte">
        <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${color}`}>
          <I className="size-4 text-white" />
        </span>
        <span>
          <span className="block text-sm font-medium text-texto">{titulo}</span>
          <span className="block text-xs text-tenue">{ayuda}</span>
        </span>
      </div>
    </label>
  );
}

const etiqueta = "mb-2 block text-xs font-semibold uppercase tracking-wider text-tenue";

export default function NuevoCliente() {
  return (
    <div className="mx-auto max-w-3xl">
      <Titulo
        eyebrow="Clientes"
        sub="Lo básico para que Inteligencia arranque. Después vas a poder cargar estadísticas, comentarios y competencia."
      >
        Nuevo cliente
      </Titulo>
      <Tarjeta className="p-7">
        <form action={crearCliente} className="space-y-6">
          <label className="block">
            <span className={etiqueta}>Nombre</span>
            <input name="nombre" required placeholder="Ej: Juan Finanzas" className={campo} />
          </label>

          <div>
            <span className={etiqueta}>Modo</span>
            <div className="grid gap-3 sm:grid-cols-2">
              <Opcion name="modo" value="agencia" titulo="Agencia" ayuda="Cliente nuestro: aprueban solo Ger o Fran. El cliente ve los resultados aprobados con un link." icono={Briefcase} color="bg-comercial" defecto />
              <Opcion name="modo" value="usuario" titulo="Usuario de la app" ayuda="Aprueba el propio usuario." icono={User} color="bg-inteligencia" />
            </div>
          </div>

          <div>
            <span className={etiqueta}>Foco</span>
            <div className="grid gap-3 sm:grid-cols-2">
              <Opcion name="foco" value="ventas" titulo="Aumentar ventas" ayuda="Todo orientado a convertir en clientes." icono={ShoppingBag} color="bg-orange-500" defecto />
              <Opcion name="foco" value="comunidad" titulo="Aumentar comunidad" ayuda="Todo orientado a crecer y retener audiencia." icono={HeartHandshake} color="bg-sky-500" />
            </div>
          </div>

          <label className="block">
            <span className={etiqueta}>Nicho</span>
            <input name="nicho" placeholder="Ej: fitness para mujeres +40, finanzas personales" className={campo} />
          </label>
          <label className="block">
            <span className={etiqueta}>Qué hace y qué quiere lograr</span>
            <textarea name="descripcion" rows={4} className={campo} />
          </label>
          <label className="block">
            <span className={etiqueta}>Canales · uno por línea, plataforma: cuenta</span>
            <textarea name="canales" rows={3} placeholder={"YouTube: @cuenta\nInstagram: @cuenta"} className={campo} />
          </label>
          <Boton type="submit" className="w-full py-3">
            Crear cliente
          </Boton>
        </form>
      </Tarjeta>
    </div>
  );
}
