import {
  HeartHandshake,
  History,
  ShoppingBag,
  Sprout,
  type LucideIcon,
} from "lucide-react";
import { crearCliente } from "@/app/acciones";
import { Boton, campo, Tarjeta, Titulo } from "@/app/ui";
import { Borrador } from "@/app/borrador";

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
  icono: LucideIcon;
  defecto?: boolean;
  color: string;
}) {
  return (
    <label className="group relative cursor-pointer">
      <input
        type="radio"
        name={name}
        value={value}
        defaultChecked={defecto}
        className="peer sr-only"
      />
      <div className="flex h-full gap-3 rounded-xl border border-borde bg-fondo/50 p-4 transition peer-checked:border-marca peer-checked:bg-marca/10 peer-checked:ring-2 peer-checked:ring-marca/20 hover:border-borde-fuerte">
        <span
          className={`grid size-9 shrink-0 place-items-center rounded-lg ${color}`}
        >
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

const etiqueta =
  "mb-2 block text-xs font-semibold uppercase tracking-wider text-tenue";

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
            <input
              name="nombre"
              required
              placeholder="Ej: Juan Finanzas"
              className={campo}
            />
          </label>

          <div>
            <span className={etiqueta}>Foco</span>
            <div className="grid gap-3 sm:grid-cols-2">
              <Opcion
                name="foco"
                value="ventas"
                titulo="Aumentar ventas"
                ayuda="Todo orientado a convertir en clientes."
                icono={ShoppingBag}
                color="bg-orange-500"
                defecto
              />
              <Opcion
                name="foco"
                value="comunidad"
                titulo="Aumentar comunidad"
                ayuda="Todo orientado a crecer y retener audiencia."
                icono={HeartHandshake}
                color="bg-sky-500"
              />
            </div>
          </div>

          <div className="group/punto">
            <span className={etiqueta}>Punto de partida</span>
            <div className="grid gap-3 sm:grid-cols-2">
              <Opcion
                name="punto"
                value="historial"
                titulo="Ya tiene contenido"
                ayuda="Publica hace un tiempo y puede pasar sus estadísticas."
                icono={History}
                color="bg-blue-500"
                defecto
              />
              <Opcion
                name="punto"
                value="cero"
                titulo="Arranca de cero"
                ayuda="Todavía no publicó o no tiene estadísticas. Se trabaja con el nicho."
                icono={Sprout}
                color="bg-emerald-500"
              />
            </div>
            <div className="mt-4 hidden space-y-4 rounded-xl border border-emerald-500/30 bg-emerald-500/[0.05] p-4 group-has-[input[value=cero]:checked]/punto:block">
              <p className="text-xs leading-relaxed text-suave">
                Sin estadísticas propias, Inteligencia trabaja con el nicho y el
                Estratega arma una ficha de arranque para los primeros 90 días.
                Lo que cuentes acá le llega a todos los agentes. Todo es
                opcional: lo podés sumar después como material.
              </p>
              <label className="block">
                <span className={etiqueta}>Desde dónde arranca</span>
                <textarea
                  name="partida"
                  rows={3}
                  placeholder="Qué sabe u ofrece, a quién le quiere hablar, qué quiere lograr en 90 días, si ya tiene comunidad en otro lado"
                  className={campo}
                />
              </label>
              <label className="block">
                <span className={etiqueta}>Recursos y límites</span>
                <textarea
                  name="recursos"
                  rows={2}
                  placeholder="Horas por semana, con qué graba y edita, si se muestra a cámara, qué no quiere hacer"
                  className={campo}
                />
              </label>
              <label className="block">
                <span className={etiqueta}>
                  Referentes · cuentas que le gustan y por qué
                </span>
                <textarea
                  name="referentes"
                  rows={2}
                  placeholder={"@cuenta: cómo explica\n@otra: su estética"}
                  className={campo}
                />
              </label>
            </div>
          </div>

          <label className="block">
            <span className={etiqueta}>Nicho</span>
            <input
              name="nicho"
              placeholder="Ej: fitness para mujeres +40, finanzas personales"
              className={campo}
            />
          </label>
          <label className="block">
            <span className={etiqueta}>Qué hace y qué quiere lograr</span>
            <textarea name="descripcion" rows={4} className={campo} />
          </label>
          <label className="block">
            <span className={etiqueta}>
              Canales · uno por línea, plataforma: cuenta
            </span>
            <textarea
              name="canales"
              rows={3}
              placeholder={"YouTube: @cuenta\nInstagram: @cuenta"}
              className={campo}
            />
          </label>
          <Boton type="submit" className="w-full py-3">
            Crear cliente
          </Boton>
          <div className="text-center">
            <Borrador clave="nuevo-cliente" />
          </div>
        </form>
      </Tarjeta>
    </div>
  );
}
